const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

async function verify() {
  const base = process.env.PAGE_URL;
  const sha = process.env.GITHUB_SHA;
  if (!base || !sha) throw new Error('PAGE_URL and GITHUB_SHA required');
  async function bytes(path) {
    const url = new URL(path, base);
    url.searchParams.set('verify', Date.now());
    const response = await fetch(url, {signal: AbortSignal.timeout(30000), cache: 'no-store'});
    if (!response.ok) throw new Error(path + ': ' + response.status);
    return Buffer.from(await response.arrayBuffer());
  }
  const build = JSON.parse(await bytes('build.json'));
  if (build.commit !== sha) throw new Error('Deployed commit mismatch');
  const paths = execFileSync('git', ['ls-files', '-z', 'publish', 'assets', 'widget', '*.js', '*.webmanifest', '*.html', '*.css', 'release.json'])
    .toString().split('\0').filter(path => path && !/^(tests|scripts|tools)\//.test(path));
  // Verify the complete staged site in small batches, including binary archives.
  for (let i = 0; i < paths.length; i += 6) {
    await Promise.all(paths.slice(i, i + 6).map(async path => {
      if (!(await bytes(path)).equals(fs.readFileSync(path))) throw new Error('Deployed file mismatch: ' + path);
    }));
  }
  console.log('PASS', paths.length, 'public files match', sha);
}
verify().catch(error => { console.error(error); process.exitCode = 1; });

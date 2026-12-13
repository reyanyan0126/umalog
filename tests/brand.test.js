import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const brand = JSON.parse(read('brand.json'));

test('installed identity, manifest and both launch surfaces agree', () => {
  for (const prefix of ['', 'publish/']) {
    const manifest = JSON.parse(read(prefix + 'manifest.webmanifest'));
    for (const key of ['name', 'short_name', 'description']) assert.equal(manifest[key], brand[key]);
    for (const key of ['id', 'scope', 'start_url']) assert.equal(manifest[key], './');
    assert.equal(manifest.theme_color.toUpperCase(), brand.colors.main);
    const html = read(prefix + 'index.html');
    for (const text of [brand.name, brand.tagline, '<title>' + brand.short_name + '</title>']) assert.ok(html.includes(text));
  }
});

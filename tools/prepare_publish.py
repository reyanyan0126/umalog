from publish_manifest import PUBLISH_FILES
"""Optional maintainer tool. The ready-to-upload publish/ folder is already included.
Run only after editing source files; Python is NOT required by app users.
"""
from pathlib import Path
import shutil
root=Path(__file__).resolve().parent.parent
out=root/'publish'
out.mkdir(exist_ok=True)
for name in PUBLISH_FILES:
    (out/name).parent.mkdir(parents=True,exist_ok=True)
    (out/name).write_text((root/name).read_text().replace('./assets/','./'),encoding='utf-8')
for asset in (root/'assets').iterdir():
    if asset.is_file():shutil.copyfile(asset,out/asset.name)
print(f'{len(list(out.iterdir()))} deployment files ready in {out}')

from build_scripting_widget import build
build(root/'widget/UMTR-Month.zip')
for directory in (root/'widget', out/'widget'):
    for name in ('UMTR-Month.zip', 'Umalog-Month.zip'):
        target = directory/name
        if target != root/'widget/UMTR-Month.zip':
            shutil.copyfile(root/'widget/UMTR-Month.zip', target)

"""Refresh the Workbench landing page from a local checkout, without publishing.

Run python3 tools/sync-workbench.py [path/to/Bench] on a feature branch.
"""
import hashlib
from pathlib import Path
import re
import shutil
import sys


ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / "apps" / "workbench"
SITE = "https://workbenchapp.dev/"


def sync(checkout):
    source = checkout / "website"
    html = (source / "index.html").read_text()
    assets = TARGET / "assets"
    shutil.copytree(source / "assets" / "img", assets / "img", dirs_exist_ok=True)
    shutil.copyfile(checkout / "LICENSE", assets / "LICENSE.txt")

    # The company site's home.css and home.js are reserved for its own homepage.
    for name in ("site.css", "home.css", "site.js", "home.js"):
        content = (source / "assets" / name).read_bytes()
        local = name.replace("home.", "landing.")
        (assets / local).write_bytes(content)
        version = hashlib.sha256(content).hexdigest()[:8]
        html = html.replace(f'"assets/{name}"', f'"assets/{local}?v={version}"')

    # Secondary pages and the release history stay on Workbench's own site.
    html = re.sub(r'href="([a-z-]+\.html)', rf'href="{SITE}\1', html)
    html = html.replace('href="https://birchtree.productions"', 'href="../../"')
    html = html.replace('content="assets/img/mac-chat.webp"',
                        f'content="{SITE}assets/img/mac-chat.webp"')
    # Expose the demo sidebars as control groups within the preview.
    html = html.replace('<aside class=', '<div role="group" class=').replace("</aside>", "</div>")
    version = hashlib.sha256((TARGET / "mirror.css").read_bytes()).hexdigest()[:8]
    html = html.replace('</head>', f'''<link rel="stylesheet" href="mirror.css?v={version}">
<link rel="canonical" href="{SITE}">
<script defer data-domain="quickstuff.app" src="https://plausible.io/js/script.js"></script>
</head>''')
    (TARGET / "index.html").write_text(html)


if __name__ == "__main__":
    sync(Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT.parent / "Bench")

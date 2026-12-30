from pathlib import Path
import markdown
root = Path(__file__).resolve().parents[1]
body = markdown.markdown((root/"docs/manual.md").read_text(), extensions=["fenced_code","toc","tables"])
html = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AppleTV Player Card manual</title><style>body{font:16px system-ui;max-width:900px;margin:auto;padding:24px;line-height:1.6}pre{overflow:auto;background:#eee;color:#222;padding:16px}a{color:inherit}@media(prefers-color-scheme:dark){body{background:#181818;color:#eee}}</style><main>'+body+'</main></html>\n'
(root/"docs/index.html").write_text(html, encoding="utf-8")

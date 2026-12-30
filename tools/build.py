from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
langs={l:json.loads((root/f"translations/{l}.json").read_text()) for l in ("en","de","it","es")}
assert all(set(v)==set(langs["en"]) for v in langs.values()),"Translation keys differ"
source="".join(p.read_text() for p in sorted((root/"src").glob("*.js")))
assert source.count("/*__I18N__*/ {}")==1
source=source.replace("/*__I18N__*/ {}",json.dumps(langs,ensure_ascii=False,separators=(",",":")))
for path in ("appletv-player-card.js","dist/appletv-player-card.js"):
    (root/path).write_text(source,encoding="utf-8")

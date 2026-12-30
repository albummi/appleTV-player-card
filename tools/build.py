from pathlib import Path
root = Path(__file__).resolve().parents[1]
src = root / "appletv-player-card.js"
dst = root / "dist/appletv-player-card.js"
dst.parent.mkdir(exist_ok=True)
dst.write_bytes(src.read_bytes())

"""Embed the street simulation in the offline HTML build."""
import argparse
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--check", action="store_true")
args = parser.parse_args()
root = Path(__file__).resolve().parent.parent
html = root / "assets/index.html"
source = html.read_text(encoding="utf-8")
output = source
for name in ("living-city.js", "shifts.js", "stories.js", "broadcast.js", "street-art.js", "patrol.js", "handling.js", "navigation.js", "crews.js"):
    start, end = f"// BEGIN {name}\n", ("// Rialto live." if name == "crews.js" else f"// END {name}")
    if output.count(start) != 1 or output.count(end) != 1:
        raise SystemExit(f"Missing or duplicate markers for {name}")
    before, body = output.split(start)
    _, after = body.split(end)
    module = (root / "game" / name).read_text(encoding="utf-8")
    output = before + start + module.rstrip() + "\n" + end + after
if output != source:
    if args.check:
        raise SystemExit("Run python3 game/sync.py to refresh the offline bundle")
    html.write_text(output, encoding="utf-8")

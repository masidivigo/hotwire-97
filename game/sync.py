"""Embed the street simulation in the offline HTML build."""
import argparse
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--check", action="store_true")
args = parser.parse_args()
root = Path(__file__).resolve().parent.parent
html = root / "assets/index.html"
source = html.read_text(encoding="utf-8")
start, end = "// BEGIN living-city.js\n", "// END living-city.js"
if source.count(start) != 1 or source.count(end) != 1:
    raise SystemExit("Missing or duplicate module markers")
before, body = source.split(start)
_, after = body.split(end)
module = (root / "game/living-city.js").read_text(encoding="utf-8")
output = before + start + module.rstrip() + "\n" + end + after
if output != source:
    if args.check:
        raise SystemExit("Run python3 game/sync.py to refresh the offline bundle")
    html.write_text(output, encoding="utf-8")

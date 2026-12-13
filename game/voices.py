"""Rebuild the embedded offline FM announcements using FFmpeg with Flite."""
from pathlib import Path
import base64
import json
import subprocess
import tempfile

lines = {
    "wave": "Wave ninety seven. From the roof of the Rialto, this is June.",
    "pulse": "The night shift is yours. Pulse FM. Live from the Foundry.",
    "garage": "That rattle is not part of the song. Take it to Iron Garage.",
    "cinema": "Two tickets for the price of one. Tonight at the Rialto.",
    "rain": "Rain moving across the city. Watch the corners out there.",
    "fire": "Fire crews have the blaze under control. Traffic is moving again.",
    "medic": "A patient has arrived safely at the clinic. Thanks to our night crew.",
    "taxi": "Another passenger home safe. Yellow cabs are back on the street.",
    "tape": "A lost recording from the last show at the Rialto has turned up.",
    "air": "We have the tape. Listen closely. That crowd is your city, ten years ago.",
    "sale": "The original tape is off the market. A private buyer took it home.",
    "live": "The Rialto is sold out. They are singing in the street.",
    "private": "The Rialto goes dark tonight. A private screening is underway.",
    "works": "Road crews are out again. Expect delays near the orange cones.",
}
path = Path(__file__).resolve().parents[1] / "assets/index.html"
html = path.read_text()
a, b = "// BEGIN FM voices\n", "// END FM voices"
data = {}
with tempfile.TemporaryDirectory() as tmp:
    for key, line in lines.items():
        name = "rms" if key in ("garage", "pulse", "taxi", "works") else "slt"
        Path(tmp, "line.txt").write_text(line)
        clip = subprocess.check_output([
            "ffmpeg", "-v", "error", "-f", "lavfi", "-i", f"flite=textfile=line.txt:voice={name}",
            "-af", "highpass=f=180,lowpass=f=4800,acompressor=threshold=0.1:ratio=3:makeup=2",
            "-ar", "22050", "-b:a", "32k", "-f", "mp3", "pipe:1"], cwd=tmp)
        data[key] = [line, base64.b64encode(clip).decode()]
before, rest = html.split(a)
_, after = rest.split(b)
path.write_text(before + a + "const FM_VOICES=" + json.dumps(data, separators=(",", ":")) + ";\n" + b + after)

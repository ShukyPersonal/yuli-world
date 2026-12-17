"""Generate local placeholder narration from a Hebrew macOS voice."""
from pathlib import Path
import json, os, subprocess, tempfile

root = Path(__file__).resolve().parent
lines = json.loads((root / "public/lines.json").read_text())
jobs = json.loads((root / "voice-map.json").read_text())
voice = os.environ.get("HEBREW_VOICE", "Carmit")
dest = root / "public/voice"
dest.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as folder:
    sample = Path(folder) / "speech.aiff"
    for name, job in jobs.items():
        target = dest / name
        if target.is_file() and target.stat().st_size:
            continue
        sample.unlink(missing_ok=True)
        subprocess.run(["say", "-v", voice, "-o", sample, lines[job["key"]]], check=True)
        temp = dest / "narration.tmp.mp3"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", sample, "-ac", "1", temp], check=True)
        temp.replace(target)
print(f"{len(jobs)} clips ready in {dest}")

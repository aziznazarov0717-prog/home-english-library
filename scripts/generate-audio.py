"""Generate the static MP3 files from the app's lesson and picture-game text."""

import argparse
import json
import re
import subprocess
from pathlib import Path

from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parents[1]
VOICE = "af_heart"
NORMAL_SPEED = 0.95
SLOW_TEMPO = 0.72


def write_mp3(path, samples, sample_rate, tempo=1.0):
    subprocess.run(
        [
            "ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y",
            "-f", "f32le", "-ar", str(sample_rate), "-ac", "1", "-i", "pipe:0",
            "-af", f"atempo={tempo}", "-codec:a", "libmp3lame", "-b:a", "48k",
            str(path),
        ],
        input=samples.astype("<f4").tobytes(),
        check=True,
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path)
    parser.add_argument("voices", type=Path)
    args = parser.parse_args()

    app = (ROOT / "index.html").read_text(encoding="utf-8")
    phrases = json.loads(re.search(r"const DATA=(\[.*?\]);", app, re.S)[1])
    pictures = json.loads(re.search(r"const pics=(\[.*?\]);", app, re.S)[1])
    output = ROOT / "audio"
    output.mkdir(exist_ok=True)
    kokoro = Kokoro(str(args.model), str(args.voices))

    def synthesize(text):
        # Read alternatives as separate phrases, with a pause at the slash.
        text = re.sub(r"([.!?]?)\s+/\s+", lambda m: (m[1] or ".") + " ", text)
        return kokoro.create(text, voice=VOICE, speed=NORMAL_SPEED, lang="en-us")

    for phrase in phrases:
        number = phrase["id"]
        samples, rate = synthesize(phrase["en"])
        write_mp3(output / f"{number}-normal.mp3", samples, rate)
        write_mp3(output / f"{number}-slow.mp3", samples, rate, SLOW_TEMPO)
        samples, rate = synthesize(phrase["example"])
        write_mp3(output / f"{number}-example.mp3", samples, rate)
        if number % 20 == 0:
            print(f"Generated audio through phrase {number}", flush=True)

    for index, (_, prompt) in enumerate(pictures, start=1):
        samples, rate = synthesize(prompt)
        write_mp3(output / f"picture-{index}.mp3", samples, rate)


if __name__ == "__main__":
    main()

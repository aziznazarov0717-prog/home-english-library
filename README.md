# Home English Library

The Telegram Mini App runs as a static site on GitHub Pages. Serve the repository root to test it locally, for example with `python -m http.server 3000`.

The library includes the corrected 0–2 and 2–5 Home English checklists. Use the age filter to find the phrases for your child’s age.

## Topic links

Use the website’s topic IDs in the Mini App, such as `#b1-greetings` or `#b2-day`. Telegram launch links can pass the same IDs with `?startapp=b1-greetings`. Each lesson’s **Play all** button plays the current topic at the selected age filter, with the phrase followed by its example.

## Pronunciation audio

The app plays bundled MP3s for all 240 phrases, both speeds, examples, and game prompts. The normal and example clips come directly from the [Home English pronunciation website](https://pronunciation-lib.netlify.app/). Slow clips use the same recordings at 72% tempo with pitch preserved. The six standalone picture-game prompts use Kokoro’s `af_heart` voice. If a clip fails, the app prefers an available American English female browser voice and uses the device's English speech synthesis as a fallback. Voice availability varies by device and Telegram WebView.

To generate replacement clips with Kokoro, install `kokoro-onnx==0.6.1` in a Python virtual environment and put FFmpeg with `libmp3lame` on your path. Download `kokoro-v1.0.int8.onnx` and `voices-v1.0.bin` from the [Kokoro ONNX v1.0 release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) and run:

```sh
python scripts/generate-audio.py /path/to/kokoro-v1.0.int8.onnx /path/to/voices-v1.0.bin
```

The [Kokoro model](https://huggingface.co/hexgrad/Kokoro-82M) is licensed under Apache 2.0. The published site uses the generated MP3s directly.

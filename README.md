# Yuli’s World · העולם של יולי

A voice-controlled Hebrew math game for a child who can count but can’t yet read or use a trackpad. Built with Codex for a Mac at home.

## Want to make this for your own child?

You can. This copy was made for one child, and an agent can make one for yours: their name, Hebrew that matches them, a voice, and an app on your Mac.

The steps for the agent are in [AGENTS.md](AGENTS.md). You do not have to follow them yourself. Open this folder with your agent and paste:

```
Read AGENTS.md and follow it from the top. Before you change any files, ask me the questions under "Ask the parent first". Then personalize this Hebrew voice math game for my child, create the narration, build it, and check that it runs. Keep API keys, recordings, and the speech model out of git.
```

![Lulu with four strawberries on one side and two on the other](gameplay.png)

[Read the project story](https://shuky-ai-portfolio.ashuky.chatgpt.site/projects/yuli-math.html) · [מדריך בעברית](README.he.md)

## How it plays

An adult opens the game and enables the microphone. A character asks a question in Hebrew. The microphone turns green one second before the question ends, so the child can answer early. Say a number, **שוב** to repeat, **עזרה** for help, or **די** to stop.

Each six-question adventure ends with an animal hatching. The game practices numbers from 1 to 12, keeps related arithmetic questions on the same group of objects, and adjusts each skill independently. A missed answer prompts a slow, spoken count with a highlight for each object.

## Run on Apple Silicon

The Mac build expects Chrome, Apple command line tools, Homebrew under `/opt/homebrew`, and Python 3. Install the local libraries and the Hebrew macOS voice Carmit before generating narration.

```sh
brew install python whisper-cpp ggml ffmpeg
python3 narrate.py
sh build.sh
open dist/Yuli.app
```

For speech input, supply the ivrit.ai Hebrew Whisper model in GGML format at `~/podcast-digest/models/ggml-ivrit-large-v3-turbo.bin` or change the model path in `game.py` before building. Without it, choose **משחק בלחיצה** for manual play. The local server uses port 18747.

The original game uses three prerecorded voices. This repository includes the Hebrew scripts and a local generator that uses one installed Mac voice. Run `say -v '?'` to list available voices. Set `HEBREW_VOICE` to select another Hebrew voice. The generator skips existing clips. Replace them with your own recordings using the filenames in `voice-map.json` and rebuild.

## What stays local

During play, the browser sends microphone audio to the local Python server. The speech engine runs on the Mac. Audio stays in memory. Progress and collected animals live in Chrome’s local storage. The repository excludes the model, recordings, credentials and player data.

## Explore the code

- [Adaptive question planner](public/lessons.js)
- [Speech timing, Hebrew answers and retries](public/audio.js)
- [Game flow and hints](public/game.js)
- [Local server](game.py) and [Whisper integration](listen.cpp)
- [Reward album](public/rewards.js)

Run `node test.cjs` with a recent version of Node.js to check the question planner, Hebrew parsing and clip mappings without generating audio.

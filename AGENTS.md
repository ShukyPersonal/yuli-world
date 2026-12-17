# Agent playbook: adapt this game for another child

You are setting up this repository for a parent on their own Apple Silicon Mac. The game already runs for one child, יולי (Yuli), addressed in Hebrew as a girl. Your job is to personalize that copy, generate the spoken clips, point speech recognition at a model on this Mac, build it, and check it before a child uses it.

Read this file to the end before you edit. The facts below were taken from this repository. If a file disagrees with this playbook, trust the file, then update the playbook.

Do the work on the parent's Mac. The build is hardcoded for Apple Silicon Homebrew at `/opt/homebrew`. `listen.cpp` loads GGML from `/opt/homebrew/opt/ggml/libexec`, `launch.c` runs `/opt/homebrew/bin/python3`, and `build.sh` links against `/opt/homebrew/include` and `/opt/homebrew/lib`. An Intel Mac, Windows, and iPhone will not build as-is.

Keep personal details out of git. No home-directory paths, email addresses, API keys, or tokens in any committed file. The child's name belongs in the game files. It does not belong in a secret.

## Ask the parent first

Stop and ask these four questions before you change files, generate audio, or install packages. If the parent's message already answers one, do not ask it again.

1. **The child's name in Hebrew and in English.** Hebrew is what the characters say and what the Hebrew screens show. English is the Mac app name and the parents' panel. If the parent only has one form, agree on the other with them. Do not invent a different name.
2. **The child's gender, for Hebrew grammar.** The copy in the repo speaks to a girl. A boy needs different verb and pronoun forms in the narration and on screen. This is about the child, not about the three characters.
3. **Voice path.** ElevenLabs on the free tier (warmer Hebrew, and the three characters can have different voices) or the built-in macOS voice Carmit (offline, one voice for every character). Recommend ElevenLabs unless the parent wants the game to stay fully offline.
4. **How they will open the game.** A clickable `.app` (what a parent will actually use) or `python3 game.py` from this folder. Recommend the `.app` unless they only want a terminal.

Do not ask about new characters, colors, or lessons unless the parent brings that up.

Tell the parent, in the same conversation, what leaves the Mac:

- With ElevenLabs, the script text in `public/lines.json` is sent to ElevenLabs to make the recordings. The child's microphone audio is not.
- With Carmit, the script and the microphone both stay on the Mac.
- During play, either way, Chrome sends microphone audio only to the local Python server. `listen.cpp` runs whisper.cpp on this Mac. Nothing in `game.py` uploads audio.

## What is in the repo

| Path | Role |
| --- | --- |
| `public/index.html` | Page shell. Title `העולם של יולי`. Loads the scripts below. |
| `public/lines.json` | Every Hebrew sentence the game can speak. Keys stay stable. |
| `voice-map.json` | 261 mp3 filenames. Each maps to a `world` (`cafe`, `magic`, `space`) and a `key` in `lines.json`. No sentence text of its own. |
| `public/audio.js` | Plays `public/voice/<file>.mp3`, records the mic, parses Hebrew answers. |
| `public/game.js` | Rounds, home screen, parents panel. Saves progress in `localStorage.yuli2`. |
| `public/lessons.js` | Question planner. Numbers 1–12, six questions a round. |
| `public/rewards.js` | Egg, animal, album. |
| `public/art.js`, `public/animals.js` | Draw the guides, objects, and animals. |
| `public/style.css`, `public/unicorn.svg` | Layout and the browser icon. No child name in either. |
| `game.py` | Local server on `127.0.0.1:18747`. Serves `public/` and `POST /hear`. |
| `listen.cpp` | whisper.cpp process. Language is hardcoded to `he`. |
| `launch.c` | Mac launcher. Starts Homebrew Python inside the app bundle. |
| `build.sh` | Builds `dist/Yuli.app`. |
| `Info.plist` | App name, bundle id, executable name. |
| `narrate.py` | Offline clip generator. macOS `say` plus `ffmpeg`. |
| `test.cjs` | Planner, Hebrew parsing, and voice-map coverage. No audio and no npm packages. |
| `README.md`, `README.he.md` | Human docs. The original project story. |

Not in the repo, and not supposed to be committed (see `.gitignore`):

- `public/voice/*.mp3` — the narration. `public/voice/` and `*.mp3` are ignored. Both click mode and voice mode need all 261 clips. Without them, `speak()` in `public/audio.js` fails when it fetches the mp3.
- The Whisper model `*.bin`.
- `dist/` — the built app.
- `.env*` — where the ElevenLabs key goes.
- `Yuli.icns` — optional. `build.sh` copies it only if the file is present. The browser icon is `public/unicorn.svg`.

Three worlds, three guides. Leave them unless the parent asks:

- `cafe`, world 0, לוּלוּ (Lulu). Filenames have no prefix. The on-screen status says `מדברת`.
- `magic`, world 1, קֶשֶׁת (Keshet). Prefix `v1k`. Status says `מדברת`.
- `space`, world 2, זִיגִי (Ziggy). Prefix `v2k`. Status says `מדבר`.

That status is `public/audio.js`: `guides[w]+(w===2?' מדבר':' מדברת')`. It describes the guide, not the child.

`public/audio.js` builds filenames as `(world===0?'':'v'+world+'k')+key`. `voice-map.json` is the list of files to generate. Do not invent filenames. Addition and subtraction lines are the trap: the file `plus2.mp3` uses the key `plus20`, `v1kplus2.mp3` uses `plus21`, and `v2kplus2.mp3` uses `plus22`. The screen uses the same world-specific line via `questionText()` in `public/game.js`. Edit the Hebrew values only.

The key `end` in `public/lines.json` is not in `voice-map.json` and nothing calls `speak('end')`. The spoken "play again?" line is `more`. The on-screen question is the heading in `public/rewards.js`. Still update `end` when you change the name or the grammar, so the unused line does not keep the old child.

## Order of work

1. Ask the four questions and wait.
2. Edit the name and grammar (checklist below). Do this before any paid or quota-backed audio generation.
3. Point `game.py` at a clean model path.
4. Run `node test.cjs`. Fix what you broke.
5. Generate `public/voice/` (ElevenLabs or Carmit).
6. Download the Hebrew Whisper model.
7. Install the Mac build tools and run `sh build.sh`, or compile `listen` for a local run.
8. Smoke-test with an adult at the microphone. Then hand over the short instructions at the end of this file.

## Personalization checklist

Search the repo yourself before you edit. A search for `יולי`, `Yuli`, `yuli`, and `local.shuky.yuliworld` also hits this file, `README.md`, and `README.he.md`. Those are the original project. The lists below are what the child hears and what the Mac shows.

### Name the child hears and sees

Replace `יולי` with the child's Hebrew name in these strings:

| File | String |
| --- | --- |
| `public/lines.json` | `cafe`, `magic`, `space`, `yes1`, `bye`, `egg`, `effort1`, `effort2`, and the unused key `end` |
| `public/index.html` | `<title>העולם של יולי</title>` |
| `public/game.js` | `<h1>העולם של יולי</h1>` |
| `public/rewards.js` | `אלבום החיות של יולי` |
| `public/audio.js` | the filler word `יולי` inside the `allowed` string in `interpret` |

`יולי` is in `allowed` so a heard phrase can include the name and still parse, the same way `test.cjs` accepts `זיגי, ארבע` and `קשת חמש`. Add each whitespace-separated word of the new Hebrew name to that list. `לולי` in the same list is a mishearing of לוּלוּ, not the child. Leave `לולי`.

Eighteen clips contain the name, because `yes1`, `bye`, `egg`, `effort1`, and `effort2` are recorded once per world, and `cafe` / `magic` / `space` once each. `end` is text only.

English name:

| File | String | What to do |
| --- | --- | --- |
| `public/game.js` | `Yuli’s adventures` | The apostrophe is the Unicode character `’` (U+2019). Use the child's English name. |
| `Info.plist` | `CFBundleName` = `Yuli` | Finder and menus. |
| `build.sh` | `app=dist/Yuli.app/Contents` and the two `codesign` lines that say `dist/Yuli.app` | The filename is what the parent sees in Finder. |

`build.sh` does not use the `app` variable for codesign:

```sh
codesign --force --sign - dist/Yuli.app
codesign --verify --deep --strict dist/Yuli.app
```

If you rename the bundle, change `app=...` and both of those lines. Leaving either one makes `sh build.sh` fail at the end.

Leave these `Yuli` / `yuli` occurrences alone unless you are renaming the whole bundle internals as one set:

- `Info.plist` `CFBundleExecutable` (`Yuli`) and `CFBundleIconFile` (`Yuli.icns`). There is no `Yuli.icns` in the repo.
- `build.sh` outputs `Contents/MacOS/Yuli` and `Contents/Resources/Yuli`.
- `launch.c` does `chdir("../Resources/Yuli")` and then runs `game.py`. The executable name, the Resources folder, and `CFBundleExecutable` must match each other. They do not have to match the `.app` filename.
- `game.py` answers `GET /ping` with `{"yuli": true}` and the already-running check looks for that key. Both sites are in `game.py`. The child never sees it.
- `public/game.js` stores progress under `localStorage.yuli2` (one read, one write). A new Mac has no saved games. Changing the key only matters if this Chrome profile already has a game saved for יולי.

Do not rewrite `README.md` or `README.he.md` titles, and do not change the portfolio link `https://shuky-ai-portfolio.ashuky.chatgpt.site/projects/yuli-math.html`. Those describe the original project. A repo-wide replace of `yuli` breaks that URL.

After the edit, this should print nothing:

```sh
git grep -n 'יולי' -- public Info.plist
```

### Hebrew grammar

The narration and the buttons speak to a girl. For a girl, leave the grammar. Only the name changes.

For a boy, change how the game addresses the child. Do not change the guides' gender (`מדברת` / `מדבר`), the animals (`חמוד` agrees with חתלתול, כלבלב, and the other masculine nouns), or `זאת` / `איזו` (they agree with ביצה and הפתעה).

Most of the word `את` in `public/lines.json` is the object marker, as in `תגידי את המספר` and `אסתיר את מה`. Leave those. The pronoun is the word to change.

In `public/lines.json`, change the address forms and keep the niqqud. The vowels are there so the line is not read as a different word (`אַתְּ` versus the object marker `את`).

| Current | Boy |
| --- | --- |
| `אַתְּ` | `אַתָּה` |
| `תעני` | `תענה` |
| `בואי` | `בוא` |
| `ברוכה הבאה` | `ברוך הבא` |
| `תסתכלי` | `תסתכל` |
| `תוכלי` | `תוכל` |
| `שלךְ` | `שלךָ` |
| `רוֹצָה` | `רוֹצֶה` |
| `תגידי` | `תגיד` |
| `תַּגִּידִי` | `תַּגִּיד` |
| `תראי` | `תראה` |
| `שאת ממשיכה` | `שאתה ממשיך` |
| `יכולה` | `יכול` |

Keys that contain one of those forms: `intro`, `cafe`, `magic`, `space`, `compare`, `help`, `again`, `end`, `listen`, `more`, `check1` through `check10`, `explain`, `egg`, `albumAsk` (`תגידי` only), `pet0` through `pet8` (`תראי`), `effort2`, `pair`, `only`, `onward`, `remain`, `look`, `againSlow`, `peek`, `cue`, `colorPair`, `smaller`, `pairLess`.

`pet9`, `pet10`, and `pet11` do not address the child. Leave them.

On screen, for a boy:

| File | Current | Boy |
| --- | --- | --- |
| `public/game.js` | `בואי נשחק` | `בוא נשחק` |
| `public/game.js` | `מפעילה את המיקרופון…` | `מפעיל את המיקרופון…` |
| `public/rewards.js` | `את רוצה לשחק שוב?` | `אתה רוצה לשחק שוב?` |

`מפעילה` is the status line while Chrome asks for the microphone. It is feminine for every world today. The ellipsis is the single character `…`.

`עכשיו תורך` in `public/audio.js` is the same spelling for a boy and a girl. Leave it.

Recognition in `public/audio.js` should accept the way this child talks. Add forms. Do not remove the girl's forms: `test.cjs` asserts them, and adding words does not break those asserts.

- In the `allowed` string, add `יודע`, `חושב`, and `סופר` next to `יודעת`, `חושבת`, and `סופרת`. Also add the child's name, as above.
- In the `has(...)` stop list, `עייפה` is present and `עייף` is not. Add `עייף`.
- The end-of-game regex `לא (יודעת|בטוחה)` does not match `לא יודע` or `לא בטוח`. Extend it to `לא (יודעת|יודע|בטוחה|בטוח)`.
- `/לא יודע/` on the help branch already matches both `לא יודע` and `לא יודעת`. Leave it.
- `playWords` already contains both `בואי` and `בוא`. The help list already contains both `תעזרי`/`תעזור` and `תספרי`/`תספור`. Leave them.

`test.cjs` loads `public/audio.js` and checks phrases including `אני יודעת ארבע`, `אני לא יודעת`, `אני חושבת שיש כאן שישה כוכבים`, `תספרי איתי`, `לא יודעת`, and `לא בטוחה`. Run `node test.cjs` after the grammar edit. It needs Node.js and no `npm install`. There is no `package.json`. If `node` is missing, `brew install node`.

Optional, only if short answers swallow the child's name: `listen.cpp` biases short clips with the prompt `אחת שתיים שלוש ארבע חמש שש שבע שמונה תשע עשר אחת עשרה שתים עשרה כן לא שוב עזרה די`. You may append the child's Hebrew name. Do not remove the number words. Language stays `p.language="he"`.

### Bundle id

`local.shuky.yuliworld` appears once, as `CFBundleIdentifier` in `Info.plist`. Change it to an ASCII reverse-DNS id for this family, lowercase, with no spaces, for example `local.family.childworld`. It is not referenced anywhere else. No entitlements file.

### Leave the game logic alone

Do not rename keys in `public/lines.json` or entries in `voice-map.json`. Do not change the port `18747`, the planner in `public/lessons.js`, the drawing functions in `public/art.js` and `public/animals.js`, or `public/style.css`. The Hebrew README tells editors to keep keys, function names, classes, and the element structure the animations use. Follow that.

`public/game.js` parents panel says `Narration generated with ElevenLabs.` Keep that sentence when the clips come from ElevenLabs. When they come from `narrate.py`, rewrite the sentence so the panel stays true.

## Count the spoken characters before you call ElevenLabs

`voice-map.json` is 16,831 characters and 16,831 bytes. It is ASCII. It contains filenames, world names, and line keys. It is not the text ElevenLabs bills.

The billed text is the `public/lines.json` value for every entry in `voice-map.json`, counted once per clip. Shared lines are recorded three times, once per world, so they count three times. Measured with Python `len` (one Unicode code point per character, including niqqud, spaces, and punctuation):

| | Clips | Characters |
| --- | ---: | ---: |
| `cafe` | 87 | 2,277 |
| `magic` | 87 | 2,301 |
| `space` | 87 | 2,324 |
| **All three** | **261** | **6,902** |

111 distinct lines make up those clips. Spoken once each they would be 3,148 characters. The generator does not work that way. The unused `end` line is 68 characters and is not part of the 6,902.

Recompute after you edit the lines. A longer name moves the total by a few dozen characters, not by thousands.

```sh
python3 - << 'PY'
import json
from pathlib import Path
lines = json.loads(Path("public/lines.json").read_text())
jobs = json.loads(Path("voice-map.json").read_text())
by = {}
for job in jobs.values():
    by[job["world"]] = by.get(job["world"], 0) + len(lines[job["key"]])
print(sum(by.values()), by, "clips", len(jobs))
PY
```

ElevenLabs bills that number, not the size of the JSON file. Sending the 16,831-character file to the API would be wrong, and it would also look like the job does not fit the free tier. It does.

The Free plan includes 10,000 credits a month. The plan page is [elevenlabs.io/pricing](https://elevenlabs.io/pricing). `eleven_v3` costs 1 credit per character on the API, so 6,902 credits cover this script once. About 3,000 credits remain for a sample clip and a few redos. A second full run in the same month does not fit (6,902 × 2 = 13,804). Free credits do not roll over. Confirm the live numbers on the parent's account before you generate. Plans change.

Do not trim the script to save characters. A fresh free month covers it. Split only when the account has already spent credits this month: generate one world, stop, and run again after the reset. Each world is about 2,300 characters. The generator below skips any mp3 that already has content, so a stopped run resumes.

## ElevenLabs (recommended)

Walk the parent through account setup. Do not create the account for them, and do not put the key in the chat transcript after it has been stored.

1. The parent opens [https://elevenlabs.io](https://elevenlabs.io) and creates a free account. The free plan does not require a card.
2. They open API Keys in account settings, currently [https://elevenlabs.io/app/settings/api-keys](https://elevenlabs.io/app/settings/api-keys), create a key, and copy it. It is shown once.
3. Store it in `.env` at the repo root:

```
ELEVENLABS_API_KEY=...
VOICE_CAFE=...
VOICE_MAGIC=...
VOICE_SPACE=...
ELEVEN_MODEL=eleven_v3
```

`.gitignore` already ignores `.env*`. Check with `git check-ignore -v .env`. Never pass the key as a command-line argument. Never write it into a `.py`, `.md`, or `.json` file. `git status` must not list `.env`.

4. See remaining credits without printing the parent's email. `GET https://api.elevenlabs.io/v1/user` with header `xi-api-key`. Read the numeric quota fields on `subscription` (historically `character_count` and `character_limit`). Remaining must be at least the recomputed character total. If the payload contains an email, do not write it down.

### Model and voice

Hebrew is not in the language list for `eleven_multilingual_v2` or `eleven_flash_v2_5`. Do not use those ids for this game.

`eleven_v3` does list Hebrew (`he`) and works on the text-to-speech endpoint `POST /v1/text-to-speech/{voice_id}`. Confirm against the live catalog before a 261-clip run: `GET https://api.elevenlabs.io/v1/models`. Pick a model with `can_do_text_to_speech` and `he` in its languages. Prefer `eleven_v3` when it still qualifies. If you pick a different model, check its credit rate. At more than 1 credit per character, compare again with the 6,902-character total.

The voice library is not available through the API on the free tier. A community Hebrew voice will fail with a quota or permissions error. Use a premade voice, or a voice this account created.

How to choose:

1. In the ElevenLabs speech UI, set the model to the Hebrew-capable one from the step above.
2. Paste one personalized line, the `cafe` greeting, and play two or three premade voices for the parent.
3. They pick one voice for לוּלוּ, one for קֶשֶׁת, and one for זִיגִי. One voice for all three is fine. Three voices do not cost extra characters. The characters still cost 6,902 because each file is a separate request.
4. Put the voice ids in `VOICE_CAFE`, `VOICE_MAGIC`, and `VOICE_SPACE`. `GET /v1/voices` lists ids for the account. Do not print the API key while you do this.

Generate the `cafe` clip alone, play it for the parent (`afplay public/voice/cafe.mp3`), and only then generate the rest. Delete that mp3 first if you want the script to recreate it. The script skips non-empty files.

### Generator

Save this as `generate_voice.py` in the repo root. Do not commit it. It reads `.env`, writes only the files listed in `voice-map.json`, and skips clips that already exist.

```python
"""Generate public/voice from voice-map.json. The API key stays in the environment."""
import json, os, sys, time, urllib.error, urllib.request
from pathlib import Path

root = Path(__file__).resolve().parent

def load_dotenv(path):
    if not path.is_file():
        return
    for raw in path.read_text().splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip("\"'"))

load_dotenv(root / ".env")
lines = json.loads((root / "public" / "lines.json").read_text())
jobs = json.loads((root / "voice-map.json").read_text())
voices = {w: os.environ[f"VOICE_{w.upper()}"] for w in ("cafe", "magic", "space")}
api_key = os.environ["ELEVENLABS_API_KEY"]
model_id = os.environ.get("ELEVEN_MODEL", "eleven_v3")
out_format = os.environ.get("ELEVEN_FORMAT", "mp3_44100_128")
dest = root / "public" / "voice"
dest.mkdir(exist_ok=True)

by = {}
for job in jobs.values():
    by[job["world"]] = by.get(job["world"], 0) + len(lines[job["key"]])
print(f"{len(jobs)} clips, {sum(by.values())} characters", by)
if "--count" in sys.argv:
    raise SystemExit

only = set(sys.argv[1:])
for name, job in jobs.items():
    if only and name not in only and job["world"] not in only:
        continue
    target = dest / name
    if target.is_file() and target.stat().st_size:
        continue
    text = lines[job["key"]]
    body = json.dumps({
        "text": text,
        "model_id": model_id,
        "language_code": "he",
    }).encode()
    headers = {
        "xi-api-key": api_key,
        "Content-Type": "application/json",
        "Accept": "audio/mpeg",
    }
    for attempt in range(5):
        url = ("https://api.elevenlabs.io/v1/text-to-speech/"
               + voices[job["world"]] + "?output_format=" + out_format)
        req = urllib.request.Request(url, data=body, method="POST", headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=120) as res:
                data = res.read()
                ctype = res.headers.get("Content-Type", "")
            if "json" in ctype or not data or data[:1] in (b"{", b"["):
                raise SystemExit(f"{name}: response was not audio ({ctype})")
            partial = dest / (name + ".partial")
            partial.write_bytes(data)
            partial.replace(target)
            print(name, len(text))
            break
        except urllib.error.HTTPError as err:
            detail = err.read().decode("utf-8", "replace")[:400]
            if err.code == 429 and attempt < 4:
                time.sleep(2 ** attempt)
                continue
            if err.code == 400 and "output_format" in detail and out_format != "mp3_22050_32":
                out_format = "mp3_22050_32"
                continue
            raise SystemExit(f"{name}: HTTP {err.code} {detail}") from None
    time.sleep(0.25)
print("ready", dest)
```

Run `python3 generate_voice.py --count` first and compare with the quota. Then `python3 generate_voice.py cafe.mp3` for the sample. Then `python3 generate_voice.py` for whatever is still missing. To generate a single world after a quota stop: `python3 generate_voice.py cafe`.

If the API rejects `mp3_44100_128` on the free plan, the script retries that clip as `mp3_22050_32`. The game decodes whatever mp3 `decodeAudioData` accepts. Mono is not required.

Send the `lines.json` strings unchanged, niqqud included. Do not "clean" them. The 6,902 count is those strings.

When the run finishes, confirm 261 non-empty files:

```sh
python3 - << 'PY'
import json
from pathlib import Path
jobs = json.loads(Path("voice-map.json").read_text())
bad = [n for n in jobs if not (Path("public/voice")/n).is_file()
       or (Path("public/voice")/n).stat().st_size == 0]
print(len(jobs) - len(bad), "ready;", len(bad), "missing")
print("\n".join(bad))
PY
```

`node test.cjs` does not open the mp3s. A green test with an empty `public/voice/` is expected. The check above is the one that proves the clips exist.

## Offline macOS voice (Carmit)

Use this when the parent does not want an ElevenLabs account. One installed Hebrew voice speaks every character. `narrate.py` does not read the `world` field.

1. Install the voice. System Settings → Accessibility → Spoken Content → System Voice → Manage Voices → Hebrew → Carmit. If the labels moved, search Settings for "Carmit" or "Hebrew".
2. Check it: `say -v '?'` lists voices, and `say -v Carmit "שלום"` should speak. Another installed Hebrew voice can be selected with `HEBREW_VOICE`. The default in `narrate.py` is `Carmit`.
3. `brew install ffmpeg` if `ffmpeg` is not already there. The ElevenLabs path does not need ffmpeg. This one does. `narrate.py` runs `say -v <voice> -o speech.aiff <line>` and then `ffmpeg -v error -y -i speech.aiff -ac 1` to write a mono mp3.
4. From the repo root: `python3 narrate.py`. It creates `public/voice/`, skips a file that already exists and is non-empty, and prints `261 clips ready in .../public/voice`. Delete a clip to regenerate that one line. There is no partial-file guard: an interrupted ffmpeg can leave a non-empty mp3 that the next run will skip. If a clip sounds truncated, delete it and run again.
5. `python3` here is whichever interpreter you have. The `.app` is different: `launch.c` always uses `/opt/homebrew/bin/python3`.

Personalized `lines.json` is picked up automatically. `narrate.py` speaks `lines[job["key"]]` for each `voice-map.json` entry.

## Speech recognition and the model

`game.py` currently loads the model from the original author's other project:

```python
model=pathlib.Path.home()/'podcast-digest/models/ggml-ivrit-large-v3-turbo.bin'
```

That is `~/podcast-digest/models/ggml-ivrit-large-v3-turbo.bin`. A new Mac does not have that folder. Change the assignment to:

```python
model=pathlib.Path.home()/'models'/'ggml-ivrit-large-v3-turbo.bin'
```

Use `Path.home()`, not a path you type out with a username, and not a path relative to the repo. `build.sh` copies `game.py` into `dist/<Name>.app/Contents/Resources/Yuli/` and runs it from there. A path next to the source tree will not exist inside the app. A path under the home directory works both for `python3 game.py` and for the double-clicked app. Do not copy the 1.6 GB model into the app bundle.

The file the game expects is the ivrit.ai Hebrew fine-tune of Whisper large-v3-turbo, in GGML, for whisper.cpp. The publisher's file is `ggml-model.bin` in [ivrit-ai/whisper-large-v3-turbo-ggml](https://huggingface.co/ivrit-ai/whisper-large-v3-turbo-ggml) (about 1.6 GB, Apache-2.0). Save it under the name the new `game.py` path uses:

```sh
mkdir -p "$HOME/models"
curl -L --fail -o "$HOME/models/ggml-ivrit-large-v3-turbo.bin" \
  "https://huggingface.co/ivrit-ai/whisper-large-v3-turbo-ggml/resolve/main/ggml-model.bin"
```

`*.bin` is gitignored. Confirm the download is a real model (well over 1 GB) and not an HTML error page. `ls -lh "$HOME/models/ggml-ivrit-large-v3-turbo.bin"`.

`listen.cpp` receives that path as `argv[1]`, forces Hebrew, and prints `ready` when the model loads. If the file is missing or not a GGML model, the process exits before `ready`, and `game.py` raises `Whisper unavailable`. `POST /hear` then returns 503. `public/audio.js` treats a failed request as "try again", not as a wrong math answer. Click mode (`משחק בלחיצה`) never calls `/hear`, so it still works without the model. Voice mode does not.

Runtime pieces the binary actually needs:

- The model path you wrote into `game.py`.
- `/opt/homebrew/opt/ggml/libexec`, hardcoded in `listen.cpp`.
- `libwhisper` and `libggml` from Homebrew, linked by `build.sh`.

Click mode still needs the 261 mp3 files. The model is only the ear.

## Build, run, and the microphone

Install once, on Apple Silicon:

```sh
xcode-select --install
brew install python whisper-cpp ggml ffmpeg
```

`xcode-select` provides `clang`, `clang++`, and `codesign`. The brew line matches the English README. Confirm the pieces `build.sh` and `launch.c` use:

- `/opt/homebrew/bin/python3`
- `/opt/homebrew/include/whisper.h`
- `/opt/homebrew/lib` containing `libwhisper` and `libggml`
- `/opt/homebrew/opt/ggml/libexec`

Google Chrome must be installed as "Google Chrome". `game.py` opens it with `/usr/bin/open -a 'Google Chrome'`. Safari and Chromium are not substitutes for that launch. The page has to be `http://127.0.0.1:18747`. `game.py` rejects any other `Host` or `Origin`, so `localhost` will not work.

`game.py` and `narrate.py` use the Python standard library only. There is no `requirements.txt` and no pip step.

### Clickable app

From the repo root, after the clips exist and `game.py` points at `~/models/...`:

```sh
sh build.sh
open dist/Yuli.app
```

If you renamed the bundle, open that name instead. `build.sh` copies `Info.plist`, `game.py`, and `public/` (including `public/voice`) into the bundle, compiles `launch.c` to `Contents/MacOS/Yuli`, compiles `listen.cpp` into `Contents/Resources/Yuli/listen`, and ad-hoc signs the binary and the app. The app has no Dock icon (`LSUIElement` is true). Chrome coming to the front is the sign that it launched.

A second double-click, while the server is up, hits "address already in use". `game.py` then requests `/ping`. If the body contains `"yuli": true`, it opens Chrome again and exits. That is the intended relaunch, not a failed build.

The server exits after 150 seconds with no requests. The page calls `/ping` every 25 seconds, so an open tab keeps it alive. Closing the tab lets it exit. To stop it immediately, end the `game.py` process.

Build on the Mac that will run the game. The signature is ad-hoc. A locally built app normally opens without a Gatekeeper detour. If macOS blocks it, use Privacy & Security → Open Anyway, or right-click the app and choose Open.

### Run from the repo instead

`build.sh` copies `public/` into the app at build time. Generate the clips first. If you add or replace mp3 files afterward, run `sh build.sh` again. A source run (`python3 game.py`) serves `public/` live and does not need that second copy.

`sh build.sh` puts `listen` inside the app, not beside the source `game.py`. A source checkout has no `listen` until you compile one:

```sh
clang++ -O2 -std=c++17 -I/opt/homebrew/include -L/opt/homebrew/lib \
  listen.cpp -lwhisper -lggml -o listen
codesign --force --sign - listen
python3 game.py
```

`game.py` runs `./listen` from its own directory. `YULI_TEST=1 python3 game.py` starts the server without opening Chrome. You then open `http://127.0.0.1:18747` yourself. Do not commit `listen` or `dist/`.

### Microphone

An adult does the first launch.

1. macOS asks whether Google Chrome may use the microphone. If the prompt was dismissed: System Settings → Privacy & Security → Microphone → Google Chrome on. The `.app` does not record audio itself. Chrome does. There is no `NSMicrophoneUsageDescription` in `Info.plist`, and it does not need one.
2. Chrome asks for this site. Allow it for `http://127.0.0.1:18747`.
3. If permission is missing, the home screen says `צריך לאשר גישה למיקרופון בכרום` and offers `משחק בלחיצה`. Click mode is the fallback, not a failure of the page. It still needs the mp3 files.

The mic button turns green about one second before a question finishes (`answerLeadMs` is 1000 in `public/audio.js`). The child can answer a number, say `שוב` to repeat, `עזרה` for a hint, or `די` to stop. A wrong number starts a slow count. A second miss speaks the answer.

## Smoke test before a child plays

Do these in order. Stop at the first failure.

1. `node test.cjs` exits 0. It prints planner counts. It does not prove the audio files exist.
2. The voice check above reports `261 ready; 0 missing`.
3. `ls -lh "$HOME/models/ggml-ivrit-large-v3-turbo.bin"` is about 1.6 GB, and `game.py` points there with `Path.home()`.
4. `sh build.sh` exits 0, including `codesign --verify`.
5. `open` the app. Chrome's address bar is `http://127.0.0.1:18747`. The title and the home heading use the child's Hebrew name.
6. The greeting uses the child's name and, for a boy, `בוא` rather than `בואי`. Listen to one line from each world if you generated three voices.
7. `משחק בלחיצה`: tap a number, hear the reaction, finish or leave the round.
8. Voice, with the green microphone: say a number the child would say, then `שוב`, `עזרה`, and `די`.
9. `להורים` opens the English panel. The heading uses the English name. The narration sentence matches how you generated the clips.
10. `git status` does not list `.env`, `public/voice`, `*.mp3`, `*.bin`, `listen`, or `dist`. `git grep` does not find the API key.

Quick ear check without the app, after a local `listen` binary exists:

```sh
printf '' | ./listen "$HOME/models/ggml-ivrit-large-v3-turbo.bin"
```

A loaded model prints `ready` and the command exits 0. Exit code 2 means the file did not load.

## What to tell the parent

Keep it short.

- Double-click the app. Chrome opens the game. There is no Dock icon for the app itself.
- The first time, allow the microphone for Google Chrome, both in the system prompt and in Chrome.
- On the home screen the child picks a world and you press the big play button. `משחק בלחיצה` works with no microphone.
- After the microphone turns green: a number, `שוב`, `עזרה`, or `די`.
- `להורים` shows practice counts. They are practice counts, not an assessment. The panel already says that.
- Progress and the animal album live in this Chrome profile (`localStorage` on this origin). Another browser, or clearing site data, starts the album over.
- Closing the Chrome tab stops the game within a couple of minutes.

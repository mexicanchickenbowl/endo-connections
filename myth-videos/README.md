# Root Canal Myths — five short explainers

Five stand-alone, patient-facing videos (vertical 1080×1920, 30 fps, about 64–73 s each), drawn in a hand-sketched
"chairside" style: pen on paper, handwriting, one highlighter.

| # | Myth | File |
|---|------|------|
| 1 | "Root canals are painful." | `out/01-root-canals-are-painful.mp4` |
| 2 | "Root canals make you sick." | `out/02-root-canals-make-you-sick.mp4` |
| 3 | "Just pull the tooth instead." | `out/03-just-pull-the-tooth.mp4` |
| 4 | "No pain means no problem." | `out/04-no-pain-no-problem.mp4` |
| 5 | "Antibiotics will fix it." | `out/05-antibiotics-will-fix-it.mp4` |

Post captions for each video are in [CAPTIONS.md](CAPTIONS.md); subtitle files sit beside the videos as `out/*.srt`.

The narration, the reasoning behind each beat, and the sources are in [SCRIPTS.md](SCRIPTS.md)
(rebuilt from `content/videos.json` by `python3 tools/scripts_md.py`).

The narrator is the ElevenLabs voice "Jack – Warm, Grounded Conversational Host" (model `eleven_v4`), at its natural
speed. The same passage read by ten candidate voices is in `audio/auditions/`.

## How a video is made

Each video is a web page animated by one timeline, photographed frame by frame, then joined with its soundtrack.

```
content/videos.json          scripts (one entry per beat)
audio/vo_takes/              narration takes (AI voice)        → tools/transcribe_all.py, tools/align.py
tools/prep_vo.py             picks a take, sets pauses, writes  content/timing/<id>.json + audio/vo/<id>.wav
src/scenes/v1.js … v5.js     what is drawn and written, cued to spoken words
src/sk.js                    the sketch kit (pen strokes, handwriting, highlighter, doodles, end card)
tools/render.mjs             frames → build/<id>.video.mp4 (silent)
tools/mix.py                 narration + music + pencil sounds → out/<nn>-<slug>.mp4
```

## Rebuilding

```bash
npm install                                  # fonts, GSAP, rough.js (Playwright + Chromium and ffmpeg must be available)
python3 tools/prep_vo.py v1 2                # take 2 for v1, v2 and v5; take 1 for v3 and v4
node tools/render.mjs still v1 5 20 40       # check frames at 5 s, 20 s, 40 s → out/stills/
node tools/render.mjs pages v1               # one still per page, taken just before it turns (everything drawn)
THEME=paper node tools/render.mjs pages v1   # try another look: paper (graph-paper grid), dark (blackboard), dark-grid; the default, plain paper, is "theme" in content/videos.json
node tools/render.mjs video v1 3             # full render with 3 workers (about 3.5 minutes)
node tools/render.mjs cover v1               # the cover image (src/cover.js) → out/covers/
python3 tools/mix.py v1                      # → out/01-root-canals-are-painful.mp4
```

Drawings and text are cued to phrases in the narration (`cue('97 out of 100')`), so a new recording of the same script
re-times the whole video: put the new take in `audio/vo_takes/`, transcribe and align it, and run `prep_vo.py` again.

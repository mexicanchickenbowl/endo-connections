# "LOAD, NOT SPECIES" — a 90-second reel for endodontic residents

A vertical (1080×1920, 30 fps) cut of the B.E.I. *Most Wanted* material, built from the
same cast and house style as `../carousel-most-wanted`. Output: `Endo_Most_Wanted_Reel.mp4`.

## The argument

The carousel ranks ten organisms. The reel makes the point the ranking is really about:

1. Across 40 taxa in the largest semi-quantitative series, **none** separated abscess from
   symptom-free disease by presence alone. Four did — but only above 10⁵ cells.
2. So load, not species, is what tracks with symptoms — and load is what shaping and
   irrigation move.
3. *E. faecalis* is a retreatment organism (77%), not an abscess organism (5%), and it is
   killed at pH 11.5 though it survives 11.1.
4. The organisms that actually outlast treatment are the streptococci (47% / 47%) and
   *F. nucleatum* (40%).

Every figure is in `../carousel-most-wanted/FACTCHECK.md` with its study, method and n.

## Files

| File | What it is |
|---|---|
| `script.md` | Narration, line by line, with the on-screen beat and the PMID for each |
| `timings.json` | Word-level timings returned with the generated voiceover, used for sync |
| `vo/line01…10.mp3` | The narration clips (ElevenLabs, "Jacob L." documentary voice) |
| `vo/fetch.sh` | How those clips were downloaded |
| `reel.py` | Canvas, chrome, sprite placement, captions, widgets |
| `scenes.py` | The ten scenes, each cued to the words of its narration line |
| `render.py` | Renders scenes to MP4 and concatenates them |
| `caption.md` | Post copy for Instagram / LinkedIn |

## Rebuilding

```sh
cd ../carousel-most-wanted && ./get_fonts.sh      # once; fonts are not committed
cd ../reel-most-wanted
python3 render.py all          # ~10 min on 4 cores → Endo_Most_Wanted_Reel.mp4
python3 render.py preview 6 9  # a single still, for checking a beat
```

Narration is sped to 1.08× at mux time (`SPEED` in `reel.py`); scene cues are divided by
the same factor, so the animation stays locked to the words if you change it.

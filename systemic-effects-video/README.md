# Beyond the tooth: systemic effects of treating apical periodontitis

A 3 min 45 s narrated whiteboard data-explainer (1920×1080, 30 fps) on what happens to
blood markers after endodontic treatment.

- Final video: `renders/endo-systemic-effects-whiteboard.mp4` (captions embedded; also `renders/captions.srt`)
- Vertical 9:16 for Instagram (1080×1920, captions burned in, layouts redrawn for the tall frame):
  - `renders/endo-systemic-effects-reel-9x16.mp4`: 2 min 58 s. Leaves out the metabolism scene and the
    sources card so it stays inside Instagram's 3-minute limit for recommending a Reel to non-followers.
  - `renders/endo-systemic-effects-vertical-9x16.mp4`: the full 3 min 46 s.
  - `renders/instagram-caption.txt`: post caption with the references (the Reel cut points to it).
  - `renders/reel-cover.png`: cover frame.
- Under-3-minute cut with a male narrator ("Jack"), 2 min 49 s, same scenes as the Reel cut:
  - `renders/endo-systemic-effects-reel-9x16-jack.mp4`: vertical 1080×1920, captions burned in.
  - `renders/endo-systemic-effects-short-16x9-jack.mp4`: landscape 1920×1080, captions embedded
    (also `renders/captions-short-jack.srt`).
  - The same two with a music bed: `renders/endo-systemic-effects-reel-9x16-jack-music.mp4` and
    `renders/endo-systemic-effects-short-16x9-jack-music.mp4`.
- Full-length cut with the same narrator and music bed, 3 min 36 s, every scene plus the sources
  card, with the corrected metabolism scene. These replace the two full-length files above, which
  predate that correction:
  - `renders/endo-systemic-effects-full-16x9-jack-music.mp4`: landscape 1920×1080, captions embedded
    (also `renders/captions-full-jack.srt`).
  - `renders/endo-systemic-effects-full-9x16-jack-music.mp4`: vertical 1080×1920, captions burned in.
- Style comparison (whiteboard / editorial / dark, same chart): `renders/style-comparison.mp4`
- Literature note on persistent lesions and CRP: `RESEARCH-NOTE-persistent-lesions.md`

Educational summary of published research, not medical advice. The narration is a synthetic voice.

## Rebuild

```
npm install
node build-timings.mjs                      # audio/*.mp3 + word timestamps -> src/timings.json
node render.mjs --theme whiteboard --mode full --out out/silent.mp4 --workers 4
node build-audio.mjs --video out/silent.mp4 --out out/final.mp4

# vertical 9:16, full length
node render.mjs --theme whiteboard --mode full --format portrait --out out/vertical-silent.mp4 --workers 4
node build-audio.mjs --video out/vertical-silent.mp4 --out out/vertical.mp4 --burned

# vertical 9:16, under 3 minutes
node build-timings.mjs --cut=reel           # -> src/timings-reel.json
node render.mjs --theme whiteboard --mode full --format portrait --cut reel --out out/reel-silent.mp4 --workers 4
node build-audio.mjs --video out/reel-silent.mp4 --out out/reel.mp4 --timings src/timings-reel.json --name reel --burned

# under 3 minutes, second narrator (clips in audio/jack/), vertical then landscape
node build-timings.mjs --cut=reel --voice=jack   # -> src/timings-reel-jack.json
node render.mjs --theme whiteboard --mode full --format portrait --cut reel --voice jack --out out/reel-jack-silent.mp4 --workers 4
node build-audio.mjs --video out/reel-jack-silent.mp4 --out out/reel-jack.mp4 --timings src/timings-reel-jack.json --name reel-jack --burned
node render.mjs --theme whiteboard --mode full --cut reel --voice jack --out out/short-jack-silent.mp4 --workers 4
node build-audio.mjs --video out/short-jack-silent.mp4 --out out/short-jack.mp4 --timings src/timings-reel-jack.json --name short-jack

# the same two with the music bed
npm run music:bed                                # audio/music/warm-curious-original.mp3 -> warm-curious-bed.mp3
node build-audio.mjs --video out/reel-jack-silent.mp4 --out out/reel-jack-music.mp4 --timings src/timings-reel-jack.json --name reel-jack-music --burned --music audio/music/warm-curious-bed.mp3 --music-fade 0.5
node build-audio.mjs --video out/short-jack-silent.mp4 --out out/short-jack-music.mp4 --timings src/timings-reel-jack.json --name short-jack-music --music audio/music/warm-curious-bed.mp3 --music-fade 0.5

# full length, second narrator, with the music bed (landscape then vertical); drop --music for none
node build-timings.mjs --voice=jack              # -> src/timings-jack.json
npm run music:bed:full                           # -> audio/music/warm-curious-bed-full.mp3
node render.mjs --theme whiteboard --mode full --voice jack --out out/full-jack-silent.mp4 --workers 4
node build-audio.mjs --video out/full-jack-silent.mp4 --out out/full-jack-music.mp4 --timings src/timings-jack.json --name full-jack-music --music audio/music/warm-curious-bed-full.mp3
node render.mjs --theme whiteboard --mode full --format portrait --voice jack --out out/vertical-jack-silent.mp4 --workers 4
node build-audio.mjs --video out/vertical-jack-silent.mp4 --out out/vertical-jack-music.mp4 --timings src/timings-jack.json --name vertical-jack-music --burned --music audio/music/warm-curious-bed-full.mp3
```

Music bed: add `--music <file>` to any `build-audio.mjs` line. The track is levelled to
`--music-lufs` (default -27), dips while the narrator speaks so it sits about 17 dB under the voice,
and fades out over the last `--music-fade` seconds (default 2). The music is an ElevenLabs Music
instrumental ("warm and curious": felt piano, pizzicato strings, marimba, 96 BPM). Each cut has its
own edit of the track, so the final chord lands just after the last word: `warm-curious-bed.mp3`
for the Jack short cut and `warm-curious-bed-full.mp3` for the Jack full-length cut (50 seconds of
the track are played twice, joined on a bar line). Another cut needs its own edit. The prompt, the
other two styles that were tried and both edits are in `audio/music/options.json`.

The vertical layouts are in `src/full-portrait.js`. They keep the top 250 px and the bottom 430 px
clear for the Reels header, caption and buttons; add `--captions 0` to render without burned-in captions.

Needs Node, Playwright with Chromium, and ffmpeg. `--theme editorial` or `--theme dark` renders
the same scenes in the other two styles (label spacing was tuned for the whiteboard fonts, so those
two need a spacing pass before a full render); `--still 12.5,40` writes single frames to `out/stills/`.

Every frame is drawn from code (`src/`): an SVG stage, rough.js strokes, one paused GSAP timeline
that the renderer seeks frame by frame. Drawings are cued to the narration's word timestamps, so
re-recording a clip and re-running the three commands re-syncs the picture.

Narrators: `audio/` is "Emily - American Documentary Narrator"; `audio/jack/` is "Jack - Warm,
Grounded Conversational Host". Both are ElevenLabs library voices on `eleven_v4`. The script is
the same except scene 6: Jack's take has the corrected wording, `audio/s6.mp3` is the earlier one. A new voice is a folder of clips plus `--voice=<folder>`.

Each clip's script is in `audio/sN.words.json` (`prompt`). Terms the voice misreads are sent as IPA
between slashes: endothelin is `/ˌɛndoʊˈθiːlɪn/` (en-doh-THEE-lin). Captions show the written form
(`endothelin-1`, `ICAM-1`), mapped in `src/caption-cues.js`.

## Why this style

- Whiteboard animation improved retention and engagement over the same content as audio, text or
  slides (Türkay 2016, *Computers & Education* 98:102–114).
- The benefit of watching a diagram being drawn depends on seeing the hand; a draw-on with no hand
  did not beat a static diagram (Fiorella & Mayer 2016, *J Educ Psychol* 108:528–546). The hand is
  on screen here for that reason.
- Staged, simple transitions help people follow changes in a chart (Heer & Robertson 2007, *IEEE
  TVCG* 13:1240–1247); animation suits narrated presentation more than analysis (Robertson et al.
  2008, *IEEE TVCG* 14:1325–1332).
- Animation and pictographs raise engagement in data videos (Amini et al. 2018, *AVI '18*).
- Short videos in an informal hand-drawn style hold attention longer (Guo, Kim & Rubin 2014, *L@S '14*).

## Chart choices

| Scene | Form | Why |
|---|---|---|
| Prevalence | 10-person icon row | "1 in 2" is a frequency; people read counts better than percentages |
| hs-CRP | Arrow plot on the AHA/CDC risk bands | Before and after on one shared axis; the bands give the number meaning |
| Risk category | 15-person icon array + two meters | Individual patients, not only the mean |
| Endothelial markers | Direction-only arrows to the control level | The abstract gives direction, not values, so no magnitudes are drawn |
| Flow-mediated dilation | Two-point slope from a zero baseline | One before, one after; honest scale |
| Metabolomics | 44-dot waffle + true-scale timeline | 24 of 44 as a count; events placed at their real times |
| Caveats | Evidence ladder + GRADE stamp | Shows where the evidence stops |

## Sources

Based on articles retrieved from PubMed. Figures are from the published abstracts; the follow-up
sample sizes for 4 and 5 and the cohort link between 9, 10 and 11 are from the full texts.

1. Tibúrcio-Machado CS et al. Int Endod J 2021;54:712–735. Prevalence 52% (95% CI 42–56%), 114 studies. https://doi.org/10.1111/iej.13467
2. Georgiou AC et al. J Endod 2019;45:1279–1295. CRP, IL-6 and ADMA higher with apical periodontitis. https://doi.org/10.1016/j.joen.2019.07.017
3. Poornima L et al. Int Endod J 2021;54:501–508. hs-CRP 2.88 to 1.34 mg/L at 6 months; 10 of 15 dropped a risk category. https://doi.org/10.1111/iej.13444
4. Kumar G et al. J Endod 2022;48:1020–1028. Asymptomatic lesions: 3.37 to 1.79 mg/L at 6 months (22 of 25 followed). https://doi.org/10.1016/j.joen.2022.05.003
5. Bhardwaj S et al. Cureus 2025;17:e87723. Coronary artery disease: median 1.95 to 0.55 mg/L at 12 months; high-risk band 26% (9 of 35 at baseline) to 0% (0 of the 28 followed). https://doi.org/10.7759/cureus.87723
6. Jakovljevic A et al. Int Endod J 2025;58:171–192. Pooled hs-CRP 2.26 to 1.28 mg/L at 6 months. https://doi.org/10.1111/iej.14164
7. Bergandi L et al. J Endod 2019;45:500–506. IL-1, sCD14, ET-1, ICAM-1 and E-selectin fell to control levels. https://doi.org/10.1016/j.joen.2019.01.018
8. Chauhan N et al. Clin Oral Investig 2023;27:5617–5625. Flow-mediated dilation 4.84% to 7.68%; c-IMT 0.62 to 0.59 mm. https://doi.org/10.1007/s00784-023-05183-z
9. Zhang Y et al. J Transl Med 2025;23:1195. 24 of 44 serum metabolites changed over 2 years. Same 65-patient cohort as 10 and 11 (retreatment or apical surgery). https://doi.org/10.1186/s12967-025-07110-0
10. Al-Abdulla N et al. Int Endod J 2023;56:1499–1516. Two-year recall (37 of the 65): hs-CRP, HbA1c, LDL (and HDL) lower. https://doi.org/10.1111/iej.13979
11. Bakhsh A et al. Int Endod J 2022;55:923–937. Transient rise at 3 months after retreatment or surgery. https://doi.org/10.1111/iej.13786
12. Garrido M et al. Int Endod J 2024;57:406–415. Clear fall in hs-CRP only in patients starting at 1 mg/L or higher. https://doi.org/10.1111/iej.14029
13. González-Quintanilla D et al. Clin Oral Investig 2026. Lesions healed, hs-CRP unchanged. https://doi.org/10.1007/s00784-026-07322-8
14. Silva Araújo R et al. Clin Oral Investig 2026. Meta-analysis; certainty of evidence very low. https://doi.org/10.1007/s00784-026-06857-0

Risk bands are the AHA/CDC hs-CRP categories (below 1, 1 to 3, above 3 mg/L). One retracted paper
(Wang 2023, *Heliyon*) was found in the search and left out.

Fact check, December 2026: every figure was re-read against PubMed and, where open access, the full
text. On-screen sample sizes for 4 and 5 and the label for 12 were corrected. Scene 6 said
"a related cohort" and "followed sixty-five patients for two years"; 9 and 10 are the same cohort,
and 37 of the 65 were seen at two years. That is corrected on screen and in the narration of the
Jack full-length cut. The two Emily full-length files still carry the earlier scene 6; rebuilding
them from source gives the corrected screen text with the earlier narration until `audio/s6.mp3` is
re-recorded from the script in `audio/jack/s6.words.json`. A second 2026
meta-analysis (Lyra CVV et al. *ScientificWorldJournal* 2026, https://doi.org/10.1155/tswj/5896031)
also found lower hs-CRP at 6 months, no change in IL-6, TNF-α or IL-1β, and rated certainty low.

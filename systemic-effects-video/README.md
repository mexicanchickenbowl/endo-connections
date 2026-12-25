# Beyond the tooth: systemic effects of treating apical periodontitis

A 3 min 45 s narrated whiteboard data-explainer (1920×1080, 30 fps) on what happens to
blood markers after endodontic treatment.

- Final video: `renders/endo-systemic-effects-whiteboard.mp4` (captions embedded; also `renders/captions.srt`)
- Style comparison (whiteboard / editorial / dark, same chart): `renders/style-comparison.mp4`
- Literature note on persistent lesions and CRP: `RESEARCH-NOTE-persistent-lesions.md`

Educational summary of published research, not medical advice. The narration is a synthetic voice.

## Rebuild

```
npm install
node build-timings.mjs                      # audio/*.mp3 + word timestamps -> src/timings.json
node render.mjs --theme whiteboard --mode full --out out/silent.mp4 --workers 4
node build-audio.mjs --video out/silent.mp4 --out out/final.mp4
```

Needs Node, Playwright with Chromium, and ffmpeg. `--theme editorial` or `--theme dark` renders
the same scenes in the other two styles (label spacing was tuned for the whiteboard fonts, so those
two need a spacing pass before a full render); `--still 12.5,40` writes single frames to `out/stills/`.

Every frame is drawn from code (`src/`): an SVG stage, rough.js strokes, one paused GSAP timeline
that the renderer seeks frame by frame. Drawings are cued to the narration's word timestamps, so
re-recording a clip and re-running the three commands re-syncs the picture.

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

Based on articles retrieved from PubMed. Figures are from the published abstracts.

1. Tibúrcio-Machado CS et al. Int Endod J 2021;54:712–735. Prevalence 52% (95% CI 42–56%), 114 studies. https://doi.org/10.1111/iej.13467
2. Georgiou AC et al. J Endod 2019;45:1279–1295. CRP, IL-6 and ADMA higher with apical periodontitis. https://doi.org/10.1016/j.joen.2019.07.017
3. Poornima L et al. Int Endod J 2021;54:501–508. hs-CRP 2.88 to 1.34 mg/L at 6 months; 10 of 15 dropped a risk category. https://doi.org/10.1111/iej.13444
4. Kumar G et al. J Endod 2022;48:1020–1028. Asymptomatic lesions: 3.37 to 1.79 mg/L at 6 months. https://doi.org/10.1016/j.joen.2022.05.003
5. Bhardwaj S et al. Cureus 2025;17:e87723. Coronary artery disease: median 1.95 to 0.55 mg/L at 12 months; high-risk band 26% to 0%. https://doi.org/10.7759/cureus.87723
6. Jakovljevic A et al. Int Endod J 2025;58:171–192. Pooled hs-CRP 2.26 to 1.28 mg/L at 6 months. https://doi.org/10.1111/iej.14164
7. Bergandi L et al. J Endod 2019;45:500–506. IL-1, sCD14, ET-1, ICAM-1 and E-selectin fell to control levels. https://doi.org/10.1016/j.joen.2019.01.018
8. Chauhan N et al. Clin Oral Investig 2023;27:5617–5625. Flow-mediated dilation 4.84% to 7.68%; c-IMT 0.62 to 0.59 mm. https://doi.org/10.1007/s00784-023-05183-z
9. Zhang Y et al. J Transl Med 2025;23:1195. 24 of 44 serum metabolites changed over 2 years. https://doi.org/10.1186/s12967-025-07110-0
10. Al-Abdulla N et al. Int Endod J 2023;56:1499–1516. Two-year recall: hs-CRP, HbA1c, LDL (and HDL) lower. https://doi.org/10.1111/iej.13979
11. Bakhsh A et al. Int Endod J 2022;55:923–937. Transient rise at 3 months after retreatment or surgery. https://doi.org/10.1111/iej.13786
12. Garrido M et al. Int Endod J 2024;57:406–415. hs-CRP fell only when raised at baseline. https://doi.org/10.1111/iej.14029
13. González-Quintanilla D et al. Clin Oral Investig 2026. Lesions healed, hs-CRP unchanged. https://doi.org/10.1007/s00784-026-07322-8
14. Silva Araújo R et al. Clin Oral Investig 2026. Meta-analysis; certainty of evidence very low. https://doi.org/10.1007/s00784-026-06857-0

Risk bands are the AHA/CDC hs-CRP categories (below 1, 1 to 3, above 3 mg/L). One retracted paper
(Wang 2023, *Heliyon*) was found in the search and left out.

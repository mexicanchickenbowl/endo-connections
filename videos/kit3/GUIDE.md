# kit3: the dark 3D kit ("why the file broke" look)

Near-black stage (#05070B with navy glow), real three.js objects under one studio light set, glassy fresnel shells,
glowing accents, dark instrument panels, small tracked mono tags, bold white headlines, bloom, grain, vignette.
A headless Chromium draws every frame; each frame is a pure function of time.

    cd /home/user/endo-connections/videos
    node kit3/render.mjs <slug> --stills=1.2,9,20            # full-size stills      -> <slug>/out3/at-1.20.jpg ...
    node kit3/render.mjs <slug> --stills=1,5,9,14 --sheet=x  # those times, one sheet -> out3/x.jpg  (--cols=3 --w=540)
    node kit3/render.mjs <slug> --sheet                      # one frame every ~1.5 s -> out3/sheet.jpg
    node kit3/render.mjs <slug> --strip=4,5.2                # 12 moments in a row: check motion -> out3/strip.jpg
    node kit3/render.mjs <slug> --cover                      # out3/cover.jpg
    node kit3/render.mjs <slug> --from=22 --to=26            # a short piece with sound -> out3/<slug>_22-26.mp4
    node kit3/render.mjs <slug> [--workers=3]                # whole video + cover (run centrally, not while iterating)
    node kit3/render.mjs demo --sheet                        # the look test in kit3/demo
Flags: `--nocaptions`, `--nochrome`, `--png` (stills as PNG). A still costs about 0.3 s, plus 1 s to start; the full
render about 0.2 s per frame with 3 workers (a 52 s video: about 5 minutes). At most 3 previews run at once, others queue.
Look at your stills (Read tool) before you believe anything. Errors in a scene stop the render with the stack trace.

## Files
- `engine/core.js` maths, easing, seeded random, palette `C`, fonts `F`, `OW`=1080, `OH`=1920.
- `engine/draw.js` canvas-2D vocabulary. `engine/file3d.js` three.js stage, rotary file, glass, camera.
- `engine/stage.js` page boot and film runner. `chrome.js` frame furniture, captions, cover text, HUD bits.
- `timing.js` narration clock. `render.mjs` the renderer. `demo/scene3.js` a complete small example.
- `teeth.js`, `tissue.js`, `tools.js`, `hud.js`: libraries (other authors). If present they load as `kit.teeth`, ... (below).
- Per video: `<slug>/scene3.js` (new, yours). Never touch scene.js, script.json, timing.json, narration.flac, evidence.json.

## scene3.js
A browser ES module. It gets the narration clock and the kit, and returns the scenes.

    export function build({ K, at, beats, kit, script }) {      // may be async
      const { C, F, ease, inv, prog, text, panel, tag, THREE } = kit;
      const st = kit.stage(), rig = st.rig('hero');             // build 3D objects ONCE here, never inside draw()
      ...
      return [ { id: 'hook', t0: 0, t1: beats.b3.t0 + 0.25, accent: '#2A5FD0',
                 draw(ctx, t, lt, frame) { ... } }, ... ];
      // or: return { scenes: [...], cover: {...}, chrome: {...}, captions: {...}, sfx: [...], bloom: 0.24 };
    }
- **Scene** `{ id, t0, t1, accent, fadeIn = 0.5, fadeOut = 0.5, cut, draw(ctx, t, lt, frame) }`. `t` film seconds, `lt = t - t0`,
  `frame` the frame number (seed for shake). `draw` paints a transparent 1080x1920 layer; the kit puts it on the living
  background and cross-dissolves overlapping scenes with a slight zoom (`cut: true` = plain dissolve). Overlap scenes by
  about 0.5 s (`t1 = next.t0 + 0.5`). `accent` tints the background glow while the scene is up.
- `draw` must depend only on `t` (and `frame`): no Date, no Math.random (use `kit.mulberry32(seed)`, `kit.hash(n)`), no state
  carried from frame to frame. Frames are rendered out of order by parallel workers.
- **Numbers appear at their sourced value** at the spoken word. Never count up through in-between values. Bars may grow.
- The kit draws on top, and you never redraw: pill, beat counter, progress segments, handle, the beat's `headline`, the
  beat's `source`, captions. Options: `chrome: { headlines: { b2: false | 'Other text' | { text, hi: ['word'], color, size,
  kicker: 'LAB STUDY' } }, sources: { b4: false | 'text' }, chapters: { b2: 'LAB STUDY' } (small coloured kicker above the
  headline), pill: 'ENDO EXPLAINER', handle: false }`, `captions: false | { y, size, maxWords, mute: [[t0, t1]] }`.
- `cover: { t, text: { y, size, lines: ['How dry', 'is dry?'], color, subY, pillColor, plate: false } | false, draw(ctx, t), clean }`
  or just a time. The cover is the film at time `t` without furniture, plus `cover_headline` and `cover_sub` from
  script.json. `kit.pass.cover` is true while it is drawn (skip callouts there). `draw` adds to it; `clean: true` drops the
  scenes so `draw` paints the whole cover. Instagram's grid shows the middle 3:4 (y 240-1680).
- `sfx: [{ t, name, g }]` optional, names as in kit2/mix.py (tap, thud, slide, whoosh, pop, tick, drop ...). Default: voice only.

## Timing (`K`, same cue rules as kit2, so old cue words still work)
- `at('b3')` start of beat b3. `at('b3', 'sixty')` the moment that word starts. `at('b3', 'the', 1)` the second "the"
  (zero-based). Lower case, punctuation ignored ("13%" keeps its %); if no exact match, a word starting with the cue is
  used. Unknown beat or word: error naming the sentence. Lead reveals by 0.05-0.15 s: `at('b5', '13%') - 0.08`.
- `K.end('b3', 'sixty')` when the word ends; `K.end('b3')` = start of the next beat. `K.has(b, w)`.
- `beats` is an array and a map: `beats[0]`, `beats.b3` (= `K.B.b3`): `{ id, i, t0, t1 (voice stops), end (next beat
  starts), dur, words: [{w, t0, t1}], say, headline, source, number, visual ... }`.
- `K.duration`, `K.voEnd`, `K.beatAt(t)`, `K.script`. Never hard-code seconds.

## The frame (1080 x 1920, origin top left) and Instagram safe areas (`kit.SAFE`)
- y 0-250: nothing to read. y 250-320: pill, counter, handle, progress. Headline baseline y 430 (second line to ~530;
  34 px lower when the beat has a kicker).
- **Stage: x 40-1040, y 560-1330.** The picture lives here; 3D may bleed to every edge and run up behind the headline
  (call `fadeTop(ctx, 300, 640)` after drawing it so the headline stays clean). Nothing that must be read outside y 250-1500.
- y 1392 source line, y 1470 captions (to ~1500). Below 1500 Instagram covers the frame.
- Right edge: keep labels left of x 930 when below y 1000 (like, comment, share buttons).
- Text you add: mono tags 22-26 px tracked caps, labels at least 34 px, the number that matters 100 px or more. Few words.

## 2D drawing (all take `ctx` first; colours are hex strings; most accept `alpha` and a progress `p` 0..1)
- Time: `inv(a, b, x)` 0..1 ramp, `prog(t, t0, dur, ease.out3)`, `window01(t, t0, t1)`, `kit.sw(t, t0, t1, fade)` 0→1→0,
  `ease.{lin,in2,out2,io2,out3,io3,out4,out5,outExpo,outBack,spring}`, `lerp`, `clamp`, `smooth`, `remap`, `fbm`, `vnoise`.
- Type: `text(ctx, str, x, y, { size, weight, fam: F.display | F.text | F.mono, color, align, track, alpha, glow })`,
  `measure`, `reveal` (word-by-word rise), `rich(ctx, [[str, color, weight], ...], x, y, o)`, `kit.fit(ctx, str, width, maxSize)`.
- Shapes: `line`, `polyline(ctx, pts, { p })`, `arrow`, `arc`, `circle`, `rrect(ctx, x, y, w, h, r, { fill, stroke, shadow })`,
  `glow(ctx, x, y, r, color, alpha)` additive blob; `glow: px` on lines and text makes them light sources.
- Panels and labels: `panel(ctx, x, y, w, h, { accent })` the dark instrument card; `tag(ctx, x, y, dx, dy, 'TIP STUCK', p,
  color)` boxed mono tag with a leader to a point; `callout(ctx, {...})`; `pill`; `chip`; `eyebrow`; `marker`; `src`;
  `hbar(ctx, x, y, w, h, p, color, { glow: 1 })` meter; `tick`, `cross`; `kword` (word that slams in).
- Layer tricks: `fadeTop(ctx, y0, y1)`, `band(ctx, y0, y1)` keep only a horizontal band of what is drawn so far (3D above
  a panel), `dim(ctx, a)` darken everything so far, `full(ctx, fn)`.
- Impact: `snapFX(ctx, x, y, ts, { color, power })` flash, rings, sparks, colour split; `slowmo(ts)`.
- Palette `C`: accents `yellow red teal orange blue green violet`; type `ink mute dim line`; ground `bg0 bg1 bg2 navy`;
  `steel`; anatomy `enamel dentin pulp bone marrow gingiva pdl gp sealer water blood lesion`. One accent per idea.

## 3D: one shared stage, rigs, studio light
`const st = kit.stage()` is the only WebGL context (never `new Stage3D`, never a second renderer).
**Units are millimetres.** x right, y up, z toward the viewer. Camera: 26° lens, set with `aim`.

    const rig = st.rig('molar');                       // a pair of THREE.Groups, hidden unless drawn
    rig.add(mesh);                                     // 'solid': rendered every frame (also rig.solid.add(mesh))
    rig.add(shell, 'glass');                           // 'glass': see-through shells, rendered once per camera pose, cached,
                                                       //  composited OVER the solids (also rig.glass.add(shell))
    // inside draw(ctx, t):
    st.aim(wx, wy, sx, sy, ppm, { az, el, roll, sh, frame });   // world point (wx, wy, 0) lands on pixel (sx, sy), at ppm px/mm
    st.draw(ctx, rig, t, tt => { mesh.rotation.y = tt; }, { bloom: 0.3 });
    const [x, y] = st.project(wx, wy, wz);             // world -> pixels, for tags, callouts and glows drawn in 2D on top
- `aim`: `az` orbit about the vertical axis (rad, keep within ±0.4), `el` elevation (0.05), `roll` turns the picture
  (π/2 lays a vertical object on its side), `sh` shake in mm seeded by `frame`. Typical `ppm`: 60 a whole tooth,
  120-180 a root, 250 the apical third. Animate the camera by animating these numbers with `t`. `st.pxPerUnit()`.
- `st.draw(ctx, rig | [rigs], t, update, o)`: `update(tt)` moves and deforms your objects for time `tt` (it is called for
  each motion-blur sub-frame, so use `tt`, not `t`). Options: `bloom` 0.15-0.35; `samples: 3, shutter: 1/60` motion blur
  (only around fast motion: each sample is a full render); `alpha`; `glass: false`; `glassAlpha`; `under: true` (glass
  below the solids); `glassKey` (change it when the glass itself changed); `solidKey` (set while nothing solid moves:
  the layer is cached); `exposure`, `envIntensity`, `key`, `rim`, `envAngle`.
- One `st.draw` renders its rigs with the camera as it is at that moment, so several views per frame are fine
  (aim, draw, aim, draw). The 3D layer is a normal image: draw 2D under it before and over it after.
- **Light.** Everything is lit by the same studio environment (soft box overhead, cool and warm strips, teal bounce;
  it turns slowly, which is what makes highlights travel over metal) plus `st.key` (white) and `st.rim` (blue).
  Polished metal looks right with the defaults (`...kit.LIGHT.metal`). Pale matte things (enamel, dentin, bone,
  gutta-percha) wash out to white there: draw them with `{ ...kit.LIGHT.tissue }` (key 0.45, envIntensity 0.55),
  checked with `C.enamel`, `C.dentin`, `C.bone`, `C.pulp`, `C.gp` on MeshPhysicalMaterial (roughness 0.2-0.8, a
  little clearcoat). If metal shares that draw, give the metal `envMapIntensity: 1.8`. Lights of your own go inside
  the rig (`rig.add(new THREE.PointLight(...))`): they only shine while that rig is drawn.
- Materials: any three.js material. `fresnelMaterial({ color, power, alpha, base })` is the glass: canal `#8FC0FF`
  power 2 alpha 0.5, root or tooth shell `#D2BC8E` power 3 alpha 0.26. Put it on closed smooth shells in the glass
  layer. If glass must be hidden by solids in front of it, put it in the solid layer instead (three.js sorts it).
- Ready-made: `makePath({ lead, R, angle, tail })` canal centre-line (`path.at(u)` → `{x, y, tx, ty, nx, ny}`; orifice at
  (0, 0), running down −y, u in mm); `tubeGeometry(path, uA, uB, u => radius, { squashZ })`; `FilePart` + `fileMaterial()`
  the NiTi rotary (`file.update({ path, uTip, rot, twist, sA, sB, strainFn })`, glow of strain via
  `mat.userData.u.uGlow.value`); `fractureMaterial()`; `fileRadius(s)`; `surfacePoint({...})`. See `demo/scene3.js`.
- Cost: a 1080x1920 software-GL render is about 0.15-0.3 s. Keep meshes under ~300k triangles in total, no shadow maps,
  no post-processing passes (bloom, grain, vignette are done in 2D by the kit).

## Writing a library (teeth.js, tissue.js, tools.js, hud.js)
A browser ES module in `kit3/`. Import what you need from the engine, export builders, keep no per-frame state.

    import { THREE, stage3d, fresnelMaterial, LIGHT } from './engine/file3d.js';
    import { C, F, clamp, lerp, mulberry32 } from './engine/core.js';
    import { text, panel, rrect } from './engine/draw.js';
    export function molar(rig, o = {}) {              // build once, add to the caller's rig, return handles
      const g = new THREE.Group(); ... rig.add(g); rig.add(shell, 'glass');
      return { group: g, parts: { enamel, dentin, pulp }, anchor: { apex: new THREE.Vector3(...) },
               update(t, state) { ... } };            // pure function of its arguments
    }
    export function init(kit) {}                      // optional, awaited once after load
- Scenes reach it as `kit.teeth.molar(rig, {...})`; `const [teeth, hud] = kit.need('teeth', 'hud')` throws a clear
  error if a library is missing or failed to load (a broken library does not break scenes that do not use it).
- Take the rig as an argument (do not create hidden rigs), millimetres, tooth long axis along y, crown up unless told
  otherwise. Return named anchor points in world mm so scenes can `st.project` them for tags.
- 2D widgets (`hud.js`): `fn(ctx, x, y, w, h, value, o)` in frame pixels, built on `panel`, `text`, `hbar`.
- Textures: draw them on a canvas with seeded random (`mulberry32`), `new THREE.CanvasTexture(cv)`. No image files.

## Picture rules (the owner's)
- Literal, not abstract: show the real object doing the real thing the sentence says.
- No hair, fur, bristles, eyelashes or stubble-like strokes on any tooth, root, tissue or cell. The periodontal
  ligament is one smooth thin band.
- No human faces or figures in this style: people become counts in icon arrays or data panels.
- Anatomy keeps believable colours: enamel pearly off-white, dentin warm ivory, pulp red-pink, bone cream-tan with
  trabecular spaces, gingiva coral pink, gutta-percha salmon orange, sealer off-white.
- "caries", never "decay"; "facial", not "buccal". Few words, large text.
- Data is exact: 69 of 100 is 69 lit icons; bars share one zero line; no invented values, trend lines or error bars.
- The first two seconds already show the payoff picture, moving. Something changes at least every 2.5 s, on a word.

## Output
Full render: `<slug>/out3/<slug>.mp4`, 1080x1920, 30 fps, H.264 crf 17, yuv420p, bt709, AAC 192k; narration through
kit2/mix.py (unchanged), then trimmed to about -14 LUFS with true peak under -1.8 dB; `out3/cover.jpg`. The frame
count is checked at the end; a short file is deleted and reported.

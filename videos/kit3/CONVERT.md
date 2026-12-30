# Converting a kit2 video (scene.js) to kit3 (scene3.js)

Pilot: `41-how-dry-before-obturation/scene3.js` (read it next to its old scene.js). Read `GUIDE.md` and `PARTS.md` first.
Never touch scene.js, script.json, timing.json, narration.flac, evidence.json. Words, numbers and sources stay as they are.

## Recipe
1. List the beats: `script.json` gives `say`, `headline`, `visual`, `source`; `timing.json` the word times. The kit draws
   headline, source, captions, pill and progress: you draw only the picture and its labels.
2. Group the beats into WORLDS (one rig each): a hero tooth, a wide jaw, a lab bench, a magnified wall, a film. Most
   videos need 3 to 5. One world serves several beats with a different camera and state.
3. Wrap each world in `lazy(() => { ...build...; return { rig, set, ... } })` and call it inside `draw`. A still of one
   scene then loads in 1 s instead of 20 s, and workers only build what they draw.
4. Give every world ONE function `set(state)` that states the whole world (what is visible, levels, positions). Each
   scene has `state(t)` returning that object and draws with `st.draw(ctx, W.rig, t, tt => W.set(this.state(tt)), light)`.
   Nothing is remembered from frame to frame.
5. Take every moment from the narration: `at('b5', '13%') - 0.08`. Copy the cue words from the old scene.js.
6. Scene order: `st.aim` -> `st.draw` -> `clearHead(ctx)` (= `fadeTop(ctx, 450, 620)`) -> `eraseBelow(ctx, 1295, 1340)`
   -> 2D panels and tags. Scenes overlap by 0.5 s (`t0 = beat - 0.25`, `t1 = next beat + 0.25`).
7. Check with stills and sheets only (below). Then the cover. No full render.

## Calls that work best
- **Tooth in bone, cut open (the hero).** `teeth.premolar(rig, { view: 'cut', canals: 'shaped', restoration: false,
  pulp: false, shaped: { size: 0.5, taper: 0.08 }, capRes: 96 })`, then `tissue.jaw(rig, { depth: 19.2, pad: 3.5,
  pxmm: 104, teeth: tissue.row([{ ext: tooth, crownW: 7.25 }], { center: 0 }) })`. One tooth in its own block at high
  resolution holds up from 33 to 180 px/mm. Put everything that goes into the canal on the canal path with
  `parent: tooth.group`: `tools.canalLiquid`, `tools.paperPoint`, `tools.gpCone`, `tools.fill` (sealer; set
  `group.scale.z = 0.5` so a cone in front of it shows), `tools.drops`. Leave the canal `'shaped'` and fill it with
  tools: you control each level. `tooth.pt([x, y, z])` and `canal.at(u)` give points for the camera and for tags.
- **Make the section look real: `polish(jaw, [teeth])`** in the pilot. Clearcoat on the cut face (0.6, roughness 0.2),
  bone colour x 0.8, dark canal and access walls. Draw with `JL(t)`: tissue light, exposure 0.74, key 0.62, rim 1.5
  and a turning `envAngle`, so a highlight travels over the cut. Without both it reads as a flat pastel drawing.
- **Two groups side by side.** Draw the SAME hero rig twice per frame with two states and two `aimH(...)` calls, each
  inside `half(ctx, -1 | 1, fn)` (clips to one half of the frame). Put the number plates in the middle column
  (x 372-708). Roots upright, whole root in the stage: 50 px/mm, CEJ at y 598.
- **One tooth plus a second object** (points on a rail, a tray): hero at 38 px/mm in the left 480 px, the other rig
  aimed into the right half. Two `st.draw` calls, two cameras.
- **Wide jaw** (several teeth, extraction): `tissue.row([{ kind: 'canine' }, { ext }, { ext }, { kind: 'molar' }])` at
  31-37 px/mm. Upper jaw: `roll: Math.PI` on the camera. For a tooth that leaves, add a dark shaded plane behind it
  (z = -0.7), otherwise the socket is a hole onto the background.
- **Lab rig / metal.** Draw with `{ ...kit.LIGHT.metal }`, steel from `tools.mat.steel(1, 0.2)`, dark parts
  `MeshStandardMaterial({ color: '#161C2A', metalness: 1, roughness: 0.36 })`, 64-96 radial segments. Pale things in
  that light (dentin, sealer) need `envMapIntensity` 0.4-0.55 or they turn white.
- **Trial counts and results.** `hud.stat`, `hud.iconArray`, `hud.compare`, `hud.bars`: values are strings that pop in
  at their word. A custom plate: `panel` + `hud.numeral(ctx, '13', x, y, t - tVal, { size: 132 })`.
- **Guideline verdicts.** `hud.checklist`, `hud.verdict`, or two plates ("Dry / ready to fill", "Wet / wait") with a
  small arrow toward the object each belongs to. Lab and study kind: `hud.badge(ctx, 64, y, 'lab', { t, t0 })`.
- **"No trial found".** `hud.emptyRegistry`, or a film mount with a real hole (pilot b9): `tissue.scan(jaw, { mode:
  'pa', region, pxmm: 40 })`, drawn 860 px wide.
- **Lesion.** Two `tissue.lesion(..., { style: 'void', soft })`: a red one 0.45 mm larger under a dark one gives a dark
  shadow with a soft red rim. Keep it above y 1300.
- **Tags.** Use `tagIn` from the pilot (keeps the box inside x 60-1020) instead of `tag`.

## Pitfalls I hit
- A wide shot of five teeth is the old flat look on a dark ground. Go close: one object, 50-180 px/mm.
- Texture resolution: `capRes` 44 and the default `pxmm` blur beyond 100 px/mm. Use 96 / 104 on a one-tooth block.
- An empty canal with the default wall colour looks like a tan post or pellet. Darken the walls (`polish`).
- A long gutta-percha cone seated at length runs up through the crown and hides what is there: use a second, short
  cone for "finished" states.
- `tools.tweezers` with `rot: [0, PI/2, tilt]` leans toward the camera and shows as two blobs. Put it in a parent
  group, tilt the parent about z, and give the tweezers only `rot: [0, PI/2, 0]`.
- Objects that fly in from above cross the headline. Let them enter from the side, or inside the stage.
- A panel that appears before its number looks like a loading error. Bring panel and value in together (0.3 s apart).
- Voids, bubbles, cracks under 15 px disappear on a phone: 20-60 px.
- The space in `hud.numeral('1 month')` collapses: draw the numeral and the word separately.
- A highlight that sweeps a clearcoated face can blow a whole tooth out to white: keep `envMapIntensity` under 0.9.
- Under 1000 px of y the right edge (x > 930) belongs to Instagram's buttons; under y 1330 to source and captions.
- Covers: the picture in the upper part (y 240-1000), headline below it (`text: { y: 1290, size: 168, subY: 1580 }`),
  `clean: true` and your own background. Never text over the hero object.
- `render.mjs` writes only into `<slug>/out3/`. Copy sheets you want to keep to your scratch folder.

## Library changes made for the pilot
- `chrome.js` captions: word gap 0.26 -> 0.36 em and the spoken word's bump 9% -> 6% (words no longer touch).
- `tissue.js` `lesion(..., { soft })`: width of the feathered edge (default unchanged).

## Checklist before a video is done
- [ ] `node kit3/render.mjs <slug> --sheet=all` runs without an error; every tile looked at.
- [ ] One full-size still per scene looked at (`--stills=t`): would a stranger call it a rendered object?
- [ ] A strip (`--strip=a,b`) over every stretch longer than 2.5 s: something moves, on a word.
- [ ] Every number appears at its sourced value at its word; nothing counts up; no empty panel waits for a number.
- [ ] Headline zone (y 360-530) clean; nothing readable under y 1330; no label right of x 930 below y 1000; no tag
      cut by an edge.
- [ ] No hair-like strokes, no faces or figures; ligament one smooth band; "caries", "facial".
- [ ] Anatomy colours believable; water blue, gutta-percha salmon, sealer cream wherever they appear.
- [ ] Cover: `--cover`; hero in the middle 3:4 (y 240-1680), headline not over it.
- [ ] scene.js, script.json, timing.json, narration.flac, evidence.json untouched.


## hud.js

Data widgets, canvas 2D, drawn over the 3D stage: `const [hud] = kit.need('hud')`. Look sheet (every widget):
`node kit3/render.mjs looks/hud --stills=3.6,7.6,11.6,15.6,19.6,23.6,27.6,31.6,35.6 --sheet=all --cols=5 --w=432` → `kit3/looks/hud/out3/all.jpg`;
animation check: `node kit3/render.mjs looks/hud --strip=0.3,2.9`. Source of the examples: `kit3/looks/hud/scene3.js`.

**Shape:** `hud.widget(ctx, x, y, w, h, data, o)`, frame pixels. **Time, same everywhere:** `o.t` film time now, `o.t0` when the
panel enters (fades up 0.5 s), and `at` (on the widget or on each row / mark / group) = film time when that value appears;
default `t0 + 0.35 + 0.2 * i`. Leave `t` out and everything is drawn finished. Typical call:
`hud.stat(ctx, 60, 600, 470, 400, '13', { t, t0: at('b5') - 0.3, at: at('b5', '13%') - 0.08, unit: '%', title: 'LEFT UNFILLED' })`.
**Values are strings drawn as given; nothing counts up.** A value pops in (scale 1.22 → 1, glow flash); bars, needles, lines grow.
Before `at` a short grey rule marks the empty read-out. Smallest type 30 px (a few fitted tags go to 24-26 when a long word would
not fit); main numerals 110 px or more. Common options on every panel widget: `title` (mono caps), `tag` (right of the title),
`accent`/`color`, `panel: false` (no card, content only), `alpha`.

| function | data | options (besides t, t0, at, title, color) | min size (w x h) |
|---|---|---|---|
| `stat(ctx,x,y,w,h, '13', o)` | value string | `unit` ('%', '×', 'mm'), `sub` (wraps), `size` (default fills, 110-230), `align` | 420 x 330 |
| `iconArray(ctx,x,y,w,h, {n, of, label}, o)` or `{of, groups:[{n,color,label,at}]}` | exact count: n icons lit in reading order | `kind: 'molar'｜'single'｜'dot'` (dot = bead for patients/files), `color: 'natural'` (enamel/ivory) or hex tint, `cols`, `header: false`, `maxCell`. Sweep of 0.45 s ends at `at`, when the count text lands. 20 columns get a gap after ten | 440 x 400 (100 icons: 900 x 520) |
| `compare(ctx,x,y,w,h, [{label,value,unit,sub,color,at} x2], o)` | two groups | `verdict: 'no significant difference'` or `{text, p: 'p = 0.61', color, at}` (bracket + boxed tag), `size` | 800 x 380 (470 with verdict) |
| `bars(ctx,x,y,w,h, [{label,value,display,color,at,note}], o)` | rows on one zero line, one scale | `unit`, `max` (100 when unit is '%', else largest value), `numSize`, `zero: false` | 700 x 150 per row |
| `stacked(ctx,x,y,w,h, [{label,value,display,color,at}], o)` | exact shares of one bar + legend rows with numbers | `unit`, `total`, `barH` | 700 x 180 + 90 per segment |
| `forest(ctx,x,y,w,h, [{label,est,lo,hi,display,color,at}], o)` | point estimate + interval per row | `min`, `max`, `log` (default true), `ticks`, `nullAt: 1`, `nullLabel: 'NO DIFFERENCE'`, `left`, `right` (direction labels), title default 'ODDS RATIO'. A row crossing the line is white, otherwise its colour | 800 x 250 + 90 per row |
| `painScale(ctx,x,y,w,h, [{value,display,label,color,at}], o)` | pins on a 0-10 track | `max`, `numSize` | 800 x 420 |
| `timeline(ctx,x,y,w,h, [{v,label,sub,color,at,big,side}], o)` | marks on an axis | `min`, `max`, `ticks`, `unit` (shown as the title tag), `alternate: false`. Labels dodge each other (other side, then a second tier); `big: true` sets the label as a 110 px numeral | 900 x 440 |
| `gauge(ctx,x,y,w,h, 0.78, o)` | 0..1 on a 240° dial | `display`, `unit`, `label`, `state`, `limit` (0..1, red zone + tick), `limitLabel`, `low`, `high` | 800 x 380 |
| `checklist(ctx,x,y,w,h, [{label,sub,state,chip,at}], o)` | rows | `state: yes｜no｜maybe｜pending｜favourable｜questionable｜unfavourable` (the last three print their word as a chip; `chip: false` hides), `numbered: false`, `labelSize` | 700 x 110 per row |
| `verdict(ctx,x,y,w,h, 'questionable', o)` | prognosis ladder, chosen step lights at `at` | `levels` (strings or `{key,label,color}`), `note` | 700 x 420 |
| `doseBar(ctx,x,y,w,h, {value,max,unit,display,label,note,doses,limit:{value,label,at},ticks}, o)` | dose on a true scale; `doses: n` = n equal segments | | 800 x 420 |
| `emptyRegistry(ctx,x,y,w,h, o)` | "0 randomized trials found", literal: search field with typed `query`, table header `columns`, empty dashed rows, scan line, then `count` ('0') + `label` and a NO RESULTS stamp at `at` | `query`, `columns`, `rows`, `count`, `label`, `stamp`, title default 'TRIAL REGISTRY' | 800 x 600 |
| `endCard(ctx,x,y,w,h, o)` | take-home panel | `kicker`, `title` (wraps), `lines` (strings or `{text,color,at}`), `cta`, `ctaAt`, `handle` (false hides) | 800 x 430 |

Not panels (placed by a point, `o.t`/`o.t0` as above):
- `callout(ctx, px, py, 'Apical foramen', { dx, dy, sub, value: '0.25 mm', mono, color, size, pulse: false })`: ring on a point
  (use `st.project(x, y, z)`), elbow leader, boxed label. `dx, dy` = label offset from the point; `mono: true` = tracked caps tag;
  `value` adds a large number line. Skip while `kit.pass.cover`.
- `chapterPill(ctx, x, y, '02', 'what the trial found', { color, size })` filled pill + tracked label; returns width.
- `sourceTag(ctx, x, y, 'Ng 2011 · Int Endod J', { maxW: 900, align })` rule + mono caps at 30 px, wraps instead of shrinking; returns height.
  (The kit already draws each beat's `source`; use this for a source inside a panel area.)
- `badge(ctx, x, y, kind, { text, color, icon, align, size })`: `lab` (LAB STUDY, flask), `animal`, `review`, `rct`, `cohort`, `expert`, `case`;
  GRADE certainty `high｜moderate｜low｜verylow` (four dots, 4/3/2/1 filled); any other string is printed as is. Returns width.
- `toothGlyph(ctx, x, y, s, { color, kind, lit, alpha, scale })`: one icon; x = centre, y = top, s = crown width (height 1.5 s).
- `card(ctx, x, y, w, h, { title, tag, accent })` the bare instrument card, returns the inner rect `{x, y, w, h}`;
  `numeral(ctx, '13%', x, y, secondsSinceAppeared, { size, color, align })` the number pop; `meter(ctx, x, y, w, h, p, color)` one lit bar.

Limits: widgets do not shrink below the sizes above (text would overlap); forest needs about 700 px of width for label + interval
text on one line; bars / stacked values are 56-112 px (use `stat` when a single number is the point). All 2D: they read as lit
glass panels and glowing read-outs, not as three.js objects.

## tools.js
Instruments and materials in 3D (`const [tools] = kit.need('tools')`). Look sheet: `node kit3/render.mjs kit3/looks/tools --stills=2,6,10,14 --sheet=sheet --cols=4`
(close-ups: t = 16.5 + n, n = page * 6 + cell). Draw with `{ ...tools.LIGHT }` (= LIGHT.tissue); in a LIGHT.metal draw pass `env: 1` to each builder.

Every builder is `fn(rig, o)` and returns `h = { group, parts, anchor, at(name) -> world Vector3 (for st.project), set({ pos, rot, scale, visible }), update(state) }`.
Common options: `pos [x,y,z]`, `rot` (number = about z, or `[rx,ry,rz]`), `scale`, `parent` (a THREE.Group; then `rig` may be null), `env` (metal reflections, 1.8).
Pose only through `set()`; in `update()` the key `rot` means spin about the instrument's own axis. Units mm; working tip at the local origin, body up +y, unless noted.
Everything is in the solid layer (clear parts are sorted transparents), so a tooth in front hides them correctly.

| function | options (default) | update(state) | anchors |
|---|---|---|---|
| `kFile` | size (25, sets ISO handle colour), len (25), taper (0.02), stop (mm from tip, len-4; null = none), handleColor, stopColor, path, uTip | path, uTip, rot, stop | tip, stop, mid, handle, top |
| `rotaryFile` (engine FilePart + latch shank) | len (25), ring (ID ring colour), shank (true), stop (null), path, uTip | path, uTip, rot, twist(s), glow 0..1, strainFn, stop | tip, stop, mid, shank, top |
| `paperPoint` | size (25), taper (0.04), len (28), wet (mm of the tip that is wet, 0), wetColor (C.water), path, uTip | path, uTip, wet, wetColor | tip, top, mid, wet |
| `gpCone` | size (30), taper (0.04), len (28), color, marks (false: length rings 16/18/19/20/22), path, uTip | path, uTip | tip, top, mid |
| `fibrePost` | len (18), d (1.5), tipD (0.9) | - | tip, top, mid |
| `syringe` (needle tip at origin) | liquid ('naocl' \| 'clear' \| 'saline' \| 'cold' \| 'edta' \| 'chx' \| 'water' \| colour), level 0..1 (0.8), frost 0..1 (0), needleLen (25), needleD (0.42), vent ('side' \| 'open'), hubColor, barrelR (5), barrelLen (50), marks (true) | level, frost, liquid | tip, vent, hub, barrel, flange, plunger, liquidTop |
| `fill` (a canal segment full of material) | path, radius: u => mm, uA (coronal), uB (apical), material ('gp' \| 'mta' \| 'putty' \| 'caoh' \| 'sealer' \| 'composite' \| 'temp' \| 'clot' \| THREE.Material) or liquid, endA / endB ('flat' \| 'dome' \| 'meniscus' \| 'rough'), shrink (0.97) | uA, uB | top, bottom, mid |
| `plug` | = fill with material 'mta', rough ends | uA, uB | top, bottom, mid |
| `canalLiquid` | path, radius, uApex, level (u of the meniscus), liquid ('naocl') | level, uApex | meniscus, top, bottom, mid |
| `drops` | n (12), liquid \| material, r (0.35) | drops: i => ({ x, y, z, r, stretch, tilt }) \| null | origin |
| `iceCube` (centre at origin) | size (16), frost (0.12), seed | frost | centre, top, bottom |
| `bur` | type ('round' \| 'lnRound' \| 'fissure' \| 'diamond' \| 'endoZ' \| 'gates'), size (head diameter), len, band (ring colour) | rot | tip, head, neck, shank, top |
| `handpiece` (bur tip at origin, neck to +x) | bur ('round'), burOptions, out (9.5), neckLen (46) | rot (bur spin) | tip, head, button, neck, end |
| `clamp3` (alias `damClamp`; centre at origin, jaws at +-z, bow to +x) | width (9.6 between jaws), open (0) | open | centre, bow, facial, lingual |
| `damSheet` (hole at origin, sheet in xz) | size (44), hole (3.4 or [rx, rz]), color ('#3F86D8'), cuff (1.6), folds (0.5), sag (1.2) | - | hole, edge |
| `tweezers` (tips at origin) | len (60; real 150), open 0..1 (0.15), lock (true) | open | tips, grip, back |
| `probe` | type ('unc15' \| 'williams' \| 'who'), handleLen (34) | - | tip, shank, handle, end; `h.depth(mm)` world point mm above the tip |
| `scalpel` (blade flat to camera) | blade ('15c' \| '15' \| 'micro'), handleLen (40) | - | tip, edge, handle, end |
| `ultrasonicTip` (tip at origin, base to +x) | type ('endo' \| 'retro'), diamond (true), handpiece (true) | t, vib 0..1 | tip, working, bend, base |
| `mirror` (face centre at origin) | d (22; micro 3), micro (false), tilt (0.9), handleLen (34) | - | face, rim, handle, end |
| `blob` (lump of putty / MTA / Ca(OH)2 paste / clot) | material ('putty'), r (1.6), squash (0.85), lumps (0.12), sit (false), seed | - | centre, top, bottom |
| `capsule` | len (19), d (6.6), colorA, colorB | - | centre, top, bottom |
| `tablet` | d (9), h (3.6), color, score (true), coated (false) | - | centre, top |
| `pillBottle` (base at origin) | r (13), h (44), label (['IBUPROFEN', '600 mg']), accent, pills (7), cap | - | base, centre, label, cap |

Also exported: `LIGHT`, `ISO` (handle colours by size), `LIQUID` (tints), `mat.*` (steel, satin, carbide, gold, mirror, knurled, diamond, plastic(color), rubber, gloss, chalk,
gp, mta, putty, caoh, sealer, composite, temp, clot), `glassMaterial({ tint, body, rim, power, spec })`, `liquidMaterial(name | colour)`.
Example: `const f = tools.kFile(rig, { size: 15, path, uTip: 12 }); ... st.draw(ctx, rig, t, tt => f.update({ rot: tt * 2, uTip: 12 + Math.sin(tt) }), { ...tools.LIGHT }); const p = st.project(f.at('tip'));`
Limits: the mirror face reflects the studio only (no scene reflection); no contact shadows; liquids are tint + highlights, not refraction.

## tissue.js
What surrounds the tooth, and the same thing as a scan. `const [tissue] = kit.need('tissue')`. Look sheet:
`node kit3/render.mjs kit3/looks/tissue --stills=2,6,7.5,9,10,12,17,22,27,32,37 --sheet=look --cols=4` (scene: `kit3/looks/tissue/scene3.js`).
Draw with `st.draw(ctx, rig, t, update, { ...tissue.LIGHTS, bloom: 0.16 })` (LIGHTS = the tissue light preset).
Local frame of a block: x along the arch, y = 0 at the CEJ, crowns toward +y, the cut face is the plane z = 0 facing the
viewer. Typical `st.aim(xMid, -6, 540, 960, 28)` for three teeth, ppm 60 for one molar, 130 for the gingival margin.
Maps are built once in `build()` (about 0.6-0.9 s per block at 2048 px); a frame costs about 0.5 s.

**`tissue.row(kinds, { gap = 0.05, center })`** -> tooth list with x set so crowns touch. `kinds`: names or specs,
e.g. `['premolar', { kind: 'molar', fill: true }, 'molar']`. `center`: index of the tooth that sits at x = 0.

**`tissue.jaw(rig, o)`** sectioned alveolar block: trabecular cut face with marrow spaces (relief-lit), cortical crest,
lamina dura, ONE smooth ligament band, coral gingiva with papillae, sulcus and junctional epithelium, stand-in teeth.
- `arch: 'mandible' | 'maxilla'` (maxilla = whole block turned 180 deg: crowns down), `at: [x, y, z]`.
- `teeth: [spec]` (default premolar, molar, molar). Stand-in spec: `{ kind: 'molar' | 'premolar' | 'canine' | 'incisor',
  x, y, flip, pulp: 'vital' | 'necrotic' | 'none', fill: true | { short: mm from the apex (0.7) }, recession: mm,
  pocket: mm, sulcus: mm (0.8), standin: false (leave a tooth-shaped hole), clear: mm, and any KINDS field: crownH,
  crownW, cervW, trunk, enamel, roots: [{ x, len, r, lean, bend }] }`.
- A real tooth from teeth.js: `{ ext: teeth.tooth(rig, { type: 'mandMolar', cut: 'md' }), x }`. Its outline is traced
  from its meshes, the socket, ligament and gingiva are fitted to it, and its group is re-parented into the block
  (cut plane on the cut face; `z` overrides). Build the tooth first, in the same rig, unrotated.
- `crest: 1.8` mm of bone below the CEJ (raise for bone loss), `margin: 1.35` gingival margin above the CEJ,
  `mucosa: 2.1`, `gingiva: false`, `pdl: 0.26`, `lamina: 0.34`, `depth` (mm below the CEJ), `pad: 3`, `x0`, `x1`,
  `thick: 6.5` (block depth behind the cut), `cortex: mm` (lower border), `plates: mm` (cortex at both ends),
  `cell: 0.82`, `strut: 0.3` (marrow space size, trabecular thickness), `relief: 1`, `seed`, `pxmm` (texture
  resolution; default fits 2048 px: set 120-160 on a small block for close-ups).
- `sinus: true | { y: 2.2, amp: 1.1 }` maxillary sinus beyond the apices: a real hollow with cortical floor and
  membrane. `ian: true | { y: 4.2, r: 1.35 }` inferior alveolar canal: trough with nerve, artery and vein as tubes.
- Returns `{ group, face, arch, tooth[i] (= teeth[i]), anchor, pt(x, y, z) local mm -> world Vector3, gy(x) gingiva
  height, lesionAt(tooth, root, size) -> [x, y] local, box { x0, x1, y0, y1, crest }, materials, spec }`.
  `tooth[i].anchor`: `apex[r], orifice[r], canalMid[r], rootSide[r][0|1], pdl[r], gpEnd[r] (filled teeth), cej[0|1],
  crest[0|1], margin[0|1], sulcus[0|1], top, crown, enamel, dentin, pulp, furcation`. `jaw.anchor`: `center, crest,
  bone, boneR, gingiva, gingivaR, sinus, sinusFloor, ian, bottom, top`. All world Vector3: `st.project(v)` for tags.

**`tissue.lesion(rig, jaw, { tooth: 0, root: 0, size: 0, style: 'tissue' | 'void', color, seed })`** periapical lesion
at that apex, confined to bone, never drawn over a root. `.update({ size, was })`: `size` = radius in mm now (0 = none);
`was` = the radius it once had: the ring between the two is drawn as pale young bone (healing). Call it inside the
`st.draw` update function. Also `.center(size)`, `.edge(size, angle)` -> world Vector3.

**`tissue.sinusTract(rig, jaw, { tooth, root, size, side: -1 | 1, exit: [x, y], width: 0.42, color })`** draining tract
from the lesion through bone to a parulis on the gingiva. `.update({ p })` 0..1 grows it; `.exit`, `.mid`, `.start`.

**`tissue.scan(jaw, { mode: 'pa' | 'cbct', region: [x0, y0, x1, y1] local mm, pxmm, seed })`** the same geometry as a
periapical radiograph (grey, soft, superimposed trabeculae, film with rounded corners) or a blue CBCT slice. 2D:
`.draw(ctx, x, y, w, h, { lesions: [{ tooth, root, size, dark }], alpha, r: 28, frame: true, zoom, focus: [x, y] })`
(use `h = w / scan.aspect`); lesions are laid in per frame so they can grow or heal.
`.at(localX, localY, x, y, w, h)` -> frame pixel for tags; `.aspect`, `.canvas`.

`tissue.KINDS` tooth proportions (mm), `tissue.LIGHTS`.
Limits: the cut is mesio-distal only; stand-in teeth are flat sections with a plain dome behind (use `ext` for a hero
tooth); an `ext` tooth shows on a scan as a plain dentin silhouette; the sinus tract runs in the cut plane.

## teeth.js

3D teeth: `const [teeth] = kit.need('teeth')`. Millimetres, crown up, CEJ at y = 0, x mesial(-)/distal(+), z facial(+).
Draw with `st.draw(ctx, rig, t, null, { ...kit.LIGHT.tissue })` (gold, posts and amalgam are already boosted for that light).
Build in `build()` (or lazily on first draw), never per frame: a whole tooth costs 0.2-0.6 s, a cutaway 1-3 s to build;
a frame with three cutaway molars then renders in about 0.5 s. Look sheet: `node kit3/render.mjs looks/teeth --nochrome --nocaptions --stills=0.5,1.5,...,15.5 --sheet=sheet --cols=4`.

### `teeth.tooth(rig, o)` (also `mandMolar`, `maxMolar`, `premolar`, `incisor`, `molar` = same with `type` set)
- `type`: `'mandMolar'` (two roots) | `'maxMolar'` (three roots) | `'premolar'` (one root, two cusps) | `'incisor'` (maxillary central).
- `view`: `'whole'` (default) | `'cut'` (longitudinal cutaway: solids clipped by a plane, cut face painted from the same solids:
  enamel, DEJ, dentin with faint tubule grain, cementum, restorations) | `'glass'` (fresnel shell in the rig's glass layer, shaped canals as blue lumens).
- `cut`: `'md'` (default; seen from facial) | `'fl'` (proximal view: facial is on the right). `cutAt`: depth of the plane in view mm
  (defaults pass through cusps and pulp horns). Canals within `snapTol` (2.05 mm) of the plane are moved into it (`snap: false` keeps true positions).
- `inner`: `'relief'` (default: pulp, gutta-percha and posts are whole 3D bodies lying in real grooves) | `'flat'` (everything sectioned on the face).
- `yaw` (rad) turns the tooth inside its own geometry; `pos: [x, y, z]`, `scale`, `flip: true` (crown down), `rot` (group y rotation).
- `res` mesh cell (0.2 molars, 0.16 premolar, 0.15 incisor; smaller for close-ups), `capRes` section texture px/mm (44; use 80+ beyond 120 ppm), `tubules` 0..1.
- States (combine freely):
  - `pulp`: `true` | `false` | `'necrotic'` | `'inflamed'`.
  - `caries`: `true` | `{ at: 'occlusal'|'mesial'|'distal'|'facial'|'root', size: mm, cavity: bool }` | array (max 4).
  - `access`: `true` | `'conservative'` | `{ size }`. Implied by shaped/filled canals, a post or a restoration.
  - `canals`: `'natural'` | `'shaped'` | `'filled'` (gutta-percha salmon orange, sealer lining) or per canal `{ M: 'filled', D: 'shaped' }`.
    Canal names: mandMolar `M`, `D` (`anatomic: true` gives `MB`, `ML`, `D`); maxMolar `MB`, `DB`, `P` (+ `mb2: true` adds `MB2`); premolar/incisor `C`.
    `shaped: { size: 0.3, taper: 0.06, short: 0.6 }`, `fill: { short: 0.7 }` (mm short of the apex).
  - `restoration`: `'composite'` (default once filled) | `'amalgam'` | `'temp'` | `false` (open access).
  - `crown`: `'gold'` | `'ceramic'` | `'zirconia'` | `'pfm'`; `onlay`: `'gold'` | `'ceramic'`.
  - `post`: `true` | `'fiber'` | `{ kind, canal, depth: 7, r: 0.7 }`.
  - `vrf`: `true` | `{ canal, side: 'both'|'facial'|'lingual', to: y }`; `crack`: `true` | `{ side: 'both'|'mesial'|'distal', depth: mm, z }` (through the marginal ridges,
    so show it whole with a `yaw` or in an `'fl'` cut); `craze`: `true` | `[{ az: deg, y0, y1 }]` (enamel only, pale).
  - `openApex`: `true` | 0..1 (short root, wide canal, open end); `calcified`: `true` | 0..1 (small chamber, thin canals).
  - `perforation`: `true` | `{ repair: true | false, r }` (furcation on molars, lateral on single roots; repair = grey MTA plug).
- Returns `{ group, parts, anchors, pt(name), canals, dims, set(state), dispose() }`.
  - `pt('apexM')` world Vector3 for `st.project`: `top, crown, cej, cejM, cejD, chamber, furcation, cusp<Name>, apex, apex<C>, orifice<C>, mid<C>, wl<C>, caries, access, perforation, crack, vrf, craze`.
  - `canals[i]`: `{ name, at(u), uEnd, uWL, z, radius(u), state }`: same `path.at(u)` shape as the engine's `makePath` (u = mm from the orifice), so
    `FilePart.update({ path: h.canals[0], uTip })` runs a file down the canal; set the file mesh `position.z = canal.z`.
  - `set({ reveal: 0..1 })` grows crack / craze (from the top) and fracture lines (from the apex); `set({ gp: 0..1, pulp: 0..1 })` fill level from the apex (relief cutaway); `set({ rim: 0..1 })` blue rim glow.
  - `parts`: `body, cap, pulp, pulp<C>, wall<C>, gp<C>, post, crown, onlay, restoration, repair, shell` (THREE meshes; hide with `.visible`).
  - The cut plane and fill levels follow `group` when you move or rotate it.

### `teeth.rootSlice(rig, o)`: axial slice of a root, cut face up
`shape: 'oval'|'round'|'kidney'` (kidney = two canals + isthmus), `a`, `b`, `h`, `n`, `canals: 'natural'|'shaped'|'filled'`, `pulp: false|'necrotic'`,
`vrf: true|{ side, gap }` (canal to surface), `crack: true|{ side, len }` (stops in dentin), `isthmus: false`, `tilt` (1.0 rad), `spin`, `pos`, `scale`, `capRes`.
Returns `{ group, tilt, parts: { face, side }, pt('centre'|'facial'|'lingual'|'mesial'|'distal'|'canal'|'canal1'), dims }`.

### `teeth.material(name)`, `teeth.colors`, `teeth.TYPES`
`material('pulp'|'necrotic'|'inflamed'|'gp'|'sealer'|'composite'|'temp'|'amalgam'|'mta'|'gold'|'ceramic'|'zirconia'|'metal'|'fiber'|'wall')` gives a fresh material matching the teeth.

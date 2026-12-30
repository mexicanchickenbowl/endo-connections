// Look sheet for kit3/tissue.js. Not a video: six set-ups on a fixed clock, rendered as stills.
//   cd videos; node kit3/render.mjs kit3/looks/tissue --stills=2,6,7.5,9,12,17,22,27,32 --sheet=look --cols=3
export function build({ K, kit }) {
  const { C, F, lerp, clamp, inv, ease, text, tag, fadeTop } = kit, [tissue] = kit.need('tissue');
  const st = kit.stage(), L = { ...tissue.LIGHTS, bloom: 0.16 };
  const label = (ctx, s, sub) => { text(ctx, s, 64, 330, { size: 26, weight: 700, fam: F.mono, color: C.teal, track: 4 }); if (sub) text(ctx, sub, 64, 372, { size: 22, weight: 600, fam: F.mono, color: C.mute, track: 2 }); };
  const P = v => st.project(v);

  // 1 ---- mandible: premolar, molar (necrotic, lesion), molar; inferior alveolar canal
  const r1 = st.rig('mand'), j1 = tissue.jaw(r1, { arch: 'mandible', teeth: tissue.row(['premolar', { kind: 'molar', pulp: 'necrotic' }, 'molar'], { center: 1 }), ian: true });
  const l1 = tissue.lesion(r1, j1, { tooth: 1, root: 1 });
  // 2 ---- one molar close: the lesion at three sizes, then healing
  const r2 = st.rig('les'), j2 = tissue.jaw(r2, { teeth: [{ kind: 'molar', x: 0, fill: true }], pad: 4, depth: 20 });
  const l2 = tissue.lesion(r2, j2, { tooth: 0, root: 0 });
  // 3 ---- gingiva close-up
  const r3 = st.rig('ging'), j3 = tissue.jaw(r3, { teeth: [{ kind: 'premolar', x: 0 }], depth: 7, pad: 4.5, pxmm: 130 });
  // 4 ---- maxilla with the sinus floor, root-filled molar, lesion and sinus tract
  const r4 = st.rig('max'), j4 = tissue.jaw(r4, { arch: 'maxilla', teeth: tissue.row(['premolar', { kind: 'molar', fill: { short: 2.5 } }, 'molar'], { center: 1 }), sinus: true });
  const l4 = tissue.lesion(r4, j4, { tooth: 1, root: 0, size: 2.4 }), tr4 = tissue.sinusTract(r4, j4, { tooth: 1, root: 0, size: 2.4 });
  // 5 ---- a real 3D tooth from teeth.js seated in the block (falls back to a stand-in if teeth.js is missing)
  const r5 = st.rig('ext'); let j5, l5, extOk = false;
  try { const [teeth] = kit.need('teeth'); const th = teeth.tooth(r5, { type: 'mandMolar', cut: 'md' }); j5 = tissue.jaw(r5, { teeth: [{ kind: 'premolar', x: -9.2 }, { ext: th, x: 0 }, { kind: 'premolar', x: 9.4, flip: true }] }); extOk = true; }
  catch (e) { console.warn('look sheet: teeth.js tooth not used: ' + e.message); j5 = tissue.jaw(r5, {}); }
  l5 = tissue.lesion(r5, j5, { tooth: 1, root: 1 });
  const pa = tissue.scan(j1, { mode: 'pa' }), ct = tissue.scan(j1, { mode: 'cbct' }), ct4 = tissue.scan(j4, { mode: 'cbct' }), pa2 = tissue.scan(j2, { mode: 'pa' });

  const size2 = t => (t < 6.7 ? 1.2 : t < 8.2 ? 2.6 : 4.4);
  return { chrome: false, captions: false, scenes: [
    { id: 'cut', t0: 0, t1: 5, draw(ctx, t) {
      st.aim((j1.box.x0 + j1.box.x1) / 2, -6.5, 540, 960, 28, { az: 0.22, el: 0.06 }); st.draw(ctx, r1, t, () => l1.update({ size: 2.6 }), L);
      label(ctx, 'TOOTH IN BONE', 'JAW() + LESION() + IAN');
      const a = P(j1.tooth[1].anchor.pdl[0]), b = P(l1.center()), c = P(j1.anchor.ian), d = P(j1.tooth[0].anchor.margin[0]);
      tag(ctx, a[0], a[1], -170, 60, 'LIGAMENT', 1, C.teal, 22); tag(ctx, b[0], b[1], 130, 90, 'LESION', 1, C.red, 22); tag(ctx, c[0], c[1], -60, 110, 'NERVE CANAL', 1, C.yellow, 22); tag(ctx, d[0], d[1], -40, -120, 'GINGIVA', 1, C.orange, 22);
    } },
    { id: 'les', t0: 5, t1: 10.5, fadeIn: 0, fadeOut: 0, draw(ctx, t) {
      const heal = t > 9.5;
      st.aim(-2.6, -12.5, 540, 960, 62, { az: -0.18, el: 0.05 }); st.draw(ctx, r2, t, () => l2.update(heal ? { size: 1.4, was: 4.4 } : { size: size2(t) }), L);
      fadeTop(ctx, 300, 520); label(ctx, heal ? 'LESION · HEALING' : 'LESION · ' + size2(t).toFixed(1) + ' MM RADIUS', heal ? 'UPDATE({ SIZE: 1.4, WAS: 4.4 })' : 'UPDATE({ SIZE })');
    } },
    { id: 'ging', t0: 10.5, t1: 15, fadeIn: 0, fadeOut: 0, draw(ctx, t) {
      st.aim(3.4, 0.6, 540, 960, 135, { az: 0.2, el: 0.08 }); st.draw(ctx, r3, t, null, L);
      fadeTop(ctx, 300, 520); label(ctx, 'GINGIVA CLOSE-UP', 'SULCUS · PAPILLA · CREST');
      const a = P(j3.tooth[0].anchor.sulcus[1]), b = P(j3.tooth[0].anchor.crest[1]);
      tag(ctx, a[0], a[1], 170, -170, 'SULCUS', 1, C.yellow, 22); tag(ctx, b[0], b[1], 150, 150, 'CREST', 1, C.teal, 22);
    } },
    { id: 'pa', t0: 15, t1: 20, fadeIn: 0, fadeOut: 0, draw(ctx, t) {
      label(ctx, 'RADIOGRAPH MODE', "SCAN(JAW, { MODE: 'PA' })");
      const x = 110, y = 470, w = 860, h = w / pa.aspect; pa.draw(ctx, x, y, w, h, { lesions: [{ tooth: 1, root: 1, size: 2.6 }] });
      const a = pa.at(...j1.lesionAt(1, 1, 2.6), x, y, w, h); tag(ctx, a[0] + 40, a[1] + 30, 150, 110, 'RADIOLUCENCY', 1, C.red, 22);
    } },
    { id: 'cbct', t0: 20, t1: 25, fadeIn: 0, fadeOut: 0, draw(ctx, t) {
      label(ctx, 'CBCT MODE', "SCAN(JAW, { MODE: 'CBCT' })");
      const x = 110, y = 470, w = 860, h = w / ct.aspect; ct.draw(ctx, x, y, w, h, { lesions: [{ tooth: 1, root: 1, size: 2.6 }] });
    } },
    { id: 'max', t0: 25, t1: 30, fadeIn: 0, fadeOut: 0, draw(ctx, t) {
      st.aim(0, 6.5, 540, 930, 28, { az: -0.2, el: 0.07 }); st.draw(ctx, r4, t, () => { l4.update({ size: 2.4 }); tr4.update({ p: 1 }); }, L);
      label(ctx, 'MAXILLA · SINUS FLOOR · SINUS TRACT', "ARCH: 'MAXILLA', SINUS: TRUE, SINUSTRACT()");
      const a = P(j4.anchor.sinus), b = P(tr4.exit), c = P(j4.tooth[1].anchor.gpEnd[0]);
      tag(ctx, a[0], a[1], 130, -70, 'SINUS', 1, C.blue, 22); tag(ctx, b[0], b[1], -150, 90, 'PARULIS', 1, C.red, 22); tag(ctx, c[0], c[1], 190, 40, 'SHORT FILL', 1, C.orange, 22);
    } },
    { id: 'scans2', t0: 30, t1: 35, fadeIn: 0, fadeOut: 0, draw(ctx, t) {
      label(ctx, 'SCANS OF THE OTHER BLOCKS', 'MAXILLA CBCT · ROOT-FILLED MOLAR PA');
      const w = 470, h1 = w / ct4.aspect; ct4.draw(ctx, 50, 520, w, h1, { lesions: [{ tooth: 1, root: 0, size: 2.4 }] });
      const h2 = w / pa2.aspect; pa2.draw(ctx, 560, 520, w, h2, { lesions: [{ tooth: 0, root: 0, size: 2.6 }] });
    } },
    { id: 'ext', t0: 35, t1: 40, fadeIn: 0, fadeOut: 0, draw(ctx, t) {
      st.aim(0, -5, 540, 960, 32, { az: 0.3, el: 0.07 }); st.draw(ctx, r5, t, () => l5.update({ size: 2.2 }), L);
      label(ctx, extOk ? 'TEETH.JS MOLAR IN THE BLOCK' : 'TEETH.JS MISSING: STAND-IN', '{ EXT: TEETH.TOOTH(RIG, { CUT: MD }) }');
    } },
  ] };
}

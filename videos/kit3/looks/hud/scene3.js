// Look sheet for kit3/hud.js: every widget, one page per 4 s. Fake demo numbers, clearly not from any video.
//   node kit3/render.mjs looks/hud --stills=3.6,7.6,11.6,15.6,19.6,23.6,27.6,31.6 --sheet=all --cols=4
//   node kit3/render.mjs looks/hud --strip=4,6     (page 2 animating in)
export function build({ K, kit }) {
  const { C, F, text, fadeTop, THREE } = kit, [hud] = kit.need('hud');
  const { makePath, FilePart, fileMaterial, fresnelMaterial, tubeGeometry, fileRadius } = kit;
  const X = 60, W = 960, PAGE = 4;
  const title = (ctx, n, s) => { text(ctx, `HUD LOOK SHEET  ${n} / 9`, X, 300, { size: 24, weight: 700, fam: F.mono, color: C.dim, track: 3 }); text(ctx, s, X, 380, { size: 64, weight: 800, fam: F.display, track: -2 }); };
  // 3D prop for the callout page: the demo file in its glass canal
  const st = kit.stage(), rig = st.rig('hudlook'), mat = fileMaterial(), path = makePath({ lead: 9, R: 11, angle: 0, tail: 9 }), uTip = path.uEnd - 1.2, tip = path.at(uTip);
  const canalR = u => fileRadius(Math.max(0.2, uTip - u)) + 0.12;
  rig.add(new THREE.Mesh(tubeGeometry(path, -7, path.uEnd, canalR, { nS: 200 }), fresnelMaterial({ color: '#8FC0FF', power: 2.0, alpha: 0.5 })), 'glass');
  const file = new FilePart({}), mesh = rig.add(new THREE.Mesh(file.geo, [mat])); mesh.frustumCulled = false;

  const pages = [
    ['Big stat, comparison', (ctx, o) => {
      hud.stat(ctx, X, 440, 470, 400, '13', { ...o, unit: '%', title: 'LEFT UNFILLED', sub: 'after one paper point', color: C.orange });
      hud.stat(ctx, X + 490, 440, 470, 400, '2.4', { ...o, unit: '×', title: 'AS COMMON', sub: 'unwound vs fractured', color: C.yellow, at: o.t0 + 0.9 });
      hud.compare(ctx, X, 870, W, 470, [{ label: 'ONE VISIT', value: '89', unit: '%', sub: 'healed at 2 years', color: C.teal, at: o.t0 + 1.3 }, { label: 'TWO VISITS', value: '87', unit: '%', sub: 'healed at 2 years', color: C.blue, at: o.t0 + 1.8 }],
        { ...o, title: 'HEALING', verdict: { text: 'no significant difference', p: 'p = 0.61', at: o.t0 + 2.4 } });
      hud.sourceTag(ctx, X, 1400, 'Demo numbers · not from a study', { ...o, t0: o.t0 + 0.6 });
    }],
    ['N of M icon array', (ctx, o) => {
      hud.iconArray(ctx, X, 440, W, 560, { n: 69, of: 100, label: 'healed' }, { ...o, title: 'OUT OF 100 TEETH', at: o.t0 + 1.0 });
      hud.iconArray(ctx, X, 1030, 470, 450, { n: 7, of: 10, label: 'survive' }, { ...o, color: C.teal, kind: 'single', at: o.t0 + 1.4 });
      hud.iconArray(ctx, X + 490, 1030, 470, 450, { of: 20, groups: [{ n: 12, color: 'natural', label: 'vital', at: o.t0 + 1.6 }, { n: 5, color: C.red, label: 'necrotic', at: o.t0 + 2.2 }] }, { ...o, title: '20 PULPS' });
    }],
    ['Bars, stacked bar', (ctx, o) => {
      hud.bars(ctx, X, 440, W, 500, [{ label: 'One paper point', value: 13, color: C.orange, at: o.t0 + 0.8 }, { label: 'Dried until dry', value: 2, color: C.yellow, at: o.t0 + 1.4 }, { label: 'Alcohol rinse', value: 41, color: C.blue, at: o.t0 + 2.0 }], { ...o, unit: '%', title: 'CANAL LEFT UNFILLED' });
      hud.stacked(ctx, X, 970, W, 440, [{ label: 'Torsion', value: 56, color: C.teal, at: o.t0 + 1.2 }, { label: 'Flexural fatigue', value: 44, color: C.orange, at: o.t0 + 1.8 }], { ...o, unit: '%', title: 'SHARE OF FRACTURED FILES', tag: 'N = 378' });
    }],
    ['Odds ratio, pain scale', (ctx, o) => {
      hud.forest(ctx, X, 440, W, 520, [{ label: 'Rubber dam', est: 0.62, lo: 0.41, hi: 0.93, at: o.t0 + 0.9 }, { label: 'Second visit', est: 1.1, lo: 0.7, hi: 1.8, at: o.t0 + 1.5 }, { label: 'Missed canal', est: 4.4, lo: 2.3, hi: 8.2, color: C.red, at: o.t0 + 2.1 }],
        { ...o, min: 0.2, max: 10, ticks: [0.25, 0.5, 1, 2, 4, 8], left: 'fewer failures', right: 'more failures' });
      hud.painScale(ctx, X, 990, W, 440, [{ value: 6.2, label: 'before', at: o.t0 + 1.2 }, { value: 1.4, label: 'day 1', at: o.t0 + 2.0 }], { ...o });
    }],
    ['Timeline, gauge', (ctx, o) => {
      hud.timeline(ctx, X, 440, W, 480, [{ v: 0, label: 'Treated', sub: 'day 0', at: o.t0 + 0.6 }, { v: 12, label: '1 year', sub: 'first recall', at: o.t0 + 1.2 }, { v: 24, label: '2 years', sub: 'healing seen', color: C.teal, at: o.t0 + 1.8 }, { v: 48, label: '4', sub: 'years: final call', color: C.yellow, big: true, at: o.t0 + 2.4 }], { ...o, min: 0, max: 48, ticks: [0, 12, 24, 36, 48], title: 'RECALL', unit: 'MONTHS' });
      hud.gauge(ctx, X, 950, W, 400, 0.78, { ...o, title: 'TORQUE ON THE FILE', display: '2.4', unit: 'N·cm', label: 'PEAK', state: 'over the limit', limit: 0.6, low: 'LOW', high: 'HIGH', at: o.t0 + 1.4 });
    }],
    ['Dose bar, verdict', (ctx, o) => {
      hud.doseBar(ctx, X, 440, W, 430, { value: 600, doses: 4, max: 3200, unit: 'mg', label: 'every 6 h', limit: { value: 3200, label: 'daily max' }, ticks: [0, 800, 1600, 2400, 3200] }, { ...o, title: 'IBUPROFEN', at: o.t0 + 0.8 });
      hud.verdict(ctx, X, 900, W, 470, 'questionable', { ...o, title: 'PROGNOSIS', at: o.t0 + 1.8, note: 'Recall in 6 months' });
    }],
    ['Checklist, badges', (ctx, o) => {
      hud.chapterPill(ctx, X, 460, '02', 'what the trial found', o);
      hud.badge(ctx, X, 540, 'lab', o); hud.badge(ctx, X + 330, 540, 'low', { ...o, t0: o.t0 + 0.3 }); hud.badge(ctx, X, 618, 'rct', { ...o, t0: o.t0 + 0.5 }); hud.badge(ctx, X + 440, 618, 'moderate', { ...o, t0: o.t0 + 0.7 });
      hud.checklist(ctx, X, 690, W, 640, [{ label: 'Sound ferrule', sub: '2 mm of dentin all round', state: 'favourable', at: o.t0 + 0.8 }, { label: 'Pocket to the apex', sub: 'narrow, isolated', state: 'unfavourable', at: o.t0 + 1.4 }, { label: 'Mobility', sub: 'grade 1', state: 'questionable', at: o.t0 + 2.0 }, { label: 'Opposing contact', state: 'pending', at: o.t0 + 9 }], { ...o, title: 'READ THE TOOTH' });
      hud.sourceTag(ctx, X, 1390, 'Ng 2011 · Int Endod J · demo text long enough to wrap onto a second line', { ...o, t0: o.t0 + 0.6 });
    }],
    ['Empty registry, end card', (ctx, o) => {
      hud.emptyRegistry(ctx, X, 440, W, 600, { ...o, query: 'pulpotomy vs root canal, adults', columns: ['ID', 'DESIGN', 'TEETH', 'YEAR'], at: o.t0 + 1.6 });
      hud.endCard(ctx, X, 1060, W, 430, { ...o, t0: o.t0 + 0.4, title: 'Dry until the point is dry', lines: ['One point is not a dry canal', 'Check the tip, every time'] });
    }],
    ['Callouts on a 3D point', (ctx, o, t) => {
      st.aim(tip.x, tip.y + 3.2, 540, 1000, 150, { az: 0.12 * Math.sin(t * 0.5), el: 0.04 });
      st.draw(ctx, rig, t, tt => { mat.userData.u.uGlow.value = 0; file.update({ path, uTip, rot: tt * 2.6 }); }, { bloom: 0.3 });
      fadeTop(ctx, 380, 640);
      const P = (u, off) => { const c = path.at(u); return st.project(c.x + off * c.nx, c.y + off * c.ny, 0); };
      const a = P(uTip - 0.1, 0), b = P(uTip - 4.5, fileRadius(4.5)), c = P(uTip - 7.5, -(fileRadius(7.5) + 0.12));
      hud.callout(ctx, a[0], a[1], 'File tip', { ...o, dx: 170, dy: 40, value: '0.25 mm', color: C.yellow, t0: o.t0 + 0.5 });
      hud.callout(ctx, b[0], b[1], 'Cutting flute', { ...o, dx: 150, dy: -90, sub: 'turns at 300 rpm', color: C.teal, t0: o.t0 + 1.1 });
      hud.callout(ctx, c[0], c[1], 'canal wall', { ...o, dx: -130, dy: -60, mono: true, color: C.blue, t0: o.t0 + 1.7 });
    }],
  ];
  const scenes = pages.map(([name, fn], i) => ({ id: 'p' + (i + 1), t0: i * PAGE, t1: Math.min(K.duration, (i + 1) * PAGE), accent: ['#2A5FD0', '#1FA89C', '#3A4FD8', '#8A4FD8'][i % 4], fadeIn: 0, fadeOut: 0,
    draw(ctx, t) { title(ctx, i + 1, name); fn(ctx, { t, t0: i * PAGE + 0.1 }, t); } }));
  return { scenes, chrome: false, captions: false, cover: { t: 3.6, text: false } };
}

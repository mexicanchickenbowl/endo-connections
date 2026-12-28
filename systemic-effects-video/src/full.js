// Full video: eight narrated scenes + a sources card. Timing comes from src/timings.json
// (built from the narration clips), so every drawing is cued to the spoken word.
import { el } from './engine.js';
import { sceneCRP } from './scene-crp.js';
import { tooth, person, liver, heart, miniArrow, check } from './shapes.js';

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9.%'-]/g, '').replace(/\.+$/, '');
window.MISSING = [];

export function cuer(scene) {
  const W = scene.words.map((w) => ({ t: norm(w.text), start: w.start }));
  return (phrase, nth = 1) => {
    const p = phrase.split(/\s+/).filter(Boolean).map((x) => ({ w: norm(x), pre: x.endsWith('*') }));
    let c = 0;
    for (let i = 0; i <= W.length - p.length; i++) {
      if (p.every((x, j) => (x.pre ? W[i + j].t.startsWith(x.w) : W[i + j].t === x.w))) { if (++c === nth) return W[i].start + scene.lead; }
    }
    window.MISSING.push(scene.id + ': ' + phrase);
    return scene.lead;
  };
}

export const note = (b, x, y, str, at, o = {}) => {
  const t = b.text(x, y, str, Object.assign({ kind: 'note', size: 23, fill: b.T.ink2 }, o));
  b.fade(t, at, 0.5, { to: 0.95 });
  return t;
};

// ---------------------------------------------------------------- S1 hook
function s1(b, S) {
  const T = b.T, c = cuer(S);
  // ten people, five affected
  const xs = Array.from({ length: 10 }, (_, i) => 160 + i * 88);
  xs.forEach((x, i) => { const p = person(b, x, 150, 1.15); b.draw(p, 0.12 + i * 0.16, 0.15); });
  xs.slice(0, 5).forEach((x, i) => {
    const p = person(b, x, 150, 1.15, { stroke: T.red, fill: T.red, hachureGap: 6 });
    b.draw(p, 1.85 + i * 0.1, 0.22, { hand: false });
  });
  const big = b.text(120, 400, 'About 1 in 2 adults', { kind: 'head', size: 104 });
  b.write(big, 1.9, 0.85);
  const l1 = b.text(124, 468, 'have at least one tooth with', { size: 48, fill: T.ink2 });
  // the tooth
  const th = tooth(b, 1300, 150, 1.15, { lesion: true });
  const tT = c('tooth') - 0.1;
  b.draw(th.outline, tT, 1.25);
  b.draw(th.gum, tT + 1.25, 0.2, { hand: false });
  b.draw(th.enamel, tT + 1.3, 0.3, { hand: false });
  b.draw(th.pulp, tT + 1.3, 0.55);
  b.write(l1, 2.8, 0.01, { hand: false, fade: true });
  const l2 = b.text(120, 545, 'apical periodontitis', { size: 70 });
  b.write(l2, tT + 1.95, 0.75);
  // lesion at the root tip
  const tL = c('chronic');
  b.draw(th.lesion, tL, 0.75);
  const a1 = b.text(1010, 640, 'a chronic infection', { size: 44 });
  const a2 = b.text(1010, 692, 'at the tip of the root', { size: 44 });
  b.write(a1, tL + 0.85, 0.5); b.write(a2, tL + 1.4, 0.55);
  const lp = th.pt(266, 528);
  const arr = b.arrow(1270, 715, lp.x - 76, lp.y - 8, { stroke: T.red, roughness: 0.9 });
  b.draw(arr, tL + 2.0, 0.4);
  const ns = b.text(124, 655, 'Most feel nothing.', { size: 54 });
  b.write(ns, c('most'), 0.7);
  // the question
  const q1 = b.text(120, 850, 'Treat the tooth...', { kind: 'head', size: 80 });
  const q2 = b.text(120, 948, '...does anything change in the rest of the body?', { kind: 'head', size: 80 });
  b.write(q1, c('when we treat'), 0.8);
  b.write(q2, c('does anything'), 1.5);
  b.underline(q2, c('does anything') + 1.6, { stroke: T.blue, dur: 0.5 });
  note(b, 122, 1040, 'Tibúrcio-Machado et al. 2021, Int Endod J · meta-analysis of 114 studies: 52% of adults (95% CI 42–56%)', 3.2);
}

// ---------------------------------------------------------------- S2 mechanism
function s2(b, S) {
  const T = b.T, c = cuer(S);
  const title = b.text(100, 128, 'The lesion is not sealed off', { kind: 'head', size: 84 });
  b.write(title, 0.15, 0.95);
  const th = tooth(b, 110, 250, 0.82, { lesion: true });
  b.draw(th.outline, 1.2, 0.85);
  b.draw(th.gum, 2.05, 0.15, { hand: false });
  b.draw(th.enamel, 2.05, 0.25, { hand: false });
  b.draw(th.pulp, 2.05, 0.4);
  b.draw(th.lesion, 2.5, 0.5);
  const lp = th.pt(266, 528);
  // vessel
  const tB = c('bacterial');
  const out = b.path(`M ${lp.x + 48} ${lp.y + 6} C ${lp.x + 100} ${lp.y + 30}, 440 705, 492 700`, { stroke: T.red, roughness: 0.8 });
  b.draw(out, tB - 0.35, 0.3);
  const v1 = b.path('M 500 640 C 720 622, 1010 656, 1290 640', { stroke: T.ink, roughness: 0.8 });
  const v2 = b.path('M 500 760 C 720 742, 1010 776, 1290 760', { stroke: T.ink, roughness: 0.8 });
  b.draw(v1, tB - 0.05, 0.4); b.draw(v2, tB + 0.38, 0.4);
  const k1 = b.text(520, 596, 'bacterial products', { size: 42 });
  b.write(k1, tB + 0.85, 0.55);
  const k2 = b.text(900, 596, 'IL-1', { size: 46 });
  const k3 = b.text(1050, 596, 'IL-6', { size: 46 });
  b.write(k2, c('interleukin-one') + 0.25, 0.3);
  b.write(k3, c('interleukin-six') + 0.25, 0.3);
  const bs = b.text(895, 832, 'bloodstream', { size: 50, anchor: 'middle' });
  b.write(bs, c('bloodstream') - 0.1, 0.5);
  // flowing particles (procedural, deterministic)
  const fp = el('path', { d: `M ${lp.x + 40} ${lp.y + 4} C ${lp.x + 100} ${lp.y + 30}, 440 705, 500 700 L 1300 700`, fill: 'none', stroke: 'none' }, b.g);
  const FL = fp.getTotalLength(), N = 13, t0 = S.start + tB + 0.6, t1 = S.start + S.dur;
  const dots = Array.from({ length: N }, (_, i) => el('circle', { r: i % 3 === 0 ? 11 : 8, fill: T.red, opacity: 0 }, b.g));
  b.tickers.push((t) => {
    if (t < t0 - 0.1 || t > t1) { dots.forEach((d) => d.setAttribute('opacity', 0)); return; }
    dots.forEach((d, i) => {
      const born = t0 + i * 0.42;
      if (t < born) { d.setAttribute('opacity', 0); return; }
      const u = (((t - born) * 0.085) % 1);
      const p = fp.getPointAtLength(u * FL);
      const inV = Math.max(0, Math.min(1, (p.x - 500) / 90));
      const jy = Math.sin(i * 2.4) * 34 * inV + Math.sin((t - born) * 1.7 + i) * 5 * inV;
      d.setAttribute('cx', p.x.toFixed(1)); d.setAttribute('cy', (p.y + jy).toFixed(1));
      const fade = Math.min(1, (t - born) / 0.3) * Math.min(1, (1 - u) / 0.05) * Math.min(1, u / 0.02 + 0.2);
      d.setAttribute('opacity', (0.85 * fade).toFixed(2));
    });
  });
  // liver -> CRP
  const tLv = c('liver');
  const toL = b.arrow(1305, 700, 1386, 678, { stroke: T.ink, roughness: 0.7 });
  b.draw(toL, tLv - 0.35, 0.3);
  const lv = liver(b, 1400, 560, 1.0);
  b.draw(lv.body, tLv, 0.9); b.draw(lv.lobe, tLv + 0.9, 0.15, { hand: false });
  const ll = b.text(1552, 806, 'liver', { size: 48, anchor: 'middle' });
  b.write(ll, tLv + 1.05, 0.3);
  const tC = c('c-reactive');
  const up = b.arrow(1555, 540, 1555, 456, { stroke: T.ink, roughness: 0.6 });
  b.draw(up, tC - 0.2, 0.3);
  const cr1 = b.text(1400, 280, 'C-reactive protein', { size: 46, fill: T.ink2 });
  b.write(cr1, tC + 0.15, 0.6);
  const crp = b.text(1400, 420, 'CRP', { kind: 'head', size: 150 });
  b.write(crp, c('crp'), 0.55);
  const upR = miniArrow(b, 1700, 418, 104, { up: true, stroke: T.red, strokeWidth: T.stroke + 3, head: 28 });
  b.draw(upR, c('crp') + 0.65, 0.35);
  const lg = b.text(560, 330, 'low-grade, body-wide inflammation', { size: 56 });
  b.write(lg, c('low-grade'), 1.3);
  b.underline(lg, c('low-grade') + 1.4, { stroke: T.red });
  const tH = c('tracks');
  const ht = heart(b, 600, 890, 0.9);
  b.draw(ht.h, tH - 0.6, 0.6);
  const hx = b.text(720, 962, 'tracks with cardiovascular risk', { size: 56 });
  b.write(hx, tH + 0.05, 1.1);
  note(b, 102, 1040, 'Georgiou et al. 2019, J Endod · meta-analysis: higher CRP, IL-6 and ADMA in blood with apical periodontitis', tB + 1.5);
}

// ---------------------------------------------------------------- S3 CRP
function s3(b, S) {
  const c = cuer(S);
  sceneCRP(b, {
    title: 0.12, frame: 1.05,
    rows: [
      { t: c('in healthy') - 0.05, tb: c('from') - 0.1, ta: c('to') + 0.25 },
      { t: c('in patients with'), tb: c('3.4') - 0.05, ta: c('down') },
      { t: c('in patients who'), tb: c('1.95') - 0.05, ta: c('down', 2) },
    ],
    pooled: { t: c('and a 2025'), tb: c('2.3') - 0.05, ta: c('down', 3) },
    shift: c("that's a shift"),
  });
}

// ---------------------------------------------------------------- S4 individual patients
function s4(b, S) {
  const T = b.T, c = cuer(S);
  const title = b.text(100, 128, "It isn't only the averages", { kind: 'head', size: 84 });
  b.write(title, 0.15, 0.95);
  const pos = [];
  for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) pos.push([180 + k * 118, 235 + r * 150]);
  pos.forEach(([x, y], i) => { const p = person(b, x, y, 1.2); b.draw(p, 1.25 + i * 0.105, 0.1); });
  const tTen = c('ten of');
  pos.slice(0, 10).forEach(([x, y], i) => {
    const p = person(b, x, y, 1.2, { stroke: T.blue, fill: T.blue, hachureGap: 6 });
    b.draw(p, tTen + i * 0.085, 0.2, { hand: false });
  });
  const big = b.text(150, 800, '10 of 15', { kind: 'head', size: 124 });
  b.write(big, tTen + 0.15, 0.6);
  const d1 = b.text(540, 752, 'patients dropped a full', { size: 46 });
  const d2 = b.text(540, 806, 'cardiovascular risk category', { size: 46 });
  b.write(d1, c('dropped') - 0.1, 0.6); b.write(d2, c('dropped') + 0.6, 0.75);
  note(b, 152, 862, 'Poornima et al. 2021, Int Endod J · hs-CRP risk band at 6 months', tTen + 1.2);
  // divider
  const dv = b.line(1040, 230, 1040, 900, { crisp: true, stroke: T.grid, strokeWidth: 2 });
  b.fade(dv, c('in the heart') - 0.4, 0.4);
  // right: share in the high-risk band (meter x2)
  const h = b.text(1090, 290, 'Patients in the high-risk band', { size: 52 });
  b.write(h, c('in the heart'), 0.9);
  note(b, 1092, 330, 'hs-CRP above 3 mg/L · patients with coronary artery disease', c('in the heart') + 0.9);
  const X = 1090, WD = 640, HT = 52;
  const m1l = b.text(X, 430, 'before', { size: 44 });
  const tr1 = b.rect(X, 452, WD, HT, { stroke: T.ink, strokeWidth: 4, roughness: 0.8 });
  const tS = c('share');
  b.write(m1l, tS, 0.3); b.draw(tr1, tS + 0.35, 0.55);
  const m2l = b.text(X, 634, '12 months after', { size: 44 });
  const tr2 = b.rect(X, 662, WD, HT, { stroke: T.ink, strokeWidth: 4, roughness: 0.8 });
  b.write(m2l, tS + 1.0, 0.5); b.draw(tr2, tS + 1.55, 0.55);
  const t26 = c('twenty-six');
  const f1 = b.rect(X + 4, 456, WD * 0.26 - 4, HT - 8, { stroke: 'none', fill: T.red, fillStyle: 'hachure', hachureGap: 8, fillWeight: 3.2 });
  b.draw(f1, t26, 0.55);
  const v1 = b.text(X + WD * 0.26 + 26, 498, '26%', { kind: 'head', size: 72 });
  b.write(v1, t26 + 0.5, 0.35);
  const t0 = c('zero');
  const v2 = b.text(X + 26, 708, '0%', { kind: 'head', size: 72, halo: 8 });
  b.write(v2, t0, 0.3);
  const ring = b.ellipse(X + 68, 688, 76, 40, { stroke: T.blue, strokeWidth: T.stroke + 1, roughness: 1.2 });
  b.draw(ring, t0 + 0.38, 0.4);
  note(b, 1092, 770, 'Bhardwaj et al. 2025, Cureus · 9 of 35 before, 0 of 28 after', t26 + 0.8);
}

// ---------------------------------------------------------------- S5 vessels
function s5(b, S) {
  const T = b.T, c = cuer(S);
  const title = b.text(100, 128, 'Blood vessels respond too', { kind: 'head', size: 84 });
  b.write(title, 0.15, 0.95);
  const h = b.text(100, 240, 'Markers of early endothelial dysfunction', { size: 48 });
  b.write(h, c('markers of'), 1.2);
  const cols = [['ET-1', c('endothelin-one')], ['ICAM-1', c('i-cam-one')], ['E-selectin', c('e-selectin')], ['IL-1', c('e-selectin') + 0.62], ['sCD14', c('e-selectin') + 0.98]];
  const YB = 410, YA = 720;
  const lb = b.text(110, YB + 14, 'before', { size: 40, fill: T.ink2 });
  b.write(lb, cols[0][1] - 0.4, 0.3);
  const xs = cols.map((_, i) => 318 + i * 158);
  cols.forEach(([name, at], i) => {
    const n = b.text(xs[i], 338, name, { size: 38, anchor: 'middle' });
    b.write(n, at, 0.28);
    const d = b.circle(xs[i], YB, 15, { stroke: T.ink, strokeWidth: 4.5, fill: T.bg, fillStyle: 'solid' });
    b.draw(d, at + 0.3, 0.15);
  });
  const tF = c('fell back');
  const ctl = b.line(228, YA, 985, YA, { crisp: true, stroke: T.ink2, strokeWidth: 2.5 });
  ctl.querySelector('path').setAttribute('stroke-dasharray', '9 8');
  b.fade(ctl, tF - 0.45, 0.4);
  cols.forEach((_, i) => {
    const a = b.arrow(xs[i], YB + 24, xs[i], YA - 30, { stroke: T.blue, strokeWidth: T.stroke + 1, head: 22, roughness: 0.6 });
    b.draw(a, tF + i * 0.3, 0.24);
    const d = b.circle(xs[i], YA, 17, { stroke: T.blue, strokeWidth: 4.5, fill: T.blue, fillStyle: 'solid' });
    b.draw(d, tF + i * 0.3 + 0.2, 0.1, { hand: false });
  });
  const la = b.text(110, YA + 14, 'after', { size: 40, fill: T.ink2 });
  b.write(la, tF + 1.55, 0.25);
  const lc = b.text(634, YA + 62, 'level in healthy controls', { size: 42, anchor: 'middle' });
  b.write(lc, c('healthy controls') - 0.1, 0.7);
  note(b, 102, 852, 'Direction only: values are not plotted.', tF + 1.2);
  note(b, 102, 884, 'Bergandi et al. 2019, J Endod · n = 21 · 12 months after treatment', tF + 1.4);
  // divider
  const dv = b.line(1030, 210, 1030, 900, { crisp: true, stroke: T.grid, strokeWidth: 2 });
  b.fade(dv, c('and in thirty-two') - 0.4, 0.4);
  // right: FMD slope
  const t32 = c('and in thirty-two');
  const h2 = b.text(1080, 240, 'Flow-mediated dilation', { size: 52 });
  b.write(h2, c('flow-mediated') - 0.3, 0.75);
  const sub = b.text(1082, 290, 'how well an artery relaxes', { size: 40, fill: T.ink2 });
  b.write(sub, c('a measure'), 0.75);
  const X0 = 1190, Y0 = 800, PY = 44;
  const yv = (p) => Y0 - p * PY;
  const ax = b.path(`M ${X0} ${yv(10) - 14} L ${X0} ${Y0} L 1790 ${Y0}`, { stroke: T.ink, strokeWidth: 4, roughness: 0.5 });
  b.draw(ax, t32 + 0.1, 0.6);
  [0, 5, 10].forEach((p, i) => {
    const tl = b.text(X0 - 18, yv(p) + 13, p + '%', { size: 36, anchor: 'end', fill: T.ink2 });
    b.write(tl, t32 + 0.7 + i * 0.08, 0.1, { fade: true });
    if (p) { const g = b.line(X0 + 4, yv(p), 1790, yv(p), { crisp: true, stroke: T.grid, strokeWidth: 2 }); b.fade(g, t32 + 0.7, 0.3); }
  });
  const xb = 1330, xa = 1680;
  const xl1 = b.text(xb, Y0 + 52, 'before', { size: 40, anchor: 'middle', fill: T.ink2 });
  const xl2 = b.text(xa, Y0 + 52, '12 months', { size: 40, anchor: 'middle', fill: T.ink2 });
  b.write(xl1, t32 + 1.0, 0.25); b.write(xl2, t32 + 1.35, 0.35);
  const t48 = c('4.8');
  const db = b.circle(xb, yv(4.84), 15, { stroke: T.ink, strokeWidth: 4.5, fill: T.bg, fillStyle: 'solid' });
  b.draw(db, t48 - 0.1, 0.2);
  const vb = b.text(xb, yv(4.84) - 34, '4.84%', { size: 46, anchor: 'middle', fill: T.ink2, halo: 9 });
  b.write(vb, t48 + 0.15, 0.3);
  const t77 = c('to', 2);
  const sl = b.line(xb + 20, yv(4.84) - 7, xa - 24, yv(7.68) + 9, { stroke: T.blue, strokeWidth: T.stroke + 2, roughness: 0.6 });
  b.draw(sl, t77 - 0.25, 0.55);
  const da = b.circle(xa, yv(7.68), 19, { stroke: T.blue, strokeWidth: 4.5, fill: T.blue, fillStyle: 'solid' });
  b.draw(da, t77 + 0.3, 0.15);
  const va = b.text(xa, yv(7.68) - 40, '7.68%', { kind: 'head', size: 76, anchor: 'middle', halo: 10 });
  b.write(va, c('7.7'), 0.4);
  note(b, 1082, 908, 'Chauhan et al. 2023, Clin Oral Investig · n = 32 healthy young men', t48 + 0.6);
  note(b, 1082, 940, 'Carotid wall thickness also fell: 0.62 to 0.59 mm', t48 + 0.9);
}

// ---------------------------------------------------------------- S6 metabolism
function s6(b, S) {
  const T = b.T, c = cuer(S);
  const title = b.text(100, 128, 'Metabolism shifts over two years', { kind: 'head', size: 84 });
  b.write(title, 0.15, 1.1);
  const who = b.text(102, 200, '65 patients, followed for up to 2 years after retreatment or apical surgery', { size: 42, fill: T.ink2 });
  b.write(who, c('researchers') + 0.6, 1.6);
  // 44-dot waffle
  const dots = [];
  for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++) dots.push([140 + k * 60, 290 + r * 60]);
  const tD = c('followed') + 1.7;
  dots.forEach(([x, y], i) => { const d = b.circle(x, y, 19, { stroke: T.ink, strokeWidth: 3.6, roughness: 0.7 }); b.draw(d, tD + i * 0.058, 0.055, { hand: i % 2 === 0 }); });
  const t24 = c('twenty-four of');
  dots.slice(0, 24).forEach(([x, y], i) => {
    const d = b.circle(x, y, 19, { stroke: T.blue, strokeWidth: 3.6, roughness: 0.7, fill: T.blue, fillStyle: 'solid' });
    b.draw(d, t24 + i * 0.045, 0.12, { hand: false });
  });
  const big = b.text(840, 380, '24 of 44', { kind: 'head', size: 124 });
  b.write(big, t24 + 0.2, 0.6);
  const d1 = b.text(842, 444, 'blood metabolites changed', { size: 48 });
  b.write(d1, c('metabolites') - 0.2, 0.8);
  note(b, 844, 484, 'Zhang et al. 2025, J Transl Med · serum NMR at 5 time points', t24 + 1.4);
  // timeline (true time scale: 66.7 px per month)
  const AX = 160, PXM = 1600 / 24, YT = 770;
  const xm = (m) => AX + m * PXM;
  const tT = c('changed') + 0.5;
  const tl = b.line(AX, YT, xm(24) + 30, YT, { stroke: T.ink, strokeWidth: 4, roughness: 0.5 });
  b.draw(tl, tT, 0.6);
  [[0, 'treatment', 'middle'], [3, '3 months', 'middle'], [6, '6 months', 'middle'], [12, '1 year', 'middle'], [24, '2 years', 'middle']].forEach(([m, lab, anc], i) => {
    const tk = b.line(xm(m), YT - 12, xm(m), YT + 12, { stroke: T.ink, strokeWidth: 4, roughness: 0.3 });
    b.draw(tk, tT + 0.6 + i * 0.1, 0.07, { hand: false });
    const tx = b.text(xm(m), YT + 58, lab, { size: 38, anchor: anc, fill: T.ink2 });
    b.write(tx, tT + 0.65 + i * 0.1, 0.1, { fade: true });
  });
  // events
  const ev = (x, y, str, at, o = {}) => {
    const a = miniArrow(b, x, y - 36, 40, { stroke: T.blue });
    b.draw(a, at, 0.22);
    const t = b.text(x + 24, y, str, { size: o.size ?? 44 });
    b.say(t, at + 0.24, { cps: 30 });
    return t;
  };
  const tBC = c('branched-chain');
  const ld = b.line(xm(3), YT - 20, xm(3), 590, { crisp: true, stroke: T.ink2, strokeWidth: 2 });
  b.fade(ld, tBC - 0.2, 0.3);
  ev(xm(3) + 24, 622, 'branched-chain amino acids', tBC);
  const tCh = c('cholesterol');
  const e2 = ev(xm(3) + 24, 692, 'cholesterol, fatty acids', tCh);
  const st = b.text(xm(3) + 24 + 24 + e2.getBBox().width + 18, 692, '(short term)', { size: 36, fill: T.ink2 });
  b.write(st, c('short') - 0.1, 0.4);
  const tG = c('and by two years');
  const ld2 = b.line(xm(24), YT - 20, xm(24), 590, { crisp: true, stroke: T.ink2, strokeWidth: 2 });
  b.fade(ld2, tG - 0.1, 0.3);
  const gt = b.text(xm(24) - 22, 640, 'blood glucose, pyruvate', { size: 50, anchor: 'end' });
  const ga = miniArrow(b, xm(24) - 22 - gt.getBBox().width - 26, 598, 44, { stroke: T.blue });
  b.draw(ga, c('glucose') - 0.5, 0.22);
  b.say(gt, c('glucose') - 0.25, { cps: 28 });
  // two-year recall of the same cohort (the first recording of this scene said "in a related cohort")
  const tR = c(S.words.some((w) => /^among$/i.test(w.text)) ? 'among the' : 'in a related');
  const rc = b.text(1000, 928, 'same patients:', { size: 40, fill: T.ink2 });
  b.write(rc, tR, 0.5);
  ev(1250, 928, 'HbA1c', c('hemoglobin'), { size: 50 });
  ev(1440, 928, 'LDL cholesterol', c('ldl'), { size: 50 });
  note(b, 1002, 972, 'Al-Abdulla et al. 2023, Int Endod J · 37 of the 65 at 2 years (HDL fell as well)', c('ldl') + 0.6);
}

// ---------------------------------------------------------------- S7 caveats
function s7(b, S) {
  const T = b.T, c = cuer(S);
  const title = b.text(100, 128, 'The honest part', { kind: 'head', size: 92 });
  b.write(title, c('the honest') - 0.3, 0.7);
  // evidence ladder
  const RX1 = 130, RX2 = 250, ys = [872, 732, 592, 452];
  const tLd = c('these') - 0.25;
  const r1 = b.line(RX1, 950, RX1, 360, { stroke: T.ink, strokeWidth: 6, roughness: 0.6 });
  const r2 = b.line(RX2, 950, RX2, 360, { stroke: T.ink, strokeWidth: 6, roughness: 0.6 });
  b.draw(r1, tLd, 0.3); b.draw(r2, tLd + 0.32, 0.3);
  ys.forEach((y, i) => { const g = b.line(RX1, y, RX2, y, { stroke: T.ink, strokeWidth: 6, roughness: 0.4 }); b.draw(g, tLd + 0.64 + i * 0.09, 0.08); });
  const up = b.text(190, 320, 'stronger evidence', { size: 32, anchor: 'middle', fill: T.ink2 });
  b.write(up, tLd + 1.0, 0.01, { fade: true });
  const upA = b.arrow(84, 940, 84, 372, { stroke: T.ink2, strokeWidth: 3.5, head: 18, roughness: 0.5 });
  b.draw(upA, tLd + 1.0, 0.5, { hand: false });
  const L = (i, str, at, o = {}) => { const t = b.text(360, ys[i] + 14, str, { size: 46 }); b.say(t, at, { cps: 32 }); return t; };
  const tL1 = tLd + 1.1;
  const l1 = L(0, 'Lesions are linked to higher markers', tL1);
  b.draw(check(b, 286, ys[0] + 2, 1.1), tL1 + 1.2, 0.25);
  const tL2 = c('before-and-after') - 0.2;
  const l2 = L(1, 'Markers fall after treatment', tL2);
  b.draw(check(b, 286, ys[1] + 2, 1.1), tL2 + 0.95, 0.25);
  const l2s = b.text(362, ys[1] + 58, 'small before-and-after studies, mostly no control group', { size: 36, fill: T.ink2 });
  b.say(l2s, c('most without') - 0.6, { cps: 34 });
  // "we are here"
  const tHere = c('group') + 0.25;
  const x2 = 360 + l2.getBBox().width;
  const ha = b.arrow(x2 + 122, ys[1] - 2, x2 + 26, ys[1] - 2, { stroke: T.blue, strokeWidth: T.stroke + 2, head: 24 });
  b.draw(ha, tHere, 0.3);
  const ht = b.text(x2 + 138, ys[1] + 14, 'we are here', { size: 46 });
  b.write(ht, tHere + 0.32, 0.4);
  // right column: disagreement
  const tN = c('not every');
  const c1 = b.text(1210, 286, 'Not every study agrees', { size: 50 });
  b.write(c1, tN, 0.75);
  b.underline(c1, tN + 0.8, { stroke: T.red });
  const c1b = b.text(1212, 344, 'lesion healed, CRP unchanged', { size: 42, fill: T.ink2 });
  b.say(c1b, c('the lesion healed') - 0.1, { cps: 28 });
  note(b, 1214, 380, 'González-Quintanilla et al. 2026, Clin Oral Investig', c('crp') + 0.6);
  note(b, 1214, 410, 'Garrido et al. 2024: clear fall only from 1 mg/L or higher', c('crp') + 0.9);
  // mini schematic: rise then fall
  const tR = c('inflammatory markers');
  const mx = 1216, my = 572;
  const base = b.line(mx, my, mx + 330, my, { crisp: true, stroke: T.ink2, strokeWidth: 2.5 });
  base.querySelector('path').setAttribute('stroke-dasharray', '8 7');
  b.fade(base, tR - 0.3, 0.3);
  const curve = b.path(`M ${mx} ${my} C ${mx + 50} ${my - 6}, ${mx + 62} ${my - 92}, ${mx + 108} ${my - 92} C ${mx + 168} ${my - 92}, ${mx + 190} ${my + 66}, ${mx + 330} ${my + 70}`, { stroke: T.blue, strokeWidth: T.stroke + 1.5, roughness: 0.5 });
  b.draw(curve, c('rise') - 0.35, 1.6);
  const m1 = b.text(mx + 350, my - 62, 'can rise first,', { size: 42 });
  const m2 = b.text(mx + 350, my + 78, 'then fall', { size: 42 });
  b.write(m1, c('rise') + 0.5, 0.45); b.write(m2, c('before they') + 0.2, 0.35);
  const mt = b.text(mx, my + 38, 'retreatment', { size: 30, fill: T.ink2 });
  b.write(mt, tR + 0.2, 0.01, { fade: true });
  note(b, mx, my + 118, 'Schematic. Bakhsh et al. 2022, Int Endod J', c('rise') + 1.2);
  // upper rungs
  const tT = c('and no trial');
  const l3 = L(2, 'Controlled trials', tT + 0.1);
  const x3 = 360 + l3.getBBox().width;
  const n3 = b.text(x3 + 34, ys[2] + 14, 'none yet', { size: 46 });
  b.write(n3, c('shown') - 0.1, 0.3);
  b.underline(n3, c('shown') + 0.28, { stroke: T.red, dur: 0.25 });
  const l4 = L(3, 'Fewer heart attacks and strokes', c('prevents') - 0.1);
  const x4 = 360 + l4.getBBox().width;
  const q = b.text(x4 + 30, ys[3] + 22, '?', { kind: 'head', size: 96, fill: T.red });
  b.write(q, c('stroke') + 0.1, 0.25);
  // certainty stamp
  const tS = c('a 2026');
  const box = b.rect(1210, 790, 600, 170, { stroke: T.red, strokeWidth: T.stroke + 1, roughness: 1.3, multi: true });
  const s1t = b.text(1242, 850, 'certainty of the evidence:', { size: 42 });
  b.say(s1t, c('rated') - 0.2, { cps: 30 });
  const s2t = b.text(1242, 932, 'VERY LOW', { kind: 'head', size: 88 });
  b.write(s2t, c('very') - 0.1, 0.55);
  b.draw(box, tS + 0.2, 0.9); // frame first, so the hand is clear of the words when they land
  note(b, 1212, 996, 'Silva Araújo et al. 2026, Clin Oral Investig · GRADE', tS + 0.6);
}

// ---------------------------------------------------------------- S8 close
function s8(b, S, opts = {}) {
  const T = b.T, c = cuer(S);
  const a = b.text(760, 300, 'Not proof.', { kind: 'head', size: 112 });
  b.write(a, c('not proof') - 0.1, 0.6);
  const s = b.text(760, 430, 'But a consistent signal.', { kind: 'head', size: 112 });
  b.write(s, c('but a') - 0.05, 0.95);
  b.underline(s, c('but a') + 1.0, { stroke: T.blue, dur: 0.45 });
  const tT = c('treating');
  const th = tooth(b, 170, 215, 1.2, { treated: true });
  b.draw(th.outline, tT - 0.1, 1.05);
  b.draw(th.gum, tT + 0.95, 0.15, { hand: false });
  b.draw(th.enamel, tT + 0.95, 0.3, { hand: false });
  b.draw(th.pulp, tT + 1.0, 0.95);
  const p1 = b.text(762, 575, 'Treating apical periodontitis may do', { size: 52 });
  const p2 = b.text(762, 640, 'more than save a tooth.', { size: 52 });
  b.write(p1, c('may do') - 0.35, 0.95); b.write(p2, c('more than') + 0.25, 0.7);
  const p3 = b.text(762, 745, 'It may remove a hidden source', { size: 52 });
  const p4 = b.text(762, 810, 'of chronic inflammation.', { size: 52 });
  b.write(p3, c('it may') + 0.15, 0.9); b.write(p4, c('of chronic') - 0.1, 0.75);
  const fin = b.text(762, 950, 'A question worth studying properly.', { kind: 'head', size: 76 });
  b.write(fin, c('and that') + 0.2, 1.1);
  b.underline(fin, c('and that') + 1.4, { stroke: T.blue, dur: 0.5 });
  if (opts.cut === 'reel') {
    // short cut: no sources card, so point to the references once the narration has ended
    note(b, 762, 1022, 'References in the description  ·  Not medical advice  ·  Narration: synthetic voice', S.lead + S.audioDur + 0.25, { size: 23 });
  }
}

// ---------------------------------------------------------------- sources
function sources(b) {
  const T = b.T;
  const t = b.text(100, 130, 'Sources', { kind: 'head', size: 84 });
  b.write(t, 0.15, 0.45);
  const refs = [
    'Tibúrcio-Machado CS et al. Int Endod J 2021;54:712–735. Global prevalence of apical periodontitis.',
    'Georgiou AC et al. J Endod 2019;45:1279–1295. Inflammatory mediators in blood (meta-analysis).',
    'Poornima L et al. Int Endod J 2021;54:501–508. hs-CRP after root canal treatment.',
    'Kumar G et al. J Endod 2022;48:1020–1028. hs-CRP with and without apical periodontitis.',
    'Bhardwaj S et al. Cureus 2025;17:e87723. hs-CRP in coronary artery disease.',
    'Jakovljevic A et al. Int Endod J 2025;58:171–192. Circulating mediators after treatment (meta-analysis).',
    'Bergandi L et al. J Endod 2019;45:500–506. Endothelial dysfunction markers.',
    'Chauhan N et al. Clin Oral Investig 2023;27:5617–5625. Flow-mediated dilation, carotid intima-media.',
    'Zhang Y et al. J Transl Med 2025;23:1195. Longitudinal serum metabolomics.',
    'Al-Abdulla N et al. Int Endod J 2023;56:1499–1516. Two-year biomarkers, HbA1c and lipids.',
    'Bakhsh A et al. Int Endod J 2022;55:923–937. Biomarkers after retreatment and surgery.',
    'Garrido M et al. Int Endod J 2024;57:406–415. CRP: clear fall only from 1 mg/L or higher.',
    'González-Quintanilla D et al. Clin Oral Investig 2026;31(1). Lesions healed, hs-CRP unchanged.',
    'Silva Araújo R et al. Clin Oral Investig 2026;30(5). Meta-analysis; certainty very low.',
  ];
  refs.forEach((r, i) => {
    const tx = b.text(104, 212 + i * 50, r, { kind: 'note', size: 27, fill: T.ink });
    b.fade(tx, 0.4 + i * 0.07, 0.35);
  });
  const d = b.text(104, 212 + refs.length * 50 + 44, 'Educational summary of published research, not medical advice. Most studies are small before-and-after cohorts.  Narration: synthetic voice.', { kind: 'note', size: 24, fill: T.ink2 });
  b.fade(d, 1.6, 0.5);
}

export async function buildFull(b, opts = {}) {
  const tm = await (await fetch(opts.timings || 'timings.json')).json();
  const fns = { s1, s2, s3, s4, s5, s6, s7, s8, sources };
  const only = new URLSearchParams(location.search).get('only');
  tm.scenes.forEach((S, i) => {
    if (only && S.id !== only) return;
    b.scene(S.id, S.start, S.dur, (bb) => fns[S.id](bb, S, opts), { last: i === tm.scenes.length - 1 });
  });
  b.duration = tm.total;
  if (window.MISSING.length) console.error('MISSING CUES: ' + window.MISSING.join(' | '));
}

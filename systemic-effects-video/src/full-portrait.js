// Vertical (1080x1920) layouts of the same scenes, for Instagram Reels.
// Same narration cues as full.js; every scene is re-composed for the tall frame rather than cropped.
// Safe zones: nothing above y = 250 (Reels header) and nothing below y = 1500 (caption, buttons).
// Drawings stay above y = 1390; burned-in captions sit at y = 1416-1488.
// Below y = 1000 nothing runs past x = 960 (like / comment / share buttons).
import { el } from './engine.js';
import { cuer, note } from './full.js';
import { CRP_ROWS, CRP_POOLED } from './scene-crp.js';
import { tooth, person, liver, heart, miniArrow, check } from './shapes.js';
import { captionCues } from './caption-cues.js';

const L = 70, CX = 540;
const dash = (node, pattern = '8 7') => node.querySelector('path').setAttribute('stroke-dasharray', pattern);

// ---------------------------------------------------------------- S1 hook
function s1(b, S) {
  const T = b.T, c = cuer(S);
  const xs = Array.from({ length: 10 }, (_, i) => 118 + i * 94);
  xs.forEach((x, i) => { const p = person(b, x, 262, 1.25); b.draw(p, 0.12 + i * 0.16, 0.15); });
  xs.slice(0, 5).forEach((x, i) => {
    const p = person(b, x, 262, 1.25, { stroke: T.red, fill: T.red, hachureGap: 6 });
    b.draw(p, 1.85 + i * 0.1, 0.22, { hand: false });
  });
  note(b, L + 2, 420, 'Tibúrcio-Machado 2021, Int Endod J · 114 studies · 52% (95% CI 42–56%)', 3.2);
  const big = b.text(L, 536, 'About 1 in 2 adults', { kind: 'head', size: 116 });
  b.write(big, 1.9, 0.85);
  const l1 = b.text(L + 4, 598, 'have at least one tooth with', { size: 48, fill: T.ink2 });
  b.write(l1, 2.8, 0.01, { hand: false, fade: true });
  const th = tooth(b, 610, 712, 0.82, { lesion: true });
  const tT = c('tooth') - 0.1;
  b.draw(th.outline, tT, 1.25);
  b.draw(th.gum, tT + 1.25, 0.2, { hand: false });
  b.draw(th.enamel, tT + 1.3, 0.3, { hand: false });
  b.draw(th.pulp, tT + 1.3, 0.55);
  const l2 = b.text(L, 684, 'apical periodontitis', { size: 72 });
  b.write(l2, tT + 1.95, 0.75);
  const tL = c('chronic');
  b.draw(th.lesion, tL, 0.75);
  const a1 = b.text(L, 1020, 'a chronic infection', { size: 44 });
  const a2 = b.text(L, 1072, 'at the tip of the root', { size: 44 });
  b.write(a1, tL + 0.85, 0.5); b.write(a2, tL + 1.4, 0.55);
  const lp = th.pt(266, 528);
  const arr = b.arrow(452, 1096, lp.x - 62, lp.y - 4, { stroke: T.red, roughness: 0.9 });
  b.draw(arr, tL + 2.0, 0.4);
  const ns = b.text(L, 812, 'Most feel nothing.', { size: 56 });
  b.write(ns, c('most'), 0.7);
  const q1 = b.text(L, 1262, 'Treat the tooth...', { kind: 'head', size: 72 });
  const q2 = b.text(L, 1346, 'does the rest of the body change?', { kind: 'head', size: 72 });
  b.write(q1, c('when we treat'), 0.8);
  b.write(q2, c('does anything'), 1.5);
  b.underline(q2, c('does anything') + 1.6, { stroke: T.blue, dur: 0.5 });
}

// ---------------------------------------------------------------- S2 mechanism
function s2(b, S) {
  const T = b.T, c = cuer(S);
  const title = b.text(L, 318, 'The lesion is not sealed off', { kind: 'head', size: 84 });
  b.write(title, 0.15, 0.95);
  const tB = c('bacterial');
  note(b, L + 2, 360, 'Georgiou 2019, J Endod · meta-analysis: CRP, IL-6 and ADMA higher with lesions', tB + 1.5);
  const th = tooth(b, 100, 410, 0.55, { lesion: true });
  b.draw(th.outline, 1.2, 0.85);
  b.draw(th.gum, 2.05, 0.15, { hand: false });
  b.draw(th.enamel, 2.05, 0.25, { hand: false });
  b.draw(th.pulp, 2.05, 0.4);
  b.draw(th.lesion, 2.5, 0.5);
  const lp = th.pt(266, 528);
  // vessel runs across the frame under the tooth
  const VY = 838;
  const out = b.path(`M ${lp.x + 8} ${lp.y + 27} C ${lp.x + 6} ${lp.y + 80}, 290 ${VY - 20}, 350 ${VY}`, { stroke: T.red, roughness: 0.8 });
  b.draw(out, tB - 0.35, 0.3);
  const v1 = b.path(`M 80 ${VY - 56} C 320 ${VY - 70}, 720 ${VY - 42}, 1000 ${VY - 56}`, { stroke: T.ink, roughness: 0.8 });
  const v2 = b.path(`M 80 ${VY + 56} C 320 ${VY + 42}, 720 ${VY + 70}, 1000 ${VY + 56}`, { stroke: T.ink, roughness: 0.8 });
  b.draw(v1, tB - 0.05, 0.4); b.draw(v2, tB + 0.38, 0.4);
  const k1 = b.text(430, 512, 'bacterial products', { size: 48 });
  b.write(k1, tB + 0.85, 0.55);
  const k2 = b.text(430, 596, 'IL-1', { size: 54 });
  const k3 = b.text(610, 596, 'IL-6', { size: 54 });
  b.write(k2, c('interleukin-one') + 0.25, 0.3);
  b.write(k3, c('interleukin-six') + 0.25, 0.3);
  const bs = b.text(CX, VY + 108, 'bloodstream', { size: 46, anchor: 'middle' });
  b.write(bs, c('bloodstream') - 0.1, 0.5);
  // flowing particles (procedural, deterministic)
  const fp = el('path', { d: `M ${lp.x + 8} ${lp.y + 20} C ${lp.x + 6} ${lp.y + 80}, 290 ${VY - 20}, 350 ${VY} L 1000 ${VY}`, fill: 'none', stroke: 'none' }, b.g);
  const FL = fp.getTotalLength(), N = 12, t0 = S.start + tB + 0.6, t1 = S.start + S.dur;
  const dots = Array.from({ length: N }, (_, i) => el('circle', { r: i % 3 === 0 ? 11 : 8, fill: T.red, opacity: 0 }, b.g));
  b.tickers.push((t) => {
    if (t < t0 - 0.1 || t > t1) { dots.forEach((d) => d.setAttribute('opacity', 0)); return; }
    dots.forEach((d, i) => {
      const born = t0 + i * 0.42;
      if (t < born) { d.setAttribute('opacity', 0); return; }
      const u = (((t - born) * 0.1) % 1);
      const p = fp.getPointAtLength(u * FL);
      const inV = Math.max(0, Math.min(1, (p.x - 350) / 90));
      const jy = Math.sin(i * 2.4) * 32 * inV + Math.sin((t - born) * 1.7 + i) * 5 * inV;
      d.setAttribute('cx', p.x.toFixed(1)); d.setAttribute('cy', (p.y + jy).toFixed(1));
      const fade = Math.min(1, (t - born) / 0.3) * Math.min(1, (1 - u) / 0.05) * Math.min(1, u / 0.02 + 0.2);
      d.setAttribute('opacity', (0.85 * fade).toFixed(2));
    });
  });
  // liver -> CRP
  const tLv = c('liver');
  const toL = b.arrow(930, VY + 72, 868, VY + 132, { stroke: T.ink, roughness: 0.7 });
  b.draw(toL, tLv - 0.35, 0.3);
  const lv = liver(b, 640, 978, 0.85);
  b.draw(lv.body, tLv, 0.9); b.draw(lv.lobe, tLv + 0.9, 0.15, { hand: false });
  const ll = b.text(770, 1182, 'liver', { size: 44, anchor: 'middle' });
  b.write(ll, tLv + 1.05, 0.3);
  const tC = c('c-reactive');
  const toC = b.arrow(622, 1066, 452, 1076, { stroke: T.ink, roughness: 0.6 });
  b.draw(toC, tC - 0.2, 0.3);
  const cr1 = b.text(L, 1022, 'C-reactive protein', { size: 42, fill: T.ink2 });
  b.write(cr1, tC + 0.15, 0.6);
  const crp = b.text(L, 1152, 'CRP', { kind: 'head', size: 150 });
  b.write(crp, c('crp'), 0.55);
  const upR = miniArrow(b, 356, 1148, 104, { up: true, stroke: T.red, strokeWidth: T.stroke + 3, head: 28 });
  b.draw(upR, c('crp') + 0.65, 0.35);
  const lg = b.text(L, 1262, 'low-grade, body-wide inflammation', { size: 48 });
  b.write(lg, c('low-grade'), 1.3);
  b.underline(lg, c('low-grade') + 1.4, { stroke: T.red });
  const tH = c('tracks');
  const ht = heart(b, L, 1298, 0.62);
  b.draw(ht.h, tH - 0.6, 0.6);
  const hx = b.text(152, 1350, 'tracks with cardiovascular risk', { size: 48 });
  b.write(hx, tH + 0.05, 1.1);
}

// ---------------------------------------------------------------- S3 CRP (arrow plot, labels in the unshaded middle band)
function s3(b, S) {
  const T = b.T, c = cuer(S);
  const X0 = 80, X1 = 880, PX = (X1 - X0) / 4;
  const x = (v) => X0 + v * PX;
  const TOP = 548, AXY = 1268, MID = x(2);
  const pos = [{ l: 604, y: 694 }, { l: 768, y: 858 }, { l: 932, y: 1022 }], pool = { l: 1112, y: 1200 };
  const cues = {
    rows: [
      { t: c('in healthy') - 0.05, tb: c('from') - 0.1, ta: c('to') + 0.25 },
      { t: c('in patients with'), tb: c('3.4') - 0.05, ta: c('down') },
      { t: c('in patients who'), tb: c('1.95') - 0.05, ta: c('down', 2) },
    ],
    pooled: { t: c('and a 2025'), tb: c('2.3') - 0.05, ta: c('down', 3) },
    shift: c("that's a shift"),
  };
  const t1 = b.text(L, 318, 'After treatment,', { kind: 'head', size: 84 });
  const t2 = b.text(L, 402, 'C-reactive protein falls', { kind: 'head', size: 84 });
  b.write(t1, 0.12, 0.5); b.write(t2, 0.66, 0.7);
  const sub = b.text(L + 2, 452, 'hs-CRP in blood, before and after treatment', { size: 38, fill: T.ink2 });
  b.write(sub, 1.4, 0.7);
  const t = 1.05;
  note(b, L + 2, 488, 'Means (Bhardwaj: median). Bands: AHA/CDC hs-CRP risk categories.', t + 1, { size: 22 });
  const hi = b.rect(x(3), TOP, x(4) - x(3), AXY - TOP, { stroke: 'none', fill: T.red, fillStyle: 'hachure', hachureGap: 20, fillWeight: 2, opacity: 0.3 });
  const lo = b.rect(x(0), TOP, x(1) - x(0), AXY - TOP, { stroke: 'none', fill: T.green, fillStyle: 'hachure', hachureGap: 20, fillWeight: 2, opacity: 0.26 });
  const axis = b.line(x(0), AXY, x(4) + 16, AXY, { stroke: T.ink, strokeWidth: 4, roughness: 0.6 });
  b.draw(axis, t, 0.5);
  for (let v = 0; v <= 4; v++) {
    const tk = b.line(x(v), AXY - 10, x(v), AXY + 12, { stroke: T.ink, strokeWidth: 4, roughness: 0.4 });
    const lab = b.text(x(v), AXY + 56, String(v), { size: 40, anchor: 'middle', fill: T.ink2 });
    b.draw(tk, t + 0.5 + v * 0.1, 0.08, { hand: v % 2 === 0 });
    b.write(lab, t + 0.55 + v * 0.1, 0.1, { hand: false, fade: true });
  }
  const unit = b.text(x(4) + 24, AXY + 54, 'mg/L', { size: 32, fill: T.ink2 });
  b.write(unit, t + 1.05, 0.2, { fade: true });
  [1, 3].forEach((v) => {
    const r = b.line(x(v), TOP - 6, x(v), AXY - 14, { crisp: true, stroke: T.ink2, strokeWidth: 2 });
    dash(r, '7 7');
    b.fade(r, t + 1.1, 0.4, { to: 0.75 });
  });
  b.draw(lo, t + 1.1, 0.45, { hand: false });
  b.draw(hi, t + 1.35, 0.45, { hand: false });
  const bLo = b.text((x(0) + x(1)) / 2, TOP - 18, 'low risk', { size: 32, anchor: 'middle', fill: T.ink2 });
  const bMid = b.text(MID, TOP - 18, 'average cardiovascular risk', { size: 32, anchor: 'middle', fill: T.ink2 });
  const bHi = b.text((x(3) + x(4)) / 2, TOP - 18, 'high risk', { size: 32, anchor: 'middle', fill: T.ink2 });
  b.write(bLo, t + 1.15, 0.28); b.write(bMid, t + 1.48, 0.45); b.write(bHi, t + 1.98, 0.28);

  const drawRow = (r, p, q, pooled) => {
    const lab = b.text(MID, p.l, r.label, { size: pooled ? 44 : 42, anchor: 'middle' });
    const nt = b.text(MID, p.l + 31, r.note.replace('12 months', '12 mo'), { kind: 'note', size: 19, fill: T.ink2, anchor: 'middle' });
    b.write(lab, q.t, 0.55);
    b.write(nt, q.t + 0.4, 0.4);
    const xb = x(r.before), xa = x(r.after), y = p.y;
    const dotB = b.circle(xb, y, 15, { stroke: T.ink, strokeWidth: 4.5, fill: T.bg, fillStyle: 'solid' });
    b.draw(dotB, q.tb, 0.22);
    const vB = b.text(xb + 26, y + 13, r.before.toFixed(2), { size: 36, fill: T.ink2, halo: 9 });
    b.write(vB, q.tb + 0.2, 0.22, { hand: false, fade: true });
    const arr = b.arrow(xb - 22, y, xa + 30, y, { stroke: T.blue, strokeWidth: pooled ? T.stroke + 3 : T.stroke + 1, roughness: 0.7, head: 24 });
    b.draw(arr, q.ta, 0.6);
    const dotA = b.circle(xa, y, pooled ? 21 : 17, { stroke: T.blue, strokeWidth: 4.5, fill: T.blue, fillStyle: 'solid' });
    b.draw(dotA, q.ta + 0.62, 0.2);
    const vA = b.text(xa - 28, y + 17, r.after.toFixed(2), { size: pooled ? 56 : 50, anchor: 'end', halo: 10 });
    b.write(vA, q.ta + 0.8, 0.3);
    return { xb, xa, y };
  };
  CRP_ROWS.forEach((r, i) => drawRow(r, pos[i], cues.rows[i], false));
  const sep = b.line(X0, pool.l - 52, X1, pool.l - 52, { crisp: true, stroke: T.grid, strokeWidth: 2 });
  b.fade(sep, cues.pooled.t - 0.3, 0.3);
  const p = drawRow(CRP_POOLED, pool, cues.pooled, true);
  // derived from the pooled estimate: 2.26 - 1.28 = 0.98 mg/L; plain patch keeps the hatching out of the words
  const patch = b.rect(p.xb + 96, p.y - 36, 292, 74, { crisp: true, stroke: 'none', fill: T.bg, r: 10 });
  b.fade(patch, cues.shift - 0.3, 0.3);
  const tx = b.text(p.xb + 108, p.y + 12, 'about 1 mg/L lower', { size: 38 });
  b.say(tx, cues.shift, { cps: 26 });
  b.underline(tx, cues.shift + 0.75, { stroke: T.blue });
}

// ---------------------------------------------------------------- S4 individual patients
function s4(b, S) {
  const T = b.T, c = cuer(S);
  const title = b.text(L, 318, "It isn't only the averages", { kind: 'head', size: 84 });
  b.write(title, 0.15, 0.95);
  const pos = [];
  for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) pos.push([124 + k * 104, 388 + r * 128]);
  pos.forEach(([x, y], i) => { const p = person(b, x, y, 1.05); b.draw(p, 1.25 + i * 0.105, 0.1); });
  const tTen = c('ten of');
  pos.slice(0, 10).forEach(([x, y], i) => {
    const p = person(b, x, y, 1.05, { stroke: T.blue, fill: T.blue, hachureGap: 6 });
    b.draw(p, tTen + i * 0.085, 0.2, { hand: false });
  });
  const big = b.text(626, 548, '10 of 15', { kind: 'head', size: 116 });
  b.write(big, tTen + 0.15, 0.6);
  const d1 = b.text(628, 614, 'patients dropped', { size: 44 });
  const d2 = b.text(628, 666, 'a full cardiovascular', { size: 44 });
  const d3 = b.text(628, 718, 'risk category', { size: 44 });
  b.write(d1, c('dropped') - 0.1, 0.45); b.write(d2, c('dropped') + 0.4, 0.55); b.write(d3, c('dropped') + 1.0, 0.4);
  note(b, 98, 792, 'Poornima 2021, Int Endod J · hs-CRP risk band at 6 months', tTen + 1.2);
  const dv = b.line(L, 838, 1010, 838, { crisp: true, stroke: T.grid, strokeWidth: 2 });
  b.fade(dv, c('in the heart') - 0.4, 0.4);
  const h = b.text(L, 918, 'Patients in the high-risk band', { size: 54 });
  b.write(h, c('in the heart'), 0.9);
  note(b, L + 2, 956, 'hs-CRP above 3 mg/L · patients with coronary artery disease', c('in the heart') + 0.9);
  const X = L, WD = 880, HT = 58;
  const tS = c('share');
  const m1l = b.text(X, 1034, 'before', { size: 44 });
  const tr1 = b.rect(X, 1054, WD, HT, { stroke: T.ink, strokeWidth: 4, roughness: 0.8 });
  b.write(m1l, tS, 0.3); b.draw(tr1, tS + 0.35, 0.55);
  const m2l = b.text(X, 1194, '12 months after', { size: 44 });
  const tr2 = b.rect(X, 1220, WD, HT, { stroke: T.ink, strokeWidth: 4, roughness: 0.8 });
  b.write(m2l, tS + 1.0, 0.5); b.draw(tr2, tS + 1.55, 0.55);
  const t26 = c('twenty-six');
  const f1 = b.rect(X + 4, 1058, WD * 0.26 - 4, HT - 8, { stroke: 'none', fill: T.red, fillStyle: 'hachure', hachureGap: 8, fillWeight: 3.2 });
  b.draw(f1, t26, 0.55);
  const v1 = b.text(X + WD * 0.26 + 26, 1104, '26%', { kind: 'head', size: 76 });
  b.write(v1, t26 + 0.5, 0.35);
  const t0 = c('zero');
  const v2 = b.text(X + 26, 1270, '0%', { kind: 'head', size: 76, halo: 8 });
  b.write(v2, t0, 0.3);
  const ring = b.ellipse(X + 70, 1249, 80, 42, { stroke: T.blue, strokeWidth: T.stroke + 1, roughness: 1.2 });
  b.draw(ring, t0 + 0.38, 0.4);
  note(b, L + 2, 1326, 'Bhardwaj 2025, Cureus · 9 of 35 before, 0 of 28 after', t26 + 0.8);
}

// ---------------------------------------------------------------- S5 vessels
function s5(b, S) {
  const T = b.T, c = cuer(S);
  const title = b.text(L, 318, 'Blood vessels respond too', { kind: 'head', size: 84 });
  b.write(title, 0.15, 0.95);
  const h = b.text(L, 392, 'Markers of early endothelial dysfunction', { size: 46 });
  b.write(h, c('markers of'), 1.2);
  const cols = [['ET-1', c('endothelin-one')], ['ICAM-1', c('i-cam-one')], ['E-selectin', c('e-selectin')], ['IL-1', c('e-selectin') + 0.62], ['sCD14', c('e-selectin') + 0.98]];
  const YB = 524, YA = 744;
  const xs = cols.map((_, i) => 262 + i * 176);
  const lb = b.text(L, YB + 13, 'before', { size: 38, fill: T.ink2 });
  b.write(lb, cols[0][1] - 0.4, 0.3);
  cols.forEach(([name, at], i) => {
    const n = b.text(xs[i], 458, name, { size: 36, anchor: 'middle' });
    b.write(n, at, 0.28);
    const d = b.circle(xs[i], YB, 15, { stroke: T.ink, strokeWidth: 4.5, fill: T.bg, fillStyle: 'solid' });
    b.draw(d, at + 0.3, 0.15);
  });
  const tF = c('fell back');
  const ctl = b.line(184, YA, 1010, YA, { crisp: true, stroke: T.ink2, strokeWidth: 2.5 });
  dash(ctl, '9 8');
  b.fade(ctl, tF - 0.45, 0.4);
  cols.forEach((_, i) => {
    const a = b.arrow(xs[i], YB + 24, xs[i], YA - 30, { stroke: T.blue, strokeWidth: T.stroke + 1, head: 22, roughness: 0.6 });
    b.draw(a, tF + i * 0.3, 0.24);
    const d = b.circle(xs[i], YA, 17, { stroke: T.blue, strokeWidth: 4.5, fill: T.blue, fillStyle: 'solid' });
    b.draw(d, tF + i * 0.3 + 0.2, 0.1, { hand: false });
  });
  const la = b.text(L, YA + 13, 'after', { size: 38, fill: T.ink2 });
  b.write(la, tF + 1.55, 0.25);
  const lc = b.text(614, YA + 58, 'level in healthy controls', { size: 40, anchor: 'middle' });
  b.write(lc, c('healthy controls') - 0.1, 0.7);
  note(b, L + 2, 848, 'Direction only: values are not plotted.', tF + 1.2);
  note(b, L + 2, 878, 'Bergandi 2019, J Endod · n = 21 · 12 months after treatment', tF + 1.4);
  const t32 = c('and in thirty-two');
  const dv = b.line(L, 916, 1010, 916, { crisp: true, stroke: T.grid, strokeWidth: 2 });
  b.fade(dv, t32 - 0.4, 0.4);
  const h2 = b.text(L, 990, 'Flow-mediated dilation', { size: 52 });
  b.write(h2, c('flow-mediated') - 0.3, 0.75);
  const sub = b.text(L + 2, 1038, 'how well an artery relaxes', { size: 40, fill: T.ink2 });
  b.write(sub, c('a measure'), 0.75);
  const X0 = 200, Y0 = 1338, PY = 24;
  const yv = (p) => Y0 - p * PY;
  const ax = b.path(`M ${X0} ${yv(10) - 12} L ${X0} ${Y0} L 940 ${Y0}`, { stroke: T.ink, strokeWidth: 4, roughness: 0.5 });
  b.draw(ax, t32 + 0.1, 0.6);
  [0, 5, 10].forEach((p, i) => {
    const tl = b.text(X0 - 18, yv(p) + 12, p + '%', { size: 34, anchor: 'end', fill: T.ink2 });
    b.write(tl, t32 + 0.7 + i * 0.08, 0.1, { fade: true });
    if (p) { const g = b.line(X0 + 4, yv(p), 940, yv(p), { crisp: true, stroke: T.grid, strokeWidth: 2 }); b.fade(g, t32 + 0.7, 0.3); }
  });
  const xb = 390, xa = 800;
  const xl1 = b.text(xb, Y0 + 46, 'before', { size: 38, anchor: 'middle', fill: T.ink2 });
  const xl2 = b.text(xa, Y0 + 46, '12 months', { size: 38, anchor: 'middle', fill: T.ink2 });
  b.write(xl1, t32 + 1.0, 0.25); b.write(xl2, t32 + 1.35, 0.35);
  const t48 = c('4.8');
  note(b, L + 2, 1072, 'Chauhan 2023, Clin Oral Investig · 32 healthy young men', t48 + 0.6);
  const db = b.circle(xb, yv(4.84), 15, { stroke: T.ink, strokeWidth: 4.5, fill: T.bg, fillStyle: 'solid' });
  b.draw(db, t48 - 0.1, 0.2);
  const vb = b.text(xb, yv(4.84) - 30, '4.84%', { size: 44, anchor: 'middle', fill: T.ink2, halo: 9 });
  b.write(vb, t48 + 0.15, 0.3);
  const t77 = c('to', 2);
  const sl = b.line(xb + 20, yv(4.84) - 5, xa - 24, yv(7.68) + 6, { stroke: T.blue, strokeWidth: T.stroke + 2, roughness: 0.6 });
  b.draw(sl, t77 - 0.25, 0.55);
  const da = b.circle(xa, yv(7.68), 19, { stroke: T.blue, strokeWidth: 4.5, fill: T.blue, fillStyle: 'solid' });
  b.draw(da, t77 + 0.3, 0.15);
  const va = b.text(xa, yv(7.68) - 36, '7.68%', { kind: 'head', size: 76, anchor: 'middle', halo: 10 });
  b.write(va, c('7.7'), 0.4);
}

// ---------------------------------------------------------------- S6 metabolism (full cut only)
function s6(b, S) {
  const T = b.T, c = cuer(S);
  const title = b.text(L, 318, 'Metabolism shifts over two years', { kind: 'head', size: 80 });
  b.write(title, 0.15, 1.1);
  const who = b.text(L + 2, 374, '65 patients after retreatment or apical surgery', { size: 40, fill: T.ink2 });
  b.write(who, c('researchers') + 0.6, 1.5);
  const dots = [];
  for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++) dots.push([130 + k * 82, 446 + r * 76]);
  const tD = c('followed') + 1.7;
  dots.forEach(([x, y], i) => { const d = b.circle(x, y, 26, { stroke: T.ink, strokeWidth: 4, roughness: 0.7 }); b.draw(d, tD + i * 0.058, 0.055, { hand: i % 2 === 0 }); });
  const t24 = c('twenty-four of');
  dots.slice(0, 24).forEach(([x, y], i) => {
    const d = b.circle(x, y, 26, { stroke: T.blue, strokeWidth: 4, roughness: 0.7, fill: T.blue, fillStyle: 'solid' });
    b.draw(d, t24 + i * 0.045, 0.12, { hand: false });
  });
  const big = b.text(L, 826, '24 of 44', { kind: 'head', size: 120 });
  b.write(big, t24 + 0.2, 0.6);
  const d1 = b.text(440, 776, 'blood metabolites', { size: 50 });
  const d2 = b.text(440, 832, 'changed', { size: 50 });
  b.write(d1, c('metabolites') - 0.3, 0.6); b.write(d2, c('metabolites') + 0.35, 0.3);
  note(b, L + 2, 872, 'Zhang 2025, J Transl Med · serum NMR at 5 time points', t24 + 1.4);
  // timeline, true time scale
  const AX = 90, PXM = 840 / 24, YT = 1206;
  const xm = (m) => AX + m * PXM;
  const tT = c('changed') + 0.5;
  const tl = b.line(AX, YT, xm(24) + 24, YT, { stroke: T.ink, strokeWidth: 4, roughness: 0.5 });
  b.draw(tl, tT, 0.6);
  [[0, 'start'], [3, '3 mo'], [6, '6 mo'], [12, '1 year'], [24, '2 years']].forEach(([m, lab], i) => {
    const tk = b.line(xm(m), YT - 12, xm(m), YT + 12, { stroke: T.ink, strokeWidth: 4, roughness: 0.3 });
    b.draw(tk, tT + 0.6 + i * 0.1, 0.07, { hand: false });
    const tx = b.text(m === 24 ? xm(m) + 18 : xm(m), YT + 52, lab, { size: 36, anchor: m === 24 ? 'end' : 'middle', fill: T.ink2 });
    b.write(tx, tT + 0.65 + i * 0.1, 0.1, { fade: true });
  });
  const ev = (x, y, str, at, o = {}) => {
    const a = miniArrow(b, x, y - 36, 40, { stroke: T.blue });
    b.draw(a, at, 0.22);
    const t = b.text(x + 24, y, str, { size: o.size ?? 44 });
    b.say(t, at + 0.24, { cps: 30 });
    return t;
  };
  const tBC = c('branched-chain');
  const ld = b.line(xm(3), YT - 20, xm(3), 1030, { crisp: true, stroke: T.ink2, strokeWidth: 2 });
  b.fade(ld, tBC - 0.2, 0.3);
  ev(xm(3) + 24, 1066, 'branched-chain amino acids', tBC);
  const e2 = ev(xm(3) + 24, 1130, 'cholesterol, fatty acids', c('cholesterol'));
  const st = b.text(xm(3) + 48 + e2.getBBox().width + 16, 1130, '(short term)', { size: 34, fill: T.ink2 });
  b.write(st, c('short') - 0.1, 0.4);
  const tG = c('and by two years');
  const ld2 = b.line(xm(24), YT - 20, xm(24), 948, { crisp: true, stroke: T.ink2, strokeWidth: 2 });
  b.fade(ld2, tG - 0.1, 0.3);
  const gt = b.text(xm(24) - 22, 986, 'blood glucose, pyruvate', { size: 48, anchor: 'end' });
  const ga = miniArrow(b, xm(24) - 22 - gt.getBBox().width - 26, 946, 42, { stroke: T.blue });
  b.draw(ga, c('glucose') - 0.5, 0.22);
  b.say(gt, c('glucose') - 0.25, { cps: 28 });
  // related cohort, on its own line under the axis
  const tR = c(S.words.some((w) => /^among$/i.test(w.text)) ? 'among the' : 'in a related');
  const rc = b.text(L + 2, 1334, 'same patients:', { size: 38, fill: T.ink2 });
  b.write(rc, tR, 0.5);
  ev(330, 1334, 'HbA1c', c('hemoglobin'), { size: 48 });
  ev(540, 1334, 'LDL cholesterol', c('ldl'), { size: 48 });
  note(b, L + 2, 1372, 'Al-Abdulla 2023, Int Endod J · 37 of the 65 at 2 years (HDL fell as well)', c('ldl') + 0.6);
}

// ---------------------------------------------------------------- S7 caveats
function s7(b, S) {
  const T = b.T, c = cuer(S);
  const title = b.text(L, 322, 'The honest part', { kind: 'head', size: 92 });
  b.write(title, c('the honest') - 0.3, 0.7);
  const RX1 = 96, RX2 = 196, ys = [808, 694, 580, 466];
  const tLd = c('these') - 0.25;
  const r1 = b.line(RX1, 870, RX1, 404, { stroke: T.ink, strokeWidth: 6, roughness: 0.6 });
  const r2 = b.line(RX2, 870, RX2, 404, { stroke: T.ink, strokeWidth: 6, roughness: 0.6 });
  b.draw(r1, tLd, 0.3); b.draw(r2, tLd + 0.32, 0.3);
  ys.forEach((y, i) => { const g = b.line(RX1, y, RX2, y, { stroke: T.ink, strokeWidth: 6, roughness: 0.4 }); b.draw(g, tLd + 0.64 + i * 0.09, 0.08); });
  const up = b.text(146, 384, 'stronger evidence', { size: 30, anchor: 'middle', fill: T.ink2 });
  b.write(up, tLd + 1.0, 0.01, { fade: true });
  const upA = b.arrow(56, 862, 56, 412, { stroke: T.ink2, strokeWidth: 3.5, head: 18, roughness: 0.5 });
  b.draw(upA, tLd + 1.0, 0.5, { hand: false });
  const LX = 262;
  const Lb = (i, str, at) => { const t = b.text(LX, ys[i] + 14, str, { size: 42 }); b.say(t, at, { cps: 32 }); return t; };
  const tL1 = tLd + 1.1;
  Lb(0, 'Lesions linked to higher markers', tL1);
  b.draw(check(b, 214, ys[0] + 2, 1.0), tL1 + 1.2, 0.25);
  const tL2 = c('before-and-after') - 0.2;
  const l2 = Lb(1, 'Markers fall after treatment', tL2);
  b.draw(check(b, 214, ys[1] + 2, 1.0), tL2 + 0.95, 0.25);
  const l2s = b.text(LX + 2, ys[1] + 54, 'small before-and-after studies, mostly no control group', { size: 31, fill: T.ink2 });
  b.say(l2s, c('most without') - 0.6, { cps: 34 });
  const tHere = c('group') + 0.25;
  const x2 = LX + l2.getBBox().width;
  const ha = b.arrow(x2 + 92, ys[1] - 2, x2 + 22, ys[1] - 2, { stroke: T.blue, strokeWidth: T.stroke + 2, head: 22 });
  b.draw(ha, tHere, 0.3);
  const ht = b.text(x2 + 106, ys[1] + 14, 'we are here', { size: 42 });
  b.write(ht, tHere + 0.32, 0.4);
  // disagreement
  const tN = c('not every');
  const c1 = b.text(L, 958, 'Not every study agrees', { size: 46 });
  b.write(c1, tN, 0.75);
  b.underline(c1, tN + 0.8, { stroke: T.red });
  const c1b = b.text(L + 2, 1012, 'lesion healed, CRP unchanged', { size: 38, fill: T.ink2 });
  b.say(c1b, c('the lesion healed') - 0.1, { cps: 28 });
  note(b, L + 2, 1046, 'González-Quintanilla 2026, Clin Oral Investig', c('crp') + 0.6, { size: 21 });
  note(b, L + 2, 1074, 'Garrido 2024: clear fall only from 1 mg/L up', c('crp') + 0.9, { size: 21 });
  // mini schematic: rise then fall
  const tR = c('inflammatory markers');
  const mx = 548, my = 1006;
  const base = b.line(mx, my, mx + 282, my, { crisp: true, stroke: T.ink2, strokeWidth: 2.5 });
  dash(base);
  b.fade(base, tR - 0.3, 0.3);
  const curve = b.path(`M ${mx} ${my} C ${mx + 42} ${my - 5}, ${mx + 53} ${my - 78}, ${mx + 92} ${my - 78} C ${mx + 143} ${my - 78}, ${mx + 161} ${my + 56}, ${mx + 282} ${my + 60}`, { stroke: T.blue, strokeWidth: T.stroke + 1.5, roughness: 0.5 });
  b.draw(curve, c('rise') - 0.35, 1.6);
  const m1 = b.text(mx + 152, my - 46, 'can rise first,', { size: 36 });
  const m2 = b.text(mx + 296, my + 72, 'then fall', { size: 36 });
  b.write(m1, c('rise') + 0.5, 0.45); b.write(m2, c('before they') + 0.2, 0.35);
  const mt = b.text(mx, my + 32, 'retreatment', { size: 26, fill: T.ink2 });
  b.write(mt, tR + 0.2, 0.01, { fade: true });
  note(b, mx, my + 104, 'Schematic. Bakhsh 2022, Int Endod J', c('rise') + 1.2, { size: 21 });
  // upper rungs
  const tT = c('and no trial');
  const l3 = Lb(2, 'Controlled trials', tT + 0.1);
  const x3 = LX + l3.getBBox().width;
  const n3 = b.text(x3 + 30, ys[2] + 14, 'none yet', { size: 42 });
  b.write(n3, c('shown') - 0.1, 0.3);
  b.underline(n3, c('shown') + 0.28, { stroke: T.red, dur: 0.25 });
  const l4 = Lb(3, 'Fewer heart attacks and strokes', c('prevents') - 0.1);
  const x4 = LX + l4.getBBox().width;
  const q = b.text(x4 + 26, ys[3] + 22, '?', { kind: 'head', size: 90, fill: T.red });
  b.write(q, c('stroke') + 0.1, 0.25);
  // certainty stamp: frame first, so the hand is clear of the words when they land
  const tS = c('a 2026');
  const box = b.rect(L, 1158, 880, 172, { stroke: T.red, strokeWidth: T.stroke + 1, roughness: 1.3, multi: true });
  b.draw(box, tS + 0.2, 0.9);
  const s1t = b.text(L + 36, 1220, 'certainty of the evidence:', { size: 44 });
  b.say(s1t, c('rated') - 0.2, { cps: 30 });
  const s2t = b.text(L + 36, 1308, 'VERY LOW', { kind: 'head', size: 96 });
  b.write(s2t, c('very') - 0.1, 0.55);
  note(b, L + 2, 1366, 'Silva Araújo 2026, Clin Oral Investig · GRADE', tS + 0.6, { size: 22 });
}

// ---------------------------------------------------------------- S8 close
function s8(b, S, opts) {
  const T = b.T, c = cuer(S);
  const a = b.text(L, 356, 'Not proof.', { kind: 'head', size: 120 });
  b.write(a, c('not proof') - 0.1, 0.6);
  const s = b.text(L, 476, 'But a consistent signal.', { kind: 'head', size: 100 });
  b.write(s, c('but a') - 0.05, 0.95);
  b.underline(s, c('but a') + 1.0, { stroke: T.blue, dur: 0.45 });
  const tT = c('treating');
  const th = tooth(b, 396, 548, 0.8, { treated: true });
  b.draw(th.outline, tT - 0.1, 1.05);
  b.draw(th.gum, tT + 0.95, 0.15, { hand: false });
  b.draw(th.enamel, tT + 0.95, 0.3, { hand: false });
  b.draw(th.pulp, tT + 1.0, 0.95);
  const p1 = b.text(L, 1058, 'Treating apical periodontitis', { size: 52 });
  const p2 = b.text(L, 1122, 'may do more than save a tooth.', { size: 52 });
  b.write(p1, c('may do') - 0.35, 0.95); b.write(p2, c('more than') + 0.25, 0.7);
  const p3 = b.text(L, 1208, 'It may remove a hidden source', { size: 52 });
  const p4 = b.text(L, 1272, 'of chronic inflammation.', { size: 52 });
  b.write(p3, c('it may') + 0.15, 0.9); b.write(p4, c('of chronic') - 0.1, 0.75);
  const fin = b.text(L, 1364, 'A question worth studying properly.', { kind: 'head', size: 68 });
  b.write(fin, c('and that') + 0.2, 1.1);
  b.underline(fin, c('and that') + 1.4, { stroke: T.blue, dur: 0.5 });
  if (opts.cut === 'reel') {
    // no sources card in the short cut: point to the post caption once the narration has ended
    note(b, CX, 1460, 'References in the caption  ·  Not medical advice  ·  Narration: synthetic voice', S.lead + S.audioDur + 0.25, { size: 24, anchor: 'middle' });
  }
}

// ---------------------------------------------------------------- sources (full cut only)
function sources(b) {
  const T = b.T;
  const t = b.text(L, 320, 'Sources', { kind: 'head', size: 84 });
  b.write(t, 0.15, 0.45);
  const refs = [
    'Tibúrcio-Machado 2021 · Int Endod J 54:712–735',
    'Georgiou 2019 · J Endod 45:1279–1295',
    'Poornima 2021 · Int Endod J 54:501–508',
    'Kumar 2022 · J Endod 48:1020–1028',
    'Bhardwaj 2025 · Cureus 17:e87723',
    'Jakovljevic 2025 · Int Endod J 58:171–192',
    'Bergandi 2019 · J Endod 45:500–506',
    'Chauhan 2023 · Clin Oral Investig 27:5617–5625',
    'Zhang 2025 · J Transl Med 23:1195',
    'Al-Abdulla 2023 · Int Endod J 56:1499–1516',
    'Bakhsh 2022 · Int Endod J 55:923–937',
    'Garrido 2024 · Int Endod J 57:406–415',
    'González-Quintanilla 2026 · Clin Oral Investig 31(1)',
    'Silva Araújo 2026 · Clin Oral Investig 30(5)',
  ];
  refs.forEach((r, i) => {
    const tx = b.text(L + 4, 400 + i * 54, r, { kind: 'note', size: 30, fill: T.ink });
    b.fade(tx, 0.4 + i * 0.07, 0.35);
  });
  ['Educational summary of published research, not medical advice.',
    'Most studies are small before-and-after cohorts.',
    'Narration: synthetic voice.'].forEach((line, i) => {
    const d = b.text(L + 4, 1214 + i * 40, line, { kind: 'note', size: 26, fill: T.ink2 });
    b.fade(d, 1.6 + i * 0.1, 0.5);
  });
}

// ---------------------------------------------------------------- burned-in captions
function captionLayer(b, tm) {
  const cues = captionCues(tm.scenes.filter((s) => s.audio), 30);
  const Y = 1466;
  const g = el('g', { id: 'captions', visibility: 'hidden' }, b.topLayer);
  const bg = el('rect', { rx: 20, ry: 20, y: Y - 50, height: 74, fill: '#17171b', 'fill-opacity': 0.92 }, g);
  const tx = el('text', { x: CX, y: Y, 'text-anchor': 'middle', 'font-family': 'Inter, system-ui, sans-serif', 'font-weight': 600, 'font-size': 44, fill: '#ffffff' }, g);
  const widths = cues.map((cue) => { tx.textContent = cue.text; return tx.getComputedTextLength(); });
  tx.textContent = '';
  let shown = -2;
  b.tickers.push((t) => {
    let i = -1;
    for (let k = 0; k < cues.length; k++) {
      const nx = cues[k + 1];
      const hold = nx && nx.start - cues[k].end < 0.35 ? nx.start : cues[k].end;   // bridge short gaps so the pill does not flicker
      if (t >= cues[k].start - 0.02 && t < hold) { i = k; break; }
    }
    if (i === shown) return;
    shown = i;
    if (i < 0) { g.setAttribute('visibility', 'hidden'); return; }
    g.setAttribute('visibility', 'visible');
    tx.textContent = cues[i].text;
    const w = widths[i] + 60;
    bg.setAttribute('x', CX - w / 2); bg.setAttribute('width', w);
  });
}

export async function buildFull(b, opts = {}) {
  const tm = await (await fetch(opts.timings || 'timings.json')).json();
  const fns = { s1, s2, s3, s4, s5, s6, s7, s8, sources };
  tm.scenes.forEach((S, i) => {
    b.scene(S.id, S.start, S.dur, (bb) => fns[S.id](bb, S, opts), { last: i === tm.scenes.length - 1 });
  });
  b.duration = tm.total;
  if (opts.captions !== false) captionLayer(b, tm);
  if (window.MISSING.length) console.error('MISSING CUES: ' + window.MISSING.join(' | '));
}

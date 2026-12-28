// Scene: hs-CRP before -> after root canal treatment (arrow / dumbbell plot on a risk-band axis).
// All figures are taken from the abstracts cited in SOURCES.md.

export const CRP_ROWS = [
  { label: 'Healthy young adults', note: 'Poornima 2021 · n = 15 · 6 months', before: 2.88, after: 1.34 },
  { label: 'Asymptomatic lesions', note: 'Kumar 2022 · 22 of 25 followed · 6 months', before: 3.37, after: 1.79 },
  { label: 'Coronary artery disease', note: 'Bhardwaj 2025 · 28 of 35 followed · 12 months', before: 1.95, after: 0.55 },
];
export const CRP_POOLED = { label: 'Pooled meta-analysis', note: 'Jakovljevic 2025 · 6 months', before: 2.26, after: 1.28 };

const DEFAULT = {
  title: 0.3, frame: 2.6,
  rows: [{ t: 5.0, tb: 5.6, ta: 5.95 }, { t: 7.3, tb: 7.9, ta: 8.25 }, { t: 9.6, tb: 10.2, ta: 10.55 }],
  pooled: { t: 12.0, tb: 12.6, ta: 12.95 },
  shift: null,
};

// cues (scene-relative seconds) let the narration drive each row: t = label, tb = "before" value, ta = "after" value
export function sceneCRP(b, cues = {}) {
  const T = b.T;
  const X0 = 690, X1 = 1750, PX = (X1 - X0) / 4;
  const x = (v) => X0 + v * PX;
  const TOP = 300, AXY = 872;
  const rowsY = [410, 530, 650], poolY = 790;
  const c = Object.assign({}, DEFAULT, cues);

  // title states the takeaway
  const title = b.text(100, 128, 'After treatment, C-reactive protein falls', { kind: 'head', size: 84 });
  const sub = b.text(102, 192, 'hs-CRP in blood, before and after treating apical periodontitis', { size: 40, fill: T.ink2 });
  b.write(title, c.title, 1.15);
  b.write(sub, c.title + 1.2, 0.8);

  // risk bands: recessive washes, always labelled, never colour alone
  const t = c.frame;
  const hi = b.rect(x(3), TOP, x(4) - x(3), AXY - TOP, { stroke: 'none', fill: T.red, fillStyle: T.rough ? 'hachure' : 'solid', hachureGap: 20, fillWeight: 2, opacity: T.rough ? 0.3 : 1, fillOpacity: T.wash, glow: false });
  const lo = b.rect(x(0), TOP, x(1) - x(0), AXY - TOP, { stroke: 'none', fill: T.green, fillStyle: T.rough ? 'hachure' : 'solid', hachureGap: 20, fillWeight: 2, opacity: T.rough ? 0.26 : 1, fillOpacity: T.wash * 0.8, glow: false });
  const axis = b.line(x(0), AXY, x(4) + 34, AXY, { stroke: T.ink, strokeWidth: T.rough ? 4 : 2.5, roughness: 0.6, glow: false });
  b.draw(axis, t, 0.5);
  for (let v = 0; v <= 4; v++) {
    const tk = b.line(x(v), AXY - 10, x(v), AXY + 12, { stroke: T.ink, strokeWidth: T.rough ? 4 : 2.5, roughness: 0.4, glow: false });
    const lab = b.text(x(v), AXY + 58, String(v), { size: 40, anchor: 'middle', fill: T.ink2 });
    b.draw(tk, t + 0.5 + v * 0.1, 0.08, { hand: v % 2 === 0 });
    b.write(lab, t + 0.55 + v * 0.1, 0.1, { hand: false, fade: true });
  }
  const unit = b.text(x(4) + 52, AXY + 14, 'mg/L', { size: 34, fill: T.ink2 });
  b.write(unit, t + 1.05, 0.2, { fade: true });
  [1, 3].forEach((v) => {
    const r = b.line(x(v), TOP - 6, x(v), AXY - 14, { crisp: true, stroke: T.ink2, strokeWidth: 2, glow: false });
    r.querySelector('path').setAttribute('stroke-dasharray', '7 7');
    b.fade(r, t + 1.1, 0.4, { to: 0.75 });
  });
  b.draw(lo, t + 1.1, 0.45, { hand: false });
  b.draw(hi, t + 1.35, 0.45, { hand: false });
  const bandY = TOP - 22;
  const bLo = b.text((x(0) + x(1)) / 2, bandY, 'low risk', { size: 36, anchor: 'middle', fill: T.ink2 });
  const bMid = b.text((x(1) + x(3)) / 2, bandY, 'average cardiovascular risk', { size: 36, anchor: 'middle', fill: T.ink2 });
  const bHi = b.text((x(3) + x(4)) / 2, bandY, 'high risk', { size: 36, anchor: 'middle', fill: T.ink2 });
  b.write(bLo, t + 1.15, 0.28); b.write(bMid, t + 1.48, 0.45); b.write(bHi, t + 1.98, 0.28);

  const drawRow = (r, y, q, pooled) => {
    const lab = b.text(100, y - 2, r.label, { size: pooled ? 50 : 48, kind: pooled && !T.rough ? 'head' : 'body', weight: pooled && !T.rough ? 700 : undefined });
    const note = b.text(102, y + 36, r.note, { kind: 'note', size: 23, fill: T.ink2 });
    b.write(lab, q.t, 0.55);
    b.write(note, q.t + 0.4, 0.4);
    const xb = x(r.before), xa = x(r.after);
    const dotB = b.circle(xb, y, 15, { stroke: T.ink, strokeWidth: T.rough ? 4.5 : 3, fill: T.bg, fillStyle: 'solid', fillOpacity: 1, glow: false });
    b.draw(dotB, q.tb, 0.22);
    const vB = b.text(xb + 28, y + 14, r.before.toFixed(2), { size: 38, fill: T.ink2, halo: 9 });
    b.write(vB, q.tb + 0.2, 0.22, { hand: false, fade: true });
    const col = T.blue;
    const arr = b.arrow(xb - 22, y, xa + 30, y, { stroke: col, strokeWidth: pooled ? T.stroke + 3 : T.stroke + 1, roughness: 0.7, head: 24 });
    b.draw(arr, q.ta, 0.6);
    const dotA = b.circle(xa, y, pooled ? 21 : 17, { stroke: col, strokeWidth: T.rough ? 4.5 : 3, fill: col, fillStyle: 'solid', fillOpacity: 1 });
    b.draw(dotA, q.ta + 0.62, 0.2);
    const vA = b.text(xa - 30, y + (pooled ? 18 : 16), r.after.toFixed(2), { size: pooled ? 58 : 50, anchor: 'end', kind: T.rough ? 'body' : 'head', weight: T.rough ? undefined : 700, halo: 10 });
    b.write(vA, q.ta + 0.8, 0.3);
    return { xb, xa, y };
  };
  CRP_ROWS.forEach((r, i) => drawRow(r, rowsY[i], c.rows[i], false));
  const sep = b.line(100, poolY - 68, x(4) + 20, poolY - 68, { crisp: true, stroke: T.grid, strokeWidth: 2, glow: false });
  b.fade(sep, c.pooled.t - 0.3, 0.3);
  const p = drawRow(CRP_POOLED, poolY, c.pooled, true);

  if (c.shift !== null) {
    // derived from the pooled estimate: 2.26 - 1.28 = 0.98 mg/L
    // sits on a plain patch so the band hatching and the 3 mg/L line do not run through the words
    const patch = b.rect(p.xb + 132, poolY - 36, 350, 76, { crisp: true, stroke: 'none', fill: T.bg, r: 10 });
    b.fade(patch, c.shift - 0.3, 0.3);
    const tx = b.text(p.xb + 150, poolY + 12, 'about 1 mg/L lower', { size: 44 });
    b.say(tx, c.shift, { cps: 26 });
    b.underline(tx, c.shift + 0.75, { stroke: T.blue });
  }

  const src = b.text(100, 1034, 'Means (Bhardwaj: median). Risk bands: AHA/CDC hs-CRP categories.  Int Endod J 2021 · J Endod 2022 · Cureus 2025 · Int Endod J 2025', { kind: 'note', size: 22, fill: T.ink2 });
  b.fade(src, c.frame + 1, 0.6, { to: 0.9 });
}

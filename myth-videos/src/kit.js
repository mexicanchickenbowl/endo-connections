// Shared scene pieces used by every video in the series (hook, pivot, truth, end card, charts, icons).
import { $, P, A, text, svg } from './lib.js';

export const kicker = (label, cls = '') => $(`<div class="kicker ${cls}"><span class="dot"></span>${label}</div>`);
export const cite = (t) => $(`<div class="cite"><span>${t}</span></div>`);
export const chip = (label, cls = '', icon = '') => $(`<div class="chip ${cls}">${icon}${label}</div>`);
export const tag = (label, small = '') => $(`<div class="tag">${label}${small ? `<small>${small}</small>` : ''}</div>`);
export const overlay = (sc) => sc.add(svg('', '0 0 1080 1920', 'overlay'));
export const path = (ov, d, cls) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); p.setAttribute('class', cls); ov.appendChild(p); return p; };

/* icons (40 × 40 box, stroke = currentColor) */
const I = (inner) => `<svg class="icon" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
export const icons = {
  check: I('<path d="M8,21 L17,30 L33,11"/>'),
  cross: I('<path d="M10,10 L30,30 M30,10 L10,30"/>'),
  pill: I('<rect x="4" y="13" width="32" height="14" rx="7" transform="rotate(-35 20 20)"/><path d="M20,12.5 L20,27.5" transform="rotate(-35 20 20)"/>'),
  snow: I('<path d="M20,5 V35 M7,12.5 L33,27.5 M33,12.5 L7,27.5 M16,7 L20,11 L24,7 M16,33 L20,29 L24,33"/>'),
  shield: I('<path d="M20,4 L33,9 V19 C33,27 27.5,33 20,36 C12.5,33 7,27 7,19 V9 Z"/><path d="M13.5,20 L18.5,25 L27,15"/>'),
  clock: I('<circle cx="20" cy="20" r="15"/><path d="M20,11 V20 L26,24"/>'),
  coin: I('<circle cx="20" cy="20" r="15"/><path d="M24.5,14.5 C23,12.6 16,12 16,16.4 C16,21 25,19 25,24 C25,28.4 17,27.8 15,25.2 M20,9.5 V12.5 M20,27.8 V30.8"/>'),
  plus: I('<path d="M20,8 V32 M8,20 H32"/>'),
  heart: I('<path d="M20,34 C8,25 4,19 4,13.5 C4,9 7.5,6 11.5,6 C15,6 18,8 20,11 C22,8 25,6 28.5,6 C32.5,6 36,9 36,13.5 C36,19 32,25 20,34 Z"/>'),
  joint: I('<path d="M9,5 C5,5 4,10 8,11 L16,19 M5,9 C5,13 10,14 11,10 M31,35 C35,35 36,30 32,29 L24,21 M35,31 C35,27 30,26 29,30"/><circle cx="20" cy="20" r="4.5"/>'),
  cell: I('<path d="M20,5 C28,4 35,10 35,19 C36,28 29,35 20,35 C11,36 4,29 5,20 C4,11 11,5 20,5 Z"/><circle cx="17" cy="18" r="5"/><circle cx="27" cy="25" r="2"/>'),
  thermo: I('<path d="M16,6 a4,4 0 0 1 8,0 V22 a8,8 0 1 1 -8,0 Z"/><path d="M20,14 V28"/><circle cx="20" cy="28.5" r="2.5" fill="currentColor"/>'),
  face: I('<circle cx="18" cy="20" r="14"/><path d="M12,16 v2 M22,16 v2 M13,26 c3,-2 7,-2 9,0"/><path d="M30,17 c6,2 6,10 0,12"/>'),
  xray: I('<rect x="6" y="5" width="28" height="30" rx="4"/><path d="M14,13 c0,-3 12,-3 12,0 c0,5 -2,6 -2,13 c0,3 -3,3 -3,-2 c0,-3 -2,-3 -2,0 c0,5 -3,5 -3,2 c0,-7 -2,-8 -2,-13 Z"/>'),
  moon: I('<path d="M30,25 A13,13 0 1 1 16,8 A10,10 0 0 0 30,25 Z"/>'),
  arrow: I('<path d="M6,20 H32 M23,11 L32,20 L23,29"/>'),
  tools: I('<path d="M9,31 L24,16 M22,8 a7,7 0 0 0 9,9 l-5,-1 l-2,-3 Z M8,9 l6,6 M6,7 l4,-1 l1,4"/>'),
};
export const person = '<svg viewBox="0 0 40 40"><circle cx="20" cy="13" r="7.5"/><path d="M6.5,36 C6.5,26 12,22.5 20,22.5 C28,22.5 33.5,26 33.5,36 Z"/></svg>';

/* ───────── hook: the myth, as a big quote ───────── */
const box = (sc, el) => { const r0 = sc.el.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - r0.left, y: r.top - r0.top, w: r.width, h: r.height, r: r.right - r0.left, b: r.bottom - r0.top }; };
export { box };

/** o = { kicker, lines, size, sync:[phrase|times], bubbles:[{t,x,y,rot,text,r}], clearAt, attribution, y } */
export function hookQuote(ctx, sc, o) {
  const { tl } = ctx;
  const qm = sc.add(P($('<div class="qmark">”</div>'), 600, 980));
  A.drift(tl, qm, sc.t0, sc.t1 + 1, { y: 0, rotation: 6 }, { y: -50, rotation: 1 });
  const k = sc.add(P(kicker(o.kicker ?? 'The myth'), 72, 290));
  (o.bubbles ?? []).forEach((b, i) => {
    const e = sc.add(P($(`<div class="bubble ${b.r ? 'r' : ''}">${b.text}</div>`), b.x, b.y));
    tl.fromTo(e, b.t <= 0 ? { scale: .82, autoAlpha: 1, rotation: (b.rot ?? 0) - 4, transformOrigin: '15% 110%' } : { scale: .2, autoAlpha: 0, rotation: (b.rot ?? 0) - 10, transformOrigin: b.r ? '85% 110%' : '15% 110%' }, { scale: 1, autoAlpha: 1, rotation: b.rot ?? 0, duration: b.t <= 0 ? .4 : .5, ease: 'back.out(2)' }, Math.max(0, b.t));
    A.float(tl, e, Math.max(0, b.t) + .5, o.clearAt, { y: -8, dur: 1.2 + i * .13 });
    tl.to(e, { scale: .6, autoAlpha: 0, y: -50, duration: .3, ease: 'power2.in' }, o.clearAt + i * .035);
    ctx.sfx('pop', Math.max(.02, b.t), .55);
  });
  const q = sc.add(P(text(o.lines, 'display ' + (o.size ?? 'xxl')), 72, o.y ?? 400, 'width:960px'));
  const times = Array.isArray(o.sync) ? o.sync : ctx.cues(o.sync);
  A.revealAt(tl, q, times, { lead: .12, dur: .62 });
  if (o.attribution) { const a = sc.add(P($(`<div class="body soft" style="font-size:40px">${o.attribution}</div>`), 78, box(sc, q).b + 40)); A.rise(tl, a, times[times.length - 1] + .35, { y: 30 }); }
  // slow push-in on the whole card
  A.drift(tl, sc.content, sc.t0, sc.t1 + .8, { scale: 1 }, { scale: 1.03 });
  return q;
}

/* ───────── pivot: same quote, struck through and stamped ───────── */
/** o = { kicker, lines, size, strikeAt, stampAt, stamp:'Myth', follow, followAt, y, stampX, stampY } */
export function pivotStamp(ctx, sc, o) {
  const { tl } = ctx;
  const k = sc.add(P(kicker(o.kicker ?? 'Reality check', 'red'), 72, 290));
  const q = sc.add(P(text(o.lines, 'display ghost ' + (o.size ?? 'xxl')), 72, o.y ?? 400, 'width:960px'));
  const ov = overlay(sc);
  const r0 = sc.el.getBoundingClientRect();
  [...q.querySelectorAll('.tl')].forEach((ln, i) => {
    const ws = ln.querySelectorAll('.w'); const a = ws[0].getBoundingClientRect(), b = ws[ws.length - 1].getBoundingClientRect();
    const y = (a.top + a.bottom) / 2 - r0.top + 4, x1 = a.left - r0.left - 10, x2 = b.right - r0.left + 10;
    const p = path(ov, `M${x1},${y + 6} C${x1 + (x2 - x1) * .3},${y - 10} ${x1 + (x2 - x1) * .7},${y + 12} ${x2},${y - 6}`, 'strike');
    A.draw(tl, p, o.strikeAt + i * .09, { dur: .34, ease: 'power3.out' });
  });
  const qb = box(sc, q);
  const st = sc.add(P($(`<div class="stamp">${o.stamp ?? 'Myth'}</div>`), o.stampX ?? 420, o.stampY ?? (qb.y + qb.h * .40)));
  tl.fromTo(st, { scale: 2.6, autoAlpha: 0, rotation: -22 }, { scale: 1, autoAlpha: 1, rotation: -9, duration: .2, ease: 'power4.in' }, o.stampAt - .2);
  A.shake(tl, sc.content, o.stampAt, 14);
  ctx.sfx('stamp', o.stampAt - .03, 1);
  if (o.follow) { const f = sc.add(P(text(o.follow, 'display ' + (o.followCls ?? 'md')), 72, o.followY ?? (qb.b + 56)));
    if (o.followSync) A.revealAt(tl, f, o.followSync, { lead: .12 }); else A.reveal(tl, f, o.followAt, { stagger: .07 }); }
  return { q, st, k };
}

/* ───────── truth card ───────── */
/** o = { lines, sync, punch, punchSync, cls, punchCls, y } → returns { block, k, s, p, u } ; an accent (^..^) word in the punch line gets underlined */
export function truthCard(ctx, sc, o) {
  const { tl } = ctx;
  const k = sc.add(P(kicker('The truth', 'sun'), 72, 290));
  A.pop(tl, k, sc.t0 + .3, { from: .7 });
  ctx.sfx('ding', sc.first - .05, .8);
  const block = sc.add(P($('<div style="width:960px"></div>'), 72, o.y ?? 410));
  const s = text(o.lines, 'display ' + (o.cls ?? 'xl')); block.appendChild(s);
  const times = Array.isArray(o.sync) ? o.sync : ctx.cues(o.sync);
  A.revealAt(tl, s, times, { lead: .12 });
  let p = null, u = [];
  if (o.punch) {
    p = text(o.punch, 'display ' + (o.punchCls ?? 'xxl'), 'margin-top:44px'); block.appendChild(p);
    const pt = Array.isArray(o.punchSync) ? o.punchSync : ctx.cues(o.punchSync);
    A.revealAt(tl, p, pt, { lead: .1, dur: .7 });
    // underline the accent words, line by line
    const ov = overlay(sc); u = [];
    [...p.querySelectorAll('.tl')].forEach((ln, li) => {
      const his = [...ln.querySelectorAll('.hi')]; if (!his.length) return;
      const a = box(sc, his[0].parentNode), b = box(sc, his[his.length - 1].parentNode);
      const y = b.b - a.h * .16, x1 = a.x + 6, x2 = b.r - 6;
      const ul = path(ov, `M${x1},${y} C${x1 + (x2 - x1) * .3},${y + 18} ${x1 + (x2 - x1) * .7},${y + 16} ${x2},${y - 4}`, 'uline');
      A.draw(tl, ul, pt[pt.length - 1] + .3 + li * .15, { dur: .45 }); u.push(ul);
    });
  }
  return { block, k, s, p, u };
}

/* ───────── end card ───────── */
/** o = { myth, sources:[...], stamp } */
export function endCard(ctx, sc, o) {
  const { tl } = ctx; const t = sc.t0;
  const g = sc.add(P($(`<svg viewBox="0 0 28 33" style="width:124px;height:146px"><path d="M11,2.2 C6.2,0.6 2,3.6 2,9 C2,13.4 4,15.6 4.8,19.6 C5.6,23.8 5.6,31 8.6,31 C11.4,31 10.6,22.4 14,22.4 C17.4,22.4 16.6,31 19.4,31 C22.4,31 22.4,23.8 23.2,19.6 C24,15.6 26,13.4 26,9 C26,3.6 21.8,0.6 17,2.2 C15.2,2.8 12.8,2.8 11,2.2 Z" fill="var(--myth)"/></svg>`), 72, 300));
  A.pop(tl, g, t + .35, { from: .3, dur: .6 });
  const pips = sc.add(P($(`<div class="pips">${[1, 2, 3, 4, 5].map((n) => `<i class="${n === ctx.video.num ? 'on' : ''}">${n}</i>`).join('')}</div>`), 0, 338, 'left:auto;right:72px'));
  A.rise(tl, [...pips.children], t + .5, { y: 20, stagger: .05, dur: .5 });
  const m = sc.add(P(text('Root Canal|Myths, *debunked.*', 'endmark'), 72, 486)); A.reveal(tl, m, t + .45, { stagger: .07 });
  const card = sc.add(P($(`<div class="card endq"><div class="micro" style="color:var(--ink-soft)">Myth Nº ${ctx.video.num} of 5</div><div class="display" style="font-size:72px;line-height:1.04;margin-top:16px;color:var(--ink);width:${o.quoteW ?? 540}px;text-wrap:balance">“${o.myth}”</div></div>`), 72, 800));
  A.rise(tl, card, t + .7, { y: 50 });
  const ch = card.getBoundingClientRect().height;
  const st = sc.add(P($(`<div class="stamp" style="font-size:88px;padding:14px 30px 10px;border-width:9px">${o.stamp ?? 'Myth'}</div>`), 628, 800 + ch / 2 - 62));
  tl.fromTo(st, { scale: 2.4, autoAlpha: 0, rotation: -24 }, { scale: 1, autoAlpha: 1, rotation: -8, duration: .18, ease: 'power4.in' }, t + 1.15);
  A.shake(tl, sc.content, t + 1.33, 8);
  ctx.sfx('stamp', t + 1.3, .8);
  const y2 = 800 + ch + 64;
  const src = sc.add(P($(`<div class="cite" style="width:936px;display:block"><b style="font-weight:700;letter-spacing:.1em">SOURCES</b><br>${o.sources.join('<br>')}</div>`), 72, y2)); A.fade(tl, src, t + 1.0, { dur: .6 });
  const d = sc.add(P($('<div class="disclaimer" style="width:936px">Educational content — not a substitute for an exam and advice from your own dentist or endodontist.</div>'), 72, y2 + src.getBoundingClientRect().height + 34)); A.fade(tl, d, t + 1.1, { dur: .6 });
}

/* ───────── small charts ───────── */
/** grid of ten people; returns the dot elements */
export function peopleGrid(sc, x, y) {
  const g = sc.add(P($(`<div class="pgrid">${Array.from({ length: 10 }, () => `<div class="pdot">${person}</div>`).join('')}</div>`), x, y));
  return [...g.children];
}
export const paint = (tl, dots, at, bg, fg, stagger = .06) => dots.forEach((d, i) => {
  tl.to(d, { backgroundColor: bg, duration: .3, ease: 'power2.out' }, at + i * stagger);
  tl.to(d.firstChild, { fill: fg, duration: .3 }, at + i * stagger);
  tl.fromTo(d, { scale: 1 }, { scale: 1.16, duration: .14, ease: 'power2.out', yoyo: true, repeat: 1 }, at + i * stagger);
});

/** vertical bars. items: [{ v, label, color, text }], scale px per unit → returns column elements */
export function bars(sc, x, y, items, o = {}) {
  const h = o.h ?? 420, max = o.max ?? Math.max(...items.map((i) => i.v));
  const el = sc.add(P($(`<div class="bars" style="height:${h + 110}px;gap:${o.gap ?? 44}px">${items.map((it) => `<div class="col" style="width:${o.w ?? 190}px"><div class="val" style="color:${it.color}">${it.text ?? it.v}</div><div class="bar" style="background:${it.color}"></div><div class="cat">${it.label}</div></div>`).join('')}</div>`), x, y));
  const cols = [...el.children];
  cols.forEach((c, i) => { c._h = Math.max(10, items[i].v / max * h); });
  return { el, cols, grow(tl, i, at, dur = .9) {
    const c = cols[i]; tl.fromTo(c.querySelector('.bar'), { height: 0 }, { height: c._h, duration: dur, ease: 'expo.out' }, at);
    A.fade(tl, c.querySelector('.val'), at, { dur: .3 }); A.fade(tl, c.querySelector('.cat'), at, { dur: .3 });
  } };
}

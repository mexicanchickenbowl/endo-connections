// Chairside-sketch kit: rough pen strokes that draw themselves, handwriting that writes on,
// highlighter swipes, and the tooth cross-section — everything scheduled on the master timeline.
import rough from '/node_modules/roughjs/bundled/rough.esm.js';
import { $, P } from './lib.js';
import { OUTER, DEJ, PULP, APEX } from './tooth.js';

// The palette. `white` is the fill of things that stand off the page (bubbles, teeth, sheets); `hl` is the highlighter ink and `hlA` the opacity of its two passes.
export const C = { ink: '#20242E', red: '#DE3A2C', blue: '#2B63C9', pencil: '#8B919B', paper: '#FBF9F2', white: '#FFFFFF',
  bone: '#B8B09C', gum: '#F0A29C', gumLine: '#C9584F', germ: '#8E1F16', dead: '#8B919B', deadLine: '#6C727C', film: '#9AA0AA', xray: '#FFFFFF', lesion: '#20242E', hl: '#FFDE38', hlA: [.6, .55] };
// chalk on a blackboard: light pens on a near-black page; the highlighter becomes a soft yellow band behind yellow chalk
export const DARK = { ink: '#F3F0E8', red: '#FF6F61', blue: '#74ACFF', pencil: '#8A919C', paper: '#121317', white: '#272B34',
  bone: '#4C4A42', gum: '#D98880', gumLine: '#E7958D', germ: '#FFB3AA', dead: '#7C838E', deadLine: '#9AA1AC', film: '#646B78', xray: '#E6E3DA', lesion: '#000000', tooth: '#272B34', hl: '#FFD84A', hlA: [.2, .18] };
export const setPalette = (p) => Object.assign(C, p);
const NS = 'http://www.w3.org/2000/svg';
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const GUM = 'M30,404 L30,354 Q30,330 56,330 L108,330 Q134,330 142,310 L458,310 Q466,330 492,330 L544,330 Q570,330 570,354 L570,404 Z';
const ACCESS = 'M266,138 L334,138 L330,250 L270,250 Z';

/** "line one|line ^two^" → handwriting block. ^..^ highlighter · *..* red pen · _.._ blue pen · ~..~ pencil */
export function hand(src, cls = 'h') {
  let hl = false, col = '';
  const lines = src.split('|').map((line) => {
    let out = hl ? '<span class="hl">' : '';
    line.trim().split(/\s+/).forEach((tok, i) => {
      let m;
      while ((m = tok[0]) && '^*_~'.includes(m)) {
        if (m === '^') { hl = true; out += '<span class="hl">'; } else col = { '*': 'red', _: 'blue', '~': 'pencil' }[m];
        tok = tok.slice(1);
      }
      let endHl = false, endCol = false;
      while ((m = tok[tok.length - 1]) && '^*_~'.includes(m)) { if (m === '^') endHl = true; else endCol = true; tok = tok.slice(0, -1); }
      out += `${i ? ' ' : ''}<span class="w ${col}">${tok.replace(/([a-z])\?/g, '$1<i class="q">?</i>')}</span>`;
      if (endHl) { hl = false; out += '</span>'; }
      if (endCol) col = '';
    });
    return `<div class="ln"><span class="lx">${out}${hl ? '</span>' : ''}</span></div>`;
  });
  return $(`<div class="t ${cls}">${lines.join('')}</div>`);
}

export function sketch(ctx, sc) {
  const { tl } = ctx;
  const layer = (cls) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 1080 1920'); s.setAttribute('class', 'art ' + cls); sc.add(s); return s; };
  const under = layer('under'), mark = layer('mark'), over = layer('over');
  const rc = rough.svg(under);
  let seed = 1000 * (ctx.scenes.indexOf(sc) + 1);
  const S = { under, mark, over, rc, sc };

  /* ── pens ─────────────────────────────────────────────────────────────── */
  const opts = (o = {}) => {
    const r = { stroke: o.c ?? C.ink, strokeWidth: o.w ?? 6, roughness: o.r ?? 1.3, bowing: o.b ?? 1.4, seed: o.seed ?? ++seed };
    if (o.fill) Object.assign(r, { fill: o.fill, fillStyle: o.fs ?? 'hachure', hachureGap: o.gap ?? 9, fillWeight: o.fw ?? 2.4, hachureAngle: o.ang ?? -41 });
    if (o.single) r.disableMultiStroke = true;
    return r;
  };
  const tmp = document.createElementNS(NS, 'path'); tmp.setAttribute('fill', 'none'); tmp.setAttribute('visibility', 'hidden'); under.appendChild(tmp);
  const longest = (d) => Math.max(1, ...(d.match(/M[^M]+/g) || [d]).map((x) => { tmp.setAttribute('d', x); return tmp.getTotalLength(); }));
  // prepare a rough.js shape for drawing on: every stroke hidden with its dash set, hatch fills cut into runs that can be scribbled in order
  const prep = (g) => {
    const ps = [...g.children].filter((c) => c.tagName === 'path');
    ps.forEach((p, i) => {
      const solid = p.getAttribute('fill') && p.getAttribute('fill') !== 'none';
      if (solid) { p.dataset.k = 'solid'; return; }
      if (i === ps.length - 1) { p.dataset.k = 'line'; return; }
      const subs = p.getAttribute('d').match(/M[^M]+/g) || []; const n = Math.max(1, Math.min(14, Math.ceil(subs.length / 4))), per = Math.ceil(subs.length / n);
      for (let k = 0; k < subs.length; k += per) { const c = p.cloneNode(false); c.setAttribute('d', subs.slice(k, k + per).join(' ')); c.dataset.k = 'hatch'; g.insertBefore(c, p); }
      p.remove();
    });
    [...g.children].forEach((p) => {
      if (p.dataset.k !== 'solid') { const L = longest(p.getAttribute('d')) + 2; p.dataset.len = L; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; }
      gsap.set(p, { autoAlpha: 0 });
    });
  };
  // a solid backing (no outline) slipped under a hatched shape, so the shape hides whatever was drawn behind it
  const backing = (d, fill = C.paper) => rc.path(d, opts({ c: 'none', r: .5, fill, fs: 'solid' })).firstElementChild;
  const backed = (d, o) => { const g = rc.path(d, opts(o)); if (o && o.back) g.insertBefore(backing(d, o.back === true ? C.paper : o.back), g.firstChild); return g; };
  const put = (node, o = {}) => { (o.into ?? (o.layer === 'under' ? under : over)).appendChild(node); prep(node); return node; };
  S.line = (x1, y1, x2, y2, o) => put(rc.line(x1, y1, x2, y2, opts(o)), o);
  S.rect = (x, y, w, h, o) => put(rc.rectangle(x, y, w, h, opts(o)), o);
  S.ell = (cx, cy, w, h, o) => put(rc.ellipse(cx, cy, w, h, opts(o)), o);
  S.path = (d, o) => put(backed(d, o), o);
  S.curve = (pts, o) => put(rc.curve(pts, opts(o)), o);
  S.poly = (pts, o) => put(rc.linearPath(pts, opts(o)), o);
  S.shape = (pts, o) => put(rc.polygon(pts, opts(o)), o);
  /** a cushion / capsule: a stadium of thickness `th` between two points */
  S.pad = (x1, y1, x2, y2, th, o) => { const L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L * th / 2, ny = (x2 - x1) / L * th / 2, r = th / 2;
    return S.path(`M${x1 + nx},${y1 + ny} L${x2 + nx},${y2 + ny} A${r},${r} 0 0 0 ${x2 - nx},${y2 - ny} L${x1 - nx},${y1 - ny} A${r},${r} 0 0 0 ${x1 + nx},${y1 + ny} Z`, o); };
  S.group = (nodes, o = {}) => { const g = document.createElementNS(NS, 'g'); (o.into ?? (o.layer === 'under' ? under : over)).appendChild(g); nodes.forEach((n) => g.appendChild(n)); if (o.tf) g.setAttribute('transform', o.tf); return g; };
  /** arrow through points, head at the last one */
  S.arrow = (pts, o = {}) => {
    const oo = { w: 5, r: .9, ...o };
    const [x2, y2] = pts[pts.length - 1], [x1, y1] = pts[pts.length - 2]; const a = Math.atan2(y2 - y1, x2 - x1), L = o.head ?? 30;
    const parts = [pts.length > 2 ? rc.curve(pts, opts(oo)) : rc.line(pts[0][0], pts[0][1], x2, y2, opts(oo)),
      ...[-.5, .5].map((d) => rc.line(x2, y2, x2 - L * Math.cos(a + d), y2 - L * Math.sin(a + d), opts({ ...oo, r: .6 })))];
    const g = S.group(parts, o); parts.forEach(prep); return g;
  };

  /* ── drawing on ───────────────────────────────────────────────────────── */
  const leaves = (node) => { const gs = [...node.querySelectorAll('g')].filter((g) => g.firstElementChild && g.firstElementChild.tagName === 'path'); return gs.length ? gs : [node]; };
  const heard = ctx._heard ?? (ctx._heard = []);
  const noise = (name, at, gain) => { if (heard.every((x) => Math.abs(x - at) > .42)) { ctx.sfx(name, at, gain); heard.push(at); } };
  const stroke = (p, t, d) => { tl.set(p, { autoAlpha: 1 }, Math.max(0, t - .001)); tl.fromTo(p, { strokeDashoffset: +p.dataset.len }, { strokeDashoffset: 0, duration: Math.max(.05, d), ease: 'power1.inOut' }, t); };
  /** draw a shape (or several, one after another) starting at `at`, over `dur` seconds in total */
  // anything scheduled outside its own page's time on screen is almost always a cue that matched the wrong phrase
  const chk = (at, what) => { const t = Array.isArray(at) ? [at[0], at[at.length - 1]] : [at]; t.forEach((x) => { if (x < sc.t0 - .3 || x > sc.t1 + .05) console.error(`[${ctx.video.id}] ${what} at ${x.toFixed(2)}s is outside its page (${sc.t0.toFixed(2)}–${sc.t1.toFixed(2)}s)`); }); };
  const late = (end, what) => { if (end > sc.t1 + .04 && sc.t1 < ctx.D - .01) console.error(`[${ctx.video.id}] ${what} is still drawing at ${end.toFixed(2)}s, after its page turns (${sc.t1.toFixed(2)}s)`); };
  S.draw = (node, at, dur = .6, o = {}) => { chk(at, 'draw'); late(at + dur, 'draw');
    const ls = [].concat(node).flatMap(leaves);
    const len = ls.map((g) => Math.max(60, +g.lastElementChild.dataset.len || 100));
    const total = len.reduce((a, b) => a + b, 0); let t = at;
    ls.forEach((g, i) => {
      const d = Math.max(.1, dur * len[i] / total), ps = [...g.children];
      const hatch = ps.filter((p) => p.dataset.k === 'hatch'), lineD = hatch.length ? d * .55 : d;
      ps.forEach((p) => {
        if (p.dataset.k === 'solid') tl.fromTo(p, { autoAlpha: 0 }, { autoAlpha: 1, duration: d * .5, ease: 'power1.out' }, t + d * .25);
        else if (p.dataset.k === 'line') stroke(p, t, lineD);
      });
      hatch.forEach((p, k) => stroke(p, t + d * .4 + (d * .6) * k / hatch.length, Math.max(.06, d * .6 / hatch.length * 1.6)));
      t += d;
    });
    if (!o.quiet) noise(dur > 1.1 ? 'write' : 'scribble', at, o.gain ?? .8);
    return at + dur;
  };
  S.hide = (node, at, dur = .3) => { chk(at, 'hide'); tl.to([].concat(node), { autoAlpha: 0, duration: dur, ease: 'power1.in' }, at); };
  S.fadeIn = (node, at, dur = .4) => { [].concat(node).forEach((n) => { n.querySelectorAll('path').forEach((p) => { gsap.set(p, { autoAlpha: 1 }); p.style.strokeDasharray = 'none'; }); }); tl.fromTo([].concat(node), { autoAlpha: 0 }, { autoAlpha: 1, duration: dur, ease: 'power1.out' }, at); };
  S.pop = (node, at, o = {}) => { tl.fromTo(node, { scale: o.from ?? .6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: o.dur ?? .45, ease: 'back.out(2)', transformOrigin: '50% 50%' }, at); };

  /* ── handwriting ──────────────────────────────────────────────────────── */
  S.t = (src, x, y, cls = 'h', o = {}) => { const el = hand(src, cls + (o.w ? ' ctr' : '')); P(el, x, y, `transform:rotate(${o.rot ?? -1}deg);${o.w ? `width:${o.w}px;` : ''}${o.style ?? ''}`); sc.add(el); el._rot = o.rot ?? -1; return el; };
  /** highlighter: one swipe of the marker behind a .hl span, starting at t (two overlapping passes, slanted chisel-tip ends) */
  const swipe = (h, t, d = .34) => {
    const el = h.closest('.t'), b = S.box(h), w = h.offsetWidth, hh = h.offsetHeight, th = hh * .5;
    const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', `translate(${b.cx.toFixed(1)},${b.cy.toFixed(1)}) rotate(${(el._rot ?? 0) - .35}) translate(0,${(hh * .1).toFixed(1)}) skewX(-11)`); mark.appendChild(g);
    [[0, 1, 0, C.hlA[0]], [1, .8, 2, C.hlA[1]]].forEach(([i, k, dy, a]) => {
      const n = rc.line(-w / 2 + i * 9, dy, w / 2 - i * 12 + 4, dy - 2, { stroke: C.hl, strokeWidth: th * k, roughness: 1, bowing: .5, seed: ++seed, disableMultiStroke: true });
      g.appendChild(n); prep(n); [...n.children].forEach((p) => { p.style.strokeOpacity = a; stroke(p, t + i * .05, d); });
    });
  };
  /** write the words on; `times` is one start time (then `step` s per word) or an array of per-word times (narration cues) */
  S.write = (el, times, o = {}) => { chk(times, `write “${el.textContent.slice(0, 24)}”`);
    const ws = [...el.querySelectorAll('.w')]; const step = o.step ?? .1, lead = o.lead ?? .08, T = [];
    ws.forEach((w, i) => {
      const t = Array.isArray(times) ? times[Math.min(i, times.length - 1)] + (i >= times.length ? (i - times.length + 1) * step : 0) : times + i * step;
      T.push(t);
      tl.fromTo(w, { clipPath: 'inset(-40% 114% -40% -14%)' }, { clipPath: 'inset(-40% -14% -40% -14%)', duration: o.dur ?? .24, ease: 'power1.out' }, Math.max(0, t - lead));
    });
    el.querySelectorAll('.hl').forEach((h) => {
      const hw = [...h.querySelectorAll('.w')]; const t = T[ws.indexOf(hw[hw.length - 1])] + (o.hlDelay ?? .22);
      swipe(h, t);
      ctx.sfx('marker', t, .9);
    });
    if (!o.quiet && ws.length) { for (let t = T[0]; t < T[T.length - 1] + .1; t += 1.7) noise('write', t - lead, o.gain ?? .7); }
    late(T[T.length - 1] + .1, `write “${el.textContent.slice(0, 24)}”`);
    el._times = T;
    return T[T.length - 1] + .24;
  };
  /** write in step with the narration: `phrase` anchors where to start listening; each written word that is also spoken
   *  appears as it is said (longest common subsequence), the others are spaced in between */
  const W = ctx.timing.words, NW = W.map((w) => norm(w.text));
  S.say = (el, phrase, o = {}) => {
    const p = phrase.split(/\s+/).map(norm).filter(Boolean); let c = 0, j = -1;
    for (let i = 0; i <= NW.length - p.length; i++) if (p.every((x, k) => NW[i + k] === x) && ++c === (o.nth ?? 1)) { j = i; break; }
    if (j < 0) throw new Error(`[${ctx.video.id}] say: phrase not found: "${phrase}"`);
    const A = [...el.querySelectorAll('.w')].map((w) => norm(w.textContent)), B = NW.slice(j, j + A.length + (o.reach ?? 8));
    const L = Array.from({ length: A.length + 1 }, () => new Array(B.length + 1).fill(0));
    for (let x = A.length - 1; x >= 0; x--) for (let y = B.length - 1; y >= 0; y--) L[x][y] = A[x] && A[x] === B[y] ? L[x + 1][y + 1] + 1 : Math.max(L[x + 1][y], L[x][y + 1]);
    const T = new Array(A.length).fill(null);
    for (let x = 0, y = 0; x < A.length && y < B.length;) { if (A[x] && A[x] === B[y] && L[x][y] === L[x + 1][y + 1] + 1) { T[x] = W[j + y].s; x++; y++; } else if (L[x][y + 1] >= L[x + 1][y]) y++; else x++; }
    if (T.every((t) => t == null)) throw new Error(`[${ctx.video.id}] say: nothing in "${el.textContent}" is spoken after "${phrase}"`);
    const step = o.step ?? .13;
    for (let x = 0; x < T.length; x++) {
      if (T[x] != null) continue;
      let a = x - 1, b = x; while (b < T.length && T[b] == null) b++;
      const n = b - x, t0 = a >= 0 ? T[a] : null, t1 = b < T.length ? T[b] : null;
      for (let k = 0; k < n; k++) T[x + k] = t0 == null ? t1 - (n - k) * step : t1 == null ? t0 + (k + 1) * step : t0 + (t1 - t0) * (k + 1) / (n + 1);
      x = b;
    }
    return S.write(el, T, o);
  };
  S.show = (el, at, dur = .4) => { chk(at, `show “${el.textContent.slice(0, 24)}”`); tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: dur, ease: 'power1.out' }, at); };
  S.word = (el, text, nth = 1) => { let c = 0; return [...el.querySelectorAll('.w')].find((w) => w.textContent.replace(/[^\w’']/g, '').toLowerCase() === text.toLowerCase() && ++c === nth); };

  /* ── marks made on existing words ─────────────────────────────────────── */
  S.box = (el) => { const r = el.getBoundingClientRect(), s = sc.el.getBoundingClientRect(), k = 1080 / s.width; const x = (r.left - s.left) * k, y = (r.top - s.top) * k, w = r.width * k, h = r.height * k; return { x, y, w, h, cx: x + w / 2, cy: y + h / 2, r: x + w, b: y + h }; };
  S.underline = (el, at, o = {}) => { const b = S.box(el), y = b.y + b.h * (o.k ?? .9) + (o.dy ?? 0); const tilt = b.w * .017;
    const n = [S.line(b.x - 6, y + tilt / 2, b.r + 6, y - tilt / 2, { c: C.red, w: 6, ...o })]; if (o.double) n.push(S.line(b.x + 4, y + 15 + tilt / 2, b.r - 10, y + 13 - tilt / 2, { c: C.red, w: 4, ...o }));
    S.draw(n, at, o.dur ?? .35, o); return n; };
  S.ring = (el, at, o = {}) => { const b = S.box(el); const n = S.ell(b.cx, b.cy + (o.dy ?? 0), b.w * (o.kx ?? 1.2) + 30, b.h * (o.ky ?? 1.15) + 16, { c: C.red, w: 5, r: 2, b: 2.2, ...o }); S.draw(n, at, o.dur ?? .5, o); return n; };
  S.strike = (el, at, o = {}) => { const n = [];
    [...el.querySelectorAll('.lx')].forEach((ln) => { const l = S.box(ln), y = l.cy + 4; n.push(S.line(l.x - 10, y + l.w * .02, l.r + 10, y - l.w * .02, { c: C.red, w: 7, r: 1.6, ...o })); });
    S.draw(n, at, o.dur ?? .45, o); return n; };

  /** group raw rough.js nodes (made with S.rc and S.o) into one drawable doodle */
  S.o = opts;
  S.doodle = (parts, o = {}) => { const g = S.group(parts, o); parts.forEach(prep); return g; };
  /** the little tooth character: 'worried' | 'happy' | 'out' (nerve gone quiet) */
  S.buddy = (x, y, s = .25, mood = 'worried', o = {}) => {
    const k = 1 / s, pen = (w, extra = {}) => opts({ w: w * k * .25, r: 2.6, ...extra });
    const eyes = mood === 'out'
      ? [[240, 250], [360, 250]].flatMap(([ex, ey]) => [rc.line(ex - 22, ey - 22, ex + 22, ey + 22, pen(13)), rc.line(ex - 22, ey + 22, ex + 22, ey - 22, pen(13))])
      : [[240, 250], [360, 250]].map(([ex, ey]) => rc.circle(ex, ey, 34, pen(12, { fill: C.ink, fs: 'solid', r: 2 })));
    const mouth = mood === 'happy' ? rc.curve([[232, 340], [268, 372], [300, 380], [332, 372], [368, 340]], pen(14, { r: 1.6 }))
      : mood === 'out' ? rc.line(246, 356, 356, 352, pen(14, { r: 1.6 }))
      : rc.curve([[236, 366], [270, 336], [300, 362], [330, 336], [366, 366]], pen(14, { r: 2 }));
    return S.doodle([rc.path(OUTER, pen(18, { fill: o.fill ?? C.white, fs: 'solid', r: 3.2, c: o.c ?? C.ink })), ...eyes, mouth], { tf: `translate(${x},${y}) scale(${s})`, layer: o.layer });
  };
  /** a plain little tooth (no face) */
  S.mini = (x, y, s = .16, o = {}) => { const parts = [rc.path(OUTER, opts({ w: (o.w ?? 5) / s, r: .8 / s, c: o.c ?? C.ink, ...(o.fill === false ? {} : { fill: o.fill ?? C.white, fs: 'solid' }) }))];
    if (o.pulp) parts.push(rc.path(PULP, opts({ c: o.pulp, w: 3 / s, r: .5 / s, fill: o.pulp, fs: 'solid' })));
    return S.doodle(parts, { tf: `translate(${x},${y}) scale(${s})`, layer: o.layer }); };
  S.cross = (cx, cy, r = 40, o = {}) => [S.line(cx - r, cy - r, cx + r, cy + r, { c: C.red, w: 7, ...o }), S.line(cx - r, cy + r, cx + r, cy - r, { c: C.red, w: 7, ...o })];
  S.check = (x, y, k = 1, o = {}) => S.poly([[x, y], [x + 34 * k, y + 40 * k], [x + 110 * k, y - 62 * k]], { c: C.blue, w: 10, r: .8, ...o });
  S.bubble = (x, y, w, h, tail, o = {}) => { const r = 44, [tx, ty] = tail, bx = Math.max(x + r + 10, Math.min(x + w - r - 90, tx)), down = ty > y + h;
    const d = down ? `M${x + r},${y} Q${x},${y} ${x},${y + r} L${x},${y + h - r} Q${x},${y + h} ${x + r},${y + h} L${bx},${y + h} L${tx},${ty} L${bx + 80},${y + h} L${x + w - r},${y + h} Q${x + w},${y + h} ${x + w},${y + h - r} L${x + w},${y + r} Q${x + w},${y} ${x + w - r},${y} Z`
      : `M${x + r},${y} Q${x},${y} ${x},${y + r} L${x},${y + h * .42} L${tx},${ty} L${x},${y + h * .42 + 70} L${x},${y + h - r} Q${x},${y + h} ${x + r},${y + h} L${x + w - r},${y + h} Q${x + w},${y + h} ${x + w},${y + h - r} L${x + w},${y + r} Q${x + w},${y} ${x + w - r},${y} Z`;
    return S.path(d, { w: 6, r: 1.5, fill: C.white, fs: 'solid', layer: 'under', ...o }); };
  /** capsule */
  S.pill = (cx, cy, k = 1, o = {}) => { const c = o.c ?? C.ink;
    return S.doodle([rc.path('M-52,0 q0,-27 27,-27 h25 v54 h-25 q-27,0 -27,-27 Z', opts({ c, w: 4.5 / k, r: .7 / k, fill: c, gap: 6 / k, fw: 2 / k })), rc.path('M0,-27 h25 q27,0 27,27 q0,27 -27,27 h-25 Z', opts({ c, w: 4.5 / k, r: .7 / k, fill: C.white, fs: 'solid' }))],
      { tf: `translate(${cx},${cy}) rotate(${o.rot ?? -20}) scale(${k})`, layer: o.layer }); };
  /** bacterium */
  S.bug = (cx, cy, r = 40, o = {}) => { const legs = []; for (let i = 0; i < 8; i++) { const a = Math.PI * 2 * i / 8 + .3; legs.push(S.line(cx + r * 1.05 * Math.cos(a), cy + r * .8 * Math.sin(a), cx + r * 1.5 * Math.cos(a), cy + r * 1.2 * Math.sin(a), { c: C.red, w: 4, r: .8 })); }
    return [S.ell(cx, cy, r * 2.1, r * 1.6, { c: C.red, w: 5, r: 1.4, fill: C.red, gap: 7, fw: 2.2 }), ...legs, S.ell(cx - r * .32, cy - r * .1, r * .22, r * .22, { c: C.ink, w: 3, fill: C.ink, fs: 'solid' }), S.ell(cx + r * .32, cy - r * .1, r * .22, r * .22, { c: C.ink, w: 3, fill: C.ink, fs: 'solid' })]; };
  /** flame rising from (x, y) */
  S.flame = (x, y, k = 1) => S.path(`M${x},${y} C${x - 46 * k},${y - 60 * k} ${x + 4 * k},${y - 96 * k} ${x - 6 * k},${y - 164 * k} C${x + 52 * k},${y - 110 * k} ${x + 68 * k},${y - 50 * k} ${x + 36 * k},${y} Z`, { c: C.red, w: 5, r: 1, fill: C.red, gap: 7, fw: 2.2, back: true });
  /** ceiling smoke alarm centred on x, hanging from y */
  S.alarm = (x, y, k = 1) => [
    S.path(`M${x - 148 * k},${y} L${x + 148 * k},${y} L${x + 142 * k},${y + 16 * k} L${x - 142 * k},${y + 16 * k} Z`, { w: 5, r: .8, fill: C.white, fs: 'solid' }),           // mounting plate
    S.path(`M${x - 126 * k},${y + 16 * k} Q${x - 122 * k},${y + 84 * k} ${x},${y + 90 * k} Q${x + 122 * k},${y + 84 * k} ${x + 126 * k},${y + 16 * k} Z`, { w: 6, r: 1, fill: C.white, fs: 'solid' }),   // the dome
    S.curve([[x - 116 * k, y + 38 * k], [x, y + 30 * k], [x + 116 * k, y + 38 * k]], { w: 3.5, r: .7, c: C.pencil }),
    ...[-3, -2, 2, 3].map((i) => S.line(x + i * 24 * k, y + (50 - Math.abs(i) * 2) * k, x + i * 23 * k, y + (72 - Math.abs(i) * 5) * k, { w: 3.5, r: .6, c: C.pencil }))];   // sounder slots either side of the light
  /** jagged pain burst */
  S.burst = (cx, cy, r = 90, o = {}) => { const n = o.n ?? 9, pts = []; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n - 1.2, q = i % 2 ? r * .55 : r * (i % 4 ? 1 : .86); pts.push([cx + q * Math.cos(a), cy + q * Math.sin(a)]); }
    return S.shape(pts, { c: C.red, w: 5, r: 1, fill: C.red, gap: 8, fw: 2.2, ...o }); };
  /** zigzag pain marks: [[x,y], ...] polylines */
  S.zap = (x, y, o = {}) => S.poly([[x, y], [x - 18, y - 40], [x + 16, y - 50], [x, y - 96]], { c: C.red, w: 7, r: .8, ...o });

  /* ── people (ten in a row for "x in 10") ─────────────────────────────── */
  // a pictogram: head, rounded shoulders tapering to the hips, two legs; `arms` = [[dx, dy], [dx, dy]] hand positions (in units of k from the head)
  S.person = (x, y, color, filled, o = {}) => {
    const k = o.k ?? 1, oo = { c: color, w: o.w ?? 5.5, r: o.r ?? .9, b: 1, seed: Math.round(x * 7 + y) };
    const f = filled ? { fill: color, gap: 6.5, fw: 2.4 } : {};
    const body = `M${x - 31 * k},${y + 66 * k} Q${x - 31 * k},${y + 37 * k} ${x - 6 * k},${y + 36 * k} L${x + 6 * k},${y + 36 * k} Q${x + 31 * k},${y + 37 * k} ${x + 31 * k},${y + 66 * k} L${x + 20 * k},${y + 106 * k} L${x - 20 * k},${y + 106 * k} Z`;
    const parts = [rc.circle(x, y, 46 * k, opts({ ...oo, ...f })), rc.path(body, opts({ ...oo, ...f })),
      rc.line(x - 10 * k, y + 108 * k, x - 12 * k, y + 152 * k, opts(oo)), rc.line(x + 10 * k, y + 108 * k, x + 12 * k, y + 152 * k, opts(oo))];
    (o.arms ?? []).forEach(([ax, ay], i) => { if (ax != null) parts.push(rc.line(x + (i ? 27 : -27) * k, y + 50 * k, x + ax * k, y + ay * k, opts(oo))); });
    const g = S.group(parts, o); parts.forEach(prep); return g;
  };
  S.people = (x, y, colorOf, o = {}) => Array.from({ length: o.n ?? 10 }, (_, i) => { const [c, f] = colorOf(i); return S.person(x + i * (o.step ?? 93), y, c, f, o); });

  /* ── the tooth, in cross-section ──────────────────────────────────────── */
  S.tooth = (x, y, s = .95, o = {}) => {
    const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', `translate(${x},${y}) scale(${s})`); under.appendChild(g);
    const add = (node) => put(node, { into: g });
    const T = { g, add, x: (v) => x + v * s, y: (v) => y + v * s };
    if (o.jaw !== false) {
      T.bone = add(rc.rectangle(30, 392, 540, o.deep ? 470 : 408, opts({ c: C.pencil, w: 3, fill: C.bone, gap: 15, fw: 1.6 })));
      T.gum = add(rc.path(GUM, opts({ c: C.gumLine, w: 3, r: 1, fill: C.gum, fs: 'zigzag', gap: 7, fw: 2.4 })));
    }
    T.lesL = add(rc.ellipse(APEX.l[0], APEX.l[1] + 34, 118, 104, opts({ c: C.red, w: 4, r: 2.4, fill: C.paper, fs: 'solid' })));
    T.lesR = add(rc.ellipse(APEX.r[0], APEX.r[1] + 34, 118, 104, opts({ c: C.red, w: 4, r: 2.4, fill: C.paper, fs: 'solid' })));
    T.body = add(rc.path(OUTER, opts({ w: 7, r: 1.5, fill: C.tooth ?? C.paper, fs: 'solid' })));
    T.dej = add(rc.path(DEJ, opts({ w: 3.5, r: 1 })));
    T.empty = add(rc.path(PULP, opts({ c: C.pencil, w: 4, r: 1, fill: C.white, fs: 'solid' })));
    T.red = add(rc.path(PULP, opts({ c: C.red, w: 5, r: 1, fill: C.red, fs: 'cross-hatch', gap: 9, fw: 2.6 })));
    T.grey = add(rc.path(PULP, opts({ c: C.deadLine, w: 5, r: 1, fill: C.dead, gap: 8, fw: 2.4, ang: 60 })));
    T.fill = add(rc.path(PULP, opts({ c: C.blue, w: 5, r: 1, fill: C.blue, fs: 'zigzag', gap: 6, fw: 2.8 })));
    T.cap = add(rc.path(ACCESS, opts({ c: C.blue, w: 5, r: 1, fill: C.blue, fs: 'cross-hatch', gap: 7, fw: 2.4 })));
    // bacteria: little red bugs inside the canal space
    const spots = [[300, 300], [262, 268], [338, 268], [246, 430], [354, 430], [226, 560], [374, 560], [300, 330], [212, 660], [388, 660]];
    T.germs = spots.map(([gx, gy], i) => add(rc.circle(gx, gy, 20, opts({ c: C.germ, w: 3, r: 1.4, fill: C.red, fs: 'solid', seed: 50 + i }))));
    T.base = [T.bone, T.gum, T.body, T.dej].filter(Boolean);
    return T;
  };

  /* ── closing sheet: the fact stays on screen, the myth is small and struck through ── */
  S.endCard = ({ lines, cls = 'h lg', sources }) => {
    const v = ctx.video, t0 = sc.t0;
    const k = S.t('_the takeaway:_', 76, 270, 'h sm', { rot: -2 }); S.write(k, t0 + .2, { step: .08 });
    const f = S.t(lines, 72, 388, cls); const end = S.write(f, t0 + .4, { step: .07, hlDelay: .1 });
    const b = S.box(f);
    const m1 = S.t(`~myth #${v.num} of 5:~`, 76, b.b + 40, 'note', { rot: -1.5 }); S.write(m1, end + .05, { step: .05, quiet: true });
    const m2 = S.t(`~“${v.myth}”~`, 76, b.b + 108, 'h xs', { rot: -1 }); S.write(m2, end + .15, { step: .05, quiet: true }); S.strike(m2, end + .55);
    const top = Math.max(b.b + 228, 1130);
    const src = S.t(['~sources:~', ...sources.map((x) => `~${x}~`)].join('|'), 76, top, 'note xs', { rot: 0 }); S.show(src, t0 + .7);
    const dis = S.t('~General education, not personal dental advice.|Your dentist or endodontist can assess your tooth.~', 76, top + 44 * (sources.length + 1) + 18, 'note xs', { rot: 0 }); S.show(dis, t0 + .85);
    return { f, end };
  };
  return S;
}

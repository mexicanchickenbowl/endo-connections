// Deterministic whiteboard / motion-graphics engine.
// Everything is driven by one paused GSAP timeline; seek(t) renders any frame.
/* global gsap, rough */

export const NS = 'http://www.w3.org/2000/svg';
export const W = 1920, H = 1080;

export function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

export const THEMES = {
  whiteboard: {
    name: 'whiteboard', rough: true, hand: true,
    bg: '#fcfcfa', ink: '#202024', ink2: '#63636b', grid: '#dcdcd6', axis: '#a9a9a3',
    blue: '#1f6fd0', red: '#d8383a', green: '#1b8f3c', amber: '#e39a12', wash: 0.16,
    fontHead: '"Caveat Brush", "Patrick Hand", sans-serif',
    fontBody: '"Patrick Hand", sans-serif',
    fontNote: 'Inter, system-ui, sans-serif',
    headWeight: 400, bodyWeight: 400, stroke: 5, sizeMul: 1.0,
  },
  editorial: {
    name: 'editorial', rough: false, hand: false,
    bg: '#f6f1e7', ink: '#191919', ink2: '#666666', grid: '#e2dacb', axis: '#b9b09f',
    blue: '#257de0', red: '#dc3c3d', green: '#008a17', amber: '#f2a600', wash: 0.12,
    fontHead: '"Source Serif 4", Georgia, serif',
    fontBody: 'Inter, system-ui, sans-serif',
    fontNote: 'Inter, system-ui, sans-serif',
    headWeight: 700, bodyWeight: 500, stroke: 3.5, sizeMul: 0.86,
  },
  dark: {
    name: 'dark', rough: false, hand: false, glow: true,
    bg: '#0a0f1e', ink: '#eef1f7', ink2: '#9aa3b5', grid: '#1e2942', axis: '#3a4868',
    blue: '#4aa3ff', red: '#ff5d5e', green: '#2fd06b', amber: '#ffc043', wash: 0.2,
    fontHead: 'Inter, system-ui, sans-serif',
    fontBody: 'Inter, system-ui, sans-serif',
    fontNote: 'Inter, system-ui, sans-serif',
    headWeight: 800, bodyWeight: 500, stroke: 3.5, sizeMul: 0.84,
  },
};

let uid = 0;

export class Board {
  constructor(svg, themeName, size = {}) {
    this.svg = svg;
    this.W = size.w ?? W; this.H = size.h ?? H;   // stage size: 1920x1080, or 1080x1920 for the vertical cut
    this.REST = { x: this.W + 330, y: this.H + 340 };
    this.T = THEMES[themeName] || THEMES.whiteboard;
    this.tl = gsap.timeline({ paused: true });
    this.rc = rough.svg(svg);
    this.pen = [];      // hand-tracking segments
    this.t0 = 0;        // current scene start
    this.g = null;      // current scene group
    this.seed = 11;
    this.scenes = [];
    this.duration = 0;
    this.tickers = [];  // per-frame callbacks (t) for procedural motion
    this._setup();
  }

  _setup() {
    const T = this.T, svg = this.svg, W = this.W, H = this.H;
    this.defs = el('defs', {}, svg);
    if (T.glow) {
      const f = el('filter', { id: 'glow', filterUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H }, this.defs);
      el('feGaussianBlur', { stdDeviation: 7, result: 'b' }, f);
      const m = el('feMerge', {}, f);
      el('feMergeNode', { in: 'b' }, m); el('feMergeNode', { in: 'SourceGraphic' }, m);
    }
    // background
    this.bgLayer = el('g', {}, svg);
    el('rect', { x: 0, y: 0, width: W, height: H, fill: T.bg }, this.bgLayer);
    if (T.name === 'whiteboard') {
      const rg = el('radialGradient', { id: 'vig', cx: '50%', cy: '45%', r: '75%' }, this.defs);
      el('stop', { offset: '60%', 'stop-color': '#ffffff', 'stop-opacity': 0 }, rg);
      el('stop', { offset: '100%', 'stop-color': '#8a8a80', 'stop-opacity': 0.13 }, rg);
      el('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#vig)' }, this.bgLayer);
    }
    if (T.name === 'dark') {
      const rg = el('radialGradient', { id: 'vig', cx: '50%', cy: '38%', r: '80%' }, this.defs);
      el('stop', { offset: '0%', 'stop-color': '#1a2748', 'stop-opacity': 0.9 }, rg);
      el('stop', { offset: '100%', 'stop-color': '#0a0f1e', 'stop-opacity': 0 }, rg);
      el('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#vig)' }, this.bgLayer);
    }
    if (T.name === 'editorial') {
      // faint paper rule at top
      el('rect', { x: 0, y: 0, width: W, height: 10, fill: T.ink }, this.bgLayer);
    }
    this.sceneLayer = el('g', {}, svg);
    this.handLayer = el('g', {}, svg);
    this.topLayer = el('g', {}, svg);   // captions and other overlays that sit above the hand
    if (T.hand) this._buildHand();
  }

  // ---------- scenes ----------
  scene(id, start, dur, build, opts = {}) {
    const g = el('g', { id: 'scene-' + id }, this.sceneLayer);
    g.style.visibility = 'hidden';
    this.g = g; this.t0 = start;
    const fadeIn = opts.fadeIn ?? 0.01, out = opts.out ?? 0.55;
    this.tl.set(g, { visibility: 'visible' }, start);
    if (!opts.last) {
      // board wipe: slide left + fade
      this.tl.to(g, { x: -140, opacity: 0, duration: out, ease: 'power2.in' }, start + dur - out);
      this.tl.set(g, { visibility: 'hidden' }, start + dur);
    }
    if (fadeIn > 0.02) this.tl.from(g, { opacity: 0, duration: fadeIn, ease: 'none' }, start);
    build(this);
    this.scenes.push({ id, start, dur });
    this.duration = Math.max(this.duration, start + dur);
    return g;
  }

  group(attrs = {}, parent) { return el('g', attrs, parent || this.g); }

  // ---------- shapes ----------
  _rough(kind, args, o = {}) {
    const T = this.T;
    const opts = {
      stroke: o.stroke ?? T.ink,
      strokeWidth: o.strokeWidth ?? T.stroke,
      roughness: o.roughness ?? 1.0,
      bowing: o.bowing ?? 1.0,
      seed: o.seed ?? (this.seed += 7),
      disableMultiStroke: o.multi ? false : true,
      disableMultiStrokeFill: true,
      preserveVertices: o.preserveVertices ?? false,
    };
    if (o.fill) {
      opts.fill = o.fill; opts.fillStyle = o.fillStyle ?? 'hachure';
      opts.hachureGap = o.hachureGap ?? 11; opts.fillWeight = o.fillWeight ?? 3;
      opts.hachureAngle = o.hachureAngle ?? -41;
    }
    const node = this.rc[kind](...args, opts);
    node.querySelectorAll('path').forEach((p) => {
      p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
      const f = p.getAttribute('fill');
      if (f && f !== 'none' && (!p.getAttribute('stroke') || p.getAttribute('stroke') === 'none')) p.dataset.fill = '1';
    });
    if (o.stroke === 'none') node.querySelectorAll('path').forEach((p) => { if (p.getAttribute('fill') === 'none' && p.getAttribute('stroke') === 'none') p.remove(); });
    (o.parent || this.g).appendChild(node);
    if (o.opacity !== undefined) node.setAttribute('opacity', o.opacity);
    this._split(node);
    return node;
  }

  // split multi-subpath paths so each stroke can be drawn in sequence
  _split(node) {
    node.querySelectorAll('path').forEach((p) => {
      const d = p.getAttribute('d') || '';
      const parts = d.match(/M[^M]+/g);
      if (!parts || parts.length < 2) return;
      parts.forEach((pd) => {
        const c = p.cloneNode(false); c.setAttribute('d', pd.trim());
        p.parentNode.insertBefore(c, p);
      });
      p.remove();
    });
  }

  _crisp(tag, attrs, o = {}) {
    const T = this.T;
    const g = el('g', {}, o.parent || this.g);
    const a = Object.assign({
      fill: 'none', stroke: o.stroke ?? T.ink, 'stroke-width': o.strokeWidth ?? T.stroke,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    }, attrs);
    if (o.fill) {
      const f = el(tag, Object.assign({}, attrs, { fill: o.fill, stroke: 'none', 'fill-opacity': o.fillOpacity ?? (o.fillStyle === 'solid' ? 1 : T.wash + 0.1) }), g);
      f.dataset.fill = '1';
    }
    if (o.stroke !== 'none') {
      const s = el(tag, a, g);
      if (T.glow && o.glow !== false) s.setAttribute('filter', 'url(#glow)');
    }
    if (o.opacity !== undefined) g.setAttribute('opacity', o.opacity);
    return g;
  }

  line(x1, y1, x2, y2, o = {}) {
    if (this.T.rough && !o.crisp) return this._rough('line', [x1, y1, x2, y2], o);
    return this._crisp('path', { d: `M${x1} ${y1} L${x2} ${y2}` }, o);
  }
  path(d, o = {}) {
    if (this.T.rough && !o.crisp) return this._rough('path', [d], Object.assign({ roughness: 0.7 }, o));
    return this._crisp('path', { d }, o);
  }
  rect(x, y, w, h, o = {}) {
    if (this.T.rough && !o.crisp) return this._rough('rectangle', [x, y, w, h], o);
    const r = o.r ?? 0;
    return this._crisp('path', { d: `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z` }, o);
  }
  circle(cx, cy, r, o = {}) {
    if (this.T.rough && !o.crisp) return this._rough('circle', [cx, cy, r * 2], Object.assign({ roughness: 0.8 }, o));
    return this._crisp('path', { d: `M${cx + r} ${cy} A${r} ${r} 0 1 1 ${cx - r} ${cy} A${r} ${r} 0 1 1 ${cx + r} ${cy} Z` }, o);
  }
  ellipse(cx, cy, rx, ry, o = {}) {
    if (this.T.rough && !o.crisp) return this._rough('ellipse', [cx, cy, rx * 2, ry * 2], Object.assign({ roughness: 0.8 }, o));
    return this._crisp('path', { d: `M${cx + rx} ${cy} A${rx} ${ry} 0 1 1 ${cx - rx} ${cy} A${rx} ${ry} 0 1 1 ${cx + rx} ${cy} Z` }, o);
  }
  poly(points, o = {}) {
    if (this.T.rough && !o.crisp) return this._rough('polygon', [points], o);
    return this._crisp('path', { d: 'M' + points.map((p) => p.join(' ')).join(' L') + ' Z' }, o);
  }
  // straight arrow with open head; returns group whose paths draw shaft then head
  arrow(x1, y1, x2, y2, o = {}) {
    const g = el('g', {}, o.parent || this.g);
    const head = o.head ?? 22, ang = Math.atan2(y2 - y1, x2 - x1), sp = o.spread ?? 0.5;
    const oo = Object.assign({}, o, { parent: g });
    this.line(x1, y1, x2, y2, oo);
    this.line(x2 - head * Math.cos(ang - sp), y2 - head * Math.sin(ang - sp), x2, y2, Object.assign({}, oo, { roughness: 0.5 }));
    this.line(x2 - head * Math.cos(ang + sp), y2 - head * Math.sin(ang + sp), x2, y2, Object.assign({}, oo, { roughness: 0.5 }));
    return g;
  }

  text(x, y, str, o = {}) {
    const T = this.T;
    const kind = o.kind ?? 'body';
    const fam = o.font ?? (kind === 'head' ? T.fontHead : kind === 'note' ? T.fontNote : T.fontBody);
    const mul = kind === 'note' ? 1 : T.sizeMul;
    const t = el('text', {
      x, y, 'font-family': fam, 'font-size': (o.size ?? 44) * mul,
      'font-weight': o.weight ?? (kind === 'head' ? T.headWeight : kind === 'note' ? 400 : T.bodyWeight),
      fill: o.fill ?? T.ink, 'text-anchor': o.anchor ?? 'start',
    }, o.parent || this.g);
    if (o.spacing) t.setAttribute('letter-spacing', o.spacing);
    if (o.italic) t.setAttribute('font-style', 'italic');
    if (o.halo) { t.setAttribute('stroke', T.bg); t.setAttribute('stroke-width', o.halo === true ? 10 : o.halo); t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke-linejoin', 'round'); }
    t.textContent = str;
    t.dataset.kind = kind;
    return t;
  }

  // ---------- animation ----------
  _abs(at) { return this.t0 + at; }

  draw(node, at, dur, o = {}) {
    const paths = node.tagName === 'path' ? [node] : Array.from(node.querySelectorAll('path'));
    const strokes = paths.filter((p) => !p.dataset.fill);
    const fills = paths.filter((p) => p.dataset.fill);
    fills.forEach((f) => { gsap.set(f, { opacity: 0 }); this.tl.to(f, { opacity: 1, duration: Math.min(0.5, dur), ease: 'power1.out' }, this._abs(at + dur * 0.5)); });
    const lens = strokes.map((p) => p.getTotalLength());
    const total = lens.reduce((a, b) => a + b, 0) || 1;
    let t = at;
    strokes.forEach((p, i) => {
      const L = lens[i] + 2, d = Math.max(0.02, dur * lens[i] / total);
      p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.style.visibility = 'hidden';
      this.tl.set(p, { visibility: 'inherit' }, this._abs(t));
      this.tl.to(p, { strokeDashoffset: 0, duration: d, ease: 'none' }, this._abs(t));
      if (this.T.hand && o.hand !== false) {
        const m = p.getCTM(), s = this.svg.getCTM().inverse();
        const mm = s.multiply(m);
        this.pen.push({
          t0: this._abs(t), t1: this._abs(t + d), color: p.getAttribute('stroke'),
          fn: (q) => { const pt = p.getPointAtLength(q * lens[i]); return { x: pt.x * mm.a + pt.y * mm.c + mm.e, y: pt.x * mm.b + pt.y * mm.d + mm.f }; },
        });
      }
      t += d;
    });
    return at + dur;
  }

  // text reveal: handwriting wipe (whiteboard) or rise+fade (others)
  write(t, at, dur, o = {}) {
    const T = this.T;
    if (!T.rough || t.dataset.kind === 'note' || o.fade) {
      gsap.set(t, { opacity: 0, y: o.rise ?? 14 });
      this.tl.to(t, { opacity: 1, y: 0, duration: Math.min(dur, 0.6), ease: 'power2.out' }, this._abs(at));
      return at + dur;
    }
    const bb = t.getBBox();
    const id = 'clip' + (++uid);
    const cp = el('clipPath', { id }, this.defs);
    const pad = 14;
    const r = el('rect', { x: bb.x - pad, y: bb.y - pad, width: 0.01, height: bb.height + pad * 2 }, cp);
    t.setAttribute('clip-path', `url(#${id})`);
    this.tl.to(r, { attr: { width: bb.width + pad * 2 }, duration: dur, ease: 'none' }, this._abs(at));
    if (T.hand && o.hand !== false) {
      const waves = Math.max(2, Math.round(bb.width / 38));
      const mm = this.svg.getCTM().inverse().multiply(t.getCTM());
      this.pen.push({
        t0: this._abs(at), t1: this._abs(at + dur), color: t.getAttribute('fill'),
        fn: (q) => {
          const lx = bb.x + q * bb.width, ly = bb.y + bb.height * 0.62 + Math.sin(q * waves * Math.PI * 2) * bb.height * 0.13;
          return { x: lx * mm.a + ly * mm.c + mm.e, y: lx * mm.b + ly * mm.d + mm.f };
        },
      });
    }
    return at + dur;
  }

  // write at a natural handwriting pace (chars per second); returns end time
  say(t, at, o = {}) {
    const n = (t.textContent || '').length;
    const dur = Math.max(0.22, n / (o.cps ?? 30));
    return this.write(t, at, Math.min(dur, o.max ?? 2.2), o);
  }
  // hand-drawn underline beneath a text node
  underline(t, at, o = {}) {
    const bb = t.getBBox();
    const y = bb.y + bb.height * 0.93 + (o.dy ?? 0);
    const d = `M${bb.x - 4} ${y} C${bb.x + bb.width * 0.3} ${y + 9}, ${bb.x + bb.width * 0.65} ${y - 8}, ${bb.x + bb.width + 6} ${y + 2}`;
    const u = this.path(d, { stroke: o.stroke ?? this.T.blue, strokeWidth: o.strokeWidth ?? this.T.stroke + 1, roughness: 0.9, parent: t.parentNode });
    this.draw(u, at, o.dur ?? 0.4);
    return u;
  }

  fade(node, at, dur = 0.5, o = {}) {
    gsap.set(node, { opacity: 0 });
    this.tl.to(node, { opacity: o.to ?? 1, duration: dur, ease: 'power1.out' }, this._abs(at));
    return at + dur;
  }
  pop(node, at, dur = 0.45, o = {}) {
    gsap.set(node, { opacity: 0, scale: o.from ?? 0.6, transformOrigin: o.origin ?? '50% 50%' });
    this.tl.to(node, { opacity: 1, scale: 1, duration: dur, ease: 'back.out(1.8)' }, this._abs(at));
    return at + dur;
  }
  to(node, vars, at) { this.tl.to(node, vars, this._abs(at)); }
  fromTo(node, a, b, at) { this.tl.fromTo(node, a, b, this._abs(at)); }
  hide(node, at, dur = 0.3) { this.tl.to(node, { opacity: 0, duration: dur, ease: 'power1.in' }, this._abs(at)); }

  // count a number up inside a text node
  count(t, from, to, at, dur, fmt = (v) => v.toFixed(0)) {
    const o = { v: from };
    t.textContent = fmt(from);
    this.tl.to(o, { v: to, duration: dur, ease: 'power2.out', onUpdate: () => { t.textContent = fmt(o.v); } }, this._abs(at));
  }

  // ---------- the hand ----------
  _buildHand() {
    const g = el('g', { id: 'hand' }, this.handLayer);
    const inner = el('g', { transform: 'scale(0.84) rotate(37)' }, g);
    const skin = '#f0c4a0', skinD = '#d9a47c', line = '#4a3426';
    const st = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
    // sleeve + wrist (behind everything)
    el('path', Object.assign({ d: 'M318 52 L372 -34 L2796 1058 L2724 1306 Z', fill: '#2c3e5c' }, st), inner);
    el('path', Object.assign({ d: 'M300 44 L362 -44 L404 -22 L340 70 Z', fill: '#e9edf3' }, st), inner);
    // back of hand
    el('path', Object.assign({ d: 'M176 -30 C226 -62 300 -58 352 -30 C372 -8 352 56 322 78 C286 100 226 104 188 84 C160 66 150 6 176 -30 Z', fill: skin }, st), inner);
    // curled fingers under the marker
    el('path', Object.assign({ d: 'M150 34 C140 52 150 74 172 80 C196 86 214 74 212 56 C208 40 168 24 150 34 Z', fill: skinD }, st), inner);
    el('path', Object.assign({ d: 'M186 58 C178 76 190 98 214 102 C240 104 256 90 252 72 C246 56 200 46 186 58 Z', fill: skinD }, st), inner);
    // marker body
    this.markerNib = el('path', { d: 'M0 0 L20 -6 L20 6 Z', fill: '#202024', stroke: '#111', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, inner);
    el('path', Object.assign({ d: 'M20 -7 L46 -13 L46 13 L20 7 Z', fill: '#d9dbe0' }, st), inner);
    el('path', Object.assign({ d: 'M46 -15 L330 -15 Q338 -15 338 -7 L338 7 Q338 15 330 15 L46 15 Z', fill: '#f4f5f7' }, st), inner);
    this.markerBand = el('path', { d: 'M62 -15 L104 -15 L104 15 L62 15 Z', fill: '#202024', opacity: 0.92 }, inner);
    this.markerCap = el('path', Object.assign({ d: 'M282 -15 L330 -15 Q338 -15 338 -7 L338 7 Q338 15 330 15 L282 15 Z', fill: '#202024' }, st), inner);
    // thumb (below marker, pointing to tip)
    el('path', Object.assign({ d: 'M236 34 C206 20 150 8 122 10 C104 12 100 32 116 40 C150 54 204 70 232 70 C254 68 256 44 236 34 Z', fill: skin }, st), inner);
    // index finger (over the marker)
    el('path', Object.assign({ d: 'M250 -40 C214 -40 150 -30 112 -22 C92 -18 92 6 112 8 C150 8 216 2 252 -4 C274 -10 272 -38 250 -40 Z', fill: skin }, st), inner);
    el('path', { d: 'M106 -12 C100 -10 100 0 106 2', fill: 'none', stroke: line, 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.55 }, inner);
    this.hand = g;
    g.setAttribute('transform', `translate(${this.REST.x} ${this.REST.y})`);
  }

  _handAt(t) {
    const segs = this.pen, REST = this.REST;
    let cur = null, prev = null, next = null;
    for (const s of segs) {
      if (t >= s.t0 && t <= s.t1) { if (!cur || s.t0 >= cur.t0) cur = s; }
      else if (s.t1 < t) { if (!prev || s.t1 > prev.t1) prev = s; }
      else if (s.t0 > t) { if (!next || s.t0 < next.t0) next = s; }
    }
    const io = gsap.parseEase('power2.inOut');
    if (cur) { const q = (t - cur.t0) / Math.max(1e-6, cur.t1 - cur.t0); return Object.assign(cur.fn(q), { color: cur.color, down: true }); }
    const A = prev ? prev.fn(1) : null, B = next ? next.fn(0) : null;
    const hop = 1.5, leave = 0.5, arrive = 0.55;
    if (prev && next && next.t0 - prev.t1 <= hop) {
      const q = io((t - prev.t1) / (next.t0 - prev.t1));
      const lift = Math.sin(q * Math.PI) * Math.min(60, Math.hypot(B.x - A.x, B.y - A.y) * 0.18);
      return { x: A.x + (B.x - A.x) * q, y: A.y + (B.y - A.y) * q - lift, color: next.color };
    }
    if (next && next.t0 - t <= arrive) {
      const q = gsap.parseEase('power2.out')(1 - (next.t0 - t) / arrive);
      return { x: REST.x + (B.x - REST.x) * q, y: REST.y + (B.y - REST.y) * q, color: next.color };
    }
    if (prev && t - prev.t1 <= leave) {
      const q = gsap.parseEase('power2.in')((t - prev.t1) / leave);
      return { x: A.x + (REST.x - A.x) * q, y: A.y + (REST.y - A.y) * q, color: prev.color };
    }
    return { x: REST.x, y: REST.y };
  }

  finalize() {
    this.pen.sort((a, b) => a.t0 - b.t0);
    this.tl.set({}, {}, this.duration); // pad timeline to full duration
  }

  seek(t) {
    this.tl.time(t, false);
    for (const f of this.tickers) f(t);
    if (this.hand) {
      const p = this._handAt(t);
      const rot = (p.x - this.W / 2) / (this.W / 2) * 4;
      this.hand.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${rot.toFixed(2)})`);
      if (p.color && p.color !== 'none') {
        this.markerNib.setAttribute('fill', p.color); this.markerBand.setAttribute('fill', p.color); this.markerCap.setAttribute('fill', p.color);
      }
    }
  }
}

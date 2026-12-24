// Engine: scenes, narration-synced cues, captions, and small animation helpers.
// Every animation lives on one paused GSAP timeline so any frame can be rendered exactly.

export const $ = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const SVGNS = 'http://www.w3.org/2000/svg';
export const svg = (inner, vb, cls = '', style = '') => $(`<svg class="${cls}" viewBox="${vb}" xmlns="${SVGNS}" style="overflow:visible;${style}">${inner}</svg>`);

const GLYPH = 'M11,2.2 C6.2,0.6 2,3.6 2,9 C2,13.4 4,15.6 4.8,19.6 C5.6,23.8 5.6,31 8.6,31 C11.4,31 10.6,22.4 14,22.4 C17.4,22.4 16.6,31 19.4,31 C22.4,31 22.4,23.8 23.2,19.6 C24,15.6 26,13.4 26,9 C26,3.6 21.8,0.6 17,2.2 C15.2,2.8 12.8,2.8 11,2.2 Z';

/** absolutely position a node inside a scene */
export const P = (el, x, y, extra = '') => { el.style.cssText += `;position:absolute;left:${x}px;top:${y}px;${extra}`; return el; };

/* ───────── text builders ───────── */
/** "line one|line *two*|^accent^" → block of lines; every word is individually maskable. *..* italic, ^..^ accent colour */
export function text(src, cls = 'display md', style = '') {
  let em = false, hi = false;
  const html = src.split('|').map((line) => {
    const ws = line.trim().split(/\s+/).map((tok) => {
      let pre = '', post = '';
      if (tok.startsWith('*')) { em = true; tok = tok.slice(1); }
      if (tok.startsWith('^')) { hi = true; tok = tok.slice(1); }
      let endEm = false, endHi = false;
      if (tok.endsWith('*')) { endEm = true; tok = tok.slice(0, -1); }
      if (tok.endsWith('^')) { endHi = true; tok = tok.slice(0, -1); }
      if (tok.endsWith('*')) { endEm = true; tok = tok.slice(0, -1); }
      if (em) { pre += '<em>'; post = '</em>' + post; }
      const c = hi ? ' hi' : '';
      const out = `<span class="w"><span class="wi${c}">${pre}${tok}${post}</span></span>`;
      if (endEm) em = false; if (endHi) hi = false;
      return out;
    }).join(' ');
    return `<span class="tl" style="display:block">${ws}</span>`;
  }).join('');
  return $(`<div class="${cls}" style="${style}">${html}</div>`);
}

/* ───────── animation helpers (all take the master timeline + an absolute time) ───────── */
export const A = {
  /** masked word reveal with a fixed stagger */
  reveal(tl, el, at, o = {}) {
    const items = el.querySelectorAll('.wi');
    tl.fromTo(items, { yPercent: 134 }, { yPercent: 0, duration: o.dur ?? .75, ease: o.ease ?? 'expo.out', stagger: o.stagger ?? .06 }, at);
    return at + (items.length - 1) * (o.stagger ?? .06) + (o.dur ?? .75);
  },
  /** masked word reveal, each word at its own time (for speech sync) */
  revealAt(tl, el, times, o = {}) {
    const items = [...el.querySelectorAll('.wi')];
    items.forEach((it, i) => {
      const t = times[Math.min(i, times.length - 1)] + (i >= times.length ? (i - times.length + 1) * .08 : 0);
      tl.fromTo(it, { yPercent: 134 }, { yPercent: 0, duration: o.dur ?? .6, ease: 'expo.out' }, Math.max(0, t - (o.lead ?? .1)));
    });
  },
  hide(tl, el, at, o = {}) {
    const items = el.querySelectorAll('.wi');
    tl.to(items, { yPercent: -134, duration: o.dur ?? .4, ease: 'power3.in', stagger: o.stagger ?? .025 }, at);
  },
  pop(tl, el, at, o = {}) { tl.fromTo(el, { scale: o.from ?? .5, autoAlpha: 0, rotation: o.rot ?? 0 }, { scale: 1, autoAlpha: 1, rotation: o.rotTo ?? 0, duration: o.dur ?? .55, ease: o.ease ?? 'back.out(1.8)' }, at); },
  rise(tl, el, at, o = {}) { tl.fromTo(el, { y: o.y ?? 70, x: o.x ?? 0, autoAlpha: 0 }, { y: 0, x: 0, autoAlpha: 1, duration: o.dur ?? .7, ease: o.ease ?? 'expo.out', stagger: o.stagger ?? 0 }, at); },
  fade(tl, el, at, o = {}) { tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: o.to ?? 1, duration: o.dur ?? .5, ease: 'power1.out', stagger: o.stagger ?? 0 }, at); },
  out(tl, el, at, o = {}) { tl.to(el, { y: o.y ?? -40, autoAlpha: 0, scale: o.scale ?? 1, duration: o.dur ?? .35, ease: 'power2.in', stagger: o.stagger ?? 0 }, at); },
  draw(tl, el, at, o = {}) { gsap.set(el, { autoAlpha: 0 }); tl.set(el, { autoAlpha: 1 }, Math.max(0, at - .001));
    tl.fromTo(el, { drawSVG: o.from ?? '0%' }, { drawSVG: o.to ?? '100%', duration: o.dur ?? .6, ease: o.ease ?? 'power2.inOut', stagger: o.stagger ?? 0 }, at); },
  count(tl, el, from, to, at, o = {}) {
    const fmt = o.fmt ?? ((v) => Math.round(v).toLocaleString('en-US')); const s = { v: from };
    el.textContent = fmt(from);
    tl.to(s, { v: to, duration: o.dur ?? 1.2, ease: o.ease ?? 'power2.out', onUpdate: () => { el.textContent = fmt(s.v); } }, at);
  },
  /** gentle endless float between two times */
  float(tl, el, t0, t1, o = {}) {
    const d = o.dur ?? 2.4; const n = Math.max(1, Math.ceil((t1 - t0) / d));
    tl.fromTo(el, { y: o.from ?? 0 }, { y: o.y ?? -12, rotation: o.rot ?? 0, duration: d, ease: 'sine.inOut', yoyo: true, repeat: n }, t0);
  },
  /** slow continuous drift (used for background ornaments and a subtle camera push) */
  drift(tl, el, t0, t1, from, to) { tl.fromTo(el, from, { ...to, duration: Math.max(.1, t1 - t0), ease: 'none' }, t0); },
  shake(tl, el, at, amp = 10) {
    tl.to(el, { keyframes: [{ x: amp, y: -amp * .5, duration: .04 }, { x: -amp * .8, y: amp * .4, duration: .05 }, { x: amp * .5, y: amp * .2, duration: .05 }, { x: 0, y: 0, duration: .08 }] }, at);
  },
};

/* ───────── context ───────── */
export function createContext({ stage, video, timing, series }) {
  const tl = gsap.timeline({ paused: true, defaults: { overwrite: false } });
  const W = timing.words, nw = W.map((w) => norm(w.text));
  const D = timing.duration;
  function find(phrase, nth = 1) {
    const p = phrase.split(/\s+/).map(norm).filter(Boolean); let c = 0;
    for (let i = 0; i <= nw.length - p.length; i++) if (p.every((x, k) => nw[i + k] === x) && ++c === nth) return [i, p.length];
    throw new Error(`[${video.id}] cue not found: "${phrase}" (#${nth})`);
  }
  const cue = (phrase, nth = 1) => W[find(phrase, nth)[0]].s;
  const cueEnd = (phrase, nth = 1) => { const [i, n] = find(phrase, nth); return W[i + n - 1].e; };
  const cues = (phrase, nth = 1) => { const [i, n] = find(phrase, nth); return W.slice(i, i + n).map((w) => w.s); };

  const scenes = [];
  const sfxCues = [];
  const sfx = (name, at, gain = 1) => sfxCues.push({ name, at: +at.toFixed(3), gain });

  /** Declare the visual scenes up front: [{ ids:[script scene ids], theme, in, lead }] */
  function plan(defs) {
    defs.forEach((d, i) => {
      const ids = [].concat(d.ids);
      // a scene is either tied to script scene ids, or starts at an explicit time (`at`, e.g. the end card)
      const a = d.at != null ? { first: d.at } : timing.scenes.find((s) => s.id === ids[0]);
      const b = d.at != null ? { last: D } : timing.scenes.find((s) => s.id === ids[ids.length - 1]);
      if (!a || !b) throw new Error('unknown scene id ' + ids);
      const el = $(`<section class="scene ${d.theme}" style="z-index:${10 + i}"><div class="bg"></div><div class="content"></div></section>`);
      stage.appendChild(el);
      const sc = { el, bg: el.firstChild, content: el.lastChild, theme: d.theme, first: a.first, last: b.last, def: d,
        t0: i === 0 ? 0 : (d.at != null ? d.at : a.first - (d.lead ?? .45)), add(node) { this.content.appendChild(node); return node; } };
      scenes.push(sc);
    });
    scenes.forEach((sc, i) => {
      sc.t1 = i < scenes.length - 1 ? scenes[i + 1].t0 : D;
      header(sc); decor(sc);
      const T = sc.def.in ?? 'up', d = sc.def.inDur ?? .62;
      if (i === 0) { sc.el.style.visibility = 'visible'; }
      else {
        tl.set(sc.el, { visibility: 'visible' }, sc.t0);
        const full = 'inset(0% 0% 0% 0%)';
        const from = { up: 'inset(100% 0% 0% 0%)', down: 'inset(0% 0% 100% 0%)', left: 'inset(0% 0% 0% 100%)', right: 'inset(0% 100% 0% 0%)' }[T];
        if (from) tl.fromTo(sc.el, { clipPath: from }, { clipPath: full, duration: d, ease: 'expo.inOut' }, sc.t0);
        else if (T === 'circle') { const [x, y] = sc.def.origin ?? [540, 960]; tl.fromTo(sc.el, { clipPath: `circle(0% at ${x}px ${y}px)` }, { clipPath: `circle(125% at ${x}px ${y}px)`, duration: d + .15, ease: 'power3.inOut' }, sc.t0); }
        else if (T === 'fade') tl.fromTo(sc.el, { opacity: 0 }, { opacity: 1, duration: d, ease: 'power1.inOut' }, sc.t0);
        if (T !== 'cut' && sc.def.sfx !== false) sfx('whoosh', sc.t0 + .08, .8);
        tl.set(scenes[i - 1].el, { visibility: 'hidden' }, sc.t0 + d + .2);
      }
    });
    return scenes;
  }

  function header(sc) {
    sc.el.appendChild($(`<div class="hdr"><div class="brand"><svg viewBox="0 0 28 33"><path d="${GLYPH}" fill="currentColor"/></svg><span>${series}</span></div><div class="no">Nº ${video.num}</div></div>`));
    sc.el.appendChild($(`<div class="prog"><i></i></div>`));
  }

  function decor(sc) {
    const bg = sc.bg, t0 = sc.t0, t1 = sc.t1 + 1;
    const orb = (x, y, d, color, o = 1) => { const e = $(`<div class="orb" style="left:${x - d / 2}px;top:${y - d / 2}px;width:${d}px;height:${d}px;background:${color};opacity:${o}"></div>`); bg.appendChild(e); return e; };
    if (sc.theme === 'paper') {
      bg.appendChild($('<div class="dots"></div>'));
      const a = orb(930, 420, 760, 'var(--paper-2)'), b = orb(90, 1500, 620, 'var(--paper-2)');
      A.drift(tl, a, t0, t1, { x: 40, y: -20 }, { x: -60, y: 50 }); A.drift(tl, b, t0, t1, { x: -20, y: 30 }, { x: 50, y: -40 });
    } else if (sc.theme === 'myth') {
      const a = orb(940, 300, 900, 'var(--myth-deep)', .55), b = orb(60, 1560, 760, 'var(--myth-deep)', .45);
      A.drift(tl, a, t0, t1, { x: 60, y: -30 }, { x: -70, y: 60 }); A.drift(tl, b, t0, t1, { x: -30, y: 40 }, { x: 60, y: -50 });
    } else if (sc.theme === 'ink' || sc.theme === 'night') {
      const a = orb(880, 520, 980, sc.theme === 'ink' ? '#20224A' : '#101B36', .9), b = orb(120, 1480, 700, sc.theme === 'ink' ? '#1B1D3D' : '#0E1830', .9);
      A.drift(tl, a, t0, t1, { x: 50, y: -40 }, { x: -60, y: 40 }); A.drift(tl, b, t0, t1, { x: -40, y: 20 }, { x: 40, y: -40 });
      bg.appendChild($('<div class="dots" style="opacity:.5"></div>'));
    } else if (sc.theme === 'fact') {
      [520, 820, 1120, 1420].forEach((d, k) => { const e = $(`<div class="rings" style="left:${540 - d / 2}px;top:${760 - d / 2}px;width:${d}px;height:${d}px;opacity:${.9 - k * .16}"></div>`); bg.appendChild(e);
        A.drift(tl, e, t0, t1, { scale: 1 }, { scale: 1.12 }); });
      orb(960, 1620, 700, 'var(--fact-deep)', .6);
    } else if (sc.theme === 'sepia') {
      const a = orb(900, 380, 820, '#DCCBA5', .9), b = orb(120, 1540, 640, '#DCCBA5', .8);
      A.drift(tl, a, t0, t1, { x: 40, y: -20 }, { x: -50, y: 40 }); A.drift(tl, b, t0, t1, { x: -20, y: 20 }, { x: 40, y: -30 });
    }
  }

  /* captions ------------------------------------------------------------- */
  const caps = $('<div id="caps"></div>');
  const chunks = [];
  function buildCaptions() {
    const pretty = (s) => s.replace(/^"/, '“').replace(/"$/, '”').replace(/"/g, '”').replace(/'/g, '’').replace(/\.\.\./g, '…');
    let cur = null;
    const MAX = 22;
    W.forEach((w, i) => {
      const prev = W[i - 1];
      const txt = pretty(w.text);
      const brk = !cur || w.scene !== prev.scene || (cur.len + 1 + txt.length > MAX) || /[.?!…:]["”]?$/.test(prev.text) || (/[,—]$/.test(prev.text) && cur.len >= 12) || (w.s - prev.e > .42);
      if (brk) { cur = { words: [], len: 0 }; chunks.push(cur); }
      cur.words.push({ ...w, txt }); cur.len += (cur.len ? 1 : 0) + txt.length;
    });
    // avoid orphan single short words: merge into previous chunk when it fits and belongs to the same sentence
    for (let i = chunks.length - 1; i > 0; i--) {
      const c = chunks[i], p = chunks[i - 1];
      if (c.words.length === 1 && c.words[0].scene === p.words[0].scene && !/[.?!…:]["”]?$/.test(p.words[p.words.length - 1].text) && p.len + 1 + c.len <= MAX + 6) {
        p.words.push(...c.words); p.len += 1 + c.len; chunks.splice(i, 1);
      }
    }
    chunks.forEach((c, i) => {
      c.s = c.words[0].s - .08; const next = chunks[i + 1];
      c.e = next ? Math.min(next.words[0].s - .08, c.words[c.words.length - 1].e + .55) : c.words[c.words.length - 1].e + .5;
      c.el = $(`<div class="cap">${c.words.map((w) => `<span>${w.txt}</span>`).join(' ')}</div>`);
      c.spans = [...c.el.children];
      caps.appendChild(c.el);
    });
    stage.appendChild(caps);
  }
  let lastChunk = null;
  function drawCaptions(t) {
    const c = chunks.find((k) => t >= k.s && t < k.e) || null;
    if (c !== lastChunk) { if (lastChunk) lastChunk.el.style.display = 'none'; if (c) c.el.style.display = 'block'; lastChunk = c; }
    if (!c) return;
    const a = Math.min(1, (t - c.s) / .12), eo = 1 - Math.pow(1 - a, 3);
    c.el.style.opacity = eo; c.el.style.transform = `translateY(${(1 - eo) * 16}px) scale(${.94 + .06 * eo})`;
    c.words.forEach((w, i) => {
      const sp = c.spans[i], nxt = c.words[i + 1];
      const now = t >= w.s - .03 && (!nxt || t < nxt.s - .03);
      sp.className = now ? 'now' : (t >= w.s - .03 ? 'said' : '');
      const k = Math.max(0, Math.min(1, (t - (w.s - .03)) / .16));
      sp.style.transform = now ? `scale(${1 + .05 * Math.sin(Math.PI * k)}) translateY(${-4 * Math.sin(Math.PI * k)}px)` : '';
    });
  }

  /* film grain (static, deterministic) ------------------------------------ */
  function grain() {
    const c = document.createElement('canvas'); c.width = 540; c.height = 960; const g = c.getContext('2d');
    const img = g.createImageData(540, 960); const r = rng(1234);
    for (let i = 0; i < img.data.length; i += 4) { const v = 226 + r() * 29; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0);
    stage.appendChild($(`<div class="grain" style="background:url(${c.toDataURL('image/png')}) 0 0/1080px 1920px"></div>`));
    stage.appendChild($('<div class="vignette"></div>'));
  }

  function finish() {
    buildCaptions(); grain();
    tl.set({}, {}, D);              // pad the timeline to the full duration
    stage.querySelectorAll('.prog i').forEach((p) => tl.fromTo(p, { width: '0%' }, { width: '100%', duration: D, ease: 'none' }, 0));
  }
  function seek(t) { tl.time(Math.max(1e-4, Math.min(D, t)), false); drawCaptions(t); }

  return { tl, video, timing, D, stage, cue, cueEnd, cues, plan, sfx, sfxCues, finish, seek, scenes };
}

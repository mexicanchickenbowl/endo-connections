// Tooth cross-section illustration (lower molar, two roots) + small icon variants.
// Coordinates live in a 600 × 820 box. Everything is plain SVG so it can be animated part by part.
import { $, rng } from './lib.js';

export const OUTER = 'M138,330 C118,300 104,262 112,222 C120,170 136,112 172,96 C208,82 236,120 262,134 C282,144 318,144 338,134 C364,120 392,82 428,96 C464,112 480,170 488,222 C496,262 482,300 462,330 C470,420 458,560 440,690 C434,730 412,752 398,728 C380,650 356,520 300,440 C244,520 220,650 202,728 C188,752 166,730 160,690 C142,560 130,420 138,330 Z';
// enamel cap = crown outline down to the cemento-enamel junction, with the dentin boundary underneath
export const ENAMEL = 'M138,330 C118,300 104,262 112,222 C120,170 136,112 172,96 C208,82 236,120 262,134 C282,144 318,144 338,134 C364,120 392,82 428,96 C464,112 480,170 488,222 C496,262 482,300 462,330 C462,300 458,262 448,226 C438,186 424,150 404,142 C380,134 362,166 338,176 C316,184 284,184 262,176 C238,166 220,134 196,142 C176,150 162,186 152,226 C142,262 138,300 138,330 Z';
export const DEJ = 'M138,330 C138,300 142,262 152,226 C162,186 176,150 196,142 C220,134 238,166 262,176 C284,184 316,184 338,176 C362,166 380,134 404,142 C424,150 438,186 448,226 C458,262 462,300 462,330';
export const PULP = 'M214,262 C206,240 202,222 208,214 C220,212 240,236 264,244 C286,250 314,250 336,244 C360,236 380,212 392,214 C398,222 394,240 386,262 C396,298 392,334 384,356 C402,460 414,600 412,712 L403,722 C398,600 372,474 330,376 C316,366 284,366 270,376 C228,474 202,600 197,722 L188,712 C186,600 198,460 216,356 C208,334 204,298 214,262 Z';
export const APEX = { l: [182, 742], r: [418, 742] };
// a tiny whole-tooth glyph used in the header and in icon rows
export const GLYPH = 'M11,2.2 C6.2,0.6 2,3.6 2,9 C2,13.4 4,15.6 4.8,19.6 C5.6,23.8 5.6,31 8.6,31 C11.4,31 10.6,22.4 14,22.4 C17.4,22.4 16.6,31 19.4,31 C22.4,31 22.4,23.8 23.2,19.6 C24,15.6 26,13.4 26,9 C26,3.6 21.8,0.6 17,2.2 C15.2,2.8 12.8,2.8 11,2.2 Z';

let uid = 0;

/** Full cross-section. opts: { jaw: true|false, xr: bool } */
export function tooth(opts = {}) {
  const id = 't' + (++uid);
  const jaw = opts.jaw !== false;
  const r = rng(7 + uid);
  let cells = '';
  if (jaw) {
    for (let i = 0; i < 46; i++) {
      const x = 52 + r() * 496, y = 420 + r() * 350;
      cells += `<ellipse class="bonecell" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(9 + r() * 12).toFixed(0)}" ry="${(6 + r() * 9).toFixed(0)}" transform="rotate(${(r() * 90 - 45).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`;
    }
  }
  const el = $(`
<svg class="tooth ${opts.xr ? 'xr' : ''}" viewBox="0 0 600 820" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="${id}-bone"><rect x="0" y="392" width="600" height="440"/></clipPath>
    <clipPath id="${id}-toothclip"><path d="${OUTER}"/></clipPath>
    <clipPath id="${id}-pulpclip"><rect class="pulpwipe" x="150" y="200" width="300" height="540"/></clipPath>
    <clipPath id="${id}-gpclip"><rect class="gpwipe" x="150" y="740" width="300" height="0"/></clipPath>
    <radialGradient id="${id}-les"><stop offset="0" stop-color="#7E241C" stop-opacity=".95"/><stop offset=".62" stop-color="#9B3B2E" stop-opacity=".85"/><stop offset="1" stop-color="#9B3B2E" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}-lesx"><stop offset="0" stop-color="#0C0F14" stop-opacity="1"/><stop offset=".6" stop-color="#151920" stop-opacity=".9"/><stop offset="1" stop-color="#151920" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}-glow"><stop offset="0" stop-color="#FF3B3B" stop-opacity=".55"/><stop offset="1" stop-color="#FF3B3B" stop-opacity="0"/></radialGradient>
  </defs>
  ${jaw ? `
  <g class="jaw">
    <path class="bone" d="M30,392 L570,392 L570,760 Q570,800 530,800 L70,800 Q30,800 30,760 Z"/>
    <g clip-path="url(#${id}-bone)">${cells}</g>
    <path class="gum" d="M30,404 L30,354 Q30,330 56,330 L108,330 Q134,330 142,310 L458,310 Q466,330 492,330 L544,330 Q570,330 570,354 L570,404 Z"/>
    <path class="pdl" d="${OUTER}" clip-path="url(#${id}-bone)"/>
  </g>` : ''}
  <ellipse class="lesion lesL" cx="${APEX.l[0]}" cy="${APEX.l[1] + 6}" rx="74" ry="66" fill="url(#${id}-${opts.xr ? 'lesx' : 'les'})" style="fill:url(#${id}-${opts.xr ? 'lesx' : 'les'})"/>
  <ellipse class="lesion lesR" cx="${APEX.r[0]}" cy="${APEX.r[1] + 6}" rx="74" ry="66" fill="url(#${id}-${opts.xr ? 'lesx' : 'les'})" style="fill:url(#${id}-${opts.xr ? 'lesx' : 'les'})"/>
  <g class="body">
    <circle class="glow" cx="300" cy="300" r="230" fill="url(#${id}-glow)" opacity="0"/>
    <path class="dentin" d="${OUTER}"/>
    <path class="enamel" d="${ENAMEL}"/>
    <path class="canal" d="${PULP}" fill="#FFF6E2"/>
    <g clip-path="url(#${id}-gpclip)"><path class="gp" d="${PULP}"/></g>
    <g clip-path="url(#${id}-pulpclip)"><path class="pulp" d="${PULP}"/><g class="germs"></g></g>
    <g class="resto" opacity="0">
      <path class="fill" d="M214,262 C206,240 202,222 208,214 C220,212 240,236 264,244 C286,250 314,250 336,244 C360,236 380,212 392,214 C398,222 394,240 386,262 C394,292 392,322 386,348 L214,348 C208,322 206,292 214,262 Z"/>
      <path class="fill" d="M262,134 C282,144 318,144 338,134 C352,150 352,170 338,176 C316,184 284,184 262,176 C248,170 248,150 262,134 Z"/>
      <rect x="262" y="150" width="76" height="100" class="fill"/>
    </g>
    <path class="o inner" d="${DEJ}" style="stroke-width:4;opacity:.55"/>
    <path class="o inner pulpline" d="${PULP}" style="stroke-width:4;opacity:.7"/>
    <path class="o outline" d="${OUTER}"/>
  </g>
</svg>`);
  const q = (s) => el.querySelector(s), qa = (s) => [...el.querySelectorAll(s)];
  const api = {
    el, q, qa, id,
    /** pulp turns hot red and throbs between t0 and t1 */
    inflame(tl, at, until) {
      tl.to(q('.pulp'), { fill: '#E6212F', duration: .5, ease: 'power2.out' }, at);
      tl.to(q('.glow'), { opacity: 1, duration: .5 }, at);
      const n = Math.max(1, Math.round((until - at) / 0.62));
      tl.fromTo(q('.glow'), { scale: .86, svgOrigin: '300 300' }, { scale: 1.1, duration: .31, ease: 'sine.inOut', yoyo: true, repeat: n * 2 - 1 }, at);
      tl.to(q('.glow'), { opacity: 0, duration: .4 }, until);
    },
    /** nerve dies: grey pulp */
    die(tl, at, dur = 1.1) { tl.to(q('.pulp'), { fill: '#7A6E66', duration: dur, ease: 'power1.inOut' }, at); tl.to(q('.glow'), { opacity: 0, duration: .4, overwrite: 'auto' }, at); },
    /** infection at a root tip. side 'l' | 'r' | 'both' */
    lesion(tl, at, side = 'both', scale = 1, dur = 1.6) {
      const els = side === 'both' ? qa('.lesion') : [q(side === 'l' ? '.lesL' : '.lesR')];
      els.forEach((e) => { const cx = e.getAttribute('cx'), cy = e.getAttribute('cy');
        tl.fromTo(e, { opacity: 0, scale: .1, svgOrigin: `${cx} ${cy}` }, { opacity: 1, scale, duration: dur, ease: 'power2.out' }, at); });
    },
    heal(tl, at, dur = 1.4) { qa('.lesion').forEach((e) => tl.to(e, { opacity: 0, scale: .2, duration: dur, ease: 'power2.inOut' }, at)); },
    /** remove the pulp tissue from the top down, leaving clean canals */
    clean(tl, at, dur = 1.2) { tl.to(q('.pulpwipe'), { attr: { y: 740, height: 0 }, duration: dur, ease: 'power2.inOut' }, at); tl.to(q('.pulpline'), { opacity: .35, duration: .3 }, at); },
    /** fill canals from the tip upward, then place the filling */
    obturate(tl, at, dur = 1.1) {
      tl.to(q('.gpwipe'), { attr: { y: 340, height: 400 }, duration: dur, ease: 'power2.inOut' }, at);
      tl.to(q('.resto'), { opacity: 1, duration: .45, ease: 'power2.out' }, at + dur - .15);
    },
    /** scatter bacteria inside the canal space */
    germs(tl, at, n = 14, stagger = .06) {
      const g = q('.germs'); const rr = rng(31 + n);
      const spots = [];
      for (let i = 0; i < n; i++) {
        const side = i % 2 ? 1 : -1, k = rr();
        const y = 250 + k * 440;
        const cx = y < 350 ? 300 + (rr() - .5) * 150 : 300 + side * (70 + (y - 350) / 370 * 46) + (rr() - .5) * 10;
        spots.push([cx, y, 9 + rr() * 5]);
      }
      spots.forEach(([cx, cy, r], i) => {
        const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('class', 'germ'); c.setAttribute('cx', cx.toFixed(1)); c.setAttribute('cy', cy.toFixed(1)); c.setAttribute('r', r.toFixed(1));
        g.appendChild(c);
        tl.fromTo(c, { scale: 0, svgOrigin: `${cx.toFixed(1)} ${cy.toFixed(1)}` }, { scale: 1, duration: .4, ease: 'back.out(2.4)' }, at + i * stagger);
      });
      return [...g.children];
    },
  };
  return api;
}

/** Simple whole tooth (no anatomy) for rows / icons. */
export function miniTooth(cls = '') {
  return $(`<svg class="tooth mini ${cls}" viewBox="90 80 420 690" xmlns="http://www.w3.org/2000/svg">
    <path class="dentin" d="${OUTER}"/><path class="enamel" d="${ENAMEL}"/>
    <path class="o inner" d="${DEJ}" style="stroke-width:5;opacity:.4"/><path class="o outline" d="${OUTER}" style="stroke-width:10"/></svg>`);
}

export const glyph = (color = 'currentColor') => `<svg viewBox="0 0 28 33"><path d="${GLYPH}" fill="${color}"/></svg>`;

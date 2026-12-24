// Myth Nº 3 — "Just pull the tooth instead."
import { $, P, A, text, svg } from '../lib.js';
import { miniTooth } from '../tooth.js';
import { kicker, cite, chip, tag, overlay, path, icons, box, hookQuote, pivotStamp, truthCard, endCard } from '../kit.js';

const INK = '#15162B';
const IMPLANT = `<svg viewBox="0 0 200 250" style="overflow:visible">
  <path d="M80,122 L120,122 L112,226 Q100,240 88,226 Z" fill="#C3CCD9" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M79,144 L121,137 M80,165 L120,158 M82,186 L118,179 M84,207 L116,200" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <path d="M78,98 L122,98 L117,124 L83,124 Z" fill="#8F9BAE" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M52,98 C38,72 42,34 70,28 C86,24 92,40 100,40 C108,40 114,24 130,28 C158,34 162,72 148,98 Q100,110 52,98 Z" fill="#FFFDF8" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
</svg>`;
const BRIDGE = `<svg viewBox="0 0 300 250" style="overflow:visible">
  <path d="M42,94 C44,150 52,206 62,226 Q72,238 80,222 C90,180 98,140 102,94 Z" fill="#F3D9A4" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M198,94 C202,140 210,180 220,222 Q228,238 238,226 C248,206 256,150 258,94 Z" fill="#F3D9A4" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M28,100 C16,74 20,36 48,30 C62,26 66,40 74,40 C82,40 88,26 100,30 C110,33 110,44 115,44 C120,44 122,32 136,30 C146,28 150,40 158,40 C166,40 172,28 184,30 C196,32 197,44 201,44 C206,44 208,33 220,30 C232,26 236,40 244,40 C252,40 258,26 270,32 C288,40 286,76 272,100 Q150,114 28,100 Z" fill="#FFFDF8" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
  <path d="M113,50 L113,102 M188,50 L188,102" stroke="${INK}" stroke-width="5" opacity=".35" stroke-linecap="round"/>
</svg>`;

export default function build(ctx) {
  const { tl, cue, cues, timing } = ctx;
  const BIG = 'Just pull|the tooth.”', PRE = '“Why go through|a root canal?';
  const [s1, s2, s3, s4, s5, s6, s7, s8] = ctx.plan([
    { ids: 'hook', theme: 'myth' },
    { ids: 'pivot', theme: 'paper', in: 'up' },
    { ids: 'gap', theme: 'paper', in: 'left' },
    { ids: 'replace', theme: 'ink', in: 'up' },
    { ids: 'stat', theme: 'paper', in: 'up' },
    { ids: 'compare', theme: 'ink', in: 'left' },
    { ids: ['truth', 'cta'], theme: 'fact', in: 'circle', origin: [540, 820] },
    { at: timing.voEnd + .2, theme: 'paper', in: 'up' },
  ]);

  /* 1 — hook ------------------------------------------------------------------------ */
  {
    const pre = s1.add(P(text(PRE, 'display lg'), 72, 396));
    A.revealAt(tl, pre, cues('Why go through a root canal'), { lead: .14, dur: .5 });
    hookQuote(ctx, s1, { kicker: 'The myth', lines: BIG, y: 650, sync: cues('Just pull the tooth') });
    // a tooth, yanked on "pull"
    const m = miniTooth(); s1.add(P(m, 700, 1040, 'width:190px'));
    const cP = cue('pull the tooth');
    tl.fromTo(m, { y: 90, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .5, ease: 'back.out(1.6)' }, cue('Just pull') - .25);
    tl.to(m, { y: -70, rotation: 16, duration: .32, ease: 'back.out(2.2)' }, cP + .02);
    A.float(tl, m, cP + .5, s1.t1 + 1, { from: -70, y: -84, dur: 1.1 });
    const ov = overlay(s1);
    [[690, 1250, -26], [760, 1290, 0], [860, 1262, 24]].forEach(([x, y, dx], i) => { const l = path(ov, `M${x},${y} l${dx * .5},${34}`, 'press'); l.style.stroke = 'var(--paper)'; l.style.strokeWidth = 9; A.draw(tl, l, cP + .08 + i * .04, { dur: .2 }); tl.to(l, { autoAlpha: 0, duration: .4 }, cP + .9); });
    ctx.sfx('pop', cP + .02, .8);
  }

  /* 2 — pivot ------------------------------------------------------------------------ */
  {
    const pre = s2.add(P(text(PRE, 'display lg ghost'), 72, 396));
    const c1 = cues('It sounds simpler'), c2 = cues("Usually it isn't");
    pivotStamp(ctx, s2, {
      lines: BIG, y: 650, strikeAt: c2[0] - .1, stampAt: c2[2] + .08, stampX: 400,
      follow: 'It *sounds* simpler.|Usually, it isn’t.', followSync: [...c1, ...c2],
    });
  }

  /* 3 — what pulling a tooth leaves behind --------------------------------------------- */
  {
    const sc = s3, T = sc.t0;
    const k = sc.add(P(kicker('What happens next', 'red'), 72, 290)); A.rise(tl, k, T + .35, { y: 20 });
    const h = sc.add(P(text('Pulling a tooth|*leaves a gap.*', 'display md'), 72, 372));
    A.revealAt(tl, h, cues('Pulling a tooth leaves a gap'), { lead: .12 });

    // jaw strip with five teeth
    const TW = 168, STEP = 192, TOP = 640, GY = 734, BY = 1010, XG = 72 + 2 * STEP + TW / 2;
    const edge = (hh) => `M52,${GY} L${XG - 176},${GY} C${XG - 84},${GY} ${XG - 92},${GY + hh} ${XG},${GY + hh} C${XG + 92},${GY + hh} ${XG + 84},${GY} ${XG + 176},${GY} L1028,${GY}`;
    const jaw = sc.add(svg('<path class="jb" fill="var(--bone)"/><path class="jg" fill="none" stroke="var(--gum)" stroke-width="48" stroke-linecap="round"/>', '0 0 1080 1920', 'overlay'));
    const jb = jaw.querySelector('.jb'), jg = jaw.querySelector('.jg');
    const setJaw = (hh) => { jb.setAttribute('d', `${edge(hh)} L1028,${BY - 44} Q1028,${BY} 984,${BY} L96,${BY} Q52,${BY} 52,${BY - 44} Z`); jg.setAttribute('d', edge(hh)); };
    setJaw(0);
    A.rise(tl, jaw, T + .25, { y: 90, dur: .8 });
    const sock = miniTooth('socket'); sc.add(P(sock, 72 + 2 * STEP, TOP, `width:${TW}px;clip-path:inset(40% 0 0 0)`)); A.fade(tl, sock, T + .6, { dur: .2 });
    const teeth = [0, 1, 2, 3, 4].map((i) => { const m = miniTooth(); sc.add(P(m, 72 + i * STEP, TOP, `width:${TW}px`)); A.rise(tl, m, T + .3 + i * .04, { y: 90, dur: .8 }); return m; });

    // the extraction
    const cPull = cue('Pulling a tooth') + .22;
    tl.to(teeth[2], { y: -330, rotation: 14, duration: .8, ease: 'power2.in' }, cPull); tl.to(teeth[2], { autoAlpha: 0, duration: .3 }, cPull + .55);
    ctx.sfx('pop', cPull, .7);
    const cGap = cue('a gap');
    const gb = sc.add(P($('<div class="gapbox"></div>'), 72 + 2 * STEP + 4, TOP - 4, `width:${TW - 8}px;height:112px`)); A.pop(tl, gb, cGap, { from: .7, dur: .4 });

    // 1 · neighbours drift
    const cD = cue('Neighboring teeth');
    tl.to(teeth[1], { rotation: 11, x: 16, transformOrigin: '50% 100%', duration: 1.3, ease: 'power1.inOut' }, cD + .1);
    tl.to(teeth[3], { rotation: -11, x: -16, transformOrigin: '50% 100%', duration: 1.3, ease: 'power1.inOut' }, cD + .1);
    const ov = overlay(sc);
    const x1 = 72 + STEP + TW / 2, x3 = 72 + 3 * STEP + TW / 2;
    const a1 = path(ov, `M${x1 - 10},${TOP - 30} Q${x1 + 50},${TOP - 70} ${x1 + 104},${TOP - 32} M${x1 + 78},${TOP - 62} L${x1 + 104},${TOP - 32} L${x1 + 68},${TOP - 26}`, 'bolt');
    const a3 = path(ov, `M${x3 + 10},${TOP - 30} Q${x3 - 50},${TOP - 70} ${x3 - 104},${TOP - 32} M${x3 - 78},${TOP - 62} L${x3 - 104},${TOP - 32} L${x3 - 68},${TOP - 26}`, 'bolt');
    A.draw(tl, [a1, a3], cD + .15, { dur: .5 });
    tl.to(gb, { autoAlpha: 0, duration: .3 }, cD);
    // 2 · bone shrinks
    const cB = cue('The bone underneath'); const o = { h: 0 };
    tl.to(o, { h: 62, duration: 1.7, ease: 'power1.inOut', onUpdate: () => setJaw(o.h) }, cB + .1);
    tl.to(sock, { autoAlpha: 0, duration: 1.2 }, cB + .1);
    const a2 = path(ov, `M${XG},${GY - 96} L${XG},${GY - 22} M${XG - 24},${GY - 48} L${XG},${GY - 22} L${XG + 24},${GY - 48}`, 'bolt'); A.draw(tl, a2, cB + .2, { dur: .5 });
    // list
    [['Neighbors drift', cD], ['Bone starts to shrink', cB], ['Chewing gets harder', cue('And chewing')]].forEach(([label, at], i) => {
      const r = sc.add(P($(`<div class="li"><i>${i + 1}</i>${label}</div>`), 72, 1068 + i * 88)); A.rise(tl, r, at, { x: -40, y: 0, dur: .5 }); ctx.sfx('pop', at, .6);
    });
  }

  /* 4 — replacing it -------------------------------------------------------------------------- */
  {
    const sc = s4, T = sc.t0;
    const k = sc.add(P(kicker('Then what?', 'sun'), 72, 290)); A.rise(tl, k, T + .35, { y: 20 });
    const h = sc.add(P(text('To fill the gap, you|need a *replacement.*', 'display md'), 72, 372));
    const c = cues('To fix that you need a replacement');
    A.revealAt(tl, h, [c[0], c[1], c[1] + .1, c[2], c[3], c[4], c[5], c[6]], { lead: .12 });
    const card = (x, art, w, name, note, at) => {
      const e = sc.add(P($(`<div class="card icard" style="width:440px;height:360px"><div style="width:${w}px">${art}</div><b>${name}</b><small>${note}</small></div>`), x, 590));
      A.pop(tl, e, at, { from: .6, rot: x < 300 ? -5 : 5 }); ctx.sfx('pop', at, .7); return e;
    };
    card(72, IMPLANT, 150, 'Implant', 'surgery + a crown', cue('an implant') + .1);
    card(568, BRIDGE, 232, 'Bridge', 'reshapes neighbor teeth', cue('a bridge') - .05);
    [['More procedures', icons.tools, cue('more procedures')], ['More time', icons.clock, cue('more time')], ['More cost', icons.coin, cue('more cost')]].forEach(([label, ic, at], i) => {
      const e = sc.add(P(chip(label, 'big ' + (i === 2 ? 'sun' : 'line'), `<span style="font-weight:900;font-size:1.2em;line-height:.8;margin-right:-6px">+</span>${ic}`), 72 + i * 70, 1000 + i * 108));
      A.rise(tl, e, at - .05, { x: -60, y: 0, dur: .5 }); ctx.sfx('pop', at - .05, .7);
    });
  }

  /* 5 — saving the tooth works ------------------------------------------------------------------ */
  {
    const sc = s5, T = sc.t0;
    const k = sc.add(P(kicker('Meanwhile', 'green'), 72, 290)); A.rise(tl, k, T + .35, { y: 20 });
    const h = sc.add(P(text('Saving the tooth|*works.*', 'display md'), 72, 372));
    A.revealAt(tl, h, cues('saving the tooth works'), { lead: .12 });
    const cN = cue('1.4 million');
    const n = sc.add(P($('<div class="num" style="font-size:150px;color:var(--ink)">0</div>'), 68, 596));
    A.fade(tl, n, cue('In a study') + .1, { dur: .3 });
    A.count(tl, n, 0, 1462936, cN - .25, { dur: 1.7, ease: 'power3.out' });
    const nl = sc.add(P($('<div class="body" style="font-size:42px">root canal–treated teeth, <span style="color:var(--fg-soft)">one study</span></div>'), 76, 744)); A.rise(tl, nl, cue('root canal treated teeth'), { y: 24 });
    const c97 = cue('97%');
    const big = sc.add(P($('<div class="num" style="font-size:290px;color:var(--fact)">97<span style="font-size:.5em;margin-left:.04em">%</span></div>'), 60, 846));
    A.rise(tl, big, c97 - .12, { y: 70, dur: .6 }); ctx.sfx('ding', c97, .7);
    const lab = sc.add(P(text('still in place|*8 years later*', 'display sm'), 72, 1132));
    A.revealAt(tl, lab, [cue('still in place'), cue('in place'), cue('place eight'), cue('eight years'), cue('years later'), cue('later')], { lead: .1 });
    const g = sc.add(P($(`<div class="dgrid">${'<i></i>'.repeat(100)}</div>`), 632, 872)); const dots = [...g.children];
    A.fade(tl, g, cue('root canal treated teeth') + .3, { dur: .4 });
    dots.slice(0, 97).forEach((d, i) => tl.to(d, { backgroundColor: '#0E7C67', duration: .2 }, c97 + i * .011));
    tl.fromTo(dots.slice(97), { scale: 1 }, { scale: 1.25, duration: .25, yoyo: true, repeat: 1, backgroundColor: 'rgba(21,22,43,.3)' }, c97 + 1.2);
    const ci = sc.add(P(cite('Salehrabi & Rotstein · J Endod 2004;30:846–50'), 72, 1318)); A.fade(tl, ci, cN + .5);
  }

  /* 6 — compared with implants ------------------------------------------------------------------- */
  {
    const sc = s6, T = sc.t0;
    const k = sc.add(P(kicker('Tooth vs. implant', 'sun'), 72, 290)); A.rise(tl, k, T + .35, { y: 20 });
    const h = sc.add(P(text('Compared with|*implants?*', 'display md'), 72, 372));
    A.revealAt(tl, h, [cue('compared with dental'), cue('with dental'), cue('implants')], { lead: .12 });
    const cS = cue('Survival is');
    const m1 = sc.add(P($('<div class="micro" style="font-size:25px">Long-term survival</div>'), 76, 594)); A.fade(tl, m1, cS - .1, { dur: .3 });
    const mt = miniTooth(); mt.style.width = '78px';
    const ca = sc.add(P($('<div class="card hcard" style="width:384px;height:176px"><b>Saved<br>tooth</b></div>'), 72, 640)); ca.insertBefore(mt, ca.firstChild);
    const cb = sc.add(P($(`<div class="card hcard" style="width:384px;height:176px"><div style="width:74px">${IMPLANT}</div><b>Implant</b></div>`), 624, 640));
    A.pop(tl, ca, cS, { from: .6 }); A.pop(tl, cb, cS + .14, { from: .6 }); ctx.sfx('pop', cS, .6);
    const cE = cue('about the same');
    const eq = sc.add(P($('<div class="num" style="font-size:130px;color:var(--sun);width:168px;text-align:center">≈</div>'), 456, 664)); A.pop(tl, eq, cE, { from: .2 });
    const same = sc.add(P(chip('About the same', 'sun mid', icons.check), 0, 846)); same.style.left = (540 - same.getBoundingClientRect().width / 2) + 'px';
    A.pop(tl, same, cE + .25, { from: .6 }); ctx.sfx('ding', cE + .25, .6);
    // follow-up treatment
    const cF = cue('but in one study'), cI = cue('implants needed');
    const m2 = sc.add(P($('<div class="micro" style="font-size:25px">Needed follow-up treatment · one study</div>'), 76, 984)); A.fade(tl, m2, cF, { dur: .3 });
    const row = (y, label, v, color, at) => {
      const l = sc.add(P($(`<div class="label" style="font-size:36px">${label}</div>`), 76, y)); A.fade(tl, l, cF + .15, { dur: .3 });
      const w = v / 17.9 * 690;
      const b = sc.add(P($(`<div class="hbar" style="width:${w}px;background:${color}"></div>`), 72, y + 50)); tl.fromTo(b, { scaleX: 0 }, { scaleX: 1, duration: 1.0, ease: 'expo.out' }, at);
      const val = sc.add(P($(`<div class="hval" style="color:${color}">0%</div>`), 72 + w + 22, y + 46)); A.fade(tl, val, at, { dur: .25 });
      A.count(tl, val, 0, v, at, { dur: .9, fmt: (x) => x.toFixed(1) + '%' });
    };
    row(1030, 'Saved tooth', 3.6, '#35D1AB', cI + .35); row(1156, 'Implant', 17.9, '#FF8A5C', cI);
    ctx.sfx('pop', cI, .6);
    const ci = sc.add(P(cite('Iqbal & Kim, IJOMI 2007 · Doyle et al., J Endod 2006'), 72, 1318)); A.fade(tl, ci, cS + .6);
  }

  /* 7 — truth + call to action -------------------------------------------------------------------- */
  {
    const sc = s7;
    const { block, k, u } = truthCard(ctx, sc, {
      lines: 'Implants are great|when a tooth|can’t be saved.', cls: 'lg',
      sync: [cue('Implants are a great'), cue('are a great'), cue('great option'), cue('when a tooth'), cue('a tooth can\'t'), cue("tooth can't"), cue("can't be saved"), cue('be saved'), cue('saved')],
      punch: 'But nothing|works like|^your own tooth.^', punchCls: 'xl',
      punchSync: [cue('But nothing'), cue('nothing works'), cue('works quite'), cue('like your own'), cue('your own tooth'), cue('own tooth'), cue('tooth', 9)],
    });
    const cC = cue('So before you');
    A.out(tl, [block, ...u, k], cC - .42, { y: -60, dur: .32, stagger: .03 });
    const mt = miniTooth(); sc.add(P(mt, 72, 300, 'width:128px')); A.pop(tl, mt, cC - .1, { from: .3, rot: -20 }); A.float(tl, mt, cC + .5, sc.t1, { y: -10, rot: 5, dur: 2 });
    const q = sc.add(P(text('Before you|pull it…', 'display lg'), 72, 560)); A.revealAt(tl, q, [cue('before you pull'), cue('you pull it'), cue('pull it'), cue('it ask')], { lead: .12 });
    const d = sc.add(P(text('^Ask if it can|be saved.^', 'display xl'), 72, 820)); A.revealAt(tl, d, cues('ask if it can be saved'), { lead: .1 });
    const a = sc.add(P(chip('Ask your dentist or endodontist', 'sun mid', icons.arrow), 72, 1160)); A.pop(tl, a, cue('be saved', 2) + .3, { from: .6 }); ctx.sfx('pop', cue('be saved', 2) + .3, .6);
  }

  /* 8 — end card ------------------------------------------------------------------------------------ */
  endCard(ctx, s8, { myth: 'Just pull the tooth instead.', sources: ['Salehrabi & Rotstein, J Endod 2004', 'Iqbal & Kim, Int J Oral Maxillofac Implants 2007', 'Doyle et al., J Endod 2006'] });
}

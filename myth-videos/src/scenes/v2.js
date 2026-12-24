// Myth Nº 2 — "Root canals make you sick."
import { $, P, A, text } from '../lib.js';
import { tooth, miniTooth } from '../tooth.js';
import { kicker, cite, chip, tag, overlay, path, icons, person, box, hookQuote, pivotStamp, truthCard, endCard } from '../kit.js';

export default function build(ctx) {
  const { tl, cue, cues, timing } = ctx;
  const QUOTE = '“Root canals|cause|disease.”';
  const [s1, s2, s3, s4, s5, s6, s7, s8] = ctx.plan([
    { ids: 'hook', theme: 'myth' },
    { ids: 'pivot', theme: 'paper', in: 'up' },
    { ids: 'origin', theme: 'sepia', in: 'left' },
    { ids: 'retest', theme: 'paper', in: 'left' },
    { ids: 'verdict', theme: 'ink', in: 'up' },
    { ids: 'real', theme: 'paper', in: 'up' },
    { ids: ['truth', 'cta'], theme: 'fact', in: 'circle', origin: [540, 820] },
    { at: timing.voEnd + .2, theme: 'paper', in: 'up' },
  ]);

  /* 1 — hook: the claim, as seen online -------------------------------------- */
  {
    const cRoot = cue('root canals cause');
    hookQuote(ctx, s1, {
      kicker: 'The myth', lines: QUOTE, size: 'xl', sync: [cRoot, cRoot + .14, cue('cause disease'), cue('disease in')],
      clearAt: cRoot - .36,
      bubbles: [
        { t: 0, x: 84, y: 450, rot: -3, text: '“They don’t want you to know…”' },
        { t: .6, x: 500, y: 660, rot: 3, text: '“Toxic teeth?!”', r: 1 },
        { t: 1.15, x: 120, y: 860, rot: -2, text: '“Share before it’s deleted!”' },
      ],
    });
    const sub = s1.add(P($('<div class="body soft" style="font-size:44px">…in the rest of your body</div>'), 78, 852)); A.rise(tl, sub, cue('in the rest'), { y: 30 });
    [['Heart disease', icons.heart, cue('Heart disease')], ['Arthritis', icons.joint, cue('Arthritis')], ['Even cancer', icons.cell, cue('Even cancer')]].forEach(([label, ic, t], i) => {
      const c = s1.add(P(chip(label, 'big', ic), 72 + i * 96, 950 + i * 116));
      A.pop(tl, c, t, { from: .5, rot: -8, rotTo: i % 2 ? 1.5 : -1.5 }); ctx.sfx('pop', t, .7);
    });
  }

  /* 2 — pivot ------------------------------------------------------------------ */
  pivotStamp(ctx, s2, {
    lines: QUOTE, size: 'xl', strikeAt: cue('That idea') - .12, stampAt: cue('idea is') + .12,
    follow: 'That idea is|about *100*|*years old.*', followCls: 'lg', followAt: cue('about a hundred') - .12,
  });

  /* 3 — where it came from: the 1920s ---------------------------------------------- */
  {
    const sc = s3, T = sc.t0;
    const k = sc.add(P(kicker('Where it came from'), 72, 290)); A.rise(tl, k, T + .35, { y: 20 });
    const yr = sc.add(P(text('The 1920s', 'display xxl'), 72, 368)); A.revealAt(tl, yr, [cue('In the 1920s'), cue('1920s')], { lead: .15 });
    const por = sc.add(P($(`<div class="portrait"><div class="oval">${person}</div><b>Weston Price</b><small>dentist</small></div>`), 72, 596));
    A.pop(tl, por, cue('a dentist named'), { from: .7, rot: -9, rotTo: -3 }); ctx.sfx('pop', cue('a dentist named'), .6);
    const clip = sc.add(P($('<div class="clip"><div class="mast">The claim</div><div class="head">Treated teeth “leak bacteria”</div><div class="sub">…and make people sick</div></div>'), 404, 610));
    const cClaim = cue('treated teeth leak');
    A.pop(tl, clip, cClaim - .12, { from: .7, rot: 7, rotTo: 2 }); ctx.sfx('pop', cClaim - .12, .6);
    A.fade(tl, clip.querySelector('.sub'), cue('and make people'), { dur: .4 });
    const lab = sc.add(P($('<div class="micro" style="font-size:25px">It was called</div>'), 76, 962)); A.fade(tl, lab, cue('It was called'), { dur: .3 });
    const th = sc.add(P(text('the *“focal infection”*|theory', 'display md'), 72, 1000));
    A.revealAt(tl, th, [cue('the focal'), cue('focal infection'), cue('infection theory'), cue('theory')], { lead: .12 });
    // countless teeth were pulled
    const cTeeth = cue('countless teeth'), cPull = cue('pulled because');
    const N = 8, W = 88, G = 33;
    for (let i = 0; i < N; i++) {
      const x = 76 + i * (W + G), y = 1204;
      const x0 = sc.add(P($(`<div style="width:44px;height:44px;color:var(--accent);opacity:0">${icons.cross.replace('class="icon"', 'class="icon" style="width:44px;height:44px"')}</div>`), x + 22, y + 50));
      const m = miniTooth(); sc.add(P(m, x, y, `width:${W}px`));
      A.rise(tl, m, cTeeth + i * .045, { y: 40, dur: .45 });
      const at = cPull + i * .085;
      tl.to(m, { y: -150, rotation: (i % 2 ? 1 : -1) * (10 + (i * 7) % 12), autoAlpha: 0, duration: .5, ease: 'power2.in' }, at);
      tl.to(x0, { opacity: .85, duration: .25 }, at + .3);
    }
    ctx.sfx('whoosh', cPull + .1, .5);
  }

  /* 4 — then science re-tested it ------------------------------------------------------ */
  {
    const sc = s4, T = sc.t0;
    const k = sc.add(P(kicker('Then science checked', 'green'), 72, 290)); A.rise(tl, k, T + .35, { y: 20 });
    const h1 = sc.add(P(text('Researchers|*repeated* the work.', 'display md'), 72, 372));
    const h2 = sc.add(P(text('The results|*didn’t hold up.*', 'display md'), 72, 372));
    A.revealAt(tl, h1, [cue('researchers repeated'), cue('repeated the work'), cue('the work'), cue('work with')], { lead: .25 });
    const cRes = cue('his results');
    A.hide(tl, h1, cRes - .32); A.revealAt(tl, h2, [cRes, cRes + .2, cue("didn't hold"), cue('hold up'), cue('hold up') + .2], { lead: .1 });

    const X = 96, Y = [650, 870, 1136];
    const line = (y1, y2, at) => { const l = sc.add(P($(`<div class="tline" style="height:${y2 - y1}px"></div>`), X + 21, y1 + 24)); tl.fromTo(l, { scaleY: 0 }, { scaleY: 1, duration: .7, ease: 'power2.inOut' }, at); };
    const node = (y, cls, year, desc, at) => {
      const n = sc.add(P($(`<div class="tnode ${cls}"></div>`), X, y)); A.pop(tl, n, at, { from: 0, dur: .45 });
      const a = sc.add(P($(`<div class="tyear">${year}</div>`), X + 86, y - 12)); A.rise(tl, a, at + .05, { x: -30, y: 0, dur: .5 });
      const b = sc.add(P($(`<div class="tdesc">${desc}</div>`), X + 88, y + 68)); A.rise(tl, b, at + .15, { x: -30, y: 0, dur: .5 });
      ctx.sfx('pop', at, .5);
    };
    const cRe = cue('researchers repeated'), c50 = cue('By the 1950s');
    line(Y[0], Y[1], cRe - .25); line(Y[1], Y[2], c50 - .3);
    node(Y[0], 'red', '1920s', 'The theory spreads', T + .55);
    node(Y[1], '', '1930s–40s', 'Re-tested with better methods', cRe + .3);
    node(Y[2], 'green', '1950s', 'Theory largely abandoned', cue('1950s') - .05);
    const no = sc.add(P(chip('Not reproduced', 'red mid', icons.cross), X + 86, Y[1] + 126)); A.pop(tl, no, cue("didn't hold") + .1, { from: .5, rot: -6 }); ctx.sfx('stamp', cue("didn't hold") + .12, .55);
    const ci = sc.add(P(cite('American Association of Endodontists'), 72, 1318)); A.fade(tl, ci, cRe + 1);
  }

  /* 5 — the verdict today ------------------------------------------------------------------ */
  {
    const sc = s5, T = sc.t0;
    const k = sc.add(P(kicker('The verdict', 'sun'), 72, 290)); A.rise(tl, k, T + .35, { y: 20 });
    const lead = sc.add(P(text('A century later…', 'display sm'), 72, 384)); A.revealAt(tl, lead, cues('A century later'), { lead: .12 });
    const big = sc.add(P(text('^No valid^|scientific|evidence', 'display xxl'), 72, 484));
    const bt = [cue('no valid'), cue('valid scientific'), cue('scientific evidence'), cue('evidence that')];
    A.revealAt(tl, big, bt, { lead: .1 });
    const ov = overlay(sc); const hi = [...big.querySelectorAll('.hi')]; const a = box(sc, hi[0].parentNode), b = box(sc, hi[1].parentNode);
    const u = path(ov, `M${a.x + 6},${b.b - 34} C${a.x + 200},${b.b - 14} ${b.r - 200},${b.b - 16} ${b.r - 6},${b.b - 38}`, 'uline'); A.draw(tl, u, bt[3] + .35, { dur: .45 });
    const c = cues('that a root canal treated tooth causes disease elsewhere in the body');
    const rest = sc.add(P(text('that a root canal–treated|tooth causes disease|elsewhere in the body.', 'display sm'), 72, 1062));
    A.revealAt(tl, rest, [c[0], c[1], c[2], c[3], c[5], c[6], c[7], c[8], c[9], c[10], c[11]], { lead: .1 });
    const ci = sc.add(P(cite('American Association of Endodontists · fact sheet'), 72, 1318)); A.fade(tl, ci, bt[3] + .4);
    ctx.sfx('ding', bt[0] - .04, .6);
  }

  /* 6 — the real risk is the untreated infection ------------------------------------------------ */
  {
    const sc = s6, T = sc.t0;
    const k = sc.add(P(kicker('The real risk', 'red'), 72, 290)); A.rise(tl, k, T + .35, { y: 20 });
    const h1 = sc.add(P(text('What *can* harm|your health?', 'display md'), 72, 372));
    const h2 = sc.add(P(text('An infection|left *untreated.*', 'display md'), 72, 372));
    const h3 = sc.add(P(text('A root canal|*removes* it.', 'display md'), 72, 372));
    A.revealAt(tl, h1, cues('What CAN harm your health'), { lead: .12 });
    const cInf = cue('an infected tooth'), cSp = cue('That infection can spread'), cFix = cue('A root canal is how');
    A.hide(tl, h1, cInf - .32); A.reveal(tl, h2, cInf - .08, { stagger: .09 });
    A.hide(tl, h2, cFix - .32); A.reveal(tl, h3, cFix - .08, { stagger: .09 });

    const TX = 428, TY = 548, S = 580 / 600; const sx = (x) => TX + x * S, sy = (y) => TY + y * S;
    const t = tooth(); sc.add(P(t.el, TX, TY, 'width:580px'));
    A.rise(tl, t.el, T + .3, { y: 120, dur: .9 });
    const ov = overlay(sc);
    t.die(tl, T + .8, .9);
    const germs = t.germs(tl, T + 1.1, 18, .06);
    germs.forEach((g, i) => tl.to(g, { x: (i % 2 ? 5 : -5), y: (i % 3 ? -4 : 4), duration: .7 + (i % 4) * .12, ease: 'sine.inOut', yoyo: true, repeat: 11 }, T + 2 + i * .03));
    t.lesion(tl, cInf, 'both', .85, 1.3);
    const tg1 = sc.add(P(tag('Untreated infection', 'bacteria inside the tooth'), 60, 720));
    const l1 = path(ov, `M${box(sc, tg1).r + 8},${772} C${530},${772} ${560},${sy(300)} ${sx(236)},${sy(300)}`, 'lead');
    A.pop(tl, tg1, cInf + .1, { from: .7 }); A.draw(tl, l1, cInf + .2, { dur: .5 }); ctx.sfx('pop', cInf + .1, .6);
    // "that infection can spread"
    tl.to(t.qa('.lesion'), { scale: 1.32, duration: 1.3, ease: 'power1.inOut' }, cSp);
    [[182, 748], [418, 748]].forEach(([ax, ay]) => [0, .4, .8].forEach((dl) => {
      const r = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); r.setAttribute('cx', sx(ax)); r.setAttribute('cy', sy(ay)); r.setAttribute('r', 70); r.setAttribute('class', 'ring'); ov.appendChild(r);
      tl.fromTo(r, { scale: .5, autoAlpha: 0, svgOrigin: `${sx(ax)} ${sy(ay)}` }, { scale: 1.2, autoAlpha: .9, duration: .5, ease: 'power1.out' }, cSp + dl);
      tl.to(r, { scale: 1.75, autoAlpha: 0, duration: .6, ease: 'power1.in' }, cSp + dl + .5);
    }));
    const tg2 = sc.add(P(tag('It can spread', 'into the bone and beyond'), 60, 1040));
    A.pop(tl, tg2, cSp + .2, { from: .7 }); ctx.sfx('pop', cSp + .2, .6);
    // "a root canal is how it gets removed"
    A.out(tl, [tg1, tg2], cFix - .28, { y: 0, scale: .8, stagger: .04, dur: .25 }); tl.to(l1, { autoAlpha: 0, duration: .25 }, cFix - .25);
    t.clean(tl, cFix - .05, .85); t.heal(tl, cFix + .35, 1.1); t.obturate(tl, cFix + .75, .7);
    const ok = sc.add(P(chip('Source removed', 'green mid', icons.check), 60, 760)); A.pop(tl, ok, cue('gets removed') + .05, { from: .5 }); ctx.sfx('ding', cue('gets removed') + .05, .6);
  }

  /* 7 — truth + call to action ---------------------------------------------------------------- */
  {
    const sc = s7;
    const { block, k, u } = truthCard(ctx, sc, {
      lines: 'The treatment|isn’t the|threat.', sync: "the treatment isn't the threat",
      punch: 'The ^untreated^|^infection^ is.', punchSync: 'The untreated infection is', punchCls: 'xl',
    });
    const cC = cue('If you need');
    A.out(tl, [block, ...u, k], cC - .42, { y: -60, dur: .32, stagger: .03 });
    const ic = sc.add(P($(`<div style="width:170px;height:170px;color:var(--sun)">${icons.shield.replace('class="icon"', 'class="icon" style="width:170px;height:170px" ')}</div>`), 66, 310));
    A.pop(tl, ic, cC - .1, { from: .3, rot: -20 }); A.float(tl, ic, cC + .5, sc.t1, { y: -10, dur: 2 });
    const q = sc.add(P(text('Need a|root canal?', 'display lg'), 72, 530)); A.revealAt(tl, q, cues('need a root canal'), { lead: .12 });
    const d = sc.add(P(text('^Don’t let a|100-year-old myth^|talk you out of it.', 'display lg'), 72, 800));
    A.revealAt(tl, d, cues("don't let a hundred-year-old myth talk you out of it"), { lead: .1 });
    const a = sc.add(P(chip('Talk to your dentist or endodontist', 'sun mid', icons.arrow), 72, 1180)); A.pop(tl, a, cue('out of it') + .25, { from: .6 }); ctx.sfx('pop', cue('out of it') + .25, .6);
  }

  /* 8 — end card ------------------------------------------------------------------------------- */
  endCard(ctx, s8, { myth: 'Root canals make you sick.', sources: ['AAE · Root Canal Safety fact sheet', 'AAE · The focal infection theory'] });
}

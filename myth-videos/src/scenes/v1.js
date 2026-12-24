// Myth Nº 1 — "Root canals are painful."
import { $, P, A, text, svg } from '../lib.js';
import { tooth } from '../tooth.js';
import { kicker, cite, chip, tag, overlay, path, icons, box, hookQuote, pivotStamp, truthCard, endCard, peopleGrid, paint, bars } from '../kit.js';

export default function build(ctx) {
  const { tl, cue, cues, cueEnd, timing } = ctx;
  const QUOTE = '“Nothing|hurts like|a root|canal.”';
  const [s1, s2, s3, s4, s5, s6, s7] = ctx.plan([
    { ids: 'hook', theme: 'myth' },
    { ids: 'pivot', theme: 'paper', in: 'up' },
    { ids: ['cause', 'treat'], theme: 'paper', in: 'left' },
    { ids: 'stat', theme: 'ink', in: 'up' },
    { ids: 'after', theme: 'paper', in: 'up' },
    { ids: ['truth', 'cta'], theme: 'fact', in: 'circle', origin: [540, 820] },
    { at: timing.voEnd + .2, theme: 'paper', in: 'up' },
  ]);

  /* 1 — hook ---------------------------------------------------------------- */
  hookQuote(ctx, s1, {
    kicker: 'The myth', lines: QUOTE, sync: 'nothing hurts like a root canal',
    clearAt: cue('nothing') - .32, attribution: '— what you’ve always heard',
    bubbles: [
      { t: 0, x: 90, y: 450, rot: -4, text: '“It’s the worst.”' },
      { t: .50, x: 560, y: 640, rot: 3, text: '“SO painful.”', r: 1 },
      { t: .92, x: 120, y: 850, rot: 2, text: '“I’d rather do anything else.”' },
      { t: 1.36, x: 470, y: 1060, rot: -3, text: '“Ugh. Root canal.”', r: 1 },
    ],
  });

  /* 2 — pivot --------------------------------------------------------------- */
  pivotStamp(ctx, s2, {
    lines: QUOTE, strikeAt: cue('But') - .02, stampAt: cue('not'),
    follow: 'Here’s what the|*evidence* shows.', followAt: cue('what the evidence') - .15,
  });

  /* 3 — where the pain comes from, then what treatment does ------------------- */
  {
    const sc = s3, T = sc.t0;
    const k1 = sc.add(P(kicker('Where the pain comes from', 'red'), 72, 290));
    const k2 = sc.add(P(kicker('What a root canal does', 'green'), 72, 290));
    A.rise(tl, k1, T + .35, { y: 20 });
    const h1 = sc.add(P(text('The pain usually|*isn’t* the treatment.', 'display md'), 72, 372));
    const h2 = sc.add(P(text('It’s the toothache|that came *before.*', 'display md'), 72, 372));
    const h3 = sc.add(P(text('A root canal|*removes* the cause.', 'display md'), 72, 372));
    A.revealAt(tl, h1, [cue('The pain people'), cue('pain people'), cue('usually'), cue("isn't the"), cue('the treatment'), cue('treatment')], { lead: .12 });
    A.hide(tl, h1, cue("It's the toothache") - .3);
    A.reveal(tl, h2, cue("It's the toothache") - .08, { stagger: .09 });

    // tooth
    const TX = 428, TY = 548, S = 580 / 600; const sx = (x) => TX + x * S, sy = (y) => TY + y * S;
    const t = tooth(); sc.add(P(t.el, TX, TY, 'width:580px'));
    A.rise(tl, t.el, T + .3, { y: 120, dur: .9 });
    A.float(tl, t.el, T + 1.3, sc.t1, { y: -8, dur: 2.6 });
    const ov = overlay(sc);

    // "an inflamed nerve"
    const cNerve = cue('an inflamed nerve');
    t.inflame(tl, cNerve - .1, cue('A root canal removes') + .5);
    const tg1 = sc.add(P(tag('Inflamed nerve', 'the “pulp” inside the tooth'), 60, 800));
    const l1 = path(ov, `M${box(sc, tg1).r + 8},${852} C${540},${852} ${560},${sy(300)} ${sx(232)},${sy(300)}`, 'lead');
    A.pop(tl, tg1, cNerve, { from: .7 }); A.draw(tl, l1, cNerve + .1, { dur: .5 }); ctx.sfx('pop', cNerve, .6);

    // "trapped inside a hard tooth"
    const cHard = cue('trapped inside');
    const tg2 = sc.add(P(tag('Hard, rigid walls'), 60, 650));
    const l2 = path(ov, `M${box(sc, tg2).r + 8},${686} C${440},${686} ${500},${sy(190)} ${sx(126)},${sy(206)}`, 'lead');
    A.pop(tl, tg2, cHard, { from: .7 }); A.draw(tl, l2, cHard + .1, { dur: .5 }); ctx.sfx('pop', cHard, .6);
    tl.to(t.q('.outline'), { strokeWidth: 13, duration: .18, ease: 'power2.out', yoyo: true, repeat: 3 }, cHard + .05);

    // "with nowhere to swell" — pressure arrows inside, pain outside
    const cSwell = cue('with nowhere');
    const tg3 = sc.add(P(tag('Nowhere to swell', 'pressure builds → pain'), 60, 990));
    A.pop(tl, tg3, cSwell + .1, { from: .7 }); ctx.sfx('pop', cSwell + .1, .6);
    const cx = sx(300), cy = sy(300);
    const arrows = [[-1, 0], [1, 0], [-.55, -.83], [.55, -.83]].map(([dx, dy]) => {
      const x1 = cx + dx * 16, y1 = cy + dy * 12 + 14, x2 = cx + dx * 46, y2 = cy + dy * 34 + 14;
      const nx = -dy, ny = dx;
      const a = path(ov, `M${x1},${y1} L${x2},${y2} M${x2 - dx * 13 + nx * 10},${y2 - dy * 13 + ny * 10} L${x2},${y2} L${x2 - dx * 13 - nx * 10},${y2 - dy * 13 - ny * 10}`, 'press');
      tl.fromTo(a, { autoAlpha: 0 }, { autoAlpha: 1, duration: .2 }, cSwell);
      tl.fromTo(a, { x: 0, y: 0 }, { x: dx * 13, y: dy * 10, duration: .26, ease: 'power2.out', yoyo: true, repeat: 9 }, cSwell);
      return a;
    });
    const bolts = [[sx(96), sy(118), -1], [sx(300), sy(52), 0], [sx(504), sy(118), 1]].map(([x, y, d], i) => {
      const b = path(ov, `M${x},${y} l${d * 22 - 12},${-30} l${24},${-6} l${d * 22 - 12},${-32}`, 'bolt');
      tl.fromTo(b, { autoAlpha: 0, scale: .4, svgOrigin: `${x} ${y}` }, { autoAlpha: 1, scale: 1, duration: .22, ease: 'back.out(3)' }, cSwell + .12 + i * .08);
      tl.to(b, { autoAlpha: .25, duration: .2, ease: 'sine.inOut', yoyo: true, repeat: 7 }, cSwell + .5 + i * .07);
      return b;
    });

    // ── treatment phase
    const cTreat = cue('A root canal removes');
    A.hide(tl, h2, cTreat - .32); A.out(tl, k1, cTreat - .3, { y: -20 });
    A.rise(tl, k2, cTreat - .12, { y: 20 });
    A.revealAt(tl, h3, [cTreat, cue('root canal removes'), cue('canal removes'), cue('removes'), cue('that inflamed tissue'), cue('inflamed tissue')], { lead: .1 });
    A.out(tl, [tg1, tg2, tg3], cTreat - .28, { y: 0, scale: .8, stagger: .04, dur: .25 });
    tl.to([l1, l2, ...arrows, ...bolts], { autoAlpha: 0, duration: .25, overwrite: 'auto' }, cTreat - .25);
    t.clean(tl, cue('removes') - .05, 1.25);
    tl.to(t.q('.glow'), { opacity: 0, duration: .5, overwrite: 'auto' }, cue('removes') + .2);
    t.obturate(tl, cue('removes') + 1.3, 1.0);
    ctx.sfx('ding', cue('removes') + 2.25, .5);

    // "modern numbing" + "no worse than getting a filling"
    const cNumb = cue('modern numbing');
    const hx = sx(300), hy = sy(330);
    const halo = sc.add(P($('<div class="halo" style="width:760px;height:760px"></div>'), hx - 380, hy - 380));
    sc.content.insertBefore(halo, t.el);
    tl.fromTo(halo, { scale: .3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .8, ease: 'expo.out' }, cNumb);
    tl.to(halo, { scale: 1.07, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: 5 }, cNumb + .8);
    [0, .55, 1.1].forEach((dl) => { const rp = sc.add(P($('<div class="ripple" style="width:600px;height:600px"></div>'), hx - 300, hy - 300)); sc.content.insertBefore(rp, t.el);
      tl.fromTo(rp, { scale: .45, autoAlpha: 0 }, { scale: 1.12, autoAlpha: .9, duration: .55, ease: 'power1.out' }, cNumb + dl);
      tl.to(rp, { scale: 1.3, autoAlpha: 0, duration: .55, ease: 'power1.in' }, cNumb + dl + .55); });
    const c1 = sc.add(P(chip('Modern numbing', 'sky', icons.shield), 60, 660)); A.pop(tl, c1, cNumb, { from: .6 }); ctx.sfx('pop', cNumb, .6);
    const cFill = cue('no worse');
    const c2 = sc.add(P($(`<div class="tag" style="font-size:36px;padding:22px 28px">About like getting<br>a filling<small style="font-size:26px">for most patients</small></div>`), 60, 780)); A.pop(tl, c2, cFill, { from: .6 }); ctx.sfx('pop', cFill, .6);
    const ci = sc.add(P(cite('American Association<br>of Endodontists'), 60, 1010, 'width:370px')); A.fade(tl, ci, cFill + .3);
  }

  /* 4 — the evidence ----------------------------------------------------------- */
  {
    const sc = s4, T = sc.t0;
    const k = sc.add(P(kicker('The evidence', 'sun'), 72, 290)); A.rise(tl, k, T + .35, { y: 20 });
    const h = sc.add(P(text('The numbers|back it up.', 'display md'), 72, 372));
    A.revealAt(tl, h, cues('The numbers back it up'), { lead: .12 });
    const st = sc.add(P(chip('72 studies · one systematic review', 'line'), 72, 580, 'font-size:32px;padding:15px 24px;border-width:2.5px'));
    A.pop(tl, st, cue('Across 72') + .1, { from: .7 }); ctx.sfx('pop', cue('Across 72') + .1, .5);

    const c8 = cue('8 in 10');
    const big = sc.add(P($('<div class="num" style="font-size:190px;color:var(--myth);white-space:nowrap"><span class="n" style="position:relative;display:inline-block"><span class="a" style="display:inline-block">8</span><span class="b" style="position:absolute;left:0;top:0;display:inline-block">1</span></span><span style="font-size:.5em;letter-spacing:-.01em;margin-left:.16em;color:var(--paper)"> in 10</span></div>'), 72, 676));
    const sub1 = sc.add(P($('<div class="body" style="font-size:44px">had pain <b style="font-weight:800">before</b> treatment</div>'), 76, 858));
    const sub2 = sc.add(P($('<div class="body" style="font-size:44px"><b style="font-weight:800">one week after</b> treatment</div>'), 76, 858));
    A.rise(tl, big, c8 - .15, { y: 50, dur: .6 }); A.rise(tl, sub1, cue('patients had pain'), { y: 24 });
    const dots = peopleGrid(sc, 72, 948); // 5 × 2
    A.fade(tl, dots, c8 - .2, { stagger: .03, dur: .3 });
    paint(tl, dots.slice(0, 8), c8 + .1, '#E4472B', '#FBE3DC', .07);
    ctx.sfx('pop', c8 + .1, .5);

    const cW = cue('One week later'), c1 = cue('About 1 in 10') + .28;
    A.out(tl, sub1, cW - .1, { y: -20, dur: .25 }); A.rise(tl, sub2, cW + .12, { y: 24 });
    paint(tl, dots.slice(1).reverse(), c1, '#35D1AB', '#0B4E41', .05);
    const nA = big.querySelector('.a'), nB = big.querySelector('.b'), nBox = big.querySelector('.n');
    const wA = nA.getBoundingClientRect().width, wB = nB.getBoundingClientRect().width;
    nBox.style.width = wA + 'px';
    tl.to(nBox, { width: wB, duration: .32, ease: 'power2.inOut' }, c1);
    tl.to(nA, { yPercent: -30, autoAlpha: 0, duration: .16, ease: 'power2.in' }, c1 - .05);
    tl.fromTo(nB, { yPercent: 30, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .3, ease: 'back.out(2)' }, c1 + .12);
    tl.to(big, { color: '#35D1AB', duration: .3 }, c1 + .1);
    ctx.sfx('ding', c1 + .15, .7);
    const ci = sc.add(P(cite('Pak & White · J Endod 2011;37:429–38'), 72, 1316)); A.fade(tl, ci, c8 + .5);
  }

  /* 5 — afterwards --------------------------------------------------------------- */
  {
    const sc = s5, T = sc.t0;
    const k = sc.add(P(kicker('Afterward'), 72, 290)); A.rise(tl, k, T + .35, { y: 20 });
    const h = sc.add(P(text('A few tender days|are *normal.*', 'display md'), 72, 372));
    A.revealAt(tl, h, [cue('Some tenderness'), cue('tenderness'), cue('for a few'), cue('days is'), cue('is normal'), cue('normal')], { lead: .15 });
    const lab = sc.add(P($('<div class="micro" style="font-size:25px">Average pain score · 0 to 100</div>'), 72, 588)); A.fade(tl, lab, T + .5);
    const b = bars(sc, 72, 650, [
      { v: 54, label: 'Before', color: 'var(--myth)' },
      { v: 24, label: 'Day 1', color: '#F29A4B' },
      { v: 5, label: 'Day 7', color: 'var(--fact)' },
    ], { h: 460, max: 54, w: 196, gap: 44 });
    const ax = sc.add(P($('<div class="axis" style="width:720px"></div>'), 56, 650 + 460 + 110)); tl.fromTo(ax, { scaleX: 0, transformOrigin: '0 50%' }, { scaleX: 1, duration: .6, ease: 'expo.out' }, T + .45);
    b.grow(tl, 0, T + .6); b.grow(tl, 1, cue('for a few days') - .1); b.grow(tl, 2, cue('is normal') - .15);
    const cO = cue('over-the-counter');
    const card = sc.add(P($(`<div class="card" style="padding:30px 34px 34px;width:400px"><div style="color:var(--fact);width:64px;height:64px">${icons.pill.replace('class="icon"', 'class="icon" style="width:64px;height:64px"')}</div><div class="label" style="font-size:38px;margin-top:14px;line-height:1.14">Over-the-counter relief usually does the job</div></div>`), 610, 640));
    A.pop(tl, card, cO - .1, { from: .7, rot: 4, rotTo: 2 }); ctx.sfx('pop', cO - .1, .6);
    const ci = sc.add(P(cite('Pak & White · J Endod 2011'), 72, 1316)); A.fade(tl, ci, T + 1.2);
  }

  /* 6 — truth + call to action ------------------------------------------------------ */
  {
    const sc = s6;
    const { block, k, u } = truthCard(ctx, sc, {
      lines: 'A root canal|doesn’t cause|the pain.', sync: "a root canal doesn't cause the pain",
      punch: 'It ^ends^ it.', punchSync: 'It ends it',
    });
    const cC = cue('If a tooth is keeping');
    A.out(tl, [block, ...u, k], cC - .42, { y: -60, dur: .32, stagger: .03 });
    const moon = sc.add(P($(`<div style="width:170px;height:170px;color:var(--sun)">${icons.moon.replace('class="icon"', 'class="icon" style="width:170px;height:170px" ')}</div>`), 66, 310));
    A.pop(tl, moon, cC - .1, { from: .3, rot: -30 }); A.float(tl, moon, cC + .5, sc.t1, { y: -10, rot: 6, dur: 2 });
    const q = sc.add(P(text('Tooth keeping|you up at night?', 'display lg'), 72, 530));
    A.revealAt(tl, q, [cue('tooth is keeping'), cue('keeping you up'), cue('you up at'), cue('up at night'), cue('at night'), cue('night')], { lead: .12 });
    const d = sc.add(P(text('^Don’t wait.^', 'display xxl'), 72, 790)); A.revealAt(tl, d, cues("don't wait"), { lead: .1 });
    const cS = cue('See your dentist');
    const a = sc.add(P(chip('See your dentist', 'sun', icons.arrow), 72, 1030, 'font-size:46px;padding:26px 36px')); A.pop(tl, a, cS, { from: .6 }); ctx.sfx('pop', cS, .6);
    const b2 = sc.add(P(chip('or an endodontist', 'line', ''), 72, 1150, 'font-size:46px;padding:24px 36px')); A.pop(tl, b2, cue('or an endodontist'), { from: .6 }); ctx.sfx('pop', cue('or an endodontist'), .6);
    const note = sc.add(P($('<div class="body soft" style="font-size:33px;width:900px">Endodontists are the dental specialists in saving teeth and treating tooth pain.</div>'), 76, 1270)); A.fade(tl, note, cue('or an endodontist') + .4);
  }

  /* 7 — end card ---------------------------------------------------------------------- */
  endCard(ctx, s7, { myth: 'Root canals are painful.', sources: ['Pak & White, J Endod 2011', 'American Association of Endodontists'] });
}

// Myth #3 — "Just pull the tooth instead."
// Argument: reframe extraction as the irreversible choice (loss aversion), grant why it tempts, show the costs that
// arrive later, give one big-number proof that saving works, be fair to implants, and end on a reversible-vs-not
// contrast plus one question to ask.
import { sketch, C } from '../sk.js';

export default function build(ctx) {
  const { tl, cue, cueEnd, timing } = ctx;
  const [p1, p2, p3, p4, p5, p6, p7, p8, p9] = ctx.plan([
    { ids: 'hook' }, { ids: 'tempting' }, { ids: 'gap' }, { ids: 'replace', in: 'left' }, { ids: 'stat' }, { ids: 'compare' }, { ids: 'truth' }, { ids: 'cta' },
    { at: timing.voEnd + .25 },
  ]);
  const jaw = (S, x, y, w, h) => [S.rect(x, y, w, h, { c: C.pencil, w: 3, fill: '#B8B09C', gap: 15, fw: 1.6, layer: 'under' }),
    S.rect(x, y - 24, w, 28, { c: '#C9584F', w: 3, r: 1, fill: '#F0A29C', fs: 'zigzag', gap: 7, fw: 2.4, layer: 'under' })];

  /* 1 — hook: name the real stakes in one line */
  { const S = sketch(ctx, p1);
    S.say(S.t('Pulling a tooth|is a decision|you ^can’t undo.^', 72, 262, 'h lg'), 'Pulling a tooth');
    S.draw(S.mini(120, 760, .46), .1, .7);
    // an "undo" arrow, about to be crossed out
    const undo = [70, 30, -10, -50, -90, -130, -170, -205].map((a) => [760 + 128 * Math.cos(a * Math.PI / 180), 990 + 128 * Math.sin(a * Math.PI / 180)]);
    S.draw(S.arrow(undo, { c: C.pencil, w: 9, r: .7, head: 46 }), cue('you can’t') - .1, .6);
    S.draw(S.cross(760, 990, 130, { w: 10 }), cue('undo') + .05, .35);
  }

  /* 2 — grant what is tempting about it */
  { const S = sketch(ctx, p2), t0 = p2.t0;
    S.say(S.t('And it’s tempting:', 72, 262), 'And it’s tempting');
    const rows = [['one visit', 'one visit', 440], ['problem gone', 'problem gone', 560], ['usually cheaper|that day.', 'usually cheaper', 680]];
    let last;
    rows.forEach(([txt, at, y]) => {
      S.draw(S.rect(84, y + 10, 58, 58, { w: 5 }), cue(at) - .35, .25, { quiet: true });
      last = S.t(txt, 176, y, 'h sm'); S.say(last, at);
      S.draw(S.check(94, y + 44, .56, { c: C.ink, w: 8 }), cue(at) + .2, .25);
    });
    S.underline(S.word(last, 'day'), cueEnd('that day') - .3);
    const tooth = S.mini(130, 930, .36), ghost = S.mini(130, 930, .36, { c: C.pencil, fill: false, w: 3 });
    S.draw(tooth, t0 + .4, .7, { quiet: true });
    S.hide(tooth, cue('gone') - .05, .45); S.draw(ghost, cue('gone') - .05, .5, { quiet: true });
    S.draw([S.rect(560, 950, 330, 280, { w: 6 }), S.line(560, 1020, 890, 1016, { w: 5 }), S.line(640, 930, 640, 972, { w: 8 }), S.line(810, 930, 810, 972, { w: 8 })], cue('one visit') - .2, .7, { quiet: true });
    S.write(S.t('~today~', 650, 1072, 'h sm', { rot: -3 }), cue('one visit') + .4, { quiet: true });
  }

  /* 3 — what happens next: the costs that show up later */
  { const S = sketch(ctx, p3), t0 = p3.t0, y0 = 770;
    S.say(S.t('But a missing tooth|isn’t the *end|of the story.*', 72, 262), 'But a missing tooth');
    S.draw(jaw(S, 90, y0 + 118, 900, 250), t0 + .3, .9, { quiet: true });
    const L = S.mini(150, y0, .3, { fill: C.paper }), R = S.mini(750, y0, .3, { fill: C.paper }), G = S.mini(450, y0, .3, { c: C.pencil, fill: false, w: 3 });
    S.draw([L, R], t0 + .5, .9); S.draw(G, cue('missing tooth') - .1, .6, { quiet: true });
    tl.to(L, { rotation: 13, x: '+=22', svgOrigin: '240 1000', duration: 1, ease: 'power2.inOut' }, cue('can drift') - .3);
    tl.to(R, { rotation: -13, x: '-=22', svgOrigin: '840 1000', duration: 1, ease: 'power2.inOut' }, cue('can drift') - .3);
    S.draw([S.arrow([[262, 726], [330, 720], [404, 724]], { c: C.red }), S.arrow([[820, 726], [750, 720], [676, 724]], { c: C.red })], cue('beside the gap') - .1, .5);
    S.say(S.t('*teeth drift*', 412, 632, 'note big', { rot: -2 }), 'teeth beside the gap can drift', { reach: 3 });
    S.hide(G, cue('The bone') - .1, .4);
    S.draw(S.path(`M456,${y0 + 96} Q540,${y0 + 200} 624,${y0 + 96} Z`, { c: C.red, w: 5, r: 1.2, fill: C.paper, fs: 'solid' }), cue('starts to shrink') - .2, .7);
    S.draw(S.arrow([[540, 1196], [544, 1090], [540, 990]], { c: C.red }), cue('shrink') - .1, .35, { quiet: true });
    S.say(S.t('*the bone shrinks*', 360, 1196, 'note big', { rot: -1.5 }), 'The bone that held it starts to shrink', { reach: 3 });
    S.say(S.t('…and chewing can get harder.', 76, 1296, 'note big', { rot: -1 }), 'And chewing can get');
  }

  /* 4 — the fix for the fix */
  { const S = sketch(ctx, p4), t0 = p4.t0;
    S.say(S.t('Filling that gap|means…', 72, 262, 'h sm'), 'Filling that gap');
    // implant
    S.draw(jaw(S, 110, 700, 320, 190), t0 + .4, .6, { quiet: true });
    const implant = [S.shape([[236, 660], [304, 660], [294, 856], [246, 856]], { w: 5, fill: C.white, fs: 'solid' }), ...[700, 730, 760, 790, 820].map((y) => S.line(234, y, 306, y + 10, { w: 4 })),
      S.path('M196,660 Q178,566 220,526 Q270,496 320,526 Q362,566 344,660 Z', { w: 6, fill: C.white, fs: 'solid' })];
    S.draw(implant, cue('an implant') - .25, .9);
    S.say(S.t('an implant', 158, 906, 'note big', { rot: -2 }), 'an implant');
    // bridge
    S.draw(jaw(S, 560, 700, 440, 190), t0 + .6, .6, { quiet: true });
    const bridge = [S.shape([[600, 660], [680, 660], [662, 850], [622, 850]], { w: 5, fill: C.white, fs: 'solid' }), S.shape([[880, 660], [960, 660], [940, 850], [902, 850]], { w: 5, fill: C.white, fs: 'solid' }),
      S.path('M584,656 Q570,566 606,530 Q640,504 676,530 Q700,552 714,530 Q746,504 780,504 Q814,504 846,530 Q860,552 884,530 Q920,504 954,530 Q990,566 976,656 Z', { w: 6, fill: C.white, fs: 'solid' }),
      S.line(708, 544, 702, 654, { w: 4 }), S.line(852, 544, 858, 654, { w: 4 })];
    S.draw(bridge, cue('a bridge') - .35, 1.0);
    S.say(S.t('or a bridge', 690, 906, 'note big', { rot: -2 }), 'or a bridge');
    [['more procedures,', 'more procedures', 1010], ['more months,', 'more months', 1112], ['usually more money.', 'usually more money', 1214]].forEach(([txt, at, y]) => {
      S.draw([S.line(92, y + 46, 144, y + 44, { c: C.red, w: 9 }), S.line(118, y + 20, 120, y + 72, { c: C.red, w: 9 })], cue(at) - .2, .22);
      S.say(S.t(txt, 172, y, 'h sm'), at);
    });
  }

  /* 5 — proof that the alternative works: one big number, drawn as 100 teeth */
  { const S = sketch(ctx, p5), t0 = p5.t0;
    S.say(S.t('_Meanwhile, saving|the tooth works._', 72, 262), 'Meanwhile saving the tooth');
    S.say(S.t('~in a study of more than 1.4 million|root canal treated teeth:~', 76, 500, 'note', { rot: -1 }), 'In a study of more');
    S.say(S.t('_97 out of 100_', 76, 620, 'h num', { rot: -1.5 }), '97 out of 100');
    for (let i = 0; i < 100; i++) {
      const x = 84 + (i % 20) * 46, y = 800 + Math.floor(i / 20) * 72, lost = i >= 97, at = cue('97 out') - .25 + i * .011;
      S.draw(S.mini(x, y, .068, lost ? { c: C.pencil, w: 3 } : { c: C.blue, w: 3.4, pulp: C.blue }), at, .2, { quiet: i % 20 > 0 });
      if (lost) S.draw(S.cross(x + 20, y + 30, 20, { w: 5 }), cue('were still') + (i - 97) * .1, .15, { quiet: true });
    }
    S.say(S.t('were still in place|_eight years later._', 76, 1186, 'note big', { rot: -1 }), 'were still in place');
    S.show(S.t('~Salehrabi &amp; Rotstein, J Endod 2004~', 560, 1340, 'note xs', { rot: 0 }), t0 + 2.6);
  }

  /* 6 — be fair to the alternative */
  { const S = sketch(ctx, p6), t0 = p6.t0;
    S.say(S.t('And implants?', 72, 262), 'And implants');
    S.say(S.t('_A great option_ — when|a tooth can’t be saved.', 76, 388, 'note big', { rot: -1 }), 'They’re a great option');
    S.draw(S.line(72, 566, 1000, 560, { c: C.pencil, w: 3 }), cue('They last') - .4, .4, { quiet: true });
    S.write(S.t('~they last~', 76, 590, 'note'), cue('They last') - .1, { quiet: true });
    S.say(S.t('about as long.', 300, 572, 'h sm'), 'about as long');
    S.say(S.t('~needed follow-up treatment:~', 76, 740, 'note'), 'needed follow-up treatment');
    S.write(S.t('_saved tooth_', 76, 838, 'note big', { rot: -1.5 }), cue('needed') - .2, { quiet: true });
    S.draw(S.rect(360, 846, 3.6 * 28, 62, { c: C.blue, w: 5, fill: C.blue, gap: 7, fw: 2.4 }), cue('needed') + .1, .35);
    S.show(S.t('_about 4 in 100_', 360 + 3.6 * 28 + 26, 848, 'note', { rot: -1 }), cue('needed') + .4);
    S.write(S.t('implant', 76, 968, 'note big', { rot: -1.5 }), cue('more often') - .5, { quiet: true });
    S.draw(S.rect(360, 976, 17.9 * 28, 62, { c: C.ink, w: 5, fill: C.ink, gap: 7, fw: 2.4 }), cue('more often') - .25, .7);
    S.show(S.t('about 18 in 100', 372, 1050, 'note', { rot: -1 }), cue('more often') + .3);
    S.show(S.t('~one study, 196 implants and 196 root canal treated teeth ·|Doyle et al., J Endod 2006~', 76, 1180, 'note xs', { rot: 0 }), cue('in one study'));
  }

  /* 7 — the asymmetry: one choice keeps the other open */
  { const S = sketch(ctx, p7);
    S.say(S.t('~The real difference:~', 72, 262, 'h sm'), 'the real difference');
    S.say(S.t('_You can still pull a tooth|after a root canal._', 76, 384, 'h xs'), 'You can still pull');
    S.draw(S.mini(96, 540, .2, { pulp: C.blue }), cue('You can still') - .2, .4);
    S.draw(S.arrow([[250, 624], [300, 618], [356, 622]], { w: 6 }), cue('pull a tooth') - .1, .25, { quiet: true });
    S.draw(S.mini(392, 540, .2, { c: C.pencil, fill: false, w: 3 }), cue('pull a tooth'), .4, { quiet: true });
    S.draw(S.check(560, 640, 1.1), cueEnd('after a root canal') + .05, .35);
    S.say(S.t('^You can’t do|a root canal after|you’ve pulled it.^', 72, 770, 'h sm'), 'You can’t do a root');
    S.draw(S.mini(96, 1054, .2, { c: C.pencil, fill: false, w: 3 }), cue('You can’t do') - .2, .4, { quiet: true });
    S.draw(S.arrow([[250, 1138], [300, 1132], [356, 1136]], { w: 6 }), cue('a root canal after') - .1, .25, { quiet: true });
    S.draw(S.mini(392, 1054, .2, { pulp: C.blue }), cue('a root canal after'), .4);
    S.draw(S.cross(640, 1136, 64, { w: 10 }), cueEnd('pulled it') + .05, .35);
  }

  /* 8 — one question to carry into the appointment */
  { const S = sketch(ctx, p8);
    S.say(S.t('~before you say…~', 76, 262, 'note big', { rot: -2 }), 'Before you say');
    S.draw(S.bubble(72, 352, 820, 214, [176, 640]), cue('Before you') - .1, .6);
    S.say(S.t('*“Just pull it.”*', 118, 386), 'just pull it');
    S.say(S.t('ask one question:', 300, 630, 'note big', { rot: -2 }), 'ask one question');
    const q = S.t('_“Can this tooth|be saved?”_', 72, 760, 'h lg'); S.say(q, 'can this tooth be');
    S.underline(S.word(q, 'saved'), cueEnd('be saved', 2) - .3, { c: C.blue, double: true });
    S.draw(S.buddy(760, 1050, .36, 'happy'), cue('be saved', 2) - .2, .7);
  }

  /* 9 — last frame: the fact */
  { const S = sketch(ctx, p9);
    S.endCard({ lines: 'You can pull|a tooth later.|^You can’t|put it back.^', sources: ['Salehrabi &amp; Rotstein. J Endod. 2004;30(12):846–50', 'Doyle et al. J Endod. 2006;32(9):822–7', 'Iqbal &amp; Kim. Int J Oral Maxillofac Implants. 2007;22 Suppl:96–116'] });
  }
}

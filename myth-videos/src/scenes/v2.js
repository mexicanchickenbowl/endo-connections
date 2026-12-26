// Myth #2 — "Root canals make you sick."
// Argument: date the claim (older than penicillin), grant that it sounds reasonable, show it was re-tested and dropped,
// state the verdict, concede what IS true (untreated infection spreads) and turn it into the reason to treat,
// then hand the viewer one question that works on the next scary claim too.
import { sketch, C } from '../sk.js';

export default function build(ctx) {
  const { cue, cueEnd, timing } = ctx;
  const [p1, p2, p3, p4, p5, p6, p7, p8] = ctx.plan([
    { ids: 'hook' }, { ids: 'plausible' }, { ids: 'origin' }, { ids: 'retest', in: 'left' }, { ids: 'verdict' }, { ids: 'real' }, { ids: ['truth', 'cta'] },
    { at: timing.voEnd + .25 },
  ]);

  /* 1 — hook: put a date on the claim */
  { const S = sketch(ctx, p1), y = 1160;
    S.say(S.t('The claim that|*root canals|make you sick*|is ^older than|penicillin.^', 72, 262), 'The claim that');
    S.draw(S.arrow([[84, y + 4], [540, y - 2], [996, y - 8]], { w: 6 }), .1, .55);
    S.draw(S.ell(208, y + 1, 34, 34, { c: C.red, w: 5, fill: C.red, fs: 'solid' }), cue('root canals make') - .1, .3);
    S.write(S.t('*the claim*', 110, y - 112, 'note big', { rot: -2 }), cue('root canals make'), { quiet: true });
    S.show(S.t('~early 1920s~', 112, y + 30, 'note sm', { rot: 0 }), cue('root canals make') + .3);
    S.draw(S.ell(440, y - 1, 34, 34, { c: C.blue, w: 5, fill: C.blue, fs: 'solid' }), cue('penicillin') - .1, .3);
    S.write(S.t('_penicillin_', 378, y - 112, 'note big', { rot: -2 }), cue('penicillin'), { quiet: true });
    S.show(S.t('~1928~', 402, y + 30, 'note sm', { rot: 0 }), cue('penicillin') + .3);
    S.draw([S.line(930, y - 26, 930, y + 20, { w: 7 }), S.curve([[458, y - 30], [690, y - 60], [916, y - 30]], { c: C.pencil, w: 4 })], cue('is older') - .1, .5);
    S.show(S.t('~today~', 884, y + 30, 'note sm', { rot: 0 }), cue('is older') + .1);
    S.show(S.t('~about a century~', 640, y - 116, 'note sm', { rot: -2 }), cue('penicillin') + .25);
  }

  /* 2 — say why it feels true before taking it apart */
  { const S = sketch(ctx, p2), t0 = p2.t0, rc = S.rc;
    const k = S.t('*the claim:*', 76, 262, 'h sm', { rot: -2 }); S.write(k, t0 + .3, { step: .12 }); S.underline(k, t0 + .7, { double: true, quiet: true, k: .95 });
    S.say(S.t('~(and it sounds reasonable)~', 452, 288, 'note', { rot: -2 }), 'it sounds reasonable');
    const T = S.tooth(60, 540, .56, { jaw: false });
    S.draw([T.body, T.dej, T.fill, T.cap], t0 + .5, 1.4, { quiet: true });
    T.germs.forEach((g, i) => S.draw(g, cue('bacteria hiding') + i * .07, .16, { quiet: i % 4 > 0 }));
    S.say(S.t('bacteria hiding|in a treated tooth…', 60, 1024, 'note', { rot: -1.5 }), 'bacteria hiding in');
    S.say(S.t('~…quietly making|the rest of you sick.~', 470, 440, 'note', { rot: -1.5 }), 'quietly making');
    // the rest of you: a figure, with the bacteria supposedly travelling to it
    S.draw(S.person(812, 650, C.ink, false, { k: 2.6, w: 6, arms: [[-37, 106], [37, 106]] }), cue('quietly making') - .5, .7);
    const from = [384, 770], to = [[690, 690], [690, 830], [700, 960]];
    to.forEach((p, i) => S.draw(S.arrow([from, [(from[0] + p[0]) / 2, (from[1] + p[1]) / 2 - 16], p], { c: C.red, w: 4 }), cue('quietly making') + .1 + i * .15, .3, { quiet: i > 0 }));
    [[812, 650], [786, 790], [842, 822], [806, 890], [781, 996], [904, 876]].forEach(([x, y], i) => S.draw(S.ell(x, y, 26, 26, { c: '#8E1F16', w: 3, r: 1.4, fill: C.red, fs: 'solid' }), cue('rest of you') + i * .09, .16, { quiet: i % 3 > 0 }));
  }

  /* 3 — where it came from */
  { const S = sketch(ctx, p3), t0 = p3.t0, rc = S.rc;
    S.say(S.t('It traces back|to the *1920s.*', 72, 262), 'It traces back to');
    S.draw([S.rect(96, 540, 300, 356, { w: 6 }), S.rect(114, 558, 264, 320, { w: 2.5, r: .8, c: C.pencil }), S.poly([[132, 538], [246, 496], [360, 538]], { w: 3, r: .7, c: C.pencil }), S.ell(246, 495, 12, 12, { w: 3, fill: C.ink, fs: 'solid' })], cue('a dentist') - .3, .5);
    S.draw([S.ell(246, 672, 112, 132, { w: 6 }), S.ell(222, 668, 36, 34, { w: 4 }), S.ell(272, 668, 36, 34, { w: 4 }), S.line(240, 666, 254, 666, { w: 4 }), S.curve([[222, 712], [246, 702], [270, 712]], { w: 6 }), S.path('M190,664 Q188,604 246,600 Q304,604 302,664 Q286,636 246,634 Q206,636 190,664 Z', { w: 4, r: .8, fill: C.ink, gap: 5, fw: 2 }),
      S.path('M132,894 Q146,790 246,780 Q346,790 360,894', { w: 6 }), S.shape([[214, 760], [246, 776], [214, 792]], { w: 4, fill: C.ink, gap: 4 }), S.shape([[278, 760], [246, 776], [278, 792]], { w: 4, fill: C.ink, gap: 4 })], cue('a dentist') - .05, .9);
    S.say(S.t('Weston Price', 100, 906, 'note big', { rot: -1.5 }), 'Weston Price');
    S.show(S.t('~dentist~', 102, 972, 'note sm', { rot: 0 }), cue('Weston Price') + .4);
    S.draw(S.bubble(452, 560, 560, 224, [404, 690]), cue('His idea') - .35, .5);
    S.write(S.t('*“treated teeth|make people sick.”*', 492, 596, 'note big', { rot: -1 }), cue('His idea') - .1, { step: .1 });
    const xs = [0, 1, 2, 3, 4, 5].map((i) => 84 + i * 160);
    xs.forEach((x, i) => S.draw(S.mini(x, 1060, .17), cue('Countless teeth') - .15 + i * .1, .25, { quiet: i % 3 > 0 }));
    xs.forEach((x, i) => S.draw(S.cross(x + 51, 1130, 46), cue('pulled') - .05 + i * .08, .16, { quiet: i % 3 > 0 }));
    S.say(S.t('countless teeth were pulled because of it.', 76, 1272, 'note', { rot: -1 }), 'Countless teeth were');
  }

  /* 4 — it was tested again, and it failed */
  { const S = sketch(ctx, p4);
    S.say(S.t('_Other researchers|repeated his work_|with better methods.', 72, 262, 'h sm'), 'other researchers repeated');
    const c = S.t('*“treated teeth make|people sick”*', 76, 590, 'note big', { rot: -1.5 }); S.write(c, cue('repeated') + .1, { step: .07, quiet: true });
    S.strike(c, cue('didn’t hold') - .1, { c: C.blue });
    S.say(S.t('_The results|didn’t hold up._', 76, 772), 'the results didn’t hold');
    const y = 1190;
    S.draw(S.arrow([[84, y + 4], [540, y - 2], [996, y - 8]], { w: 6 }), cue('By the 1950s') - .5, .5);
    S.draw(S.ell(210, y + 1, 34, 34, { c: C.red, w: 5, fill: C.red, fs: 'solid' }), cue('By the 1950s') - .2, .25, { quiet: true });
    S.show(S.t('*1920s*', 136, y - 108, 'h xs', { rot: -2 }), cue('By the 1950s') - .2); S.show(S.t('~claimed~', 150, y + 26, 'note sm', { rot: 0 }), cue('By the 1950s') - .1);
    S.draw(S.ell(590, y - 2, 34, 34, { c: C.blue, w: 5, fill: C.blue, fs: 'solid' }), cue('1950s') - .05, .25);
    S.write(S.t('_1950s_', 516, y - 108, 'h xs', { rot: -2 }), cue('1950s'), { quiet: true });
    S.say(S.t('largely abandoned', 452, y + 26, 'note', { rot: -1 }), 'largely abandoned');
  }

  /* 5 — the verdict, in full, with the key phrase marked */
  { const S = sketch(ctx, p5), t0 = p5.t0;
    S.say(S.t('A century later,', 72, 262), 'A century later');
    S.say(S.t('there is still ^no valid|scientific evidence^|that a root canal|treated tooth causes|disease anywhere else|in the body.', 72, 430, 'h sm'), 'there is still no');
    S.draw(S.buddy(96, 1076, .32, 'happy'), cue('causes disease') - .2, .7);
    S.draw(S.check(330, 1230, 1.5), cueEnd('body') + .05, .4);
    S.show(S.t('~American Association of Endodontists,|Root Canal Safety fact sheet~', 500, 1262, 'note xs', { rot: 0 }), t0 + 3.2);
  }

  /* 6 — concede what is true, and turn it into the reason to treat */
  { const S = sketch(ctx, p6), t0 = p6.t0;
    const h = S.t('Here’s what _is_ true:', 72, 262, 'h sm'); S.say(h, 'Here’s what IS true'); S.underline(S.word(h, 'is'), cue('true') + .1, { c: C.blue, quiet: true });
    const T = S.tooth(560, 384, .78, { deep: true });
    S.draw(T.base, t0 + .3, 1.3, { quiet: true });
    S.draw(T.grey, cue('a tooth infection') - .4, .6);
    T.germs.forEach((g, i) => S.draw(g, cue('a tooth infection') + i * .06, .16, { quiet: i % 4 > 0 }));
    S.say(S.t('*a tooth infection|left alone|can spread.*', 60, 452, 'h xs', { rot: -2 }), 'a tooth infection left');
    S.draw([T.lesL, T.lesR], cue('can spread') - .15, .6);
    const sp = [[[T.x(150), T.y(800)], [T.x(84), T.y(846)]], [[T.x(182), T.y(846)], [T.x(160), T.y(916)]], [[T.x(450), T.y(800)], [T.x(516), T.y(846)]], [[T.x(418), T.y(846)], [T.x(440), T.y(916)]]].map((p) => S.arrow(p, { c: C.red, w: 4, head: 20 }));
    S.draw(sp, cue('spread') + .05, .5);
    S.say(S.t('_that’s the reason|to treat it._', 60, 716, 'note big', { rot: -1.5 }), 'That’s the reason');
    S.hide([...T.germs, T.grey, ...sp], cue('removes') - .1, .5);
    S.draw([T.fill, T.cap], cue('removes') + .1, .8);
    S.hide([T.lesL, T.lesR], cue('removes') + .5, 1.1);
    S.say(S.t('A root canal removes|the infection — and|_you keep your tooth._', 60, 1110, 'h xs', { rot: -1.5 }), 'A root canal removes');
  }

  /* 7 — the truth, then one question the viewer can reuse */
  { const S = sketch(ctx, p7);
    S.say(S.t('The treatment|isn’t the *threat.*', 72, 262), 'So the treatment');
    S.say(S.t('^The untreated|infection is.^', 72, 484), 'The untreated infection');
    S.draw(S.bubble(72, 790, 420, 190, [150, 1040]), cue('Next time') - .1, .5);
    S.say(S.t('*“root canals|are toxic!”*', 112, 806, 'note big', { rot: -1.5 }), 'root canals are toxic');
    S.say(S.t('ask one question:', 546, 854, 'note big', { rot: -2 }), 'ask one question');
    S.draw(S.arrow([[760, 942], [770, 996], [730, 1040]], { c: C.blue }), cue('question') + .2, .3, { quiet: true });
    const q = S.t('_“Where’s the evidence|from this century?”_', 72, 1066, 'h sm'); S.say(q, 'where’s the evidence');
    S.underline(S.word(q, 'century'), cueEnd('century', 2) - .3, { c: C.blue, double: true });
  }

  /* 8 — last frame: the fact */
  { const S = sketch(ctx, p8);
    S.endCard({ lines: 'The treatment|isn’t the threat.|^The untreated|infection is.^', cls: 'h', sources: ['American Association of Endodontists. Root Canal Safety fact sheet', 'AAE. “The focal infection theory” · aae.org'] });
  }
}

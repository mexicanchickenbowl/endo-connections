// Myth #1 — "Root canals are painful."
// Argument: the pain people fear belongs to the toothache, not the treatment (a misattribution: "think about when
// people get one"), made sticky by the firefighter analogy, backed by one "x in 10" statistic, a promise of control
// in the chair, an honest concession about soreness, and one small ask.
import { sketch, C } from '../sk.js';

export default function build(ctx) {
  const { cue, cueEnd, timing } = ctx;
  const [p1, p2, p3, p4, p5, p6, p7, p8, p9] = ctx.plan([
    { ids: 'hook' },
    { ids: ['myth', 'already'] },                  // the joke, the question, and its answer on one sheet
    { ids: 'cause' },                              // stays through "takes that nerve out"
    { at: cue('Blaming it') - .5, in: 'left' },
    { ids: 'stat' },
    { ids: 'during', lead: .3 },
    { ids: 'honest' },
    { ids: ['truth', 'cta'] },
    { at: timing.voEnd + .25 },
  ]);

  /* 1 — hook: the truth first, and a timeline that plants the whole argument */
  { const S = sketch(ctx, p1), y = 1170;
    const h = S.t('The worst part|of a root canal|usually happens|^before^ you ever|sit in the chair.', 72, 262);
    S.say(h, 'The worst part');
    S.draw(S.arrow([[84, y + 4], [540, y - 2], [996, y - 8]], { w: 6 }), .1, .55);
    S.draw(S.burst(318, y - 150, 104), cue('before') - .1, .55);
    S.write(S.t('~before~', 240, y + 22, 'note'), cue('before') + .35, { quiet: true });
    // dental chair with its lamp
    const chair = [S.line(548, y - 150, 640, y - 72, { w: 12 }), S.line(640, y - 72, 736, y - 72, { w: 12 }), S.line(736, y - 72, 806, y - 40, { w: 10 }), S.ell(530, y - 166, 52, 32, { w: 6, fill: C.ink, gap: 5 }),
      S.line(686, y - 66, 686, y - 12, { w: 8 }), S.line(642, y - 8, 730, y - 12, { w: 9 }),
      S.poly([[852, y - 8], [850, y - 290], [742, y - 306]], { w: 5 }), S.shape([[742, y - 318], [690, y - 300], [702, y - 266], [752, y - 286]], { w: 5, fill: C.ink, gap: 6 })];
    S.draw(chair, cue('sit in') - .1, .6);
    S.write(S.t('~the chair~', 600, y + 22, 'note'), cue('chair') - .05, { quiet: true });
  }

  /* 2 — the joke everyone knows, then the question that undoes it */
  { const S = sketch(ctx, p2), t0 = p2.t0;
    const k = S.t('*the joke:*', 76, 262, 'h sm', { rot: -2 }); S.write(k, t0 + .3, { step: .12 });
    S.underline(k, t0 + .7, { double: true, quiet: true, k: .95 });
    S.draw(S.bubble(72, 404, 936, 478, [150, 964], { w: 7 }), cue('You\'ve heard') - .15, .9);
    S.say(S.t('“I’d rather|have a|root canal.”', 136, 446, 'h lg'), 'I’d rather have');
    S.draw(S.buddy(66, 972, .22, 'happy'), cue('heard the joke') - .05, .7);
    S.say(S.t('But think about|^when^ people get one.', 296, 996, 'note big', { rot: -1.5 }), 'But think about');
    const a = S.t('*They’re already hurting.*', 72, 1206, 'h sm', { rot: -1.5 }); S.say(a, 'They’re already hurting');
    S.underline(a, cueEnd('already hurting') + .1, { double: true });
  }

  /* 3 — fill the gap: where the pain really comes from, then what the treatment does about it */
  { const S = sketch(ctx, p3), t0 = p3.t0;
    const h = S.t('The pain they|remember is the|*toothache.*', 72, 262); S.say(h, 'The pain they remember');
    S.underline(S.word(h, 'toothache'), cueEnd('toothache') + .2, { double: true });
    const T = S.tooth(470, 650, .9);
    S.draw(T.base, t0 + .3, 1.5, { quiet: true });
    S.draw(T.red, cue('a swollen') - .15, .8);
    const l1 = S.t('*swollen|nerve*', 84, 900, 'h xs', { rot: -2 }); S.say(l1, 'swollen nerve');
    const a1 = S.arrow([[290, 944], [400, 930], [T.x(246), T.y(300)]], { c: C.red }); S.draw(a1, cueEnd('nerve') - .1, .4);
    const zaps = [S.zap(T.x(150), T.y(58)), S.zap(T.x(300), T.y(84)), S.zap(T.x(452), T.y(58))]; S.draw(zaps, cue('trapped') - .1, .5);
    const l2 = S.t('trapped inside|walls that|can’t stretch', 60, 664, 'note', { rot: -1.5 }); S.say(l2, 'trapped inside');
    const a2 = S.arrow([[340, 716], [430, 720], [T.x(104), T.y(176)]]); S.draw(a2, cue('stretch') - .1, .4);
    // "The root canal takes that nerve out."
    S.draw(T.empty, cue('takes that') - .3, .3, { quiet: true });
    S.hide([l1, a1], cue('The root canal takes') - .25, .3);
    S.hide([T.red, ...zaps, l2, a2], cue('takes that') - .05, .5);
    const l3 = S.t('_the root canal|takes that|nerve out._', 60, 1010, 'h xs', { rot: -2 }); S.say(l3, 'The root canal takes');
    S.draw(S.arrow([[380, 1130], [430, 1150], [T.x(212), T.y(540)]], { c: C.blue }), cue('nerve out') + .15, .4);
  }

  /* 4 — the analogy: one picture that carries the argument home */
  { const S = sketch(ctx, p4), t0 = p4.t0, g = 1196, rc = S.rc;
    const h = S.t('Blaming the root canal|for the pain is like|blaming the _firefighter_|for the *fire.*', 72, 262, 'h sm'); S.say(h, 'Blaming it for');
    S.draw(S.line(50, g + 2, 1030, g - 6, { c: C.pencil, w: 4 }), t0 + .2, .4, { quiet: true });
    S.draw([S.poly([[92, 945], [285, 800], [478, 945]], { w: 7 }), S.rect(122, 942, 326, g - 942, { w: 6 }), S.rect(254, 1056, 84, g - 1056, { w: 5 }), S.rect(152, 986, 72, 66, { w: 5 })], t0 + .3, .9);
    const flame = (x, y, k) => S.path(`M${x},${y} C${x - 46 * k},${y - 60 * k} ${x + 4 * k},${y - 96 * k} ${x - 6 * k},${y - 164 * k} C${x + 52 * k},${y - 110 * k} ${x + 68 * k},${y - 50 * k} ${x + 36 * k},${y} Z`,
      { c: C.red, w: 5, r: 1, fill: C.red, gap: 7, fw: 2.2 });
    S.draw([flame(178, 872, .95), flame(264, 808, 1.08), flame(360, 874, .9), flame(170, 992, .5)], cue('pain is like') - .1, .8);
    S.write(S.t('*the toothache*', 138, g + 14, 'note big', { rot: -1.5 }), cue('pain is like') + .35, { step: .1, quiet: true });
    // the firefighter (blue: the fix), helmet, hose and water
    const ff = [S.person(806, 1000, C.blue, false, { k: 1.29 }),
      S.doodle([rc.path('M766,996 Q770,944 806,942 Q842,944 848,996 Z', S.o({ c: C.blue, w: 5, r: .9, fill: C.blue, gap: 6, fw: 2.2 })), rc.line(752, 998, 862, 994, S.o({ c: C.blue, w: 7, r: .8 }))]),
      S.line(770, 1068, 704, 1046, { c: C.ink, w: 9 }), S.curve([[842, 1068], [900, 1130], [950, 1184], [1034, 1182]], { w: 6 })];
    S.draw(ff, cue('firefighter') - .2, .8);
    S.write(S.t('_the root canal_', 640, g + 14, 'note big', { rot: -1.5 }), cue('firefighter') + .45, { step: .1, quiet: true });
    S.draw([S.curve([[694, 1040], [600, 912], [448, 872]], { c: C.blue, w: 6, r: 1.4 }), S.curve([[692, 1052], [596, 958], [440, 934]], { c: C.blue, w: 5, r: 1.4 }),
      S.ell(424, 900, 20, 28, { c: C.blue, w: 4 }), S.ell(404, 960, 16, 24, { c: C.blue, w: 4 }), S.ell(462, 836, 16, 22, { c: C.blue, w: 4 })], cue('the fire') - .15, .7);
  }

  /* 5 — the evidence, as people rather than percentages */
  { const S = sketch(ctx, p5), t0 = p5.t0;
    S.say(S.t('The numbers agree.', 72, 262), 'The numbers agree');
    S.write(S.t('~72 studies, pooled~', 80, 384, 'note'), cue('72 studies'), { quiet: true });
    S.say(S.t('*8 in 10*', 76, 474, 'h num', { rot: -2 }), '8 in 10');
    S.say(S.t('were in pain|~before treatment~', 548, 496, 'note'), 'were in pain before');
    S.people(120, 716, (i) => i < 8 ? [C.red, true] : [C.pencil, false]).forEach((p, i) => S.draw(p, cue('8 in 10') + .1 + i * .075, .3, { quiet: i % 5 > 0 }));
    S.draw(S.path('M88,676 Q70,790 96,884 Q420,906 814,884 Q838,780 810,676 Q440,650 88,676 Z', { c: C.red, w: 4, r: 1.8 }), cueEnd('treatment') + .05, .6);
    S.say(S.t('_one week after the root canal:_', 176, 916, 'note', { rot: -1.5 }), 'One week after');
    S.draw(S.arrow([[128, 916], [108, 944], [126, 978]], { c: C.blue, w: 6 }), cue('One week') - .1, .3, { quiet: true });
    S.people(120, 1178, (i) => i < 1 ? [C.red, true] : [C.blue, false]).forEach((p, i) => S.draw(p, cue('About 1 in') - .1 + i * .06, .28, { quiet: i % 5 > 0 }));
    S.say(S.t('_1 in 10_', 76, 984, 'h num', { rot: -2 }), '1 in 10');
    S.write(S.t('still in pain', 520, 1040, 'note'), cueEnd('1 in 10') + .1, { quiet: true });
    S.show(S.t('~Pak &amp; White, J Endod 2011 — systematic review~', 76, 1352, 'note xs', { rot: 0 }), t0 + 1.8);
  }

  /* 6 — in the chair: numb first, and the patient stays in control */
  { const S = sketch(ctx, p6), t0 = p6.t0;
    S.say(S.t('During it?|_You’re numbed first._', 72, 262, 'h', { style: 'font-size:92px' }), 'during it');
    const T = S.tooth(96, 576, .52);
    S.draw(T.base, t0 + .4, 1.2, { quiet: true });
    S.draw(T.empty, t0 + .5, .3, { quiet: true });
    // the anesthetic syringe (blue: the fix), needle at the gum beside the tooth
    const tip = [T.x(520), T.y(400)], u = [.819, -.574], n = [.574, .819];
    const at = (a, b = 0) => [tip[0] + a * u[0] + b * n[0], tip[1] + a * u[1] + b * n[1]];
    const syringe = [S.line(...at(0), ...at(112), { c: C.blue, w: 4 }),
      S.shape([at(110, 26), at(110, -26), at(330, -26), at(330, 26)], { c: C.blue, w: 5, fill: C.blue, gap: 9, fw: 2 }),
      S.line(...at(330, 46), ...at(330, -46), { c: C.blue, w: 7 }), S.line(...at(330), ...at(430), { c: C.blue, w: 6 }), S.line(...at(430, 34), ...at(430, -34), { c: C.blue, w: 8 })];
    S.draw(syringe, cue('numbed') - .25, .7);
    S.draw(S.ell(T.x(300), T.y(250), 372, 330, { c: C.blue, w: 5, r: 2.2 }), cue('first') - .05, .5);
    S.write(S.t('_numb_', 168, 1000, 'note big', { rot: -2 }), cue('first') + .2, { quiet: true });
    // the patient raises a hand
    S.draw([S.person(892, 742, C.ink, false, { k: 1.5 }), S.line(934, 820, 968, 742, { w: 6 }), S.ell(972, 728, 22, 26, { w: 5 })], cue('If you feel') - .2, .6);
    S.draw(S.bubble(744, 596, 268, 84, [884, 692], { w: 5 }), cue('say so') - .25, .4);
    S.write(S.t('“I feel that.”', 768, 612, 'note sm', { rot: -1 }), cue('say so') - .1, { quiet: true });
    S.say(S.t('If you feel anything,|_say so._', 76, 1100, 'h sm'), 'If you feel anything');
    S.draw([S.line(566, 798, 634, 796, { c: C.blue, w: 9 }), S.line(601, 764, 599, 832, { c: C.blue, w: 9 })], cue('add more') - .1, .3);
    S.say(S.t('your dentist can add more.', 76, 1292, 'note big'), 'your dentist can add');
  }

  /* 7 — the honest part: two-sided messages are the ones people believe */
  { const S = sketch(ctx, p7), t0 = p7.t0, y0 = 1180, Y = (v) => y0 - v * 7.4;
    S.say(S.t('Will it be sore|afterward?', 72, 262), 'Will it be sore');
    S.say(S.t('Often — for a few days.', 76, 506, 'h sm'), 'Often for a few');
    S.draw([S.arrow([[124, y0 + 2], [120, 690]], { c: C.pencil, w: 4 }), S.arrow([[120, y0], [590, y0 - 4]], { c: C.pencil, w: 4 })], t0 + .5, .7, { quiet: true });
    S.show(S.t('~average pain~', 150, 664, 'note sm', { rot: -1 }), t0 + 1.2);
    const pts = [[200, Y(54)], [360, Y(24)], [520, Y(5)]];
    S.draw(S.curve([pts[0], [280, Y(37)], pts[1], [440, Y(11)], pts[2]], { c: C.red, w: 7, r: .9 }), cue('Often') - .1, 1.2);
    pts.forEach(([x, y], i) => S.draw(S.ell(x, y, 26, 26, { c: C.red, w: 4, fill: C.red, fs: 'solid' }), cue('Often') + i * .5, .25, { quiet: true }));
    ['before', 'day 1', '1 week'].forEach((s, i) => S.show(S.t(`~${s}~`, pts[i][0] - 50, y0 + 14, 'note sm', { rot: 0 }), cue('Often') + i * .5));
    ['54', '24', '5'].forEach((s, i) => S.show(S.t(`~${s}~`, pts[i][0] + 24, pts[i][1] - 62, 'note sm', { rot: 0 }), cue('Often') + .1 + i * .5));
    S.say(S.t('_usually mild,_', 628, 790, 'note big', { rot: -2 }), 'usually mild');
    S.say(S.t('_usually handled by|over-the-counter|pain relievers._', 628, 884, 'note', { rot: -1.5 }), 'usually handled by');
    S.draw([S.path('M700,1110 q0,-36 36,-36 h84 q36,0 36,36 q0,36 -36,36 h-84 q-36,0 -36,-36 Z', { c: C.blue, w: 5, r: 1 }), S.line(778, 1076, 778, 1144, { c: C.blue, w: 5 })], cue('pain relievers') - .1, .5);
    S.show(S.t('~pain on a 0–100 scale · Pak &amp; White 2011~', 76, 1270, 'note xs', { rot: 0 }), t0 + 1.6);
  }

  /* 8 — the truth in one antithesis, then one small, specific thing to do */
  { const S = sketch(ctx, p8);
    S.say(S.t('A root canal|doesn’t *cause*|the pain.', 72, 262, 'h lg'), 'So a root canal');
    S.say(S.t('^It ends it.^', 72, 664, 'h xl'), 'It ends it');
    S.draw(S.path('M168,872 a78,78 0 1,0 84,128 a62,62 0 1,1 -84,-128 Z', { c: C.pencil, w: 5, r: 1, fill: C.pencil, gap: 8, fw: 2 }), cue('If a tooth') - .15, .5);
    S.draw(S.buddy(282, 872, .2, 'worried'), cue('tooth is') - .1, .5);
    S.say(S.t('tooth keeping you|up at night?', 446, 878, 'note big', { rot: -1.5 }), 'tooth is keeping');
    S.say(S.t('_Don’t wait it out._', 72, 1058), 'don’t wait it out');
    S.draw(S.arrow([[84, 1232], [112, 1228], [150, 1230]], { c: C.blue, w: 6 }), cue('See your') - .15, .3, { quiet: true });
    S.say(S.t('see your dentist,|or an endodontist —|_a root canal specialist._', 176, 1182, 'h xs'), 'See your dentist');
  }

  /* 9 — last frame: the fact, not the myth */
  { const S = sketch(ctx, p9);
    S.endCard({ lines: 'A root canal|doesn’t cause|the pain.|^It ends it.^', sources: ['Pak &amp; White. J Endod. 2011;37(4):429–38', 'American Association of Endodontists · aae.org'] });
  }
}

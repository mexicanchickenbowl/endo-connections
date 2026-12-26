#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""The ten scenes. Each draws one frame at scene-time t and returns nothing."""
import math, random
from PIL import Image, ImageDraw, ImageFilter
from reel import *
import reel


def cue(line, word, nth=1):
    n = 0
    for w, s, e in WORDS[str(line)]:
        if w.lower().strip(".,:?") == word.lower():
            n += 1
            if n == nth:
                return s / SPEED
    raise KeyError((line, word))


def dur(line, tail=0.35):
    return WORDS[str(line)][-1][2] / SPEED + tail


CROWD = [("nucleatum", 150, 1012, .30), ("micra", 348, 1006, .26), ("baroniae", 560, 1010, .27),
         ("actino", 782, 1008, .29), ("denticola", 960, 1004, .28),
         ("faecalis", 232, 1086, .40), ("strep", 560, 1082, .33), ("alocis", 790, 1086, .40),
         ("endodontalis", 960, 1084, .40), ("dialister", 60, 1086, .40)]


def crowd(img, t, t0=0.55, step=0.52, dim=0):
    """Suspects popping into the line-up one after another."""
    shown = 0
    for i, (k, x, y, s) in enumerate(CROWD):
        a = seg(t, t0 + i * step, t0 + i * step + 0.34)
        if a <= 0: continue
        shown += 1
        ground(img, x, y, 70 * s * 2.4, a=int(90 * a))
        place(img, k, x, y + (1 - pop(a)) * -26, s * (0.86 + 0.14 * pop(a)),
              alpha=int(255 * a) if dim == 0 else int((255 - dim) * a))
    return shown


# ───────────────────────────── 1 ───────────────────────────────
def scene1(img, d, t):
    masthead(d, 1, "CASE FILE")
    n = crowd(img, t)
    d = ImageDraw.Draw(img)
    c = min(30, 1 + int(29 * seg(t, cue(1, "twenty") - 0.2, cue(1, "biofilm") + 0.3)))
    if t > 0.5:
        chip(d, RW - M - 196, TOP + 30, "SPECIES  %02d" % c, 26)
    panel(d, BLACK if t >= cue(1, "so") else YELLOW)
    if t < cue(1, "so"):
        a = seg(t, cue(1, "mixed"), cue(1, "mixed") + 0.3)
        if a <= 0:
            label(d, PANEL + 58, "ENDODONTIC MICROBIOLOGY FOR RESIDENTS", 27, (120, 92, 10))
            big(d, PANEL + 96, "THE 90-SECOND", 104, BLACK)
            big(d, PANEL + 210, "VERSION", 104, BLACK)
            label(d, PANEL + 322, "TEN SUSPECTS  " + chr(0xB7) + "  EVERY CLAIM SOURCED", 27, (120, 92, 10))
        if a > 0:
            label(d, PANEL + 54, "ONE TOOTH", 32, (120, 92, 10))
            big(d, PANEL + 104, "A MIXED INFECTION", 112, BLACK, scale=lerp(0.9, 1, pop(a)))
            label(d, PANEL + 262, "20" + chr(0x2013) + "30 SPECIES, LIVING AS A BIOFILM", 28, (120, 92, 10))
    else:
        a = seg(t, cue(1, "so"), cue(1, "so") + 0.3)
        label(d, PANEL + 56, "THE QUESTION EVERY RESIDENT ASKS", 27, GREY)
        big(d, PANEL + 104, "WHICH ONE IS", 104, YELLOW, scale=lerp(0.9, 1, pop(a)))
        big(d, PANEL + 222, "THE PROBLEM?", 104, YELLOW, scale=lerp(0.9, 1, pop(a)))
    captions(img, d, 1, t)
    return dict(note="EDUCATIONAL USE " + chr(0xB7) + " A TEACHING COMPOSITE")


# ───────────────────────────── 2 ───────────────────────────────
def scene2(img, d, t):
    masthead(d, 2, "CASE FILE")
    crowd(img, t, t0=-4, step=0)
    d = ImageDraw.Draw(img)
    tc = cue(2, "taxa")
    stamp(img, "NO CHARGE", RW / 2, 760, seg(t, cue(2, "linked"), cue(2, "linked") + 0.42))
    d = ImageDraw.Draw(img)
    panel(d)
    split = cue(2, "not")
    if t < split:
        k = seg(t, 0.25, tc + 0.15)
        label(d, PANEL + 58, "THE LARGEST SEMI-QUANTITATIVE SERIES", 27, (120, 92, 10))
        big(d, PANEL + 92, "%d" % max(1, int(40 * ease_io(k))), 190, BLACK)
        label(d, PANEL + 310, "TAXA TESTED  " + chr(0xB7) + "  128 CANALS", 30, BLACK)
    else:
        a = pop(seg(t, split, split + 0.36))
        d.line([(px(RW / 2), px(PANEL + 56)), (px(RW / 2), px(CAPS - 44))], fill=(214, 166, 30), width=px(4))
        big(d, PANEL + 70, "40", 150, BLACK, cx=RW / 4)
        label(d, PANEL + 248, "TAXA TESTED", 27, (120, 92, 10), cx=RW / 4, tracking=3)
        big(d, PANEL + 70, "0", 150, RED, cx=RW * 3 / 4, scale=lerp(1.5, 1, a))
        label(d, PANEL + 248, "LINKED BY PRESENCE", 27, RED, cx=RW * 3 / 4, tracking=3)
        if t > split + 0.5:
            label(d, PANEL + 310, "NO SINGLE SPECIES SEPARATED ABSCESS FROM NO SYMPTOMS", 26, (120, 92, 10))
    captions(img, d, 2, t)
    return dict(pmids=["29293651"], note="R" + chr(0xF4) + "CAS & SIQUEIRA 2018, PLOS ONE")


# ───────────────────────────── 3 ───────────────────────────────
FOUR = [("endodontalis", "P. ENDODONTALIS", 182, .60), ("baroniae", "P. BARONIAE", 426, .56),
        ("strep", "STREPTOCOCCUS", 664, .44), ("denticola", "T. DENTICOLA", 906, .50)]

def scene3(img, d, t):
    masthead(d, 3, "THE FOUR")
    cues = [cue(3, "porphyromonas"), cue(3, "prevotella"), cue(3, "streptococcus"), cue(3, "treponema")]
    fade = 1 - seg(t, cues[0] - 1.5, cues[0] - 0.2)
    if fade > 0:
        for k, x, y, sc in CROWD:
            place(img, k, x, y, sc, alpha=int(190 * fade))
    d = ImageDraw.Draw(img)
    f = font("oswald-700-normal", 23)
    for (k, nm, x, s), c in zip(FOUR, cues):
        a = seg(t, c - 0.18, c + 0.26)
        if a <= 0: continue
        y = 1012 + (1 - pop(a)) * 90
        ground(img, x, 1014, 92 * s * 1.9, a=int(100 * a))
        place(img, k, x, y, s, alpha=int(255 * a))
        dd = ImageDraw.Draw(img)
        lw = tw(dd, nm, f, 1.8) / SS
        yy = 1026
        dd.rounded_rectangle([px(x - lw / 2 - 16), px(yy), px(x + lw / 2 + 16), px(yy + 42)],
                             radius=px(5), fill=BLACK)
        text(dd, x, yy + 7, nm, f, YELLOW, "ma", tracking=1.8)
    d = ImageDraw.Draw(img)
    panel(d)
    c2 = cue(3, "hundred")
    if t < c2:
        a = pop(seg(t, 0.15, 0.5))
        big(d, PANEL + 66, "4", 180, BLACK, scale=lerp(1.4, 1, a))
        label(d, PANEL + 286, "OF 40 TAXA DID SEPARATE THEM", 30, BLACK)
    else:
        label(d, PANEL + 50, "BUT ONLY ABOVE", 27, (120, 92, 10))
        big(d, PANEL + 84, "100,000 CELLS", 118, BLACK)
        fr = ease_io(seg(t, c2, c2 + 1.5))
        bar(d, M, PANEL + 240, RW - 2 * M, 34, fr, RED)
        thx = M + (RW - 2 * M) * 0.62
        d.line([(px(thx), px(PANEL + 228)), (px(thx), px(PANEL + 286))], fill=BLACK, width=px(5))
        text(d, thx, PANEL + 292, "THRESHOLD", font("oswald-700-normal", 22), BLACK, "ma", tracking=2)
        text(d, M, PANEL + 292, "BACTERIAL LOAD IN THE CANAL", font("oswald-500-normal", 22), (120, 92, 10), tracking=1.6)
    captions(img, d, 3, t)
    return dict(pmids=["29293651"], note="FOUR TAXA, SIGNIFICANT AT >10^5 CELLS (P<0.05)")


# ───────────────────────────── 4 ───────────────────────────────
_dots = [(random.Random(7 + i).uniform(96, 984), random.Random(99 + i).uniform(255, 1010),
          random.Random(31 + i).uniform(15, 27), random.Random(5 + i).random(),
          random.Random(617 + i).random()) for i in range(96)]

def scene4(img, d, t):
    masthead(d, 4, "THE RULE")
    c1, c2 = cue(4, "instrumentation"), cue(4, "irrigation")
    k1, k2 = ease_io(seg(t, c1, c1 + 1.0)), ease_io(seg(t, c2, c2 + 1.1))
    keep = 1 - 0.72 * k1 - 0.24 * k2
    for x, y, r, u, g in _dots:
        if u > keep: continue
        col = P1 if g > 0.5 else V1
        d.ellipse([px(x - r), px(y - r), px(x + r), px(y + r)], fill=col.base, outline=col.out, width=px(4))
        d.ellipse([px(x - r * .42), px(y - r * .62), px(x + r * .1), px(y - r * .2)], fill=col.lite)
    if k1 > 0 and k1 < 1:                                            # the sweep
        sx = lerp(-60, RW + 60, k1)
        d.line([(px(sx), px(TOP + 20)), (px(sx), px(FLOOR + 20))], fill=(255, 255, 255, 180), width=px(10))
    text(d, M, TOP + 34, "BACTERIAL LOAD", font("oswald-700-normal", 24), (96, 92, 86), tracking=2.6)
    bar(d, M, TOP + 72, 300, 20, keep, RED, track=(214, 209, 198))
    panel(d)
    a = pop(seg(t, cue(4, "load"), cue(4, "load") + 0.3))
    big(d, PANEL + 42, "LOAD", 168, BLACK, scale=lerp(0.86, 1, a))
    b = seg(t, cue(4, "species"), cue(4, "species") + 0.3)
    if b > 0:
        yb = big(d, PANEL + 214, "NOT SPECIES", 92, (150, 112, 12))
        if b > 0.5:
            w = tw(d, "NOT SPECIES", font("anton-400-normal", 92)) / SS
            x0 = RW / 2 - w / 2
            d.line([(px(x0), px(PANEL + 266)), (px(x0 + w * clamp((b - 0.5) * 3)), px(PANEL + 266))],
                   fill=RED, width=px(8))
    if t > c1:
        chip(d, RW / 2, PANEL + 322, "WHAT SHAPING AND IRRIGATION ACTUALLY CHANGE", 24, center=True)
    captions(img, d, 4, t)
    return dict(pmids=["29293651", "6947391"], note="INSTRUMENTATION CUTS COUNTS 100" + chr(0x2013) + "1000x PER VISIT")


# ───────────────────────────── 5 ───────────────────────────────
def scene5(img, d, t):
    masthead(d, 5, "NO. 3")
    a = seg(t, 0.15, 0.55)
    if a > 0:
        ground(img, RW / 2, 1070, 190, a=int(110 * a))
        place(img, "faecalis", RW / 2, 1070 + (1 - pop(a)) * -40, 0.80, alpha=int(255 * a))
    d = ImageDraw.Draw(img)
    c77, c5 = cue(5, "seventy-seven"), cue(5, "five")
    for x, lab, val, c, cu in ((M + 60, "PERSISTENT", 77, RED, c77), (RW - M - 60, "ABSCESS", 5, (84, 150, 104), c5)):
        k = ease_io(seg(t, cu, cu + 0.85))
        if k <= 0: continue
        h = 430 * (val / 100) * k
        d.rounded_rectangle([px(x - 58), px(1040 - h), px(x + 58), px(1040)], radius=px(8), fill=c)
        text(d, x, 1040 - h - 66, "%d%%" % int(val * k), font("anton-400-normal", 62), BLACK, "ma")
        text(d, x, 1048, lab, font("oswald-700-normal", 23), (70, 66, 60), "ma", tracking=2.4)
    panel(d)
    cr = cue(5, "retreatment")
    if t < cr:
        label(d, PANEL + 56, "THE ONE YOU WERE TAUGHT TO FEAR", 27, (120, 92, 10))
        big(d, PANEL + 92, "E. FAECALIS", 128, BLACK)
        label(d, PANEL + 268, "77% OF PERSISTENT INFECTIONS " + chr(0xB7) + " 5% OF ABSCESSES", 28, BLACK)
    else:
        k = pop(seg(t, cr, cr + 0.35))
        label(d, PANEL + 52, "SO FILE IT CORRECTLY", 27, (120, 92, 10))
        big(d, PANEL + 86, "A RETREATMENT", 96, BLACK, scale=lerp(0.9, 1, k))
        big(d, PANEL + 192, "ORGANISM", 96, BLACK, scale=lerp(0.9, 1, k))
        label(d, PANEL + 310, "NOT AN ABSCESS ORGANISM", 28, RED)
    captions(img, d, 5, t)
    return dict(pmids=["14716262", "15107642"], note="PCR SERIES " + chr(0xB7) + " N=22 PERSISTENT")


# ───────────────────────────── 6 ───────────────────────────────
def ph_x(p): return 120 + (p - 9.0) / 3.0 * 840

def scene6(img, d, t):
    masthead(d, 6, "THE MYTH")
    cr, c1, ck, c5 = cue(6, "resistant"), cue(6, "one"), cue(6, "killed"), cue(6, "five")
    p = 9.0
    p = lerp(9.0, 11.1, ease_io(seg(t, cr, c1 + 0.25)))
    if t > ck: p = lerp(11.1, 11.5, ease_io(seg(t, ck, c5 + 0.15)))
    dead = seg(t, c5 + 0.2, c5 + 0.55)
    Y = 1000
    d.rounded_rectangle([px(110), px(Y - 16), px(970), px(Y + 16)], radius=px(16), fill=(214, 209, 198))
    d.rounded_rectangle([px(110), px(Y - 16), px(ph_x(p)), px(Y + 16)], radius=px(16), fill=(120, 170, 220))
    for v in (9, 10, 11, 12):
        x = ph_x(v)
        d.line([(px(x), px(Y - 30)), (px(x), px(Y + 30))], fill=(96, 92, 86), width=px(4))
        text(d, x, Y + 40, "pH %d" % v, font("oswald-700-normal", 24), (96, 92, 86), "ma", tracking=1.6)
    for v in (11.1, 11.5):
        x = ph_x(v)
        d.line([(px(x), px(Y - 24)), (px(x), px(Y + 24))], fill=(60, 56, 52), width=px(3))
    place(img, "faecalis", ph_x(p), Y - 36, 0.50, alpha=255 - int(96 * dead))
    d = ImageDraw.Draw(img)
    chip(d, ph_x(p), Y - 330, "pH %.1f" % p, 30, fill=BLACK, ink=YELLOW, center=True)
    stamp(img, "KILLED", ph_x(11.5) - 40, Y - 150, seg(t, c5 + 0.25, c5 + 0.6), size=60)
    d = ImageDraw.Draw(img)
    panel(d)
    if t < ck:
        label(d, PANEL + 58, "CALCIUM HYDROXIDE", 27, (120, 92, 10))
        big(d, PANEL + 92, "SURVIVES pH 11.1", 108, BLACK)
        label(d, PANEL + 272, "WHICH IS WHERE THE MYTH COMES FROM", 28, (120, 92, 10))
    else:
        k = pop(seg(t, ck, ck + 0.3))
        label(d, PANEL + 50, "BUT", 27, (120, 92, 10))
        big(d, PANEL + 80, "KILLED AT pH 11.5", 110, RED, scale=lerp(0.9, 1, k))
        if t > cue(6, "four"):
            label(d, PANEL + 268, "FOUR TENTHS OF A UNIT, IN A TOOTH YOU CANNOT MEASURE", 26, BLACK)
    captions(img, d, 6, t)
    return dict(pmids=["11985673"], note="EVANS 2002, INT ENDOD J")


# ───────────────────────────── 7 ───────────────────────────────
GATES = [(430, "CHEMOMECHANICAL", "PREPARATION"), (790, "CALCIUM", "HYDROXIDE")]

def scene7(img, d, t):
    masthead(d, 7, "THE SURVIVOR")
    cs, c47a, cp, c47b, ch = (cue(7, "still"), cue(7, "forty-seven"), cue(7, "preparation"),
                              cue(7, "forty-seven", 2), cue(7, "hydroxide"))
    x = 230
    x = lerp(230, 600, ease_io(seg(t, cs, cp)))
    if t > c47b - 0.3: x = lerp(600, 940, ease_io(seg(t, c47b - 0.3, ch)))
    for gx, l1, l2 in GATES:
        passed = x > gx
        col = (182, 176, 164) if not passed else (120, 170, 150)
        for yy in range(TOP + 96, 1040, 42):
            d.line([(px(gx), px(yy)), (px(gx), px(yy + 24))], fill=col, width=px(9))
        text(d, gx, TOP + 32, l1, font("oswald-700-normal", 23), (84, 80, 74), "ma", tracking=2)
        text(d, gx, TOP + 62, l2, font("oswald-700-normal", 23), (84, 80, 74), "ma", tracking=2)
    ground(img, x, 1074, 230, a=96)
    place(img, "strep", x, 1074, 0.62)
    d = ImageDraw.Draw(img)
    for gx, cu in ((430, cp), (790, ch)):
        k = seg(t, cu - 0.1, cu + 0.3)
        if k > 0:
            chip(d, gx, 600 + (1 - pop(k)) * 20, "47% STILL THERE", 26, fill=RED, ink=WHITE, center=True)
    panel(d)
    label(d, PANEL + 56, "THE REAL SURVIVORS", 27, (120, 92, 10))
    big(d, PANEL + 90, "STREPTOCOCCI", 122, BLACK)
    if t > c47a:
        label(d, PANEL + 272, "47% AFTER PREPARATION  " + chr(0xB7) + "  47% AFTER CALCIUM HYDROXIDE", 27, BLACK)
    captions(img, d, 7, t)
    return dict(pmids=["20003934", "21329812"], note="FACULTATIVE " + chr(0xB7) + " SURVIVAL, NOT TOXINS")


# ───────────────────────────── 8 ───────────────────────────────
PARTNERS = [("micra", 162, 1068, .30), ("baroniae", 330, 1082, .28), ("denticola", 206, 782, .26),
            ("alocis", 788, 1082, .30), ("dialister", 944, 1062, .34), ("actino", 898, 806, .26)]

def scene8(img, d, t):
    masthead(d, 8, "NO. 1")
    cf, co, ca = cue(8, "fusobacterium"), cue(8, "organism"), cue(8, "around")
    for i, (k, x, y, s) in enumerate(PARTNERS):
        a = seg(t, co + i * 0.22, co + i * 0.22 + 0.3)
        if a <= 0: continue
        d.line([(px(RW / 2), px(880)), (px(lerp(RW / 2, x, pop(a))), px(lerp(880, y - 70, pop(a))))],
               fill=(126, 120, 110), width=px(5))
    for i, (k, x, y, s) in enumerate(PARTNERS):
        a = seg(t, co + i * 0.22, co + i * 0.22 + 0.3)
        if a <= 0: continue
        place(img, k, x, y, s * (0.8 + 0.2 * pop(a)), alpha=int(255 * a))
    a = seg(t, 0.15, 0.6)
    if a > 0:
        ground(img, RW / 2, 1074, 150, a=int(110 * a))
        place(img, "nucleatum", RW / 2, 1074 + (1 - pop(a)) * -50, 0.78, alpha=int(255 * a))
    d = ImageDraw.Draw(img)
    panel(d)
    cs, cst = cue(8, "sixty"), cue(8, "still")
    if t < cst:
        k = seg(t, cs, cs + 0.5)
        label(d, PANEL + 54, "FUSOBACTERIUM NUCLEATUM", 27, (120, 92, 10))
        big(d, PANEL + 86, "%d%% OF ABSCESSES" % int(60 * ease_io(k)) if k > 0 else "TOP OF THE LIST", 108, BLACK)
        label(d, PANEL + 270, "THE ORGANISM THE BIOFILM IS BUILT AROUND", 28, BLACK)
    else:
        k = pop(seg(t, cst, cst + 0.35))
        label(d, PANEL + 52, "AND IT DOES NOT LEAVE", 27, (120, 92, 10))
        big(d, PANEL + 84, "40% STILL THERE", 112, RED, scale=lerp(0.9, 1, k))
        label(d, PANEL + 272, "AFTER CHEMOMECHANICAL PREPARATION", 28, BLACK)
    captions(img, d, 8, t)
    return dict(pmids=["29293651", "1494447", "20003934"], note="COAGGREGATION: THE BRIDGING ORGANISM")


# ───────────────────────────── 9 ───────────────────────────────
POINTS = [("made", "ASK HOW THE NUMBER WAS MADE",
           "Culture finds P. endodontalis in 5% of canals. Molecular, 59" + chr(0x2013) + "79%."),
          ("treat", "TREAT THE LOAD, NOT THE NAME",
           "Load is what shaping and irrigation move. It is the lever you hold."),
          ("community", "YOU ARE TREATING A COMMUNITY",
           "No single suspect explains the disease. The biofilm does.")]

def scene9(img, d, t):
    masthead(d, 9, "TAKE TO CLINIC")
    fh = font("anton-400-normal", 44)
    fb = font("libre-franklin-600-normal", 26)
    for i, (w, head, body) in enumerate(POINTS):
        c = cue(9, w)
        a = seg(t, c - 0.15, c + 0.3)
        if a <= 0: continue
        y = 260 + i * 268 + (1 - pop(a)) * 40
        d.rounded_rectangle([px(M), px(y), px(RW - M), px(y + 212)], radius=px(10),
                            fill=(249, 246, 239), outline=(206, 200, 188), width=px(3))
        d.rectangle([px(M), px(y), px(M + 12), px(y + 212)], fill=YELLOW)
        d.ellipse([px(M + 44), px(y + 34), px(M + 106), px(y + 96)], fill=BLACK)
        text(d, M + 75, y + 42, str(i + 1), font("anton-400-normal", 38), YELLOW, "ma")
        text(d, M + 132, y + 36, head, fh, BLACK, tracking=0.6)
        yy = y + 104
        for ln in wrap(d, body, fb, RW - 2 * M - 180):
            text(d, M + 132, yy, ln, fb, (62, 58, 54)); yy += 36
    panel(d)
    cur = 0
    for i, (w, head, body) in enumerate(POINTS):
        if t >= cue(9, w) - 0.15: cur = i
    label(d, PANEL + 56, "WHAT CHANGES ON MONDAY", 27, (120, 92, 10))
    f, size = fit_font(d, POINTS[cur][1], "anton-400-normal", RW - 2 * M, 104)
    ctext(d, PANEL + 96, POINTS[cur][1], f, BLACK)
    label(d, PANEL + 300, ("1" if cur == 0 else "2" if cur == 1 else "3") + " OF 3", 28, (150, 112, 12))
    captions(img, d, 9, t)
    return dict(pmids=["29293651", "14871344"], note="")


# ───────────────────────────── 10 ──────────────────────────────
END = ["denticola", "faecalis", "nucleatum", "endodontalis", "alocis"]

def scene10(img, d, t):
    masthead(d, 10, "CASE CLOSED")
    xs = [170, 370, 560, 760, 950]
    for i, (k, x) in enumerate(zip(END, xs)):
        a = seg(t, 0.1 + i * 0.1, 0.4 + i * 0.1)
        if a <= 0: continue
        ground(img, x, 1074, 110, a=int(100 * a))
        place(img, k, x, 1074 + (1 - pop(a)) * -30, 0.55, alpha=int(255 * a))
    d = ImageDraw.Draw(img)
    panel(d)
    a = pop(seg(t, 0.1, 0.5))
    big(d, PANEL + 40, "MOST WANTED", 150, BLACK, scale=lerp(0.9, 1, a))
    label(d, PANEL + 214, "10 SUSPECTS  " + chr(0xB7) + "  5 FAMILIES  " + chr(0xB7) + "  EVERY CLAIM SOURCED", 28, BLACK)
    if t > cue(10, "the", 2):
        chip(d, RW / 2, PANEL + 268, "FULL FILE AND PMIDs IN THE CAROUSEL", 26, center=True)
    captions(img, d, 10, t)
    return dict(note="EDUCATIONAL USE " + chr(0xB7) + " A TEACHING COMPOSITE, NOT A VALIDATED INDEX")


SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8, scene9, scene10]
TAIL = [0.35, 0.35, 0.35, 0.50, 0.35, 0.40, 0.35, 0.35, 0.40, 1.00]

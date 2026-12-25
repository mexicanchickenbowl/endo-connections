#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Darkfield-micrograph renderer for the mugshot panels.

Cells are drawn into three depth layers, blurred differentially for depth of
field, rim-lit the way scattered light renders a cell edge in darkfield, then
bloomed and grained. Supersampled 3x and downsampled for clean edges.
"""
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import math, random

SS = 3                      # supersample factor

# ── palettes ──────────────────────────────────────────────────────
PALE = dict(fill="#1B2E3C", rim="#DCEEF8", glow="#67B2D6", core="#395A70")
PIGM = dict(fill="#2E1B33", rim="#E6C9EC", glow="#A86FB8", core="#5A3463")   # black-pigmented
WARM = dict(fill="#2E2518", rim="#F2E3C4", glow="#C9A25E", core="#5E4C2E")


# ── primitive shape drawing (into a layer, at supersampled scale) ──
def _spindle_pts(cx, cy, length, width, angle):
    pts, steps = [], 30
    a = math.radians(angle); ca, sa = math.cos(a), math.sin(a)
    for side in (1, -1):
        rng = range(steps + 1) if side == 1 else range(steps, -1, -1)
        for i in rng:
            t = i / steps
            px = (t - 0.5) * length
            py = side * (width / 2) * (math.sin(math.pi * t) ** 0.55)
            pts.append((cx + px * ca - py * sa, cy + px * sa + py * ca))
    return pts


def _rod_pts(cx, cy, length, width, angle):
    a = math.radians(angle); ca, sa = math.cos(a), math.sin(a)
    half = max(0.0, (length - width) / 2); r = width / 2
    x0, y0 = cx - half * ca, cy - half * sa
    x1, y1 = cx + half * ca, cy + half * sa
    return (x0, y0, x1, y1, r)


def _draw_cell(d, kind, p, pal, rim_w):
    """Draw one cell: dim body + bright scattered-light rim."""
    fill, rim = pal["fill"], pal["rim"]
    if kind == "spindle":
        pts = _spindle_pts(*p)
        d.polygon(pts, fill=fill)
        d.line(pts + [pts[0]], fill=rim, width=rim_w, joint="curve")
    elif kind == "rod":
        x0, y0, x1, y1, r = _rod_pts(*p)
        a = math.atan2(y1 - y0, x1 - x0)
        pts, N = [], 22
        for i in range(N + 1):                       # cap around the far end
            th = a - math.pi / 2 + math.pi * i / N
            pts.append((x1 + r * math.cos(th), y1 + r * math.sin(th)))
        for i in range(N + 1):                       # cap around the near end
            th = a + math.pi / 2 + math.pi * i / N
            pts.append((x0 + r * math.cos(th), y0 + r * math.sin(th)))
        d.polygon(pts, fill=fill)
        d.line(pts + [pts[0]], fill=rim, width=rim_w, joint="curve")
    elif kind == "coccus":
        cx, cy, r = p
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=rim, width=rim_w)
    elif kind == "helix":
        cx, cy, length, amp, turns, angle = p
        a = math.radians(angle); ca, sa = math.cos(a), math.sin(a)
        pts, steps = [], 260
        for i in range(steps + 1):
            t = i / steps
            px = (t - 0.5) * length
            env = math.sin(math.pi * t) ** 0.4
            py = math.sin(t * turns * 2 * math.pi) * amp * env
            pts.append((cx + px * ca - py * sa, cy + px * sa + py * ca))
        for i in range(len(pts) - 1):
            t = i / len(pts)
            lw = max(2, int(rim_w * 2.4 * (math.sin(math.pi * t) ** 0.5)))
            d.line([pts[i], pts[i + 1]], fill=rim, width=lw)
    elif kind == "branch":
        cx, cy, length, angle, width, depth, rnd = p
        _branch_rec(d, cx, cy, length, angle, width, depth, rnd, pal, rim_w)


def _branch_rec(d, cx, cy, length, angle, width, depth, rnd, pal, rim_w):
    if depth <= 0:
        return
    a = math.radians(angle)
    x1, y1 = cx + math.cos(a) * length, cy + math.sin(a) * length
    d.line([(cx, cy), (x1, y1)], fill=pal["fill"], width=int(width))
    d.line([(cx, cy), (x1, y1)], fill=pal["rim"], width=max(2, int(width * 0.42)))
    for da in (-34, 30):
        _branch_rec(d, x1, y1, length * 0.74, angle + da + rnd.randint(-9, 9),
                    width * 0.78, depth - 1, rnd, pal, rim_w)


# ── morphology specs ──────────────────────────────────────────────
# each entry: (depth, kind, params...) authored against a 330 box, scaled by s
def _cells(morph, s, rnd, O):
    """O = (ox, oy) centre of the tile in supersampled px."""
    C = []
    ox, oy = O
    def sp(d_, cx, cy, L, W, A): C.append((d_, "spindle", (ox+cx*s, oy+cy*s, L*s, W*s, A)))
    def rd(d_, cx, cy, L, W, A): C.append((d_, "rod", (ox+cx*s, oy+cy*s, L*s, W*s, A)))
    def co(d_, cx, cy, r):       C.append((d_, "coccus", (ox+cx*s, oy+cy*s, r*s)))
    def hx(d_, cx, cy, L, am, t, A): C.append((d_, "helix", (ox+cx*s, oy+cy*s, L*s, am*s, t, A)))

    if morph == "fusiform":
        sp(2, -96, -112, 128, 15, 26); sp(2, 104, 96, 112, 14, -32)
        sp(1, -58, 70, 150, 19, 12);  sp(1, 86, -84, 134, 17, 44)
        sp(0, -26, -46, 182, 25, 18); sp(0, 34, 18, 196, 27, -11)
        sp(0, -44, 104, 150, 21, 7)
    elif morph == "coccobacillus_dark":
        rd(2, -108, -104, 54, 26, 20); rd(2, 110, 82, 50, 24, -30)
        rd(1, 62, -98, 62, 30, -22);   rd(1, -96, 74, 58, 28, 14)
        rd(0, -54, -40, 76, 36, 16);   rd(0, 24, 16, 82, 38, -14)
        rd(0, -18, 92, 70, 34, 30);    rd(0, 92, -22, 66, 32, 50)
    elif morph == "diplococcus":
        for d_, ch, r in ((2, [(-112, -104), (-74, -96)], 17),
                          (2, [(104, 92), (138, 104)], 16),
                          (1, [(84, -96), (120, -84)], 21),
                          (1, [(-118, 58), (-82, 70)], 21),
                          (0, [(-66, -52), (-18, -42)], 28),
                          (0, [(40, -8), (88, 2)], 28),
                          (0, [(-40, 70), (8, 80), (56, 84)], 27)):
            for i in range(len(ch) - 1):
                C.append((d_, "link", (ox+ch[i][0]*s, oy+ch[i][1]*s, ox+ch[i+1][0]*s, oy+ch[i+1][1]*s, r*s*0.5)))
            for (x, y) in ch:
                co(d_, x, y, r)
    elif morph == "strep_chain":
        for d_, ch, r in ((2, [(-126, -110), (-92, -102), (-58, -98)], 14),
                          (1, [(72, -92), (106, -84), (140, -80)], 18),
                          (0, [(-104, -34), (-62, -26), (-20, -22), (22, -26), (64, -36)], 24),
                          (0, [(-72, 58), (-30, 68), (12, 72), (54, 66), (96, 52)], 23),
                          (1, [(-20, 128), (20, 136), (60, 130)], 20)):
            for i in range(len(ch) - 1):
                C.append((d_, "link", (ox+ch[i][0]*s, oy+ch[i][1]*s, ox+ch[i+1][0]*s, oy+ch[i+1][1]*s, r*s*0.5)))
            for (x, y) in ch:
                co(d_, x, y, r)
    elif morph == "spirochete":
        hx(2, 20, -128, 200, 18, 4.0, -14)
        hx(1, -16, 118, 230, 22, 5.0, 12)
        hx(0, 0, -44, 290, 32, 4.6, -7)
        hx(0, -10, 44, 268, 27, 5.4, 9)
    elif morph == "pleomorphic":
        sp(2, -104, -98, 86, 20, 18); sp(2, 98, 88, 74, 18, -26)
        sp(1, 66, -74, 118, 22, -12); sp(1, -92, 56, 92, 24, 40)
        sp(0, -46, -42, 112, 32, 14); sp(0, 36, 10, 150, 26, -9)
        sp(0, -24, 86, 80, 34, 28)
    elif morph == "short_rod_dark":
        rd(2, -110, -98, 62, 22, 14); rd(2, 104, 86, 58, 21, -24)
        rd(1, 70, -88, 72, 26, -18);  rd(1, -98, 66, 66, 25, 10)
        rd(0, -52, -40, 92, 32, 12);  rd(0, 30, 6, 100, 34, -16)
        rd(0, -20, 88, 84, 30, 26);   rd(0, 96, -30, 76, 28, 44)
    elif morph == "cocci_cluster":
        for (x, y) in [(-124, -108), (118, 96), (-130, 86), (126, -96)]:
            co(2, x, y, 12)
        for (x, y) in [(-96, -30), (92, -46), (-70, 108), (84, 48)]:
            co(1, x, y, 16)
        for (x, y) in [(0, 0), (40, -22), (-38, -28), (19, 38), (-24, 35), (57, 19),
                       (-62, 8), (8, -54), (-8, 73), (76, -41), (46, 68), (-84, -62)]:
            co(0, x, y, 20)
    elif morph == "filament":
        rd(2, -70, -118, 170, 9, 7);  rd(2, 80, 122, 150, 8, -9)
        rd(1, 44, -66, 210, 11, -6);  rd(1, -56, 92, 196, 11, 12)
        rd(0, -18, -26, 252, 15, 9);  rd(0, 22, 36, 268, 14, -6)
    elif morph == "tiny_coccobacillus":
        rd(2, -116, -100, 32, 16, 18); rd(2, 112, 92, 30, 15, -26)
        rd(2, -104, 104, 28, 14, 8)
        rd(1, 66, -92, 38, 19, -22);   rd(1, -88, 50, 36, 18, 12)
        rd(0, -46, -36, 50, 25, 16);   rd(0, 26, -6, 54, 27, -20)
        rd(0, -14, 62, 48, 24, 6);     rd(0, 72, 50, 46, 23, 32)
        rd(0, -82, -92, 44, 22, -10)
    elif morph == "branching":
        C.append((1, "branch", (ox-82*s, oy+118*s, 44*s, -78, 9*s, 3, rnd)))
        C.append((0, "branch", (ox+6*s, oy+134*s, 62*s, -90, 13*s, 4, rnd)))
    elif morph == "yeast":
        co(2, -118, -96, 18); co(2, 112, 96, 16)
        co(1, 96, -72, 24);   rd(1, -96, 78, 110, 18, -16)
        co(0, -56, -34, 38);  co(0, 14, -66, 30); co(0, 96, -30, 23)
        rd(0, 58, 30, 158, 28, 26); rd(0, -34, 72, 128, 26, -14)
    return C


PIGMENTED = {"coccobacillus_dark", "short_rod_dark"}
WARMSET = {"branching"}


def micrograph(morph, size, seed=3, height=None, ss=None):
    """Darkfield micrograph. Square by default; pass `height` for a wide band,
    in which case the cell field is repeated across the width with jitter."""
    rnd = random.Random(seed)
    ss = ss or SS
    height = height or size
    SW, SH = int(size * ss), int(height * ss)
    s = (height / 330.0) * ss
    pal = PIGM if morph in PIGMENTED else (WARM if morph in WARMSET else PALE)

    n = max(1, round(size / float(height)))
    cells = []
    for i in range(n):
        ox = SW * (i + 0.5) / n
        oy = SH / 2.0 + (0 if i == 0 else rnd.uniform(-0.07, 0.07) * SH)
        sub = random.Random(seed * 131 + i * 17)
        cells += _cells(morph, s, sub, (ox, oy))
    rim_w = max(2, int(2.6 * ss))

    # three depth layers
    layers = {}
    for depth in (2, 1, 0):
        lay = Image.new("RGBA", (SW, SH), (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        for cd, kind, p in cells:
            if cd != depth:
                continue
            if kind == "link":                       # chain connector between cocci
                x0, y0, x1, y1, w = p
                d.line([(x0, y0), (x1, y1)], fill=pal["fill"], width=int(w * 1.5))
            else:
                _draw_cell(d, kind, p, pal, rim_w if depth == 0 else max(2, rim_w - 2))
        layers[depth] = lay

    # depth of field + dimming for distance
    layers[2] = layers[2].filter(ImageFilter.GaussianBlur(7.5 * ss / 3))
    layers[1] = layers[1].filter(ImageFilter.GaussianBlur(2.6 * ss / 3))
    for depth, op in ((2, 0.40), (1, 0.70)):
        a = layers[depth].getchannel("A").point(lambda v, o=op: int(v * o))
        layers[depth].putalpha(a)

    # ── compose over a dark field with a faint central glow ──
    field = Image.new("RGB", (SW, SH), "#070B10")
    gl = Image.new("L", (SW, SH), 0)
    ImageDraw.Draw(gl).ellipse([SW * 0.06, SH * 0.06, SW * 0.94, SH * 0.94], fill=46)
    field = Image.composite(Image.new("RGB", (SW, SH), pal["fill"]),
                            field, gl.filter(ImageFilter.GaussianBlur(SH * 0.22)))

    for depth in (2, 1, 0):
        field = Image.alpha_composite(field.convert("RGBA"), layers[depth]).convert("RGB")

    # ── bloom: bright areas blurred and screened back ──
    bright = field.point(lambda v: max(0, v - 118) * 2)
    bloom = bright.filter(ImageFilter.GaussianBlur(SH * 0.028))
    field = ImageChops.screen(field, bloom.point(lambda v: int(v * 0.62)))

    # ── vignette ──
    vg = Image.new("L", (SW, SH), 0)
    ImageDraw.Draw(vg).ellipse([-SW * 0.14, -SH * 0.18, SW * 1.14, SH * 1.18], fill=255)
    vg = vg.filter(ImageFilter.GaussianBlur(SH * 0.10))
    field = Image.composite(field, Image.new("RGB", (SW, SH), "#05080C"),
                            vg.point(lambda p: int(255 - (255 - p) * 0.82)))

    out = field.resize((size, height), Image.LANCZOS)

    # ── sensor grain ──
    px = out.load()
    for y in range(height):
        for x in range(0, size, 2):
            n = rnd.randint(-7, 7)
            r, g, b = px[x, y]
            px[x, y] = (max(0, min(255, r + n)), max(0, min(255, g + n)),
                        max(0, min(255, b + n)))
    return out

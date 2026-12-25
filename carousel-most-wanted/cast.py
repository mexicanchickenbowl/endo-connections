#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""The suspects.

Each organism is drawn as a character whose BODY is its real morphology and
whose COLOUR is its Gram reaction (violet = Gram-positive, pink = Gram-negative).
Each stands against a height chart in microns, and its height on that chart
falls inside the published size range for the species. Hats are not to scale.

A character function draws onto a Fig (a transparent, slide-sized layer) and
returns a spec: the chart scale, where the booking board goes and who holds it.
"""
import math
import numpy as np
from kit import *

WHITE, INK = (255, 255, 255), (24, 22, 26)
OW = 8                                   # body outline, 1080 units


def mix(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


class Suit:
    """A body colour with its shade, highlight and outline."""
    def __init__(self, base, toward=(44, 8, 84)):
        self.base = base
        self.shade = mix(base, toward, 0.30)
        self.lite = mix(base, WHITE, 0.46)
        self.out = mix(base, (6, 2, 16), 0.80)


def gram_pos(base): return Suit(base, (44, 8, 84))
def gram_neg(base): return Suit(base, (120, 6, 70))


# ───────────────────────── geometry ─────────────────────────────
def rot(pts, cx, cy, deg):
    a = math.radians(deg); ca, sa = math.cos(a), math.sin(a)
    return [(cx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca) for x, y in pts]


def arc_pts(x0, y0, x1, y1, sag, n=18):
    """A bowed line from A to B; sag > 0 bows downward on screen."""
    return [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n + sag * math.sin(math.pi * i / n)) for i in range(n + 1)]


def spline(pts, per=14):
    """Catmull-Rom through the given points."""
    P = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(per):
            t = k / per
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t
                                    + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t ** 3) for j in (0, 1)))
    out.append(pts[-1])
    return out


def resample(pts, step):
    out = [pts[0]]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) / step))
        out += [(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n) for k in range(1, n + 1)]
    return out


def dome(cx, by, rx, ry, n=40):
    """Half-ellipse standing on the baseline y = by."""
    return [(cx - rx * math.cos(math.pi * k / n), by - ry * math.sin(math.pi * k / n)) for k in range(n + 1)]


def pill(cx, cy, a, b, n=3.0, flare=0.0, k=120):
    """Superellipse (a rounded rod). flare > 0 widens the bottom: a pear."""
    pts = []
    for i in range(k):
        t = 2 * math.pi * i / k
        c, s = math.cos(t), math.sin(t)
        x = a * math.copysign(abs(c) ** (2 / n), c); y = b * math.copysign(abs(s) ** (2 / n), s)
        pts.append((cx + x * (1 + flare * y / b), cy + y))
    return pts


def _shift(a, dx, dy):
    out = np.zeros_like(a); h, w = a.shape
    sx0, sx1, sy0, sy1 = max(0, -dx), min(w, w - dx), max(0, -dy), min(h, h - dy)
    out[sy0 + dy:sy1 + dy, sx0 + dx:sx1 + dx] = a[sy0:sy1, sx0:sx1]
    return out


# ───────────────────────── the figure ───────────────────────────
class Fig:
    def __init__(self, floor=590, cx=540):
        self.floor, self.cx = floor, cx
        self.img = Image.new("RGBA", CANVAS, (0, 0, 0, 0))
        self.c = ImageDraw.Draw(self.img)
        self.S = None
        self._reset()

    def _reset(self):
        self.m = Image.new("L", CANVAS, 0); self.md = ImageDraw.Draw(self.m)
        self.o = Image.new("L", CANVAS, 0); self.od = ImageDraw.Draw(self.o)

    # body primitives: accumulate into a fill mask and an (enlarged) outline mask
    def poly(self, pts):
        P = [(px(x), px(y)) for x, y in pts]
        self.md.polygon(P, fill=255)
        self.od.polygon(P, fill=255)
        self.od.line(P + P[:2], fill=255, width=px(2 * OW), joint="curve")

    def ell(self, x, y, rx, ry, turn=0):
        pts = [(x + rx * math.cos(2 * math.pi * k / 120), y + ry * math.sin(2 * math.pi * k / 120)) for k in range(120)]
        self.poly(rot(pts, x, y, turn) if turn else pts)

    def tube(self, pts, r, step=1.5):
        pts = resample(pts, step); n = len(pts)
        for i, (x, y) in enumerate(pts):
            rr = r(i / max(1, n - 1)) if callable(r) else r
            self.md.ellipse([px(x - rr), px(y - rr), px(x + rr), px(y + rr)], fill=255)
            self.od.ellipse([px(x - rr - OW), px(y - rr - OW), px(x + rr + OW), px(y + rr + OW)], fill=255)

    def commit(self, suit, alpha=255, outline=True, depth=24, rim=None, rim_a=0.6):
        """Shade the accumulated body (cel shadow lower-right, optional rim light
        upper-left), composite it, and start a fresh body."""
        self.S = suit
        bb = self.o.getbbox()
        if not bb: return
        p = px(44)
        bb = (max(0, bb[0] - p), max(0, bb[1] - p), min(CANVAS[0], bb[2] + p), min(CANVAS[1], bb[3] + p))
        m = np.asarray(self.m.crop(bb).filter(ImageFilter.GaussianBlur(0.9)), np.float32) / 255
        o = np.asarray(self.o.crop(bb).filter(ImageFilter.GaussianBlur(0.9)), np.float32) / 255
        lit = m * _shift(m, -px(depth * 0.72), -px(depth))
        col = np.array(suit.shade, np.float32) * (1 - lit[..., None]) + np.array(suit.base, np.float32) * lit[..., None]
        if rim:
            i, t = px(rim[0]), px(rim[1])
            band = m * _shift(m, i, i) * (1 - _shift(m, i + t, i + t))
            band = np.asarray(Image.fromarray((band * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(px(1.2))), np.float32) / 255
            col = col * (1 - band[..., None] * rim_a) + np.array(suit.lite, np.float32) * band[..., None] * rim_a
        if outline:
            rgb = np.array(suit.out, np.float32) * (1 - m[..., None]) + col * m[..., None]
            a = np.maximum(o, m)
        else:
            rgb, a = col, m
        out = np.dstack([rgb, a * alpha]).clip(0, 255).astype(np.uint8)
        self.img.alpha_composite(Image.fromarray(out, "RGBA"), (bb[0], bb[1]))
        self.last = (bb, self.m.crop(bb))
        self._reset()

    def clip(self):
        """Start drawing something that must stay inside the last body (a bandage,
        a headband). Returns an ImageDraw; call unclip() to composite it."""
        self._tmp = Image.new("RGBA", CANVAS, (0, 0, 0, 0))
        return ImageDraw.Draw(self._tmp)

    def unclip(self):
        bb, m = self.last
        full = Image.new("L", CANVAS, 0); full.paste(m, (bb[0], bb[1]))
        self._tmp.putalpha(ImageChops.multiply(self._tmp.getchannel("A"), full))
        self.img.alpha_composite(self._tmp)

    # ── features, drawn straight onto the figure ──
    def P(self, pts): return [(px(x), px(y)) for x, y in pts]

    def shine(self, x, y, rx, ry, turn=-24, a=190, col=None):
        lay = Image.new("RGBA", CANVAS, (0, 0, 0, 0))
        pts = rot([(x + rx * math.cos(2 * math.pi * k / 60), y + ry * math.sin(2 * math.pi * k / 60)) for k in range(60)], x, y, turn)
        ImageDraw.Draw(lay).polygon(self.P(pts), fill=(col or self.S.lite) + (a,))
        self.img.alpha_composite(lay)

    def stroke(self, pts, w=7, fill=None):
        fill = fill or self.S.out; P = self.P(pts)
        self.c.line(P, fill=fill, width=px(w), joint="curve")
        for (x, y) in (P[0], P[-1]):
            self.c.ellipse([x - px(w) / 2, y - px(w) / 2, x + px(w) / 2, y + px(w) / 2], fill=fill)

    def shape(self, pts, fill, ow=6, out=None):
        P = self.P(pts)
        self.c.polygon(P, fill=fill)
        if ow: self.c.line(P + P[:2], fill=out or self.S.out, width=px(ow), joint="curve")

    def dot(self, x, y, r, fill=None, ow=0, out=None):
        self.c.ellipse([px(x - r), px(y - r), px(x + r), px(y + r)], fill=fill or self.S.out,
                       outline=(out or self.S.out) if ow else None, width=px(ow) if ow else 0)

    def eye(self, x, y, rx=30, ry=26, look=(5, 3), lid=None, pr=11, ow=6, lidc=None):
        """lid: None = wide open; 0 = half shut; larger = less lid (degrees)."""
        c, box = self.c, [px(x - rx), px(y - ry), px(x + rx), px(y + ry)]
        c.ellipse(box, fill=WHITE, outline=self.S.out, width=px(ow))
        lx, ly = x + look[0], y + look[1]
        c.ellipse([px(lx - pr), px(ly - pr), px(lx + pr), px(ly + pr)], fill=self.S.out)
        g = pr * 0.45
        c.ellipse([px(lx - pr * .55), px(ly - pr * .72), px(lx - pr * .55 + g), px(ly - pr * .72 + g)], fill=WHITE)
        if lid is not None:
            c.chord(box, 180 + lid, 360 - lid, fill=lidc or self.S.shade, outline=self.S.out, width=px(ow))

    def brow(self, x0, y0, x1, y1, th=15, fill=None):
        self.stroke([(x0, y0), (x1, y1)], th, fill)


def hand(d, x, y, suit, w=60, h=48, ow=7):
    """A hand gripping the top edge of the booking board (d = ImageDraw, 1080 units)."""
    d.rounded_rectangle([px(x - w / 2), px(y - h * .46), px(x + w / 2), px(y + h * .54)], radius=px(h * .46),
                        fill=suit.base, outline=suit.out, width=px(ow))
    for k in (-w / 6, w / 6):
        d.line([(px(x + k), px(y + 2)), (px(x + k), px(y + h * .5))], fill=suit.out, width=px(max(3, ow - 2)))


# ───────────────────────── wardrobe ─────────────────────────────
HAT, GOLD, RED, CREAM = (32, 30, 38), (255, 200, 44), (226, 52, 44), (240, 232, 214)


def _place(pts, x, y, w, turn):
    return rot([(x + px_ * w, y + py_ * w) for px_, py_ in pts], x, y, turn)


def _brim(rx, ry, curl=0.0, n=48):
    return [(rx * math.cos(2 * math.pi * k / n), ry * math.sin(2 * math.pi * k / n) - curl * math.cos(2 * math.pi * k / n) ** 2) for k in range(n)]


def fedora(F, x, y, w, turn=0, col=HAT, band=GOLD):
    crown = [(-.30, .02), (-.285, -.20), (-.25, -.37), (-.13, -.46), (0, -.39), (.13, -.46), (.25, -.37), (.285, -.20), (.30, .02)]
    F.shape(_place(kit_chaikin(crown), x, y, w, turn), col, out=INK)
    F.shape(_place([(-.297, -.02), (-.287, -.12), (.287, -.12), (.297, -.02)], x, y, w, turn), band, ow=0)
    F.shape(_place(_brim(.5, .075, .05), x, y, w, turn), col, out=INK)


def bowler(F, x, y, w, turn=0, col=HAT, band=GOLD):
    F.shape(_place(dome(0, .02, .31, .33), x, y, w, turn), col, out=INK)
    F.shape(_place([(-.305, -.02), (-.30, -.10), (.30, -.10), (.305, -.02)], x, y, w, turn), band, ow=0)
    F.shape(_place(_brim(.47, .06, .05), x, y, w, turn), col, out=INK)


def beanie(F, x, y, w, turn=0, col=HAT, cuff=(62, 60, 72)):
    F.shape(_place(dome(0, 0, .5, .56), x, y, w, turn), col, out=INK)
    F.shape(_place(pill(0, .06, .55, .13, n=5), x, y, w, turn), cuff, out=INK)
    for k in (-.3, -.1, .1, .3):
        F.stroke(_place([(k, -.02), (k, .14)], x, y, w, turn), 3, INK)


def snapback(F, x, y, w, turn=0, col=(28, 168, 160), side=-1):
    """Baseball cap worn backwards; the peak pokes out to `side`."""
    F.shape(_place(pill(side * .66, -.03, .34, .075, n=3), x, y, w, turn), mix(col, INK, .25), out=INK)
    F.shape(_place(dome(0, 0, .5, .5), x, y, w, turn), col, out=INK)
    F.stroke(_place([(-.5, -.01), (.5, -.01)], x, y, w, turn), 6, INK)
    F.shape(_place(dome(0, .0, .17, .13), x, y, w, turn), mix(col, INK, .25), ow=5, out=INK)   # strap gap
    F.dot(*_place([(0, -.50)], x, y, w, turn)[0], w * .045, mix(col, WHITE, .3), ow=4, out=INK)


def flatcap(F, x, y, w, turn=0, col=(150, 116, 78), side=1):
    top = [(-.52 * side, .02), (-.51 * side, -.15), (-.36 * side, -.29), (0, -.35), (.34 * side, -.30), (.55 * side, -.15), (.60 * side, .02)]
    peak = [(.16 * side, -.03), (.80 * side, -.01), (.77 * side, .08), (.20 * side, .08)]
    F.shape(_place(kit_chaikin(peak), x, y, w, turn), mix(col, INK, .35), out=INK)
    F.shape(_place(kit_chaikin(top), x, y, w, turn), col, out=INK)
    F.stroke(_place([(-.05 * side, -.34), (.02 * side, -.20), (.0, 0)], x, y, w, turn), 3, mix(col, INK, .5))
    F.dot(*_place([(-.02 * side, -.345)], x, y, w, turn)[0], w * .04, mix(col, INK, .35), ow=3, out=INK)


def helmet(F, x, y, w, turn=0, col=(104, 122, 66)):
    F.shape(_place(dome(0, 0, .5, .50) + [(.56, .04), (-.56, .04)], x, y, w, turn), col, out=INK)
    F.stroke(_place([(-.5, -.03), (.5, -.03)], x, y, w, turn), 5, mix(col, INK, .5))
    F.shine(*_place([(-.2, -.3)], x, y, w, turn)[0], w * .14, w * .05, turn - 24, 150, mix(col, WHITE, .5))


def kit_chaikin(pts, n=2):
    from kit import _chaikin
    return _chaikin(pts, n)


def bandaid(F, x, y, w=46, turn=30, col=(236, 196, 150)):
    for t in (turn, turn + 90):
        F.shape(rot(pill(x, y, w / 2, w * .17, n=4, k=40), x, y, t), col, ow=4, out=mix(col, INK, .6))
    F.dot(x, y, w * .1, mix(col, INK, .25))


# ───────────────────────── the cast ─────────────────────────────
V1, V2, V3 = gram_pos((128, 82, 218)), gram_pos((102, 100, 232)), gram_pos((152, 76, 206))
V4, V5 = gram_pos((120, 112, 238)), gram_pos((98, 84, 202))
P1, P2, P3 = gram_neg((238, 86, 134)), gram_neg((214, 58, 106)), gram_neg((244, 122, 128))
P4, P5 = gram_neg((246, 150, 180)), gram_neg((240, 104, 150))
GLOVE = Suit((250, 248, 242), (150, 150, 160)); GLOVE.out = INK


def board(w=520, h=112, lift=8, tilt=2.0, size=56):
    return dict(w=w, h=h, lift=lift, tilt=tilt, size=size)


def faecalis(F, arms=True):
    """Enterococcus faecalis: ovoid cocci, 0.5-1.0 um, in pairs and short chains."""
    S, cx, FL = V1, F.cx, F.floor
    A, B = 186, 168
    CY, LX, RX = FL - B + 4, cx - A + 6, cx + A - 6
    F.ell(RX, CY, A, B, -3); F.commit(S); F.shine(RX - 88, CY - 118, 52, 24)
    F.ell(LX, CY, A, B, 3); F.commit(S); F.shine(LX - 88, CY - 118, 52, 24)
    ey = CY - 92                                              # the heavy
    F.eye(LX - 62, ey, lid=12); F.eye(LX + 52, ey, lid=12)
    F.brow(LX - 106, ey - 54, LX - 26, ey - 30, 17); F.brow(LX + 98, ey - 54, LX + 18, ey - 30, 17)
    F.stroke(arc_pts(LX - 50, ey + 84, LX + 40, ey + 84, -13), 8)
    F.stroke([(LX + 106, ey - 4), (LX + 134, ey + 62)], 5)
    for t in (0.2, 0.5, 0.8):
        sx, sy = LX + 106 + 28 * t, ey - 4 + 66 * t
        F.stroke([(sx - 11, sy + 5), (sx + 11, sy - 5)], 4)
    e2 = CY - 94; pcx, pcy = RX - 58, e2 + 2                  # the wise guy
    F.stroke([(RX - A + 30, e2 - 74), (pcx, pcy - 6), (RX + A - 8, e2 + 20)], 8)
    F.shape([(pcx - 40, pcy - 30), (pcx + 40, pcy - 30), (pcx + 30, pcy + 26), (pcx, pcy + 40), (pcx - 30, pcy + 26)], S.out, ow=0)
    F.c.ellipse([px(pcx - 40), px(pcy - 42), px(pcx + 40), px(pcy - 16)], fill=S.out)
    F.eye(RX + 66, e2 + 2, look=(-6, 2))
    F.brow(RX + 24, e2 - 44, RX + 108, e2 - 62, 15)
    F.stroke(arc_pts(RX - 36, e2 + 86, RX + 72, e2 + 68, 22), 8)
    F.stroke([(RX + 72, e2 + 68), (RX + 84, e2 + 54)], 7)
    F.stroke([(RX + 34, e2 + 86), (RX + 122, e2 + 112)], 9)
    F.stroke([(RX + 36, e2 + 86.5), (RX + 120, e2 + 111.5)], 4, (236, 206, 150))
    F.dot(RX + 122, e2 + 46, 6)
    return dict(um=2 * B / 0.9, ticks=[(0.25, 0), (0.5, 1), (0.75, 0), (1.0, 1)], fmt="%.1f", board=board(),
                hands=[(cx - 226, S), (cx - 62, S), (cx + 70, S), (cx + 230, S)],
                shadows=[(LX, A * .9), (RX, A * .9)], head=(LX, CY - 44, 150))


def strep(F, arms=True):
    """Streptococcus: cocci 0.6-1.0 um in chains."""
    S, cx, FL = V2, F.cx, F.floor
    xs = [cx + (i - 1.5) * 212 for i in range(4)]
    ry, tl = [104, 111, 106, 113], [-4, 3, -3, 4]
    for i in range(4):
        x, r = xs[i], ry[i]; cy = FL - r + 3; top = cy - r
        F.ell(x, cy, r * 1.07, r, tl[i]); F.commit(S, depth=18); F.shine(x - 52, top + 34, 32, 14)
        e = top + 56
        if i == 0:                                           # tin hat, jaw set
            F.eye(x - 34, e + 12, 19, 16, (3, 2), lid=18, pr=7, ow=5); F.eye(x + 34, e + 12, 19, 16, (3, 2), lid=18, pr=7, ow=5)
            helmet(F, x - 2, top + 50, 206, -5)
            F.shape(pill(x, e + 50, 30, 11, n=5, k=40), WHITE, ow=5)
            for k in (-10, 10): F.stroke([(x + k, e + 41), (x + k, e + 59)], 3)
        elif i == 1:                                         # black eye, head wrap
            d = F.clip()
            d.polygon(F.P([(x - 130, top + 44), (x + 130, top - 6), (x + 130, top + 30), (x - 130, top + 80)]), fill=CREAM + (255,))
            d.line(F.P([(x - 130, top + 44), (x + 130, top - 6)]), fill=INK + (255,), width=px(5))
            d.line(F.P([(x - 130, top + 80), (x + 130, top + 30)]), fill=INK + (255,), width=px(5))
            d.line(F.P([(x - 130, top + 62), (x + 130, top + 12)]), fill=(196, 186, 164, 255), width=px(3))
            F.unclip()
            F.dot(x - 34, e + 14, 27, mix(S.shade, INK, .45))
            F.eye(x - 34, e + 14, 18, 15, (4, 2), lid=0, pr=7, ow=5); F.eye(x + 34, e + 14, 19, 17, (4, 2), pr=7, ow=5)
            F.brow(x + 14, e - 12, x + 56, e - 16, 10)
            F.stroke(arc_pts(x - 22, e + 50, x + 26, e + 48, 9), 6)
        elif i == 2:                                         # plaster, missing tooth
            F.eye(x - 34, e + 4, 19, 17, (-3, 2), pr=7, ow=5); F.eye(x + 34, e + 4, 19, 17, (-3, 2), pr=7, ow=5)
            F.brow(x - 58, e - 26, x - 14, e - 20, 10); F.brow(x + 58, e - 26, x + 14, e - 20, 10)
            bandaid(F, x + 50, top + 34, 44, 28)
            F.shape([(x - 34, e + 34), (x + 34, e + 34)] + arc_pts(x + 34, e + 34, x - 34, e + 34, 30, 14), (60, 20, 40), ow=6)
            F.shape([(x - 24, e + 36), (x - 4, e + 36), (x - 4, e + 46), (x - 24, e + 46)], WHITE, ow=0)
            F.shape([(x + 8, e + 36), (x + 26, e + 36), (x + 26, e + 46), (x + 8, e + 46)], WHITE, ow=0)
        else:                                                # winking, scarred
            F.stroke(arc_pts(x - 52, e + 8, x - 18, e + 8, -12), 6)
            F.eye(x + 34, e + 6, 19, 17, (-4, 1), pr=7, ow=5)
            F.brow(x - 56, e - 18, x - 14, e - 14, 10); F.brow(x + 12, e - 20, x + 58, e - 30, 10)
            F.stroke([(x + 60, e - 44), (x + 78, e + 2)], 4)
            for t in (0.3, 0.7): F.stroke([(x + 60 + 18 * t - 9, e - 44 + 46 * t + 4), (x + 60 + 18 * t + 9, e - 44 + 46 * t - 4)], 3)
            F.stroke(arc_pts(x - 26, e + 44, x + 24, e + 40, 14), 6)
    return dict(um=216 / 0.8, ticks=[(0.25, 0), (0.5, 1), (0.75, 0), (1.0, 1), (1.25, 0)], fmt="%.1f", board=board(476, 88, 8, 1.2, 42),
                hands=[(cx - 208, S, 46, 38), (cx + 208, S, 46, 38)],
                shadows=[(x, 94) for x in xs], head=(xs[2], FL - 124, 104))


def micra(F, arms=True):
    """Parvimonas micra: small cocci, 0.3-0.7 um, in pairs and chains."""
    S, cx, FL = V3, F.cx, F.floor
    RX, RY = 152, 146; CY = FL - RY + 4
    for sg in (-1, 1):                                       # the entourage
        bx, br = cx + sg * 306, 90; by = FL - br + 3
        F.ell(bx, by, br * 1.06, br, sg * 4); F.commit(S, depth=14); F.shine(bx - 40, by - 56, 25, 11)
        F.eye(bx - 28, by - 16, 17, 16, (-sg * 5, -4), pr=7, ow=5); F.eye(bx + 28, by - 16, 17, 16, (-sg * 5, -4), pr=7, ow=5)
        F.stroke(arc_pts(bx - 20, by + 26, bx + 20, by + 26, 12), 6)
    F.ell(cx, CY, RX, RY)
    for sg in (-1, 1):                                       # arms, flexed
        up = spline([(cx + sg * 112, CY - 6), (cx + sg * 180, CY - 22), (cx + sg * 240, CY - 34)], 10)
        F.tube(up, lambda t: 31 + 15 * math.sin(math.pi * min(1, t * 1.15)))
        fore = spline([(cx + sg * 240, CY - 34), (cx + sg * 246, CY - 100), (cx + sg * 226, CY - 160)], 10)
        F.tube(fore, lambda t: 31 - 6 * t)
        F.ell(cx + sg * 220, CY - 186, 40, 36, sg * 12)
    F.commit(S); F.shine(cx - 70, CY - 104, 44, 20)
    for sg in (-1, 1):
        F.stroke(arc_pts(cx + sg * 150, CY - 52, cx + sg * 214, CY - 62, -10), 5)          # bicep
        F.stroke(arc_pts(cx + sg * 200, CY - 196, cx + sg * 240, CY - 190, 7), 4)          # knuckles
    hb = CY - 96                                             # sweatband
    up_, lo_ = arc_pts(cx - 170, hb - 8, cx + 170, hb - 8, -22, 30), arc_pts(cx + 170, hb + 28, cx - 170, hb + 28, 22, 30)
    lo_ = [(x, hb + 28 - (y - (hb + 28))) for x, y in lo_]
    d = F.clip()
    d.polygon(F.P(up_ + lo_), fill=RED + (255,))
    d.line(F.P(up_), fill=INK + (255,), width=px(6)); d.line(F.P(lo_), fill=INK + (255,), width=px(6))
    F.unclip()
    e = CY - 46
    F.eye(cx - 54, e, 28, 24, (4, 3), lid=22, pr=10); F.eye(cx + 54, e, 28, 24, (-4, 3), lid=22, pr=10)
    F.brow(cx - 96, e - 40, cx - 22, e - 22, 16); F.brow(cx + 96, e - 40, cx + 22, e - 22, 16)
    F.shape(pill(cx, e + 56, 50, 17, n=5, k=48), WHITE, ow=6)                               # gritted teeth
    for k in (-25, 0, 25): F.stroke([(cx + k, e + 41), (cx + k, e + 71)], 4)
    F.stroke([(cx - 48, e + 56), (cx + 48, e + 56)], 4)
    return dict(um=2 * RY / 0.7, ticks=[(0.25, 1), (0.5, 1), (0.75, 1)], fmt="%.2f", board=board(360, 104, 6, -1.5, 54),
                hands=[], cords=[(-150, cx - 134, CY + 2), (150, cx + 134, CY + 2)],
                shadows=[(cx, 150), (cx - 306, 80), (cx + 306, 80)], head=(cx, CY - 36, 138))


def dialister(F, arms=True):
    """Dialister invisus: tiny coccobacilli, 0.3-0.5 um. Missed by culture for decades -
    so he is drawn as the Invisible Man: goggles, gloves and not much else."""
    S, cx, FL = P4, F.cx, F.floor
    RX, RY = 136, 158; CY = FL - RY + 4
    F.ell(cx - 56, CY, RX, RY); F.commit(S, alpha=26, outline=False, depth=20)       # after-image
    F.ell(cx, CY, RX, RY); F.commit(S, alpha=92, outline=False, depth=20)
    lay = Image.new("RGBA", CANVAS, (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
    for k in range(0, 360, 15):                                                     # dashed outline
        ld.arc([px(cx - RX - 4), px(CY - RY - 4), px(cx + RX + 4), px(CY + RY + 4)], k, k + 9, fill=S.out + (210,), width=px(7))
    F.img.alpha_composite(lay)
    g = CY - 66
    F.stroke(arc_pts(cx - RX + 6, g - 6, cx + RX - 6, g - 6, -8), 12, INK)           # goggle strap
    for sg in (-1, 1):
        gx = cx + sg * 52
        F.dot(gx, g, 47, (58, 56, 66), ow=8, out=INK)
        F.dot(gx, g, 33, (18, 20, 30), ow=5, out=INK)
        F.shine(gx - 12, g - 12, 13, 6, -30, 210, (220, 236, 255))
    F.shape(pill(cx, g, 12, 8, n=4, k=30), (58, 56, 66), ow=5, out=INK)
    F.stroke(arc_pts(cx - 30, g + 92, cx + 30, g + 92, 10), 6, S.out + (150,))
    return dict(um=2 * RY / 0.45, ticks=[(0.125, 0), (0.25, 1), (0.375, 0), (0.5, 1)], fmt="%.2f", board=board(),
                hands=[(cx - 168, GLOVE), (cx + 168, GLOVE)], shadows=[(cx, 96)], shadow_a=46, head=(cx, CY - 52, 146))


def endodontalis(F, arms=True):
    """Porphyromonas endodontalis: short plump rods, 0.5-0.8 x 1-2 um."""
    S, cx, FL = P2, F.cx, F.floor
    A, B = 98, 192; CY = FL - B + 4; top = CY - B
    F.poly(pill(cx, CY, A, B, n=2.9, flare=0.10)); F.commit(S, depth=22); F.shine(cx - 44, top + 86, 34, 13, -58)
    e = top + 118
    F.eye(cx - 40, e, 25, 22, (6, 4), lid=0, pr=9); F.eye(cx + 40, e, 25, 22, (6, 4), lid=0, pr=9)
    F.brow(cx - 68, e - 32, cx - 16, e - 34, 13); F.brow(cx + 68, e - 32, cx + 16, e - 34, 13)
    for sg in (-1, 1):                                       # moustache
        F.shape(kit_chaikin([(cx, e + 44), (cx + sg * 30, e + 36), (cx + sg * 60, e + 50), (cx + sg * 66, e + 40),
                             (cx + sg * 70, e + 62), (cx + sg * 36, e + 64), (cx, e + 58)]), INK, ow=0)
    F.stroke(arc_pts(cx - 14, e + 80, cx + 14, e + 80, 3), 6)
    bowler(F, cx + 2, top + 60, 232, -6)
    t = top + 226                                            # bow tie
    for sg in (-1, 1):
        F.shape([(cx, t), (cx + sg * 44, t - 22), (cx + sg * 44, t + 22)], INK, ow=5, out=INK)
    F.dot(cx, t, 11, GOLD, ow=4, out=INK)
    return dict(um=2 * B / 1.6, ticks=[(0.5, 1), (1.0, 1), (1.5, 1)], fmt="%.1f", board=board(),
                hands=[(cx - 78, S), (cx + 78, S)], shadows=[(cx, 110)], head=(cx, top + 112, 128))


def baroniae(F, arms=True):
    """Prevotella baroniae: short rods, about 0.4-0.7 x 1-2 um. A family firm."""
    S, cx, FL = P5, F.cx, F.floor
    um = 205.0
    def rod(x, h, a):
        b = h / 2; cy = FL - b + 3
        F.poly(pill(x, cy, a, b, n=3.0)); F.commit(S, depth=16); F.shine(x - a * .46, cy - b + b * .30, a * .34, a * .13, -62)
        return cy - b
    mx = cx + 152; top = rod(mx, 316, 68)                    # mum
    e = top + 96
    for sg in (-1, 1):
        F.eye(mx + sg * 28, e, 19, 18, (-4, 2), pr=7, ow=5)
        for k in (0, 1, 2): F.stroke([(mx + sg * (38 + k * 6), e - 14 + k * 4), (mx + sg * (46 + k * 7), e - 24 + k * 3)], 3)
    F.shape(kit_chaikin([(mx - 16, e + 44), (mx - 6, e + 38), (mx, e + 41), (mx + 6, e + 38), (mx + 16, e + 44), (mx, e + 54)]), RED, ow=4)
    flatcap(F, mx + 2, top + 44, 156, 5, side=1)
    for k in range(-3, 4): F.dot(mx + k * 15, top + 150 + 9 * math.cos(k / 3 * 1.4), 7, WHITE, ow=3)
    kx = cx - 214; top = rod(kx, 236, 60)                    # junior, peering over
    e = top + 72
    F.eye(kx - 24, e, 19, 20, (6, -5), pr=8, ow=5); F.eye(kx + 24, e, 19, 20, (6, -5), pr=8, ow=5)
    flatcap(F, kx - 2, top + 36, 150, -8, side=-1)
    dx = cx - 34; top = rod(dx, 380, 76)                     # dad
    e = top + 104
    F.eye(dx - 31, e, 21, 19, (3, 3), lid=20, pr=8, ow=5); F.eye(dx + 31, e, 21, 19, (3, 3), lid=20, pr=8, ow=5)
    F.brow(dx - 58, e - 30, dx - 12, e - 22, 13); F.brow(dx + 58, e - 30, dx + 12, e - 22, 13)
    F.shape(kit_chaikin([(dx - 54, e + 46), (dx - 30, e + 30), (dx, e + 36), (dx + 30, e + 30), (dx + 54, e + 46),
                         (dx + 30, e + 58), (dx, e + 52), (dx - 30, e + 58)]), INK, ow=0)
    flatcap(F, dx - 2, top + 46, 172, -3, side=-1)
    F.shape([(dx - 13, top + 196), (dx + 13, top + 196), (dx + 9, top + 216), (dx - 9, top + 216)], RED, ow=5)   # tie
    F.shape([(dx - 9, top + 216), (dx + 9, top + 216), (dx + 19, top + 270), (dx - 19, top + 270)], RED, ow=5)
    return dict(um=um, ticks=[(0.5, 1), (1.0, 1), (1.5, 1)], fmt="%.1f", board=board(),
                hands=[(kx - 42, S, 40, 36), (kx + 44, S, 40, 36), (dx - 44, S), (dx + 44, S), (mx - 34, S, 52, 44), (mx + 36, S, 52, 44)],
                shadows=[(mx, 70), (dx, 80), (kx, 60)], head=(dx - 8, top + 104, 112))


def nucleatum(F, arms=True):
    """Fusobacterium nucleatum: long fusiform rods with pointed ends, 0.4-0.7 x 3-10 um.
    Coaggregates with almost everyone - hence the hangers-on."""
    S, cx, FL = P1, F.cx, F.floor
    Hh, HW = 440, 56; top = FL - Hh
    def cxy(t): return cx + 7 * math.sin(math.pi * t), top + t * Hh
    def hw(t): return HW * max(0.0, math.sin(math.pi * t)) ** 0.8
    L = [(cxy(k / 80)[0] - hw(k / 80), cxy(k / 80)[1]) for k in range(81)]
    R = [(cxy(k / 80)[0] + hw(k / 80), cxy(k / 80)[1]) for k in range(80, -1, -1)]
    for (hx, hy, r, s2, tn) in ((cx - 76, top + 196, 27, V1, -8), (cx + 82, top + 150, 24, P5, 10)):   # associates
        F.ell(hx, hy, r * 1.08, r, tn); F.commit(s2, depth=6)
        for sg in (-1, 1): F.dot(hx + sg * 9, hy - 3, 4)
        F.stroke(arc_pts(hx - 7, hy + 9, hx + 7, hy + 9, 4), 3)
    F.poly(L + R)
    if arms:
        for sg in (-1, 1):
            F.tube(spline([(cx + sg * 44, top + 238), (cx + sg * 104, top + 246), (cx + sg * 150, top + 268)], 10), 13)
    F.commit(S, depth=14, rim=(7, 7))
    e = top + 124
    F.eye(cx - 20, e, 17, 16, (4, 2), lid=14, pr=6, ow=5); F.eye(cx + 24, e, 17, 16, (4, 2), lid=14, pr=6, ow=5)
    F.brow(cx - 40, e - 20, cx - 6, e - 24, 9); F.brow(cx + 8, e - 30, cx + 44, e - 34, 9)
    F.stroke(arc_pts(cx - 20, e + 34, cx + 2, e + 31, 3), 5, INK); F.stroke(arc_pts(cx + 6, e + 31, cx + 28, e + 34, 3), 5, INK)   # pencil moustache
    F.stroke(arc_pts(cx - 8, e + 50, cx + 24, e + 44, 7), 5)
    fedora(F, cx + 2, top + 78, 176, -7)
    k = top + 196                                            # tie
    F.shape([(cx - 11, k), (cx + 15, k), (cx + 10, k + 18), (cx - 6, k + 18)], GOLD, ow=4)
    F.shape([(cx - 6, k + 18), (cx + 10, k + 18), (cx + 20, k + 76), (cx - 14, k + 76)], GOLD, ow=4)
    return dict(um=Hh / 3.0, ticks=[(1, 1), (2, 1), (3, 1)], fmt="%d", board=board(430, 100, 64, 2.0, 52),
                hands=[(cx - 150, S, 46, 40), (cx + 150, S, 46, 40)] if arms else [], shadows=[(cx, 44)], head=(cx, top + 104, 112))


def alocis(F, arms=True):
    """Filifactor alocis: slender rods with rounded ends, 0.4-0.7 x 1.5-7 um."""
    S, cx, FL = V4, F.cx, F.floor
    r, Hh = 55, 420; lean = 20; top = FL - Hh
    tx = cx + lean
    F.tube([(cx, FL - r + 3), (tx, top + r)], r)
    if arms:
        F.tube(spline([(cx - 44, top + 238), (cx - 100, top + 262), (cx - 138, top + 288)], 10), 13)
        F.tube(spline([(cx + 58, top + 238), (cx + 112, top + 262), (cx + 146, top + 288)], 10), 13)
    F.commit(S, depth=14, rim=(7, 7))
    e = top + 126; fx = tx - 8
    F.eye(fx - 22, e, 18, 17, (5, 1), lid=30, pr=7, ow=5); F.eye(fx + 24, e, 18, 17, (5, 1), lid=30, pr=7, ow=5)
    F.brow(fx - 44, e - 22, fx - 8, e - 20, 9); F.brow(fx + 8, e - 32, fx + 44, e - 38, 9)
    for (qx, qy) in ((-30, 24), (-20, 30), (30, 24), (40, 30)): F.dot(fx + qx, e + qy, 2.5, S.shade)   # freckles
    F.stroke(arc_pts(fx - 14, e + 50, fx + 14, e + 46, 6), 5)
    F.dot(fx + 34, e + 62, 31, (255, 150, 190), ow=5, out=(150, 40, 90))                               # bubble gum
    F.shine(fx + 24, e + 50, 10, 5, -30, 220, WHITE)
    snapback(F, tx, top + 66, 132, 6, side=-1)
    return dict(um=Hh / 2.6, ticks=[(1, 1), (2, 1)], fmt="%d", board=board(),
                hands=[(cx - 140, S, 46, 40), (cx + 148, S, 46, 40)] if arms else [], shadows=[(cx, 60)], head=(tx - 12, top + 106, 108))


def denticola(F, arms=True):
    """Treponema denticola: a helical spirochaete, 0.1-0.4 x 5-20 um, and motile."""
    S, cx, FL = P3, F.cx, F.floor
    Hh, r = 424, 20; top = FL - Hh
    def xa(y): return cx + 28 * math.sin(2 * math.pi * (FL - y) / 104 + 2.2) * min(1.0, (y - top) / 60 + 0.25)
    body = [(xa(FL - k), FL - k) for k in range(0, Hh - 14, 3)]
    F.S = S
    for sg, y0 in ((-1, top + 128), (1, top + 180), (-1, top + 232)):                 # it wriggles
        for k in (0, 1):
            F.stroke(arc_pts(cx + sg * (78 + k * 16), y0 + k * 6, cx + sg * (78 + k * 16), y0 + 36 - k * 6, 0, 8)[:1]
                     + [(cx + sg * (86 + k * 16), y0 + 18)] + [(cx + sg * (78 + k * 16), y0 + 36 - k * 6)], 5, mix(S.out, (232, 226, 214), .62))
    F.tube(body, r)
    hx, hy = xa(top + 28), top + 28
    F.ell(hx, hy, 31, 32)
    if arms:
        F.tube(spline([(xa(top + 232) - 12, top + 232), (cx - 70, top + 250), (cx - 112, top + 300)], 10), 10)
        F.tube(spline([(xa(top + 232) + 12, top + 232), (cx + 74, top + 252), (cx + 116, top + 300)], 10), 10)
    F.commit(S, depth=8, rim=(5, 5))
    F.shape(kit_chaikin([(hx - 48, hy - 16), (hx + 48, hy - 16), (hx + 52, hy + 8), (hx + 32, hy + 22), (hx, hy + 13), (hx - 32, hy + 22), (hx - 52, hy + 8)]), INK, ow=0)
    F.stroke([(hx + 48, hy - 2), (hx + 72, hy - 14)], 7, INK); F.stroke([(hx + 48, hy + 2), (hx + 74, hy + 10)], 7, INK)   # mask ties
    F.eye(hx - 18, hy + 1, 15, 13, (3, 1), pr=6, ow=4); F.eye(hx + 18, hy + 1, 15, 13, (3, 1), pr=6, ow=4)
    F.stroke(arc_pts(hx - 8, hy + 38, hx + 12, hy + 34, 5), 4)
    beanie(F, hx, hy - 18, 70, -4)
    return dict(um=Hh / 6.0, ticks=[(2, 1), (4, 1), (6, 1)], fmt="%d", board=board(),
                hands=[(cx - 112, S, 42, 38), (cx + 116, S, 42, 38)] if arms else [], shadows=[(cx, 40)], head=(hx + 4, hy + 6, 70))


def actino(F, arms=True):
    """Actinomyces: branching filaments about 0.5-1.0 um across. Caught outside the root."""
    S, cx, FL = V5, F.cx, F.floor
    r = 33; top = FL - 362
    F.tube(spline([(cx + 6, FL), (cx - 6, FL - 120), (cx + 4, FL - 240), (cx, FL - 329)], 12), r)
    def taper(a, b): return lambda t: a + (b - a) * t
    F.tube(spline([(cx + 20, FL - 216), (cx + 92, FL - 244), (cx + 138, FL - 322), (cx + 150, FL - 396)], 12), taper(24, 17))
    F.tube(spline([(cx + 118, FL - 286), (cx + 186, FL - 300), (cx + 226, FL - 356)], 12), taper(18, 13))
    F.tube(spline([(cx - 20, FL - 196), (cx - 98, FL - 218), (cx - 150, FL - 290), (cx - 160, FL - 372)], 12), taper(24, 17))
    F.tube(spline([(cx - 128, FL - 250), (cx - 196, FL - 252), (cx - 236, FL - 300)], 12), taper(18, 13))
    F.tube(spline([(cx + 24, FL - 150), (cx + 70, FL - 160), (cx + 96, FL - 190)], 10), taper(17, 12))
    F.commit(S, depth=11, rim=(6, 6))
    e = FL - 300
    F.eye(cx - 19, e, 18, 19, (7, -3), pr=6, ow=5); F.eye(cx + 21, e, 18, 19, (7, -3), pr=6, ow=5)
    F.brow(cx - 36, e - 30, cx - 8, e - 24, 8); F.brow(cx + 38, e - 30, cx + 10, e - 24, 8)
    F.stroke([(cx - 16, e + 40), (cx - 6, e + 35), (cx + 4, e + 41), (cx + 14, e + 35), (cx + 22, e + 40)], 5)     # wobbling mouth
    for (qx, qy) in ((-58, -18), (62, -34), (-50, 30)):                                                              # sweat
        F.shape(kit_chaikin([(cx + qx, e + qy - 14), (cx + qx + 8, e + qy + 4), (cx + qx, e + qy + 10), (cx + qx - 8, e + qy + 4)]), (150, 212, 250), ow=3, out=(40, 90, 150))
    cap = pill(cx, top - 14, 40, 24, n=5, k=60)                                                                     # striped cap
    F.shape(cap, CREAM, ow=0)
    for k in (-24, -8, 8, 24): F.stroke([(cx + k, top - 34), (cx + k, top + 6)], 8, INK)
    F.shape(cap, None, ow=6, out=INK)
    wx, wy = cx + 148, FL - 362                                                                                     # snapped cuff
    F.shape(pill(wx, wy, 27, 11, n=4, k=40), (172, 176, 186), ow=5, out=INK)
    for k in range(3):
        F.c.ellipse([px(wx + 20 + k * 13), px(wy + 6 + k * 15), px(wx + 38 + k * 13), px(wy + 26 + k * 15)], outline=INK, width=px(5))
    return dict(um=400 / 6.0, ticks=[(2, 1), (4, 1), (6, 1)], fmt="%d", board=board(360, 104, 6, 1.5, 44),
                hands=[], cords=[(-150, cx - 26, FL - 232), (150, cx + 26, FL - 232)], shadows=[(cx, 50)], head=(cx, FL - 318, 92))


CAST = dict(faecalis=faecalis, strep=strep, micra=micra, dialister=dialister, endodontalis=endodontalis,
            baroniae=baroniae, nucleatum=nucleatum, alocis=alocis, denticola=denticola, actino=actino)


def suit_of(key):
    return dict(faecalis=V1, strep=V2, micra=V3, alocis=V4, actino=V5, nucleatum=P1, endodontalis=P2,
                denticola=P3, dialister=P4, baroniae=P5)[key]

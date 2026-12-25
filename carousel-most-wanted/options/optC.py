#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Option C - THE BOOKING PHOTO. The bacteria become characters: a mugshot
against a height chart (in microns), holding a booking board. Flat, loud,
built for a feed."""
from common import *

BLACK, YELLOW, WHITE, RED = (20, 20, 22), (255, 200, 44), (255, 255, 255), (226, 52, 44)
WALL, LINE = (232, 226, 214), (150, 143, 130)
VIOLET, SHADE, LITE, OUT = (128, 82, 218), (94, 54, 178), (176, 144, 244), (26, 17, 48)

img = Image.new("RGBA", CANVAS, WALL + (255,))
d = ImageDraw.Draw(img)

WALL_T, FLOOR = 118, 632
# ── lineup wall: height chart in microns ────────────────────────
B_ = 168                       # cell half-height; 2*B_ px == 0.9 um
UM = 2 * B_ / 0.9              # px per micron
wall = tint(WALL, noise((CANVAS[0], px(FLOOR - WALL_T)), 0, 4, 80) * 3 + noise((CANVAS[0], px(FLOOR - WALL_T)), 0, 5, 1) * 1.5, 1.0)
img.paste(wall, (0, px(WALL_T)))
for k in range(1, 6):
    um = k * 0.25
    y = FLOOR - um * UM
    if y < WALL_T + 14: break
    major = (k % 2 == 0)
    d.line([(0, px(y)), (px(W), px(y))], fill=LINE if major else (190, 184, 172), width=px(4 if major else 2))
    if major:
        lab = f"{um:.1f} " + MICRO + "m"
        for x, an in ((26, "ls"), (W - 26, "rs")):
            text(d, x, y - 8, lab, font("oswald-700-normal", 27), (96, 90, 80), an)

text(d, W / 2, WALL_T + 34, "B.E.I.  BOOKING  " + chr(0xB7) + "  ENDODONTIC DIVISION", font("oswald-700-normal", 24), (201, 194, 180), "ma", tracking=6)

# ── the suspects ────────────────────────────────────────────────
A_ = 186
L = Image.new("RGBA", CANVAS, (0, 0, 0, 0)); c = ImageDraw.Draw(L)
OW = px(8)

def body(cx, cy, tilt=0):
    t = Image.new("RGBA", (px(A_ * 2 + 40), px(B_ * 2 + 40)), (0, 0, 0, 0)); td = ImageDraw.Draw(t)
    x0, y0 = px(20), px(20); x1, y1 = x0 + px(A_ * 2), y0 + px(B_ * 2)
    td.ellipse([x0, y0, x1, y1], fill=SHADE)
    lit = Image.new("L", t.size, 0)
    ImageDraw.Draw(lit).ellipse([x0 - px(10), y0 - px(14), x1 - px(34), y1 - px(38)], fill=255)
    inside = Image.new("L", t.size, 0); ImageDraw.Draw(inside).ellipse([x0, y0, x1, y1], fill=255)
    t.paste(Image.new("RGBA", t.size, VIOLET + (255,)), (0, 0), ImageChops.multiply(lit, inside))
    hl = Image.new("RGBA", t.size, (0, 0, 0, 0))
    ImageDraw.Draw(hl).ellipse([x0 + px(46), y0 + px(26), x0 + px(150), y0 + px(74)], fill=LITE + (190,))
    t.alpha_composite(hl.rotate(24, center=(x0 + px(98), y0 + px(50)), resample=Image.BICUBIC))
    ImageDraw.Draw(t).ellipse([x0, y0, x1, y1], outline=OUT, width=OW)
    if tilt: t = t.rotate(tilt, resample=Image.BICUBIC)
    L.alpha_composite(t, (px(cx - A_ - 20), px(cy - B_ - 20)))

def eye(cx, cy, rx=30, ry=26, look=(5, 3), lid=0.0):
    c.ellipse([px(cx - rx), px(cy - ry), px(cx + rx), px(cy + ry)], fill=WHITE, outline=OUT, width=px(6))
    c.ellipse([px(cx + look[0] - 11), px(cy + look[1] - 11), px(cx + look[0] + 11), px(cy + look[1] + 11)], fill=OUT)
    c.ellipse([px(cx + look[0] - 6), px(cy + look[1] - 8), px(cx + look[0] - 1), px(cy + look[1] - 3)], fill=WHITE)
    if lid:                                              # heavy upper lid
        c.chord([px(cx - rx), px(cy - ry), px(cx + rx), px(cy + ry)], 180 + 12, 360 - 12, fill=SHADE, outline=OUT, width=px(6))

def brow(x0, y0, x1, y1, th=15):
    dx, dy = x1 - x0, y1 - y0; n = math.hypot(dx, dy); ox, oy = -dy / n * th / 2, dx / n * th / 2
    c.polygon([(px(x0 + ox), px(y0 + oy)), (px(x1 + ox), px(y1 + oy)), (px(x1 - ox), px(y1 - oy)), (px(x0 - ox), px(y0 - oy))], fill=OUT)
    for (x, y) in ((x0, y0), (x1, y1)):
        c.ellipse([px(x - th / 2), px(y - th / 2), px(x + th / 2), px(y + th / 2)], fill=OUT)

def stroke(pts, w=7, fill=OUT):
    P = [(px(x), px(y)) for x, y in pts]
    c.line(P, fill=fill, width=px(w), joint="curve")
    for (x, y) in (P[0], P[-1]):
        c.ellipse([x - px(w) / 2, y - px(w) / 2, x + px(w) / 2, y + px(w) / 2], fill=fill)

def curve(x0, y0, x1, y1, sag, n=18):
    return [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n + sag * math.sin(math.pi * i / n)) for i in range(n + 1)]

CY = FLOOR - B_ + 4
LX, RX = W / 2 - A_ + 6, W / 2 + A_ - 6            # the pair overlap slightly: a diplococcus
# floor shadows
sh = Image.new("RGBA", CANVAS, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
for x in (LX, RX):
    sd.ellipse([px(x - A_ * .9), px(FLOOR - 22), px(x + A_ * .9), px(FLOOR + 22)], fill=(40, 30, 20, 120))
img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(px(10))))

body(RX, CY, -3)
body(LX, CY, 3)

# left: the heavy — lidded eyes, hard brows, scar, flat mouth
ey = CY - 92
eye(LX - 62, ey, lid=1); eye(LX + 52, ey, lid=1)
brow(LX - 106, ey - 54, LX - 26, ey - 30, 17); brow(LX + 98, ey - 54, LX + 18, ey - 30, 17)
stroke(curve(LX - 50, ey + 84, LX + 40, ey + 84, -13), 8)
stroke([(LX + 106, ey - 4), (LX + 134, ey + 62)], 5)                     # scar
for t_ in (0.2, 0.5, 0.8):
    sx, sy = LX + 106 + 28 * t_, ey - 4 + 66 * t_
    stroke([(sx - 11, sy + 5), (sx + 11, sy - 5)], 4)

# right: the wise guy — eye patch, cocked brow, smirk, gold tooth
ey2 = CY - 94
pcx, pcy = RX - 58, ey2 + 2
stroke([(RX - A_ + 30, ey2 - 74), (pcx, pcy - 6), (RX + A_ - 8, ey2 + 20)], 8)   # strap, through the patch
c.polygon([(px(pcx - 40), px(pcy - 30)), (px(pcx + 40), px(pcy - 30)), (px(pcx + 30), px(pcy + 26)),
           (px(pcx), px(pcy + 40)), (px(pcx - 30), px(pcy + 26))], fill=OUT)
c.ellipse([px(pcx - 40), px(pcy - 42), px(pcx + 40), px(pcy - 16)], fill=OUT)
eye(RX + 66, ey2 + 2, look=(-6, 2))
brow(RX + 24, ey2 - 44, RX + 108, ey2 - 62, 15)
stroke(curve(RX - 36, ey2 + 86, RX + 72, ey2 + 68, 22), 8)
stroke([(RX + 72, ey2 + 68), (RX + 84, ey2 + 54)], 7)
stroke([(RX + 34, ey2 + 86), (RX + 122, ey2 + 112)], 9)
stroke([(RX + 36, ey2 + 86.5), (RX + 120, ey2 + 111.5)], 4, (236, 206, 150))
c.ellipse([px(RX + 116), px(ey2 + 40), px(RX + 128), px(ey2 + 52)], fill=OUT)   # mole
img.alpha_composite(L)

# ── booking board ───────────────────────────────────────────────
BW, BH = 520, 118
bl = Image.new("RGBA", (px(BW + 40), px(BH + 40)), (0, 0, 0, 0)); bdw = ImageDraw.Draw(bl)
bdw.rounded_rectangle([px(20), px(20), px(20 + BW), px(20 + BH)], radius=px(10), fill=BLACK, outline=OUT, width=px(6))
bdw.rounded_rectangle([px(32), px(32), px(8 + BW), px(8 + BH)], radius=px(5), outline=(236, 232, 222), width=px(2))
def btext(x, y, s, f, fill, anchor="ma", tracking=0):
    text(bdw, 20 + x, 20 + y, s, f, fill, anchor, tracking)
btext(BW / 2, 22, "E. FAECALIS", font("anton-400-normal", 56), WHITE, tracking=5)
btext(28, 83, "B.E.I. NO. 0003", font("courier-prime-700-normal", 19), YELLOW, "la")
btext(BW - 28, 83, "FIRMICUTES MOB", font("courier-prime-700-normal", 19), YELLOW, "ra")
by = FLOOR - BH / 2 - 8
shadow(img, (px(W / 2 - BW / 2), px(by - BH / 2), px(W / 2 + BW / 2), px(by + BH / 2)), radius=px(8), offset=(px(3), px(7)), opacity=90, corner=px(10))
paste_rot(img, bl, (px(W / 2), px(by)), 2.0)

# hands gripping the board
hd = ImageDraw.Draw(img)
for hx, rot in ((W / 2 - BW / 2 + 34, -1), (W / 2 - 62, 1), (W / 2 + 70, 1), (W / 2 + BW / 2 - 30, -1)):
    hy = by - BH / 2 - 3 + (hx - W / 2) * math.tan(math.radians(-2.0))
    hd.rounded_rectangle([px(hx - 30), px(hy - 22), px(hx + 30), px(hy + 26)], radius=px(22), fill=VIOLET, outline=OUT, width=px(7))
    for k in (-10, 10):
        hd.line([(px(hx + k), px(hy + 2)), (px(hx + k), px(hy + 24))], fill=OUT, width=px(5))

# ── masthead ────────────────────────────────────────────────────
d.rectangle([0, 0, px(W), px(WALL_T)], fill=BLACK)
text(d, 54, 16, "MOST WANTED", font("anton-400-normal", 80), YELLOW, tracking=2)
d.rounded_rectangle([px(W - 54 - 232), px(28), px(W - 54), px(90)], radius=px(31), fill=YELLOW)
text(d, W - 54 - 116, 38, "NO. 3 OF 10", font("oswald-700-normal", 30), BLACK, "ma", tracking=2)
for i in range(0, 60):                                   # hazard tape under the masthead
    x = i * 40 - 20
    d.polygon([(px(x), px(WALL_T)), (px(x + 20), px(WALL_T)), (px(x + 8), px(WALL_T + 12)), (px(x - 12), px(WALL_T + 12))], fill=YELLOW)
    d.polygon([(px(x + 20), px(WALL_T)), (px(x + 40), px(WALL_T)), (px(x + 28), px(WALL_T + 12)), (px(x + 8), px(WALL_T + 12))], fill=BLACK)

# ── name band ───────────────────────────────────────────────────
SHEET = 782
d.rectangle([0, px(FLOOR), px(W), px(SHEET)], fill=BLACK)
f, sz = fit_font(d, "ENTEROCOCCUS FAECALIS", "anton-400-normal", W - 108, 96, tracking=1)
y = ctext(d, FLOOR + 20, "ENTEROCOCCUS FAECALIS", f, WHITE, tracking=1)
ctext(d, y + 15, "A.K.A.  " + chr(0x201C) + "THE REPEAT OFFENDER" + chr(0x201D) + "   " + chr(0xB7) + "   FIRMICUTES MOB",
      font("oswald-700-normal", 27), YELLOW, tracking=2.4)

# ── rap sheet ───────────────────────────────────────────────────
d.rectangle([0, px(SHEET), px(W), px(H)], fill=YELLOW)
text(d, 54, SHEET + 24, "THREAT LEVEL", font("oswald-700-normal", 25), BLACK, tracking=2.6)
fs = font("anton-400-normal", 168)
off, hgt = ink_top(d, "8", fs)
d.text((px(50), px(SHEET + 68) - off), "8", font=fs, fill=BLACK)
x8 = px(50) + d.textlength("8", font=fs)
d.text((x8 + px(8), px(SHEET + 68) - off + hgt - px(60)), "/10", font=font("anton-400-normal", 62), fill=BLACK)
for i in range(10):                                      # pips
    x = 54 + i * 24
    box = [px(x), px(H - 56), px(x + 17), px(H - 38)]
    d.rectangle(box, fill=BLACK) if i < 8 else d.rectangle(box, outline=BLACK, width=px(3))
d.line([(px(322), px(SHEET + 26)), (px(322), px(H - 38))], fill=BLACK, width=px(3))

rows = [("WANTED FOR", "Persistent infection: 7" + chr(0xD7) + " likelier in treated canals"),
        ("ARMED WITH", "Ace adhesin, gelatinase, 400 " + MICRO + "m tubule invasion"),
        ("TAKE-DOWN", "pH 11.5 kills it " + chr(0x2013) + " it only survives to pH 11.1")]
X = 352
y = SHEET + 24
fl = font("oswald-700-normal", 21)
for lab, body_ in rows:
    lw = d.textlength(lab, font=fl) + (len(lab) - 1) * px(2)
    d.rounded_rectangle([px(X), px(y), px(X) + lw + px(24), px(y + 32)], radius=px(4), fill=BLACK)
    text(d, X + 12, y + 3, lab, fl, YELLOW, tracking=2)
    fb_, _ = fit_font(d, body_, "libre-franklin-600-normal", W - 54 - X, 29, floor=22)
    text(d, X, y + 41, body_, fb_, BLACK)
    y += 92
print("rap sheet bottom", y - 92 + 41 + 34)

finish(img, "option_C_booking_photo.png")
print("C done")

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Option D - THE CASE WALL. A detective's corkboard: pinned polaroids, a typed
index card, a sticky note, red string tying the evidence together."""
from common import *

INKT = (38, 38, 46)            # typewriter ink
PEN = (24, 34, 92)             # ballpoint / marker blue
REDS = (188, 28, 36)

# ── cork ────────────────────────────────────────────────────────
f = noise(CANVAS, 0, 1, 1) * 7 + noise(CANVAS, 0, 2, 5) * 9 + noise(CANVAS, 0, 3, 22) * 7
cork = np.asarray(tint((178, 131, 84), f, 1.0)).astype(np.float32)
fl = noise(CANVAS, px(0.8), 7, 4)
dark = (fl < np.quantile(fl[::9, ::9], 0.045))[..., None]
lite = (fl > np.quantile(fl[::9, ::9], 0.965))[..., None]
cork = np.where(dark, cork * 0.62, cork)
cork = np.where(lite, np.minimum(255, cork * 1.16 + 8), cork)
img = edge_darken(Image.fromarray(cork.astype(np.uint8), "RGB"), 0.30, (70, 44, 22), 0.10).convert("RGBA")


def place(layer, cx, cy, angle, lift=1.0):
    """Composite a paper item with a soft shadow; cx, cy in 1080 units."""
    r = layer.rotate(angle, expand=True, resample=Image.BICUBIC)
    sh = Image.new("RGBA", (r.width + px(80), r.height + px(80)), (0, 0, 0, 0))
    sh.paste((0, 0, 0, 120), (px(40), px(40)), r.getchannel("A"))
    sh = sh.filter(ImageFilter.GaussianBlur(px(9 * lift)))
    x, y = int(px(cx) - r.width / 2), int(px(cy) - r.height / 2)
    img.alpha_composite(sh, (x - px(40) + px(5 * lift), y - px(40) + px(9 * lift)))
    img.alpha_composite(r, (x, y))


def polaroid(photo, w, h, margin, caption, cap_font, cap_fill=PEN):
    lay = Image.new("RGBA", (px(w), px(h)), (0, 0, 0, 0))
    card = paper((px(w), px(h)), (247, 245, 238), seed=w, grain=2.0, blotch=2.0)
    lay.paste(card, (0, 0))
    pw, ph = w - 2 * margin, photo.height / SS
    lay.paste(photo, (px(margin), px(margin)))
    ld = ImageDraw.Draw(lay)
    ld.rectangle([px(margin), px(margin), px(margin + pw), px(margin) + photo.height], outline=(60, 56, 52), width=px(1))
    ld.rectangle([0, 0, px(w) - 1, px(h) - 1], outline=(206, 202, 192), width=px(1.5))
    cy = (margin + ph + h) / 2
    text(ld, w / 2, cy, caption, cap_font, cap_fill, "mm")
    return lay


def pin(cx, cy, color):
    d = ImageDraw.Draw(img)
    sh = Image.new("RGBA", (px(90), px(90)), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([px(26), px(30), px(70), px(74)], fill=(0, 0, 0, 130))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(px(5))), (px(cx - 38), px(cy - 34)))
    r = 17
    d.ellipse([px(cx - r), px(cy - r), px(cx + r), px(cy + r)], fill=tuple(int(v * 0.62) for v in color))
    d.ellipse([px(cx - r + 2), px(cy - r + 1), px(cx + r - 4), px(cy + r - 5)], fill=color)
    d.ellipse([px(cx - 9), px(cy - 11), px(cx - 1), px(cy - 4)], fill=tuple(min(255, int(v * 1.5 + 70)) for v in color))


# ── label-maker tape header ─────────────────────────────────────
tape = Image.new("RGBA", (px(610), px(66)), (22, 22, 24, 255)); td = ImageDraw.Draw(tape)
td.rectangle([0, 0, px(610), px(4)], fill=(52, 52, 56)); td.rectangle([0, px(62), px(610), px(66)], fill=(8, 8, 10))
ft = font("courier-prime-700-normal", 37)
text(td, 305, 34, "CASE 03 / MOST WANTED", ft, (70, 70, 74), "mm", tracking=3.0)
text(td, 304, 32, "CASE 03 / MOST WANTED", ft, (244, 244, 240), "mm", tracking=3.0)
place(tape, 352, 84, 1.6, lift=0.5)

tag = Image.new("RGBA", (px(322), px(54)), (232, 214, 170, 255)); gd = ImageDraw.Draw(tag)
text(gd, 161, 28, "B.E.I. " + chr(0xB7) + " FIRMICUTES MOB", font("special-elite-400-normal", 23), INKT, "mm")
place(tag, 866, 82, -2.2, lift=0.5)

# ── index card ──────────────────────────────────────────────────
CW, CH = 548, 420
card = paper((px(CW), px(CH)), (250, 247, 236), seed=31, grain=2.2, blotch=2.5).convert("RGBA"); cd = ImageDraw.Draw(card)
cd.line([(0, px(70)), (px(CW), px(70))], fill=(206, 62, 62), width=px(2.5))
for k in range(8):
    yy = 70 + (k + 1) * 42
    cd.line([(0, px(yy)), (px(CW), px(yy))], fill=(150, 178, 208), width=px(1.5))
text(cd, CW - 28, 22, "SUBJECT FILE", font("special-elite-400-normal", 34), INKT, "ra", tracking=3)
tf = font("special-elite-400-normal", 25)
lines = ["NAME:  Enterococcus faecalis", "ALIAS: " + chr(0x201C) + "The Repeat Offender" + chr(0x201D),
         "LAST SEEN: 77% of persistent", "   infections (PCR)",
         "M.O.:  7x likelier in a treated", "   canal than an untreated one",
         "ARMED: Ace adhesin, gelatinase"]
for k, ln in enumerate(lines):
    text(cd, 28, 70 + (k + 1) * 42 - 31, ln, tf, INKT)
place(card, 762, 330, 2.6)

# rubber stamp across the card's corner
st = Image.new("RGBA", (px(336), px(168)), (0, 0, 0, 0)); sd = ImageDraw.Draw(st)
sd.rounded_rectangle([px(6), px(6), px(330), px(162)], radius=px(11), outline=REDS + (245,), width=px(7))
sd.rounded_rectangle([px(19), px(19), px(317), px(149)], radius=px(6), outline=REDS + (245,), width=px(2.5))
text(sd, 168, 28, "THREAT LEVEL", font("oswald-700-normal", 28), REDS + (245,), "ma", tracking=4.5)
text(sd, 168, 56, "8/10", font("anton-400-normal", 78), REDS + (245,), "ma", tracking=3)
st = distress(st, seed=27, specks=0.05, wear=0.03)
paste_rot(img, st, (px(914), px(540)), 10)

# ── gram-stain polaroid ─────────────────────────────────────────
PW, PH_, MG = 420, 486, 24
p1 = polaroid(gram_stain(px(PW - 2 * MG), px(360), seed=7), PW, PH_, MG, "E. faecalis " + chr(0x2013) + " Gram +",
              font("permanent-marker-400-normal", 38))
place(p1, 268, 404, -4.5)

# ── SEM polaroid ────────────────────────────────────────────────
QW, QH, QM = 400, 372, 22
p2 = polaroid(sem(px(QW - 2 * QM), px(262), seed=5).convert("RGB"), QW, QH, QM, "400 " + MICRO + "m into the tubules",
              font("permanent-marker-400-normal", 30))
place(p2, 800, 826, -3.0)

# ── sticky note ─────────────────────────────────────────────────
SW_, SH_ = 344, 316
note = tint((252, 224, 92), noise((px(SW_), px(SH_)), 0, 9, 60) * 4 + noise((px(SW_), px(SH_)), 0, 10, 1) * 2, 1.0).convert("RGBA")
nd = ImageDraw.Draw(note)
nd.rectangle([0, 0, px(SW_), px(46)], fill=(244, 212, 74))
text(nd, SW_ / 2, 62, "pH 11.5", font("permanent-marker-400-normal", 66), REDS, "ma")
text(nd, SW_ / 2, 142, "KILLS IT", font("permanent-marker-400-normal", 54), PEN, "ma")
nd.line([(px(58), px(212)), (px(SW_ - 58), px(206))], fill=PEN, width=px(4))
fc = font("caveat-700-normal", 35)
text(nd, SW_ / 2, 222, "it only survives to 11.1 " + chr(0x2013), fc, PEN, "ma")
text(nd, SW_ / 2, 258, "the legend is backwards!", fc, PEN, "ma")
place(note, 252, 852, 5.0, lift=0.7)

# ── red string, then pins on top ────────────────────────────────
A_PIN, B_PIN, C_PIN, D_PIN = (300, 190), (524, 166), (742, 516), (806, 660)


def string(a, b, sag):
    n = 40
    pts = [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n + sag * math.sin(math.pi * i / n)) for i in range(n + 1)]
    lay = Image.new("RGBA", CANVAS, (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
    ld.line([(px(x + 3), px(y + 7)) for x, y in pts], fill=(0, 0, 0, 90), width=px(5), joint="curve")
    img.alpha_composite(lay.filter(ImageFilter.GaussianBlur(px(3))))
    d = ImageDraw.Draw(img)
    d.line([(px(x), px(y)) for x, y in pts], fill=(150, 18, 26), width=px(5.5), joint="curve")
    d.line([(px(x), px(y - 1.2)) for x, y in pts], fill=(214, 44, 52), width=px(2.4), joint="curve")


string(A_PIN, B_PIN, 14)
string(C_PIN, D_PIN, 0)
pin(*A_PIN, (214, 40, 44))
pin(*B_PIN, (236, 190, 40))
pin(*C_PIN, (236, 190, 40))
pin(*D_PIN, (40, 110, 200))
pin(250, 722, (60, 160, 90))

finish(img, "option_D_case_wall.png")
print("D done")

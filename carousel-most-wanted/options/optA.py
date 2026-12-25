#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Option A - THE OFFICIAL BULLETIN. A straight parody of the modern federal
Ten-Most-Wanted flyer: white stock, navy masthead, red charge bar, photo row,
description table, caution paragraph."""
from common import *

NAVY, RED, GOLD, INK = (11, 37, 69), (190, 30, 45), (201, 162, 73), (17, 17, 20)
GREYROW, MID = (233, 234, 236), (88, 92, 100)

img = paper(CANVAS, (251, 250, 246), seed=11, grain=2.2, blotch=1.6).convert("RGBA")
d = ImageDraw.Draw(img)
M, R = 58, W - 58

# ── masthead ────────────────────────────────────────────────────
d.rectangle([0, 0, px(W), px(146)], fill=NAVY)
d.rectangle([0, px(146), px(W), px(150)], fill=GOLD)
img.alpha_composite(seal(px(118)), (px(M - 4), px(14)))
text(d, 196, 22, "BUREAU OF ENDODONTIC INVESTIGATION", font("oswald-500-normal", 23), GOLD, tracking=3.2)
text(d, 194, 46, "TEN MOST WANTED", font("anton-400-normal", 84), (255, 255, 255), tracking=1.5)
d.rounded_rectangle([px(R - 150), px(24), px(R), px(124)], radius=px(6), outline=GOLD, width=px(2))
text(d, R - 75, 34, "PATHOGEN NO.", font("oswald-500-normal", 17), GOLD, "ma", tracking=2)
text(d, R - 75, 50, "03", font("anton-400-normal", 62), (255, 255, 255), "ma")

# ── charge bar ──────────────────────────────────────────────────
d.rectangle([0, px(150), px(W), px(206)], fill=RED)
text(d, W / 2, 164, "PERSISTENT INFECTION  " + chr(0x2013) + "  INVASION OF DENTINAL TUBULES",
     font("oswald-700-normal", 27), (255, 255, 255), "ma", tracking=2.2)

# ── name + aliases ──────────────────────────────────────────────
f, size = fit_font(d, "ENTEROCOCCUS FAECALIS", "anton-400-normal", R - M, 108, tracking=1)
text(d, W / 2, 220, "ENTEROCOCCUS FAECALIS", f, INK, "ma", tracking=1)
fb, fr, fi = font("libre-franklin-800-normal", 25), font("libre-franklin-400-normal", 25), font("libre-franklin-400-italic", 25)
parts = [("Aliases: ", fb), (chr(0x201C) + "The Repeat Offender" + chr(0x201D) + ",  ", fr),
         ("Streptococcus faecalis", fi), ("  (its name until 1984)", fr)]
total = sum(d.textlength(t, font=ff) for t, ff in parts)
x = px(W / 2) - total / 2
for t, ff in parts:
    d.text((x, px(346)), t, font=ff, fill=INK); x += d.textlength(t, font=ff)

# ── photo row ───────────────────────────────────────────────────
PT, PH, PW = 396, 246, 326
shots = [(gram_stain(px(PW), px(PH), seed=7), "Gram stain"), (sem(px(PW), px(PH), seed=5).convert("RGB"), "Scanning EM")]
for i, (im, cap) in enumerate(shots):
    x0 = M + i * (PW + 16)
    img.paste(im, (px(x0), px(PT)))
    d.rectangle([px(x0), px(PT), px(x0 + PW), px(PT + PH)], outline=INK, width=px(2))
    text(d, x0 + PW / 2, PT + PH + 7, cap + "  (illustration)", font("libre-franklin-400-italic", 19), MID, "ma")

# threat panel
X0 = M + 2 * (PW + 16) + 6
d.rectangle([px(X0), px(PT), px(R), px(PT + 122)], fill=RED)
text(d, (X0 + R) / 2, PT + 9, "VIRULENCE RATING", font("oswald-700-normal", 21), (255, 255, 255), "ma", tracking=2)
fs = font("anton-400-normal", 88)
sw = d.textlength("8", font=fs) + d.textlength("/10", font=font("anton-400-normal", 40)) + px(6)
sx = px((X0 + R) / 2) - sw / 2
d.text((sx, px(PT + 26)), "8", font=fs, fill=(255, 255, 255))
d.text((sx + d.textlength("8", font=fs) + px(6), px(PT + 70)), "/10", font=font("anton-400-normal", 40), fill=(255, 214, 214))
d.rectangle([px(X0), px(PT + 130), px(R), px(PT + PH)], outline=INK, width=px(2))
text(d, (X0 + R) / 2, PT + 138, "LAST SEEN IN", font("oswald-700-normal", 19), MID, "ma", tracking=2)
text(d, (X0 + R) / 2, PT + 158, "77%", font("anton-400-normal", 48), INK, "ma")
text(d, (X0 + R) / 2, PT + PH - 27, "of persistent infections", font("libre-franklin-400-normal", 18), MID, "ma")

# ── description table ───────────────────────────────────────────
TY = PT + PH + 44
d.rectangle([px(M), px(TY), px(R), px(TY + 36)], fill=NAVY)
text(d, W / 2, TY + 5, "DESCRIPTION", font("oswald-700-normal", 23), (255, 255, 255), "ma", tracking=4)
rows = [(("Gram stain", "Positive (violet)"), ("Oxygen", "Facultative anaerobe")),
        (("Shape", "Ovoid cocci, pairs & chains"), ("Size", "0.5" + chr(0x2013) + "1.0 " + MICRO + "m")),
        (("Family", "Firmicutes (" + chr(0x201C) + "the Mob" + chr(0x201D) + ")"), ("Hideout", "Dentinal tubules, to 400 " + MICRO + "m"))]
RH = 42
fl, fv = font("libre-franklin-800-normal", 23), font("libre-franklin-400-normal", 23)
for i, row in enumerate(rows):
    y = TY + 36 + i * RH
    if i % 2 == 0:
        d.rectangle([px(M), px(y), px(R), px(y + RH)], fill=GREYROW)
    for j, (k, v) in enumerate(row):
        x = M + 14 + j * 478
        text(d, x, y + 8, k, fl, INK)
        text(d, x + 140, y + 8, v, fv, INK)
d.rectangle([px(M), px(TY), px(R), px(TY + 36 + 3 * RH)], outline=NAVY, width=px(2))

# ── caution ─────────────────────────────────────────────────────
CY = TY + 36 + 3 * RH + 20
text(d, M, CY - 4, "CAUTION", font("anton-400-normal", 40), RED, tracking=1)
para(d, M + 186, CY, "Armed with Ace adhesin (100% of failure isolates) and gelatinase (75%). Seven times "
     "likelier in a treated canal than an untreated one. Survives pH 11.1 " + chr(0x2013) +
     " but pH 11.5 kills it.", font("libre-franklin-400-normal", 24), INK, R - M - 186, 31)

# ── closing bars ────────────────────────────────────────────────
d.rectangle([0, px(H - 92), px(W), px(H - 44)], fill=RED)
text(d, W / 2, H - 83, "SHOULD BE CONSIDERED ARMED AND EXTREMELY PERSISTENT",
     font("oswald-700-normal", 25), (255, 255, 255), "ma", tracking=2.4)
d.rectangle([0, px(H - 44), px(W), px(H)], fill=NAVY)
text(d, W / 2, H - 35, "If you have any information concerning this organism, please contact your local endodontist.",
     font("libre-franklin-400-italic", 20), (226, 230, 238), "ma")

finish(img, "option_A_official_bulletin.png")
print("A done")

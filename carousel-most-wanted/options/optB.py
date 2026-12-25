#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Option B - THE FRONTIER POSTER. Letterpress wanted bill nailed to a board:
parchment, slab and Tuscan wood type, halftone portrait, a reward."""
from common import *

INK = (44, 27, 14)
RUST = (126, 36, 20)

# ── wooden board ────────────────────────────────────────────────
wf = noise(CANVAS, 0, 3, 1)
streak = np.asarray(Image.fromarray(((noise((CANVAS[0] // 40, CANVAS[1]), 0, 4, 1) * 40 + 128).clip(0, 255)).astype(np.uint8))
                    .resize(CANVAS, Image.BICUBIC)).astype(np.float32) / 255.0 - 0.5
board = tint((54, 36, 23), wf * 2.0 + streak.T * 34, 1.0).convert("RGBA")
bd = ImageDraw.Draw(board)
for yy in (270, 540, 810):
    bd.line([(0, px(yy)), (px(W), px(yy))], fill=(24, 15, 9), width=px(3))
    bd.line([(0, px(yy + 3)), (px(W), px(yy + 3))], fill=(84, 58, 38), width=px(1))

# ── parchment sheet with a deckled edge ─────────────────────────
INSET = 30
mask = Image.new("L", CANVAS, 0)
ImageDraw.Draw(mask).rectangle([px(INSET), px(INSET), px(W - INSET), px(H - INSET)], fill=255)
mb = np.asarray(mask.filter(ImageFilter.GaussianBlur(px(5)))).astype(np.float32) / 255.0
rough = noise(CANVAS, px(1.2), 21, 5) * 0.135 + noise(CANVAS, px(4), 22, 40) * 0.10
mask = Image.fromarray(((mb + rough > 0.5) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(px(0.6)))

sheet = paper(CANVAS, (228, 206, 160), seed=5, grain=4.5, blotch=5.0)
stains = Image.new("L", CANVAS, 0); sd = ImageDraw.Draw(stains)
rnd = random.Random(8)
for _ in range(5):
    x, y, r = rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(50, 130)
    sd.ellipse([px(x - r), px(y - r * .7), px(x + r), px(y + r * .7)], fill=rnd.randint(14, 34))
sheet = Image.composite(Image.new("RGB", CANVAS, (150, 108, 58)), sheet, stains.filter(ImageFilter.GaussianBlur(px(44))))
sheet = edge_darken(sheet, 0.52, (112, 74, 34), 0.12)

sh = Image.new("RGBA", CANVAS, (0, 0, 0, 0))
sh.putalpha(mask.point(lambda v: int(v * 0.62)))
sh = sh.filter(ImageFilter.GaussianBlur(px(9)))
board.alpha_composite(sh, (px(5), px(9)))
board.paste(sheet, (0, 0), mask)
img = board

big = Image.new("RGBA", CANVAS, (0, 0, 0, 0)); d = ImageDraw.Draw(big)      # display type: gets worn
fine = Image.new("RGBA", CANVAS, (0, 0, 0, 0)); df = ImageDraw.Draw(fine)   # small type: stays legible

# ── frame ───────────────────────────────────────────────────────
d.rectangle([px(60), px(60), px(W - 60), px(H - 60)], outline=INK, width=px(5))
d.rectangle([px(70), px(70), px(W - 70), px(H - 70)], outline=INK, width=px(1.5))

def star_rule(y, half=390):
    d.line([(px(W / 2 - half), px(y)), (px(W / 2 - 26), px(y))], fill=INK, width=px(3))
    d.line([(px(W / 2 + 26), px(y)), (px(W / 2 + half), px(y))], fill=INK, width=px(3))
    d.regular_polygon((px(W / 2), px(y), px(12)), 5, rotation=180, fill=INK)

# ── WANTED ──────────────────────────────────────────────────────
f, sz = fit_font(d, "WANTED", "rye-400-normal", 800, 260, tracking=4)
y = ctext(d, 90, "WANTED", f, INK, tracking=4)
y = ctext(d, y + 18, "DEAD  " + chr(0x2014) + "  NOT ALIVE", font("alfa-slab-one-400-normal", 40), RUST, tracking=5)
y += 22
star_rule(y)

# ── portrait + flanking type ────────────────────────────────────
PT = y + 24; PW, PH_ = 380, 212
PX = (W - PW) / 2
d.rectangle([px(PX - 10), px(PT - 10), px(PX + PW + 10), px(PT + PH_ + 10)], outline=INK, width=px(4))
photo = sem(px(PW), px(PH_), seed=5, r=px(PW) * 0.094, label=False)
photo = Image.eval(photo, lambda v: min(255, int(v * 1.5)))
plate = Image.new("RGBA", (px(PW), px(PH_)), (50, 31, 17, 255))
plate.alpha_composite(halftone(Image.eval(photo, lambda v: 255 - v), cell=px(3.2), ink=(233, 213, 170)))

for cx, small, bigt, sub in ((70 + (PX - 80) / 2, "PUBLIC ENEMY", "No. 3", "of the Firmicutes Mob"),
                             (W - 70 - (PX - 80) / 2, "THREAT LEVEL", "8/10", "virulence rating")):
    yy = ctext(d, PT + 8, small, font("alfa-slab-one-400-normal", 21), INK, cx, tracking=2.5)
    yy = ctext(d, yy + 22, bigt, font("rye-400-normal", 78), RUST, cx)
    d.line([(px(cx - 92), px(yy + 20)), (px(cx + 92), px(yy + 20))], fill=INK, width=px(2))
    ctext(df, yy + 36, sub, font("Lora-Italic", 23), INK, cx)

# ── name ────────────────────────────────────────────────────────
f, sz = fit_font(d, "ENTEROCOCCUS FAECALIS", "alfa-slab-one-400-normal", 884, 84)
y = ctext(d, PT + PH_ + 30, "ENTEROCOCCUS FAECALIS", f, INK)
y = ctext(df, y + 20, "alias " + chr(0x201C) + "The Repeat Offender" + chr(0x201D) + "  " + chr(0x2014) +
          "  formerly Streptococcus faecalis", font("Lora-Italic", 28), INK)
y += 22
star_rule(y)

# ── charges ─────────────────────────────────────────────────────
y = ctext(d, y + 22, "FOR PERSISTENT INFECTION & TUBULE INVASION", font("bebas-neue-400-normal", 52), INK, tracking=2)
y += 14
for ln in ("Last seen in 77% of persistent infections. Carries Ace adhesin",
           "and gelatinase, and digs in 400 " + MICRO + "m deep in the dentinal tubules."):
    text(df, W / 2, y, ln, font("Lora-Regular", 27), INK, "ma"); y += 35

# ── reward ──────────────────────────────────────────────────────
tip_y = H - 70 - 34
ctext(df, tip_y, "Tip for the posse: it survives pH 11.1 " + chr(0x2014) + " but pH 11.5 kills it.",
      font("Lora-Italic", 24), INK)
f_rw = font("rye-400-normal", 70)
hp = font("alfa-slab-one-400-normal", 31)
rw_h = ink_top(d, "REWARD", f_rw)[1] / SS; hp_h = ink_top(d, "ONE HEALED PERIAPEX", hp)[1] / SS
free = (tip_y - 14) - (y + 4)                      # space between the facts and the tip
top = y + 4 + (free - (rw_h + 12 + hp_h)) / 2
yy = ctext(d, top, "REWARD", f_rw, RUST, tracking=6)
ctext(d, yy + 12, "ONE HEALED PERIAPEX", hp, INK, tracking=4)
print("facts end", round(y), "| reward", round(top), "->", round(yy + 12 + hp_h), "| tip", tip_y, "| free", round(free), "need", round(rw_h + 12 + hp_h))

big = distress(big, seed=5).filter(ImageFilter.GaussianBlur(px(0.3)))
img.alpha_composite(big)
img.alpha_composite(fine.filter(ImageFilter.GaussianBlur(px(0.25))))
img.alpha_composite(plate, (px(PX), px(PT)))

# ── nails ───────────────────────────────────────────────────────
d2 = ImageDraw.Draw(img)
for nx, ny in ((48, 48), (W - 48, 48), (48, H - 48), (W - 48, H - 48)):
    d2.ellipse([px(nx - 9), px(ny - 7), px(nx + 11), px(ny + 13)], fill=(20, 12, 6, 150))
    d2.ellipse([px(nx - 9), px(ny - 9), px(nx + 9), px(ny + 9)], fill=(46, 44, 46))
    d2.ellipse([px(nx - 5), px(ny - 6), px(nx + 1), px(ny)], fill=(128, 126, 126))

finish(img, "option_B_frontier_poster.png")
print("B done")

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Slide layouts for the booking-photo carousel."""
from kit import *
from cast import CAST, Fig, hand, suit_of, V1, P1, INK
import content as C

BLACK, YELLOW, WHITE, RED = (20, 20, 22), (255, 200, 44), (255, 255, 255), (226, 52, 44)
WALL, LINE, MINOR, STENCIL = (232, 226, 214), (150, 143, 130), (196, 190, 178), (206, 199, 185)
GREY = (150, 148, 142)
TOTAL = 13
MAST, WALL_T, FLOOR, SHEET, FOOT = 96, 108, 590, 726, 1040
M = 54                                   # side margin


def canvas(color=WALL):
    img = Image.new("RGBA", CANVAS, color + (255,))
    return img, ImageDraw.Draw(img)


def wall(img, y0, y1, seed=4):
    w, h = CANVAS[0], px(y1 - y0)
    img.paste(tint(WALL, noise((w, h), 0, seed, 110) * 1.5 + noise((w, h), 0, seed + 1, 1) * 1.5, 1.0), (0, px(y0)))


def tape(d, y, h=12):
    for i in range(0, 60):
        x = i * 40 - 20
        d.polygon([(px(x), px(y)), (px(x + 20), px(y)), (px(x + 8), px(y + h)), (px(x - 12), px(y + h))], fill=YELLOW)
        d.polygon([(px(x + 20), px(y)), (px(x + 40), px(y)), (px(x + 28), px(y + h)), (px(x + 8), px(y + h))], fill=BLACK)


def masthead(d, head, pill):
    d.rectangle([0, 0, px(W), px(WALL_T)], fill=BLACK)
    text(d, M, 9, head, font("anton-400-normal", 70), YELLOW, tracking=2)
    f = font("oswald-700-normal", 27)
    pw = tw(d, pill, f, 2) / SS + 52
    d.rounded_rectangle([px(W - M - pw), px(22), px(W - M), px(76)], radius=px(27), fill=YELLOW)
    text(d, W - M - pw / 2, 30, pill, f, BLACK, "ma", tracking=2)
    tape(d, MAST)


def footer(d, n, pmids=None, note=None):
    d.rectangle([0, px(FOOT), px(W), px(H)], fill=BLACK)
    y = FOOT + 11
    if pmids:
        text(d, M, y, "SOURCES", font("oswald-700-normal", 15), YELLOW, tracking=2)
        text(d, M + 92, y - 1, "PMID  " + ("  " + C.DOT + "  ").join(pmids), font("oswald-500-normal", 16), GREY, tracking=0.6)
    elif note:
        text(d, M, y - 1, note, font("oswald-500-normal", 16), GREY, tracking=0.6)
    text(d, W - M, y - 1, "%02d / %d" % (n, TOTAL), font("oswald-700-normal", 16), GREY, "ra", tracking=1.5)


def slanted(img, x, y, s, f, fill, k=0.17, tracking=0):
    """Draw text sheared like an italic (for binomials set in the display face).
    x, y = left / ink-top in 1080 units. Returns the advance in 1080 units."""
    d0 = ImageDraw.Draw(img)
    wpx = int(tw(d0, s, f, tracking)) + px(60)
    off, hgt = ink_top(d0, s, f)
    lay = Image.new("RGBA", (wpx, hgt + px(20)), (0, 0, 0, 0))
    text(ImageDraw.Draw(lay), 20 / 1, 0, s, f, fill, tracking=tracking) if False else None
    ld = ImageDraw.Draw(lay)
    X = px(20)
    for ch in s:
        ld.text((X, px(6) - off), ch, font=f, fill=fill); X += ld.textlength(ch, font=f) + px(tracking)
    if k:
        base = px(6) + hgt
        lay = lay.transform(lay.size, Image.AFFINE, (1, k, -k * base, 0, 1, 0), resample=Image.BICUBIC)
    img.alpha_composite(lay, (px(x) - px(20), px(y) - px(6)))
    return (wpx - px(60)) / SS


def headline(img, y, parts, maxw, start=86, tracking=1, fill=WHITE, name="anton-400-normal"):
    """Centre a display name; parts = [(text, slant?)]. Returns the ink bottom (1080 units)."""
    d = ImageDraw.Draw(img); size = start
    full = " ".join(t for t, _ in parts)
    while size > 40 and tw(d, full, font(name, size), tracking) > px(maxw): size -= 2
    f = font(name, size)
    gap = d.textlength(" ", font=f) / SS + tracking
    widths = [tw(d, t, f, tracking) / SS for t, _ in parts]
    x = W / 2 - (sum(widths) + gap * (len(parts) - 1)) / 2
    for (t, sl), w_ in zip(parts, widths):
        slanted(img, x, y, t, f, fill, 0.17 if sl else 0, tracking); x += w_ + gap
    return y + ink_top(d, full, f)[1] / SS


def chart(d, sp, y_top, floor=FLOOR, labels=True):
    for um, major in sp["ticks"]:
        y = floor - um * sp["um"]
        if y < y_top + 30: continue
        d.line([(0, px(y)), (px(W), px(y))], fill=LINE if major else MINOR, width=px(4 if major else 2))
        if major and labels:
            lab = (sp["fmt"] % um) + " " + MICRO + "m"
            for x, an in ((26, "ls"), (W - 26, "rs")):
                text(d, x, y - 8, lab, font("oswald-700-normal", 27), (96, 90, 80), an)


def floor_shadows(img, sp, floor=FLOOR, scale=1.0, dx=0):
    sh = Image.new("RGBA", CANVAS, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
    for x, hw in sp["shadows"]:
        sd.ellipse([px(dx + (x - 540) * scale + 540 - hw * scale), px(floor - 20 * scale), px(dx + (x - 540) * scale + 540 + hw * scale), px(floor + 20 * scale)],
                   fill=(40, 30, 20, sp.get("shadow_a", 120)))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(px(10 * scale))))


def booking_board(img, sp, name, tag):
    """The placard, whoever is holding it."""
    b = sp["board"]; BW, BH = b["w"], b["h"]
    d = ImageDraw.Draw(img)
    by = FLOOR - b["lift"] - BH / 2
    top = lambda x: by - BH / 2 + (x - W / 2) * math.tan(math.radians(-b["tilt"]))
    for (bx, ax, ay) in sp.get("cords", []):                       # hung round the neck
        d.line([(px(W / 2 + bx), px(top(W / 2 + bx) + 6)), (px(ax), px(ay))], fill=INK, width=px(5))
    bl = Image.new("RGBA", (px(BW + 40), px(BH + 40)), (0, 0, 0, 0)); bd = ImageDraw.Draw(bl)
    bd.rounded_rectangle([px(20), px(20), px(20 + BW), px(20 + BH)], radius=px(10), fill=BLACK, outline=INK, width=px(6))
    bd.rounded_rectangle([px(31), px(31), px(9 + BW), px(9 + BH)], radius=px(5), outline=(236, 232, 222), width=px(2))
    fn, _ = fit_font(bd, name, "anton-400-normal", BW - 60, b["size"], floor=30, tracking=4)
    ft, _ = fit_font(bd, tag, "oswald-700-normal", BW - 52, 17, floor=12, tracking=1.6)
    o1, h1 = ink_top(bd, name, fn); o2, h2 = ink_top(bd, tag, ft)
    gap = px(11); y0 = px(20) + (px(BH) - (h1 + gap + h2)) / 2
    text(bd, 20 + BW / 2, (y0 - o1) / SS, name, fn, WHITE, "ma", tracking=4)
    text(bd, 20 + BW / 2, (y0 + h1 + gap - o2) / SS, tag, ft, YELLOW, "ma", tracking=1.6)
    shadow(img, (px(W / 2 - BW / 2), px(by - BH / 2), px(W / 2 + BW / 2), px(by + BH / 2)), radius=px(8), offset=(px(3), px(7)), opacity=90, corner=px(10))
    paste_rot(img, bl, (px(W / 2), px(by)), b["tilt"])
    d = ImageDraw.Draw(img)
    for h_ in sp["hands"]:
        hand(d, h_[0], top(h_[0]) - 3, h_[1], *(h_[2:] or (60, 48)))


def rap_sheet(img, d, o):
    d.rectangle([0, px(SHEET), px(W), px(FOOT)], fill=YELLOW)
    text(d, M, SHEET + 20, "THREAT LEVEL", font("oswald-700-normal", 24), BLACK, tracking=2.4)
    s = str(o["score"]); fs = font("anton-400-normal", 158)
    off, hgt = ink_top(d, s, fs)
    d.text((px(M - 4), px(SHEET + 62) - off), s, font=fs, fill=BLACK)
    xs = px(M - 4) + d.textlength(s, font=fs)
    d.text((xs + px(7), px(SHEET + 62) - off + hgt - px(56)), "/10", font=font("anton-400-normal", 58), fill=BLACK)
    for i in range(10):
        x = M + i * 19.6
        box = [px(x), px(FOOT - 58), px(x + 14), px(FOOT - 30)]
        d.rectangle(box, fill=BLACK) if i < o["score"] else d.rectangle(box, outline=BLACK, width=px(3))
    RULE, X = 272, 298
    d.line([(px(RULE), px(SHEET + 22)), (px(RULE), px(FOOT - 28))], fill=BLACK, width=px(3))
    y = SHEET + 17; fl = font("oswald-700-normal", 19); fits = []
    for lab, body in o["rows"]:
        lw = tw(d, lab, fl, 2)
        hot = lab == "THE CATCH"
        d.rounded_rectangle([px(X), px(y), px(X) + lw + px(22), px(y + 29)], radius=px(4), fill=RED if hot else BLACK)
        text(d, X + 11, y + 2.5, lab, fl, WHITE if hot else YELLOW, tracking=2)
        f, fi, size = rich_fit(d, body, "libre-franklin-600-normal", "libre-franklin-600-italic", W - M - X, 28, floor=20)
        rich(d, X, y + 35, body, f, fi, BLACK)
        fits.append(size); y += 73
    return fits


def organism_slide(o, n):
    img, d = canvas()
    wall(img, WALL_T, FLOOR)
    F = Fig(FLOOR, W / 2); sp = CAST[o["key"]](F)
    chart(d, sp, WALL_T)
    floor_shadows(img, sp)
    img.alpha_composite(F.img)
    booking_board(img, sp, o["board"], o["tag"])
    d = ImageDraw.Draw(img)
    masthead(d, "MOST WANTED", "NO. %d OF 10" % o["rank"])
    d.rectangle([0, px(FLOOR), px(W), px(SHEET)], fill=BLACK)                 # name band
    yb = headline(img, FLOOR + 19, o["name"], W - 2 * M, 84)
    ctext(d, yb + 15, "A.K.A.  " + C.LQ + o["alias"] + C.RQ + "   " + C.DOT + "   " + o["family"], font("oswald-700-normal", 26), YELLOW, tracking=2.4)
    fits = rap_sheet(img, d, o)
    footer(d, n, pmids=o["pmids"])
    return img, dict(name_bottom=yb, fits=fits)


# ───────────────────── line-ups and thumbnails ──────────────────
_figs = {}
def figure(key, arms=False):
    """Render a character once on a spare layer; returns (image, spec)."""
    if (key, arms) not in _figs:
        F = Fig(FLOOR, W / 2); sp = CAST[key](F, arms)
        _figs[(key, arms)] = (F.img, sp)
    return _figs[(key, arms)]


def lineup(img, keys, floor, scale, gap=18, x0=None, x1=None):
    """Stand a row of scaled characters on `floor`, centred between x0 and x1."""
    x0 = M if x0 is None else x0; x1 = W - M if x1 is None else x1
    items = []
    for k in keys:
        im, sp = figure(k)
        bb = im.getbbox()
        items.append((im.crop(bb), sp, (W / 2 * SS - bb[0]) * scale, (bb[2] - W / 2 * SS) * scale, (FLOOR * SS - bb[1]) * scale))
    total = sum(l + r for _, _, l, r, _ in items) + px(gap) * (len(items) - 1)
    if total > px(x1 - x0):                                    # shrink to fit
        return lineup(img, keys, floor, scale * (px(x1 - x0) - px(gap) * (len(items) - 1)) / (total - px(gap) * (len(items) - 1)) * 0.995, gap, x0, x1)
    x = (px(x0) + px(x1)) / 2 - total / 2
    for crop, sp, l, r, up in items:
        cxp = x + l
        sh = Image.new("RGBA", CANVAS, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
        for sx, hw in sp["shadows"]:
            ex = cxp + (sx - W / 2) * SS * scale
            sd.ellipse([ex - px(hw) * scale, px(floor) - px(14) * scale, ex + px(hw) * scale, px(floor) + px(14) * scale], fill=(40, 30, 20, sp.get("shadow_a", 120)))
        img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(px(7 * scale))))
        small = crop.resize((max(1, int(crop.width * scale)), max(1, int(crop.height * scale))), Image.LANCZOS)
        img.alpha_composite(small, (int(cxp - l), int(px(floor) - up)))
        x += l + r + px(gap)
    return scale


def mugshot(img, key, cx, cy, r):
    """A round head-shot thumbnail."""
    im, sp = figure(key)
    hx, hy, hr = sp["head"]
    box = [px(hx - hr), px(hy - hr), px(hx + hr), px(hy + hr)]
    tile = Image.new("RGBA", (box[2] - box[0], box[3] - box[1]), (244, 240, 230, 255))
    tile.alpha_composite(im.crop(box))
    tile = tile.resize((px(2 * r), px(2 * r)), Image.LANCZOS)
    mask = Image.new("L", tile.size, 0); ImageDraw.Draw(mask).ellipse([0, 0, tile.width - 1, tile.height - 1], fill=255)
    img.paste(tile, (px(cx - r), px(cy - r)), mask)
    ImageDraw.Draw(img).ellipse([px(cx - r), px(cy - r), px(cx + r), px(cy + r)], outline=BLACK, width=px(4))


def chip(d, x, y, lab, size=21, fill=BLACK, ink=YELLOW, pad=13, h=None):
    f = font("oswald-700-normal", size); h = h or size + 12
    lw = tw(d, lab, f, 2.2)
    d.rounded_rectangle([px(x), px(y), px(x) + lw + px(2 * pad), px(y + h)], radius=px(4), fill=fill)
    text(d, x + pad, y + (h - size * 1.36) / 2, lab, f, ink, tracking=2.2)
    return lw / SS + 2 * pad


# ───────────────────────── slide 1 ──────────────────────────────
def title_slide(n):
    T = C.TITLE
    img, d = canvas()
    TOP, FL = 62, 540
    wall(img, TOP, FL, seed=9)
    for k in range(1, 9):
        y = FL - k * 56
        d.line([(0, px(y)), (px(W), px(y))], fill=LINE if k % 2 == 0 else MINOR, width=px(4 if k % 2 == 0 else 2))
    ctext(d, TOP + 34, "LINE-UP   " + C.DOT + "   SUSPECTS 01" + C.EN + "10", font("oswald-700-normal", 27), STENCIL, tracking=9)
    sc = lineup(img, T["lineup"], FL, 0.62, gap=22, x0=34, x1=W - 34)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, px(W), px(TOP)], fill=BLACK)
    ctext(d, 22, "B.E.I.   " + C.DOT + "   " + T["bureau"], font("oswald-700-normal", 23), YELLOW, tracking=5)
    d.rectangle([0, px(FL), px(W), px(H)], fill=BLACK)
    tape(d, FL, 14)
    f, size = fit_font(d, T["head"], "anton-400-normal", W - 2 * M + 6, 260, tracking=2)
    yb = ctext(d, FL + 48, T["head"], f, YELLOW, tracking=2)
    f2, _ = fit_font(d, T["sub"], "oswald-700-normal", W - 2 * M, 40, tracking=1.5)
    yb2 = ctext(d, yb + 30, T["sub"], f2, WHITE, tracking=1.5)
    yb3 = ctext(d, yb2 + 24, T["blurb"], font("libre-franklin-600-normal", 27), (214, 210, 200))
    fc = font("oswald-700-normal", 22)                                   # three chips
    ws = [tw(d, c_, fc, 2.6) / SS + 44 for c_ in T["chips"]]
    x = W / 2 - (sum(ws) + 18 * (len(ws) - 1)) / 2; y = yb3 + 36
    for c_, w_ in zip(T["chips"], ws):
        d.rounded_rectangle([px(x), px(y), px(x + w_), px(y + 46)], radius=px(8), outline=YELLOW, width=px(3))
        text(d, x + w_ / 2, y + 8, c_, fc, YELLOW, "ma", tracking=2.6); x += w_ + 18
    text(d, M, H - 52, T["note"], font("oswald-500-normal", 18), GREY, tracking=0.8)
    fw = font("oswald-700-normal", 22); lw = tw(d, "SWIPE", fw, 3) / SS
    x1 = W - M; x0 = x1 - lw - 96
    d.rounded_rectangle([px(x0), px(H - 68), px(x1), px(H - 26)], radius=px(21), fill=YELLOW)
    text(d, x0 + 24, H - 62, "SWIPE", fw, BLACK, tracking=3)
    ax, ay = x1 - 42, H - 47
    d.line([(px(ax - 14), px(ay)), (px(ax + 10), px(ay))], fill=BLACK, width=px(4))
    d.polygon([(px(ax + 18), px(ay)), (px(ax + 6), px(ay - 9)), (px(ax + 6), px(ay + 9))], fill=BLACK)
    return img, dict(head_size=size, chips_bottom=y + 46, lineup_scale=round(sc, 3))


# ───────────────────────── slide 2 ──────────────────────────────
def briefing_slide(n):
    B = C.BRIEFING
    img, d = canvas()
    wall(img, WALL_T, FOOT, seed=13)
    masthead(d, B["head"], B["pill"])
    y = WALL_T + 26
    chip(d, M, y, B["crit_head"]); y += 50
    for i, (t, body) in enumerate(B["criteria"]):
        d.ellipse([px(M), px(y), px(M + 40), px(y + 40)], fill=BLACK)
        text(d, M + 20, y + 1, str(i + 1), font("anton-400-normal", 27), YELLOW, "ma")
        text(d, M + 56, y + 0, t, font("oswald-700-normal", 27), BLACK, tracking=1.5)
        text(d, M + 262, y + 4, body, font("libre-franklin-600-normal", 24), (44, 42, 40))
        y += 52
    y += 6
    d.line([(px(M), px(y)), (px(W - M), px(y))], fill=LINE, width=px(3)); y += 20
    chip(d, M, y, B["fam_head"]); y += 50
    names = {o["key"]: o["board"] for o in C.ORGANISMS}
    R = 33
    for fam, keys in B["families"]:
        text(d, M, y + 2, fam, font("anton-400-normal", 36), BLACK, tracking=1)
        gen = ",  ".join({"E. FAECALIS": "E. faecalis", "STREPTOCOCCUS": "Streptococcus", "P. MICRA": "P. micra", "F. ALOCIS": "F. alocis",
                           "D. INVISUS": "D. invisus", "P. ENDODONTALIS": "P. endodontalis", "P. BARONIAE": "P. baroniae",
                           "F. NUCLEATUM": "F. nucleatum", "T. DENTICOLA": "T. denticola", "ACTINOMYCES": "Actinomyces"}[names[k]] for k in keys)
        text(d, M, y + 48, gen, font("libre-franklin-600-italic", 20), (70, 66, 60))
        x = W - M - R
        for k in reversed(keys):
            mugshot(img, k, x, y + 36, R); x -= 2 * R + 10
        d = ImageDraw.Draw(img)
        y += 83
    y += 0
    d.line([(px(M), px(y)), (px(W - M), px(y))], fill=LINE, width=px(3)); y += 20
    w_ = chip(d, M, y, B["key_head"])
    x = M + w_ + 26
    for kind, lab in B["key"]:
        s_ = V1 if kind == "pos" else P1
        d.ellipse([px(x), px(y + 2), px(x + 30), px(y + 32)], fill=s_.base, outline=s_.out, width=px(4))
        text(d, x + 40, y + 2, lab, font("libre-franklin-600-normal", 24), BLACK)
        x += 40 + tw(d, lab, font("libre-franklin-600-normal", 24)) / SS + 34
    f = font("libre-franklin-600-normal", 22)
    yy = y + 50
    for ln in wrap(d, B["key_note"], f, W - 2 * M):
        text(d, M, yy, ln, f, (44, 42, 40)); yy += 30
    footer(d, n, note=B["note"])
    return img, dict(bottom=yy)


# ───────────────────────── slide 13 ─────────────────────────────
def closing_slide(n):
    K = C.CLOSING
    img, d = canvas(YELLOW)
    CELL = 318
    wall(img, WALL_T, CELL, seed=21)
    lineup(img, K["behind_bars"], CELL - 4, 0.40, gap=20, x0=20, x1=W - 20)
    d = ImageDraw.Draw(img)
    for x in range(-10, W + 40, 60):                                    # the bars
        d.rectangle([px(x), px(WALL_T), px(x + 13), px(CELL)], fill=(46, 46, 52))
        d.rectangle([px(x + 2), px(WALL_T), px(x + 5), px(CELL)], fill=(96, 96, 106))
    d.rectangle([0, px(CELL + 6), px(W), px(CELL + 60)], fill=YELLOW)
    d.rectangle([0, px(CELL - 12), px(W), px(CELL + 6)], fill=BLACK)
    masthead(d, K["head"], K["pill"])
    y = CELL + 24
    fb, fi = font("libre-franklin-600-normal", 24), font("libre-franklin-600-italic", 24)
    bottoms = []
    for i, (t_, body) in enumerate(K["points"]):
        d.ellipse([px(M), px(y + 2), px(M + 50), px(y + 52)], fill=BLACK)
        text(d, M + 25, y + 5, str(i + 1), font("anton-400-normal", 32), YELLOW, "ma")
        text(d, M + 70, y - 2, t_, font("anton-400-normal", 36), BLACK, tracking=1)
        yy = y + 50
        for ln in rich_wrap(d, body, fb, fi, W - 2 * M - 70):
            rich(d, M + 70, yy, ln, fb, fi, (30, 28, 26)); yy += 32
        bottoms.append(yy); y += 138
    STRIP = 890
    d.rectangle([0, px(STRIP), px(W), px(FOOT)], fill=BLACK)
    w_ = chip(d, M, STRIP + 16, K["large_head"], fill=RED, ink=WHITE)
    text(d, M + w_ + 18, STRIP + 20, K["large_note"], font("oswald-500-normal", 20), GREY, tracking=1)
    f, fi2, sz = rich_fit(d, K["large"], "libre-franklin-600-normal", "libre-franklin-600-italic", W - 2 * M, 23, floor=16)
    rich(d, M, STRIP + 60, K["large"], f, fi2, WHITE)
    ctext(d, STRIP + 106, K["cta"], font("oswald-700-normal", 27), YELLOW, tracking=4)
    footer(d, n, pmids=K["pmids"])
    return img, dict(points_bottom=max(bottoms), strip=STRIP, large_size=sz)

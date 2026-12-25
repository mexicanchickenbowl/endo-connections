#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Shared helpers for the design-direction mockups (options A-D).

Everything is drawn on a 2x canvas and downsampled, so coordinates in the
option scripts are written in final 1080-px units and passed through px().
"""
import math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

SS = 2                         # supersample
W = H = 1080
CANVAS = (W * SS, H * SS)

EXTRA = os.environ.get("BEI_FONTS", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "fonts"))   # run ../get_fonts.sh once
BASE = "/mnt/skills/examples/canvas-design/canvas-fonts"
MICRO = chr(0xB5)


def px(v):
    return int(round(v * SS))


_fc = {}
def font(name, size):
    """name: file stem in the extra dir (e.g. 'anton-400-normal') or a canvas font file."""
    key = (name, size)
    if key not in _fc:
        for root, fn in ((EXTRA, name + ".ttf"), (BASE, name), (BASE, name + ".ttf")):
            p = os.path.join(root, fn)
            if os.path.exists(p):
                _fc[key] = ImageFont.truetype(p, px(size)); break
        else:
            raise FileNotFoundError(name)
    return _fc[key]


def tw(d, s, f, tracking=0.0):
    if not tracking:
        return d.textlength(s, font=f)
    return sum(d.textlength(c, font=f) for c in s) + px(tracking) * (len(s) - 1)


def text(d, x, y, s, f, fill, anchor="la", tracking=0.0):
    """x,y in 1080 units. anchor: l/m/r + a (ascender top). Supports tracking."""
    X, Y = px(x), px(y)
    if not tracking:
        d.text((X, Y), s, font=f, fill=fill, anchor=anchor); return
    total = tw(d, s, f, tracking)
    if anchor[0] == "m": X -= total / 2
    elif anchor[0] == "r": X -= total
    for c in s:
        d.text((X, Y), c, font=f, fill=fill, anchor="l" + anchor[1])
        X += d.textlength(c, font=f) + px(tracking)


def wrap(d, s, f, maxw):
    words, lines, cur = s.split(), [], ""
    for w_ in words:
        t = (cur + " " + w_).strip()
        if d.textlength(t, font=f) <= px(maxw) or not cur:
            cur = t
        else:
            lines.append(cur); cur = w_
    if cur: lines.append(cur)
    return lines


def para(d, x, y, s, f, fill, maxw, lh, anchor="la"):
    """Wrapped paragraph; returns y after the last line (1080 units)."""
    for ln in wrap(d, s, f, maxw):
        text(d, x, y, ln, f, fill, anchor); y += lh
    return y


def fit_font(d, s, name, maxw, start, floor=20, tracking=0.0):
    size = start
    while size > floor:
        f = font(name, size)
        if tw(d, s, f, tracking) <= px(maxw):
            return f, size
        size -= 2
    return font(name, floor), floor


def finish(img, path):
    out = img.convert("RGB").resize((W, H), Image.LANCZOS)
    out.save(path)
    return out


# ───────────────────────── textures ─────────────────────────────
def noise(size, sigma, seed, scale=1.0):
    """Smooth-ish grayscale noise field in [-1, 1], numpy HxW."""
    rng = np.random.default_rng(seed)
    w, h = size
    sw, sh = max(2, int(w / scale)), max(2, int(h / scale))
    a = rng.normal(0, 1, (sh, sw)).astype(np.float32)
    im = Image.fromarray(((a - a.min()) / (np.ptp(a) + 1e-6) * 255).astype(np.uint8))
    im = im.resize((w, h), Image.BICUBIC)
    if sigma:
        im = im.filter(ImageFilter.GaussianBlur(sigma))
    a = np.asarray(im).astype(np.float32) / 255.0
    return (a - a.mean()) / (a.std() + 1e-6)


def tint(base_rgb, field, amount):
    """Apply a noise field (HxW, ~N(0,1)) to a flat colour; returns RGB image."""
    h, w = field.shape
    b = np.array(base_rgb, dtype=np.float32)[None, None, :]
    out = np.clip(b + field[..., None] * amount, 0, 255).astype(np.uint8)
    return Image.fromarray(out, "RGB")


def paper(size, base=(247, 244, 236), seed=1, grain=5.0, blotch=4.0):
    f = noise(size, 0, seed, 1.0) * grain + noise(size, 0, seed + 1, 90) * blotch
    f = f / max(1e-6, 1.0)
    return tint(base, f, 1.0)


def edge_darken(img, strength=0.35, color=(60, 40, 15), feather=0.16):
    w, h = img.size
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).rounded_rectangle([int(w * feather * .5), int(h * feather * .5),
                                         int(w * (1 - feather * .5)), int(h * (1 - feather * .5))],
                                        radius=int(w * .08), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(w * feather * .45))
    m = m.point(lambda v: int(255 - (255 - v) * strength))
    return Image.composite(img, Image.new("RGB", (w, h), color), m)


def shadow(canvas, box, radius=18, offset=(6, 10), opacity=110, corner=0):
    """Soft drop shadow under a rectangle (coords in canvas px)."""
    x0, y0, x1, y1 = box
    pad = radius * 3
    lay = Image.new("RGBA", (x1 - x0 + pad * 2, y1 - y0 + pad * 2), (0, 0, 0, 0))
    ImageDraw.Draw(lay).rounded_rectangle([pad, pad, pad + x1 - x0, pad + y1 - y0],
                                          radius=corner, fill=(0, 0, 0, opacity))
    lay = lay.filter(ImageFilter.GaussianBlur(radius))
    canvas.alpha_composite(lay, (x0 - pad + offset[0], y0 - pad + offset[1]))


def paste_rot(canvas, layer, center, angle):
    """Rotate an RGBA layer about its centre and composite at center (canvas px)."""
    r = layer.rotate(angle, expand=True, resample=Image.BICUBIC)
    canvas.alpha_composite(r, (int(center[0] - r.width / 2), int(center[1] - r.height / 2)))


def distress(layer, seed=3, specks=0.035, wear=0.10):
    """Worn ink: knock fine pinholes (`specks` = fraction removed) and a few soft
    worn patches (`wear` = fraction of area thinned) out of an RGBA layer's alpha."""
    w, h = layer.size
    fine = noise((w, h), 0.7, seed, 2.0)
    keep = (fine > np.quantile(fine[::7, ::7], specks)).astype(np.float32)
    patch = noise((w, h), 6, seed + 9, 46)
    thin = np.clip((patch - np.quantile(patch[::7, ::7], wear)) * 3.0 + 0.55, 0.55, 1.0)
    a = np.asarray(layer.getchannel("A")).astype(np.float32) * keep * thin
    layer.putalpha(Image.fromarray(a.astype(np.uint8)))
    return layer


def ink_top(d, s, f):
    """Distance from the 'la' anchor to the top of the ink, and the ink height (canvas px)."""
    x0, y0, x1, y1 = d.textbbox((0, 0), s, font=f, anchor="la")
    return y0, y1 - y0


def ctext(d, y, s, f, fill, cx=W / 2, tracking=0.0):
    """Centre a line with the TOP OF ITS INK at y (1080 units); returns the ink bottom."""
    off, hgt = ink_top(d, s, f)
    text(d, cx, y - off / SS, s, f, fill, "ma", tracking)
    return y + hgt / SS


# ───────────────────── specimen illustrations ───────────────────
def _enterococci(rng, w, h, n_groups, r):
    """Pairs and short chains of ovoid cocci. Returns list of (cx, cy, a, b, ang, depth)."""
    cells, tries = [], 0
    centers = []
    while len(centers) < n_groups and tries < 4000:
        tries += 1
        cx, cy = rng.uniform(0.08 * w, 0.92 * w), rng.uniform(0.10 * h, 0.90 * h)
        if all((cx - x) ** 2 + (cy - y) ** 2 > (r * 4.6) ** 2 for x, y in centers):
            centers.append((cx, cy))
    for (cx, cy) in centers:
        k = rng.choice([2, 2, 2, 2, 3, 4, 1])
        ang = rng.uniform(0, math.pi)
        depth = rng.choice([0, 0, 0, 1])
        rr = r * rng.uniform(0.9, 1.08)
        step = rr * 2.02
        for i in range(k):
            t = (i - (k - 1) / 2) * step
            a2 = ang + rng.uniform(-0.12, 0.12)
            cells.append((cx + math.cos(ang) * t, cy + math.sin(ang) * t,
                          rr * 1.14, rr * 0.96, a2, depth))
    return cells


def gram_stain(w, h, seed=7, r=None):
    """Brightfield Gram stain: violet ovoid cocci in pairs and short chains."""
    rng = random.Random(seed)
    r = r or w * 0.042
    bg = tint((240, 232, 226), noise((w, h), 0, seed, 60) * 3.5 + noise((w, h), 0, seed + 2, 1) * 2.0, 1.0)
    bg = bg.convert("RGBA")
    for depth, blur, alpha in ((1, r * 0.22, 150), (0, r * 0.05, 255)):
        lay = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
        for (cx, cy, a, b, ang, dp) in _enterococci(rng, w, h, 13 if depth == 0 else 5, r):
            if depth == 1:
                a, b = a * 0.9, b * 0.9
            tile = Image.new("RGBA", (int(a * 4), int(a * 4)), (0, 0, 0, 0)); td = ImageDraw.Draw(tile)
            c = a * 2
            td.ellipse([c - a, c - b, c + a, c + b], fill=(62, 34, 128, alpha))
            td.ellipse([c - a * .80, c - b * .80, c + a * .80, c + b * .80], fill=(86, 50, 160, alpha))
            td.ellipse([c - a * .50, c - b * .55, c + a * .32, c + b * .30], fill=(112, 76, 184, alpha))
            tile = tile.filter(ImageFilter.GaussianBlur(a * 0.10))
            tile = tile.rotate(-math.degrees(ang), resample=Image.BICUBIC)
            lay.alpha_composite(tile, (int(cx - c), int(cy - c))) if 0 <= cx - c and 0 <= cy - c else \
                lay.paste(tile, (int(cx - c), int(cy - c)), tile)
        bg.alpha_composite(lay.filter(ImageFilter.GaussianBlur(blur)))
    # lens vignette
    out = edge_darken(bg.convert("RGB"), 0.22, (96, 78, 96), 0.10)
    return out


def sem(w, h, seed=5, r=None, label=True):
    """Scanning-EM style rendering: edge-bright shaded ovoid cells on a dark substrate."""
    rng = random.Random(seed)
    r = r or w * 0.085
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    img = 0.20 + noise((w, h), 0, seed, 46) * 0.035 + noise((w, h), 0, seed + 1, 7) * 0.02
    cells = _enterococci(rng, w, h, 7, r)
    cells.sort(key=lambda c: c[1])
    L = np.array([-0.55, -0.62, 0.56], dtype=np.float32)
    for (cx, cy, a, b, ang, dp) in cells:
        ca, sa = math.cos(ang), math.sin(ang)
        dx, dy = xx - cx, yy - cy
        u = (dx * ca + dy * sa) / a
        v = (-dx * sa + dy * ca) / b
        # contact shadow on the substrate, offset down-right
        us = ((dx - a * .30) * ca + (dy - b * .42) * sa) / (a * 1.18)
        vs = (-(dx - a * .30) * sa + (dy - b * .42) * ca) / (b * 1.18)
        sh = np.clip(1.15 - (us ** 2 + vs ** 2), 0, 1)
        img = img * (1 - 0.55 * sh ** 1.5)
        r2 = u ** 2 + v ** 2
        inside = r2 < 1.0
        z = np.sqrt(np.clip(1 - r2, 0, 1))
        nx = (u * ca - v * sa); ny = (u * sa + v * ca)
        lam = np.clip(nx * L[0] + ny * L[1] + z * L[2], 0, 1)
        val = 0.30 + 0.34 * (1 - z) ** 2.2 + 0.36 * lam
        edge = np.clip((1.0 - r2) / 0.06, 0, 1)            # anti-aliased rim
        img = np.where(inside, img * (1 - edge) + val * edge, img)
    img = img + noise((w, h), 0, seed + 5, 1) * 0.028
    out = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(w / 900))
    if label:
        d = ImageDraw.Draw(out)
        bar_h = int(h * 0.085)
        d.rectangle([0, h - bar_h, w, h], fill=12)
        f = ImageFont.truetype(os.path.join(BASE, "GeistMono-Regular.ttf"), int(bar_h * 0.46))
        d.text((int(w * .03), h - bar_h / 2), "B.E.I.  15.0kV  x20,000", font=f, fill=225, anchor="lm")
        bl = int(r * 2.5)                                   # cell long axis ~0.9 um -> bar = 1 um
        x1 = int(w * .97); x0 = x1 - bl
        d.rectangle([x0, h - bar_h * .42, x1, h - bar_h * .30], fill=235)
        d.text((x0 - int(w * .02), h - bar_h / 2), "1 " + MICRO + "m", font=f, fill=225, anchor="rm")
    return out


def halftone(gray, cell=7, angle=45, ink=(30, 22, 14), paper_rgba=(0, 0, 0, 0), gamma=1.0):
    """Newsprint halftone of an L image; returns RGBA with ink dots on transparent."""
    g = np.asarray(gray.convert("L")).astype(np.float32) / 255.0
    h, w = g.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    t = math.radians(angle); ca, sa = math.cos(t), math.sin(t)
    u = xx * ca + yy * sa; v = -xx * sa + yy * ca
    cu = (np.floor(u / cell) + 0.5) * cell; cv = (np.floor(v / cell) + 0.5) * cell
    sx = np.clip(cu * ca - cv * sa, 0, w - 1).astype(np.int32)
    sy = np.clip(cu * sa + cv * ca, 0, h - 1).astype(np.int32)
    dark = (1.0 - g[sy, sx]) ** gamma
    rad = np.sqrt(dark) * cell * 0.74
    dist = np.sqrt((u - cu) ** 2 + (v - cv) ** 2)
    a = np.clip((rad - dist) + 0.5, 0, 1)
    out = np.zeros((h, w, 4), dtype=np.uint8)
    out[..., 0], out[..., 1], out[..., 2] = ink
    out[..., 3] = (a * 255).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


# ───────────────────────── bureau seal ──────────────────────────
def _chaikin(pts, n=3):
    for _ in range(n):
        out = []
        for i in range(len(pts)):
            p, q = pts[i], pts[(i + 1) % len(pts)]
            out.append((0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1]))
            out.append((0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1]))
        pts = out
    return pts

TOOTH = [(0.14, 0.30), (0.20, 0.10), (0.36, 0.06), (0.50, 0.15), (0.64, 0.06), (0.80, 0.10),
         (0.86, 0.30), (0.84, 0.50), (0.78, 0.70), (0.72, 0.96), (0.64, 0.94), (0.60, 0.66),
         (0.50, 0.54), (0.40, 0.66), (0.36, 0.94), (0.28, 0.96), (0.22, 0.70), (0.16, 0.50)]


def tooth(d, cx, cy, size, fill):
    """Molar silhouette centred at (cx, cy) — canvas px."""
    pts = [(cx + (x - 0.5) * size, cy + (y - 0.5) * size) for x, y in _chaikin(TOOTH, 3)]
    d.polygon(pts, fill=fill)


def seal(size, ring=(201, 162, 73), field=(11, 37, 69), ink=(255, 255, 255)):
    """Round bureau seal, RGBA, `size` canvas px."""
    s = size
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse([0, 0, s - 1, s - 1], fill=ring)
    for k in range(40):                                   # scalloped edge
        a = 2 * math.pi * k / 40
        x, y = s / 2 + math.cos(a) * s * 0.485, s / 2 + math.sin(a) * s * 0.485
        d.ellipse([x - s * .03, y - s * .03, x + s * .03, y + s * .03], fill=ring)
    d.ellipse([s * .07, s * .07, s * .93, s * .93], fill=field)
    d.ellipse([s * .11, s * .11, s * .89, s * .89], outline=ring, width=max(2, int(s * .012)))
    for k in range(13):                                   # ring of stars (dots) over the top arc
        a = math.pi * (1.08 + 0.84 * k / 12)
        x, y = s / 2 + math.cos(a) * s * 0.335, s / 2 + math.sin(a) * s * 0.335
        d.regular_polygon((x, y, s * .022), 5, rotation=180, fill=ring)
    tooth(d, s / 2, s * 0.53, s * 0.46, ink)
    d.arc([s * .2, s * .2, s * .8, s * .8], 25, 155, fill=ring, width=max(2, int(s * .014)))
    return im

#!/usr/bin/env python3
"""
BUREAU OF ENDODONTIC INVESTIGATION — MOST WANTED CAROUSEL
Rendering engine: dark federal dossier aesthetic, 1080x1080 Instagram slides.

Design system + procedural bacterial "mugshot" art.
"""

from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os, math, random

W, H = 1080, 1080
FONTS = "/mnt/skills/examples/canvas-design/canvas-fonts/"


def F(name, size):
    return ImageFont.truetype(os.path.join(FONTS, name), size)


# ── Type system ────────────────────────────────────────────────────
# BigShoulders = tall condensed caps (federal poster display)
# GeistMono / JetBrainsMono = case-file data
# InstrumentSans = body copy
f_mega      = F("BigShoulders-Bold.ttf", 190)
f_hero      = F("BigShoulders-Bold.ttf", 132)
f_display   = F("BigShoulders-Bold.ttf", 96)
f_name      = F("BigShoulders-Bold.ttf", 84)
f_name_sm   = F("BigShoulders-Bold.ttf", 62)
f_score     = F("BigShoulders-Bold.ttf", 104)
f_stat      = F("BigShoulders-Bold.ttf", 80)
f_cap       = F("GeistMono-Regular.ttf", 15)
# ── phone-legible scale (v2) ───────────────────────────────────────
f_nameXL    = F("BigShoulders-Bold.ttf", 94)
f_nameL     = F("BigShoulders-Bold.ttf", 76)
f_badge     = F("BigShoulders-Bold.ttf", 92)
f_statXL    = F("BigShoulders-Bold.ttf", 124)
f_statL     = F("BigShoulders-Bold.ttf", 88)

# ── each crime family gets its own accent, matched to its micrograph ──
FAMILY_ACCENT = {
    "Firmicutes Mob":          "#E0A33E",   # amber
    "Bacteroidetes Syndicate": "#B37ECA",   # violet, as the pigmented cells render
    "Fusobacterium Family":    "#63B4DA",   # cyan
    "Spirochaete Cartel":      "#5FC79A",   # green
    "Actinobacteria Crew":     "#D2A961",   # warm gold, as the filaments render
}
f_alias     = F("GeistMono-Bold.ttf", 28)
f_lbl       = F("GeistMono-Bold.ttf", 24)
f_cite      = F("GeistMono-Regular.ttf", 20)
f_copy      = F("InstrumentSans-Regular.ttf", 32)
f_copy_b    = F("InstrumentSans-Bold.ttf", 32)
f_copy_sm   = F("InstrumentSans-Regular.ttf", 29)
f_sub       = F("BigShoulders-Bold.ttf", 46)
f_mono_lg   = F("GeistMono-Bold.ttf", 30)
f_mono      = F("GeistMono-Bold.ttf", 22)
f_mono_sm   = F("GeistMono-Regular.ttf", 19)
f_mono_xs   = F("GeistMono-Regular.ttf", 16)
f_label     = F("GeistMono-Bold.ttf", 20)
f_body      = F("InstrumentSans-Regular.ttf", 27)
f_body_b    = F("InstrumentSans-Bold.ttf", 27)
f_body_sm   = F("InstrumentSans-Regular.ttf", 24)
f_body_sm_b = F("InstrumentSans-Bold.ttf", 24)
f_tiny      = F("InstrumentSans-Regular.ttf", 20)
f_tiny_b    = F("InstrumentSans-Bold.ttf", 20)

# ── Palette: federal field-file ────────────────────────────────────
INK        = "#080C12"   # page black
FILE_BG    = "#0C121A"   # near-black blue
PANEL      = "#141E2A"   # raised panel
PANEL_HI   = "#1B2836"   # lighter panel
RULE       = "#27394B"   # hairline rules
RED        = "#C8252D"   # bureau red
RED_DEEP   = "#7E1319"
AMBER      = "#E0A33E"   # manila / case accent
MANILA     = "#D8C8A4"
WHITE      = "#F2F4F3"
GREY       = "#8295A6"
GREY_DIM   = "#5C6E7E"
GREEN      = "#49A97C"   # apprehension / treatment
CYAN       = "#55A6CC"


# ── Primitives ─────────────────────────────────────────────────────
def rrect(d, xy, r, fill=None, outline=None, width=1):
    d.rounded_rectangle(xy, radius=r, fill=fill, outline=outline, width=width)


def wrap(text, font, maxw, d):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = f"{cur} {w}".strip()
        if d.textlength(t, font=font) <= maxw:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def multiline(d, text, xy, font, fill, maxw, lh=None, max_lines=None):
    """Draw wrapped text. Returns y after last line."""
    lines = wrap(text, font, maxw, d)
    if max_lines and len(lines) > max_lines:
        lines = lines[:max_lines]
        lines[-1] = lines[-1].rstrip(" .,;") + "…"
    x, y = xy
    if lh is None:
        lh = int(font.size * 1.34)
    for ln in lines:
        d.text((x, y), ln, font=font, fill=fill)
        y += lh
    return y


def hairline(d, x0, y, x1, color=RULE, w=1):
    d.line([(x0, y), (x1, y)], fill=color, width=w)


def dashed_h(d, x0, x1, y, color=RULE, dash=10, gap=8, w=1):
    x = x0
    while x < x1:
        d.line([(x, y), (min(x + dash, x1), y)], fill=color, width=w)
        x += dash + gap


def dashed_rect(d, xy, color=RULE, dash=10, gap=8, w=1):
    x0, y0, x1, y1 = xy
    dashed_h(d, x0, x1, y0, color, dash, gap, w)
    dashed_h(d, x0, x1, y1, color, dash, gap, w)
    y = y0
    while y < y1:
        d.line([(x0, y), (x0, min(y + dash, y1))], fill=color, width=w)
        d.line([(x1, y), (x1, min(y + dash, y1))], fill=color, width=w)
        y += dash + gap


def tracked(d, xy, text, font, fill, tracking=3, anchor_right=None):
    """Letter-spaced text — the federal-label look."""
    x, y = xy
    if anchor_right:
        total = sum(d.textlength(c, font=font) + tracking for c in text) - tracking
        x = anchor_right - total
    for c in text:
        d.text((x, y), c, font=font, fill=fill)
        x += d.textlength(c, font=font) + tracking
    return x


def tracked_w(d, text, font, tracking=3):
    return sum(d.textlength(c, font=font) + tracking for c in text) - tracking


_FCACHE = {}


def _mono(size, bold=False):
    key = (size, bold)
    if key not in _FCACHE:
        _FCACHE[key] = F("GeistMono-Bold.ttf" if bold else "GeistMono-Regular.ttf", size)
    return _FCACHE[key]


def tracked_fit(d, xy, text, color, max_w, base=16, floor=11,
                track_hi=1.8, track_lo=0.2, bold=False, anchor_right=None):
    """Letter-spaced text that shrinks tracking, then size, until it fits max_w.
    Keeps full citations intact instead of truncating them."""
    for size in range(base, floor - 1, -1):
        fnt = _mono(size, bold)
        tr = track_hi
        while tr >= track_lo:
            if tracked_w(d, text, fnt, tr) <= max_w:
                return tracked(d, xy, text, fnt, color, tr, anchor_right)
            tr -= 0.2
    fnt = _mono(floor, bold)
    return tracked(d, xy, text, fnt, color, track_lo, anchor_right)


# ── Texture: subtle scanline / grain so the dark field isn't flat ──
def add_grain(img, amount=5, seed=7):
    rnd = random.Random(seed)
    px = img.load()
    for y in range(0, H, 3):
        for x in range(0, W, 3):
            n = rnd.randint(-amount, amount)
            r, g, b = px[x, y]
            px[x, y] = (max(0, min(255, r + n)),
                        max(0, min(255, g + n)),
                        max(0, min(255, b + n)))
    return img


def vignette(img, strength=0.55):
    v = Image.new("L", (W, H), 0)
    vd = ImageDraw.Draw(v)
    vd.ellipse([-W * 0.35, -H * 0.35, W * 1.35, H * 1.35], fill=255)
    v = v.filter(ImageFilter.GaussianBlur(170))
    dark = Image.new("RGB", (W, H), INK)
    return Image.composite(img, dark, v.point(lambda p: int(255 - (255 - p) * strength)))


# ── Chrome: header / footer common to every slide ──────────────────
def header(d, case_no, total, right_stamp=None):
    d.rectangle([0, 0, W, 7], fill=RED)
    d.rectangle([0, 7, W, 78], fill=PANEL)
    hairline(d, 0, 78, W, RULE)
    tracked(d, (58, 32), "BUREAU OF ENDODONTIC INVESTIGATION", f_mono, GREY, 2.4)
    txt = right_stamp or f"CASE FILE {case_no:02d} / {total:02d}"
    tracked(d, (0, 32), txt, f_mono, AMBER, 2.4, anchor_right=W - 58)


def footer(d, idx, total, note=None):
    hairline(d, 58, H - 86, W - 58, RULE)
    # position ticks
    tick_w, gap = 12, 7
    tw = total * tick_w + (total - 1) * gap
    if note:   # must stop short of the ticks
        tracked_fit(d, (58, H - 72), note, GREY_DIM, (W - 58 - tw) - 58 - 26,
                    base=20, floor=15)
    x = W - 58 - tw
    for i in range(total):
        c = RED if i == idx else RULE
        d.rectangle([x, H - 66, x + tick_w, H - 62], fill=c)
        x += tick_w + gap


def section_label(d, x, y, text, color=AMBER, rule_to=None):
    """A small federal field label with a leading tick."""
    d.rectangle([x, y + 4, x + 4, y + 18], fill=color)
    end = tracked(d, (x + 14, y), text, f_label, color, 2.6)
    if rule_to:
        hairline(d, end + 12, y + 11, rule_to, RULE)
    return end


# ── THREAT METER ───────────────────────────────────────────────────
def threat_meter(d, x, y, score, w=430, h=26, segs=10, show_scale=True):
    """Segmented 1-10 virulence bar."""
    gap = 5
    sw = (w - gap * (segs - 1)) / segs
    for i in range(segs):
        sx = x + i * (sw + gap)
        filled = i < score
        if filled:
            # ramp from amber → red across the scale
            t = i / max(1, segs - 1)
            r = int(224 + (200 - 224) * t)
            g = int(163 + (37 - 163) * t)
            b = int(62 + (45 - 62) * t)
            col = (r, g, b)
        else:
            col = PANEL_HI
        d.rectangle([sx, y, sx + sw, y + h], fill=col)
        if not filled:
            d.rectangle([sx, y, sx + sw, y + h], outline=RULE, width=1)
    if show_scale:
        d.text((x, y + h + 7), "1", font=f_mono_xs, fill=GREY_DIM)
        d.text((x + w, y + h + 7), "10", font=f_mono_xs, fill=GREY_DIM, anchor="ra")
    return x + w


# ══════════════════════════════════════════════════════════════════
#  PROCEDURAL MUGSHOT ART — actual cell morphology
# ══════════════════════════════════════════════════════════════════
def _spindle(d, cx, cy, length, width, angle, fill, outline=None, taper=0.14):
    """Fusiform / tapered rod (F. nucleatum signature shape)."""
    pts = []
    steps = 26
    a = math.radians(angle)
    ca, sa = math.cos(a), math.sin(a)
    for i in range(steps + 1):
        t = i / steps
        px = (t - 0.5) * length
        # width profile: fat middle, pointed ends
        prof = math.sin(math.pi * t) ** 0.55
        py = (width / 2) * prof
        pts.append((cx + px * ca - py * sa, cy + px * sa + py * ca))
    for i in range(steps, -1, -1):
        t = i / steps
        px = (t - 0.5) * length
        prof = math.sin(math.pi * t) ** 0.55
        py = -(width / 2) * prof
        pts.append((cx + px * ca - py * sa, cy + px * sa + py * ca))
    d.polygon(pts, fill=fill, outline=outline)


def _rod(d, cx, cy, length, width, angle, fill, outline=None):
    """Blunt-ended bacillus."""
    a = math.radians(angle)
    ca, sa = math.cos(a), math.sin(a)
    half = (length - width) / 2
    x0, y0 = cx - half * ca, cy - half * sa
    x1, y1 = cx + half * ca, cy + half * sa
    r = width / 2
    # body
    pts = [
        (x0 - r * sa, y0 + r * ca), (x1 - r * sa, y1 + r * ca),
        (x1 + r * sa, y1 - r * ca), (x0 + r * sa, y0 - r * ca),
    ]
    d.polygon(pts, fill=fill, outline=outline)
    d.ellipse([x0 - r, y0 - r, x0 + r, y0 + r], fill=fill, outline=outline)
    d.ellipse([x1 - r, y1 - r, x1 + r, y1 + r], fill=fill, outline=outline)


def _coccus(d, cx, cy, r, fill, outline=None, hi=None):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill, outline=outline, width=2)
    if hi:
        d.ellipse([cx - r * 0.52, cy - r * 0.55, cx - r * 0.06, cy - r * 0.1], fill=hi)


def _helix(d, cx, cy, length, amp, turns, angle, fill, width=7):
    """Spirochete — a drawn sine wave with tapered ends."""
    a = math.radians(angle)
    ca, sa = math.cos(a), math.sin(a)
    pts = []
    steps = 180
    for i in range(steps + 1):
        t = i / steps
        px = (t - 0.5) * length
        env = math.sin(math.pi * t) ** 0.4          # taper the amplitude at the ends
        py = math.sin(t * turns * 2 * math.pi) * amp * env
        pts.append((cx + px * ca - py * sa, cy + px * sa + py * ca))
    for i in range(len(pts) - 1):
        t = i / len(pts)
        lw = max(2, int(width * (math.sin(math.pi * t) ** 0.5)))
        d.line([pts[i], pts[i + 1]], fill=fill, width=lw)


def _branching(d, cx, cy, fill, outline, rnd, depth=3, length=66, angle=-90, width=11):
    """Branching filaments — Actinomyces."""
    if depth == 0:
        return
    a = math.radians(angle)
    x1, y1 = cx + math.cos(a) * length, cy + math.sin(a) * length
    d.line([(cx, cy), (x1, y1)], fill=fill, width=int(width))
    d.ellipse([x1 - width / 2, y1 - width / 2, x1 + width / 2, y1 + width / 2], fill=fill)
    for da in (-34, 30):
        _branching(d, x1, y1, fill, outline, rnd, depth - 1,
                   length * 0.74, angle + da + rnd.randint(-9, 9), width * 0.78)


def stamp(text, color=RED, angle=-13, pad=(26, 12), font=None, border=4):
    """A rotated 'evidence stamp' — returns an RGBA layer to paste."""
    font = font or f_mono_lg
    probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    tw = tracked_w(probe, text, font, 3.2)
    th = font.size
    w, h = int(tw + pad[0] * 2), int(th + pad[1] * 2 + 10)
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    rgb = tuple(int(color.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=5, outline=rgb + (235,), width=border)
    tracked(d, (pad[0], pad[1] + 2), text, font, rgb + (235,), 3.2)
    return layer.rotate(angle, expand=True, resample=Image.BICUBIC)


MICRO = chr(0xB5)   # U+00B5 MICRO SIGN — present in GeistMono; U+03BC is NOT.


def mugshot(morph, box, seed=3):
    """
    Render the organism 'mugshot' on a height-chart backdrop scaled in microns.
    box = (x0,y0,x1,y1). Returns an RGB tile.
    All morphology coordinates are authored against a 330px reference box
    and scaled by `s`, so the art always sits inside the frame.
    """
    x0, y0, x1, y1 = box
    w, h = int(x1 - x0), int(y1 - y0)
    s = min(w, h) / 330.0
    tile = Image.new("RGB", (w, h), "#0F1922")
    d = ImageDraw.Draw(tile)
    rnd = random.Random(seed)

    # ── backdrop: mugshot height chart (decorative grid, not to scale) ──
    d.rectangle([0, 0, w, h], fill="#101B25")
    n_lines = 9
    for i in range(n_lines + 1):
        yy = int(h - 10 - i * (h - 26) / n_lines)
        maj = (i % 3 == 0)
        d.line([(0, yy), (w, yy)], fill="#1C2C3A" if maj else "#16222D", width=1)
        if maj:                      # tick marks only — no numbers, no false precision
            d.line([(0, yy), (12, yy)], fill="#3A526A", width=2)
            d.line([(w - 12, yy), (w, yy)], fill="#3A526A", width=2)
    d.line([(w // 2, 0), (w // 2, h)], fill="#152330", width=1)

    cx, cy = w / 2, h / 2 + 6 * s
    SHELL = "#E8EDF1"      # cell body
    EDGE  = "#9FB3C2"
    DARKP = "#3B2340"      # black-pigmented species get a violet-black body
    DARKE = "#6B4A72"

    def rods(specs, fill, edge, fn=_rod):
        """Draw a set of (dx,dy,length,width,angle) specs, scaled into the box."""
        for dx, dy, L, Wd, ang in specs:
            fn(d, cx + dx * s, cy + dy * s, L * s, Wd * s, ang, fill, edge)

    if morph == "fusiform":                       # Fusobacterium nucleatum
        rods([(-30, -56, 150, 20, 20), (28, -6, 166, 22, -12),
              (-18, 50, 134, 18, 8), (46, 92, 104, 16, 40)],
             SHELL, EDGE, _spindle)

    elif morph == "coccobacillus_dark":           # Porphyromonas — black-pigmented
        rods([(-52, -44, 66, 32, 18), (24, -62, 60, 30, -24), (-22, 20, 70, 33, 8),
              (54, 40, 62, 30, 34), (-74, 62, 54, 28, -12)], DARKP, DARKE)

    elif morph == "diplococcus":                  # Enterococcus faecalis — ovoid, pairs/chains
        chains = [[(-70, -46), (-26, -38)], [(30, -58), (72, -48)],
                  [(-52, 38), (-10, 48), (32, 52)], [(66, 24), (100, 42)]]
        for ch in chains:
            for j in range(len(ch) - 1):
                d.line([(cx + ch[j][0] * s, cy + ch[j][1] * s),
                        (cx + ch[j + 1][0] * s, cy + ch[j + 1][1] * s)],
                       fill=EDGE, width=max(2, int(3 * s)))
            for (dx, dy) in ch:
                _coccus(d, cx + dx * s, cy + dy * s, 25 * s, SHELL, EDGE, "#FFFFFF")

    elif morph == "strep_chain":                  # Streptococcus — cocci in chains
        chains = [
            [(-96, -54), (-56, -46), (-16, -42), (24, -46), (64, -56)],
            [(-70, 26), (-32, 36), (8, 40), (48, 34), (88, 20)],
            [(-30, 96), (10, 104), (50, 98)],
        ]
        for ch in chains:
            for j in range(len(ch) - 1):
                d.line([(cx + ch[j][0] * s, cy + ch[j][1] * s),
                        (cx + ch[j + 1][0] * s, cy + ch[j + 1][1] * s)],
                       fill=EDGE, width=max(2, int(4 * s)))
            for (dx, dy) in ch:
                _coccus(d, cx + dx * s, cy + dy * s, 21 * s, SHELL, EDGE, "#FFFFFF")

    elif morph == "spirochete":                   # Treponema denticola
        _helix(d, cx, cy - 52 * s, 270 * s, 28 * s, 4.5, -7, SHELL, max(3, int(8 * s)))
        _helix(d, cx - 8 * s, cy + 34 * s, 250 * s, 24 * s, 5.2, 9, "#CBD8E2", max(3, int(7 * s)))
        _helix(d, cx + 24 * s, cy + 96 * s, 170 * s, 17 * s, 4.0, -16, "#8CA2B2", max(2, int(5 * s)))

    elif morph == "pleomorphic":                  # Tannerella forsythia — variable fusiform
        rods([(-54, -50, 96, 28, 14), (36, -24, 140, 22, -9), (-32, 32, 64, 30, 26),
              (50, 60, 106, 20, -20), (-84, 8, 52, 26, 48)], SHELL, EDGE, _spindle)

    elif morph == "short_rod_dark":               # Prevotella — black-pigmented short rods
        rods([(-56, -44, 82, 28, 12), (30, -32, 76, 26, -18), (-18, 24, 90, 29, 6),
              (58, 48, 70, 25, 28), (-78, 58, 62, 24, -8)], DARKP, DARKE)

    elif morph == "cocci_cluster":                # Parvimonas micra — tiny cocci in clumps
        for dx, dy in [(0, 0), (30, -16), (-28, -20), (14, 28), (-18, 26), (42, 14),
                       (-46, 6), (6, -40), (-6, 54), (56, -30), (-62, 38), (34, 50)]:
            _coccus(d, cx + dx * 1.35 * s, cy + dy * 1.35 * s, 17 * s, SHELL, EDGE, "#FFFFFF")

    elif morph == "filament":                     # Filifactor alocis — long slender rods
        rods([(-24, -58, 210, 13, 9), (14, -10, 228, 12, -6),
              (-8, 40, 190, 14, 14), (26, 86, 156, 11, -11)], SHELL, EDGE)

    elif morph == "tiny_coccobacillus":           # Dialister — very small, fastidious
        rods([(-46, -36, 42, 22, 16), (24, -46, 38, 21, -22), (-12, 20, 46, 23, 5),
              (50, 28, 40, 20, 30), (-66, 44, 36, 19, -14), (12, 68, 42, 21, 20)],
             "#B9C8D4", EDGE)

    elif morph == "branching":                    # Actinomyces — branching filaments
        _branching(d, cx - 4 * s, cy + 118 * s, SHELL, EDGE, rnd, 4, 64 * s, -90, 12 * s)

    elif morph == "yeast":                        # Candida albicans — blastospores + hyphae
        _coccus(d, cx - 54 * s, cy - 30 * s, 34 * s, SHELL, EDGE, "#FFFFFF")
        _coccus(d, cx + 10 * s, cy - 58 * s, 26 * s, SHELL, EDGE, "#FFFFFF")
        _rod(d, cx + 52 * s, cy + 24 * s, 150 * s, 26 * s, 28, SHELL, EDGE)
        _rod(d, cx - 30 * s, cy + 62 * s, 120 * s, 24 * s, -14, SHELL, EDGE)
        _coccus(d, cx + 86 * s, cy - 36 * s, 20 * s, SHELL, EDGE, "#FFFFFF")

    # ── mugshot frame + corner registration marks ──
    d.rectangle([0, 0, w - 1, h - 1], outline="#33475A", width=2)
    for (mx, my, dx, dy) in [(0, 0, 1, 1), (w - 1, 0, -1, 1), (0, h - 1, 1, -1), (w - 1, h - 1, -1, -1)]:
        d.line([(mx, my), (mx + 22 * dx, my)], fill=AMBER, width=3)
        d.line([(mx, my), (mx, my + 22 * dy)], fill=AMBER, width=3)
    return tile

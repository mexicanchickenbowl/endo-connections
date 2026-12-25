#!/usr/bin/env python3
"""
Slide composers for the B.E.I. Most Wanted carousel.
Layout only — all copy lives in content.py
"""
from engine import *
from micro import micrograph

TOTAL = 13


# ══════════════════════════════════════════════════════════════════
#  ORGANISM "WANTED" SLIDE
# ══════════════════════════════════════════════════════════════════
def organism_slide(o, idx):
    """v3 — full-bleed evidence band with the name overlaid, then stats, then charges."""
    img = Image.new("RGB", (W, H), FILE_BG)
    d = ImageDraw.Draw(img)
    header(d, idx, TOTAL)

    M, RIGHT = 58, W - 58
    BAND_T, BAND_H = 86, 300
    BAND_B = BAND_T + BAND_H

    # ── full-bleed micrograph band ────────────────────────────────
    band = micrograph(o["morph"], W, seed=o["rank"] * 7 + 3, height=BAND_H, ss=2)

    # scrim so the overlaid name always has something to sit on
    scrim = Image.new("L", (W, BAND_H), 0)
    sd = ImageDraw.Draw(scrim)
    for i in range(BAND_H):
        t = i / BAND_H
        sd.line([(0, i), (W, i)], fill=int(236 * max(0.0, (t - 0.30) / 0.70) ** 1.5))
    band = Image.composite(Image.new("RGB", (W, BAND_H), "#070C12"), band, scrim)
    img.paste(band, (0, BAND_T))

    d.line([(0, BAND_T), (W, BAND_T)], fill="#223445", width=2)
    d.line([(0, BAND_B), (W, BAND_B)], fill="#223445", width=2)
    d.rectangle([0, BAND_B - 3, 196, BAND_B + 1], fill=FAMILY_ACCENT.get(o["cartel"], AMBER))

    # rank tab, top-left over the image
    d.rectangle([0, BAND_T + 20, M + 112, BAND_T + 64], fill=RED)
    tracked(d, (M, BAND_T + 30), f"NO. {o['rank']:02d}", f_lbl, WHITE, 2.4)

    # cartel badge, top-right over the image
    acc = FAMILY_ACCENT.get(o["cartel"], AMBER)
    badge = o["cartel"].upper()
    bw = tracked_w(d, badge, f_mono, 2.2) + 34
    rrect(d, [RIGHT - bw, BAND_T + 21, RIGHT, BAND_T + 63], 4, "#0B141C", acc, 1)
    tracked(d, (RIGHT - bw + 17, BAND_T + 32), badge, f_mono, acc, 2.2)

    # species name + alias, overlaid at the foot of the band
    nf = f_nameXL if d.textlength(o["name"], font=f_nameXL) <= (W - 2 * M) else f_nameL

    d.text((M, BAND_B - 132), o["name"], font=nf, fill=WHITE)
    tracked(d, (M + 3, BAND_B - 32), o["alias"].upper(), f_alias, AMBER, 3.0)

    # ── stat row: rating | prevalence ─────────────────────────────
    sy = BAND_B + 30
    LEFT_R, cx0 = 420, 452
    d.line([(436, sy + 2), (436, sy + 160)], fill=RULE, width=1)

    section_label(d, M, sy, "VIRULENCE RATING", AMBER, LEFT_R)
    d.text((M - 4, sy + 26), str(o["score"]), font=f_statL, fill=RED)
    swn = d.textlength(str(o["score"]), font=f_statL)
    d.text((M - 4 + swn + 6, sy + 62), "/10", font=f_mono_lg, fill=GREY)
    threat_meter(d, M, sy + 116, o["score"], w=LEFT_R - M, h=20, show_scale=False)

    section_label(d, cx0, sy, "DETECTED IN", CYAN, RIGHT)
    d.text((cx0 - 4, sy + 26), o["prev_stat"], font=f_statL, fill=WHITE)
    multiline(d, o["prev_label"], (cx0, sy + 114), f_copy_sm, "#9FB2C0",
              RIGHT - cx0, lh=33, max_lines=2)

    # ── charges ───────────────────────────────────────────────────
    y = 614
    hairline(d, M, y, RIGHT, RULE)
    y += 22
    for label, body, color, maxl in (("WANTED FOR", o["charges"], RED, 2),
                                     ("KNOWN WEAPONS", o["weapons"], AMBER, 2),
                                     ("HOW TO STOP IT", o["apprehension"], GREEN, 2)):
        section_label(d, M, y, label, color, RIGHT)
        y = multiline(d, body, (M, y + 26), f_copy, "#DDE5EB", W - 2 * M,
                      lh=38, max_lines=maxl) + 12

    footer(d, idx - 1, TOTAL, o["prev_cite"])
    return vignette(add_grain(img, 3, seed=o["rank"]), 0.34)


# ══════════════════════════════════════════════════════════════════
#  TITLE SLIDE
# ══════════════════════════════════════════════════════════════════
def title_slide(t):
    img = Image.new("RGB", (W, H), FILE_BG)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 7], fill=RED)
    d.rectangle([0, H - 7, W, H], fill=RED)

    M, RIGHT = 58, W - 58
    tracked(d, (M, 44), "BUREAU OF ENDODONTIC INVESTIGATION", f_mono, GREY, 2.2)
    tracked(d, (0, 44), "FILE 01/13", f_mono, AMBER, 2.2, anchor_right=RIGHT)
    hairline(d, M, 82, RIGHT, RULE)

    # ── full-bleed lineup band with the title burned into it ──────
    BT, BH = 100, 322
    band = micrograph("fusiform", W, seed=91, height=BH, ss=2)
    scrim = Image.new("L", (W, BH), 0)
    sd = ImageDraw.Draw(scrim)
    for i in range(BH):
        tt = i / BH
        sd.line([(0, i), (W, i)], fill=int(242 * max(0.0, (tt - 0.18) / 0.82) ** 1.3))
    band = Image.composite(Image.new("RGB", (W, BH), "#070C12"), band, scrim)
    img.paste(band, (0, BT))
    d.line([(0, BT), (W, BT)], fill="#223445", width=2)
    d.line([(0, BT + BH), (W, BT + BH)], fill="#223445", width=2)

    sub = "DIVISION OF MICROBIAL CRIMES"
    sw = tracked_w(d, sub, f_mono, 4.0)
    tracked(d, ((W - sw) / 2, BT + 34), sub, f_mono, AMBER, 4.0)

    # "MOST WANTED" — largest size that still fits the margins
    txt, avail = "MOST WANTED", W - 2 * M
    for size in range(172, 90, -2):
        fnt = F("BigShoulders-Bold.ttf", size)
        tr = size * 0.062
        if tracked_w(d, txt, fnt, tr) <= avail:
            break
    tw = tracked_w(d, txt, fnt, tr)
    tracked(d, ((W - tw) / 2, BT + BH - 30 - 0.95 * size), txt, fnt, WHITE, tr)

    # ── headline ──────────────────────────────────────────────────
    y = 456
    d.text((W / 2, y), "THE 10 MOST VIRULENT BACTERIA", font=f_nameL, fill=WHITE, anchor="ma")
    d.text((W / 2, y + 84), "IN ENDODONTIC INFECTIONS", font=f_nameL, fill=RED, anchor="ma")

    dashed_h(d, M, RIGHT, 640, RULE)
    multiline(d, t["blurb"], (M, 664), f_copy_sm, "#C4D0DA", W - 2 * M, lh=38, max_lines=3)

    # classification + CTA
    yy = 818
    rrect(d, [M, yy, RIGHT, yy + 62], 6, PANEL)
    d.rectangle([M, yy, M + 6, yy + 62], fill=RED)
    multiline(d, t["classification"], (M + 22, yy + 18), f_body_sm, "#9FB2C0",
              RIGHT - M - 44, lh=26, max_lines=1)

    rrect(d, [M, H - 148, RIGHT, H - 86], 6, PANEL)
    d.rectangle([M, H - 148, M + 6, H - 86], fill=AMBER)
    tracked(d, (M + 22, H - 130), "SWIPE TO VIEW THE FILE  " + chr(0x2192), f_lbl, AMBER, 2.6)
    return vignette(add_grain(img, 4, seed=1), 0.4)


# ══════════════════════════════════════════════════════════════════
#  BRIEFING SLIDE (how the ranking works + the cartels)
# ══════════════════════════════════════════════════════════════════
def briefing_slide(b, idx):
    img = Image.new("RGB", (W, H), FILE_BG)
    d = ImageDraw.Draw(img)
    header(d, idx, TOTAL, right_stamp="CASE BRIEFING")

    M, RIGHT = 58, W - 58
    d.text((M, 100), b["title"], font=f_nameXL, fill=WHITE)
    tracked(d, (M + 3, 226), b["kicker"].upper(), f_alias, AMBER, 3.0)
    dashed_h(d, M, RIGHT, 282, RULE)

    y = 304
    section_label(d, M, y, "HOW THE RANKING WAS BUILT", AMBER, RIGHT)
    y += 34
    for crit, desc in b["criteria"]:
        d.rectangle([M, y + 8, M + 5, y + 32], fill=RED)
        d.text((M + 20, y), crit, font=f_copy_b, fill=WHITE)
        cw = d.textlength(crit, font=f_copy_b)
        multiline(d, desc, (M + 20 + cw + 14, y + 3), f_copy_sm, "#93A6B4",
                  RIGHT - (M + 20 + cw + 14), lh=30, max_lines=1)
        y += 54
    dashed_h(d, M, RIGHT, y + 6, RULE)

    y = 572
    section_label(d, M, y, "THE FAMILIES", CYAN, RIGHT)
    y += 34
    for fam, members in b["families"]:
        d.rectangle([M, y + 8, M + 5, y + 32], fill=AMBER)
        d.text((M + 20, y), fam, font=f_copy_b, fill=AMBER)
        multiline(d, members, (M + 20, y + 38), f_copy_sm, "#93A6B4",
                  RIGHT - M - 20, lh=30, max_lines=1)
        y += 74

    footer(d, idx - 1, TOTAL, b.get("foot", ""))
    return vignette(add_grain(img, 4, seed=2), 0.4)


# ══════════════════════════════════════════════════════════════════
#  CLOSING SLIDE
# ══════════════════════════════════════════════════════════════════
def closing_slide(c, idx):
    img = Image.new("RGB", (W, H), FILE_BG)
    d = ImageDraw.Draw(img)
    header(d, idx, TOTAL, right_stamp="CASE CLOSED")

    M, RIGHT = 58, W - 58
    d.text((M, 100), c["title"], font=f_nameXL, fill=WHITE)
    tracked(d, (M + 3, 226), c["kicker"].upper(), f_alias, AMBER, 3.0)
    dashed_h(d, M, RIGHT, 282, RULE)

    y = 304
    for i, (head_, body) in enumerate(c["points"]):
        d.rectangle([M, y + 2, M + 44, y + 44], fill=RED)
        d.text((M + 22, y + 23), str(i + 1), font=f_sub, fill=WHITE, anchor="mm")
        d.text((M + 62, y - 2), head_, font=f_copy_b, fill=WHITE)
        multiline(d, body, (M + 62, y + 38), f_copy_sm, "#93A6B4",
                  RIGHT - M - 62, lh=34, max_lines=2)
        y += 112

    dashed_h(d, M, RIGHT, y - 10, RULE)
    section_label(d, M, y + 12, "KNOWN ASSOCIATES / STILL AT LARGE", CYAN, RIGHT)
    multiline(d, c["associates"], (M, y + 42), f_copy_sm, "#93A6B4",
              W - 2 * M, lh=34, max_lines=2)

    yy = H - 160
    rrect(d, [M, yy, RIGHT, yy + 74], 6, PANEL)
    d.rectangle([M, yy, M + 6, yy + 74], fill=AMBER)
    tracked(d, (M + 22, yy + 14), c["cta"], f_lbl, AMBER, 2.6)
    multiline(d, c["credit"], (M + 22, yy + 44), f_tiny, GREY_DIM, RIGHT - M - 44,
              lh=24, max_lines=1)

    footer(d, idx - 1, TOTAL, c.get("foot", ""))
    return vignette(add_grain(img, 4, seed=13), 0.4)

#!/usr/bin/env python3
"""
Slide composers for the B.E.I. Most Wanted carousel.
Layout only — all copy lives in content.py
"""
from engine import *

TOTAL = 13


# ══════════════════════════════════════════════════════════════════
#  ORGANISM "WANTED" SLIDE
# ══════════════════════════════════════════════════════════════════
def organism_slide(o, idx):
    img = Image.new("RGB", (W, H), FILE_BG)
    d = ImageDraw.Draw(img)
    header(d, idx, TOTAL)

    M = 58                      # page margin
    RIGHT = W - M

    # ── rank tab + cartel badge ───────────────────────────────────
    y = 96
    tab_w = 150
    d.rectangle([M, y, M + tab_w, y + 40], fill=RED)
    tracked(d, (M + 16, y + 11), f"NO. {o['rank']:02d}", f_mono_lg, WHITE, 2)

    # genus "cartel" badge, right aligned
    badge = o["cartel"].upper()
    bw = tracked_w(d, badge, f_mono, 2.4) + 32
    rrect(d, [RIGHT - bw, y + 2, RIGHT, y + 38], 4, None, RULE, 1)
    tracked(d, (RIGHT - bw + 16, y + 11), badge, f_mono, GREY, 2.4)

    # ── species name (always one line — verified to fit) ──────────
    name_font = f_name if d.textlength(o["name"], font=f_name) <= (W - 2 * M) else f_name_sm
    d.text((M, 136), o["name"], font=name_font, fill=WHITE)

    # ── alias ─────────────────────────────────────────────────────
    tracked(d, (M, 252), f'A.K.A.  "{o["alias"].upper()}"', f_mono_lg, AMBER, 2.6)
    dashed_h(d, M, RIGHT, 294, RULE)

    # ── mugshot + stats row ───────────────────────────────────────
    top, MUG = 312, 262
    img.paste(mugshot(o["morph"], (0, 0, MUG, MUG), seed=o["rank"] * 7), (M, top))
    if o.get("stamp"):
        st = stamp(o["stamp"], RED, -13, pad=(16, 8), font=f_mono_sm, border=3)
        img.paste(st, (M + MUG - st.width - 8, top + MUG - st.height - 8), st)

    # evidence placard under the mugshot — three stacked lines
    tracked(d, (M, top + MUG + 8), f"EVIDENCE  B.E.I.-{o['case']}", f_cap, GREY_DIM, 1.2)
    tracked(d, (M, top + MUG + 26), o["gram"], f_cap, GREY_DIM, 1.2)
    tracked(d, (M, top + MUG + 44), "SIZE  " + o["size"], f_cap, GREY_DIM, 1.2)

    cx0 = M + MUG + 36                     # right column origin
    cy = top

    # VIRULENCE RATING
    section_label(d, cx0, cy, "VIRULENCE RATING", AMBER, RIGHT)
    score_txt = str(o["score"])
    d.text((cx0 - 4, cy + 22), score_txt, font=f_score, fill=RED)
    sw = d.textlength(score_txt, font=f_score)
    d.text((cx0 + sw + 4, cy + 72), "/10", font=f_sub, fill=GREY_DIM)
    multiline(d, o["score_note"], (cx0 + sw + 74, cy + 32), f_body_sm, GREY,
              RIGHT - (cx0 + sw + 74), lh=28, max_lines=3)

    threat_meter(d, cx0, cy + 122, o["score"], w=RIGHT - cx0, h=20, show_scale=False)
    dashed_h(d, cx0, RIGHT, cy + 164, RULE)

    # LAST DETECTED
    section_label(d, cx0, cy + 182, "LAST DETECTED", CYAN, RIGHT)
    d.text((cx0 - 3, cy + 204), o["prev_stat"], font=f_stat, fill=WHITE)
    pw = d.textlength(o["prev_stat"], font=f_stat)
    multiline(d, o["prev_label"], (cx0 + pw + 16, cy + 214), f_body_sm, GREY,
              RIGHT - (cx0 + pw + 16), lh=26, max_lines=2)
    tracked_fit(d, (cx0, cy + 288), o["prev_cite"], GREY_DIM, RIGHT - cx0, base=16, floor=12)

    # ── lower dossier sections ────────────────────────────────────
    y = top + MUG + 68
    hairline(d, M, y, RIGHT, RULE)
    y += 20

    sections = [
        ("WANTED FOR", o["charges"], RED),
        ("KNOWN WEAPONS", o["weapons"], AMBER),
    ]
    for label, body, color in sections:
        section_label(d, M, y, label, color, RIGHT)
        y += 30
        y = multiline(d, body, (M, y), f_body, "#D7DEE4", W - 2 * M, lh=33, max_lines=2)
        y += 16

    # APPREHENSION — green strip
    strip_h = 92
    y = H - 86 - strip_h - 14
    rrect(d, [M, y, RIGHT, y + strip_h], 6, PANEL)
    d.rectangle([M, y, M + 5, y + strip_h], fill=GREEN)
    section_label(d, M + 22, y + 16, "APPREHENSION", GREEN)
    multiline(d, o["apprehension"], (M + 22, y + 44), f_body_sm, "#CBD6DE",
              RIGHT - M - 44, lh=28, max_lines=2)

    footer(d, idx - 1, TOTAL, o.get("foot", ""))
    return vignette(add_grain(img, 4, seed=o["rank"]), 0.4)


# ══════════════════════════════════════════════════════════════════
#  TITLE SLIDE
# ══════════════════════════════════════════════════════════════════
def title_slide(t):
    img = Image.new("RGB", (W, H), FILE_BG)
    d = ImageDraw.Draw(img)

    d.rectangle([0, 0, W, 7], fill=RED)
    d.rectangle([0, H - 7, W, H], fill=RED)

    M = 70
    RIGHT = W - M

    # top bureau line
    tracked(d, (M, 46), "BUREAU OF ENDODONTIC INVESTIGATION", f_mono, GREY, 2.2)
    tracked(d, (0, 46), "FILE 01/13", f_mono, AMBER, 2.2, anchor_right=RIGHT)
    hairline(d, M, 84, RIGHT, RULE)

    # big red banner
    y = 112
    d.rectangle([M, y, RIGHT, y + 98], fill=RED)
    txt = "MOST WANTED"
    tw = tracked_w(d, txt, f_display, 10)
    tracked(d, ((W - tw) / 2, y + 7), txt, f_display, WHITE, 10)

    # headline — two lines with real leading
    y += 128
    d.text((W / 2, y), "THE 10 MOST VIRULENT BACTERIA", font=f_name_sm, fill=WHITE, anchor="ma")
    y += 74
    d.text((W / 2, y), "IN ENDODONTIC INFECTIONS", font=f_name_sm, fill=AMBER, anchor="ma")

    y += 92
    dashed_h(d, M, RIGHT, y, RULE)

    # mugshot strip — a lineup of 5 silhouettes
    y += 24
    strip = ["fusiform", "coccobacillus_dark", "spirochete", "diplococcus", "cocci_cluster"]
    tile = 178
    gap = (W - 2 * M - len(strip) * tile) / (len(strip) - 1)
    for i, m in enumerate(strip):
        img.paste(mugshot(m, (0, 0, tile, tile), seed=i + 11), (int(M + i * (tile + gap)), y))

    y += tile + 12
    tracked(d, (M, y), "SUSPECT LINEUP / PARTIAL", f_mono_xs, GREY_DIM, 1.8)
    tracked(d, (0, y), "RANKED 1" + chr(0x2013) + "10 BY VIRULENCE", f_mono_xs, GREY_DIM, 1.8,
            anchor_right=RIGHT)

    # blurb
    y += 62
    hairline(d, M, y, RIGHT, RULE)
    y += 20
    multiline(d, t["blurb"], (M, y), f_body_sm, "#C9D3DB", W - 2 * M, lh=31, max_lines=3)

    # classification strip
    yy = H - 190
    rrect(d, [M, yy, RIGHT, yy + 56], 6, PANEL)
    d.rectangle([M, yy, M + 5, yy + 56], fill=RED)
    multiline(d, t["classification"], (M + 20, yy + 15), f_tiny, GREY,
              RIGHT - M - 40, lh=24, max_lines=1)

    # CTA
    rrect(d, [M, H - 118, RIGHT, H - 62], 6, PANEL)
    d.rectangle([M, H - 118, M + 5, H - 62], fill=AMBER)
    tracked(d, (M + 22, H - 100), "SWIPE TO VIEW THE FILE  " + chr(0x2192),
            f_mono_lg, AMBER, 2.4)
    return vignette(add_grain(img, 4, seed=1), 0.4)


# ══════════════════════════════════════════════════════════════════
#  BRIEFING SLIDE (how the ranking works + the cartels)
# ══════════════════════════════════════════════════════════════════
def briefing_slide(b, idx):
    img = Image.new("RGB", (W, H), FILE_BG)
    d = ImageDraw.Draw(img)
    header(d, idx, TOTAL, right_stamp="CASE BRIEFING")

    M, RIGHT = 58, W - 58
    d.text((M, 100), b["title"], font=f_name, fill=WHITE)
    tracked(d, (M, 214), b["kicker"], f_mono_lg, AMBER, 2.4)
    dashed_h(d, M, RIGHT, 254, RULE)

    # scoring criteria
    y = 276
    section_label(d, M, y, "HOW THE RANKING WAS BUILT", AMBER, RIGHT)
    y += 32
    for crit, desc in b["criteria"]:
        d.rectangle([M, y + 6, M + 4, y + 26], fill=RED)
        d.text((M + 18, y), crit, font=f_body_b, fill=WHITE)
        cw = d.textlength(crit, font=f_body_b)
        multiline(d, desc, (M + 18 + cw + 12, y + 2), f_body_sm, GREY,
                  RIGHT - (M + 18 + cw + 12), lh=27, max_lines=1)
        y += 40
    dashed_h(d, M, RIGHT, y + 8, RULE)

    # the families — the empty 6th cell carries the bureau's note
    y = 496
    section_label(d, M, y, "THE FAMILIES", CYAN, RIGHT)
    y += 34
    colw = (RIGHT - M - 22) / 2
    CARD_H, PITCH = 120, 132
    cells = [(f, dsc, AMBER, False) for f, dsc in b["families"]]
    cells.append(("NOTE FROM THE BUREAU", b["note"], RED, True))

    for i, (head, desc, color, is_note) in enumerate(cells):
        col, row = i % 2, i // 2
        x = M + col * (colw + 22)
        yy = y + row * PITCH
        rrect(d, [x, yy, x + colw, yy + CARD_H], 6, PANEL)
        d.rectangle([x, yy, x + 4, yy + CARD_H], fill=color)
        if is_note:
            section_label(d, x + 16, yy + 14, head, color)
        else:
            multiline(d, head, (x + 16, yy + 12), f_body_sm_b, color, colw - 32,
                      lh=26, max_lines=1)
        multiline(d, desc, (x + 16, yy + 44), f_tiny, GREY, colw - 32, lh=24, max_lines=3)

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
    d.text((M, 100), c["title"], font=f_name, fill=WHITE)
    tracked(d, (M, 214), c["kicker"], f_mono_lg, AMBER, 2.4)
    dashed_h(d, M, RIGHT, 254, RULE)
    y = 278

    for i, (head, body) in enumerate(c["points"]):
        d.rectangle([M, y, M + 46, y + 46], fill=RED)
        d.text((M + 23, y + 23), str(i + 1), font=f_sub, fill=WHITE, anchor="mm")
        d.text((M + 64, y - 2), head, font=f_body_b, fill=WHITE)
        yy = multiline(d, body, (M + 64, y + 30), f_body_sm, GREY,
                       RIGHT - M - 64, lh=27, max_lines=2)
        y = max(y + 72, yy + 14)

    # known associates
    y += 2
    dashed_h(d, M, RIGHT, y, RULE)
    y += 20
    section_label(d, M, y, "KNOWN ASSOCIATES / STILL AT LARGE", CYAN, RIGHT)
    y += 30
    multiline(d, c["associates"], (M, y), f_body_sm, "#B9C6D0", W - 2 * M, lh=28, max_lines=3)

    # CTA
    strip_h = 108
    yy = H - 86 - strip_h - 10
    rrect(d, [M, yy, RIGHT, yy + strip_h], 6, PANEL)
    d.rectangle([M, yy, M + 5, yy + strip_h], fill=AMBER)
    tracked(d, (M + 22, yy + 16), c["cta"], f_mono_lg, AMBER, 2.4)
    multiline(d, c["credit"], (M + 22, yy + 50), f_tiny, GREY_DIM, RIGHT - M - 44,
              lh=25, max_lines=2)

    footer(d, idx - 1, TOTAL, c.get("foot", ""))
    return vignette(add_grain(img, 4, seed=13), 0.4)

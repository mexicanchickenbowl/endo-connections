"""Align script words to whisper word timings.
Usage: align.py <video id> <take>   -> writes content/timing/<id>.json and prints scene gaps."""
import sys, json, re, difflib
vid, take = sys.argv[1], sys.argv[2]
content = json.load(open("content/videos.json"))
video = next(v for v in content["videos"] if v["id"] == vid)
wh = json.load(open(f"audio/align/{vid}_take{take}.json"))
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
# whisper char stream
wc, wt = [], []
for w in wh["words"]:
    n = norm(w["w"])
    for i, ch in enumerate(n):
        wc.append(ch); wt.append((w["s"] + (w["e"]-w["s"])*i/len(n), w["s"] + (w["e"]-w["s"])*(i+1)/len(n), w["s"], w["e"]))
# script words
words = []
for si, sc in enumerate(video["scenes"]):
    for tok in sc["text"].split():
        if norm(tok) == "" : 
            if words: words[-1]["text"] += " " + tok   # attach lone punctuation (em dash) to previous word
            continue
        words.append({"text": tok, "scene": si})
sc_chars, owner = [], []
for wi, w in enumerate(words):
    for ch in norm(w["text"]):
        sc_chars.append(ch); owner.append(wi)
sm = difflib.SequenceMatcher(None, sc_chars, wc, autojunk=False)
first, last = {}, {}
for a, b, n in sm.get_matching_blocks():
    for k in range(n):
        wi = owner[a+k]
        if wi not in first: first[wi] = wt[b+k]
        last[wi] = wt[b+k]
for wi, w in enumerate(words):
    if wi in first:
        # snap to whole whisper word bounds when the match covers the word's first/last char
        w["s"] = round(first[wi][2] if abs(first[wi][0]-first[wi][2]) < 1e-6 else first[wi][0], 3)
        w["e"] = round(last[wi][3] if abs(last[wi][1]-last[wi][3]) < 1e-6 else last[wi][1], 3)
# interpolate unmatched
for wi, w in enumerate(words):
    if "s" not in w:
        p = next((words[j] for j in range(wi-1, -1, -1) if "e" in words[j]), None)
        n = next((words[j] for j in range(wi+1, len(words)) if "s" in words[j]), None)
        ps = p["e"] if p else 0.0; ns = n["s"] if n else wh["duration"]
        w["s"], w["e"], w["interp"] = round(ps + 0.02, 3), round(max(ps + 0.06, ns - 0.02), 3), True
# monotonic clean-up
for i in range(1, len(words)):
    if words[i]["s"] < words[i-1]["s"]: words[i]["s"] = words[i-1]["s"]
    if words[i-1]["e"] > words[i]["s"]: words[i-1]["e"] = words[i]["s"]
scenes = []
for si, sc in enumerate(video["scenes"]):
    ws = [w for w in words if w["scene"] == si]
    scenes.append({"id": sc["id"], "first": ws[0]["s"], "last": ws[-1]["e"]})
gaps = [round(scenes[i+1]["first"] - scenes[i]["last"], 2) for i in range(len(scenes)-1)]
out = {"id": vid, "take": int(take), "voDuration": wh["duration"], "words": words, "scenes": scenes}
import os; os.makedirs("content/timing", exist_ok=True)
json.dump(out, open(f"content/timing/{vid}_take{take}.json", "w"), indent=0)
interp = [w["text"] for w in words if w.get("interp")]
rate = len(words) / (words[-1]["e"] - words[0]["s"]) * 60
print(f"{vid} take{take}: dur {wh['duration']:.2f}s  words {len(words)}  wpm {rate:.0f}  first {words[0]['s']:.2f}  tail {wh['duration']-words[-1]['e']:.2f}  gaps {gaps}  min {min(gaps)}  interp {interp}")

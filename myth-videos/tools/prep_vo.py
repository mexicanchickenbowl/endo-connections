"""Build the final voiceover track + timing for one video.
 - picks a take, adds lead-in / tail silence
 - widens too-short pauses between scenes (cuts at the quietest point of the pause)
 - re-times every word accordingly
Usage: prep_vo.py <video id> <take> [tempo]   (tempo > 1 speeds the read up slightly, pitch preserved)
Writes audio/vo/<id>.wav and content/timing/<id>.json"""
import sys, json, subprocess, os
import numpy as np
vid, take = sys.argv[1], sys.argv[2]
TEMPO = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
LEAD, TAIL, MIN_GAP, SR = 0.50, 4.40, 0.62, 48000
t = json.load(open(f"content/timing/{vid}_take{take}.json"))
pcm = subprocess.run(["ffmpeg","-v","error","-i",f"audio/vo_takes/{vid}_take{take}.mp3","-af",f"atempo={TEMPO}","-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
a = np.frombuffer(pcm, dtype=np.float32).copy()
win = int(0.02*SR)
def quietest(lo, hi):
    lo, hi = max(0, int(lo*SR)), min(len(a)-win, int(hi*SR))
    best, bi = 1e9, lo
    for i in range(lo, max(lo+1, hi), win//4):
        r = float(np.sqrt(np.mean(a[i:i+win*3]**2)))
        if r < best: best, bi = r, i
    return (bi + win*1.5)/SR, 20*np.log10(best+1e-9)
words, scenes = t["words"], t["scenes"]
for w in words: w["s"], w["e"] = w["s"]/TEMPO, w["e"]/TEMPO
# the recogniser glues the pause before a sentence onto its first word: move each scene's first word to where the voice really starts
hop = int(0.01*SR); env = np.array([np.sqrt(np.mean(a[i:i+win]**2)) for i in range(0, len(a)-win, hop)])
thr = 0.06*np.percentile(env, 95)
for si in range(len(scenes)):
    ws = [w for w in words if w["scene"] == si]; f, l = ws[0], ws[-1]
    i0, i1 = int(max(0, f["s"]-0.05)*SR/hop), int(f["e"]*SR/hop)
    # if that window opens on the tail of the previous sentence, skip ahead to the first real pause (180 ms or more) before looking for the voice
    run, skip = 0, i0
    for k in range(i0, i1):
        run = run + 1 if env[k] < thr else 0
        if run >= 18: skip = k; break
    on = next((i for i in range(skip, i1) if env[i:i+5].min() > thr), None)
    if on is not None and on*hop/SR - f["s"] > 0.06: f["s"] = round(min(on*hop/SR, f["e"]-0.08), 3)
    j0, j1 = int(l["s"]*SR/hop), min(len(env)-1, int((l["e"]+0.05)*SR/hop))
    off = next((i for i in range(j1, j0, -1) if env[i-4:i+1].min() > thr), None)
    if off is not None and l["e"] - (off*hop+win)/SR > 0.06: l["e"] = round(max((off*hop+win)/SR, l["s"]+0.08), 3)
    scenes[si]["first"], scenes[si]["last"] = f["s"], l["e"]
# a scene may ask for a longer pause after it ("hold" in videos.json) so a key line can land before the page turns
holds = [sc.get("hold", 0) for sc in next(v for v in json.load(open("content/videos.json"))["videos"] if v["id"] == vid)["scenes"]]
cuts = []   # (time in source, silence to insert)
for i in range(len(scenes)-1):
    end, start = scenes[i]["last"], scenes[i+1]["first"]
    gap = start - end
    cp, db = quietest(end - 0.10, start + 0.12)
    add = max(0.0, MIN_GAP + holds[i] - max(gap, 0.0))
    cuts.append((cp, add, db))
out, pos, shift_pts = [np.zeros(int(LEAD*SR), np.float32)], 0, []
acc = LEAD
for cp, add, db in cuts:
    ci = int(cp*SR)
    seg = a[pos:ci].copy()
    if add > 0:
        f = int(0.008*SR); seg[-f:] *= np.linspace(1,0,f)      # micro-fades around the splice
        out += [seg, np.zeros(int(add*SR), np.float32)]
        acc += add
    else:
        out.append(seg)
    shift_pts.append((cp, acc)); pos = ci
    if add > 0:
        f = int(0.008*SR); a[pos:pos+f] *= np.linspace(0,1,f)
out += [a[pos:], np.zeros(int(TAIL*SR), np.float32)]
final = np.concatenate(out)
def shift(x):
    s = LEAD
    for cp, acc_ in shift_pts:
        if x >= cp: s = acc_
    return x + s
for w in words:
    mid = (w["s"]+w["e"])/2
    d = shift(mid) - mid
    w["s"], w["e"] = round(w["s"]+d, 3), round(w["e"]+d, 3)
vo_end = words[-1]["e"]
for i, sc in enumerate(scenes):
    ws = [w for w in words if w["scene"] == i]
    sc["first"], sc["last"] = ws[0]["s"], ws[-1]["e"]
os.makedirs("audio/vo", exist_ok=True)
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-c:a","pcm_s24le",f"audio/vo/{vid}.wav"],input=final.tobytes(),check=True)
dur = round(len(final)/SR, 3)
json.dump({"id": vid, "take": int(take), "duration": dur, "voEnd": vo_end, "words": words, "scenes": scenes},
          open(f"content/timing/{vid}.json","w"), indent=0)
gaps = [round(scenes[i+1]["first"]-scenes[i]["last"],2) for i in range(len(scenes)-1)]
print(f"{vid}: take {take}  duration {dur}s  voEnd {vo_end}  gaps {gaps}  cut levels dB {[round(c[2]) for c in cuts]}  added {[round(c[1],2) for c in cuts]}")
print("   scenes:", [(s['id'], s['first'], s['last']) for s in scenes])

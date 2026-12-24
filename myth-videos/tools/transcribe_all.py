import sys, json, subprocess, glob, os
import numpy as np
from faster_whisper import WhisperModel
model = WhisperModel("small.en", device="cpu", compute_type="int8")
for src in sorted(glob.glob("audio/vo_takes/*.mp3")):
    dst = "audio/align/" + os.path.basename(src).replace(".mp3", ".json")
    pcm = subprocess.run(["ffmpeg","-v","error","-i",src,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True,check=True).stdout
    audio = np.frombuffer(pcm, dtype=np.float32)
    segments, info = model.transcribe(audio, word_timestamps=True, vad_filter=False, beam_size=5)
    words = [{"w": w.word.strip(), "s": round(w.start,3), "e": round(w.end,3), "p": round(w.probability,3)} for s in segments for w in s.words]
    json.dump({"duration": info.duration, "words": words}, open(dst,"w"))
    print("==", os.path.basename(src), len(words), round(info.duration,2))
    print(" ".join(w["w"] for w in words))

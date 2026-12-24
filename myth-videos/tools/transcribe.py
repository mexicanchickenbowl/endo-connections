"""Word-level timestamps for a voiceover file (local faster-whisper). Usage: transcribe.py in.mp3 out.json"""
import sys, json, subprocess
import numpy as np
from faster_whisper import WhisperModel
model = WhisperModel("small.en", device="cpu", compute_type="int8")
src, dst = sys.argv[1], sys.argv[2]
pcm = subprocess.run(["ffmpeg","-v","error","-i",src,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True,check=True).stdout
audio = np.frombuffer(pcm, dtype=np.float32)
segments, info = model.transcribe(audio, word_timestamps=True, vad_filter=False, beam_size=5,
                                  condition_on_previous_text=True)
words = []
for s in segments:
    for w in s.words:
        words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "p": round(w.probability, 3)})
json.dump({"duration": info.duration, "words": words}, open(dst, "w"), indent=0)
print(dst, len(words), "words", round(info.duration, 2), "s")
print(" ".join(w["w"] for w in words))

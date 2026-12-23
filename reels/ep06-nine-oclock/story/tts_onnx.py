# Narration with Kokoro (ONNX runtime, CPU, no PyTorch): one take per script line, short breaths between lines.
# Model files: github.com/thewh1teagle/kokoro-onnx releases (model-files-v1.0). Usage: python story/tts_onnx.py af_heart 1.22 out.wav
import sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
voice, speed, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
k = Kokoro("/root/models/kokoro-v1.0.onnx", "/root/models/voices-v1.0.bin")
lines = [l.strip() for l in open("story/script.txt") if l.strip()]
chunks = [np.zeros(int(24000 * 0.05))]
for i, l in enumerate(lines):
    a, sr = k.create(l.replace('"', ''), voice=voice, speed=speed, lang="en-us")
    chunks.append(a)
    # longer breath around the knocks and the reveal
    gap = {1: 0.4, 7: 0.3, 9: 0.55, 10: 0.45, 11: 0.35, 13: 0.4, 15: 0.4, 16: 0.35, 17: 0.4, 18: 0.7, 19: 0.6, 20: 0.35, 21: 0.6, 22: 0.7, 23: 0.45}.get(i, 0.2)
    chunks.append(np.zeros(int(sr * gap)))
y = np.concatenate(chunks); y = y / max(1e-6, np.abs(y).max()) * 0.89
sf.write(out, y, 24000); print(out, round(len(y) / 24000, 2), "s")

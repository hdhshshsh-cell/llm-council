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
    # longer breath around the scares and the reveal
    gap = {0: 0.3, 5: 0.35, 6: 0.45, 7: 0.5, 8: 0.25, 9: 0.25, 10: 0.5, 11: 0.4, 12: 0.55, 13: 0.55, 14: 0.4, 15: 0.35, 16: 0.5, 17: 0.55, 18: 0.4, 19: 0.6, 20: 0.4, 21: 0.6, 22: 0.45, 23: 0.5, 24: 0.6, 25: 0.6}.get(i, 0.2)
    chunks.append(np.zeros(int(sr * gap)))
y = np.concatenate(chunks); y = y / max(1e-6, np.abs(y).max()) * 0.89
sf.write(out, y, 24000); print(out, round(len(y) / 24000, 2), "s")

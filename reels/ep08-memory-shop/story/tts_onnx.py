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
    gap = {0: 0.3, 4: 0.35, 5: 0.35, 6: 0.55, 8: 0.45, 9: 0.45, 10: 0.5, 11: 0.5, 12: 0.45, 13: 0.7, 14: 0.45, 15: 0.75, 16: 0.4, 17: 0.55, 18: 0.55, 19: 0.6, 20: 0.75, 21: 0.3}.get(i, 0.2)
    chunks.append(np.zeros(int(sr * gap)))
y = np.concatenate(chunks); y = y / max(1e-6, np.abs(y).max()) * 0.89
sf.write(out, y, 24000); print(out, round(len(y) / 24000, 2), "s")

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
    # longer breath around the scanner beats and the Beep
    gap = 0.42 if i in (14, 15) else 0.28 if i in (12, 13, 17) else 0.14
    chunks.append(np.zeros(int(sr * gap)))
y = np.concatenate(chunks); y = y / max(1e-6, np.abs(y).max()) * 0.89
sf.write(out, y, 24000); print(out, round(len(y) / 24000, 2), "s")

# Provisional word times (for preview stills only) until the real voice exists: ~3.4 words/s.
import json, re
lines = [l.strip() for l in open('story/script.txt') if l.strip()]
t = 0.05; out = []
for li, l in enumerate(lines):
    for w in l.split():
        core = re.sub(r"[^A-Za-z']", "", w)
        d = 0.11 + 0.042 * len(core)
        out.append({"w": w, "line": li, "s": round(t, 3), "e": round(t + d, 3)})
        t += d
        if w[-1] in ".?!\"": t += 0.22
        elif w[-1] == ",": t += 0.1
    t += 0.12
json.dump(out, open('story/voice/words.json', 'w'), indent=0)
print(len(out), "words, ends", round(t, 2), "s")

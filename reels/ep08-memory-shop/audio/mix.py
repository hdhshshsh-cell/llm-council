# Sound for "Forty-Two": event table of synthesized SFX on visible events + an original music-box score synthesized below,
# After this: ffmpeg -i audio/mix_raw.wav -af "loudnorm=I=-14:TP=-1.5:LRA=7,aresample=192000,alimiter=limit=0.76:attack=2:release=60:level=disabled" -ar 48000 audio/mix.wav
# ducked under the voice. Output 48 kHz stereo, exact video length. Run from the project folder.
import json, numpy as np, soundfile as sf
from scipy.signal import butter, lfilter
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR, FPS = 48000, 30
words = json.load(open('story/voice/words.json'))
TOTAL = int(np.ceil(words[-1]['e'] * FPS) + 8); N = int(TOTAL / FPS * SR)
L = {}
for w in words: L.setdefault(w['line'], []).append(w)
W = lambda l, i: round(L[l][i]['s'] * FPS)
fr = lambda f: int(f / FPS * SR)
def ld(p):
    y, sr = sf.read(p, always_2d=True); assert sr == SR, (p, sr); return y
voice = ld('story/voice/voice_t.wav')[:, 0]
v = np.zeros(N); v[:min(N, len(voice))] = voice[:N]
m = np.zeros((N, 2))
r = np.random.default_rng(3)
t = lambda d: np.arange(int(d * SR)) / SR
def env(n, a=0.004, d=0.12): x = np.arange(n) / SR; return np.minimum(1, x / a) * np.exp(-x / d)
def tone(fq, d, a=0.002, dec=0.15): x = t(d); return np.sin(2*np.pi*np.cumsum(np.broadcast_to(fq, x.shape))/SR) * env(len(x), a, dec)
def pop(base=380):  # lid pop: quick downward chirp
    x = t(0.16); return tone(900 * np.exp(-x * 9) + base, 0.16, 0.002, 0.05)
def ding(p=1320): x = t(0.7); return (np.sin(2*np.pi*p*x) + 0.4*np.sin(2*np.pi*p*2.01*x)) * env(len(x), 0.002, 0.2) * 0.6
def chord(): return ding(1046) + ding(1318) * 0.8 + ding(1568) * 0.7
def buzz(): x = t(0.45); s = np.sign(np.sin(2*np.pi*110*x)) * 0.4 + np.sign(np.sin(2*np.pi*116*x)) * 0.4; return s * env(len(x), 0.005, 0.25) * 0.5
def wah(): x = t(0.7); return tone(420 * np.exp(-x * 1.6), 0.7, 0.01, 0.35) * 0.7
def yawn(): x = t(0.9); return tone(320 - 120 * x, 0.9, 0.08, 0.5) * (0.6 + 0.4 * np.sin(2*np.pi*5*x)) * 0.6
def boing(): x = t(0.5); return tone(220 + 160 * np.sin(2*np.pi*9*x) * np.exp(-x*5), 0.5, 0.003, 0.2) * 0.6
def thump(p=70): x = t(0.45); return tone(p * (1 + 2 * np.exp(-x * 30)), 0.45, 0.002, 0.14) * 1.2
def bell(p=523):  # clock chime: inharmonic partials, long decay
    x = t(2.2); return sum(np.sin(2*np.pi*p*k*x) * a for k, a in [(1, 1), (2.0, 0.5), (2.76, 0.35), (5.4, 0.15)]) * env(len(x), 0.003, 0.7) * 0.35
def crackle(d=0.8):
    x = t(d); nz = r.standard_normal(len(x)) * (r.random(len(x)) > 0.985); b, a = butter(2, 2500 / (SR/2), 'high')
    return (lfilter(b, a, nz) * 3 + tone(90 * np.exp(-x*4) + 40, d, 0.002, 0.15) * 0.8) * env(len(x), 0.002, 0.3)
def sparkle(): return sum(np.roll(ding(1800 + 300 * k), int(k * 0.05 * SR)) * 0.35 for k in range(5))
sfx = np.zeros((N, 2)); cues = []
def cue(name, f, sig, g=1.0, pan=0.0):
    s = fr(f); sig = np.stack([sig * (1 - max(0, pan)), sig * (1 + min(0, pan))], 1)
    e = min(N, s + len(sig)); sfx[s:e] += sig[:e - s] * g; cues.append(f"{f:5d}  {f/FPS:6.2f}s  {name}")
def shrink(d=0.4): x = t(d); return tone(260 + 900 * np.exp(-x * 7), d, 0.004, 0.16) * 0.9
def knock(): x = t(0.2); return (tone(210 * np.exp(-x * 6) + 90, 0.2, 0.001, 0.035) + r.standard_normal(len(x)) * env(len(x), 0.001, 0.01) * 0.3) * 1.3
def noise(d, lo, hi, a, dec): b, c = butter(2, [lo / (SR/2), hi / (SR/2)], 'band'); x = t(d); return lfilter(b, c, r.standard_normal(len(x))) * env(len(x), a, dec) * 2
def crunch(): return noise(0.5, 300, 4000, 0.002, 0.12) + np.pad(thump(70), (0, int(0.5 * SR) - len(thump(70))))
def whoosh(d=0.8): return noise(d, 200, 1500, d * 0.6, 0.5)
def beep(f0=1900, d=0.16): return tone(f0, d, 0.003, 0.2) * 0.8 + tone(f0 * 2, d, 0.003, 0.1) * 0.2
def zap(): x = t(0.35); return tone(700 + 250 * np.sin(x * 40), 0.35, 0.02, 0.2) * 0.35
def slurp(): x = t(0.45); return noise(0.45, 600, 2600, 0.15, 0.3) * 0.6 + tone(250 + 700 * (x / 0.45) ** 2, 0.45, 0.1, 0.4) * 0.3
def register(): return np.concatenate([noise(0.09, 1500, 6000, 0.001, 0.03), ding(1760)])
def wood(f0=150, g=1.0): x = t(0.35); return (tone(f0 * (1 + 0.8 * np.exp(-x * 60)), 0.35, 0.001, 0.07) + tone(f0 * 2.7, 0.35, 0.001, 0.03) * 0.5 + r.standard_normal(len(x)) * env(len(x), 0.001, 0.008) * 0.35) * g
def clang(): x = t(1.8); return sum(np.sin(2*np.pi*p*x) * a for p, a in [(180, 1), (423, .7), (761, .5), (1210, .35), (1893, .2)]) * env(len(x), 0.001, 0.45) * 0.45 + np.pad(thump(50), (0, len(x) - len(thump(50))))
def creak(d=0.8): x = t(d); return np.sign(np.sin(2*np.pi*np.cumsum(38 + 30 * np.sin(x * 5))/SR)) * noise(d, 500, 1800, 0.1, 0.5) * 0.7
def slide(): return noise(0.6, 1500, 5000, 0.15, 0.25) * 0.5
def click(): return noise(0.05, 2000, 7000, 0.001, 0.012) * 1.5
def tick(p=2100): x = t(0.06); return (np.sin(2*np.pi*p*x) * env(len(x), 0.0005, 0.008) + r.standard_normal(len(x)) * env(len(x), 0.0005, 0.003) * 0.4) * 1.1
def glassy(): return sum(np.pad(ding(p), (int(d * SR), int(0.5 * SR) - int(d * SR))) * g for p, d, g in [(2350, 0, .8), (3120, .03, .7), (2790, .08, .6), (3900, .13, .5), (3350, .2, .4), (4400, .28, .3)]) + np.pad(noise(0.4, 3000, 9000, 0.001, 0.09), (0, int(1.2 * SR) - int(0.4 * SR))) * 1.6
def heart(): return np.concatenate([thump(48), np.zeros(0)]) + np.pad(thump(42)[:int(0.25 * SR)] * 0.7, (int(0.2 * SR), 0))
def steps(n, gap=5): return [i * gap for i in range(n)]
def riser(d): x = t(d); return noise(d, 200, 2500, d * 0.95, 5) * (x / d) ** 2 * 0.8
def jar(): return ding(1180) * 0.5 + np.pad(click(), (0, int(0.7 * SR) - int(0.05 * SR))) * 0.6
def slip(): x = t(0.4); return tone(500 + 900 * x / 0.4, 0.4, 0.01, 0.3) * 0.5
SLIP1, SLIP2, OPEN, TAG, LID, PLACE, OVEN = W(4, 2) + 1, W(4, 9) + 1, W(11, 3), W(15, 3), W(19, 8), W(20, 0) + 2, W(2, 8)
cue('shop bell', 2, ding(1568), 0.2); cue('jar on counter', W(0, 6), jar(), 0.4); cue('sold', W(0, 7) + 4, register(), 0.3); cue('lift off', W(0, 9), noise(1.1, 150, 1800, 0.1, 0.8), 0.35)
cue('little bell', W(1, 3), ding(1760), 0.3); cue('sad horn', W(2, 5) + 8, wah(), 0.3); cue('OVEN', OVEN + 10, thump(42), 1.1); cue('oven ding', OVEN + 14, ding(1318), 0.4)
cue('wedding chime', W(3, 4), chord(), 0.3); cue('yum', W(3, 8) + 12, pop(500), 0.5); cue('mad', W(3, 13) + 8, buzz(), 0.25)
cue('slip', SLIP1, slip(), 0.4); cue('thud', SLIP1 + 11, thump(55), 1.1); cue('jar', W(4, 5), jar(), 0.35); cue('slip again', SLIP2, slip(), 0.4); cue('thud again', SLIP2 + 11, thump(50), 1.2)
cue('huh', W(6, 10) + 18, wah(), 0.3); cue('low', W(6, 8) - 4, thump(38), 0.9)
for n, a in enumerate([W(8, 0), W(9, 0), W(11, 0)]): cue(f'plan {n + 1}', a - 3, register(), 0.3)
cue('jar found', W(9, 8) + 10, jar(), 0.4); cue('my face', W(9, 11) + 6, thump(40), 0.9); cue('41', W(10, 3) + 14, sparkle(), 0.4); cue('41 low', W(10, 3) - 2, thump(36), 1.2)
cue('open', OPEN + 6, pop(420), 0.7); cue('light', OPEN + 10, whoosh(0.9), 0.4); cue('into the memory', W(12, 0) - 6, thump(34), 1.0)
cue('look', W(14, 0) - 2, thump(40), 0.6); cue('tag', TAG - 2, thump(34), 1.1); cue('tag ting', TAG + 18, ding(990), 0.25)
cue('memory goes in', W(19, 5), sparkle(), 0.25); cue('lid', LID + 12, jar(), 0.6); cue('42', PLACE + 14, chord(), 0.4); cue('42 set down', PLACE - 6, thump(60), 0.8)
cue('best day', W(22, 5) + 8, sparkle(), 0.35)
# ---- the score: original. bright C major for the town, colder for the memory, warm again for Dot
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def pluck(n, d=1.6): x = t(d); p = hz(n); return (np.sin(2*np.pi*p*x) + 0.35*np.sin(2*np.pi*p*3*x)*np.exp(-x*9) + 0.2*np.sin(2*np.pi*p*4.02*x)*np.exp(-x*14)) * env(len(x), 0.002, 0.45)
def pad(ns, d): x = t(d); s = sum(np.sin(2*np.pi*hz(n)*x + k) + 0.5*np.sin(2*np.pi*hz(n)*1.004*x) for k, n in enumerate(ns)) / len(ns); e = np.minimum(1, np.minimum(x / 0.8, (d - x) / 0.8)); return s * np.clip(e, 0, 1)
def put(sig, at, g, pan=0.0):
    s = int(at * SR); e = min(N, s + len(sig))
    if s < N: m[s:e] += np.stack([sig * (1 - pan), sig * (1 + pan)], 1)[:e - s] * g
# one tune, three ways: bouncy for the town, cold and slow inside the memory, warm for Dot
A1, M0, M1, D1 = W(6, 8) / FPS, W(12, 0) / FPS, W(14, 0) / FPS, W(19, 0) / FPS
bouncy = [([48, 55, 64], [79, None, 76, 72, 74, None, 76, None]), ([53, 57, 60], [77, None, 81, 77, 76, None, 72, None]), ([50, 57, 65], [74, None, 77, 74, 81, None, 79, None]), ([43, 55, 62], [74, 76, 74, None, 71, None, 67, None])]
sneaky = [([45, 52, 60], [69, None, 72, None, 71, None, 69, 68]), ([41, 53, 57], [69, None, 72, None, 77, None, 76, None]), ([38, 50, 57], [74, None, 72, None, 69, None, 65, None]), ([40, 52, 56], [68, None, 71, None, 76, None, None, None])]
cold = [([45, 52, 60], [79, None, None, None, 76, None, 72, None]), ([41, 48, 57], [77, None, None, None, 72, None, None, None])]
soft = [([45, 52, 60], [76, None, 72, None, None, None, 71, None]), ([41, 53, 57], [72, None, 69, None, None, None, None, None]), ([48, 55, 64], [79, None, 76, None, 72, None, None, None]), ([43, 55, 59], [74, None, 71, None, None, None, None, None])]
for start, stop, prog, beat, pg, tk in [(0.0, A1 - 0.1, bouncy, 0.27, 0.1, 0.07), (A1, M0 - 0.2, sneaky, 0.33, 0.15, 0.06), (M0, M1 - 0.1, cold, 0.42, 0.22, 0), (M1 + 0.2, D1 - 0.1, soft, 0.45, 0.2, 0), (D1, N / SR, bouncy, 0.3, 0.22, 0)]:
    at, k = start, 0
    while at < stop:
        ch, mel = prog[k % len(prog)]; L8 = beat * 8; d = min(L8 + 0.8, stop - at + 0.6)
        if d > 0.5: put(pad(ch, d), at, pg); put(pad([ch[0] - 12 if ch[0] > 43 else ch[0]], d), at, pg)
        for q, n in enumerate(mel):
            if at + q * beat >= stop: break
            if tk: put(tick(1900 if q % 2 else 2300), at + q * beat, tk, 0.3 * (-1) ** q)
            if n: put(pluck(n, 0.8 if beat < 0.3 else 1.6), at + q * beat, 0.18, 0.25 * (-1) ** q)
        at += L8; k += 1
# ducked under speech; both ends fade fast so the loop has no click
act = uniform_filter1d(maximum_filter1d((np.abs(v) > 0.02).astype(float), int(0.25 * SR)), int(0.1 * SR))
gain = 10 ** ((-1.5 - 4.5 * act) / 20)
fade = np.ones(N); fade[-fr(8):] = np.linspace(1, 0, fr(8)); fade[:fr(3)] = np.linspace(0, 1, fr(3))
mix = np.stack([v, v], 1) + m * (gain * fade)[:, None] + sfx * 0.5
sf.write('audio/mix_raw.wav', mix, SR)
open('audio/cues.md', 'w').write("# Sound cues (frame @30fps, time, event)\n\n```\n" + "\n".join(cues) + "\n```\n")
print(len(cues), "cues; frames", TOTAL)

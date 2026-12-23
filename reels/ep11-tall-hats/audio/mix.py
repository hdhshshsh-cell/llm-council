# Sound for "Tall Hats": synthesized SFX on visible events + an original score. Run from the project folder.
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
WE = lambda l, i: round(L[l][i]['e'] * FPS)
def bark(): x = t(0.18); return (tone(420 * np.exp(-x * 5) + 90, 0.18, 0.004, 0.06) + noise(0.18, 300, 1800, 0.003, 0.05) * 0.5) * 0.9
def meow(): x = t(0.5); return tone(620 + 260 * np.sin(np.pi * x / 0.5), 0.5, 0.05, 0.4) * 0.35
def squawk(): x = t(0.3); return tone(1100 + 300 * np.sign(np.sin(x * 90)), 0.3, 0.01, 0.15) * 0.3
def bub(p=500): x = t(0.12); return tone(p + 900 * x / 0.12, 0.12, 0.004, 0.06) * 0.6
def bubbles(): return sum(np.pad(bub(400 + 120 * k), (int(k * 0.09 * SR), int((4 - k) * 0.09 * SR))) for k in range(5))
S = lambda f: f / FPS
END = N / SR
cue('hat stretch', W(0, 9) + 2, slide(), 0.3); cue('hat stretch', W(0, 12) + 8, boing(), 0.35)
for k in range(5): cue('pots', W(1, 4) + 13 + k * 3, wood(170 + 60 * k), 0.4)
cue('crash', W(1, 6) + 12, clang(), 0.35); cue('cake', W(2, 9) + 12, ding(1318), 0.3); cue('button', W(3, 9) + 10, pop(700), 0.4); cue('snore', W(3, 12) + 12, yawn(), 0.3)
cue('light', W(4, 9), beep(1400, 0.12), 0.2); cue('plane', W(4, 12), noise(1.6, 120, 700, 0.7, 0.9), 0.4); cue('tiny', W(5, 6) + 4, ding(2349), 0.2)
cue('grow', W(6, 4) + 2, riser(0.9), 0.35); cue('pop', W(6, 5) + 12, pop(420), 0.5); cue('tuesday', W(7, 6) + 8, boing(), 0.35); cue('wednesday', W(7, 7) + 10, riser(1.0), 0.35); cue('wednesday low', W(7, 13) + 8, thump(38), 1.0)
for n, a in enumerate([W(9, 0), W(10, 0), W(11, 0)]): cue(f'plan {n + 1}', a - 4, register(), 0.3)
cue('snip', W(9, 2) + 4, noise(0.12, 2500, 8000, 0.002, 0.04), 0.8); cue('snip', W(9, 2) + 9, click(), 0.8); cue('double', W(9, 6), riser(0.7), 0.4); cue('double low', W(9, 7) + 12, thump(40), 1.0)
cue('splat', W(10, 10) + 4, noise(0.35, 100, 900, 0.004, 0.12), 0.7); cue('faster', W(10, 15), riser(1.0), 0.4)
cue('on', W(11, 8) + 14, thump(70), 0.8); cue('shrink', W(11, 15), shrink(), 0.45); cue('pop', W(11, 17) + 12, pop(600), 0.6)
cue('stare', W(12, 1), thump(36), 1.0); cue('hush', W(13, 0) - 6, thump(44), 0.6); cue('milo', W(13, 12) + 12, ding(1318), 0.25)
cue('memory', W(14, 0) - 6, sparkle(), 0.3); cue('sits', W(14, 5) + 8, wood(150), 0.4); cue('oh', WE(15, 11) + 6, ding(1046), 0.25)
cue('book', W(16, 4), thump(60), 0.8); cue('wrong', W(16, 11) + 12, buzz(), 0.22); cue('page', W(17, 7) - 2, slide(), 0.4); cue('TO SOMEBODY', W(17, 12), chord(), 0.35); cue('somebody', W(17, 14) + 18, sparkle(), 0.45)
cue('creak', W(18, 3) - 4, creak(0.5), 0.4); cue('FALLS', W(18, 4) + 14, crunch(), 0.6); cue('FALLS low', W(18, 4) + 14, thump(40), 1.1); cue('sticks', W(18, 11) + 12, wood(200), 0.5); cue('sad horn', W(19, 5) + 10, wah(), 0.3)
# ---- the score: original, composed for this episode
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def pluck(n, d=1.6): x = t(d); p = hz(n); return (np.sin(2*np.pi*p*x) + 0.35*np.sin(2*np.pi*p*3*x)*np.exp(-x*9) + 0.2*np.sin(2*np.pi*p*4.02*x)*np.exp(-x*14)) * env(len(x), 0.002, 0.45)
def pad(ns, d): x = t(d); s = sum(np.sin(2*np.pi*hz(n)*x + k) + 0.5*np.sin(2*np.pi*hz(n)*1.004*x) for k, n in enumerate(ns)) / len(ns); e = np.minimum(1, np.minimum(x / 0.8, (d - x) / 0.8)); return s * np.clip(e, 0, 1)
def put(sig, at, g, pan=0.0):
    s = int(at * SR); e = min(N, s + len(sig))
    if s < N: m[s:e] += np.stack([sig * (1 - pan), sig * (1 + pan)], 1)[:e - s] * g
march = [([48, 55, 64], [72, None, 72, 76, 79, None, 76, None]), ([43, 55, 59], [74, None, 74, 77, 79, None, None, None]), ([45, 52, 60], [81, None, 79, 77, 76, None, 72, None]), ([41, 53, 57], [77, 76, 74, 72, 74, None, 67, None])]
climb = [([45, 52, 60], [69, 71, 72, None, 76, None, 72, None]), ([46, 53, 62], [70, 72, 74, None, 77, None, 74, None]), ([47, 54, 63], [71, 73, 75, None, 78, None, 75, None]), ([48, 55, 64], [72, 74, 76, None, 79, None, 76, None])]
hush = [([45, 52, 60], [76, None, None, None, 72, None, None, None]), ([41, 53, 57], [72, None, None, None, 69, None, None, None])]
heartm = [([41, 53, 60], [77, None, 81, None, 84, None, 81, None]), ([48, 55, 64], [79, None, 76, None, 72, None, None, None]), ([45, 52, 60], [76, None, 79, None, 81, None, 76, None]), ([43, 55, 62], [79, None, 74, None, None, None, None, None])]
SECTIONS = [(0.0, S(W(6, 0)) - 0.1, march, 0.235, 0.1, 0.07), (S(W(6, 0)), S(W(12, 0)) - 0.1, climb, 0.24, 0.14, 0.07), (S(W(12, 0)), S(W(14, 0)) - 0.2, hush, 0.36, 0.22, 0.05), (S(W(14, 0)), S(W(18, 0)), heartm, 0.36, 0.24, 0), (S(W(18, 3)), END, march, 0.235, 0.13, 0.07)]
for start, stop, prog, beat, pg, tk in SECTIONS:
    at, k = start, 0
    while at < stop:
        ch, mel = prog[k % len(prog)]; L8 = beat * len(mel); d = min(L8 + 0.8, stop - at + 0.6)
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

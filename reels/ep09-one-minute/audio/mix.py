# Sound for "One Minute": synthesized SFX on visible events + an original score. Run from the project folder.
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
cue('bark', 3, bark(), 0.35); cue('meow', W(0, 6) + 4, meow(), 0.3); cue('clock ding', W(0, 11) + 8, ding(1568), 0.3)
cue('meow', W(2, 1) + 6, meow(), 0.3); cue('one star', W(2, 9) + 2, ding(1046), 0.3); cue('two stars', W(2, 9) + 9, ding(1318), 0.3); cue('sad horn', W(2, 10) + 14, wah(), 0.35)
cue('bark', W(3, 4) + 8, bark(), 0.4); cue('BALL', W(3, 14) + 10, bark(), 0.6); cue('bounce', W(3, 14) + 14, boing(), 0.4)
cue('squawk', W(4, 2) - 3, squawk(), 0.4); cue('gone', W(4, 14) + 12, pop(500), 0.5)
cue('bubbles', W(5, 7) + 8, bubbles(), 0.45)
for k in range(2): cue('midnight', W(6, 0) - 8 + k * 40, bell(392), 0.45)
cue('bubbles', W(6, 5), bubbles(), 0.3); cue('low', W(6, 14) - 4, thump(34), 1.2); cue('heart', W(7, 4) + 10, heart(), 0.7); cue('heart', W(7, 4) + 34, heart(), 0.7)
for n, a in enumerate([W(9, 0), W(10, 0), W(11, 0)]): cue(f'plan {n + 1}', a - 4, register(), 0.3)
for k in range(6): cue('lock', W(9, 0) + 9 + k * 3, click(), 0.5)
cue('low', W(9, 9) + 10, thump(34), 1.1); cue('closet door', W(10, 2), creak(0.6), 0.4); cue('low', W(10, 11) + 8, thump(32), 1.1)
for k in range(14): cue('step', W(11, 2) + k * 8, thump(95), 0.32)
cue('it passes', W(12, 3) - 2, whoosh(0.6), 0.45)
for k in range(5): cue('tick', W(13, 1) + k * 12, tick(1500), 0.5)
cue('soft', W(14, 5) + 12, sparkle(), 0.3); cue('huh', W(15, 8) + 10, bub(300), 0.4); cue('bubbles', W(16, 4) + 10, bubbles(), 0.3)
cue('they appear', W(17, 2), sparkle(), 0.4); cue('they appear', W(17, 7) + 6, chord(), 0.35); cue('eight', W(19, 0) - 4, sparkle(), 0.4)
for k in range(8): cue('light', W(19, 4) + 10 + k * 3, ding(1046 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][k] / 12)), 0.18)
cue('goodnight', W(20, 8) + 6, chord(), 0.25)
# ---- the score: original, composed for this episode
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def pluck(n, d=1.6): x = t(d); p = hz(n); return (np.sin(2*np.pi*p*x) + 0.35*np.sin(2*np.pi*p*3*x)*np.exp(-x*9) + 0.2*np.sin(2*np.pi*p*4.02*x)*np.exp(-x*14)) * env(len(x), 0.002, 0.45)
def pad(ns, d): x = t(d); s = sum(np.sin(2*np.pi*hz(n)*x + k) + 0.5*np.sin(2*np.pi*hz(n)*1.004*x) for k, n in enumerate(ns)) / len(ns); e = np.minimum(1, np.minimum(x / 0.8, (d - x) / 0.8)); return s * np.clip(e, 0, 1)
def put(sig, at, g, pan=0.0):
    s = int(at * SR); e = min(N, s + len(sig))
    if s < N: m[s:e] += np.stack([sig * (1 - pan), sig * (1 + pan)], 1)[:e - s] * g
happy = [([48, 55, 64], [72, 76, None, 79, 76, None, 74, None]), ([41, 53, 57], [77, 76, None, 72, 74, None, None, 72]), ([45, 52, 60], [72, 76, None, 81, 79, None, 76, None]), ([43, 55, 59], [74, None, 71, 74, 79, None, None, None])]
creep = [([45, 52, 59], [69, None, None, 71, None, None, 72, None]), ([44, 52, 59], [68, None, None, None, 71, None, None, None])]
chase = [([45, 52, 60], [69, 72, 76, 72, 69, 72, 77, 76]), ([41, 53, 60], [69, 72, 77, 72, 69, 72, 75, 74])]
tender = [([41, 53, 60], [81, None, 79, None, 76, None, None, None]), ([48, 55, 64], [79, None, 76, None, 72, None, None, None]), ([45, 52, 60], [76, None, 72, None, 71, None, None, None]), ([43, 55, 62], [74, None, None, None, 79, None, None, None])]
SECTIONS = [(0.0, S(W(6, 0)) - 0.2, happy, 0.25, 0.1, 0.06), (S(W(6, 0)), S(W(11, 0)) - 0.1, creep, 0.36, 0.2, 0.05), (S(W(11, 0)), S(W(13, 0)) - 0.1, chase, 0.17, 0.16, 0.08), (S(W(13, 0)), S(W(14, 0)) - 0.2, creep, 0.4, 0.2, 0.06), (S(W(14, 0)), S(W(20, 8)), tender, 0.36, 0.24, 0), (S(W(20, 8)), END, happy, 0.25, 0.14, 0.05)]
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

# Sound for "Nine O'Clock": event table of synthesized SFX on visible events + an original music-box score synthesized below,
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
KN = [W(1, 1) + 6, W(1, 1) + 12, W(1, 1) + 18, W(10, 7) + 9, W(10, 7) + 17]
for i, d in enumerate([0, 6, 12]): cue(f'far knock {i}', W(0, 8) - 6 + d, wood(140), 0.8)
cue('9:00 bell', W(0, 6) - 2, bell(392), 0.35)
for i, f in enumerate(KN[:3]): cue(f'knock {i}', f, wood(130), 1.3)
for i in range(3): cue(f'dinner knock {i}', W(2, 1) + i * 6, wood(130), 0.45)
for i in range(11): cue(f'lock {i}', W(3, 0) + i * 3, click(), 0.5)
cue('pot bonk', W(4, 5), ding(520), 0.7); cue('tv up', W(5, 3), noise(1.0, 500, 5000, 0.4, 0.6), 0.25)
cue('take us', W(6, 9), thump(50), 0.8); cue('uhh', W(7, 3), wah(), 0.35)
for i, d in enumerate([0, 7]): cue(f'knock back {i}', W(9, 7) + d, wood(230), 0.8)
for i, f in enumerate(KN[3:]): cue(f'two soft knocks {i}', f, wood(130), 0.75)
for i in range(3): cue(f'my three {i}', W(11, 2) + i * 6 - 2, wood(230), 0.55)
for i in range(4): cue(f'its four {i}', W(11, 5) + i * 6 - 4, wood(130), 0.8)
for i, d in enumerate([4, 10, 16]): cue(f'year me {i}', W(12, 0) + d, wood(230), 0.3); cue(f'year it {i}', W(12, 0) + d + 18, wood(130), 0.4)
cue('CLANG', W(14, 5) + 6, clang(), 0.9)
cue('note slides', W(17, 2), slide(), 0.7); cue('note text', W(18, 2) - 2, ding(880), 0.25)
cue('door creaks', W(19, 2), creak(), 0.6); cue('hundreds', W(20, 0), thump(42), 1.0); cue('tall', W(20, 5), thump(42), 0.9); cue('no faces', W(20, 8), thump(38), 1.0)
cue('soup', W(22, 2), chord(), 0.45); cue('all the bowls', W(23, 0), sparkle(), 0.5)
for i, d in enumerate([0, 6, 12]): cue(f'my turn {i}', W(24, 8) + d, wood(200), 0.8)
# ---- the score: original. A minor and sparse until the soup, then the same tune in C major with a warm pad
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def pluck(n, d=1.6): x = t(d); p = hz(n); return (np.sin(2*np.pi*p*x) + 0.35*np.sin(2*np.pi*p*3*x)*np.exp(-x*9) + 0.2*np.sin(2*np.pi*p*4.02*x)*np.exp(-x*14)) * env(len(x), 0.002, 0.45)
def pad(ns, d): x = t(d); s = sum(np.sin(2*np.pi*hz(n)*x + k) + 0.5*np.sin(2*np.pi*hz(n)*1.004*x) for k, n in enumerate(ns)) / len(ns); e = np.minimum(1, np.minimum(x / 0.8, (d - x) / 0.8)); return s * np.clip(e, 0, 1)
def put(sig, at, g, pan=0.0):
    s = int(at * SR); e = min(N, s + len(sig))
    if s < N: m[s:e] += np.stack([sig * (1 - pan), sig * (1 + pan)], 1)[:e - s] * g
SW, HUSH0, HUSH1 = W(22, 0) / FPS, W(16, 0) / FPS, W(19, 0) / FPS
beat = 0.42; dark = [([57, 60, 64], [76, None, 72, None, 71, 72, 69, None]), ([53, 57, 60], [77, None, 72, None, 69, None, 72, None]), ([50, 53, 57], [74, None, 69, None, 77, 76, 74, None]), ([52, 56, 59], [71, None, 76, None, 68, None, 71, None])]
warm = [([48, 55, 64], [76, 79, 72, None, 74, 76, 72, None]), ([53, 57, 60], [77, 81, 72, None, 76, 77, 72, None]), ([55, 59, 62], [74, 79, 71, None, 74, 76, 74, None]), ([48, 55, 64], [72, 76, 79, None, 84, None, 79, None])]
for start, stop, prog in [(0.0, SW - 0.3, dark), (SW, N / SR, warm)]:
    at, k = start, 0
    while at < stop:
        ch, mel = prog[k % 4]; L8 = beat * 8; hush = HUSH0 - 0.5 < at < HUSH1
        put(pad(ch, min(L8 + 0.8, stop - at + 0.8)), at, 0.16 if prog is dark else 0.26); put(pad([ch[0] - 12], min(L8 + 0.8, stop - at + 0.8)), at, 0.16)
        for q, n in enumerate(mel):
            if n and at + q * beat < stop and not hush: put(pluck(n), at + q * beat, 0.2, 0.25 * (-1) ** q)
        at += L8; k += 1
# ducked under speech; both ends fade fast so the loop has no click
act = uniform_filter1d(maximum_filter1d((np.abs(v) > 0.02).astype(float), int(0.25 * SR)), int(0.1 * SR))
gain = 10 ** ((-1.5 - 4.5 * act) / 20)
fade = np.ones(N); fade[-fr(8):] = np.linspace(1, 0, fr(8)); fade[:fr(3)] = np.linspace(0, 1, fr(3))
mix = np.stack([v, v], 1) + m * (gain * fade)[:, None] + sfx * 0.5
sf.write('audio/mix_raw.wav', mix, SR)
open('audio/cues.md', 'w').write("# Sound cues (frame @30fps, time, event)\n\n```\n" + "\n".join(cues) + "\n```\n")
print(len(cues), "cues; frames", TOTAL)

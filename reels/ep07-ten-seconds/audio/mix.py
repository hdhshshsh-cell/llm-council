# Sound for "Ten Seconds": event table of synthesized SFX on visible events + an original clockwork score synthesized below,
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
SPLAT, SNEEZE, PULL, HIT, REVEAL, FALL = W(0, 8) + 3, W(4, 5) - 1, W(12, 6) + 2, W(13, 3) - 1, W(17, 9), W(3, 10)
cue('mirror shimmer', W(0, 3) - 2, sparkle(), 0.25); cue('splat', SPLAT, crunch(), 0.55); cue('sad cone', SPLAT + 5, wah(), 0.3)
cue('rain', W(1, 0) - 2, noise(1.5, 1500, 7000, 0.1, 1.5), 0.1); cue('dry', W(1, 2), ding(1568), 0.3)
cue('burnt', W(2, 5), buzz(), 0.35); cue('snore', W(3, 6), yawn(), 0.3); cue('thud', FALL + 4, thump(55), 1.2)
cue('achoo', SNEEZE + 2, noise(0.35, 500, 5000, 0.02, 0.1), 0.35); cue('tissue', W(4, 8), pop(500), 0.35); cue('handsome', W(5, 5), sparkle(), 0.4)
cue('running', W(6, 8) - 2, thump(44), 0.9)
for a, b, g in [(W(6, 9), W(7, 0), 0.35), (W(10, 7), W(11, 0) - 8, 0.4)]:
    for f in range(a, b, 5): cue('footstep', f, wood(170), g)
cue('something', W(7, 1), thump(36), 1.3); cue('low growl', W(7, 3), tone(np.linspace(62, 48, int(1.4 * SR)), 1.4, 0.3, 0.9), 0.5)
for n, a in enumerate([W(9, 0), W(11, 0), W(13, 0)]): cue(f'plan {n + 1}', a - 2, register(), 0.35)
cue('closer', W(10, 12), thump(36), 1.4); cue('blanket drop', W(11, 2) + 6, whoosh(0.5), 0.5)
cue('it presses', W(12, 0) + 4, creak(), 0.3); cue('pulled in', PULL, whoosh(0.45), 0.7); cue('pulled thump', PULL + 8, thump(45), 0.9)
cue('from the inside', W(12, 9), thump(34), 1.2)
cue('SMASH', HIT, glassy(), 0.9); cue('smash hit', HIT, clang(), 0.35)
for i in range(12): cue(f'piece {i + 1}', W(14, 2) + i * 2 - 4, ding(1400 + i * 90), 0.09)
cue('in all of them', W(14, 11), thump(36), 1.2)
for f in range(W(16, 0), W(17, 0), 24): cue('heart', f, heart(), 0.7)
cue('gold bow', W(17, 5), ding(1760), 0.4); cue('it was me', REVEAL, chord(), 0.3); cue('reveal low', REVEAL, thump(40), 0.9)
cue('pointing', W(18, 7), whoosh(0.3), 0.4); cue('behind me', W(19, 1), thump(34), 1.2); cue('floor creak', W(20, 2), creak(), 0.3)
cue('nobody', W(21, 3), thump(32), 1.4); cue('tap glass', W(22, 1) + 3, ding(2100), 0.12)
for f in range(W(23, 0), W(24, 0) - 6, 15): cue('tick', f, tick(2100 if (f // 15) % 2 else 1700), 0.3)
for i in range(3): cue(f'count {10 - i}', W(24 + i, 0), bell(196), 0.55); cue(f'count thump {10 - i}', W(24 + i, 0), thump(40), 1.0)
for i in range(2): cue(f'between {i}', W(24 + i, 0) + 18, tick(1700), 0.4)
# ---- the score: original. A minor and sparse until the soup, then the same tune in C major with a warm pad
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def pluck(n, d=1.6): x = t(d); p = hz(n); return (np.sin(2*np.pi*p*x) + 0.35*np.sin(2*np.pi*p*3*x)*np.exp(-x*9) + 0.2*np.sin(2*np.pi*p*4.02*x)*np.exp(-x*14)) * env(len(x), 0.002, 0.45)
def pad(ns, d): x = t(d); s = sum(np.sin(2*np.pi*hz(n)*x + k) + 0.5*np.sin(2*np.pi*hz(n)*1.004*x) for k, n in enumerate(ns)) / len(ns); e = np.minimum(1, np.minimum(x / 0.8, (d - x) / 0.8)); return s * np.clip(e, 0, 1)
def put(sig, at, g, pan=0.0):
    s = int(at * SR); e = min(N, s + len(sig))
    if s < N: m[s:e] += np.stack([sig * (1 - pan), sig * (1 + pan)], 1)[:e - s] * g
# clockwork: a tick on every beat. Plucky and playful for the gags, thin and low once something is behind me, silent for the empty mirror
N0, HUSH0, HUSH1 = W(6, 0) / FPS, W(19, 0) / FPS, W(23, 0) / FPS
beat = 0.3
play = [([50, 57, 62], [74, None, 77, 74, 81, None, 77, None]), ([55, 58, 62], [79, None, 82, 79, 77, None, 74, None]), ([48, 55, 64], [76, None, 79, 76, 84, None, 79, None]), ([57, 61, 64], [73, None, 76, 73, 81, 79, 76, None])]
low = [([50, 53, 57], [62, None, None, 65, None, None, 64, None]), ([46, 53, 58], [62, None, None, 65, None, 70, 69, None]), ([43, 50, 58], [62, None, None, 67, None, None, 65, None]), ([45, 52, 61], [61, None, None, 64, None, 69, 67, None])]
for start, stop, prog in [(0.0, N0 - 0.1, play), (N0 + 0.7, HUSH0 - 0.1, low), (HUSH1, N / SR, low)]:
    at, k = start, 0
    while at < stop:
        ch, mel = prog[k % 4]; L8 = beat * 8; d = min(L8 + 0.8, stop - at + 0.6); end = at >= HUSH1
        if d > 0.5: put(pad(ch, d), at, 0.1 if prog is play else 0.2); put(pad([ch[0] - 12], d), at, 0.12 if prog is play else 0.24)
        for q, n in enumerate(mel):
            if at + q * beat >= stop: break
            if not end: put(tick(1900 if q % 2 else 2300), at + q * beat, 0.1, 0.3 * (-1) ** q)
            if n and not end: put(pluck(n, 0.9 if prog is play else 1.6), at + q * beat, 0.17, 0.25 * (-1) ** q)
        at += L8; k += 1
put(pad([38, 39], HUSH1 - HUSH0 + 0.5), HUSH0, 0.2)  # one sour low note under the hallway
# ducked under speech; both ends fade fast so the loop has no click
act = uniform_filter1d(maximum_filter1d((np.abs(v) > 0.02).astype(float), int(0.25 * SR)), int(0.1 * SR))
gain = 10 ** ((-1.5 - 4.5 * act) / 20)
fade = np.ones(N); fade[-fr(8):] = np.linspace(1, 0, fr(8)); fade[:fr(3)] = np.linspace(0, 1, fr(3))
mix = np.stack([v, v], 1) + m * (gain * fade)[:, None] + sfx * 0.5
sf.write('audio/mix_raw.wav', mix, SR)
open('audio/cues.md', 'w').write("# Sound cues (frame @30fps, time, event)\n\n```\n" + "\n".join(cues) + "\n```\n")
print(len(cues), "cues; frames", TOTAL)

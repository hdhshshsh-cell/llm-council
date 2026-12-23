# Sound for "The Shrinking House": event table of synthesized SFX on visible events + the skill's music bed,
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
music = ld('audio/numbers-bgm.wav'); m = np.zeros((N, 2)); n = min(N, len(music)); m[:n] = music[:n]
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
cue('hook shrink', 14, shrink(), 0.8)
for i, (l, w_) in enumerate([(0, 6), (0, 8), (0, 10)]): cue(f'rule shrink {i}', W(l, w_), shrink(), 0.7)
cue('small lie', W(1, 2), shrink(0.25), 0.6); cue('big lie poof', W(1, 4) + 8, shrink(0.5), 0.9); cue('poof puff', W(1, 4) + 8, noise(0.4, 300, 3000, 0.005, 0.12), 0.7)
cue('gus snore', W(2, 0) + 2, yawn(), 0.6); cue('upstairs crunch', W(2, 7), crunch(), 0.9)
cue('love it', W(3, 4), ding(1175), 0.4); cue('plum shrink', W(3, 7) - 1, shrink(), 0.7)
for i in range(3): cue(f'bonk {i}', W(3, 10) + i * 14, boing() if i == 0 else knock(), 0.7 - 0.12 * i)
cue('mansion shrink', W(4, 6) - 2, shrink(0.6), 0.9)
cue("it's dry", W(5, 6), buzz(), 0.4); cue('ugly tie', W(5, 9), buzz(), 0.5)
cue('0 lies', W(6, 6), ding(1320), 0.45); cue('#1', W(7, 2), chord(), 0.45); cue('halo', W(8, 4), sparkle(), 0.6)
cue('hmm', W(9, 4), wah(), 0.4); cue('nothing 1', W(10, 10), ding(660), 0.4); cue('nothing 2', W(11, 10), ding(660), 0.4)
cue('frosting', W(12, 3), boing(), 0.45)
for i in range(3): cue(f'knock {i}', W(13, 8) + i * 6, knock(), 1.0)
cue('thunk', W(14, 3), knock(), 0.9)
cue('house falls', W(15, 5), whoosh(), 0.8); cue('WHAM', W(15, 8) + 5, crunch(), 1.3); cue('wham low', W(15, 8) + 5, thump(50), 1.2)
cue('tiny house', W(16, 0) + 2, ding(1760), 0.45)
cue('house pops', W(18, 2) + 13, pop(500), 1.2); cue('sad', W(19, 0) + 4, wah(), 0.45); cue('believe me', W(20, 0), whoosh(0.4), 0.4)
# music: ducked under speech, dropped to almost nothing between the fall and the reveal
act = uniform_filter1d(maximum_filter1d((np.abs(v) > 0.02).astype(float), int(0.25 * SR)), int(0.1 * SR))
gain = 10 ** ((-7 - 7 * act) / 20)
q0, q1 = fr(W(15, 8) + 5), fr(W(19, 0))
gain[q0:q1] *= 0.3
fade = np.ones(N); fade[-fr(20):] = np.linspace(1, 0, fr(20)); fade[:fr(3)] = np.linspace(0, 1, fr(3))
mix = np.stack([v, v], 1) + m * (gain * fade)[:, None] * 0.5 + sfx * 0.5
sf.write('audio/mix_raw.wav', mix, SR)
open('audio/cues.md', 'w').write("# Sound cues (frame @30fps, time, event)\n\n```\n" + "\n".join(cues) + "\n```\n")
print(len(cues), "cues; frames", TOTAL)

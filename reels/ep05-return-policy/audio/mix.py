# Sound for "The Return Policy": event table of synthesized SFX on visible events + the skill's music bed,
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
def beep(f0=1900, d=0.16): return tone(f0, d, 0.003, 0.2) * 0.8 + tone(f0 * 2, d, 0.003, 0.1) * 0.2
def zap(): x = t(0.35); return tone(700 + 250 * np.sin(x * 40), 0.35, 0.02, 0.2) * 0.35
def slurp(): x = t(0.45); return noise(0.45, 600, 2600, 0.15, 0.3) * 0.6 + tone(250 + 700 * (x / 0.45) ** 2, 0.45, 0.1, 0.4) * 0.3
def register(): return np.concatenate([noise(0.09, 1500, 6000, 0.001, 0.03), ding(1760)])
cue('hook drop', 5, thump(80), 0.9); cue('hook bro', W(0, 5), boing(), 0.45); cue('store', W(0, 9), whoosh(0.4), 0.4); cue('30 days', W(0, 10), ding(1175), 0.4)
cue('nope', W(1, 1), pop(520), 0.6); cue('receipt', W(1, 6), register(), 0.45)
cue('sticky', W(2, 4), slurp(), 0.6); cue('toaster ding', W(2, 9), ding(1568), 0.7); cue('mm-hmm', W(3, 7), ding(1175), 0.4)
cue('bigger', W(4, 4) - 2, boing(), 0.6); cue('upgrade', W(4, 6), thump(55), 1.0); cue('mistake', W(4, 8), whoosh(0.5), 0.7); cue('help', W(4, 9), wah(), 0.45)
cue('60 years', W(5, 3), ding(880), 0.4); cue('aha', W(5, 7), sparkle(), 0.6); cue('gus on shelf', W(6, 1), wah(), 0.5)
cue('day 29', W(7, 5), thump(70), 0.8); cue('slurp', W(8, 2) + 6, slurp(), 0.5); cue('chomp', W(8, 4), crunch(), 0.7); cue('kevin', W(8, 10), boing(), 0.5); cue('not kevin', W(9, 3), buzz(), 0.4)
cue('day 30', W(10, 2), thump(60), 1.0); cue('counter drop', W(11, 1) + 5, thump(80), 0.9); cue('refund', W(11, 9), register(), 0.5)
cue('scan 1', W(12, 2), zap(), 0.8); cue('not found 1', W(12, 4), buzz(), 0.5); cue('scan 2', W(13, 1), zap(), 0.8); cue('not found 2', W(13, 4), buzz(), 0.55); cue('scan me', W(14, 2), zap(), 0.9)
cue('BEEP', W(15, 0) + 9, beep(), 0.8); cue('BEEP low', W(15, 0) + 9, thump(48), 0.9)
cue('receipt out', W(16, 6), whoosh(0.3), 0.6); cue('receipt slam', W(17, 0) - 2, thump(65), 0.9); cue('name', W(17, 9), crunch(), 0.8); cue('reason', W(18, 2), ding(990), 0.35)
cue('too bossy', W(19, 1), pop(420), 0.8); cue('max toaster', W(20, 3), ding(1568), 0.7); cue('shelf', W(21, 6), wah(), 0.5); cue('customer', W(21, 7), ding(1320), 0.35)
# music: ducked under speech, almost silent from the third scan until the receipt
act = uniform_filter1d(maximum_filter1d((np.abs(v) > 0.02).astype(float), int(0.25 * SR)), int(0.1 * SR))
gain = 10 ** ((-7 - 7 * act) / 20)
q0, q1 = fr(W(14, 0)), fr(W(16, 6))
gain[q0:q1] *= 0.25
fade = np.ones(N); fade[-fr(20):] = np.linspace(1, 0, fr(20)); fade[:fr(3)] = np.linspace(0, 1, fr(3))
mix = np.stack([v, v], 1) + m * (gain * fade)[:, None] * 0.5 + sfx * 0.5
sf.write('audio/mix_raw.wav', mix, SR)
open('audio/cues.md', 'w').write("# Sound cues (frame @30fps, time, event)\n\n```\n" + "\n".join(cues) + "\n```\n")
print(len(cues), "cues; frames", TOTAL)

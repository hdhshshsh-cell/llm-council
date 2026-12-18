# Sound for "Midnight Presents": event table of synthesized SFX on visible events + the skill's music bed,
# ducked under the voice. Output 48 kHz stereo, exact video length. Run from the project folder.
import json, numpy as np, soundfile as sf
from scipy.signal import butter, lfilter
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR, FPS = 48000, 30
words = json.load(open('story/voice/words.json'))
TOTAL = int(np.ceil((words[-1]['e'] + 1.4) * FPS)); N = int(TOTAL / FPS * SR)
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
cue('hook lid pop', 8, pop(), 0.9); cue('3/10 sting', 14, wah(), 0.5)
for i in range(1, 8): cue(f'pile lid pop {i}', W(0, 4) + i * 3, pop(330 + 40 * i), 0.55, pan=(i % 3 - 1) * 0.4)
cue('clock chime (rule)', W(0, 7) - 1, bell(523), 0.8)
cue('1/10 sting', W(1, 3), wah(), 0.6)
cue('gus box pop', W(2, 2) + 2, pop(), 0.8); cue('2/10 ding', W(2, 5), ding(990), 0.5); cue('box yawns', W(2, 10), yawn(), 0.7)
cue('mayor box pop', W(3, 2), pop(), 0.8); cue('0 buzzer', W(3, 8), buzz(), 0.7)
cue('statue spat (boing)', W(3, 11), boing(), 0.8); cue('statue hits mayor', W(3, 11) + 9, thump(80), 0.9)
cue('fruitcake box pop', W(4, 1) - 4, pop(), 0.8); cue('-4 buzzer', W(4, 3), buzz(), 0.6)
for k in range(5): cue(f'box hops away {k}', W(4, 7) + 10 * k, boing() * 0.5, 0.6 - k * 0.08, pan=-0.2 * k)
cue('except me whoosh', W(5, 6) - 6, ld('audio/in-this-town-huss.wav')[:, 0], 0.5)
cue('hero gift pop', W(6, 2), pop(), 0.8); cue('10/10 chord', W(6, 5), chord(), 0.45)
cue('??? boing', W(7, 6), boing(), 0.6)
cue('midnight chime', W(9, 0), bell(440), 0.7)
cue('mitten box pop', W(9, 2), pop(), 0.8); cue('10/10 chord', W(9, 4), chord(), 0.5)
for k in range(3): cue(f'firework {k}', W(9, 8) - 4 + k * 6, crackle(), 0.7, pan=(k - 1) * 0.5)
for name, l, i in [('potato', 10, 2), ('rock', 10, 5), ('empty box', 10, 9)]: cue(f'{name} 10 ding', W(l, i), ding(1568), 0.45)
cue('potato pop', W(10, 0) - 2 + 2, pop(), 0.6); cue('rock pop', W(10, 3) - 2 + 2, pop(), 0.6); cue('empty pop', W(10, 6) - 2 + 2, pop(), 0.6)
cue('!!! ding', W(11, 0), ding(660), 0.5)
cue('last chime', W(12, 0), bell(392), 0.9); cue('last chime 2', W(12, 5), bell(392), 0.9)
cue('HEAD POP', W(12, 11) - 1, thump(60) * 0.6 + np.pad(pop(200) * 1.5, (0, len(thump()) - len(pop()))), 1.0); cue('confetti sparkle', W(12, 11) + 2, sparkle(), 0.6)
cue('I am one ding', W(15, 9), chord(), 0.4)
cue('? boing', W(16, 5), boing(), 0.5)
# music: ducked under speech, short drop for the reveal beat, quick fade at the end (keeps the loop seamless)
act = uniform_filter1d(maximum_filter1d((np.abs(v) > 0.02).astype(float), int(0.25 * SR)), int(0.1 * SR))
gain = 10 ** ((-7 - 7 * act) / 20)
q0, q1 = fr(W(12, 0) - 6), fr(W(12, 11) - 1)
gain[q0:q1] *= np.linspace(1, 0.25, q1 - q0)
fade = np.ones(N); fade[-fr(20):] = np.linspace(1, 0, fr(20)); fade[:fr(3)] = np.linspace(0, 1, fr(3))
mix = np.stack([v, v], 1) + m * (gain * fade)[:, None] * 0.5 + sfx * 0.5
sf.write('audio/mix_raw.wav', mix, SR)
open('audio/cues.md', 'w').write("# Sound cues (frame @30fps, time, event)\n\n```\n" + "\n".join(cues) + "\n```\n")
print(len(cues), "cues; frames", TOTAL)

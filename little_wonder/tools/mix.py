"""Mischt Musik + Geräusche (für beide Sprachen gleich) + Sprache der gewählten Sprache.
Aufruf: python tools/mix.py de|en  ->  build/mix_<lang>.wav (48 kHz Stereo)."""
import json, sys, pathlib, numpy as np, soundfile as sf
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import sound as S
ROOT = pathlib.Path(__file__).resolve().parent.parent
lang = sys.argv[1]
script = json.loads((ROOT / 'story/script.json').read_text()); DUR = script['duration']
N = S.n(DUR)
L = np.zeros(N); R = np.zeros(N)
def add(x, at, g=1.0, pan=0.0):
    o = S.n(at); e = min(N, o + len(x));
    if o >= N: return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[o:e] += x[:e - o] * g * l * 1.414; R[o:e] += x[:e - o] * g * r * 1.414
# --- Sprache (Mono, Mitte) + Ducking-Hüllkurve
voice = np.zeros(N)
for ln in script['lines']:
    x, sr = sf.read(ROOT / 'audio' / lang / f"{ln['id']}.wav"); g = {'narrator': 1.0, 'milo': 1.05, 'dragon': 0.9}[ln['who']]
    o = S.n(ln['at']); e = min(N, o + len(x)); voice[o:e] += x[:e - o] * g
vr = np.sqrt(np.convolve(voice ** 2, np.ones(4800) / 4800, 'same')); duck = 1 - 0.7 * np.clip(vr / 0.05, 0, 1)
duck = np.convolve(duck, np.ones(9600) / 9600, 'same')
# --- Musik
mus = S.music(DUR) * duck
add(mus, 0, 0.3)
# --- Atmosphäre
add(S.wind(DUR), 0, 0.03)
for at, p in [(1.2, -0.6), (6.8, 0.5), (12.5, -0.4), (22.8, 0.6), (31.5, -0.5), (34.2, 0.4)]: add(S.bird(), at, 0.05, p)
# --- Geräusche
for h in [-0.14, 0.62, 1.4, 2.35, 3.15]:
    add(S.boing(), max(0, h + 0.16), 0.22); add(S.step(), h + 0.69, 0.35)
add(S.pling(), 4.55, 0.4, -0.3)
for k in range(9): add(S.step(), 7.75 + k * 0.33, 0.32, (-1) ** k * 0.15)
r = np.random.default_rng(3)
for k in range(26): add(S.twinkle(), 9.4 + k * 0.4 + r.random() * 0.2, 0.14, r.uniform(-0.5, 0.5))
add(S.rustle(0.8), 11.0, 0.25); add(S.tick(), 13.95, 0.3); add(S.rustle(0.5), 14.2, 0.2)
add(S.riser(1.0), 15.0, 0.18)
for k in range(30):
    at = 16.0 + k * 0.13
    if at < 19.9: add(S.rattle(800 + r.random() * 300), at, 0.18 * (0.5 + 0.5 * np.sin(at * 5.1)) + 0.05)
add(S.boing(0.35, 500, 260), 16.45, 0.18)
for at in [18.5, 18.9, 19.25, 19.55]: add(S.crack(), at, 0.5)
add(S.riser(0.9), 19.1, 0.2); add(S.pop(), 20.0, 0.55); add(S.pling(), 20.05, 0.3)
add(S.thud(), 20.9, 0.25, -0.4)
add(S.poof(), 26.12, 0.55); add(S.thud(), 29.95, 0.35, 0.3); add(S.tick(), 30.2, 0.2)
for k in range(int((36 - 29.4) / 0.2)): add(S.flap(), 29.4 + k * 0.2, 0.08, 0.4)
add(S.pling(), 34.6, 0.3)
bed = np.stack([L, R], 1).mean(1).copy()
add(voice, 0, 1.9)
act = vr > 0.01
print('Sprache RMS dB', round(20*np.log10(np.sqrt(((voice*1.9)[act]**2).mean())),1), ' Bett während Sprache dB', round(20*np.log10(np.sqrt((bed[act]**2).mean())),1))
mix = np.stack([L, R], 1)
mix[: S.n(0.02)] *= np.linspace(0, 1, S.n(0.02))[:, None]; mix[-S.n(0.6):] *= np.linspace(1, 0, S.n(0.6))[:, None]
out = ROOT / 'build'; out.mkdir(exist_ok=True)
sf.write(out / f'mix_{lang}.wav', (mix / max(1e-9, np.abs(mix).max()) * 0.7).astype(np.float32), S.SR, subtype='FLOAT')
print('ok', out / f'mix_{lang}.wav')

"""Tonmischung GRENZWALD Folge 5 – Erzähler + Musik + Atmosphären + Geräusche.
Aufruf: python3 folge_03/mix.py  ->  folge_03/roh/mix.wav
"""
import json, sys, os
import numpy as np
from scipy.io import wavfile
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'lib', 'sound'))
import sfx
import insel_sfx as S
import wald_sfx as WS
from sfx import SR, secs

TIM = json.load(open(os.path.join(HERE, 'timing.json')))
D = TIM['dauer']
N = secs(D)
mix = np.zeros((N, 2), np.float32)
amb = np.zeros((N, 2), np.float32)


def put(x, t, gain_db=0.0, buf=None, p=None):
    buf = mix if buf is None else buf
    x = sfx.stereo(x) if x.ndim == 1 else x
    if p is not None: x = x * np.array([[1 - max(0, p), 1 + min(0, p)]], np.float32)
    s = secs(t); e = min(N, s + len(x))
    if s < 0: x = x[-s:]; s = 0
    if e > s: buf[s:e] += x[: e - s] * 10 ** (gain_db / 20)


def region(x, a, b, gain_db=0.0, fade=0.25, buf=None):
    x = x if x.ndim == 2 else sfx.stereo(x); n = min(secs(b - a), len(x)); x = x[:n].copy()
    f = min(secs(fade), n // 2); ramp = np.linspace(0, 1, f)[:, None]
    x[:f] *= ramp; x[n - f:] *= ramp[::-1]
    put(x, a, gain_db, buf=amb if buf is None else buf)


def load(path):
    sr0, v = wavfile.read(os.path.join(HERE, path))
    v = v.astype(np.float32) / (32768.0 if v.dtype == np.int16 else 1.0)
    if v.ndim == 2: v = v.mean(1)
    return signal.resample_poly(v, SR, sr0).astype(np.float32)


def comp(v, target=-19):
    env = np.sqrt(signal.lfilter([0.002], [1, -0.998], v ** 2)) + 1e-5
    v = v * np.clip((env / 0.08) ** -0.3, 0.5, 2.5)
    sp = v[np.abs(v) > 0.01]
    return v * 10 ** ((target - sfx.rms_db(sp)) / 20)


# ---------------------------------------------------------------- Erzähler (ein Take, an Pausen geschnitten)
v = sfx.hp(load(TIM['stimme']), 75)
cuts = TIM['schnitt']
pts = [0.0] + [c for c, g in cuts] + [len(v) / SR]
voice = np.zeros(N, np.float32); shift = TIM['offset']
for i in range(len(pts) - 1):
    a, b = pts[i], pts[i + 1]
    seg = v[secs(a):secs(b)].copy(); f = secs(0.006)
    if len(seg) <= 2 * f:
        continue
    seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    s = secs(a + shift); voice[s:s + len(seg)] += seg[: max(0, min(len(seg), N - s))]
    if i < len(cuts): shift += cuts[i][1]
voice = comp(voice, -19)
b, a = signal.iirpeak(3000 / (SR / 2), 1.2); voice = voice + 0.18 * signal.lfilter(b, a, voice)
put(sfx.reverb(voice, 0.5, 0.06, seed=21, damp=6000), 0)

# Nebenstimme: Lena (natürlich, Waldhall, leicht von rechts)
for nb in TIM['neben']:
    dv = comp(sfx.hp(load(nb['datei']), 100), -19)
    put(sfx.reverb(dv, 0.7, 0.12, seed=31, damp=5000), nb['start'], 0, p=0.12)
    voice[secs(nb['start']):secs(nb['start']) + len(dv)] += dv[: max(0, N - secs(nb['start']))]  # fürs Ducking

# ---------------------------------------------------------------- Atmosphären
sir = WS.siren(3.2, seed=501)
region(sir * sfx.smooth_env(len(sir), [(0, 1.0), (1.5, 0.8), (3.2, 0.0)])[:, None], 0, 3.2, -26, fade=0.05)
region(WS.forest_amb(45.0, seed=502, birds=0.1), 2.6, 44.9, -38, fade=0.6)
fogw = sfx.lp(sfx.wind(32.0, seed=503, gust=0.3), 700)
region(fogw, 9.0, 41.0, -36, fade=2.0)
region(sfx.lp(sfx.wind(17.0, seed=504, gust=0.2), 400), 44.7, 61.6, -30, fade=0.6)   # dumpfe Nebelstille
region(sfx.drone(17.0, root=43.65, seed=505, dark=1.0), 44.7, 61.6, -36, fade=1.0)
region(WS.forest_amb(22.0, seed=506, birds=0.4), 61.3, 82.95, -36, fade=1.2)
region(WS.forest_amb(6.0, seed=507, birds=0.1), 82.95, D, -40, fade=0.4)

# ---------------------------------------------------------------- Geräusche
put(S.hit(), 0.25, -22)
for k in range(3): put(WS.click(500 + k, 2600), 0.6 + k * 0.85, -26)
put(sfx.sting(2.6, seed=51), 2.6, -26); put(sfx.heartbeat(92, 2.6), 2.7, -24)
put(sfx.fabric(0.8, 81), 5.6, -26)
put(sfx.reverse_whoosh(1.6, 82), 9.8, -30)
put(sfx.sub_hit(2.0, 46), 11.45, -20); put(S.hit(), 11.45, -26)
put(S.hit(), 15.53, -30)
put(WS.glitch(0.5, 83), 20.2, -26); put(sfx.sub_hit(1.4, 50), 20.2, -26)
put(sfx.sting(2.0, seed=52), 22.85, -26)
put(sfx.whoosh_riser(0.6), 23.2, -30)
for k in range(12): put(sfx.footstep('gras', 140 + k), 25.6 + k * 0.2, -24, p=0.15 * (-1) ** k)
region(WS.pant(2.4, 510, 7.0), 25.55, 27.95, -30)
for k in range(8): put(sfx.lp(sfx.footstep('wood', 150 + k), 1200) * 2.0, 28.3 + k * 0.42, -26, p=0.1)
put(sfx.creak(1.0, seed=84, pitch=1.2, rough=0.6), 30.9, -26); put(sfx.creak(0.8, seed=85, pitch=1.0, rough=0.7), 31.4, -30)
put(WS.whine(1.4, 511, 1050, 1.0), 32.3, -20, p=-0.1); put(WS.whine(0.8, 512, 950, 1.0), 33.7, -24, p=-0.1)
put(sfx.fabric(0.5, 86), 36.1, -22); put(S.hit(), 36.1, -28)
put(sfx.drip(87), 42.9, -26); put(sfx.drip(88), 43.4, -28); put(sfx.fabric(0.6, 89), 42.3, -28)
put(sfx.whoosh_riser(1.6, 90), 43.3, -24)
put(sfx.sub_hit(2.4, 42), 44.75, -18); put(S.hit(), 44.75, -24)
put(sfx.reverse_whoosh(1.0, 91), 48.2, -32)
put(sfx.heartbeat(110, 4.0), 52.0, -22)
put(sfx.lp(WS.bark(513, 480), 900) * 1.5, 57.25, -26, p=0.4); put(sfx.reverb(sfx.lp(WS.bark(514, 470), 700), 2.0, 0.7, seed=9), 57.7, -32, p=0.5)
put(sfx.wind(2.0, seed=515, gust=0.8), 61.2, -32)
for k in range(10): put(sfx.drip(520 + k), 63.5 + k * 0.32 + 0.1 * (k % 3), -24 - (k % 3) * 2, p=((k * 37) % 7 - 3) / 6)
region(WS.pant(2.8, 516, 4.5), 64.6, 67.4, -32)
put(WS.whine(0.4, 517, 1200, 0.0), 66.6, -30)
put(S.hit(), 67.45, -28)
put(sfx.sting(2.6, seed=53), 72.45, -22); put(sfx.glass_tone(3.5, 1180, 54), 72.45, -32)
put(sfx.whoosh_riser(1.8, 92), 74.2, -26)
put(sfx.glass_tone(4.0, 880, 55), 76.0, -30); put(S.pop(56, 600), 76.0, -32)
put(S.hit(), 80.75, -28)
put(S.hit(), 82.95, -22); put(sfx.sub_hit(2.0, 46), 82.95, -22)

# ---------------------------------------------------------------- Musik
SECTIONS = [
    (0.0, 5.35, 'dark', ['Dm']),
    (5.35, 15.5, 'suspense', ['Dm']),
    (15.5, 25.55, 'dark', ['Dm']),
    (25.55, 44.7, 'epic', ['Dm', 'Bb', 'C', 'A']),
    (44.7, 61.3, 'dark', ['Dm']),
    (61.3, 73.95, 'night', ['Dm', 'Bb', 'Gm', 'A']),
    (73.95, 82.95, 'emotional', ['Dm', 'Bb', 'F', 'A']),
    (82.95, D, 'suspense', ['Dm']),
]
st = S.music(D + 3, SECTIONS)
musik = sum(st[k][:N] * g for k, g in [('pad', 0.55), ('pluck', 0.42), ('bass', 0.55), ('perc', 0.5), ('drone', 0.6)])
curve = sfx.smooth_env(N, [(0, 0.6), (5.2, 0.7), (15.4, 0.7), (25.4, 0.8), (25.7, 1.0), (44.5, 1.0), (44.75, 0.2), (55.0, 0.3), (59.0, 0.05), (61.2, 0.05), (62.0, 0.55),
                           (72.3, 0.6), (72.45, 0.3), (73.9, 0.6), (74.2, 1.0), (82.8, 1.0), (83.0, 0.8), (D - 0.5, 0.6), (D, 0)])
musik = musik * curve[:, None]
sp = musik[np.abs(musik[:, 0]) > 1e-4]
musik *= 10 ** ((-35.5 - sfx.rms_db(sp)) / 20)
mix += musik

env = np.sqrt(signal.lfilter([0.0015], [1, -0.9985], voice ** 2))
duck = 1 - 0.35 * np.clip(env / 0.05, 0, 1)
mix += amb * duck[:, None]

f = secs(0.6); mix[-f:] *= np.linspace(1, 0, f)[:, None]
peak = np.abs(mix).max()
print('Peak vor Master', 20 * np.log10(peak))
wavfile.write(os.path.join(HERE, 'roh', 'mix.wav'), SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
print('mix.wav', D, 's')

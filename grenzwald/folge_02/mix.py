"""Tonmischung GRENZWALD Folge 2 – Erzähler + Musik + Atmosphären + Geräusche.
Aufruf: python3 folge_02/mix.py  ->  folge_02/roh/mix.wav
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
    seg = v[secs(a):secs(b)].copy(); f = secs(0.006); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    s = secs(a + shift); voice[s:s + len(seg)] += seg[: max(0, min(len(seg), N - s))]
    if i < len(cuts): shift += cuts[i][1]
voice = comp(voice, -19)
b, a = signal.iirpeak(3000 / (SR / 2), 1.2); voice = voice + 0.18 * signal.lfilter(b, a, voice)
put(sfx.reverb(voice, 0.5, 0.06, seed=21, damp=6000), 0)

# Nebenstimmen (in dieser Folge keine)
for nb in TIM['neben']:
    dv = comp(sfx.hp(load(nb['datei']), 120), -20)
    put(WS.robot(dv), nb['start'], 6.5)
    voice[secs(nb['start']):secs(nb['start']) + len(dv)] += dv[: max(0, N - secs(nb['start']))]  # fürs Ducking

# ---------------------------------------------------------------- Atmosphären
region(WS.forest_amb(18.0, seed=201, birds=0.6), 0, 17.9, -32, fade=0.6)
region(sfx.wind(18.0, seed=13, gust=0.4), 0, 17.9, -40)
riv = WS.river_amb(D - 13.6, seed=202)
renv = sfx.smooth_env(len(riv), [(0, 0.0), (1.0, 0.15), (2.9, 0.35), (4.1, 0.9), (6.4, 1.3), (11.1, 1.3), (11.3, 0.8), (69.0, 0.8), (73.0, 0.6), (74.8, 0.6), (75.0, 0.25), (D - 13.6, 0.25)])
region(riv * renv[:, None], 13.6, D, -27, fade=0.4)
region(WS.forest_amb(70.0, seed=203, birds=0.35), 17.7, 88.45, -36, fade=0.6)
region(WS.night_amb(3.8, seed=204), 88.4, D, -33, fade=0.3)

# ---------------------------------------------------------------- Geräusche
put(sfx.whoosh_riser(0.6), -0.1, -30)
put(S.hit(), 4.85, -28)
put(S.friction(0.6, seed=71, rate=30), 8.7, -30)
for t in (9.85, 11.45): put(S.pop(int(t * 10)), t, -26)
put(S.whoosh(0.4), 12.1, -30)
put(S.whoosh(0.5), 17.6, -30)
put(sfx.bubbles(1.4), 22.6, -26)
for t in (24.05, 24.35, 24.6): put(S.gulp(), t, -28)
put(WS.whine(1.0, 211, 950), 26.15, -22, p=-0.3)
put(WS.whine(0.7, 212, 1050), 27.05, -28, p=-0.3)
put(WS.whine(0.8, 213, 900), 28.25, -24, p=-0.4)
put(S.rustle(0.8, seed=21), 29.0, -30)
put(WS.whine(1.1, 214, 850), 31.4, -26)
put(WS.metal(231, 380, 0.8, 0.5), 34.4, -30)
put(S.hit(), 36.85, -26); put(WS.metal(232, 300, 1.2, 0.7), 36.85, -28)
put(WS.growl(1.3, 221), 38.75, -18)
put(WS.growl(0.9, 222), 40.0, -26)
for k, t in enumerate((44.0, 45.0, 45.8)): put(sfx.creak(0.9, seed=30 + k, pitch=1.6, rough=0.6), t, -30)
put(S.chatter(1.0, seed=11), 45.5, -40)
put(WS.metal(233, 520, 0.6, 0.6), 46.65, -26); put(WS.metal(234, 560, 0.6, 0.6), 47.95, -26)
put(sfx.creak(0.6, seed=40, pitch=1.8), 48.4, -28)
put(WS.metal(235, 260, 1.6, 1.5), 49.9, -16); put(sfx.sub_hit(1.4, 50), 49.9, -22)
put(WS.whine(0.6, 215, 1100, 0), 50.1, -28)
for k in range(5): put(sfx.footstep('gras', k + 20), 50.7 + k * 0.33, -36, p=0.4)
put(sfx.fabric(0.6, 50), 53.0, -26)
put(WS.chomp(251), 59.05, -26); put(WS.chomp(252), 59.55, -26)
put(WS.whine(1.2, 216, 700, -0.3), 61.0, -32)
put(S.whoosh(0.4), 66.75, -28); put(S.hit(), 66.95, -28)
region(WS.pant(3.0, 241), 67.2, 70.4, -30)
put(sfx.sting(2.4, seed=15), 72.9, -24)
put(WS.scratch(1.2, 163, 9), 74.4, -30)
put(sfx.sub_hit(1.8, 48), 77.8, -20); put(S.hit(), 77.8, -24)
put(S.hit(), 79.9, -28)
for t in (81.2, 81.7, 82.3): put(sfx.drip(int(t * 10)), t, -30)
put(WS.growl(2.2, 223), 83.1, -18)
put(sfx.heartbeat(80, 2.2), 84.9, -24)
put(WS.branch_snap(261), 87.3, -16); put(sfx.sub_hit(2.0, 45), 87.3, -20)
put(S.hit(), 88.5, -24)

# ---------------------------------------------------------------- Musik
SECTIONS = [
    (0.0, 8.5, 'dark', ['Dm']),
    (8.5, 17.7, 'night', ['Dm', 'Bb', 'Gm', 'A']),
    (17.7, 24.75, 'adventure', ['Dm', 'Bb', 'F', 'C']),
    (24.75, 50.55, 'suspense', ['Dm']),
    (50.55, 62.95, 'emotional', ['Dm', 'Bb', 'F', 'A']),
    (62.95, 70.6, 'calm', ['F', 'C', 'Bb', 'F']),
    (70.6, 83.0, 'dark', ['Dm']),
    (83.0, 88.45, 'suspense', ['Dm']),
    (88.45, D, 'dark', ['Dm']),
]
st = S.music(D + 3, SECTIONS)
musik = sum(st[k][:N] * g for k, g in [('pad', 0.55), ('pluck', 0.42), ('bass', 0.55), ('perc', 0.5), ('drone', 0.6)])
curve = sfx.smooth_env(N, [(0, 0.6), (8.4, 0.75), (17.6, 0.9), (24.7, 0.8), (24.9, 0.6), (43.5, 0.8), (49.8, 1.0), (49.95, 0.3), (50.5, 0.7), (62.9, 0.8),
                           (70.5, 0.8), (72.8, 0.9), (82.9, 0.9), (86.7, 1.0), (86.9, 0.0), (88.3, 0.0), (88.6, 1.0), (D - 0.5, 0.6), (D, 0)])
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

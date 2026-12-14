"""Tonmischung GRENZWALD Folge 3 – Erzähler + Musik + Atmosphären + Geräusche.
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
    seg = v[secs(a):secs(b)].copy(); f = secs(0.006); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    s = secs(a + shift); voice[s:s + len(seg)] += seg[: max(0, min(len(seg), N - s))]
    if i < len(cuts): shift += cuts[i][1]
voice = comp(voice, -19)
b, a = signal.iirpeak(3000 / (SR / 2), 1.2); voice = voice + 0.18 * signal.lfilter(b, a, voice)
put(sfx.reverb(voice, 0.5, 0.06, seed=21, damp=6000), 0)

# Nebenstimme: Lena (natürlich, etwas Waldhall, leicht von rechts)
for nb in TIM['neben']:
    dv = comp(sfx.hp(load(nb['datei']), 100), -19)
    put(sfx.reverb(dv, 0.7, 0.12, seed=31, damp=5000), nb['start'], 0, p=0.12)
    voice[secs(nb['start']):secs(nb['start']) + len(dv)] += dv[: max(0, N - secs(nb['start']))]  # fürs Ducking

# ---------------------------------------------------------------- Atmosphären
riv = WS.river_amb(17.0, seed=301)
region(riv * sfx.smooth_env(len(riv), [(0, 1.0), (14.0, 1.0), (17.0, 0.1)])[:, None], 0, 17.0, -28, fade=0.3)
region(WS.forest_amb(42.0, seed=302, birds=0.3), 14.8, 55.6, -36, fade=0.8)
region(sfx.wind(25.0, seed=303, gust=0.6), 55.6, 80.0, -38, fade=1.0)
region(WS.forest_amb(26.0, seed=304, birds=0.15), 55.6, 76.9, -40, fade=0.6)
region(S.fire_crackle(21.5, seed=305, size=0.5), 55.6, 76.9, -40, fade=0.8)
region(WS.forest_amb(12.0, seed=306, birds=0.0), 80.95, 88.45, -40, fade=0.4)
region(WS.night_amb(3.6, seed=307), 88.4, D, -34, fade=0.3)
region(WS.stick_hum(13.0, seed=308), 1.85, 14.8, -36, fade=0.3)
region(WS.stick_hum(2.6, seed=309), 7.5, 10.0, -26, fade=0.3)
region(WS.stick_hum(6.0, seed=310), 24.6, 30.6, -38, fade=0.5)

# ---------------------------------------------------------------- Geräusche
put(sfx.whoosh_riser(0.6), -0.1, -30)
put(sfx.heartbeat(88, 1.8), 0.1, -24)
put(sfx.sting(2.6, seed=31), 1.85, -22); put(S.hit(), 1.85, -24)
put(S.hit(), 3.6, -30)
put(sfx.whoosh_riser(1.4), 13.1, -28); put(S.hit(), 14.6, -24)
for k, t in enumerate((14.85, 15.2, 15.6, 15.95)): put(WS.bark(271 + k, 520 + k * 15), t, -15, p=-0.2)
for k in range(21): put(sfx.footstep('gras', 40 + k), 16.4 + k * 0.23, -28, p=0.15 * (-1) ** k)
region(WS.pant(5.5, 341, 5.5), 16.3, 21.8, -32)
put(WS.whine(0.7, 342, 1000, 0.6), 20.4, -28)
put(sfx.fabric(0.7, 61), 22.3, -26); put(WS.whine(0.5, 343, 1100, 0), 22.6, -32)
for k in range(7): put(sfx.lp(sfx.footstep('wood', 60 + k), 900) * 2.2, 24.75 + k * 0.6, -22, p=-0.2)
put(sfx.heartbeat(96, 2.4), 28.3, -22)
put(S.whoosh(0.4), 30.6, -30); put(WS.wire_twang(291, 190, 1.4), 31.0, -30)
put(S.rustle(1.4, seed=62), 34.9, -28); put(WS.wire_twang(292, 170, 1.0), 35.6, -34)
put(S.rustle(1.4, seed=63), 36.6, -28)
put(WS.tear(0.35, 301), 38.65, -18); put(WS.wire_twang(293, 150, 1.6), 38.65, -22); put(sfx.sub_hit(1.6, 50), 38.65, -20); put(S.hit(), 38.65, -24)
for k in range(8): put(sfx.footstep('gras', 80 + k), 41.5 + k * 0.23, -28, p=0.15 * (-1) ** k)
put(sfx.fabric(0.8, 64), 44.0, -28)
put(WS.tear(1.0, 302), 45.75, -22)
put(sfx.fabric(0.6, 65), 47.6, -24)
put(WS.stomach(1.4, 311), 49.75, -18)
put(WS.pant(0.6, 344, 9.0), 53.2, -28); put(WS.pant(0.5, 345, 9.0), 53.9, -30)
put(S.whoosh(0.5), 55.5, -30)
region(S.fire_crackle(2.0, seed=306, size=0.8), 57.9, 59.8, -30, fade=0.2)
put(sfx.fabric(1.2, 66), 59.85, -26)
put(S.hit(), 62.65, -28)
put(S.pop(65, 700), 65.45, -28)
for t in (67.65, 69.0, 70.2): put(WS.click(int(t * 10), 2400), t, -24); put(S.hit(), t, -32)
put(sfx.sting(2.4, seed=33), 71.35, -24)
put(sfx.wind(2.0, seed=320, gust=1.0), 74.4, -32)
put(WS.growl(1.4, 346), 77.0, -30)
put(WS.arrow_fly(0.6, 321), 79.55, -12)
put(WS.arrow_thunk(331), 80.95, -12); put(sfx.sub_hit(1.8, 48), 80.95, -18)
put(sfx.heartbeat(110, 3.0), 82.2, -22)
put(sfx.creak(1.6, seed=70, pitch=1.4, rough=0.3), 84.0, -30, p=0.2)
put(S.hit(), 88.5, -24)

# ---------------------------------------------------------------- Musik
SECTIONS = [
    (0.0, 14.8, 'dark', ['Dm']),
    (14.8, 30.6, 'epic', ['Dm', 'Bb', 'C', 'A']),
    (30.6, 41.4, 'suspense', ['Dm']),
    (41.4, 52.9, 'emotional', ['Dm', 'Bb', 'F', 'A']),
    (52.9, 62.6, 'night', ['Dm', 'Bb', 'Gm', 'A']),
    (62.6, 76.9, 'suspense', ['Dm']),
    (76.9, 84.05, 'dark', ['Dm']),
    (84.05, 88.45, 'suspense', ['Dm']),
    (88.45, D, 'dark', ['Dm']),
]
st = S.music(D + 3, SECTIONS)
musik = sum(st[k][:N] * g for k, g in [('pad', 0.55), ('pluck', 0.42), ('bass', 0.55), ('perc', 0.5), ('drone', 0.6)])
curve = sfx.smooth_env(N, [(0, 0.6), (14.6, 0.7), (14.9, 1.0), (30.4, 0.9), (30.7, 0.6), (38.5, 0.9), (38.65, 0.2), (39.5, 0.6), (41.4, 0.7), (52.8, 0.7),
                           (62.6, 0.75), (71.3, 0.9), (76.7, 0.8), (77.0, 0.05), (80.9, 0.05), (81.2, 0.7), (84.0, 0.8), (88.3, 0.9), (88.6, 1.0), (D - 0.5, 0.6), (D, 0)])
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

"""Tonmischung GRENZWALD Folge 1 – Erzähler + Drohnenstimme + Musik + Atmosphären + Geräusche.
Aufruf: python3 folge_01/mix.py  ->  folge_01/roh/mix.wav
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

# Drohnenstimme (verfremdet)
for nb in TIM['neben']:
    dv = comp(sfx.hp(load(nb['datei']), 120), -20)
    put(WS.robot(dv), nb['start'], 6.5)
    voice[secs(nb['start']):secs(nb['start']) + len(dv)] += dv[: max(0, N - secs(nb['start']))]  # fürs Ducking

# ---------------------------------------------------------------- Atmosphären
region(WS.forest_amb(51.0, seed=101, birds=0.45), 0, 51.0, -30, fade=0.6)
region(WS.night_amb(D - 50.4, seed=111), 50.4, 73.3, -30, fade=0.8)
region(WS.forest_amb(13.8, seed=102, birds=0.9), 72.9, 86.7, -32, fade=0.8)
region(sfx.wind(13.8, seed=12, gust=0.6), 72.9, 86.7, -38)
region(WS.night_amb(4.2, seed=112), 86.4, D, -31, fade=0.4)
region(S.fire_crackle(19.5, size=0.9), 52.0, 71.35, -29, fade=0.4)
region(S.fire_crackle(1.8, size=0.3), 71.35, 73.05, -36)

# ---------------------------------------------------------------- Geräusche
put(sfx.whoosh_riser(0.6), -0.1, -30)
put(S.rustle(0.8, seed=3), 0.6, -30)
put(sfx.fabric(0.6, 31), 2.7, -26); put(S.hit(), 4.2, -28)
put(S.whoosh(0.35), 7.6, -26); put(sfx.sub_hit(1.6, 50), 7.85, -20); put(S.hit(), 7.85, -24)
put(S.rustle(0.9, seed=5), 9.0, -28); put(sfx.fabric(0.5, 32), 9.3, -28)
put(WS.glitch(0.5, 171), 12.1, -30); put(WS.phone_on(), 12.85, -26)
for k, t in enumerate((14.65, 14.83, 15.01, 15.19)): put(WS.click(150 + k, 2600), t, -30)
for t in (15.45, 15.7): put(S.buzz(), t, -32)
put(S.hit(), 16.05, -26)
put(WS.glitch(0.45, 172), 18.3, -24); put(sfx.sub_hit(1.4, 45), 18.35, -24)
put(S.friction(0.6, seed=70, rate=30), 19.7, -30)  # Reißverschluss
for t in (21.0, 21.9, 22.2, 22.95, 24.0): put(S.pop(int(t * 10)), t, -26)
put(S.thud(f=110, d=0.3), 24.05, -30)
for k in range(5): put(sfx.fabric(0.3, 40 + k), 28.0 + k * 0.33, -27)
put(S.chatter(1.2, seed=9), 28.2, -40)
put(S.buzz(), 30.15, -28); put(S.buzz(), 31.35, -28)
for k in range(3): put(sfx.footstep('gras', k), 32.4 + k * 0.38, -30)
for k in range(10): put(sfx.footstep('gras', k + 5), 33.45 + k * 0.35, -32)
put(S.whoosh(0.4), 38.5, -28)
put(S.hit(), 40.05, -22); put(sfx.sting(2.2), 40.1, -24)
put(S.hit(), 41.45, -30); put(S.hit(), 42.55, -30)
put(WS.scratch(0.5, 161, 3), 45.35, -28); put(sfx.sub_hit(1.4, 55), 45.35, -24)
put(sfx.whoosh_riser(1.8), 46.4, -30); put(sfx.sub_hit(2.2, 42), 48.15, -20)
put(S.whoosh(0.6, up=False), 50.6, -28)
put(WS.click(151, 2200), 51.85, -24); put(WS.click(152, 2400), 52.05, -24); put(S.ignite(1.2), 52.05, -24)
put(S.crack(), 53.6, -34)
put(S.hit(), 54.75, -24)
hum = WS.drone_hum(15.6, approach=(0.0, 1.0))
env = sfx.smooth_env(len(hum), [(0, 0.0), (1.0, 0.25), (3.4, 0.45), (5.0, 0.8), (13.4, 0.8), (14.0, 0.6), (15.6, 0.0)])
put(hum * env[:, None], 55.7, -24)
put(WS.click(153, 4200), 57.75, -30); put(S.hit(), 59.15, -22)
put(WS.scan(2.2), 62.95, -26)
put(sfx.sub_hit(2.0, 48), 68.32, -22)
put(S.whoosh(0.8), 69.2, -30)
put(sfx.heartbeat(58, 2.4), 71.4, -32)
put(S.whoosh(0.5), 74.5, -30)
put(S.hit(), 77.65, -26); put(S.hit(), 78.85, -30); put(sfx.sub_hit(1.8, 50), 80.55, -22)
put(sfx.heartbeat(72, 2.0), 83.25, -24)
put(WS.scratch(0.75, 162, 6), 85.15, -24); put(sfx.sting(2.8, seed=14), 85.2, -22)
put(WS.glitch(0.55, 173), 85.95, -26)
put(S.hit(), 86.6, -24)

# ---------------------------------------------------------------- Musik
SECTIONS = [
    (0.0, 8.9, 'dark', ['Dm']),
    (8.9, 32.25, 'night', ['Dm', 'Bb', 'Gm', 'A']),
    (32.25, 40.0, 'adventure', ['Dm', 'Bb', 'F', 'C']),
    (40.0, 50.7, 'suspense', ['Dm']),
    (50.7, 54.75, 'calm', ['F', 'C', 'Bb', 'F']),
    (54.75, 73.05, 'suspense', ['Dm']),
    (73.05, 83.2, 'emotional', ['Dm', 'Bb', 'F', 'A']),
    (83.2, D, 'dark', ['Dm']),
]
st = S.music(D + 3, SECTIONS)
musik = sum(st[k][:N] * g for k, g in [('pad', 0.55), ('pluck', 0.42), ('bass', 0.55), ('perc', 0.5), ('drone', 0.6)])
curve = sfx.smooth_env(N, [(0, 0.6), (8.8, 0.8), (32.2, 0.9), (40.0, 1.0), (50.6, 0.9), (54.7, 0.9), (54.8, 0.0), (56.5, 0.0), (58.0, 0.7),
                           (65.2, 0.7), (65.6, 0.25), (69.2, 0.25), (69.8, 0.7), (72.9, 0.6), (73.2, 0.9), (83.1, 0.9), (83.3, 0.5), (85.1, 0.7),
                           (86.5, 1.0), (D - 0.5, 0.6), (D, 0)])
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

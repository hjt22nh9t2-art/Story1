"""Tonmischung GRENZWALD Folge 4 – Erzähler + Musik + Atmosphären + Geräusche.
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

# Nebenstimmen: Lena (natürlich, Waldhall, leicht von rechts) und LUMEN-Lautsprecher (verfremdet, mit Echo vom zweiten Mast)
for nb in TIM['neben']:
    if nb.get('flag') == 2:
        dv = comp(sfx.hp(load(nb['datei']), 120), -20)
        rv = WS.robot(dv)
        put(rv, nb['start'], 5.5)
        put(sfx.lp(rv if rv.ndim == 1 else rv.mean(1), 2200), nb['start'] + 0.42, -1.0, p=-0.35)  # Echo
    else:
        dv = comp(sfx.hp(load(nb['datei']), 100), -19)
        put(sfx.reverb(dv, 0.7, 0.12, seed=31, damp=5000), nb['start'], 0, p=0.12)
    voice[secs(nb['start']):secs(nb['start']) + len(dv)] += dv[: max(0, N - secs(nb['start']))]  # fürs Ducking

# ---------------------------------------------------------------- Atmosphären
region(WS.forest_amb(73.0, seed=401, birds=0.35), 0, 72.6, -36, fade=0.6)
region(sfx.wind(14.0, seed=402, gust=0.4), 29.1, 42.9, -40, fade=1.0)
region(WS.forest_amb(14.0, seed=403, birds=0.0), 72.4, D, -40, fade=0.4)
region(sfx.wind(5.0, seed=404, gust=0.8), 81.5, D, -32, fade=0.8)
region(WS.siren(9.3, seed=405), 72.45, 81.75, -24, fade=0.3)

# ---------------------------------------------------------------- Geräusche
put(sfx.whoosh_riser(0.5), -0.1, -30); put(S.hit(), 0.25, -22)
put(sfx.creak(1.2, seed=71, pitch=1.8, rough=0.2), 0.4, -32, p=0.2)  # gespannte Sehne
put(sfx.heartbeat(100, 4.6), 0.3, -24)
put(S.hit(), 4.25, -28)
put(sfx.fabric(0.8, 71), 5.6, -28)
put(WS.growl(1.5, 421), 7.25, -22, p=-0.15)
put(WS.whine(0.5, 422, 1000, 0.3), 9.0, -32)
put(S.hit(), 12.85, -28); put(sfx.sub_hit(1.2, 52), 12.85, -26)
put(sfx.creak(0.9, seed=72, pitch=1.6, rough=0.2), 15.9, -30, p=0.2)  # Bogen entspannt
for k in range(7): put(sfx.footstep('gras', 120 + k), 21.95 + k * 0.25, -28, p=0.15 * (-1) ** k)
region(WS.pant(1.8, 423, 5.0), 21.9, 23.6, -34)
put(S.whoosh(0.4), 24.3, -30); put(sfx.fabric(0.4, 72), 25.0, -26)
for k in range(5): put(WS.chomp(430 + k), 26.15 + k * 0.24, -24)
for k in range(5): put(WS.chomp(440 + k), 27.55 + k * 0.28, -28, p=-0.2)
put(S.hit(), 29.15, -26)
put(sfx.sting(2.6, seed=41), 30.45, -28)
put(S.hit(), 33.75, -30)
put(sfx.sting(2.4, seed=42), 37.45, -22); put(sfx.sub_hit(1.8, 48), 37.45, -20)
put(sfx.heartbeat(128, 3.0), 41.4, -20)
for k in range(15): put(WS.dig(450 + k), 44.4 + k * 0.32, -22, p=0.25 * (-1) ** k)
put(sfx.sub_hit(1.6, 45), 49.25, -20); put(S.hit(), 49.25, -26)
put(S.hit(), 50.45, -26)
put(sfx.fabric(0.9, 73), 53.2, -24)
put(sfx.page_turn(74, 0.6), 53.6, -24)
put(sfx.reverse_whoosh(0.8, 75), 58.5, -32)
put(sfx.glass_tone(4.0, 1180, 76), 59.25, -34)
put(S.hit(), 65.77, -30)
put(sfx.sting(2.0, seed=43), 71.25, -30)
for k in range(9): put(S.rustle(0.4, seed=460 + k), 72.8 + k * 0.08, -30, p=(k % 3 - 1) * 0.4)  # Vögel fliegen auf
put(S.hit(), 72.45, -22)
put(WS.whine(1.2, 470, 950, 1.0), 75.4, -24)
put(sfx.sub_hit(2.0, 46), 76.65, -24)
for k in range(5): put(WS.glitch(0.3, 480 + k), 78.9 + k * 0.55, -32)
put(sfx.heartbeat(120, 2.6), 79.0, -24)
put(S.hit(), 81.5, -20); put(sfx.sub_hit(2.2, 44), 81.5, -20)

# ---------------------------------------------------------------- Musik
SECTIONS = [
    (0.0, 18.4, 'suspense', ['Dm']),
    (18.4, 29.1, 'night', ['Dm', 'Bb', 'Gm', 'A']),
    (29.1, 42.9, 'dark', ['Dm']),
    (42.9, 55.3, 'suspense', ['Dm']),
    (55.3, 72.35, 'emotional', ['Dm', 'Bb', 'F', 'A']),
    (72.35, 81.5, 'dark', ['Dm']),
    (81.5, D, 'suspense', ['Dm']),
]
st = S.music(D + 3, SECTIONS)
musik = sum(st[k][:N] * g for k, g in [('pad', 0.55), ('pluck', 0.42), ('bass', 0.55), ('perc', 0.5), ('drone', 0.6)])
curve = sfx.smooth_env(N, [(0, 0.6), (13.4, 0.7), (18.4, 0.6), (29.0, 0.6), (29.2, 0.8), (37.3, 0.9), (37.45, 0.25), (38.5, 0.7), (49.1, 0.8), (49.25, 0.1),
                           (50.4, 0.6), (55.3, 0.85), (64.0, 0.9), (71.0, 0.7), (72.3, 0.6), (72.45, 0.15), (78.7, 0.15), (78.85, 0.05), (81.4, 0.05), (81.6, 1.0), (D - 0.5, 0.6), (D, 0)])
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

"""Tonmischung GRENZWALD Folge 5 – Erzähler + Musik + Atmosphären + Geräusche.
Aufruf: python3 folge_05/mix.py  ->  folge_05/roh/mix.wav  (FINALE)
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

# Nebenstimmen: Lena (Waldhall, leicht rechts), Mia (sanfter Hall, leicht links)
for nb in TIM['neben']:
    dv = comp(sfx.hp(load(nb['datei']), 100), -19)
    if 'mia' in nb['datei']:
        put(sfx.reverb(dv, 1.1, 0.16, seed=33, damp=4500), nb['start'], 0.5, p=-0.1)
    else:
        put(sfx.reverb(dv, 0.7, 0.12, seed=31, damp=5000), nb['start'], 0, p=0.12)
    voice[secs(nb['start']):secs(nb['start']) + len(dv)] += dv[: max(0, N - secs(nb['start']))]  # fürs Ducking

# ---------------------------------------------------------------- Atmosphären
sir = WS.siren(3.0, seed=601)
region(sir * sfx.smooth_env(len(sir), [(0, 0.9), (1.4, 0.6), (3.0, 0.0)])[:, None], 0, 3.0, -28, fade=0.05)
region(WS.forest_amb(26.0, seed=602, birds=0.15), 1.2, 25.0, -38, fade=0.6)
region(sfx.lp(sfx.wind(22.0, seed=603, gust=0.4), 700), 4.6, 26.0, -34, fade=2.0)       # Nebelwand
region(sfx.lp(sfx.wind(5.0, seed=604, gust=0.1), 300), 23.9, 28.4, -32, fade=0.4)       # Whiteout: dumpfe Stille
region(WS.forest_amb(18.0, seed=605, birds=0.25), 28.0, 45.9, -38, fade=1.0)
region(WS.forest_amb(30.0, seed=606, birds=0.1), 45.6, 75.3, -38, fade=0.6)             # Zaun
region(sfx.lp(sfx.wind(30.0, seed=607, gust=0.2), 900), 45.6, 75.3, -38, fade=1.0)
region(WS.stick_hum(9.0, seed=608), 48.8, 57.6, -40, fade=0.8)                           # Wächterstab
region(WS.forest_amb(16.0, seed=609, birds=0.8), 74.9, D, -34, fade=1.2)                # draußen
region(sfx.wind(16.0, seed=610, gust=0.3), 74.9, D, -40, fade=1.5)

# ---------------------------------------------------------------- Geräusche
put(S.hit(), 0.2, -22)
for k in range(2): put(WS.click(700 + k, 2600), 0.55 + k * 0.5, -26)
put(sfx.sting(2.4, seed=61), 1.55, -26)
put(sfx.reverse_whoosh(1.4, 62), 3.5, -28)
put(sfx.sub_hit(2.2, 44), 4.85, -22); put(sfx.drone(4.0, root=43.65, seed=63, dark=1.0), 4.85, -32)
put(sfx.whoosh_riser(1.2, 64), 7.0, -28)
put(WS.glitch(0.5, 65), 12.75, -24); put(sfx.sub_hit(1.4, 50), 12.75, -26)
put(S.hit(), 14.25, -26)
for k in range(9): put(sfx.footstep('gras', 160 + k), 16.4 + k * 0.18, -24, p=0.15 * (-1) ** k)
region(WS.pant(1.6, 611, 7.0), 16.35, 17.95, -30)
for k in range(5): put(sfx.creak(0.35, seed=170 + k, pitch=1.3, rough=0.6), 17.2 + k * 0.17, -32)
put(WS.whine(1.2, 612, 1000, 1.0), 18.2, -22, p=-0.1)
put(sfx.reverse_whoosh(1.6, 66), 22.6, -26)
put(sfx.sub_hit(2.6, 40), 23.95, -18); put(S.hit(), 23.95, -24)
put(WS.whine(0.6, 613, 1150, 1.0), 25.0, -30)
put(sfx.heartbeat(70, 2.2), 25.9, -26)
for k in range(5): put(sfx.drip(620 + k), 28.6 + k * 0.4, -26 - (k % 2) * 3, p=((k * 37) % 7 - 3) / 6)
put(WS.whine(0.7, 614, 1250, 0.0), 30.5, -28)
put(sfx.fabric(0.5, 67), 32.0, -24)
put(sfx.sting(2.6, seed=68), 37.05, -22); put(sfx.glass_tone(3.5, 1180, 69), 37.05, -30)
put(sfx.whoosh_riser(1.0, 70), 36.8, -30)
put(sfx.glass_tone(5.0, 880, 71), 38.0, -32); put(sfx.glass_tone(4.0, 1320, 72), 41.5, -34)
put(sfx.page_turn(73, 0.6), 43.3, -30)
put(WS.bark(615, 520), 45.85, -26, p=-0.1)
for k in range(14): put(sfx.footstep('gras', 180 + k), 46.0 + k * 0.19, -25, p=0.15 * (-1) ** k)
region(WS.pant(2.6, 616, 6.5), 46.0, 48.6, -32)
put(sfx.sub_hit(1.8, 48), 48.85, -24); put(WS.metal(617, 300, 1.4, 0.3), 48.9, -36)
put(S.hit(), 50.75, -30)
put(sfx.fabric(0.5, 74), 54.2, -26)
put(sfx.heartbeat(96, 3.0), 55.0, -24)
put(sfx.whoosh_riser(0.8, 75), 57.2, -28); put(sfx.fabric(0.7, 76), 57.85, -24); put(S.hit(), 58.0, -24)
put(sfx.sub_hit(2.0, 46), 58.55, -24)
put(sfx.fabric(0.5, 77), 62.4, -26)
put(sfx.glass_tone(4.5, 990, 78), 63.9, -30)
put(S.pop(79, 700), 66.65, -34)
put(WS.click(720, 1800), 69.4, -22); put(WS.click(721, 2400), 69.6, -24)
put(sfx.glass_tone(0.8, 1760, 80), 69.65, -30)                                            # Leser: grün
put(sfx.latch(81), 70.4, -22); put(WS.metal(618, 260, 1.8, 0.6), 70.5, -28)
region(sfx.bp(sfx.noise(1.6, 82), 200, 1200), 70.6, 72.0, -34, fade=0.2, buf=mix)        # Torschlitten
put(WS.tear(0.4, 619), 72.85, -22); put(WS.click(722, 3000), 72.85, -24)
for k in range(10): put(sfx.footstep('gras', 200 + k), 73.95 + k * 0.28, -28, p=0.1 * (-1) ** k)
put(sfx.whoosh_riser(1.4, 83), 75.8, -28)
put(sfx.glass_tone(4.0, 880, 84), 77.15, -30)
put(S.hit(), 80.25, -24); put(sfx.sub_hit(2.0, 46), 80.25, -24)
put(S.hit(), 85.3, -22); put(sfx.glass_tone(4.5, 1180, 85), 85.3, -30)

# ---------------------------------------------------------------- Musik
SECTIONS = [
    (0.0, 9.1, 'dark', ['Dm']),
    (9.1, 23.95, 'suspense', ['Dm']),
    (23.95, 30.3, 'dark', ['Dm']),
    (30.3, 37.8, 'night', ['Dm', 'Bb', 'Gm', 'A']),
    (37.8, 45.8, 'emotional', ['Dm', 'Bb', 'F', 'A']),
    (45.8, 57.1, 'epic', ['Dm', 'Bb', 'C', 'A']),
    (57.1, 64.1, 'suspense', ['Dm']),
    (64.1, 75.1, 'emotional', ['F', 'C', 'Dm', 'Bb']),
    (75.1, D, 'epic', ['F', 'C', 'Dm', 'Bb']),
]
st = S.music(D + 3, SECTIONS)
musik = sum(st[k][:N] * g for k, g in [('pad', 0.55), ('pluck', 0.42), ('bass', 0.55), ('perc', 0.5), ('drone', 0.6)])
curve = sfx.smooth_env(N, [(0, 0.6), (9.0, 0.7), (23.8, 0.8), (24.0, 0.15), (28.2, 0.15), (30.3, 0.55), (37.0, 0.6), (37.8, 0.8),
                           (45.7, 0.8), (45.9, 1.0), (56.9, 0.9), (57.2, 0.4), (63.9, 0.3), (64.3, 0.75), (74.9, 0.8),
                           (75.2, 1.0), (85.1, 1.0), (85.4, 0.85), (D - 0.5, 0.7), (D, 0)])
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

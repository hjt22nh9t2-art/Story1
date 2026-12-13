"""Tonmischung Video 1 – Stimme + alter Mann + Musik + Atmosphären + Geräusche.
Aufruf: python3 video_01/mix.py  ->  video_01/roh/mix.wav
"""
import json, sys, os
import numpy as np
from scipy.io import wavfile
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'lib', 'sound'))
import sfx
import insel_sfx as S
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
    """Atmosphäre x im Bereich a..b mit Ein-/Ausblendung"""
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


# ---------------------------------------------------------------- Stimme (ein Take, an Pausen geschnitten)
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
# Präsenz: leichte Anhebung um 3 kHz
b, a = signal.iirpeak(3000 / (SR / 2), 1.2); voice = voice + 0.18 * signal.lfilter(b, a, voice)
voice_st = sfx.reverb(voice, 0.5, 0.06, seed=21, damp=6000)
put(voice_st, 0)

old = sfx.hp(load(TIM['alter']), 90)
old = comp(old, -21)
put(sfx.reverb(old, 1.2, 0.18, seed=22, damp=4000), TIM['alter_start'])

# ---------------------------------------------------------------- Atmosphären
BEACH = [(0, 5.0), (6.8, 15.3), (17.4, 25.15), (36.15, 38.9), (41.0, 50.55), (96.6, 104.8)]
for a, b in BEACH:
    region(sfx.waves(b - a + 0.1, seed=int(a * 10)), a, b, -31)
    region(sfx.wind(b - a + 0.1, seed=int(a * 10) + 1, gust=0.5), a, b, -40)
region(sfx.waves(2.5, seed=5, period=2.0), 12.95, 15.3, -27)
region(S.heat_whine(2.2), 15.3, 17.4, -30)
region(S.jungle_amb(2.0, seed=3), 5.0, 6.8, -30)
for a, b in [(54.85, 64.45), (69.75, 80.2)]:
    region(S.jungle_amb(b - a + 0.1, seed=int(a)), a, b, -30)
for a, b in [(25.15, 27.9), (64.45, 69.75), (80.2, 84.6), (104.8, D)]:
    region(S.crickets(b - a + 0.1, seed=int(a)), a, b, -36)
region(sfx.wind(2.8, seed=9, gust=1.2), 25.15, 27.9, -33)
region(S.rain(2.2, heavy=1.0), 38.9, 41.0, -24)
region(sfx.wind(2.2, seed=19, gust=2.0), 38.9, 41.0, -24)
region(S.fire_crackle(1.5, size=1.2), 34.6, 36.15, -27)
region(S.fire_crackle(2.2), 64.45, 66.55, -30)
region(S.fire_crackle(1.9), 80.2, 82.0, -30)
region(S.fire_crackle(5.4, size=2.0), 91.45, 96.6, -24)
region(sfx.wind(4.5, seed=29, gust=0.8), 84.6, 89.05, -36)
region(sfx.waves(2.2, seed=41), 101.45, 103.75, -29)
region(sfx.boat_engine(8.0), 96.6, 104.8, -30, fade=0.6)
region(S.slosh(3.6), 42.45, 46.05, -30)

# ---------------------------------------------------------------- Geräusche
put(sfx.whoosh_riser(0.5), -0.1, -30)
for t in (2.8, 13.8, 41.6, 47.0): put(sfx.gull(int(t)), t, -34, p=0.4)
put(S.rustle(0.9), 5.6, -28); put(S.hit(), 5.75, -30)
for c in [8.55, 25.15, 36.15, 42.45, 48.5, 69.75, 84.6, 96.6]:
    put(S.whoosh(0.35), c - 0.2, -24); put(sfx.sub_hit(1.4, 50), c + 0.1, -22)
put(S.hit(), 48.6, -26)
for t in (9.8, 10.9, 11.9): put(S.pop(), t, -24); put(S.buzz(), t + 0.2, -30)
for k in range(3): put(S.splash(70 + k, 0.6), 13.3 + k * 0.65, -30, p=(-0.5 if k % 2 else 0.5))
put(S.slosh(1.0), 17.45, -28); put(S.hit(), 18.35, -24)
for k in range(4): put(sfx.fabric(0.35, 31 + k), 19.5 + k * 0.4, -26)
put(S.thud(f=80), 21.95, -18); put(S.crack(), 22.18, -22); put(S.splash(81, 0.5), 22.2, -28)
for t in (23.25, 23.65, 24.05): put(S.gulp(), t, -26)
put(S.chatter(2.2), 25.6, -32)
region(S.friction(2.9), 27.9, 30.75, -26, fade=0.05)
region(S.friction(1.2, seed=67, rate=16), 30.75, 31.95, -27, fade=0.05)
region(S.fire_crackle(2.9, size=0.3), 31.95, 34.85, -32)
put(S.pop(73, 1800), 33.4, -30); put(S.ignite(1.2), 34.4, -22); put(S.ignite(1.6, seed=3), 34.85, -20)
for k in range(5): put(S.rustle(0.4, seed=k), 37.2 + k * 0.35, -32)
put(S.thunder(63), 39.33, -18); put(S.thunder(64), 40.03, -20)
put(S.whoosh(0.6, up=False), 39.6, -24)
put(S.splash(90, 1.3), 45.25, -20)
for k in range(6): put(S.step_sand(k), 48.6 + k * 0.22, -28)
put(S.hit(), 51.3, -22)
put(sfx.sting(2.4), 52.95, -22)
for k in range(7): put(S.rustle(0.3, seed=k + 10), 55.0 + k * 0.28, -32)
put(sfx.whoosh_riser(2.6), 58.45, -32); put(S.hit(), 63.05, -22)
put(S.whoosh(0.4), 65.5, -24); put(S.rustle(0.6, seed=40), 65.6, -26)
put(sfx.heartbeat(60, 3.4), 66.4, -22)
put(sfx.sting(2.2, seed=12), 67.9, -26)
put(sfx.creak(1.6, seed=21, pitch=1.3), 70.6, -30)
put(sfx.creak(1.8, seed=22, pitch=0.9, rough=0.6), 73.0, -32)
put(S.hit(), 74.7, -26)
put(sfx.creak(2.0, seed=23, pitch=0.8, rough=0.5), 76.5, -36)
for k in range(10): put(sfx.footstep('gras', k), 84.8 + k * 0.42, -32)
put(S.horn(2.0), 90.2, -32)
put(S.ignite(2.0, seed=8), 91.45, -16); put(sfx.sub_hit(2.0, 45), 91.45, -24)
put(S.horn(2.6), 94.05, -22)
put(S.whoosh(0.5), 96.3, -26)
put(S.whoosh(0.5, up=False), 104.6, -28)
put(sfx.sting(3.2, seed=14), 104.85, -20)
put(S.hit(), 106.3, -26)

# ---------------------------------------------------------------- Musik
SECTIONS = [
    (0.0, 8.55, 'dark', ['Dm']),
    (8.55, 25.15, 'adventure', ['Dm', 'Bb', 'F', 'C']),
    (25.15, 36.15, 'night', ['Dm', 'Bb', 'Gm', 'A']),
    (36.15, 48.5, 'adventure', ['Dm', 'Bb', 'F', 'C']),
    (48.5, 69.75, 'suspense', ['Dm']),
    (69.75, 84.6, 'emotional', ['Dm', 'Bb', 'F', 'A']),
    (84.6, 98.0, 'epic', ['F', 'C', 'Dm', 'Bb']),
    (98.0, 104.8, 'calm', ['F', 'C', 'Bb', 'F']),
    (104.8, D, 'dark', ['Dm']),
]
st = S.music(D + 3, SECTIONS)
musik = sum(st[k][:N] * g for k, g in [('pad', 0.55), ('pluck', 0.42), ('bass', 0.55), ('perc', 0.5), ('drone', 0.6)])
# Lautstärke-Kurve: leise unter der Stimme, Sturm/Feuer kurz zurück, Abriss bei „sitzt neben dir“
curve = sfx.smooth_env(N, [(0, 0.6), (8.5, 0.8), (38.8, 0.8), (39.0, 0.4), (41.0, 0.4), (41.3, 0.8), (48.4, 0.8), (48.6, 1.0),
                           (84.5, 0.9), (91.4, 1.0), (96.5, 1.15), (104.75, 1.0), (104.85, 0.0), (105.6, 0.0), (106.5, 0.7), (D - 0.5, 0.5), (D, 0)])
musik = musik * curve[:, None]
sp = musik[np.abs(musik[:, 0]) > 1e-4]
musik *= 10 ** ((-35.5 - sfx.rms_db(sp)) / 20)
mix += musik

# Ducking der Atmosphären unter der Stimme (sanft)
env = np.sqrt(signal.lfilter([0.0015], [1, -0.9985], voice ** 2))
duck = 1 - 0.35 * np.clip(env / 0.05, 0, 1)
mix += amb * duck[:, None]

# Ausblendung am Ende
f = secs(0.6); mix[-f:] *= np.linspace(1, 0, f)[:, None]
peak = np.abs(mix).max()
print('Peak vor Master', 20 * np.log10(peak))
wavfile.write(os.path.join(HERE, 'roh', 'mix.wav'), SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
print('mix.wav', D, 's')

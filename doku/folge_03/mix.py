"""Tonmischung Folge 3 „Kleopatra“: Sprecher + prozedurale Musik + Atmos + Effekte.
Aufruf: python3 folge_03/mix.py  ->  folge_03/roh/mix.wav
Keine Möwen, keine synthetische Menschenmenge / kein Gemurmel (Wunsch aus Folge 2).
"""
import json, os, sys
import numpy as np
from scipy.io import wavfile
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'assets'))
import sfx
from sfx import SR, secs, lp, hp, bp, reverb, stereo, pan, set_rms, rms_db, smooth_env
import music as mu
from music import hz

D = 103.2
N = secs(D)
mus = np.zeros((N, 2), np.float32)   # Musik-Bus (wird unter der Stimme abgesenkt)
fx = np.zeros((N, 2), np.float32)    # Effekte + Atmos


def put(bus, x, t, db=0.0, p=0.0):
    x = (pan(x, p) if p else stereo(x)) if x.ndim == 1 else x
    s = secs(t); e = min(N, s + len(x))
    if e > s and s >= 0: bus[s:e] += x[: e - s] * 10 ** (db / 20)


def S(x):
    return stereo(x) if x.ndim == 1 else x


def mask(intervals, fade=0.15):
    m = np.zeros(N, np.float32)
    for a, b in intervals: m[secs(a):secs(b)] = 1
    k = secs(fade); m = np.convolve(m, np.ones(k) / k, 'same').astype(np.float32)
    return m[:, None]


CH = {'Dm': ['D', 'F', 'A'], 'Bb': ['Bb', 'D', 'F'], 'F': ['F', 'A', 'C'], 'C': ['C', 'E', 'G'], 'Gm': ['G', 'Bb', 'D'],
      'A': ['A', 'C#', 'E'], 'E': ['E', 'G#', 'B'], 'Em': ['E', 'G', 'B'], 'Am': ['A', 'C', 'E'], 'Eb': ['Eb', 'G', 'Bb'], 'D': ['D', 'F#', 'A'], 'G': ['G', 'B', 'D'], 'Fm': ['F', 'Ab', 'C'], 'Ab': ['Ab', 'C', 'Eb']}


def chord(name, octv=3):
    ns = CH[name]; base = hz(ns[0] + str(octv)); out = []
    for n in ns:
        f = hz(n + str(octv))
        while f < base - 1: f *= 2
        out.append(f)
    return out


def pad_seq(t0, chords, bar=2.4, octv=3, db=0.0, bright=1600, bass=True):
    for i, c in enumerate(chords):
        x = mu.strings(chord(c, octv), bar + 0.9, bright=bright, att=0.5, rel=0.9, seed=i)
        if bass: x += 0.7 * mu.strings([hz(CH[c][0] + str(octv - 1))], bar + 0.9, bright=600, att=0.4, rel=0.9, seed=50 + i)
        put(mus, sfx.stereo(x, 0.4, i), t0 + i * bar, db)


def ostinato(t0, chords, bar=2.4, step=0.3, octv=3, db=0.0):
    for i, c in enumerate(chords):
        root, fifth = chord(c, octv)[0], chord(c, octv)[2]
        for k in range(int(bar / step)):
            f = [root, root, fifth, root * 2][k % 4]
            x = mu.saw(f, step * 0.9, 0.0, k) * mu.adsr(secs(step * 0.9), 0.005, 0.08, 0.5, 0.05)
            put(mus, lp(x, 1400) * 0.35, t0 + i * bar + k * step, db, 0.2 * (1 if k % 2 else -1))


def arps(t0, chords, bar=2.4, step=0.3, octv=4, db=0.0):
    for i, c in enumerate(chords):
        fs = chord(c, octv); pat = [fs[0], fs[1], fs[2], fs[1] * 2, fs[2], fs[1], fs[0] * 2, fs[2]]
        for k in range(int(bar / step)):
            put(mus, mu.pluck(pat[k % len(pat)], 1.0, i * 10 + k), t0 + i * bar + k * step, db, 0.3 * np.sin(k))


def march(t0, t1, db=0.0, step=0.6):
    k = 0
    for t in np.arange(t0, t1, step / 2):
        v = [1.0, 0.35, 0.6, 0.35][k % 4]
        put(mus, mu.snare(v, k), t, db - 6, -0.15); k += 1


def booms(times, db=0.0, f0=48):
    for i, t in enumerate(times): put(mus, mu.boom(2.5, f0, 1.0, i), t, db)


def piano_line(t0, notes, db=0.0):
    for n, dt in notes: put(mus, mu.piano(hz(n), 2.8), t0 + dt, db, 0.1)


# „Ägyptische“ Farbe: E-Phrygisch-Dominant (E F G# A B C D) über Harfen-Plucks
EPH = ['E4', 'F4', 'G#4', 'A4', 'B4', 'C5', 'D5', 'E5']


def harp(t0, idx, step=0.2, db=-10, seed=0):
    for i, k in enumerate(idx): put(mus, mu.pluck(hz(EPH[k % 8]) * (2 if k >= 8 else 1), 1.2, seed + i), t0 + i * step, db, 0.3 * np.sin(i))


def drum(t0, t1, step=0.45, db=-10, seed=0):
    k = 0
    for t in np.arange(t0, t1, step):
        put(mus, mu.timpani(hz('E2') if k % 4 == 0 else hz('B1'), 0.8, [1.0, 0.45, 0.7, 0.45][k % 4], seed + k), t, db); k += 1


# ======================= MUSIK
# 1) Hook 0 – 8.55
put(mus, mu.brass(chord('E', 3) + [hz('E2')], 2.4), 0.0, -2); booms([0.0], 0); put(mus, mu.shimmer(2.0, 1320), 0.1, -10)
harp(0.3, [0, 1, 2, 3, 4, 3, 2, 1], 0.22, -9)
pad_seq(2.56, ['F', 'E'], bar=1.37, db=-6, bright=1100); harp(2.6, [4, 5, 6, 7, 6, 5, 4, 2, 1, 0, 1, 2], 0.22, -11, 20)
booms([5.3], -2, f0=40); pad_seq(5.3, ['Am'], bar=1.65, db=-6, bright=500); put(mus, mu.piano(hz('E4'), 2.0), 5.3, -9); put(mus, mu.piano(hz('C4'), 2.0), 5.9, -10)
put(mus, mu.brass(chord('E', 3), 2.2), 6.95, -2); put(mus, mu.brass([hz('E2')], 2.2), 6.95, -4); booms([6.95], 0); put(mus, mu.shimmer(1.4, 1760), 7.0, -11)
# 2) Herkunft 8.55 – 23.55
pad_seq(8.55, ['Am', 'F', 'E', 'Am', 'Dm', 'E'], bar=2.5, db=-12, bright=900)
for i, t in enumerate(np.arange(8.55, 23.5, 2.5)): harp(t, [[0, 2, 4, 7, 4, 2], [1, 3, 5, 3, 1, 0], [2, 4, 6, 4, 2, 1], [0, 2, 4, 7, 9, 7]][i % 4], 0.4, -11, 40 + i * 10)
drum(11.3, 18.7, 0.6, -14, 100)
put(mus, mu.shimmer(1.2, 1568), 22.05, -12); arps(22.05, ['E'], bar=1.5, step=0.15, db=-12)
# 3) Aufstieg 23.55 – 47.2
booms([23.55], -2); put(mus, mu.brass(chord('Am', 3), 1.6), 23.55, -5); pad_seq(23.55, ['Am', 'F'], bar=1.95, db=-10, bright=1100)
pad_seq(27.45, ['Dm', 'E'], bar=1.62, db=-8, bright=600); put(mus, mu.roll(1.4, 3), 29.3, -10)
booms([30.7], -2); put(mus, mu.brass(chord('C', 3) + [hz('C2')], 1.6), 30.7, -4); put(mus, mu.brass(chord('G', 3), 1.2), 32.2, -5); march(30.7, 33.4, db=-7)
# Bettsack: schleichende Plucks
for i, t in enumerate(np.arange(33.5, 36.0, 0.31)): put(mus, mu.pluck(hz(['E3', 'B3', 'F3', 'B3'][i % 4]), 0.5, 200 + i, 0.99), t, -9, 0.3 * (-1) ** i)
pad_seq(33.5, ['Am'], bar=2.5, db=-13, bright=500)
put(mus, mu.shimmer(1.4, 1320), 37.2, -9); harp(37.2, [0, 2, 4, 7, 9], 0.12, -9, 260)
pad_seq(38.45, ['C', 'G'], bar=1.05, db=-11, bright=1300)
booms([40.55], -2); drum(40.55, 42.7, 0.3, -11, 300); put(mus, mu.strings([hz('D5'), hz('A5')], 2.2, 2500, att=0.5), 40.55, -15)
put(mus, mu.brass(chord('E', 3) + [hz('E2')], 1.8), 42.75, -3); booms([42.75], -1); harp(42.8, [0, 2, 4, 7, 9, 11], 0.15, -10, 320)
pad_seq(44.45, ['F', 'C'], bar=1.4, db=-10, bright=1500); put(mus, mu.shimmer(1.6, 2093), 44.9, -12)
piano_line(44.45, [('C5', 0), ('E5', 0.5), ('G5', 1.0), ('E5', 1.6), ('F5', 2.1)], db=-10)
# 4) Rom & Antonius 47.2 – 66.85
pad_seq(47.2, ['Am'], bar=1.55, db=-10, bright=900)
booms([48.75], 0, f0=40); put(mus, mu.timpani(hz('A1'), 2.0), 48.75, -3); pad_seq(48.75, ['Dm', 'Am'], bar=1.1, db=-7, bright=500); put(mus, mu.strings([hz('E5'), hz('F5')], 2.2, 2600, att=0.6), 48.9, -14)
piano_line(50.95, [('A4', 0), ('E4', 0.6), ('F4', 1.2), ('C4', 1.8)], db=-8); pad_seq(50.95, ['F', 'E'], bar=1.0, db=-11, bright=700)
booms([52.98], -2); march(52.98, 56.9, db=-7); ostinato(52.98, ['Am', 'G', 'F', 'E'], bar=0.99, step=0.25, db=-8)
put(mus, mu.brass(chord('C', 3) + [hz('C2')], 1.6), 55.45, -2); booms([55.45], 0)
pad_seq(56.95, ['Am', 'F'], bar=1.27, db=-11, bright=1000)
put(mus, mu.shimmer(2.0, 1760), 59.5, -10); pad_seq(59.5, ['F', 'C'], bar=1.2, db=-10, bright=1700)
for i, t in enumerate(np.arange(59.5, 61.9, 0.2)): put(mus, mu.pluck(hz(['F4', 'A4', 'C5', 'F5', 'C5', 'A4'][i % 6]), 0.9, 400 + i), t, -11, 0.4 * np.sin(i))
pad_seq(61.9, ['C', 'G', 'Am'], bar=0.95, db=-11, bright=1500); piano_line(61.9, [('E5', 0), ('G5', 0.5), ('C6', 1.0), ('G5', 1.8), ('E5', 2.3)], db=-11)
for i, t in enumerate([62.6, 63.05, 63.5]): put(mus, mu.pop(i, 660 + i * 220), t, -14)
pad_seq(64.75, ['F', 'E'], bar=1.05, db=-10, bright=1100); harp(64.8, [0, 2, 4, 6, 7, 6, 4, 2], 0.25, -11, 460)
# 5) Wendepunkt 66.85 – 78.0
pad_seq(66.85, ['Dm'], bar=1.65, db=-8, bright=600); put(mus, mu.roll(1.6, 5), 66.9, -11)
ostinato(68.5, ['Dm', 'Dm', 'Bb', 'E'], bar=1.0, step=0.25, db=-7); booms([68.5], -2)
booms([71.2], 2); put(mus, mu.brass(chord('Dm', 3) + [hz('D2')], 1.4), 71.2, -1)
booms([72.55], -2); put(mus, mu.roll(2.0, 7), 72.6, -10)
booms([74.8, 75.6, 76.4], -1); drum(74.8, 77.9, 0.3, -8, 500); ostinato(74.8, ['Am', 'F', 'Dm', 'E'], bar=0.8, step=0.2, db=-7)
put(mus, mu.brass(chord('Am', 3) + [hz('A2')], 1.6), 76.6, -2)
# 6) Ende 78.0 – 90.25
booms([78.0], -1, f0=42); march(78.0, 80.7, db=-6); pad_seq(78.0, ['Am', 'E'], bar=1.37, db=-8, bright=700)
booms([80.75], -2, f0=38); pad_seq(80.75, ['Dm'], bar=1.3, db=-8, bright=400)
piano_line(82.05, [('E5', 0), ('D5', 0.6), ('C5', 1.2), ('A4', 1.9), ('E4', 2.6)], db=-7); put(mus, mu.strings([hz('A3'), hz('E4')], 3.2, 1200, att=0.8), 82.05, -12)
booms([85.1], -1); put(mus, mu.brass(chord('Am', 3), 2.0), 85.1, -6)
pad_seq(87.25, ['F', 'E', 'Am'], bar=1.0, db=-10, bright=800); harp(87.3, [7, 6, 5, 4, 3, 2, 1, 0], 0.36, -10, 520)
# 7) Kurios 90.25 – 99.7
for i, (n, t) in enumerate([('A4', 0), ('E5', 0.3), ('C5', 0.6), ('E5', 0.9), ('G4', 1.2), ('D5', 1.5), ('B4', 1.8), ('D5', 2.1)] * 4):
    put(mus, mu.pluck(hz(n), 0.8, 600 + i), 90.35 + (i // 8) * 2.4 + t, -9)
for i, t in enumerate([91.0, 91.6, 92.4]): put(mus, mu.pop(10 + i, 880 + i * 220), t, -13)
put(mus, mu.shimmer(1.4, 1320), 93.4, -12); put(mus, mu.shimmer(1.4, 1760), 94.6, -12)
# 8) Outro
booms([99.7], 0); put(mus, mu.brass(chord('E', 3) + [hz('E2')], 3.3), 99.7, -3); put(mus, mu.timpani(hz('E2'), 3.0), 99.7, -2); harp(99.8, [0, 2, 4, 7, 9, 11], 0.18, -10, 700)

mus = sfx.reverb(mus, 1.8, 0.22, seed=5, damp=6000)

# ======================= ATMOS + EFFEKTE  (ohne Möwen, ohne Menschenmenge/Gemurmel)
w = sfx.wind(D, seed=11); wv = sfx.waves(D, seed=12)
fx += set_rms(wv, -37) * mask([(30.7, 33.5), (50.95, 52.98), (59.5, 61.9), (74.8, 78.0)])
fx += set_rms(wv, -42) * mask([(33.5, 36.0), (78.0, 80.75)])
fx += set_rms(lp(w, 900), -40) * mask([(0, 2.56), (5.3, 6.95), (87.25, 90.25)])
fire = mu.fire(D, 4)
fx += stereo(set_rms(fire, -42), 0.5, 3) * mask([(33.5, 38.45), (80.75, 85.1)])
fx += stereo(set_rms(lp(fire, 1500), -36), 0.5, 3) * mask([(74.8, 78.0)])
# Schritte
for i, t in enumerate(np.arange(11.5, 16.0, 0.4)): put(fx, sfx.footstep('wood', 100 + i), t, -28, 0.15 * (-1) ** i)
for i, t in enumerate(np.arange(28.4, 30.6, 0.42)): put(fx, sfx.footstep('wood', 120 + i), t, -26, -0.3)
for i, t in enumerate(np.arange(30.8, 33.4, 0.4)): put(fx, mu.boot(140 + i), t, -25, 0.2 * (-1) ** i)
for i, t in enumerate(np.arange(33.6, 35.9, 0.33)): put(fx, sfx.footstep('wood', 160 + i), t, -27, 0.2 * (-1) ** i)
for i, t in enumerate(np.arange(78.1, 80.7, 0.3)): put(fx, mu.boot(180 + i), t, -23, 0.3 * (-1) ** i)
fx += S(set_rms(mu.flag_flap(D, 3), -41)) * mask([(30.7, 33.5), (78.0, 80.75)])
# Stoff / Bettsack
put(fx, sfx.fabric(1.0, 31), 36.3, -16); put(fx, sfx.fabric(0.7, 32), 37.0, -18)
# Diadem fällt, Helm
put(fx, mu.metal_clank(3, 0.9), 6.0, -14); put(fx, mu.metal_clank(4, 0.5), 24.45, -18)
# Karten: Whoosh, Pins, Pfeile
for t in [8.55, 16.3, 40.55, 47.2, 56.95, 64.75, 72.55, 85.1]: put(fx, sfx.whoosh_riser(0.5, int(t)), t - 0.25, -20)
for i, t in enumerate([9.2, 17.9, 40.6, 48.1, 58.5, 73.0]): put(fx, mu.pop(i, 880 + (i % 3) * 220), t, -18)
for a, b in [(16.6, 18.0), (40.7, 41.8), (47.3, 48.5), (57.2, 58.6)]: put(fx, mu.quill(b - a, int(a)), a, -26)
# Sprachen-Blasen
for i in range(7): put(fx, mu.pop(20 + i, 700 + i * 90), 22.05 + i * 0.16, -20)
# Stempel, Papier, Donner
put(fx, mu.stamp(1), 71.2, -9); put(fx, mu.stamp(2), 76.6, -9); put(fx, mu.stamp(3), 85.6, -9); put(fx, mu.stamp(4), 96.2, -9)
put(fx, sfx.page_turn(5, 0.6), 68.6, -18); put(fx, mu.thunder(2), 74.9, -18)
# Übergänge
for t in [2.56, 5.3, 11.3, 18.7, 23.55, 27.45, 33.5, 36.0, 42.75, 50.95, 52.98, 59.5, 61.9, 66.85, 68.5, 74.8, 78.0, 82.05, 87.25, 90.25]: put(fx, sfx.reverse_whoosh(0.6, int(t)), t - 0.55, -22)

# ======================= STIMME
sr0, v = wavfile.read(os.path.join(HERE, 'roh', 'stimme.wav'))
v = v.astype(np.float32) / 32768.0
if v.ndim > 1: v = v.mean(axis=1)
if sr0 != SR: v = signal.resample_poly(v, SR, sr0).astype(np.float32)
v = hp(v, 75)
START = json.load(open(os.path.join(HERE, 'timing.json')))['start']
voice = np.zeros(N, np.float32); s0 = secs(START); voice[s0:s0 + len(v)] = v[: N - s0]
# sanfte Kompression
env = np.sqrt(signal.lfilter([0.003], [1, -0.997], voice ** 2)) + 1e-5
voice *= np.clip((env / 0.08) ** -0.3, 0.6, 2.2)
voice *= 10 ** ((-18 - rms_db(voice[np.abs(voice) > 0.01])) / 20)
# Präsenz: leichte Anhebung 3 kHz
voice = voice + 0.25 * bp(voice, 2500, 5000)
voice_st = sfx.reverb(voice, 0.5, 0.05, seed=21, damp=7000)

# Ducking: Musik unter der Stimme absenken
venv = np.abs(voice); venv = signal.lfilter([0.0008], [1, -0.9992], venv); venv = venv / (venv.max() + 1e-9)
duck = 1 - 0.55 * np.clip(venv * 4, 0, 1)
mus_db = rms_db(mus[secs(8):secs(99)])
mus *= 10 ** ((-31 - mus_db) / 20)
mix = mus * duck[:, None] + fx + voice_st
# Ausblenden am Ende
mix[secs(D - 1.2):] *= np.linspace(1, 0, N - secs(D - 1.2))[:, None]
mix = np.tanh(mix * 1.05) / 1.05
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.89
wavfile.write(os.path.join(HERE, 'roh', 'mix.wav'), SR, (mix * 32767).astype(np.int16))
print('Stimme RMS', round(rms_db(voice[np.abs(voice) > 0.01]), 1), '| Musik RMS (geduckt)', round(rms_db((mus * duck[:, None])[secs(8):secs(99)]), 1), '| FX RMS', round(rms_db(fx[secs(8):secs(99)]), 1))

"""Tonmischung Folge 2 „Caesar“: Sprecher + prozedurale Musik + Atmos + Effekte.
Aufruf: python3 folge_02/mix.py  ->  folge_01/roh/mix.wav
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

D = 120.5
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
      'A': ['A', 'C#', 'E'], 'E': ['E', 'G#', 'B'], 'Em': ['E', 'G', 'B'], 'Am': ['A', 'C', 'E'], 'Eb': ['Eb', 'G', 'Bb'], 'D': ['D', 'F#', 'A'], 'G': ['G', 'B', 'D']}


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


# ======================= MUSIK
# 1) Hook 0 – 8.05
put(mus, mu.brass(chord('Am', 3) + [hz('A2')], 2.2), 0.0, -2); booms([0.0], 0); put(mus, mu.timpani(hz('A1'), 2.0), 0.0, -3)
pad_seq(2.35, ['Dm', 'E'], bar=1.75, db=-4, bright=700); put(mus, mu.roll(1.6, 3), 4.2, -9)
for k, t in enumerate(np.arange(2.4, 5.8, 0.85)): put(mus, mu.timpani(hz('A1'), 1.2, 0.6, k), t, -9)
put(mus, mu.brass(chord('E', 3), 2.2), 5.85, -2); put(mus, mu.brass([hz('E2')], 2.2), 5.85, -4); booms([5.85], 0)
# 2) Herkunft 8.05 – 19.45
arps(8.05, ['Am', 'F', 'C', 'G'], bar=2.4, db=-10)
pad_seq(8.05, ['Am', 'F', 'C', 'G'], bar=2.4, db=-12, bright=900)
pad_seq(15.5, ['Dm', 'E'], bar=2.0, db=-9, bright=600)
piano_line(15.5, [('A4', 0), ('E4', 0.7), ('F4', 1.4), ('D4', 2.1), ('E4', 2.8), ('B3', 3.4)], db=-8)
# 3) Piraten 19.45 – 27.1
ostinato(19.45, ['Am', 'G', 'F', 'E'], bar=1.0, step=0.25, db=-8)
pad_seq(19.45, ['Am', 'G', 'F', 'E'], bar=1.05, db=-12, bright=900)
for i, (n, t) in enumerate([('A4', 0), ('C5', 0.25), ('E5', 0.5), ('C5', 0.75), ('G4', 1.0), ('B4', 1.25), ('D5', 1.5), ('B4', 1.75)] * 2):
    put(mus, mu.pluck(hz(n), 0.6, 200 + i), 23.65 + (i // 8) * 2.0 + t, -10)
put(mus, mu.shimmer(1.4, 1320), 25.6, -12)
# 4) Aufstieg 27.1 – 39.75
booms([27.1], -2)
ostinato(27.1, ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E', 'Am'], bar=1.4, step=0.35, db=-7)
pad_seq(27.1, ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E', 'Am'], bar=1.4, db=-11, bright=1200)
march(27.1, 31.2, db=-6); booms([31.2, 34.6, 37.9], -3)
put(mus, mu.organ(chord('F', 3) + [hz('F2')], 3.3), 31.2, -9)
put(mus, mu.brass(chord('C', 3), 1.8), 37.9, -4); put(mus, mu.shimmer(1.8), 37.9, -10)
# 5) Gallien 39.75 – 52.65
booms([39.75, 41.25, 42.0], -2); march(39.75, 47.4, db=-4)
ostinato(39.75, ['Am', 'G', 'Am', 'E'], bar=1.9, step=0.3, db=-6)
put(mus, mu.brass(chord('Am', 3), 2.0), 43.5, -5); put(mus, mu.timpani(hz('A1'), 2.0), 43.5, -4)
pad_seq(47.5, ['Dm'], bar=1.8, db=-6, bright=500); put(mus, mu.strings([hz('D5'), hz('A5')], 2.2, 3000, att=0.6), 47.5, -14)
put(mus, mu.brass(chord('C', 3) + [hz('C2')], 1.8), 49.3, -3); put(mus, mu.brass(chord('G', 3), 1.7), 51.0, -4); booms([49.3], 0)
# 6) Wendepunkt 52.65 – 64.9
pad_seq(52.65, ['Dm', 'E'], bar=1.75, db=-8, bright=700)
put(mus, mu.roll(3.0, 21), 56.1, -9); ostinato(56.1, ['Am', 'Am', 'F', 'E'], bar=0.82, step=0.2, db=-7)
booms([59.35], -2); put(mus, mu.roll(1.5, 22), 59.5, -8)
booms([61.05], 2); put(mus, mu.brass(chord('Dm', 3) + [hz('D2')], 3.6), 61.05, -1); put(mus, mu.timpani(hz('D2'), 2.5), 61.05, -1)
# 7) Herrschaft 64.9 – 84.1
pad_seq(64.9, ['Dm', 'E'], bar=1.65, db=-9, bright=800)
arps(68.25, ['E', 'F', 'Dm', 'E'], bar=0.7, step=0.175, db=-11); pad_seq(68.25, ['E', 'F'], bar=1.42, db=-11, bright=1500)
arps(71.1, ['C', 'G', 'Am', 'F', 'C', 'G'], bar=0.9, step=0.225, db=-11); pad_seq(71.1, ['C', 'G', 'Am', 'F', 'C', 'G'], bar=0.9, db=-12, bright=1600)
put(mus, mu.shimmer(1.5, 1760), 75.1, -12); put(mus, mu.brass(chord('C', 3), 1.8), 76.45, -5); put(mus, mu.shimmer(1.2, 2093), 77.65, -11)
booms([78.75], 0); put(mus, mu.brass(chord('F', 3) + [hz('F2')], 2.6), 78.75, -2); put(mus, mu.brass(chord('C', 3), 1.4), 79.6, -3)
pad_seq(81.9, ['Dm', 'E'], bar=1.1, db=-8, bright=600)
# 8) Ende 84.1 – 96.95
booms([84.1], -1, f0=40); pad_seq(84.1, ['Am', 'Dm', 'Am'], bar=1.5, db=-8, bright=500)
for k, t in enumerate(np.arange(84.2, 92.0, 0.8 - 0.0)): put(mus, mu.timpani(hz('A1'), 1.0, 0.45 + 0.04 * k, 40 + k), t, -9 + k * 0.3)
put(mus, mu.roll(3.2, 33), 88.6, -8); put(mus, mu.strings([hz('E5'), hz('F5')], 3.4, 2600, att=0.6), 88.6, -13)
booms([92.1], 1, f0=38)
piano_line(92.1, [('E5', 0), ('D5', 0.6), ('C5', 1.2), ('A4', 1.9), ('E4', 3.0), ('A4', 3.8)], db=-7)
put(mus, mu.strings([hz('A4'), hz('E5')], 2.4, 1800, att=0.8), 94.7, -13)
# 9) Nachwirkung 96.95 – 108.25
booms([96.95, 98.6, 99.6], -2); ostinato(96.95, ['Dm', 'Am'], bar=1.85, step=0.3, db=-8)
booms([100.7], 0); put(mus, mu.brass(chord('C', 3) + [hz('C2')], 2.0), 100.7, -2); put(mus, mu.brass(chord('G', 3), 1.9), 102.4, -3)
pad_seq(100.7, ['C', 'G'], bar=1.85, db=-10, bright=1500)
pad_seq(104.4, ['Am', 'F'], bar=1.9, db=-11, bright=1200); put(mus, mu.shimmer(1.4, 1320), 106.3, -11); put(mus, mu.shimmer(1.2, 1760), 107.3, -12)
# 10) Mythos 108.25 – 116.9
for i, (n, t) in enumerate([('A4', 0), ('E5', 0.3), ('C5', 0.6), ('E5', 0.9), ('G4', 1.2), ('D5', 1.5), ('B4', 1.8), ('D5', 2.1)] * 3):
    put(mus, mu.pluck(hz(n), 0.8, 300 + i), 108.35 + (i // 8) * 2.4 + t, -9)
pad_seq(113.35, ['F', 'E', 'Am'], bar=1.2, db=-12, bright=800)
# 11) Outro
booms([116.9], 0); put(mus, mu.brass(chord('Am', 3) + [hz('A2')], 3.5), 116.9, -3); put(mus, mu.timpani(hz('A1'), 3.0), 116.9, -2)

mus = sfx.reverb(mus, 1.8, 0.22, seed=5, damp=6000)

# ======================= ATMOS + EFFEKTE
w = sfx.wind(D, seed=11); wv = sfx.waves(D, seed=12)
fx += set_rms(wv, -37) * mask([(19.45, 27.1), (68.25, 71.1)])
fx += set_rms(lp(wv, 700), -40) * mask([(56.1, 59.35)])  # Fluss
fx += set_rms(lp(w, 900), -40) * mask([(15.5, 19.45), (43.5, 49.3), (84.1, 88.5)])
for i, t in enumerate([20.2, 22.4, 24.8, 69.0]): put(fx, sfx.gull(i), t, -24, 0.4 * (-1) ** i)
# Menge / Jubel
crowd = mu.crowd(D, 7)
exc = smooth_env(N, [(0, 1.2), (2.3, 1.0), (27.1, 1.0), (30, 1.3), (37.9, 1.0), (49.3, 1.2), (100.7, 0.8), (102.5, 1.4)])
fx += stereo(set_rms(crowd, -33) * exc, 0.6, 2) * mask([(0, 2.35), (27.1, 31.2), (37.9, 39.75), (49.3, 52.65), (100.7, 104.4)])
# Senat: Murmeln
mur = lp(mu.crowd(D, 9), 1100)
fx += S(set_rms(mur, -40)) * mask([(2.35, 5.85), (34.6, 37.9), (52.65, 54.15), (78.75, 84.1), (88.5, 92.1), (108.25, 113.35)])
fx += S(set_rms(mur, -36)) * mask([(52.65, 54.15), (82.0, 84.1)])
# Feuer / Fackeln / Kerze
fire = mu.fire(D, 4)
fx += stereo(set_rms(fire, -42), 0.5, 3) * mask([(15.5, 19.45), (31.2, 34.6), (54.15, 56.1), (113.35, 116.9)])
fx += stereo(set_rms(fire, -32), 0.5, 3) * mask([(47.5, 49.3)])
# Schritte
for i, t in enumerate(np.arange(17.2, 19.4, 0.36)): put(fx, mu.snow_step(100 + i), t, -26, 0.15 * (-1) ** i)
for i, t in enumerate(np.arange(2.5, 4.9, 0.4)): put(fx, mu.boot(150 + i), t, -24, 0.3 * (-1) ** i)
for i, t in enumerate(np.arange(38.0, 39.7, 0.45)): put(fx, mu.boot(170 + i), t, -26, 0.2 * (-1) ** i)
for i, t in enumerate(np.arange(43.6, 45.2, 0.5)): put(fx, mu.boot(190 + i), t, -26, -0.3)
for i, t in enumerate(np.arange(56.4, 59.3, 0.3)): put(fx, mu.boot(200 + i), t, -23, 0.3 * (-1) ** i)
for i, t in enumerate(np.arange(84.3, 88.4, 0.55)): put(fx, mu.boot(240 + i), t, -26, 0.1)
for i, t in enumerate(np.arange(88.6, 91.0, 0.3)): put(fx, mu.boot(260 + i), t, -24, 0.4 * (-1) ** i)
# Fahnen
fx += S(set_rms(mu.flag_flap(D, 3), -40)) * mask([(0, 2.35), (49.3, 52.65), (56.1, 59.35), (100.7, 104.4)])
# Karten: Whoosh, Pins, Pfeile
for t in [8.05, 39.75, 59.35, 64.9, 96.95]: put(fx, sfx.whoosh_riser(0.5, int(t)), t - 0.25, -20)
for i, t in enumerate([8.6, 42.2, 59.45, 60.4, 65.0, 67.0, 98.6, 99.6]): put(fx, mu.pop(i, 880 + (i % 3) * 220), t, -18)
for a, b in [(41.2, 43.0), (59.6, 60.9), (65.6, 67.6), (98.0, 100.2)]: put(fx, mu.quill(b - a, int(a)), a, -26)
# Münzen
for i, t in enumerate(np.arange(27.4, 31.0, 0.33)): put(fx, mu.metal_clank(10 + i, 0.4), t, -28, 0.3 * (-1) ** i)
for i, t in enumerate([49.5, 49.7, 50.0]): put(fx, mu.metal_clank(30 + i, 0.5), t, -22)
# Würfel
for i, t in enumerate([61.61, 62.17, 62.45, 62.5]): put(fx, mu.clock_tick(50 + i), t, -10 + i * -2)
# Stempel
put(fx, mu.stamp(1), 61.4, -9); put(fx, mu.stamp(2), 79.6, -8); put(fx, mu.stamp(3), 111.3, -8)
# Papier
put(fx, sfx.page_turn(5, 0.6), 54.3, -18); put(fx, sfx.page_turn(6, 0.6), 77.0, -16); put(fx, sfx.page_turn(7, 0.6), 113.4, -18); put(fx, sfx.page_turn(8, 0.5), 15.6, -20)
# Kalenderrad, Helm fällt, Donner
put(fx, sfx.whoosh_riser(1.2, 71), 71.1, -18); put(fx, mu.metal_clank(3, 0.8), 46.1, -14); put(fx, mu.thunder(2), 84.3, -16)
# Theatervorhang
put(fx, sfx.whoosh_riser(1.0, 108), 108.3, -20)
# Übergänge
for t in [2.35, 10.7, 15.5, 19.45, 27.1, 43.5, 52.65, 56.1, 68.25, 76.45, 84.1, 94.7, 104.4, 108.25, 113.35]: put(fx, sfx.reverse_whoosh(0.6, int(t)), t - 0.55, -22)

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
mus_db = rms_db(mus[secs(8):secs(116)])
mus *= 10 ** ((-31 - mus_db) / 20)
mix = mus * duck[:, None] + fx + voice_st
# Ausblenden am Ende
mix[secs(D - 1.2):] *= np.linspace(1, 0, N - secs(D - 1.2))[:, None]
mix = np.tanh(mix * 1.05) / 1.05
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.89
wavfile.write(os.path.join(HERE, 'roh', 'mix.wav'), SR, (mix * 32767).astype(np.int16))
print('Stimme RMS', round(rms_db(voice[np.abs(voice) > 0.01]), 1), '| Musik RMS (geduckt)', round(rms_db((mus * duck[:, None])[secs(8):secs(116)]), 1), '| FX RMS', round(rms_db(fx[secs(8):secs(116)]), 1))

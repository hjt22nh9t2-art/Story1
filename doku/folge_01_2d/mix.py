"""Tonmischung Folge 1 „Napoleon“: Sprecher + prozedurale Musik + Atmos + Effekte.
Aufruf: python3 folge_01/mix.py  ->  folge_01/roh/mix.wav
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

D = 123.5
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
      'A': ['A', 'C#', 'E'], 'Am': ['A', 'C', 'E'], 'Eb': ['Eb', 'G', 'Bb'], 'D': ['D', 'F#', 'A'], 'G': ['G', 'B', 'D']}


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
# 1) Hook 0 – 9.15
pad_seq(0.0, ['Dm', 'Bb', 'Gm'], bar=2.35, db=-2, bright=1400)
put(mus, mu.organ(chord('Dm', 3) + [hz('D2')], 3.2), 0.0, -8)
put(mus, mu.brass(chord('A', 3), 2.4), 7.05, -2); put(mus, mu.brass([hz('A2')], 2.4), 7.05, -4)
booms([0.0, 3.0, 7.05], 0); put(mus, mu.roll(1.1, 3), 5.9, -10)
put(mus, mu.timpani(hz('D2'), 2.0), 0.0, -4); put(mus, mu.timpani(hz('A1'), 2.0), 7.05, -4)
# 2) Herkunft 9.15 – 24.75
arps(9.15, ['Dm', 'Bb', 'F', 'C', 'Dm'], db=-9)
pad_seq(9.15, ['Dm', 'Bb', 'F', 'C', 'Dm'], db=-12, bright=900)
pad_seq(21.15, ['Gm', 'Dm'], bar=1.8, db=-10, bright=800)
piano_line(21.15, [('D5', 0), ('A4', 0.6), ('F4', 1.2), ('G4', 1.8), ('A4', 2.4), ('E4', 3.0)], db=-8)
# 3) Aufstieg 24.75 – 45.25
booms([24.75], 0)
ostinato(24.75, ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'Gm', 'A', 'Dm'], db=-6)
pad_seq(24.75, ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'Gm', 'A', 'Dm'], db=-11, bright=1200)
march(24.75, 29.6, db=-6); march(31.55, 41.3, db=-4)
booms([31.55, 33.95, 36.35, 37.85, 39.25], -3)
put(mus, mu.shimmer(2.2), 37.85, -10)
pad_seq(41.4, ['Am', 'Gm'], bar=1.95, db=-7, bright=1000)
put(mus, mu.roll(1.6, 9), 42.4, -6); booms([44.0], 0)
put(mus, mu.brass(chord('A', 3), 1.4), 44.0, -4)
# 4) Herrschaft 45.25 – 61.85
booms([45.25], -1)
put(mus, mu.organ(chord('F', 3) + [hz('F2')], 3.9), 45.25, -6)
put(mus, mu.organ(chord('C', 3) + [hz('C2')], 3.75), 49.0, -7)
pad_seq(45.25, ['F', 'C', 'Dm'], bar=2.5, db=-9, bright=1600)
put(mus, mu.brass(chord('Bb', 3), 1.6), 51.4, -3); put(mus, mu.brass(chord('F', 3) + [hz('F2')], 2.6), 52.2, -1)
booms([52.2], 1); put(mus, mu.timpani(hz('F2'), 2.5), 52.2, -2)
put(mus, set_rms(hp(sfx.noise(2.0, 5), 3000), -30) * np.linspace(0, 1, secs(2.0))[:] ** 3, 50.2, 0)  # Becken-Anschwellen
pad_seq(52.75, ['Bb', 'F', 'Gm', 'A'], bar=2.1, db=-11, bright=1100)
arps(52.75, ['Bb', 'F', 'Gm'], bar=2.0, db=-13)
pad_seq(58.8, ['Dm', 'Gm'], bar=1.55, db=-10, bright=800)
# 5) Krieg 61.85 – 71.34
booms([61.85, 62.45, 63.1, 63.7, 64.3, 64.9], -2)
ostinato(61.85, ['Dm', 'Bb'], bar=1.8, db=-6); march(63.1, 65.4, db=-4)
put(mus, mu.brass(chord('Dm', 3), 1.2), 61.85, -5); put(mus, mu.brass(chord('Bb', 3), 1.2), 63.1, -5)
pad_seq(65.45, ['Gm', 'Dm'], bar=1.35, db=-9, bright=700)
pad_seq(68.13, ['F', 'C', 'Bb', 'A'], bar=0.8, db=-9, bright=1400)
put(mus, mu.brass(chord('F', 3), 3.2), 68.13, -7)
# 6) Wendepunkt 71.34 – 92.52
booms([71.34], 0); put(mus, mu.timpani(hz('D2'), 2.5), 71.34, -3)
pad_seq(71.34, ['Dm', 'Bb'], bar=2.8, db=-8, bright=900)
put(mus, mu.roll(2.4, 21), 74.4, -10); booms([76.95], -2)
put(mus, mu.strings([hz('D2'), hz('A2')], 4.2, 500), 76.95, -2)
for k, t in enumerate(np.arange(76.95, 80.9, 0.9)): put(mus, mu.timpani(hz('D2'), 1.5, 0.5 + 0.1 * k, k), t, -8)
put(mus, mu.strings([hz('D5'), hz('A5')], 4.6, 3000, att=1.2), 80.9, -14)
put(mus, mu.strings([hz('D3'), hz('F3')], 4.6, 600, att=1.2), 80.9, -10)
booms([85.3, 85.9, 86.5, 87.1, 87.7], -4); ostinato(85.3, ['Dm', 'C'], bar=1.65, db=-7)
put(mus, mu.brass(chord('Dm', 3), 3.0), 85.3, -6)
pad_seq(88.6, ['Gm', 'Dm'], bar=1.0, db=-10, bright=700)
pad_seq(90.6, ['Bb', 'A'], bar=0.96, db=-10, bright=900)
# 7) Rückkehr 92.52 – 96.44
arps(92.52, ['F', 'C', 'Dm', 'Bb'], bar=0.98, step=0.245, db=-11)
pad_seq(92.52, ['F', 'C', 'Dm', 'Bb'], bar=0.98, db=-10, bright=1500)
put(mus, mu.roll(0.9, 31), 95.5, -6)
# 8) Waterloo 96.44 – 101.15
booms([96.44, 97.64, 98.84], -1, f0=42)
pad_seq(96.44, ['Dm', 'Gm'], bar=2.35, db=-7, bright=700)
put(mus, mu.brass([hz('D2'), hz('A2')], 4.6), 96.44, -6)
# 9) Exil / Bilanz 101.15 – 113.1
pad_seq(101.15, ['Dm', 'Bb', 'F', 'A', 'Dm'], bar=2.4, db=-12, bright=800)
piano_line(101.15, [('A4', 0), ('D5', 0.6), ('F5', 1.2), ('E5', 1.8), ('D5', 2.4), ('C5', 3.0), ('Bb4', 3.6), ('A4', 4.8), ('F4', 6.0), ('G4', 6.6), ('A4', 7.2), ('D5', 8.4)], db=-7)
put(mus, mu.shimmer(2.0, 1320), 108.37, -12)
# 10) Mythos 113.1 – 119.65 (augenzwinkernd)
for i, (n, t) in enumerate([('D4', 0), ('A4', 0.3), ('F#4', 0.6), ('A4', 0.9), ('G4', 1.2), ('B4', 1.5), ('A4', 1.8), ('D5', 2.1)] * 3):
    put(mus, mu.pluck(hz(n), 0.8, 300 + i), 114.4 + (i // 8) * 2.4 + t, -9)
put(mus, mu.shimmer(1.5, 1760), 116.0, -10)
# 11) Outro
booms([119.65], 0); put(mus, mu.brass(chord('Dm', 3) + [hz('D2')], 3.8), 119.65, -3); put(mus, mu.timpani(hz('D2'), 3.0), 119.65, -2)

mus = sfx.reverb(mus, 1.8, 0.22, seed=5, damp=6000)

# ======================= ATMOS + EFFEKTE
w = sfx.wind(D, seed=11); wv = sfx.waves(D, seed=12)
fx += set_rms(wv, -38) * mask([(3.0, 7.05), (14.65, 17.65), (90.6, 92.52)])
fx += set_rms(lp(w, 900), -42) * mask([(3.0, 7.05), (31.55, 39.25), (61.85, 68.13)])
fx += set_rms(lp(w, 1400), -34) * mask([(80.9, 85.3)])
fx += set_rms(lp(w, 500), -40) * mask([(96.44, 101.15), (104.55, 108.37)])
for i, t in enumerate([3.6, 5.4, 15.2, 16.8]): put(fx, sfx.gull(i), t, -24, 0.4 * (-1) ** i)
# Hall-Atmosphäre Kathedrale
crowdC = mu.crowd(D, 3); fx += S(set_rms(lp(crowdC, 900), -46)) * mask([(0, 3.0), (45.25, 52.75)])
# Paris-Menge
exc = smooth_env(N, [(24.75, 0.6), (26.0, 1.0), (27.85, 1.4), (29.6, 1.0)])
fx += stereo(set_rms(mu.crowd(D, 7), -33) * exc, 0.6, 2) * mask([(24.75, 29.65)])
# Saal: Murmeln + Schritte der Grenadiere
fx += S(set_rms(lp(mu.crowd(D, 9), 1200), -42)) * mask([(41.4, 45.25)])
for i, t in enumerate(np.arange(41.5, 43.4, 0.42)): put(fx, mu.boot(i), t, -20, 0.2 * (-1) ** i)
# Schritte Brienne (Kies)
for i, t in enumerate(np.arange(17.8, 21.1, 0.27)): put(fx, mu.snow_step(100 + i), t, -26, 0.15 * (-1) ** i)
# Karte: Papier-Whoosh + Pins
for t in [9.15, 39.25, 68.13, 71.34, 85.3, 90.6, 92.52, 101.15]: put(fx, sfx.whoosh_riser(0.5, int(t)), t - 0.25, -20)
for i, t in enumerate([10.1, 12.4, 39.3, 40.0, 40.5, 72.0, 72.4, 85.4, 90.7, 93.3, 95.0, 101.2, 103.2]): put(fx, mu.pop(i, 880 + (i % 3) * 220), t, -18)
for i in range(9): put(fx, mu.pop(40 + i, 660 + i * 60), 68.3 + i * 0.22, -22)
# Pfeile zeichnen (leises Kratzen)
for a, b in [(12.6, 13.8), (39.4, 40.8), (74.4, 76.6), (85.8, 87.8), (90.7, 92.2), (92.7, 95.2), (101.3, 103.5)]: put(fx, mu.quill(b - a, int(a)), a, -26)
# Krone fällt
put(fx, mu.metal_clank(1), 30.5, -10); put(fx, mu.metal_clank(2, 0.8), 30.72, -18)
# Toulon: ferne dumpfe Kanonen (dezent)
for i, t in enumerate([32.3, 33.6, 35.1, 36.6]): put(fx, lp(mu.boom(2.5, 38, 1.0, 70 + i), 300), t, -20, 0.3)
# Stempel
put(fx, mu.stamp(1), 44.0, -8); put(fx, mu.stamp(2), 59.9, -8); put(fx, mu.stamp(3), 114.25, -8)
# Arbeitszimmer: Uhr, Seiten, Feder
for i, t in enumerate(np.arange(52.8, 61.8, 1.0)): put(fx, mu.clock_tick(i), t, -26)
put(fx, sfx.page_turn(5, 0.6), 53.0, -18); put(fx, sfx.page_turn(6, 0.6), 58.9, -18)
put(fx, mu.quill(1.6, 7), 88.8, -16)
for i, t in enumerate(np.arange(88.6, 90.6, 1.0)): put(fx, mu.clock_tick(20 + i), t, -26)
for i, t in enumerate(np.arange(104.6, 108.3, 1.0)): put(fx, mu.clock_tick(30 + i), t, -26)
# Austerlitz: Marschtritt + Fahnen
for i, t in enumerate(np.arange(63.1, 65.4, 0.3)): put(fx, mu.boot(200 + i), t, -24, 0.3 * (-1) ** i)
fx += S(set_rms(mu.flag_flap(D, 3), -38)) * mask([(63.1, 68.13), (96.44, 101.15)])
# Moskau: Feuer
fx += stereo(set_rms(mu.fire(D, 4), -32), 0.5, 3) * mask([(76.95, 80.9)])
# Winter: Schritte im Schnee
for i, t in enumerate(np.arange(81.0, 85.2, 0.33)): put(fx, mu.snow_step(300 + i), t, -24, 0.25 * (-1) ** i)
# Waterloo: Regen + Donner
fx += stereo(set_rms(mu.rain(D, 6), -36), 0.7, 4) * mask([(96.44, 101.15)])
put(fx, mu.thunder(1), 96.6, -10)
# Kerzen: leises Knistern
fx += S(set_rms(mu.fire(D, 9), -46)) * mask([(110.3, 113.1)])
# Übergänge
for t in [3.0, 14.65, 24.75, 31.55, 45.25, 52.75, 61.85, 76.95, 80.9, 96.44, 104.55, 110.3, 113.1]: put(fx, sfx.reverse_whoosh(0.6, int(t)), t - 0.55, -22)
put(fx, mu.shimmer(1.2, 2093), 116.0, -16)
put(fx, mu.pop(99, 1320), 116.0 + 2.9, -18)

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
mus_db = rms_db(mus[secs(9):secs(119)])
mus *= 10 ** ((-31 - mus_db) / 20)
mix = mus * duck[:, None] + fx + voice_st
# Ausblenden am Ende
mix[secs(D - 1.2):] *= np.linspace(1, 0, N - secs(D - 1.2))[:, None]
mix = np.tanh(mix * 1.05) / 1.05
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.89
wavfile.write(os.path.join(HERE, 'roh', 'mix.wav'), SR, (mix * 32767).astype(np.int16))
print('Stimme RMS', round(rms_db(voice[np.abs(voice) > 0.01]), 1), '| Musik RMS (geduckt)', round(rms_db((mus * duck[:, None])[secs(9):secs(119)]), 1), '| FX RMS', round(rms_db(fx[secs(9):secs(119)]), 1))

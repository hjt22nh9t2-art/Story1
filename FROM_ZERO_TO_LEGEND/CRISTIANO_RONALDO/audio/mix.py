"""Sound mix CRISTIANO RONALDO: voice + procedural score + sound design -> audio/mix.wav
Usage: python3 CRISTIANO_RONALDO/audio/mix.py
"""
import os, sys
import numpy as np
from scipy.io import wavfile
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'engine', 'sound'))
import sfx, music as M
from sfx import SR, secs

D = 89.0; N = secs(D)
mus = np.zeros((N, 2), np.float32); fx = np.zeros((N, 2), np.float32)


def put(buf, x, t, db=0.0, pan=0.0):
    if x.ndim == 1: x = sfx.pan(x, pan) if pan else sfx.stereo(x)
    s = secs(t); e = min(N, s + len(x))
    if e > s and s >= 0: buf[s:e] += x[:e - s] * 10 ** (db / 20)


def chord(name):
    C = {'Am': ['A2', 'E3', 'A3', 'C4', 'E4'], 'F': ['F2', 'C3', 'F3', 'A3', 'C4'], 'C': ['C3', 'G3', 'C4', 'E4', 'G4'], 'G': ['G2', 'D3', 'G3', 'B3', 'D4'],
         'Em': ['E2', 'B2', 'E3', 'G3', 'B3'], 'Dm': ['D3', 'A3', 'D4', 'F4', 'A4'], 'E': ['E2', 'B2', 'E3', 'G#3', 'B3']}
    return [M.hz(n) for n in C[name]]


BAR = 60 / 90 * 4  # 2.667 s


def pad_section(t0, t1, prog, vol=0.25, bright=1800, oct_=1.0, choir=0.0, brass=0.0):
    t = t0; i = 0
    while t < t1 - 0.05:
        d = min(BAR, t1 - t); fs = chord(prog[i % len(prog)])
        for k, f in enumerate(fs[:4]):
            put(mus, M.strings(f * oct_, d + 0.6, vol / 3, bright, 0.4, seed=k + i), t, pan=(k - 1.5) * 0.3)
        if choir: put(mus, M.choir(fs[2] * 2, d + 0.6, choir, seed=i), t)
        if brass:
            for k, f in enumerate(fs[1:4]): put(mus, M.brass(f, d * 0.95, brass / 3, seed=k + i), t, pan=(k - 1) * 0.4)
        t += BAR; i += 1


def piano_arp(t0, t1, prog, vol=0.35, octave=2, step=1 / 3, pattern=(0, 2, 3, 4, 3, 2, 1, 2)):
    t = t0; i = 0; j = 0
    while t < t1 - 0.05:
        fs = chord(prog[int((t - t0) // BAR) % len(prog)])
        f = fs[pattern[j % len(pattern)]] * octave
        put(mus, M.piano(f, 1.6, vol * (0.85 + 0.15 * (j % 4 == 0)), seed=j), t, pan=0.15 * np.sin(j))
        if j % 8 == 0: put(mus, M.piano(fs[0] * octave / 2, 3.0, vol * 0.9, seed=99 + j), t)
        t += step; j += 1


def drums(t0, t1, kick=True, snare=True, hats=True, vol=0.0, half=False):
    beat = 60 / 90; t = t0; b = 0
    while t < t1 - 0.02:
        if kick and (b % 2 == 0 or (not half and b % 4 == 3 and np.random.default_rng(b).random() < 0.5)): put(mus, M.kick(0.9), t, vol)
        if snare and b % 2 == 1 and not (half and b % 4 == 1): put(mus, M.snare(0.55, seed=b), t, vol - 3)
        if hats:
            for h in range(2): put(mus, sfx.hp(M.cymbal(0.12, 0.6, seed=b * 2 + h), 7000), t + h * beat / 2, vol - 14, pan=0.3)
        t += beat; b += 1


def ostinato(t0, t1, prog, vol=0.2):
    step = 60 / 90 / 4; t = t0; j = 0
    while t < t1 - 0.02:
        fs = chord(prog[int((t - t0) // BAR) % len(prog)]); f = fs[0] * (2 if j % 4 < 2 else 4)
        n = secs(step * 0.9); x = M.strings(f, step * 0.9, vol, 3500, 0.005, seed=j) * np.exp(-np.arange(n) / SR * 8)[:n]
        put(mus, x, t, pan=0.25 * (1 if j % 2 else -1)); t += step; j += 1


# ------------------------------------------------------------- SCORE
# A intro: dark pad + motif + riser
pad_section(0.0, 4.85, ['Am'], vol=0.22, bright=900, choir=0.05)
for i, n in enumerate(['A4', 'C5', 'E5', 'D5', 'C5']): put(mus, M.piano(M.hz(n), 2.5, 0.42, seed=i), 0.35 + i * 0.75)
put(mus, M.riser(1.7, 0.5), 3.15); put(mus, M.reverse_cymbal(1.2), 3.65, -4)
# B hard cut: boom + taiko + brass stab
put(mus, M.boom(3.0, 1.0), 4.85, -1); put(mus, M.taiko(1.0), 4.85, -3); put(mus, M.cymbal(3.0, 1.0), 4.85, -5)
for f in chord('Am')[1:4]: put(mus, M.brass(f, 1.4, 0.18), 4.85)
# C childhood: warm piano + strings (major)
piano_arp(6.45, 20.8, ['C', 'G', 'Am', 'F'], vol=0.3)
pad_section(6.45, 20.8, ['C', 'G', 'Am', 'F'], vol=0.2, bright=1500)
# D streets: + light drums
piano_arp(20.8, 29.7, ['C', 'G', 'Am', 'F'], vol=0.3)
pad_section(20.8, 29.7, ['C', 'G', 'Am', 'F'], vol=0.22, bright=2000)
drums(20.8, 28.9, snare=False, vol=-8)
# E hardship (minor, sparse)
pad_section(29.7, 37.62, ['Am', 'Em', 'F', 'E'], vol=0.24, bright=900, oct_=0.5)
for i, n in enumerate(['E4', 'C4', 'B3', 'A3', 'C4', 'B3', 'G#3', 'A3']): put(mus, M.piano(M.hz(n), 3.0, 0.32, seed=40 + i), 29.9 + i * 0.95)
put(mus, M.riser(1.4, 0.5, 3), 36.25)
# F sprint: build
drums(37.62, 39.68, snare=False, vol=-6); pad_section(37.62, 39.68, ['F', 'G'], vol=0.25, bright=2500)
put(mus, M.cymbal(2.5, 0.9), 39.68, -6); put(mus, M.boom(2.5, 0.7), 39.68, -4)
# G breakthrough
drums(39.68, 46.2, vol=-4); ostinato(39.68, 46.2, ['Am', 'F', 'C', 'G'], vol=0.16)
pad_section(39.68, 46.2, ['Am', 'F', 'C', 'G'], vol=0.24, bright=2600, brass=0.0)
pad_section(43.88, 46.2, ['C', 'G'], vol=0.0, brass=0.2)
for i, f in enumerate([90, 80, 70, 60]): put(mus, M.tom(f, 0.8), 45.6 + i * 0.15, -4)
drums(46.2, 50.4, snare=False, hats=False, vol=-9); pad_section(46.2, 50.9, ['Am', 'F'], vol=0.22, bright=1600, choir=0.05)
put(mus, M.boom(2.5, 1.0), 50.45, -3); put(mus, M.taiko(0.9), 50.45, -5)
# H father: solo piano + choir
for i, n in enumerate(['A3', 'E4', 'A4', 'C5', 'F3', 'C4', 'F4', 'A4']): put(mus, M.piano(M.hz(n), 3.0, 0.3, seed=60 + i), 50.95 + i * 0.31)
pad_section(50.92, 53.42, ['Am'], vol=0.12, bright=800, choir=0.06)
# I build into triumph
pad_section(53.42, 55.18, ['F', 'G'], vol=0.26, bright=2200, choir=0.1); put(mus, M.riser(1.6, 0.6, 5), 53.6)
drums(53.42, 55.18, snare=False, hats=False, vol=-6)
# J triumph
drums(55.18, 66.48, vol=-3); ostinato(55.18, 66.48, ['C', 'G', 'Am', 'F'], vol=0.15)
pad_section(55.18, 66.48, ['C', 'G', 'Am', 'F'], vol=0.24, bright=3000, choir=0.12, brass=0.24)
for tt in [55.18, 58.72, 61.98, 64.3]: put(mus, M.cymbal(3.0, 1.0, seed=int(tt)), tt, -4); put(mus, M.boom(2.0, 0.8), tt, -6); put(mus, M.taiko(0.8), tt, -6)
# K emotional (Euro final injury)
pad_section(66.48, 69.72, ['Am', 'F'], vol=0.22, bright=1100, choir=0.08)
for i, n in enumerate(['E5', 'D5', 'C5', 'B4', 'A4', 'C5']): put(mus, M.piano(M.hz(n), 2.6, 0.32, seed=80 + i), 66.6 + i * 0.52)
put(mus, M.riser(1.2, 0.6, 8), 68.5)
# L champions of Europe
put(mus, M.boom(3.0, 1.0), 69.72, -1); put(mus, M.cymbal(3.5, 1.0), 69.72, -3)
drums(69.72, 72.82, vol=-3); pad_section(69.72, 72.82, ['C', 'G'], vol=0.26, bright=3200, choir=0.14, brass=0.26)
# M legacy: big & warm, half-time
drums(72.82, 80.45, vol=-5, half=True); pad_section(72.82, 80.45, ['Am', 'F', 'C', 'G'], vol=0.24, bright=2600, choir=0.12, brass=0.16)
piano_arp(72.82, 80.45, ['Am', 'F', 'C', 'G'], vol=0.24, step=2 / 3)
put(mus, M.cymbal(3.0, 0.9), 72.82, -5)
# N match cut -> final
pad_section(80.45, 83.3, ['F', 'G'], vol=0.22, bright=1800, choir=0.12)
for i, n in enumerate(['A4', 'C5', 'E5', 'G5', 'E5']): put(mus, M.piano(M.hz(n), 3.0, 0.36, seed=90 + i), 80.6 + i * 0.55)
put(mus, M.riser(1.0, 0.5, 9), 82.3)
put(mus, M.boom(4.0, 1.0), 83.3, -1); put(mus, M.cymbal(5.0, 1.0), 83.3, -4)
pad_section(83.3, 89.0, ['C'], vol=0.24, bright=2200, choir=0.14)
for i, n in enumerate(['C5', 'E5', 'G5', 'C6']): put(mus, M.piano(M.hz(n), 4.0, 0.3, seed=95 + i), 84.4 + i * 0.6)

mus = sfx.reverb(mus, 2.4, 0.28, seed=5, damp=6000)
# fade out music at the end
mus[secs(87.6):] *= np.linspace(1, 0, N - secs(87.6))[:, None]

# ------------------------------------------------------------- SOUND DESIGN
def thump(f=110, d=0.18, vel=1.0, seed=0, bright=2500):
    n = secs(d); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.5 * np.exp(-t * 60))) / SR) * np.exp(-t * 28)
    x += sfx.lp(np.random.default_rng(seed).standard_normal(n).astype(np.float32), bright) * np.exp(-t * 70) * 0.5
    return (x * vel).astype(np.float32)


def step(seed, kind='cobble'):
    b = {'cobble': 1800, 'grass': 900, 'concrete': 3500}[kind]
    n = secs(0.12); t = np.arange(n) / SR
    x = sfx.bp(np.random.default_rng(seed).standard_normal(n).astype(np.float32), 200, b) * np.exp(-t * 45)
    if kind == 'concrete': x += sfx.hp(np.random.default_rng(seed + 9).standard_normal(n).astype(np.float32), 3000) * np.exp(-t * 120) * 0.6
    return x


def whoosh(d=0.6, seed=0, vol=1.0):
    n = secs(d); t = np.arange(n) / SR; k = np.sin(np.pi * t / d) ** 2
    x = np.random.default_rng(seed).standard_normal(n).astype(np.float32); out = np.zeros(n, np.float32); B = 1024
    for i in range(0, n, B):
        fc = 400 + 2500 * k[i]; b, a = signal.butter(2, [fc * 0.6 / (SR / 2), min(0.99, fc * 1.4 / (SR / 2))], 'band'); out[i:i + B] = signal.lfilter(b, a, x[i:i + B])
    return out * k * vol


def crowd(d, seed=0, intensity=1.0):
    n = secs(d); r = np.random.default_rng(seed); t = np.arange(n) / SR
    base = sfx.bp(r.standard_normal(n).astype(np.float32), 250, 2200) * (0.7 + 0.3 * sfx.slow_lfo(n, 0.8, seed))
    shouts = np.zeros(n, np.float32)
    for _ in range(int(d * 25 * intensity)):
        s0 = r.integers(0, max(1, n - secs(0.6))); L = secs(r.uniform(0.15, 0.5)); f0 = r.uniform(180, 420)
        tt = np.arange(L) / SR; v = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.15 * np.sin(tt * 9))) / SR) * np.sin(np.pi * tt / (L / SR)) ** 1.5
        shouts[s0:s0 + L] += sfx.bp(v.astype(np.float32), 300, 2500) * r.uniform(0.1, 0.35)
    x = (base + shouts) * intensity
    return sfx.reverb(sfx.stereo(x, 0.9, seed), 2.0, 0.45, seed=seed + 2, damp=3500)


def jet(d=3.2):
    n = secs(d); t = np.arange(n) / SR; env = np.sin(np.pi * t / d) ** 1.2
    x = sfx.lp(np.random.default_rng(4).standard_normal(n).astype(np.float32), 1200) + 0.3 * sfx.bp(np.random.default_rng(5).standard_normal(n).astype(np.float32), 2500, 5000)
    return sfx.stereo(x * env, 0.6, 3)


def beep(f=1000, d=0.09):
    n = secs(d); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) * np.minimum(1, (d - t) / 0.01) * np.minimum(1, t / 0.003)).astype(np.float32)


def shutter(seed=0):
    n = secs(0.07); t = np.arange(n) / SR
    return (sfx.hp(np.random.default_rng(seed).standard_normal(n).astype(np.float32), 2500) * (np.exp(-t * 200) + 0.6 * np.exp(-np.abs(t - 0.04) * 300))).astype(np.float32)


def pop(seed=0):
    n = secs(0.5); t = np.arange(n) / SR
    return (sfx.lp(np.random.default_rng(seed).standard_normal(n).astype(np.float32), 1500) * np.exp(-t * 12) + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 15)).astype(np.float32)


R = np.random.default_rng(7)
# 0–4.85 alley at dusk: sea, wind, gulls, juggling taps
put(fx, sfx.waves(4.9, seed=2), 0, -26); put(fx, sfx.wind(4.9, seed=3, gust=0.5), 0, -32); put(fx, sfx.gull(1), 1.0, -30, pan=0.5)
for k in range(1, 11):
    tt = k / 2.2
    if tt < 4.8: put(fx, thump(160, 0.12, 0.8, seed=k, bright=1800), tt, -20)
# cuts: whooshes
for tt, v in [(4.75, 1.0), (6.35, 0.6), (9.7, 0.4), (20.7, 0.5), (29.6, 0.5), (39.55, 0.7), (55.05, 0.7), (58.6, 0.6), (61.9, 0.5), (66.4, 0.5), (72.7, 0.6), (80.35, 0.5)]:
    put(fx, whoosh(0.5, seed=int(tt * 10), vol=v), tt - 0.2, -18)
# 4.85 Siu: stadium roar
put(fx, crowd(2.2, seed=1, intensity=1.3), 4.85, -14)
# 6.45–9.8 island: sea + gulls
put(fx, sfx.waves(3.5, seed=5), 6.45, -24); put(fx, sfx.gull(3), 7.2, -28, pan=-0.4); put(fx, sfx.gull(4), 8.6, -30, pan=0.4)
# home: room tone, kitchen
put(fx, sfx.lp(R.standard_normal(secs(3.3)).astype(np.float32), 300), 9.8, -48)
siz = sfx.hp(R.standard_normal(secs(1.6)).astype(np.float32), 3000) * (0.5 + 0.5 * np.abs(sfx.slow_lfo(secs(1.6), 30, 3)))
put(fx, siz, 13.05, -36)
# father + toddler: footsteps on grass, birds
for k in range(5): put(fx, step(k, 'grass'), 14.9 + k * 0.62, -30)
for k in range(3): put(fx, sfx.gull(10 + k), 15 + k * 1.7, -38, pan=0.3)
# ball rolls, gets stopped
roll = sfx.lp(R.standard_normal(secs(1.7)).astype(np.float32), 250) * np.linspace(0.3, 1, secs(1.7)); put(fx, roll, 17.72, -26)
put(fx, thump(120, 0.15, 0.9, seed=3, bright=1500), 19.25, -18)
# streets: dribbling taps + steps on cobblestones, evening
put(fx, sfx.wind(2.7, seed=8, gust=0.3), 20.8, -36)
for k in range(8): put(fx, step(20 + k, 'cobble'), 20.85 + k * 0.33, -27, pan=0.1)
for k in range(4): put(fx, thump(150, 0.12, 0.7, seed=30 + k, bright=1600), 21.0 + k * 0.66, -21)
# youth pitch: juggling
for k in range(5): put(fx, thump(170, 0.12, 0.8, seed=40 + k, bright=2200), 23.6 + k * 0.5, -21)
# aeroplane
put(fx, jet(3.3), 25.7, -18)
put(fx, sfx.lp(R.standard_normal(secs(0.9)).astype(np.float32), 400), 28.9, -36)  # cabin hum
# dorm at night: silence, sobbing breath (soft noise pulses)
for k in range(5):
    n = secs(0.35); b = sfx.bp(R.standard_normal(n).astype(np.float32), 500, 2500) * np.sin(np.pi * np.arange(n) / n) ** 2
    put(fx, b, 29.9 + k * 0.57, -36)
put(fx, crowd(1.8, seed=9, intensity=0.25), 31.3, -30)  # murmur/laughter from the hallway
# hospital: ECG + heartbeat
for k in range(int(1.9 / 0.33)): put(fx, beep(1000), 33.45 + k * 0.33, -24)
for k in range(int(2.3 / 0.43)): put(fx, beep(1000), 35.35 + k * 0.43, -28)
put(fx, sfx.heartbeat(150, 4.0, seed=2), 33.4, -20)
# sprint at dawn
for k in range(7): put(fx, step(60 + k, 'grass'), 37.7 + k * 0.29, -24)
# tunnel: studs on concrete, muffled crowd
for k in range(4): put(fx, step(70 + k, 'concrete'), 39.8 + k * 0.45, -22)
put(fx, sfx.lp(crowd(1.9, seed=3, intensity=0.8), 600), 39.68, -16)
# match 2003
put(fx, crowd(4.8, seed=4, intensity=1.0), 41.46, -15)
for tt in [41.9, 42.6, 43.3, 44.0, 44.6, 45.3]: put(fx, thump(140, 0.12, 0.8, seed=int(tt * 10), bright=2500), tt, -20)
put(fx, crowd(1.5, seed=5, intensity=1.6), 45.0, -13)  # the crowd roars after the dribble
# locker room: muffled stadium, then "seven"
put(fx, sfx.lp(crowd(4.7, seed=6, intensity=0.6), 500), 46.22, -24)
# father: almost silent, wind
put(fx, sfx.wind(2.5, seed=11, gust=0.2), 50.92, -40)
# 2008: crowd + confetti
put(fx, crowd(3.6, seed=12, intensity=1.5), 53.42, -15); put(fx, pop(1), 55.2, -16); put(fx, pop(2), 55.45, -18)
# Madrid presentation: crowd + camera shutters
put(fx, crowd(3.3, seed=13, intensity=1.4), 58.72, -15)
for k in range(18): put(fx, shutter(k), 58.8 + R.uniform(0, 3.0), -26, pan=R.uniform(-0.6, 0.6))
# trophies: shimmer
for k in range(9):
    n = secs(1.2); tt = np.arange(n) / SR; x = (np.sin(2 * np.pi * (2400 + k * 180) * tt) * np.exp(-tt * 4)).astype(np.float32)
    put(fx, x, 62.1 + k * 0.48, -34, pan=(k % 3 - 1) * 0.5)
# Euro 2016: subdued crowd, then celebration + fireworks
put(fx, sfx.lp(crowd(3.3, seed=14, intensity=0.6), 900), 66.48, -22)
put(fx, crowd(3.2, seed=15, intensity=1.8), 69.72, -13)
for k in range(8): put(fx, pop(10 + k), 69.8 + k * 0.38, -20, pan=R.uniform(-0.7, 0.7))
# tunnel today: steps + distant crowd
for k in range(6): put(fx, step(80 + k, 'concrete'), 73.0 + k * 0.6, -24)
put(fx, sfx.lp(crowd(3.8, seed=16, intensity=0.9), 700), 72.82, -20)
# airport: plane + sea
put(fx, jet(3.9), 76.6, -20); put(fx, sfx.waves(3.9, seed=9), 76.6, -30)
# final: sea at dusk
put(fx, sfx.waves(8.5, seed=12), 80.5, -27); put(fx, sfx.gull(20), 84.2, -34, pan=0.4)

# ------------------------------------------------------------- VOICE + DUCKING
sr0, v = wavfile.read(os.path.join(HERE, 'voice_final.wav'))
v = v.astype(np.float32) / 32768.0
if v.ndim == 2: v = v.mean(1)
if sr0 != SR: v = signal.resample_poly(v, SR, sr0).astype(np.float32)
v = sfx.hp(v, 80)
voice = np.zeros(N, np.float32); voice[:min(N, len(v))] = v[:N]
# light compression
env = np.sqrt(signal.lfilter([0.003], [1, -0.997], voice ** 2)) + 1e-5
voice *= np.clip((env / 0.08) ** -0.3, 0.6, 2.2)
speech = voice[np.abs(voice) > 0.01]; voice *= 10 ** ((-18 - sfx.rms_db(speech)) / 20)
# presence: gentle boost around 3 kHz
b, a = signal.iirpeak(3000 / (SR / 2), 1.0); voice = voice + 0.25 * signal.lfilter(b, a, voice)
voice_st = sfx.reverb(voice, 0.5, 0.06, seed=21, damp=6000)

act = (np.abs(voice) > 0.02).astype(np.float32)
act = np.convolve(act, np.ones(secs(0.25)) / secs(0.25), 'same'); act = np.clip(act * 4, 0, 1)
act = signal.lfilter([0.0006], [1, -0.9994], act)  # smooth release
duck = 10 ** (-(9.0 * np.clip(act * 1.6, 0, 1)) / 20)
mus_l = sfx.rms_db(mus[np.abs(mus[:, 0]) > 1e-4])
mus *= 10 ** ((-24 - mus_l) / 20)
out = voice_st + mus * duck[:, None] + fx * (0.55 + 0.45 * duck[:, None])
out = out.astype(np.float32)
pk = np.max(np.abs(out)); print('peak', pk, 'voice rms', sfx.rms_db(speech))
out /= max(1.0, pk / 0.95)
wavfile.write(os.path.join(HERE, 'mix.wav'), SR, (out * 32767).astype(np.int16))
wavfile.write(os.path.join(HERE, 'music_only.wav'), SR, (mus / max(1e-6, np.max(np.abs(mus))) * 0.9 * 32767).astype(np.int16))
print('ok', len(out) / SR)

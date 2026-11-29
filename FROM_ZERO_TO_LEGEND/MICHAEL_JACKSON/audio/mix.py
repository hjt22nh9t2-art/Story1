"""Sound mix MICHAEL JACKSON: voice + procedural score (era styles; no melodies of his songs) + sound design -> audio/mix.wav
Usage: python3 MICHAEL_JACKSON/audio/mix.py
"""
import os, sys
import numpy as np
from scipy.io import wavfile
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'engine', 'sound'))
import sfx, music as M
from sfx import SR, secs

D = 93.0; N = secs(D)
mus = np.zeros((N, 2), np.float32); fx = np.zeros((N, 2), np.float32)


def put(buf, x, t, db=0.0, pan=0.0):
    if x.ndim == 1: x = sfx.pan(x, pan) if pan else sfx.stereo(x)
    s = secs(t); e = min(N, s + len(x))
    if e > s and s >= 0: buf[s:e] += x[:e - s] * 10 ** (db / 20)


def chord(name):
    C = {'Am': ['A2', 'E3', 'A3', 'C4', 'E4'], 'F': ['F2', 'C3', 'F3', 'A3', 'C4'], 'C': ['C3', 'G3', 'C4', 'E4', 'G4'], 'G': ['G2', 'D3', 'G3', 'B3', 'D4'],
         'Em': ['E2', 'B2', 'E3', 'G3', 'B3'], 'Dm': ['D3', 'A3', 'D4', 'F4', 'A4'], 'E': ['E2', 'B2', 'E3', 'G#3', 'B3'],
         'D': ['D3', 'A3', 'D4', 'F#4', 'A4'], 'Bb': ['A#2', 'F3', 'A#3', 'D4', 'F4'], 'Gm': ['G2', 'D3', 'G3', 'A#3', 'D4'], 'Cm': ['C3', 'G3', 'C4', 'D#4', 'G4'],
         'Ab': ['G#2', 'D#3', 'G#3', 'C4', 'D#4'], 'Eb': ['D#3', 'A#3', 'D#4', 'G4', 'A#4'], 'Fm': ['F2', 'C3', 'F3', 'G#3', 'C4'], 'A': ['A2', 'E3', 'A3', 'C#4', 'E4'], 'Bm': ['B2', 'F#3', 'B3', 'D4', 'F#4']}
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



# ------------------------------------------------------------- ERA INSTRUMENTS (own patterns, no quotes of real songs)
_BN = {}
def bassnote(f, d, vol=0.5, bright=500):
    key = (round(f, 2), round(d, 3), bright)
    if key not in _BN: _BN[key] = _bassnote(f, d, 1.0, bright)
    return _BN[key] * vol


def _bassnote(f, d, vol=0.5, bright=500):
    n = secs(d); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + 0.35 * M.saw(f, n, 0, 3)
    return (sfx.lp(x.astype(np.float32), bright) * np.exp(-t * 2.5) * np.minimum(1, t / 0.004) * np.minimum(1, (d - t) / 0.02) * vol).astype(np.float32)


_SB = {}
def synbass(f, d, vol=0.4):
    key = (round(f, 2), round(d, 3))
    if key not in _SB: _SB[key] = _synbass(f, d)
    return _SB[key] * vol


def _synbass(f, d, vol=1.0):
    n = secs(d); t = np.arange(n) / SR
    x = (M.saw(f, n, -0.004, 1) + M.saw(f, n, 0.004, 2)) / 2
    cut = 300 + 1500 * np.exp(-t * 14)
    out = np.zeros(n, np.float32); B = 512
    for i in range(0, n, B): out[i:i + B] = sfx.lp(x[i:i + B], float(cut[i]), 1)
    return (out * np.minimum(1, (d - t) / 0.01) * vol).astype(np.float32)


def clap(seed=0, vel=1.0):
    n = secs(0.25); t = np.arange(n) / SR; r = np.random.default_rng(seed)
    env = sum(np.exp(-np.maximum(0, t - o) * 60) * (t >= o) for o in (0, 0.011, 0.022)) + 0.5 * np.exp(-t * 18)
    return (sfx.bp(r.standard_normal(n).astype(np.float32), 900, 3500) * env * vel).astype(np.float32)


def tamb(seed=0, vel=1.0):
    n = secs(0.18); t = np.arange(n) / SR
    return (sfx.hp(np.random.default_rng(seed).standard_normal(n).astype(np.float32), 6500) * np.exp(-t * 28) * vel).astype(np.float32)


def snap(seed=0):
    n = secs(0.12); t = np.arange(n) / SR
    return (sfx.bp(np.random.default_rng(seed).standard_normal(n).astype(np.float32), 1800, 4200) * np.exp(-t * 90)).astype(np.float32)


_GS = {}
def gated_snare(seed=0):
    seed = seed % 4
    if seed in _GS: return _GS[seed]
    x = sfx.reverb(M.snare(1.0, seed=seed), 1.2, 0.6, seed=seed); x = x.mean(1) if x.ndim == 2 else x
    n = min(len(x), secs(0.32)); y = x[:n].copy(); y[-secs(0.02):] *= np.linspace(1, 0, secs(0.02)); _GS[seed] = y.astype(np.float32); return _GS[seed]


def groove(t0, t1, bpm, style, prog, vol=0.0, bass_vol=0.5):
    beat = 60 / bpm; bar = beat * 4; t = t0; b = 0
    while t < t1 - 0.02:
        fs = chord(prog[int((t - t0) // bar) % len(prog)]); root = fs[0]
        if root > 130: root /= 2
        s16 = beat / 4
        if style == 'motown':
            if b % 4 in (0, 2): put(mus, M.kick(0.8), t, vol)
            if b % 4 in (1, 3): put(mus, M.snare(0.5, seed=b), t, vol - 4); put(mus, clap(b, 0.6), t, vol - 6, pan=0.2)
            for h in range(2): put(mus, tamb(b * 2 + h, 0.8 if h else 0.5), t + h * beat / 2, vol - 12, pan=0.4)
            for k, mult in enumerate((1, 1.5, 2, 1.5)): put(mus, bassnote(root * mult, beat * 0.45, bass_vol), t + k * 0 if k == 0 else t + beat * 0.5 * (k % 2), vol - 2) if k < 2 else None
        elif style == 'disco':
            put(mus, M.kick(0.9), t, vol)
            if b % 2 == 1: put(mus, M.snare(0.45, seed=b), t, vol - 5); put(mus, clap(b, 0.5), t, vol - 8)
            put(mus, sfx.hp(M.cymbal(0.25, 0.5, seed=b), 6000), t + beat / 2, vol - 13, pan=0.3)
            put(mus, bassnote(root, beat * 0.4, bass_vol, 700), t, vol - 2); put(mus, bassnote(root * 2, beat * 0.4, bass_vol * 0.8, 900), t + beat / 2, vol - 3)
        elif style == 'funk80':
            if b % 4 in (0,) or (b % 4 == 2): put(mus, M.kick(1.0), t, vol)
            if b % 4 == 2: put(mus, M.kick(0.7), t + s16 * 3, vol - 2)
            if b % 2 == 1: put(mus, gated_snare(b), t, vol - 3)
            for k in range(4):
                if (b * 4 + k) % 3 != 2: put(mus, synbass(root * (2 if k == 3 else 1), s16 * 0.9, bass_vol), t + k * s16, vol - 1)
                put(mus, sfx.hp(M.cymbal(0.06, 0.4, seed=b * 4 + k), 8000), t + k * s16, vol - 18, pan=0.2)
        elif style == 'stadium':
            put(mus, M.kick(1.0), t, vol)
            if b % 2 == 1: put(mus, gated_snare(b), t, vol - 1)
            if b % 8 == 7: [put(mus, M.tom(f, 0.8), t + i * s16, vol - 3) for i, f in enumerate((110, 95, 80, 66))]
            put(mus, synbass(root, beat * 0.45, bass_vol), t, vol - 1); put(mus, synbass(root, beat * 0.45, bass_vol), t + beat / 2, vol - 2)
        elif style == 'pulse':
            put(mus, synbass(root, s16 * 0.8, bass_vol), t, vol); put(mus, synbass(root, s16 * 0.8, bass_vol * 0.7), t + 2 * s16, vol - 2)
            if b % 2 == 1: put(mus, snap(b), t, vol - 8, pan=-0.3)
        t += beat; b += 1


def stabs(t0, t1, bpm, prog, vol=0.18, every=4, off=1.5):
    beat = 60 / bpm; t = t0; b = 0
    while t < t1 - 0.02:
        if b % every == 0:
            fs = chord(prog[int((t - t0) // (beat * 4)) % len(prog)])
            for k, f in enumerate(fs[1:4]): put(mus, M.brass(f * 2, beat * 0.35, vol / 3, seed=b + k), t + beat * off, pan=(k - 1) * 0.4)
        t += beat; b += 1


# ------------------------------------------------------------- SCORE
# 0  HOOK: stadium roar + dark swell, boom on the match cut (3.1)
pad_section(0.0, 3.1, ['Em'], vol=0.24, bright=1100, choir=0.07); put(mus, M.riser(2.2, 0.6), 0.9)
put(mus, M.boom(3.5, 1.0), 3.1, -2); put(mus, M.reverse_cymbal(1.0), 2.1, -6)
# 1  Gary: winter, piano + soft strings (C major, nostalgic)
for i, n in enumerate(['E5', 'D5', 'C5', 'G4', 'A4', 'G4', 'E4']): put(mus, M.piano(M.hz(n), 3.0, 0.34, seed=i), 3.3 + i * 0.55)
piano_arp(7.2, 14.85, ['C', 'Am', 'F', 'G'], vol=0.26)
pad_section(5.25, 14.85, ['C', 'Am', 'F', 'G'], vol=0.18, bright=1300)
# 2  Jackson 5: Motown-style groove (112 bpm), brass stabs
groove(14.85, 22.3, 112, 'motown', ['C', 'Am', 'F', 'G'], vol=-3, bass_vol=0.55)
stabs(14.85, 22.3, 112, ['C', 'Am', 'F', 'G'], vol=0.22)
pad_section(14.85, 22.3, ['C', 'Am', 'F', 'G'], vol=0.12, bright=2400)
# 3  1969 / 4 x #1: groove continues lighter, chime hits
groove(22.3, 29.8, 112, 'motown', ['F', 'G', 'Em', 'Am'], vol=-6, bass_vol=0.5)
for k in range(4): put(mus, M.cymbal(1.4, 0.5, seed=60 + k), 25.5 + k * 0.6, -14)
put(mus, M.riser(1.2, 0.5, 4), 28.6)
# 4  1979: disco (118 bpm), strings
groove(29.8, 35.7, 118, 'disco', ['Dm', 'G', 'Dm', 'G'], vol=-3, bass_vol=0.55)
pad_section(29.8, 35.7, ['Dm', 'G'], vol=0.2, bright=3200)
# 5  Thriller era: dark 80s synth-funk (116 bpm), eerie pad
groove(35.7, 40.1, 116, 'funk80', ['Em', 'Em', 'C', 'D'], vol=-2, bass_vol=0.5)
pad_section(35.7, 40.1, ['Em', 'C'], vol=0.16, bright=900, choir=0.06)
# 6  moonwalk: sparse pulse + snaps, slow motion swells (pitch kept, more space)
groove(40.1, 47.1, 100, 'pulse', ['Em', 'Em', 'Am', 'B' if False else 'Em'], vol=-4, bass_vol=0.45)
pad_section(42.3, 47.1, ['Em', 'C'], vol=0.16, bright=1500, choir=0.08)
put(mus, M.boom(3.0, 0.8), 42.3, -5)
# 7  8 Grammys: triumphant brass + choir
pad_section(47.1, 49.95, ['C', 'G'], vol=0.24, bright=3000, choir=0.12, brass=0.22)
for k in range(8): put(mus, M.piano(M.hz(['C6', 'E6', 'G6', 'C7'][k % 4]), 1.2, 0.25, seed=70 + k), 47.3 + k * 0.32)
# 8  Bad tour: stadium groove (120 bpm)
groove(49.95, 55.3, 120, 'stadium', ['Am', 'Am', 'F', 'G'], vol=-1, bass_vol=0.55)
stabs(49.95, 55.3, 120, ['Am', 'Am', 'F', 'G'], vol=0.24, every=2, off=0)
put(mus, M.cymbal(3.0, 1.0), 49.95, -4)
# 9  fame has a price: tense pulse, ticking, dissonant pad
groove(55.3, 60.0, 96, 'pulse', ['Em'], vol=-6, bass_vol=0.35)
pad_section(55.3, 60.0, ['Em', 'F'], vol=0.16, bright=800)
# 10 allegations: dark, minimal, low drone
pad_section(60.0, 65.2, ['Am', 'F'], vol=0.16, bright=700, oct_=0.5)
for i, n in enumerate(['E4', 'D4', 'C4', 'B3']): put(mus, M.piano(M.hz(n), 3.0, 0.24, seed=80 + i), 60.3 + i * 1.2)
# 11 verdict: tension resolves into a single major chord
pad_section(65.2, 69.2, ['Dm', 'G'], vol=0.16, bright=1100); pad_section(67.4, 69.2, ['C'], vol=0.18, bright=1800)
# 12 This Is It: hopeful piano build
piano_arp(69.2, 73.8, ['F', 'C', 'G', 'Am'], vol=0.28, step=1 / 4)
pad_section(69.2, 73.8, ['F', 'C', 'G', 'Am'], vol=0.18, bright=2000)
put(mus, M.riser(1.5, 0.4, 6), 72.3)
# 13 death: everything stops, single piano notes in a big empty room
for i, n in enumerate(['A4', 'E4', 'C4', 'A3']): put(mus, M.piano(M.hz(n), 4.0, 0.3, seed=90 + i), 74.0 + i * 1.1)
pad_section(74.6, 78.55, ['Am'], vol=0.08, bright=600, choir=0.05)
# 14 legacy: crowd sings, strings + choir build, final boom on the title
pad_section(78.55, 85.3, ['F', 'G', 'Am', 'C'], vol=0.24, bright=2400, choir=0.14)
piano_arp(78.55, 85.3, ['F', 'G', 'Am', 'C'], vol=0.24)
put(mus, M.riser(2.0, 0.6, 7), 83.3)
put(mus, M.boom(5.0, 1.0), 85.3, -1); put(mus, M.cymbal(4.0, 1.0), 85.3, -5); put(mus, M.taiko(1.0), 85.3, -4)
pad_section(85.3, 92.0, ['C', 'F', 'C'], vol=0.24, bright=2200, choir=0.14, brass=0.16)
put(mus, M.piano(M.hz('C4'), 5.0, 0.35, seed=99), 88.6); put(mus, M.piano(M.hz('G4'), 5.0, 0.3, seed=98), 88.6); put(mus, M.piano(M.hz('E5'), 5.0, 0.28, seed=97), 88.6)
fade = np.ones(N, np.float32); fade[secs(90.5):] = np.linspace(1, 0, N - secs(90.5)); mus *= fade[:, None]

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
def rain(d, seed=0):
    x = sfx.bp(R.standard_normal(secs(d)).astype(np.float32), 1500, 9000) * 0.5
    for k in range(int(d * 40)): s = secs(R.uniform(0, d)); x[s:s + 200] += R.uniform(0.2, 0.8) * np.exp(-np.arange(min(200, len(x) - s)) / 30)
    return x


def crackle(d, seed=0):
    x = sfx.lp(R.standard_normal(secs(d)).astype(np.float32), 3000) * 0.04
    for k in range(int(d * 25)): s = secs(R.uniform(0, d)); x[s:s + 60] += R.uniform(-1, 1) * np.exp(-np.arange(min(60, len(x) - s)) / 8)
    return x


def thunder(d=4.0, seed=0):
    t = np.arange(secs(d)) / SR
    return (sfx.lp(R.standard_normal(secs(d)).astype(np.float32), 180) * np.exp(-t * 1.0) * np.minimum(1, t / 0.15) * 4).astype(np.float32)


# hook: stadium roar
put(fx, crowd(3.1, seed=1, intensity=1.8), 0.0, -11)
# Gary: winter wind, distant steel mill hum, a few footsteps in the snow
put(fx, sfx.wind(11.7, seed=3, gust=0.6), 3.1, -28)
n = secs(11.7); tt = np.arange(n) / SR; hum = (sfx.lp(R.standard_normal(n).astype(np.float32), 120) * 2 + 0.2 * np.sin(2 * np.pi * 55 * tt)).astype(np.float32)
put(fx, hum, 3.1, -34)
for k in range(3): put(fx, sfx.lp(step(10 + k, 'cobble'), 900), 10.9 + k * 0.45, -26)
# Jackson 5: small audience, applause
put(fx, crowd(2.5, seed=4, intensity=0.6), 14.85, -22); put(fx, crowd(1.0, seed=5, intensity=0.9), 18.9, -20); put(fx, crowd(1.0, seed=6, intensity=1.0), 19.9, -20)
# vinyl
put(fx, crackle(2.9), 22.3, -14)
# TV show, age 11: screaming fans
put(fx, sfx.hp(crowd(1.9, seed=7, intensity=1.6), 600), 27.9, -16)
# studio: room tone
put(fx, sfx.lp(R.standard_normal(secs(5.9)).astype(np.float32), 400), 29.8, -48)
# Thriller street: thunder, night ambience
put(fx, thunder(4.0), 35.7, -10); put(fx, sfx.wind(4.4, seed=13, gust=0.4), 35.7, -34)
# moonwalk: the audience gasps and roars
put(fx, sfx.lp(crowd(2.2, seed=8, intensity=0.5), 900), 40.1, -26); put(fx, crowd(4.0, seed=9, intensity=1.7), 43.1, -15)
# Grammys: applause
put(fx, crowd(2.85, seed=10, intensity=1.2), 47.1, -18)
# Bad tour: stadium
put(fx, crowd(5.35, seed=11, intensity=1.9), 49.95, -14)
# paparazzi: shutters + flash whine
for k in range(45): put(fx, shutter(k), 55.3 + R.uniform(0, 4.6), -20, pan=R.uniform(-0.7, 0.7))
for k in range(6):
    n2 = secs(0.5); t2 = np.arange(n2) / SR; put(fx, (np.sin(2 * np.pi * (3000 + 4000 * t2) * t2) * np.exp(-t2 * 6) * 0.2).astype(np.float32), 55.6 + k * 0.7, -30)
# allegations: rain, a few shutters
put(fx, rain(5.2), 60.0, -26)
for k in range(10): put(fx, shutter(100 + k), 60.2 + R.uniform(0, 4.8), -26, pan=R.uniform(-0.7, 0.7))
# verdict: murmur + shutters, supporters cheer
put(fx, sfx.lp(crowd(4.0, seed=12, intensity=0.7), 1500), 65.2, -20)
for k in range(20): put(fx, shutter(200 + k), 65.3 + R.uniform(0, 3.8), -22, pan=R.uniform(-0.7, 0.7))
# This Is It: empty arena, footsteps
for k in range(6): put(fx, step(300 + k, 'concrete'), 69.4 + k * 0.6, -26)
# silence -> legacy: the crowd sings
put(fx, crowd(14.4, seed=14, intensity=1.2), 78.55, -17)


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


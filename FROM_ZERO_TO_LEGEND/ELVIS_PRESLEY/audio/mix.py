"""Elvis Presley – score (rockabilly shuffle, slap bass, slapback guitar, gospel organ, piano, strings, brass) + sound design + mix.
All patterns are generic idioms written here (12-bar/boogie forms); no Elvis songs, melodies or samples.
Everything procedural, no samples, no licensed music -> legally usable.
"""
import os, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'engine', 'sound'))
import sfx  # noqa: E402
import music as M  # noqa: E402
from sfx import SR, secs  # noqa: E402

DUR = 97.5
N = secs(DUR)
mus = np.zeros((N, 2), np.float32)   # music bus
fx = np.zeros((N, 2), np.float32)    # sound effects bus
amb = np.zeros((N, 2), np.float32)   # atmosphere bus


def st(x):
    return x if x.ndim == 2 else np.stack([x, x], 1).astype(np.float32)


def put(bus, t, x, g=1.0, p=0.0):
    x = st(x) * g
    if p: x = x * np.array([1 - max(0, p), 1 + min(0, p)], np.float32)
    i = secs(t)
    if i >= N: return
    n = min(len(x), N - i); bus[i:i + n] += x[:n]


def fade(x, a=0.05, r=0.3):
    n = len(x); e = np.ones(n, np.float32)
    na, nr = min(n, secs(a)), min(n, secs(r))
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return x * (e[:, None] if x.ndim == 2 else e)


# ------------------------------------------------------------------ sounds
def crowd(d, seed=0, level=1.0, swell=None):
    """Arena crowd: band-limited noise, slowly moving, optionally with a swell envelope [(t, g), ...]"""
    n = secs(d)
    x = sfx.bp(sfx.noise(d, seed), 250, 2600)
    x = x * (0.7 + 0.3 * sfx.slow_lfo(n, 0.6, seed))
    x = sfx.stereo(x, 0.9, seed)
    if swell:
        ts = np.arange(n) / SR; g = np.interp(ts, [p[0] for p in swell], [p[1] for p in swell]); x = x * g[:, None]
    return x * level


def city(d, seed=0):
    n = secs(d)
    rumble = sfx.lp(sfx.noise(d, seed), 180) * 1.5
    hiss = sfx.bp(sfx.noise(d, seed + 1), 500, 2500) * 0.25 * (0.6 + 0.4 * sfx.slow_lfo(n, 0.15, seed))
    return sfx.stereo((rumble + hiss).astype(np.float32), 0.8, seed)



_PC = {}
def pn(note, d=2.5, vel=0.7, seed=0):
    k = (note, round(d, 2), round(vel, 2))
    if k not in _PC: _PC[k] = M.piano(M.hz(note), d, vel, seed)
    return _PC[k]



def hat(vel=1.0, seed=0, open_=False):
    d = 0.35 if open_ else 0.06; n = secs(d); t = np.arange(n) / SR
    return (sfx.hp(np.random.default_rng(seed).standard_normal(n).astype(np.float32), 7000) * np.exp(-t * (12 if open_ else 70)) * vel * 0.5).astype(np.float32)

_SN = {}
def bsnare(seed=0):
    seed %= 3
    if seed not in _SN:
        x = M.snare(1.0, seed); x = sfx.reverb(x, 0.9, 0.3, seed=seed).mean(1)
        _SN[seed] = x.astype(np.float32)
    return _SN[seed]

_PW = {}
def power(note, d, vel=1.0):
    """distorted power chord (root + fifth + octave) – arena rock"""
    k = (note, round(d, 2))
    if k not in _PW:
        f = M.hz(note); n = secs(d)
        x = (M.saw(f, n, -0.004, 1) + M.saw(f * 1.5, n, 0.003, 2) * 0.7 + M.saw(f * 2, n, 0.002, 3) * 0.5)
        x = np.tanh(x * 2.5) * M.adsr(n, 0.005, 0.2, 0.75, 0.15)
        _PW[k] = sfx.lp(x.astype(np.float32), 3200) * 0.5
    return _PW[k] * vel


# ------------------------------------------------------------------ rockabilly instruments (self-made)
_KS = {}
def pluck(note, d=1.2, bright=0.5, seed=0):
    """Karplus-Strong string (twangy electric/acoustic guitar)"""
    k = (note, round(d, 2), round(bright, 2), seed % 4)
    if k not in _KS:
        f = M.hz(note); n = secs(d); p = max(2, int(SR / f))
        r = np.random.default_rng(seed); buf = r.uniform(-1, 1, p).astype(np.float32)
        out = np.zeros(n, np.float32); a = 0.5 + 0.49 * bright
        for i in range(n):
            j = i % p; out[i] = buf[j]; buf[j] = a * buf[j] + (1 - a) * 0.5 * (buf[j] + buf[(j + 1) % p]) * 0.996 if False else 0.996 * (a * buf[j] + (1 - a) * buf[(j + 1) % p])
        out *= np.minimum(1, (d - np.arange(n) / SR) / 0.05)
        _KS[k] = out
    return _KS[k]

def slapback(x, delay=0.12, g=0.45):
    y = st(x).copy(); dn = secs(delay)
    y[dn:] += st(x)[:-dn] * g if dn < len(y) else 0
    return y

_UB = {}
def ubass(note, d=0.45, vel=1.0):
    """slapped upright bass: low sine body + finger click"""
    k = (note, round(d, 2))
    if k not in _UB:
        f = M.hz(note); n = secs(d); t = np.arange(n) / SR
        x = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 5) * np.minimum(1, t / 0.004)
        x += sfx.bp(np.random.default_rng(1).standard_normal(n).astype(np.float32), 1500, 5000) * np.exp(-t * 120) * 0.5
        _UB[k] = (x * np.minimum(1, (d - t) / 0.03)).astype(np.float32)
    return _UB[k] * vel

def brush(vel=1.0, seed=0):
    n = secs(0.22); t = np.arange(n) / SR
    return (sfx.bp(np.random.default_rng(seed).standard_normal(n).astype(np.float32), 1200, 7000) * np.exp(-t * 18) * vel * 0.6).astype(np.float32)

_OR = {}
def organ(notes, d, vol=1.0):
    """drawbar organ chord with slow Leslie tremolo"""
    k = (tuple(notes), round(d, 2))
    if k not in _OR:
        n = secs(d); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
        for nn in notes:
            f = M.hz(nn)
            for h, a in ((1, 1), (2, 0.6), (3, 0.35), (4, 0.25), (0.5, 0.5)):
                x += a * np.sin(2 * np.pi * f * h * t + 0.002 * np.sin(2 * np.pi * 5.6 * t))
        x *= (0.85 + 0.15 * np.sin(2 * np.pi * 5.6 * t)) * M.adsr(n, 0.08, 0.2, 0.9, 0.6) / (len(notes) * 3)
        _OR[k] = sfx.lp(x.astype(np.float32), 2600)
    return _OR[k] * vol

def chord_notes(root, kind='7'):
    names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    r, o = root[:-1], int(root[-1]); i = names.index(r)
    ints = {'7': (0, 4, 7, 10), 'M': (0, 4, 7), 'm': (0, 3, 7), '6': (0, 4, 7, 9)}[kind]
    return [names[(i + s) % 12] + str(o + (i + s) // 12) for s in ints]

def shift(note, semis):
    names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    r, o = note[:-1], int(note[-1]); i = names.index(r) + semis
    return names[i % 12] + str(o + i // 12)

def rockabilly(t0, t1, bpm=168, roots=('E2', 'E2', 'A2', 'E2', 'B2', 'A2', 'E2', 'B2'), g=1.0, drums_=True, gtr=True, bass=True, swing=0.62):
    """generic rockabilly shuffle: walking/boogie slap bass, brush snare on 2 & 4, slapback guitar stabs"""
    b = 60 / bpm; t = t0; k = 0
    while t < t1 - 0.05:
        r = roots[k % len(roots)]
        for beat in range(4):
            tb = t + beat * b
            if tb >= t1: break
            if drums_:
                if beat in (0, 2): put(mus, tb, M.kick(0.8), 0.45 * g)
                if beat in (1, 3): put(mus, tb, brush(1.0, k * 4 + beat), 0.6 * g); put(mus, tb, M.snare(0.5, beat), 0.18 * g)
                put(mus, tb, hat(0.7, beat + k), 0.18 * g); put(mus, tb + b * swing, hat(0.45, beat + k + 7), 0.14 * g)
            if bass:
                step = (0, 4, 7, 9)[beat]
                put(mus, tb, ubass(shift(r, step), b * 0.9), 0.6 * g)
                put(mus, tb + b * swing, ubass(shift(r, step), b * 0.3, 0.5), 0.25 * g)
            if gtr and beat in (1, 3):
                for i, nn in enumerate(chord_notes(shift(r, 12), '6')[:3]):
                    put(mus, tb + i * 0.008, slapback(pluck(nn, b * 0.8, 0.7, i + k)), 0.16 * g, 0.25)
        t += 4 * b; k += 1

def fingerpick(t0, t1, chords, bpm=84, g=1.0):
    """soft acoustic fingerpicking (childhood)"""
    b = 60 / bpm; t = t0; k = 0
    while t < t1 - 0.1:
        c = chords[k % len(chords)]; ns = [c[0]] + c[1:] + [c[1]]
        for i in range(8):
            tt = t + i * b / 2
            if tt >= t1: break
            nn = ns[i % len(ns)] if i % 2 else (c[0] if i % 4 == 0 else shift(c[0], 7))
            put(mus, tt, pluck(nn, 1.6, 0.35, i + k), 0.32 * g, (-0.2 if i % 2 else 0.2))
        t += 4 * b; k += 1

def hymn(t0, t1, chords, dur=2.4, g=1.0):
    t = t0; k = 0
    while t < t1 - 0.2:
        d = min(dur, t1 - t)
        put(mus, t, organ(chords[k % len(chords)], d + 0.4), 0.55 * g)
        t += dur; k += 1

def screams(d, seed=0, level=1.0):
    """1950s fan screaming: band-limited high noise with fast swells"""
    n = secs(d); x = sfx.bp(sfx.noise(d, seed), 900, 4200)
    x = x * (0.6 + 0.4 * sfx.slow_lfo(n, 2.5, seed))
    return sfx.stereo(x, 0.9, seed) * level

E7, A7, B7 = chord_notes('E3'), chord_notes('A2'), chord_notes('B2')
GOS = [chord_notes('D3', 'M'), chord_notes('G2', 'M'), chord_notes('D3', 'M'), chord_notes('A2', '7')]
FOLK = [['G2', 'B2', 'D3'], ['C3', 'E3', 'G3'], ['G2', 'B2', 'D3'], ['D3', 'F#3', 'A3']]

# ---------------- 0–3.2 HOOK: the King on stage
put(mus, 0.0, M.boom(2.5, 0.8), 0.5); put(mus, 0.0, M.cymbal(3.0, 1.0), 0.35)
rockabilly(0.0, 3.1, 168, g=1.0)
for nn in ('E3', 'G#3', 'B3', 'E4'): put(mus, 0.0, M.brass(M.hz(nn), 1.2, 0.25), 0.5)
put(mus, 3.0, M.reverse_cymbal(0.4), 0.3)
# ---------------- 3.2–13.74 Tupelo: soft acoustic guitar
fingerpick(3.3, 13.6, FOLK, 84, 1.0)
put(mus, 7.24, M.strings(M.hz('G2'), 6.4, 0.18, 1200, 1.5), 0.45)
# ---------------- 13.74–20.28: twin, father, house lost – gospel organ, minor
hymn(13.74, 20.2, [chord_notes('E3', 'm'), chord_notes('C3', 'M'), chord_notes('A2', 'm'), chord_notes('B2', '7')], 1.6, 0.9)
put(mus, 13.74, pn('E4', 2.5, 0.4), 0.35); put(mus, 15.9, sfx.sub_hit(2.0, 40), 0.35)
# ---------------- 20.28–22.7 first guitar: hopeful strum
for k in range(4): put(mus, 20.4 + k * 0.6, slapback(pluck(['G3', 'B3', 'D4', 'G4'][k], 1.4, 0.6, k)), 0.4)
for nn in ('G3', 'B3', 'D4'): put(mus, 20.4, M.strings(M.hz(nn), 2.3, 0.16, 2200, 0.5), 0.45)
# ---------------- 22.7–27.46 Memphis: walking bass enters
rockabilly(22.7, 27.4, 150, g=0.55, drums_=True, gtr=False)
# ---------------- 27.46–35.36 Sun studio: stripped trio, building
rockabilly(27.46, 31.85, 150, g=0.5, drums_=False, gtr=True)
rockabilly(31.85, 35.3, 160, g=0.75)
# ---------------- 35.36–39.95 Opry: thin, then it falls apart
rockabilly(35.36, 37.6, 150, g=0.45, drums_=False)
put(mus, 37.7, ubass('E1', 1.5), 0.5); put(mus, 38.2, sfx.drone(1.8, root=41.2), 0.4)
# ---------------- 39.95 "He doesn't quit" – hit, then the band kicks in
put(mus, 40.0, M.boom(2.0, 0.9), 0.55); put(mus, 40.0, M.snare(1.0, 2), 0.4)
rockabilly(40.94, 45.9, 168, g=0.8)
put(mus, 43.6, M.cymbal(2.0, 1.0, 3), 0.3)
# ---------------- 45.94–53.66 1956: full band, gold record, TV
put(mus, 45.94, M.cymbal(3.0, 1.0, 5), 0.4); put(mus, 45.94, M.boom(2.0, 0.8), 0.45)
rockabilly(45.94, 53.6, 176, g=1.0)
for nn in ('E3', 'G#3', 'B3'): put(mus, 45.94, M.brass(M.hz(nn), 1.0, 0.25), 0.45)
# ---------------- 53.66–58.98 Army, then mother dies
b = 60 / 112
for k in range(int((56.6 - 53.66) / b)):
    put(mus, 53.66 + k * b, M.snare(0.8 if k % 4 == 0 else 0.5, k), 0.3); put(mus, 53.66 + k * b + b / 2, M.snare(0.4, k + 3), 0.18)
for nn in ('D3', 'F#3', 'A3'): put(mus, 53.66, M.brass(M.hz(nn), 2.8, 0.18), 0.35)
hymn(56.73, 58.95, [chord_notes('D3', 'm'), chord_notes('A2', '7')], 1.1, 1.0)
put(mus, 56.73, pn('A4', 2.0, 0.4), 0.3)
# ---------------- 58.98–62.49 1960s films: bright, light
rockabilly(58.98, 62.4, 132, roots=('C3', 'A2', 'F2', 'G2'), g=0.5, drums_=True, gtr=True)
for k, nn in enumerate(['E5', 'G5', 'A5', 'G5', 'E5', 'C5']): put(mus, 59.1 + k * 0.55, pluck(nn, 0.8, 0.8, k), 0.22, 0.3)
# ---------------- 62.49–67.7 '68 comeback: heavier blues shuffle with power chords
put(mus, 62.49, M.boom(2.5, 1.0), 0.55)
b = 60 / 120; t = 62.49; k = 0
while t < 67.6:
    r = ('E2', 'E2', 'A2', 'E2', 'B2', 'A2')[k % 6]
    for beat in range(4):
        tb = t + beat * b
        if tb >= 67.6: break
        put(mus, tb, M.kick(1.0), 0.55 if beat in (0, 2) else 0.0)
        if beat in (1, 3): put(mus, tb, bsnare(beat + k), 0.5)
        put(mus, tb, power(r, b * 0.55), 0.28); put(mus, tb + b * 0.62, power(r, b * 0.3), 0.18)
        put(mus, tb, ubass(shift(r, (0, 4, 7, 9)[beat]), b * 0.9), 0.55)
    t += 4 * b; k += 1
put(mus, 65.7, M.cymbal(2.5, 1.0, 7), 0.4)
# ---------------- 67.7–73.94 Aloha 1973: big 70s show band (brass, strings, timpani)
prog = [('E3', 'G#3', 'B3'), ('C#3', 'E3', 'G#3'), ('A2', 'C#3', 'E3'), ('B2', 'D#3', 'F#3')]
t = 67.7; i = 0
while t < 73.8:
    c = prog[i % 4]
    for nn in c:
        put(mus, t, M.strings(M.hz(nn), 1.7, 0.2, 2800, 0.2), 0.55); put(mus, t, M.brass(M.hz(nn), 0.8, 0.22), 0.45)
    put(mus, t, M.taiko(0.9), 0.45); put(mus, t + 0.8, M.kick(0.8), 0.4)
    for h in range(4): put(mus, t + h * 0.4, hat(0.7, h + i), 0.2)
    put(mus, t + 0.4, bsnare(i), 0.35); put(mus, t + 1.2, bsnare(i + 1), 0.35)
    t += 1.6; i += 1
put(mus, 67.7, M.cymbal(3.0, 1.0, 9), 0.45)
# ---------------- 73.94–78.96 16 August 1977: silence, one organ chord, piano
put(mus, 73.94, sfx.sub_hit(2.5, 38), 0.4)
put(mus, 74.3, organ(chord_notes('E3', 'm'), 4.6), 0.45)
for k, nn in enumerate(['B4', 'G4', 'E4', 'D4', 'E4']): put(mus, 74.6 + k * 0.85, pn(nn, 2.2, 0.4), 0.36)
# ---------------- 78.96–90.59 legacy: gospel build to the peak
t = 78.96; i = 0
while t < 90.4:
    c = GOS[i % 4]; amt = min(1.0, 0.45 + i * 0.1)
    put(mus, t, organ(c, 2.5), 0.45 * amt)
    for nn in c[:3]:
        put(mus, t, M.strings(M.hz(nn), 2.4, 0.2, 2600, 0.4), 0.55 * amt)
        put(mus, t, M.choir(M.hz(nn) * 2, 2.4, 0.13), 0.5 * amt if t > 83.8 else 0.25)
    put(mus, t, pn(shift(c[2], 12), 2.2, 0.5), 0.4)
    if t > 83.8: put(mus, t, M.taiko(0.9), 0.4 * amt); put(mus, t + 1.15, M.taiko(0.6), 0.3 * amt)
    t += 2.3; i += 1
put(mus, 89.0, M.riser(1.6, 1.0, 11), 0.45)
# ---------------- 90.59 finale: last band hit + big chord
put(mus, 90.59, M.boom(4.0, 1.0), 0.8); put(mus, 90.59, M.cymbal(4.0, 1.0, 12), 0.45)
for nn in ('D3', 'A3', 'D4', 'F#4'):
    put(mus, 90.59, M.choir(M.hz(nn), 5.0, 0.15), 0.7); put(mus, 90.59, M.strings(M.hz(nn), 5.2, 0.2, 2600, 0.3), 0.6); put(mus, 90.59, M.brass(M.hz(nn), 2.5, 0.22), 0.5)
rockabilly(90.59, 94.2, 168, roots=('D2', 'D2', 'G2', 'D2'), g=0.6)
put(mus, 94.2, organ(chord_notes('D3', 'M'), 3.0), 0.35)

# ---------------- ATMOSPHERE
put(amb, 0.0, fade(screams(3.4, 1, 1.0), 0.0, 0.5), 0.4)
put(amb, 3.2, fade(sfx.wind(10.5, 2, 0.5), 0.5, 0.8), 0.25)
put(amb, 15.87, fade(sfx.wind(4.5, 3, 0.4), 0.3, 0.5), 0.25)
put(amb, 22.7, fade(city(4.7, 4), 0.3, 0.4), 0.25)
put(amb, 35.36, fade(crowd(4.6, 5, 0.6), 0.3, 0.5), 0.22)           # Opry: barely any reaction
put(amb, 45.94, fade(screams(7.7, 6, 1.2), 0.2, 0.6), 0.4)
put(amb, 56.73, fade(sfx.lp(sfx.noise(2.3, 7), 2500), 0.3, 0.4), 0.15)  # rain
put(amb, 62.49, fade(screams(5.2, 8, 0.9), 0.3, 0.5), 0.3)
put(amb, 67.7, fade(crowd(6.2, 9, 1.2, [(0, 1.4), (3, 1.0), (6.2, 1.2)]), 0.2, 0.6), 0.38)
put(amb, 78.96, fade(crowd(4.9, 10, 0.8), 1.0, 0.8), 0.25)
put(amb, 90.59, fade(screams(4.0, 11, 1.0), 0.2, 1.5), 0.35)
# ---------------- SOUND EFFECTS
for k in range(5): put(fx, 15.9 + 0.5 + k * 0.45, sfx.footstep('stone', k), 0.2)
put(fx, 18.5, sfx.creak(1.0, 21), 0.25); put(fx, 19.6, sfx.latch(31), 0.3)
for k in range(4): put(fx, 22.8 + k * 0.6, sfx.footstep('stone', k + 6), 0.18)
n = secs(1.4); tt = np.arange(n) / SR; eng = sfx.lp(np.tanh(np.sin(2 * np.pi * np.cumsum(45 + 25 * np.minimum(1, tt / 0.8)) / SR) * 3) * np.minimum(1, tt / 0.2) * np.exp(-np.maximum(0, tt - 1.0) * 5), 1200).astype(np.float32)
put(fx, 25.5, eng, 0.3)                                               # truck engine
put(fx, 41.6, sfx.page_turn(1), 0.35)                                 # contract
for k in range(8): put(fx, 50.4 + k * 0.4, sfx.radio_static(0.03, 40 + k, 1.0), 0.15)  # TV studio camera clicks
for k in range(6): put(fx, 53.8 + k * 0.5, sfx.footstep('stone', k + 12), 0.2)
put(fx, 62.49, sfx.sub_hit(2.0, 42), 0.45)
put(fx, 90.59, sfx.sub_hit(2.5, 40), 0.55)
# ------------------------------------------------------------------ MIX
sr_v, v = wavfile.read(os.path.join(HERE, 'voice_final.wav'))
v = v.astype(np.float32) / (32768.0 if v.dtype == np.int16 else 1.0)
if v.ndim == 2: v = v.mean(1)
if sr_v != SR: v = signal.resample_poly(v, SR, sr_v).astype(np.float32)
voice = np.zeros(N, np.float32); voice[:min(N, len(v))] = v[:N]
voice = sfx.set_rms(voice[np.abs(voice) > 0] if False else voice, -20.0)

# Ducking: music -9 dB, atmosphere -6 dB under the voice (80 ms attack / 350 ms release)
env = np.sqrt(np.convolve(voice ** 2, np.ones(secs(0.05)) / secs(0.05), 'same'))
active = (env > 10 ** (-42 / 20)).astype(np.float32)
duck = np.zeros(N, np.float32); g = 0.0
a_up, a_dn = 1 / secs(0.08), 1 / secs(0.35)
for i in range(0, N, 48):
    tgt = active[i]; g = g + (a_up if tgt > g else -a_dn) * 48 if abs(tgt - g) > 1e-3 else tgt; g = min(1, max(0, g)); duck[i:i + 48] = g
mus_g = (10 ** (-9 / 20)) * duck + (1 - duck)
amb_g = (10 ** (-6 / 20)) * duck + (1 - duck)

music_bus = sfx.reverb(mus, 1.8, 0.18, seed=21)
music_bus = sfx.set_rms(music_bus, -24.0)
amb = sfx.set_rms(amb, -32.0) if np.any(amb) else amb
fx_bus = sfx.reverb(fx, 1.2, 0.15, seed=22)
mix = music_bus * mus_g[:, None] + amb * amb_g[:, None] + fx_bus * 0.9 + st(voice) * 1.0
# end: everything fades into the end card
tail = np.ones(N, np.float32); s0 = secs(95.6); tail[s0:] = np.linspace(1, 0, N - s0); mix *= tail[:, None]
peak = np.max(np.abs(mix)); mix = mix / max(1.0, peak / 1.1)
# soft limiter: only the loudest hits (punches/booms) are rounded off, the voice stays untouched
ax = np.abs(mix); mix = np.where(ax > 0.62, np.sign(mix) * (0.62 + 0.3 * np.tanh((ax - 0.62) / 0.3)), mix)
wavfile.write(os.path.join(HERE, 'mix.wav'), SR, mix.astype(np.float32))
wavfile.write(os.path.join(HERE, 'music_only.wav'), SR, (music_bus * tail[:, None]).astype(np.float32))
print('peak before', round(float(peak), 3), '| voice rms', round(sfx.rms_db(voice), 1), 'dB | music rms', round(sfx.rms_db(music_bus), 1), 'dB')

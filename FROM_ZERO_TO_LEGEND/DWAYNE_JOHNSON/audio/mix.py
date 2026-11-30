"""Dwayne Johnson – score (piano, strings, brass, choir, arena rock beat) + sound design + mix.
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

DUR = 94.0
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
def punch(vel=1.0, seed=0):
    n = secs(0.35); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * np.cumsum(70 + 90 * np.exp(-t * 40)) / SR) * np.exp(-t * 18)
    slap = sfx.bp(np.random.default_rng(seed).standard_normal(n).astype(np.float32), 900, 5000) * np.exp(-t * 60) * 0.8
    return (body + slap).astype(np.float32) * vel


def thud(vel=1.0):
    n = secs(0.9); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(48 + 50 * np.exp(-t * 20)) / SR) * np.exp(-t * 6)
    x += sfx.lp(np.random.default_rng(5).standard_normal(n).astype(np.float32), 700) * np.exp(-t * 14) * 0.7
    return x.astype(np.float32) * vel


def bell(vel=1.0):
    n = secs(2.2); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for f, a, d in ((1180, 1, 1.6), (2950, 0.5, 2.5), (4310, 0.3, 3.5), (640, 0.4, 1.2)):
        x += a * np.sin(2 * np.pi * f * t) * np.exp(-t * d)
    return (x * np.minimum(1, t / 0.002) * vel * 0.5).astype(np.float32)


def crowd(d, seed=0, level=1.0, swell=None):
    """Arena crowd: band-limited noise, slowly moving, optionally with a swell envelope [(t, g), ...]"""
    n = secs(d)
    x = sfx.bp(sfx.noise(d, seed), 250, 2600)
    x = x * (0.7 + 0.3 * sfx.slow_lfo(n, 0.6, seed))
    x = sfx.stereo(x, 0.9, seed)
    if swell:
        ts = np.arange(n) / SR; g = np.interp(ts, [p[0] for p in swell], [p[1] for p in swell]); x = x * g[:, None]
    return x * level


def siren(d, seed=0):
    n = secs(d); t = np.arange(n) / SR
    f = 750 + 380 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.55 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    x = sfx.lp(x.astype(np.float32), 2500)
    return sfx.reverb(x * 0.4, 2.0, 0.6, seed=seed)


def city(d, seed=0):
    n = secs(d)
    rumble = sfx.lp(sfx.noise(d, seed), 180) * 1.5
    hiss = sfx.bp(sfx.noise(d, seed + 1), 500, 2500) * 0.25 * (0.6 + 0.4 * sfx.slow_lfo(n, 0.15, seed))
    return sfx.stereo((rumble + hiss).astype(np.float32), 0.8, seed)


def gavel():
    n = secs(0.5); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 420 * t) * np.exp(-t * 35) + sfx.bp(np.random.default_rng(3).standard_normal(n).astype(np.float32), 800, 4000) * np.exp(-t * 80)
    return sfx.reverb(x.astype(np.float32), 1.4, 0.35)


def clang():
    n = secs(2.0); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for f, a in ((180, 1), (433, 0.6), (612, 0.5), (1210, 0.3), (2330, 0.2)):
        x += a * np.sin(2 * np.pi * f * t) * np.exp(-t * (2 + f / 400))
    x += sfx.bp(np.random.default_rng(4).standard_normal(n).astype(np.float32), 1000, 6000) * np.exp(-t * 40)
    return sfx.reverb(x * 0.6, 2.0, 0.45)


_PC = {}
def pn(note, d=2.5, vel=0.7, seed=0):
    k = (note, round(d, 2), round(vel, 2))
    if k not in _PC: _PC[k] = M.piano(M.hz(note), d, vel, seed)
    return _PC[k]



# ------------------------------------------------------------------ Hip-hop instruments (self-made)
def hat(vel=1.0, seed=0, open_=False):
    d = 0.35 if open_ else 0.06; n = secs(d); t = np.arange(n) / SR
    return (sfx.hp(np.random.default_rng(seed).standard_normal(n).astype(np.float32), 7000) * np.exp(-t * (12 if open_ else 70)) * vel * 0.5).astype(np.float32)

_BB = {}
def bass808(f, d, vel=1.0):
    k = (round(f, 1), round(d, 2))
    if k not in _BB:
        n = secs(d); t = np.arange(n) / SR
        x = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.5 * np.exp(-t * 30))) / SR) * np.exp(-t * 1.6) * np.minimum(1, (d - t) / 0.05)
        _BB[k] = np.tanh(x * 1.6).astype(np.float32)
    return _BB[k] * vel

_SN = {}
def bsnare(seed=0):
    seed %= 3
    if seed not in _SN:
        x = M.snare(1.0, seed); x = sfx.reverb(x, 0.9, 0.3, seed=seed).mean(1)
        _SN[seed] = x.astype(np.float32)
    return _SN[seed]

def vinyl(d, seed=3):
    n = secs(d); r = np.random.default_rng(seed)
    x = sfx.lp(r.standard_normal(n).astype(np.float32), 3000) * 0.05
    clicks = (r.random(n) > 0.9993).astype(np.float32) * r.uniform(-1, 1, n).astype(np.float32)
    return sfx.stereo(x + sfx.hp(clicks, 1500) * 0.6)

def boombap(t0, t1, bpm=90, kick=1.0, sn=1.0, hats=0.6, bassline=('A1', 'A1', 'F1', 'G1'), lofi=False, keys=None, g=1.0):
    """Boom-bap pattern: kick 1 + 2&, snare on 2 and 4, eighth-note hi-hats, 808 bass per bar"""
    b = 60 / bpm; bar = 4 * b; t = t0; k = 0
    buf = np.zeros((N, 2), np.float32)
    while t < t1 - 0.05:
        put(buf, t, M.kick(1.0), 0.8 * kick)
        put(buf, t + 2.5 * b, M.kick(0.8), 0.6 * kick)
        put(buf, t + b, bsnare(k), 0.5 * sn); put(buf, t + 3 * b, bsnare(k + 1), 0.5 * sn)
        for h in range(8): put(buf, t + h * b / 2 + (0.012 if h % 2 else 0), hat(0.9 if h % 2 == 0 else 0.6, h + k), 0.35 * hats)
        f = M.hz(bassline[k % len(bassline)])
        put(buf, t, bass808(f, min(bar, t1 - t) * 0.95), 0.45)
        if keys:
            ch = keys[k % len(keys)]
            for i, nn in enumerate(ch): put(buf, t + i * 0.02, pn(nn, bar * 0.9, 0.5), 0.35); put(buf, t + 2 * b, pn(nn, bar * 0.45, 0.35), 0.25)
        t += bar; k += 1
    if lofi:
        for c in range(2): buf[:, c] = sfx.lp(sfx.hp(buf[:, c], 200), 2800)
    mus[:] += buf * g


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

def rockbeat(t0, t1, bpm=100, chords=('E2', 'E2', 'C2', 'D2'), g=1.0, guitars=True):
    b = 60 / bpm; t = t0; k = 0
    while t < t1 - 0.05:
        put(mus, t, M.kick(1.0), 0.75 * g); put(mus, t + 2 * b, M.kick(0.9), 0.6 * g); put(mus, t + 2.5 * b, M.kick(0.7), 0.45 * g)
        put(mus, t + b, bsnare(k), 0.55 * g); put(mus, t + 3 * b, bsnare(k + 1), 0.55 * g)
        for h in range(8): put(mus, t + h * b / 2, hat(0.8, h + k), 0.3 * g)
        if guitars:
            c = chords[k % len(chords)]
            for h in range(8): put(mus, t + h * b / 2, power(c, b / 2 * 0.9), 0.32 * g)
        put(mus, t, bass808(M.hz(chords[k % len(chords)]) , min(4 * b, t1 - t) * 0.95), 0.35 * g)
        t += 4 * b; k += 1

def drums(t0, t1, bpm, g=1.0):
    b = 60 / bpm; t = t0; k = 0
    while t < t1 - 0.05:
        put(mus, t, M.kick(1.0), 0.6 * g)
        if k % 2: put(mus, t, M.snare(0.9, k), 0.3 * g)
        if k % 4 == 3: put(mus, t + b / 2, M.tom(110, 0.8), 0.3 * g)
        t += b; k += 1

Cm = [('C3', 'D#3', 'G3'), ('G#2', 'C3', 'D#3'), ('D#3', 'G3', 'A#3'), ('A#2', 'D3', 'F3')]
# ---------------- Hook 0–9: arena energy, then the lights die
put(mus, 0.0, M.boom(3.0, 1.0), 0.6); put(mus, 0.0, M.cymbal(3.0, 1.0), 0.35)
rockbeat(0.0, 6.0, 100, g=0.9)
put(mus, 3.3, M.boom(2.0, 0.8), 0.4)
put(mus, 6.1, sfx.sub_hit(2.5, 40), 0.6)
put(mus, 6.1, sfx.drone(3.2, root=65.41), 0.5)
# ---------------- Childhood 9–20.8: piano + strings (C minor)
t = 9.0; i = 0
while t < 20.6:
    c = Cm[i % 4]
    for k, nn in enumerate(c): put(mus, t + k * 0.05, pn(nn, 3.0, 0.42), 0.46)
    put(mus, t, M.strings(M.hz(c[0][:-1] + '2'), 2.3, 0.22, 1000, 0.6), 0.6)
    put(mus, t + 0.6, pn(['G4', 'D#4', 'F4', 'D4'][i % 4], 1.6, 0.5), 0.38)
    t += 2.3; i += 1
# ---------------- Football 20.8–30.3: driving drums, brass, stadium
drums(20.8, 27.4, 120, 0.9)
b = 0.5
for k in range(int((27.4 - 20.8) / (4 * b))):
    tt = 20.8 + k * 4 * b
    for nn in ('C3', 'G3', 'C4'): put(mus, tt, M.brass(M.hz(nn), 1.2, 0.2), 0.45)
put(mus, 23.6, M.cymbal(3.0, 1.0, 2), 0.45); put(mus, 23.6, M.boom(2.5, 0.9), 0.5)
for nn in ('C3', 'G3', 'D#4'): put(mus, 27.4, M.strings(M.hz(nn), 3.0, 0.22, 2400, 1.5), 0.6)
put(mus, 29.2, M.riser(1.8, 0.9, 5), 0.35)
# ---------------- Injury 30.3–32.2: hit, silence, ringing
put(fx, 31.0, punch(1.0, 3), 0.55); put(fx, 31.0, thud(1.0), 0.45); put(fx, 31.0, sfx.sub_hit(2.5, 38), 0.4)
n = secs(3.0); tt = np.arange(n) / SR; ring_ = (np.sin(2 * np.pi * 3400 * tt) * np.exp(-tt * 0.8) * 0.05).astype(np.float32); put(fx, 31.05, ring_, 1.0)
put(mus, 31.2, sfx.heartbeat(60, 1.2), 0.55)
# ---------------- Locker 32.2–37.7: lonely piano
for k, nn in enumerate(['G4', 'F4', 'D#4', 'D4', 'C4', 'D4', 'G3']): put(mus, 32.4 + k * 0.75, pn(nn, 2.2, 0.45), 0.42)
put(mus, 32.2, M.strings(M.hz('C2'), 5.5, 0.18, 600, 1.5), 0.6)
# ---------------- New start 37.7–48.2: building beat, debut, boos
drums(37.7, 41.7, 96, 0.6)
rockbeat(41.7, 46.6, 100, chords=('A2', 'A2', 'F2', 'G2'), g=0.6, guitars=False)
put(mus, 46.6, sfx.drone(1.8, root=55.0), 0.45)
put(mus, 47.0, M.riser(1.6, 1.0, 7), 0.45)
# ---------------- THE ROCK 48.2–60.1: massive arena rock
put(mus, 48.65, M.boom(3.5, 1.0), 0.8); put(mus, 48.65, M.cymbal(3.0, 1.0, 4), 0.45); put(fx, 48.65, sfx.sub_hit(2.5, 42), 0.6)
rockbeat(48.65, 56.4, 104, g=1.0)
put(mus, 53.0, M.cymbal(3.0, 1.0, 6), 0.45)
rockbeat(56.4, 60.1, 104, g=0.55, guitars=False)
# ---------------- Hollywood 60.1–77.7: epic orchestral build
prog = [('C3', 'E3', 'G3'), ('A2', 'C3', 'E3'), ('F2', 'A2', 'C3'), ('G2', 'B2', 'D3')]
t = 60.1; i = 0
while t < 77.5:
    c = prog[i % 4]; amt = min(1.0, 0.5 + i * 0.08)
    for nn in c:
        put(mus, t, M.strings(M.hz(nn), 2.2, 0.2, 2600, 0.3), 0.6 * amt)
        put(mus, t, M.brass(M.hz(nn), 1.6, 0.2), 0.4 * amt)
    put(mus, t, M.taiko(1.0), 0.5 * amt); put(mus, t + 1.1, M.taiko(0.7), 0.35 * amt)
    t += 2.2; i += 1
put(mus, 61.8, M.cymbal(3.0, 1.0, 8), 0.35)
# ---------------- Legacy 77.7–94: emotional to epic peak
t = 77.7; i = 0
while t < 87.4:
    c = prog[i % 4]
    for nn in c:
        put(mus, t, M.strings(M.hz(nn), 2.5, 0.2, 2600, 0.4), 0.6)
        put(mus, t, M.choir(M.hz(nn) * 2, 2.5, 0.13), 0.55 if t > 82 else 0.3)
    put(mus, t, pn(c[2][:-1] + '4', 2.4, 0.55), 0.45)
    if t > 82.5: put(mus, t, M.taiko(1.0), 0.5)
    t += 2.4; i += 1
put(mus, 86.0, M.riser(1.6, 1.0, 11), 0.45)
put(mus, 87.6, M.boom(4.0, 1.0), 0.85); put(mus, 87.6, M.cymbal(4.0, 1.0, 9), 0.45)
for nn in ('C3', 'G3', 'C4', 'E4'):
    put(mus, 87.6, M.choir(M.hz(nn), 6.0, 0.15), 0.75); put(mus, 87.6, M.strings(M.hz(nn), 6.2, 0.2, 2600, 0.3), 0.65); put(mus, 87.6, M.brass(M.hz(nn), 2.8, 0.22), 0.5)
rockbeat(87.6, 91.8, 104, g=0.6, guitars=True)

# ---------------- ATMOSPHERE
put(amb, 0.0, fade(crowd(6.3, 1, 1.4, [(0, 1.6), (3, 1.3), (6.3, 1.0)]), 0.0, 0.8), 0.45)
put(amb, 9.0, fade(city(5.0, 2), 0.3, 0.4), 0.3)
put(amb, 14.0, fade(crowd(2.5, 3, 0.6), 0.2, 0.3), 0.3)
put(amb, 20.8, fade(crowd(9.5, 4, 1.0, [(0, 0.6), (2.8, 0.6), (3.0, 1.6), (6, 1.0), (9.5, 0.6)]), 0.3, 0.6), 0.38)
put(amb, 41.7, fade(crowd(4.9, 5, 1.0), 0.3, 0.2), 0.35)
put(amb, 46.6, fade(sfx.lp(crowd(1.6, 6, 1.2), 600), 0.1, 0.3), 0.6)                # booing (low, dark)
put(amb, 48.65, fade(crowd(11.5, 7, 1.5, [(0, 2.0), (2.3, 1.6), (4.4, 2.0), (7.8, 1.1), (11.5, 1.0)]), 0.0, 0.6), 0.45)
put(amb, 69.9, fade(crowd(3.5, 8, 0.6), 0.2, 0.3), 0.3)
put(amb, 83.1, fade(crowd(10.9, 9, 1.3, [(0, 0.8), (4.5, 1.6), (10.9, 0.8)]), 0.5, 2.0), 0.4)
# ---------------- SOUND EFFECTS
for k in range(5): put(fx, 16.55 + k * 0.4, sfx.footstep('stone', k), 0.22)
for k in range(8): put(fx, 20.9 + k * 0.36, sfx.footstep('wood', k + 5), 0.25)
for k in range(4): put(fx, 39.9 + k * 0.55, thud(0.4), 0.35)          # bouncing off the ropes
for k in range(10): put(fx, 70.0 + k * 0.33, sfx.radio_static(0.04, 30 + k, 1.0), 0.25)   # camera shutters
n = secs(1.2); tt = np.arange(n) / SR; rev = sfx.lp(np.tanh(np.sin(2 * np.pi * np.cumsum(60 + 140 * np.minimum(1, tt / 0.6)) / SR) * 3) * np.exp(-np.maximum(0, tt - 0.7) * 4), 1800).astype(np.float32)
put(fx, 67.7, rev, 0.35)                                               # engine rev
put(fx, 87.6, sfx.sub_hit(2.5, 40), 0.6)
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
tail = np.ones(N, np.float32); s0 = secs(92.6); tail[s0:] = np.linspace(1, 0, N - s0); mix *= tail[:, None]
peak = np.max(np.abs(mix)); mix = mix / max(1.0, peak / 1.1)
# soft limiter: only the loudest hits (punches/booms) are rounded off, the voice stays untouched
ax = np.abs(mix); mix = np.where(ax > 0.62, np.sign(mix) * (0.62 + 0.3 * np.tanh((ax - 0.62) / 0.3)), mix)
wavfile.write(os.path.join(HERE, 'mix.wav'), SR, mix.astype(np.float32))
wavfile.write(os.path.join(HERE, 'music_only.wav'), SR, (music_bus * tail[:, None]).astype(np.float32))
print('peak before', round(float(peak), 3), '| voice rms', round(sfx.rms_db(voice), 1), 'dB | music rms', round(sfx.rms_db(music_bus), 1), 'dB')

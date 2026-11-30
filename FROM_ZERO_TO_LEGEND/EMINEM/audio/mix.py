"""Eminem – score (self-produced hip-hop instrumentals, piano, strings) + sound design + mix.
Everything procedural, no samples, no Eminem songs -> legally usable.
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

DUR = 99.5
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

# ------------------------------------------------------------------ MUSIC
Am = [('A3', 'C4', 'E4'), ('F3', 'A3', 'C4'), ('G3', 'B3', 'D4'), ('E3', 'G#3', 'B3')]
# Hook 0–7: dark, heartbeat, underground room tone
put(mus, 0.0, sfx.drone(7.2, root=55.0), 0.45)
put(mus, 0.0, M.boom(3.0, 1.0), 0.5)
put(mus, 0.4, sfx.heartbeat(76, 6.4), 0.55)
put(mus, 5.2, M.riser(1.8, 1.0), 0.5)
put(fx, 7.0, sfx.sub_hit(2.0, 45), 0.55)
# Childhood 7–18.7: sad piano (A minor), low strings
t = 7.2; i = 0
while t < 18.4:
    c = Am[i % 4]
    for k, nn in enumerate(c): put(mus, t + k * 0.05, pn(nn, 3.0, 0.42), 0.48)
    put(mus, t, M.strings(M.hz(c[0][:-1] + '2'), 2.4, 0.25, 900, 0.6), 0.65)
    put(mus, t + 0.6, pn(['E5', 'C5', 'B4', 'A4'][i % 4], 1.6, 0.5), 0.4)
    t += 2.4; i += 1
# Teenager 18.7–23.1: lo-fi beat from the tape recorder
put(amb, 18.72, fade(vinyl(4.4), 0.2, 0.2), 1.0)
boombap(19.2, 23.1, 90, kick=0.6, sn=0.6, hats=0.4, lofi=True, keys=Am, g=0.7)
# Underground battles 23.1–29.2: full boom-bap; drops out when he loses
boombap(23.1, 27.05, 90, keys=Am)
boombap(27.95, 29.2, 90, kick=0.7, sn=0.7, hats=0.5)
put(mus, 27.05, M.boom(2.0, 0.8), 0.4)
# Infinite 29.2–33.2: lonely, filtered
put(amb, 29.2, fade(vinyl(4.0, 5), 0.2, 0.3), 1.0)
boombap(29.2, 33.2, 84, kick=0.5, sn=0.5, hats=0.3, lofi=True, keys=[('A3', 'C4', 'E4'), ('F3', 'A3', 'C4')], g=0.6)
# Rap Olympics 33.2–36.5
boombap(33.2, 36.5, 92, keys=Am)
put(mus, 35.0, M.riser(1.5, 0.8, 4), 0.35)
# Dre / studio 36.5–42.05: heavier, powerful beat, piano stabs
boombap(36.5, 42.05, 94, kick=1.1, sn=1.1, bassline=('D2', 'D2', 'A#1', 'C2'), keys=[('D4', 'F4', 'A4'), ('D4', 'F4', 'A4'), ('A#3', 'D4', 'F4'), ('C4', 'E4', 'G4')])
put(mus, 42.05, M.boom(2.5, 1.0), 0.7); put(mus, 42.05, M.cymbal(2.5, 1.0), 0.35)
# Success 43.4–61.5: energetic, brass stabs, crowds
boombap(43.4, 61.4, 96, kick=1.1, sn=1.1, hats=0.8, bassline=('D2', 'D2', 'A#1', 'C2'), keys=[('D4', 'F4', 'A4'), ('D4', 'F4', 'A4'), ('A#3', 'D4', 'F4'), ('C4', 'E4', 'G4')])
b = 60 / 96
for k in range(int((61.4 - 43.4) / (4 * b))):
    tt = 43.4 + k * 4 * b
    for nn in ('D3', 'F3', 'A3'): put(mus, tt, M.brass(M.hz(nn), b * 1.5, 0.22), 0.5)
put(mus, 46.95, M.cymbal(3.0, 1.0, 2), 0.4); put(mus, 57.45, M.cymbal(3.0, 1.0, 3), 0.4)
put(mus, 59.9, M.riser(1.5, 0.7, 7), 0.3)
# Crisis 61.5–71.7: quiet, emotional; at the end only heartbeat
put(mus, 61.47, sfx.pad(10.5, freqs=(110.0, 130.81, 164.81, 196.0)), 0.3)
for k, nn in enumerate(['E4', 'D4', 'C4', 'B3', 'A3', 'C4', 'B3']): put(mus, 61.8 + k * 1.3, pn(nn, 2.4, 0.4), 0.38)
put(mus, 68.35, sfx.heartbeat(58, 3.3), 0.7)
# Recovery 71.7–75.8: dawn – strings rise, soft beat
for nn in ('A2', 'E3', 'A3', 'C#4'): put(mus, 71.7, M.strings(M.hz(nn), 4.2, 0.2, 2400, 1.2), 0.6)
boombap(73.68, 75.82, 90, kick=0.6, sn=0.6, hats=0.5, bassline=('A1',), lofi=True, g=0.7)
# Comeback & legacy 75.8–96: epic hip-hop with strings + choir
boombap(75.82, 93.0, 92, kick=1.1, sn=1.0, hats=0.7, bassline=('A1', 'F1', 'C2', 'G1'), keys=[('A3', 'C#4', 'E4'), ('F3', 'A3', 'C4'), ('C4', 'E4', 'G4'), ('G3', 'B3', 'D4')])
prog = [('A2', 'C#3', 'E3'), ('F2', 'A2', 'C3'), ('C3', 'E3', 'G3'), ('G2', 'B2', 'D3')]
b = 60 / 92; t = 75.82; i = 0
while t < 92.8:
    for nn in prog[i % 4]:
        put(mus, t, M.strings(M.hz(nn), 4 * b, 0.18, 2400, 0.3), 0.55)
        if t > 83.8: put(mus, t, M.choir(M.hz(nn) * 2, 4 * b, 0.12), 0.55)
    t += 4 * b; i += 1
put(mus, 91.6, M.riser(1.5, 1.0, 11), 0.45)
put(mus, 93.1, M.boom(4.0, 1.0), 0.8); put(mus, 93.1, M.cymbal(4.0, 1.0, 5), 0.45)
for nn in ('A2', 'E3', 'A3', 'C#4'):
    put(mus, 93.1, M.choir(M.hz(nn), 5.5, 0.15), 0.75); put(mus, 93.1, M.strings(M.hz(nn), 5.8, 0.2, 2600, 0.3), 0.6); put(mus, 93.1, M.brass(M.hz(nn), 2.5, 0.22), 0.5)

# ------------------------------------------------------------------ ATMOSPHERE
put(amb, 0.0, fade(crowd(7.0, 1, 0.4), 0.3, 0.1), 0.25)
put(amb, 7.0, fade(city(11.7, 1), 0.05, 0.4), 0.3)
put(amb, 23.1, fade(crowd(6.1, 3, 1.0, [(0, 0.6), (2.75, 0.8), (2.9, 1.6), (3.6, 0.8), (3.95, 1.6), (4.8, 1.0), (6.1, 0.3)]), 0.2, 0.3), 0.35)
put(amb, 33.2, fade(crowd(3.3, 4, 1.0), 0.2, 0.3), 0.35)
put(amb, 43.4, fade(crowd(3.5, 5, 1.2, [(0, 1.5), (3.5, 1.0)]), 0.0, 0.4), 0.38)
put(amb, 46.95, fade(crowd(5.55, 6, 1.3), 0.2, 0.3), 0.4)
put(amb, 57.45, fade(crowd(4.0, 7, 1.4, [(0, 1.0), (2, 1.6), (4, 1.2)]), 0.2, 0.5), 0.42)
put(amb, 61.47, fade(sfx.stereo(sfx.bp(sfx.noise(4.6, 11), 800, 9000)) * 0.4, 0.4, 0.6), 0.5)   # rain
put(amb, 75.82, fade(crowd(4.2, 8, 1.2), 0.3, 0.3), 0.38)
put(amb, 80.02, fade(crowd(3.8, 9, 1.0, [(0, 1.4), (3.8, 0.8)]), 0.1, 0.4), 0.35)
put(amb, 88.5, fade(crowd(9.0, 10, 0.7, [(0, 0.3), (4.6, 0.8), (6, 1.2), (9, 0.4)]), 0.6, 2.0), 0.3)

# ------------------------------------------------------------------ SOUND EFFECTS
put(fx, 17.4, punch(0.6, 3), 0.5)                                   # shove at school
for k in range(4): put(fx, 28.0 + k * 0.3, sfx.footstep('stone', k), 0.25)
for k in range(7): put(fx, 71.75 + k * 0.28, sfx.footstep('stone', k + 20), 0.25)   # running at dawn
put(fx, 36.7, sfx.radio_static(0.5, 8, 0.6), 0.15)                  # tape starts
put(fx, 42.05, sfx.sub_hit(2.0, 45), 0.5)
put(fx, 93.1, sfx.sub_hit(2.5, 40), 0.55)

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
tail = np.ones(N, np.float32); s0 = secs(97.6); tail[s0:] = np.linspace(1, 0, N - s0); mix *= tail[:, None]
peak = np.max(np.abs(mix)); mix = mix / max(1.0, peak / 1.1)
# soft limiter: only the loudest hits (punches/booms) are rounded off, the voice stays untouched
ax = np.abs(mix); mix = np.where(ax > 0.62, np.sign(mix) * (0.62 + 0.3 * np.tanh((ax - 0.62) / 0.3)), mix)
wavfile.write(os.path.join(HERE, 'mix.wav'), SR, mix.astype(np.float32))
wavfile.write(os.path.join(HERE, 'music_only.wav'), SR, (music_bus * tail[:, None]).astype(np.float32))
print('peak before', round(float(peak), 3), '| voice rms', round(sfx.rms_db(voice), 1), 'dB | music rms', round(sfx.rms_db(music_bus), 1), 'dB')

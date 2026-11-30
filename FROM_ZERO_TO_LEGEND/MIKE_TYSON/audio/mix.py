"""Mike Tyson – score + sound design + mix (everything procedural, no third-party samples -> legally usable).
Chapters (seconds): Hook 0-4 · Childhood 4-22.9 (quiet, oppressive) · Training 22.9-33.3 (driving)
· Rise 33.3-44 · World title 44-51.8 (epic) · Fall 51.8-63.6 (dark) · Comeback/Holyfield 63.6-74.4
· End of career/stage 74.4-81 · Legacy 81-98 (powerful, reflective).
Output: audio/mix.wav (48 kHz stereo), audio/music_only.wav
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

DUR = 98.0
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


# ------------------------------------------------------------------ MUSIC
# Hook 0–4: drone + heartbeat + riser into the hard cut
put(mus, 0.0, sfx.drone(4.3, root=36.71), 0.5)
put(mus, 0.0, M.boom(3.0, 1.0), 0.55)
put(mus, 0.3, sfx.heartbeat(70, 3.6), 0.6)
put(mus, 2.3, M.riser(1.7, 1.0), 0.5)
put(fx, 4.0, sfx.sub_hit(2.0, 45), 0.55)

# Childhood 4–22.9: sad piano (D minor), low strings, heartbeat-like pulse
chords = [('D3', 'F3', 'A3'), ('A#2', 'D3', 'F3'), ('G2', 'A#2', 'D3'), ('A2', 'C#3', 'E3')]
melody = ['A4', 'F4', 'E4', 'D4', 'F4', 'E4', 'D4', 'C#4']
t = 4.3; i = 0
while t < 22.6:
    c = chords[i % 4]
    for k, nn in enumerate(c): put(mus, t + k * 0.05, pn(nn, 3.0, 0.45), 0.5)
    put(mus, t, M.strings(M.hz(c[0][:-1] + str(int(c[0][-1]) - 1)), 2.4, 0.25, 900, 0.6), 0.7)
    put(mus, t + 0.6, pn(melody[(2 * i) % 8], 1.6, 0.55), 0.45)
    put(mus, t + 1.5, pn(melody[(2 * i + 1) % 8], 1.6, 0.5), 0.4)
    t += 2.4; i += 1
put(mus, 19.4, M.riser(3.4, 0.6, 3), 0.25)

# Training 22.9–33.3: driving, motivating (D minor, 96 BPM, kick + toms + string ostinato)
bpm = 96; beat = 60 / bpm
t = 22.92; k = 0
while t < 33.2:
    put(mus, t, M.kick(1.0), 0.55)
    if k % 2 == 1: put(mus, t, M.snare(0.8, k), 0.25)
    if k % 4 == 3: put(mus, t + beat / 2, M.tom(110, 0.8), 0.3)
    f0 = M.hz(['D3', 'D3', 'F3', 'G3'][(k // 4) % 4])
    for s in range(2): put(mus, t + s * beat / 2, M.strings(f0 * (1 if s == 0 else 2), beat / 2 * 0.95, 0.22, 2400, 0.02), 0.55)
    t += beat; k += 1
put(mus, 31.8, M.riser(1.5, 1.0, 5), 0.45)

# Rise 33.3–44: arena drums 104 BPM + brass stabs
bpm = 104; beat = 60 / bpm
t = 33.32; k = 0
while t < 43.9:
    put(mus, t, M.kick(1.0), 0.6)
    if k % 2 == 1: put(mus, t, M.snare(1.0, k), 0.32)
    if k % 8 == 0:
        for nn in ('D3', 'F3', 'A3'): put(mus, t, M.brass(M.hz(nn), beat * 1.6, 0.3), 0.6)
    t += beat; k += 1
put(mus, 42.82, M.boom(3.0, 1.0), 0.7)     # "It's over" – slow motion

# World title 44–51.8: epic (D major), choir, brass, taiko, cymbal
put(mus, 44.02, M.cymbal(3.5, 1.0), 0.45)
prog = [('D3', 'F#3', 'A3'), ('A#2', 'D3', 'F3'), ('F2', 'A2', 'C3'), ('A2', 'C#3', 'E3')]
t = 44.02; i = 0
while t < 51.6:
    c = prog[i % 4]
    for nn in c:
        put(mus, t, M.choir(M.hz(nn) * 2, 2.0, 0.16), 0.7)
        put(mus, t, M.brass(M.hz(nn), 1.8, 0.22), 0.55)
    put(mus, t, M.taiko(1.0), 0.6); put(mus, t + 0.95, M.taiko(0.7), 0.45)
    t += 1.9; i += 1
put(mus, 49.42, M.boom(2.5, 1.0), 0.6)

# Fall 51.8–63.6: tension, then silence/drone for the knockout, dark pad for court/prison
put(mus, 51.82, sfx.drone(2.0, root=36.71), 0.5)
put(mus, 51.82, M.riser(1.7, 0.8, 9), 0.35)
put(mus, 53.52, sfx.drone(10.5, root=36.71, seed=8), 0.75)
put(mus, 56.92, sfx.pad(6.8), 0.35)
for k, nn in enumerate(['D4', 'C#4', 'A#3', 'A3']): put(mus, 57.3 + k * 1.45, pn(nn, 2.2, 0.45), 0.4)

# Comeback 63.6–74.4: light, then tension (Holyfield), disqualification
for nn in ('D3', 'A3', 'F#4'): put(mus, 63.62, M.strings(M.hz(nn), 3.4, 0.22, 2600, 1.0), 0.6)
put(mus, 65.32, M.cymbal(2.5, 1.0, 3), 0.35)
for nn in ('D3', 'F#3', 'A3'): put(mus, 65.32, M.brass(M.hz(nn), 1.5, 0.3), 0.6)
t = 66.92; k = 0
while t < 72.0:
    put(mus, t, M.tom(70 if k % 2 else 95, 0.9), 0.45)
    if k % 4 == 0: put(mus, t, M.strings(M.hz('D2'), 1.0, 0.3, 700, 0.05), 0.6)
    t += 0.5; k += 1
put(mus, 72.02, sfx.sting(2.4), 0.45)

# End of career / stage 74.4–81: lonely piano
for k, nn in enumerate(['F4', 'E4', 'D4', 'A3', 'A#3', 'A3', 'D4']): put(mus, 74.6 + k * 0.95, pn(nn, 2.4, 0.45), 0.42)
put(mus, 74.42, M.strings(M.hz('D2'), 6.5, 0.2, 600, 1.5), 0.6)

# Legacy 81–98: building, powerful, reflective (D minor -> D major ending)
prog = [('D3', 'F3', 'A3'), ('A#2', 'D3', 'F3'), ('F2', 'A2', 'C3'), ('C3', 'E3', 'G3')]
t = 81.0; i = 0
while t < 91.2:
    c = prog[i % 4]; amt = min(1.0, 0.45 + i * 0.12)
    for nn in c:
        put(mus, t, M.strings(M.hz(nn), 2.6, 0.2, 2400, 0.4), 0.6 * amt)
        if t > 86.5: put(mus, t, M.choir(M.hz(nn) * 2, 2.6, 0.14), 0.6)
    put(mus, t, pn(c[2][:-1] + '4', 2.5, 0.6), 0.5)
    if t > 86.5: put(mus, t, M.taiko(1.0), 0.55); put(mus, t + 1.2, M.taiko(0.7), 0.4)
    t += 2.4; i += 1
put(mus, 89.8, M.riser(1.5, 1.0, 11), 0.45)
put(mus, 91.3, M.boom(4.0, 1.0), 0.8)
put(mus, 91.3, M.cymbal(4.0, 1.0, 5), 0.45)
for nn in ('D3', 'F#3', 'A3', 'D4'):
    put(mus, 91.3, M.choir(M.hz(nn), 6.5, 0.16), 0.75)
    put(mus, 91.3, M.strings(M.hz(nn), 6.6, 0.22, 2600, 0.3), 0.65)
    put(mus, 91.3, M.brass(M.hz(nn), 3.0, 0.25), 0.5)

# ------------------------------------------------------------------ ATMOSPHERE
put(amb, 4.0, fade(city(18.9, 1), 0.05, 0.4), 0.35)
put(amb, 19.48, fade(siren(3.5, 2), 0.3, 0.5), 0.35)
put(amb, 33.32, fade(crowd(10.7, 3, 1.0, [(0, 0.5), (3, 0.6), (9, 0.9), (10.7, 1.4)]), 0.3, 0.1), 0.35)
put(amb, 44.02, fade(crowd(7.8, 4, 1.0, [(0, 1.8), (2, 1.4), (7.8, 0.9)]), 0.0, 0.5), 0.45)   # cheering
put(amb, 51.82, fade(crowd(5.1, 5, 1.0, [(0, 0.8), (2.6, 0.5), (3.0, 1.5), (5.1, 0.6)]), 0.1, 0.6), 0.3)
put(amb, 65.32, fade(crowd(1.6, 6, 1.4), 0.05, 0.3), 0.4)
put(amb, 66.92, fade(crowd(7.5, 7, 1.0, [(0, 0.6), (3.9, 0.7), (4.1, 1.8), (5.1, 1.6), (7.5, 1.0)]), 0.2, 0.5), 0.38)
put(amb, 78.32, fade(crowd(2.7, 8, 0.5, [(0, 0.2), (2.0, 0.6), (2.7, 0.3)]), 0.3, 0.6), 0.3)
put(amb, 86.68, fade(crowd(11.3, 9, 0.6, [(0, 0.2), (4.6, 0.6), (6.0, 1.0), (11.3, 0.4)]), 0.6, 2.0), 0.3)

# ------------------------------------------------------------------ SOUND EFFECTS
# Footsteps of the boy (shot 2) and the walk-in (shot 11)
for k in range(7): put(fx, 4.25 + k * 0.4, sfx.footstep('stone', k), 0.25)
for k in range(5): put(fx, 33.5 + k * 0.38, sfx.footstep('wood', k + 10), 0.2)
# Training punches: rig cycle 12 frames (0.4 s), peak 2 frames after the cycle start
def jab_times(a, b, offset):
    out = []
    for f in range(int(a * 30), int(b * 30)):
        if (f + offset) % 12 == 2: out.append(f / 30)
    return out
for tt in jab_times(22.95, 26.15, 7): put(fx, tt, punch(0.5, int(tt * 10)), 0.35, -0.2)   # Tyson on the pads
for tt in jab_times(29.35, 33.3, 14): put(fx, tt, punch(0.7, int(tt * 10)), 0.45)          # punching bag
# Bell / fights
for k in range(3): put(fx, 39.35 + k * 0.28, bell(), 0.35)
put(fx, 41.82, bell(), 0.45)
for tt, g in ((36.71, 1.0), (42.24, 1.0), (54.46, 0.9), (70.9, 0.8)): put(fx, tt, punch(1.0, int(tt)), g * 0.9)
for tt in (38.97, 43.95, 56.70): put(fx, tt, thud(1.0), 0.8)
# Court / prison / gate
for k in range(3): put(fx, 57.25 + k * 0.35, gavel(), 0.5)
put(fx, 61.72, clang(), 0.6)
put(fx, 63.75, sfx.creak(1.4, 20, 0.8), 0.35)
# Disqualification
put(fx, 72.32, sfx.sub_hit(2.0, 50), 0.6)
# Final stamp / title
put(fx, 91.3, sfx.sub_hit(2.5, 40), 0.6)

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
tail = np.ones(N, np.float32); s0 = secs(96.0); tail[s0:] = np.linspace(1, 0, N - s0); mix *= tail[:, None]
peak = np.max(np.abs(mix)); mix = mix / max(1.0, peak / 1.1)
# soft limiter: only the loudest hits (punches/booms) are rounded off, the voice stays untouched
ax = np.abs(mix); mix = np.where(ax > 0.62, np.sign(mix) * (0.62 + 0.3 * np.tanh((ax - 0.62) / 0.3)), mix)
wavfile.write(os.path.join(HERE, 'mix.wav'), SR, mix.astype(np.float32))
wavfile.write(os.path.join(HERE, 'music_only.wav'), SR, (music_bus * tail[:, None]).astype(np.float32))
print('peak before', round(float(peak), 3), '| voice rms', round(sfx.rms_db(voice), 1), 'dB | music rms', round(sfx.rms_db(music_bus), 1), 'dB')

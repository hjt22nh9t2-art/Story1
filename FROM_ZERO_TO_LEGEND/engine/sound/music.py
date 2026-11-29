"""FROM ZERO TO LEGEND – procedural film score (no samples, royalty-free because self-made).
Instruments: piano, strings pad, brass, choir pad, drums (kick/snare/toms/cymbal), sub hits, risers.
48 kHz, stereo float32.
"""
import numpy as np
from scipy import signal
import sfx
from sfx import SR, secs

NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}


def hz(name):
    """'A3' -> Hz"""
    n, o = name[:-1], int(name[-1]); return 440.0 * 2 ** ((NOTE[n] + (o - 4) * 12 - 9) / 12)


def adsr(n, a=0.01, d=0.1, s=0.7, r=0.3):
    t = np.arange(n) / SR; dur = n / SR
    env = np.where(t < a, t / max(a, 1e-4), np.where(t < a + d, 1 - (1 - s) * (t - a) / max(d, 1e-4), s))
    rel = np.clip((dur - t) / max(r, 1e-4), 0, 1)
    return (env * rel).astype(np.float32)


def piano(f, d=2.5, vel=0.8, seed=0):
    n = secs(d); t = np.arange(n) / SR; r = np.random.default_rng(seed)
    out = np.zeros(n, np.float32)
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)
        if fk > 16000: break
        dec = np.exp(-t * (1.1 + 0.9 * k) * (0.6 + f / 900))
        out += (vel ** (0.6 + k * 0.15)) * np.sin(2 * np.pi * fk * t + r.uniform(0, 6)) * dec / k ** 1.15
    click = sfx.lp(r.standard_normal(n).astype(np.float32), 3000) * np.exp(-t * 300) * 0.05 * vel
    out = (out + click) * np.minimum(1, t / 0.003)
    return out * vel


def saw(f, n, detune=0.0, seed=0):
    t = np.arange(n) / SR; ph = np.random.default_rng(seed).uniform(0, 1)
    return (2 * ((f * (1 + detune) * t + ph) % 1) - 1).astype(np.float32)


def strings(f, d, vol=0.3, bright=2200, attack=0.8, seed=0):
    n = secs(d); t = np.arange(n) / SR
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t + seed)
    x = np.zeros(n, np.float32)
    for i, dt in enumerate([-0.006, -0.002, 0.003, 0.007]):
        ph = np.cumsum(f * (1 + dt) * vib) / SR + np.random.default_rng(seed + i).uniform(0, 1)
        x += (2 * (ph % 1) - 1).astype(np.float32)
    x = sfx.lp(x / 4, bright, 2) * adsr(n, attack, 0.3, 0.85, min(1.2, d * 0.4))
    return x * vol


def brass(f, d, vol=0.3, seed=0):
    n = secs(d); t = np.arange(n) / SR
    x = (saw(f, n, -0.003, seed) + saw(f, n, 0.004, seed + 1) + 0.5 * saw(f * 2, n, 0.001, seed + 2)) / 2.5
    cutoff = 600 + 2200 * np.minimum(1, t / 0.25) * np.exp(-t * 0.6)
    # time-varying lowpass (in blocks)
    out = np.zeros(n, np.float32); B = 2048
    for i in range(0, n, B):
        b, a = signal.butter(2, min(0.99, cutoff[i] / (SR / 2)), 'low'); out[i:i + B] = signal.lfilter(b, a, x[i:i + B])
    return out * adsr(n, 0.06, 0.2, 0.8, 0.4) * vol


def choir(f, d, vol=0.2, seed=0):
    n = secs(d); t = np.arange(n) / SR
    x = np.zeros(n, np.float32)
    for i, dt in enumerate([-0.004, 0.0, 0.005]):
        x += np.sin(2 * np.pi * f * (1 + dt) * t + i) + 0.35 * np.sin(2 * np.pi * 2 * f * (1 + dt) * t) + 0.15 * np.sin(2 * np.pi * 3 * f * t)
    # "aah" formants
    y = sfx.bp(x, 650, 1100, 2) * 1.4 + sfx.bp(x, 250, 500, 2) * 0.7
    return y * adsr(n, 1.0, 0.5, 0.9, 1.0) * vol * (1 + 0.05 * np.sin(2 * np.pi * 4.8 * t))


def kick(vel=1.0):
    n = secs(0.5); t = np.arange(n) / SR
    f = 45 + 95 * np.exp(-t * 30); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    x += sfx.lp(np.random.default_rng(1).standard_normal(n).astype(np.float32), 4000) * np.exp(-t * 120) * 0.2
    return (x * vel).astype(np.float32)


def snare(vel=1.0, seed=0):
    n = secs(0.4); t = np.arange(n) / SR
    nz = sfx.bp(np.random.default_rng(seed).standard_normal(n).astype(np.float32), 1500, 9000) * np.exp(-t * 18)
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.6
    return ((nz + tone) * vel).astype(np.float32)


def tom(f=90, vel=1.0):
    n = secs(0.8); t = np.arange(n) / SR
    ff = f * (1 + 0.6 * np.exp(-t * 20)); x = np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t * 5)
    return (x * vel).astype(np.float32)


def taiko(vel=1.0):
    n = secs(1.6); t = np.arange(n) / SR
    ff = 62 * (1 + 0.8 * np.exp(-t * 25)); x = np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t * 3.5)
    x += sfx.lp(np.random.default_rng(3).standard_normal(n).astype(np.float32), 900) * np.exp(-t * 25) * 0.5
    return (x * vel).astype(np.float32)


def cymbal(d=3.0, vel=1.0, seed=0):
    n = secs(d); t = np.arange(n) / SR
    x = sfx.hp(np.random.default_rng(seed).standard_normal(n).astype(np.float32), 5000) * np.exp(-t * 1.6)
    x += sfx.bp(np.random.default_rng(seed + 1).standard_normal(n).astype(np.float32), 3000, 7000) * np.exp(-t * 3) * 0.5
    return (x * vel * 0.5).astype(np.float32)


def boom(d=4.0, vel=1.0):
    n = secs(d); t = np.arange(n) / SR
    f = 32 + 40 * np.exp(-t * 4); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.0)
    x += sfx.lp(np.random.default_rng(9).standard_normal(n).astype(np.float32), 300) * np.exp(-t * 6) * 0.6
    return (x * vel).astype(np.float32)


def riser(d=2.0, vel=1.0, seed=0):
    n = secs(d); t = np.arange(n) / SR; k = t / d
    nz = np.random.default_rng(seed).standard_normal(n).astype(np.float32)
    out = np.zeros(n, np.float32); B = 1024
    for i in range(0, n, B):
        fc = 300 + 7000 * k[i] ** 2; b, a = signal.butter(2, [fc / (SR / 2) * 0.7, min(0.99, fc / (SR / 2) * 1.3)], 'band'); out[i:i + B] = signal.lfilter(b, a, nz[i:i + B])
    tone = np.sin(2 * np.pi * np.cumsum(200 + 600 * k ** 2) / SR) * 0.15
    return ((out + tone) * k ** 2 * vel).astype(np.float32)


def reverse_cymbal(d=1.5):
    return cymbal(d, 1.0, 7)[::-1].copy()

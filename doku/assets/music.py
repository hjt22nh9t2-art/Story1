"""Prozedurale Doku-Musik für „MACHT & FALL“ (keine Fremd-Samples).
Bausteine: Streicher-Pad, Ostinato, Pizzicato (Karplus-Strong), Klavier, Orgel, Blech, Pauke, Große Trommel, Snare.
Alles 48 kHz, float32, stereo (N, 2).
"""
import numpy as np
from scipy import signal
from sfx import SR, secs, lp, hp, bp, reverb, stereo, pan, noise

NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}
NOTE.update({'Db': 1, 'Eb': 3, 'Gb': 6, 'Ab': 8, 'Bb': 10})


def hz(name):
    """'D3' -> 146.83"""
    n, o = name[:-1], int(name[-1])
    return 440.0 * 2 ** ((NOTE[n] + (o - 4) * 12 - 9) / 12)


def adsr(n, a=0.01, d=0.1, s=0.7, r=0.2):
    a, d, r = secs(a), secs(d), secs(r)
    env = np.ones(n, np.float32) * s
    a = min(a, n); env[:a] = np.linspace(0, 1, a)
    d2 = min(d, n - a); env[a:a + d2] = np.linspace(1, s, d2)
    r = min(r, n); env[n - r:] *= np.linspace(1, 0, r)
    return env


def saw(f, d, detune=0.0, seed=0):
    t = np.arange(secs(d)) / SR; ph = np.random.default_rng(seed).random()
    x = 2 * ((f * (1 + detune) * t + ph) % 1) - 1
    return x.astype(np.float32)


def strings(freqs, d, bright=1800, att=0.6, rel=0.8, seed=0):
    """Weiches Streicher-Ensemble: je Ton 3 verstimmte Sägezähne, Tiefpass, langsames Vibrato."""
    n = secs(d); out = np.zeros(n, np.float32); t = np.arange(n) / SR
    for i, f in enumerate(freqs):
        for k, det in enumerate((-0.004, 0.0, 0.0045)):
            vib = 1 + 0.003 * np.sin(2 * np.pi * (5.1 + k * 0.3) * t + i)
            ph = np.cumsum(f * (1 + det) * vib) / SR + np.random.default_rng(seed + i * 7 + k).random()
            out += (2 * (ph % 1) - 1).astype(np.float32)
    out = lp(out / (len(freqs) * 3), bright, 2)
    return out * adsr(n, att, 0.3, 0.9, rel)


def brass(freqs, d, seed=0):
    n = secs(d); out = np.zeros(n, np.float32)
    for i, f in enumerate(freqs):
        out += saw(f, d, 0.002, seed + i) + saw(f, d, -0.003, seed + 10 + i)
    # Filter-Hüllkurve: hell beim Anblasen
    env = adsr(n, 0.08, 0.4, 0.75, 0.4)
    a = lp(out, 900) * 0.6 + lp(out, 2600) * 0.4 * np.concatenate([np.linspace(1, 0.3, min(n, secs(0.5))), np.full(max(0, n - secs(0.5)), 0.3)]).astype(np.float32)
    return a / len(freqs) * env * 0.5


def pluck(f, d=1.2, seed=0, damp=0.996):
    """Karplus-Strong (Pizzicato/Harfe)"""
    n = secs(d); p = max(2, int(SR / f)); r = np.random.default_rng(seed)
    buf = r.uniform(-1, 1, p).astype(np.float32); out = np.zeros(n, np.float32)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = damp * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return lp(out, 3500) * np.exp(-np.arange(n) / SR * 2.2).astype(np.float32)


def piano(f, d=2.5, vel=1.0):
    n = secs(d); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for h, a in enumerate((1.0, 0.45, 0.25, 0.12, 0.06), start=1):
        x += a * np.sin(2 * np.pi * f * h * (1 + 0.0004 * h * h) * t) * np.exp(-t * (1.4 + h * 0.9))
    x += 0.15 * lp(noise(d, int(f)), 3000) * np.exp(-t * 60)
    return (x * vel * 0.5).astype(np.float32)


def organ(freqs, d):
    n = secs(d); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for f in freqs:
        for mult, a in ((0.5, 0.5), (1, 1.0), (2, 0.6), (3, 0.25), (4, 0.3), (8, 0.08)):
            x += a * np.sin(2 * np.pi * f * mult * t + mult)
    x *= (1 + 0.04 * np.sin(2 * np.pi * 6 * t))
    return (x / (len(freqs) * 2.8) * adsr(n, 0.12, 0.2, 0.9, 1.0)).astype(np.float32)


def timpani(f=73.4, d=2.0, vel=1.0, seed=0):
    n = secs(d); t = np.arange(n) / SR
    fr = f * (1 + 0.15 * np.exp(-t * 25)); ph = 2 * np.pi * np.cumsum(fr) / SR
    x = np.sin(ph) * np.exp(-t * 2.2) + 0.4 * np.sin(ph * 1.5) * np.exp(-t * 4)
    x += 0.5 * lp(noise(d, seed), 1200) * np.exp(-t * 30)
    return (x * vel * 0.7).astype(np.float32)


def boom(d=2.5, f0=48, vel=1.0, seed=1):
    """Große Trommel / Taiko"""
    n = secs(d); t = np.arange(n) / SR
    fr = f0 * (1 + 1.2 * np.exp(-t * 18)); x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 3.0)
    x += 0.6 * lp(noise(d, seed), 400) * np.exp(-t * 14)
    return (x * vel).astype(np.float32)


def snare(vel=1.0, seed=0, d=0.35):
    n = secs(d); t = np.arange(n) / SR
    x = bp(noise(d, seed), 1500, 7000) * np.exp(-t * 22) * 0.8 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.5
    return (x * vel).astype(np.float32)


def roll(d=1.2, seed=0, crescendo=True):
    out = np.zeros(secs(d) + secs(0.4), np.float32); k = 0
    for i, tt in enumerate(np.arange(0, d, 0.045)):
        v = (0.25 + 0.75 * tt / d) if crescendo else 0.6
        s = snare(v * (0.8 + 0.2 * ((i % 2) == 0)), seed + i, 0.2); a = secs(tt); out[a:a + len(s)] += s
    return out


def shimmer(d=2.0, f=1760, seed=3):
    n = secs(d); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for k, m in enumerate((1, 1.5, 2, 2.5, 3)):
        x += np.sin(2 * np.pi * f * m * t + k) * np.exp(-t * (1.5 + k)) * (0.6 / (k + 1))
    return (x * adsr(n, 0.005, 0.1, 1.0, 0.5)).astype(np.float32)


def clock_tick(seed=0):
    d = 0.06; t = np.arange(secs(d)) / SR
    return (bp(noise(d, seed), 2000, 6000) * np.exp(-t * 120) * 0.7).astype(np.float32)


def pop(seed=0, f=880):
    d = 0.18; t = np.arange(secs(d)) / SR
    fr = f * (1 + 0.6 * np.exp(-t * 40)); x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 26)
    return (x * 0.6 + bp(noise(d, seed), 2000, 8000) * np.exp(-t * 90) * 0.3).astype(np.float32)


def stamp(seed=0):
    d = 0.5; t = np.arange(secs(d)) / SR
    x = lp(noise(d, seed), 900) * np.exp(-t * 35) * 1.2 + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 18)
    return x.astype(np.float32)


def metal_clank(seed=0, d=1.6):
    n = secs(d); t = np.arange(n) / SR; x = np.zeros(n, np.float32); r = np.random.default_rng(seed)
    for f in (523, 1240, 1890, 2710, 3450, 4200):
        x += np.sin(2 * np.pi * f * (1 + r.random() * 0.02) * t) * np.exp(-t * (3 + r.random() * 6)) * r.uniform(0.2, 0.6)
    x += hp(noise(d, seed), 2000) * np.exp(-t * 60) * 0.6
    return (x * 0.5).astype(np.float32)


def crowd(d, seed=0, excite=None):
    """Menschenmenge: viele gefilterte Rausch-„Stimmen“ mit Silbenrhythmus"""
    n = secs(d); out = np.zeros(n, np.float32); r = np.random.default_rng(seed)
    for k in range(14):
        f = r.uniform(300, 1100); v = bp(noise(d, seed * 50 + k), f * 0.7, f * 1.6)
        syl = 0.5 + 0.5 * np.sin(2 * np.pi * r.uniform(2.5, 5) * np.arange(n) / SR + r.random() * 6)
        syl *= 0.6 + 0.4 * np.sin(2 * np.pi * r.uniform(0.2, 0.5) * np.arange(n) / SR + r.random() * 6)
        out += v * syl.astype(np.float32)
    out = lp(out, 2500) / 6
    if excite is not None: out *= excite
    return out


def fire(d, seed=0):
    n = secs(d); base = lp(noise(d, seed), 600) * 0.6; r = np.random.default_rng(seed)
    cr = np.zeros(n, np.float32)
    for tt in r.uniform(0, d, int(d * 25)):
        a = secs(tt); L = secs(0.01); cr[a:a + L] += r.uniform(-1, 1) * np.exp(-np.arange(min(L, n - a)) / 40)
    return base + hp(cr, 1500) * 0.7


def rain(d, seed=0):
    return (hp(noise(d, seed), 1500) * 0.4 + bp(noise(d, seed + 1), 300, 1500) * 0.3).astype(np.float32)


def thunder(seed=0, d=4.0):
    n = secs(d); t = np.arange(n) / SR
    x = lp(noise(d, seed), 180) * (np.exp(-t * 0.9) * (1 - np.exp(-t * 6)))
    return (x * 3.0).astype(np.float32)


def snow_step(seed=0):
    d = 0.22; t = np.arange(secs(d)) / SR
    return (bp(noise(d, seed), 800, 5000) * np.exp(-t * 18) * (1 - np.exp(-t * 200)) * 0.6).astype(np.float32)


def boot(seed=0):
    d = 0.25; t = np.arange(secs(d)) / SR
    return (lp(noise(d, seed), 1500) * np.exp(-t * 40) + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 35) * 0.6).astype(np.float32)


def flag_flap(d, seed=0):
    n = secs(d); t = np.arange(n) / SR; r = np.random.default_rng(seed)
    am = np.clip(np.sin(2 * np.pi * 5.5 * t + r.random() * 6) * 0.5 + 0.5 + 0.3 * np.sin(2 * np.pi * 0.7 * t), 0, 1) ** 3
    return (bp(noise(d, seed), 400, 3000) * am * 0.5).astype(np.float32)


def quill(d=1.2, seed=0):
    n = secs(d); t = np.arange(n) / SR
    am = (np.sin(2 * np.pi * 7 * t) * 0.5 + 0.5) ** 2
    return (bp(noise(d, seed), 3000, 9000) * am * 0.35).astype(np.float32)

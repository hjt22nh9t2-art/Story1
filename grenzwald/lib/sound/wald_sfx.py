"""GRENZWALD – zusätzliche Geräusche (Wald, LUMEN-Technik). Alles synthetisch, keine Fremd-Samples."""
import numpy as np
from scipy import signal
from sfx import SR, secs, noise, lp, hp, bp, stereo, reverb, slow_lfo, smooth_env
import insel_sfx as S


def forest_amb(d, seed=100, birds=0.5):
    """gemäßigter Wald am Tag: Blätterrauschen + vereinzelte Vögel"""
    n = secs(d); r = np.random.default_rng(seed)
    leaves = bp(noise(d, seed), 900, 6000) * 0.06 * (0.55 + 0.45 * np.abs(slow_lfo(n, 0.15, seed)))
    low = lp(noise(d, seed + 1), 250) * 0.08 * (0.6 + 0.4 * slow_lfo(n, 0.08, seed + 2))
    out = stereo((leaves + low).astype(np.float32), 0.8, seed)
    for _ in range(int(d * birds)):
        s = r.uniform(0, max(0.1, d - 1)); b = S.bird(int(r.integers(1e6)))
        i = secs(s); e = min(n, i + len(b)); p = r.uniform(-0.8, 0.8)
        out[i:e, 0] += b[: e - i, 0] * (1 - p) * 0.22; out[i:e, 1] += b[: e - i, 1] * (1 + p) * 0.22
    return out


def night_amb(d, seed=110):
    n = secs(d)
    wind = lp(noise(d, seed), 400) * 0.06 * (0.5 + 0.5 * np.abs(slow_lfo(n, 0.1, seed)))
    out = stereo(wind.astype(np.float32), 0.8, seed) + S.crickets(d, seed + 1, 0.6) * 0.6
    # Käuzchen
    t = np.arange(secs(0.9)) / SR
    owl = np.sin(2 * np.pi * (520 - 60 * t) * t) * np.sin(np.pi * np.minimum(1, t / 0.9)) ** 2 * 0.08
    owl = reverb(owl.astype(np.float32), 2.0, 0.5, seed=seed)
    for s in (d * 0.3, d * 0.75):
        i = secs(s); e = min(n, i + len(owl)); out[i:e] += owl[: e - i] * 0.7
    return out


def drone_hum(d, seed=120, f0=190.0, approach=(0.0, 1.0), wobble=1.0):
    """Quadrokopter-Summen. approach=(Startlautstärke, Endlautstärke) linear"""
    n = secs(d); t = np.arange(n) / SR
    f = f0 * (1 + 0.012 * np.sin(2 * np.pi * 0.7 * t) * wobble + 0.004 * slow_lfo(n, 3, seed))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.zeros(n)
    for k, a in ((1, 1.0), (2, 0.55), (3, 0.35), (4, 0.2), (6, 0.1)):
        x += a * np.sin(k * ph + k)
        x += 0.6 * a * np.sin(k * ph * 1.013 + 2 * k)  # zweiter Rotor, leicht verstimmt -> Schwebung
    x = x * 0.12 + bp(noise(d, seed), 300, 3000) * 0.08
    env = np.linspace(approach[0], approach[1], n)
    return stereo((x * env).astype(np.float32), 0.3, seed)


def scan(d=1.8, seed=130):
    """elektronisches Abtasten: pulsierender Sinus + Rauschen"""
    n = secs(d); t = np.arange(n) / SR
    f = 1400 + 500 * np.sin(2 * np.pi * 1.6 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 9 * t))) * 0.12
    x += hp(noise(d, seed), 4000) * 0.02
    env = np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.2)
    return stereo((x * env).astype(np.float32), 0.2, seed)


def robot(v, seed=140):
    """Drohnenstimme: Bandpass, Ringmodulation, leichte Verzerrung, Metallhall"""
    t = np.arange(len(v)) / SR
    x = bp(v, 250, 4200)
    x = 0.65 * x + 0.35 * x * np.sin(2 * np.pi * 52 * t)
    x = np.tanh(x * 3.0) / 3.0
    # kurzer Kammfilter (metallisch)
    dl = secs(0.007); y = x.copy(); y[dl:] += 0.5 * x[:-dl]
    return reverb(y.astype(np.float32), 0.9, 0.22, seed=seed, damp=5000)


def click(seed=150, f=3200):
    n = secs(0.05); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 160) * 0.6 + hp(noise(0.05, seed), 2000) * np.exp(-t * 120) * 0.4).astype(np.float32)


def scratch(d, seed=160, rate=7.0):
    """Ritzen mit einem Stein in Rinde"""
    n = secs(d); t = np.arange(n) / SR
    x = bp(noise(d, seed), 1500, 6000) * (0.4 + 0.6 * np.abs(np.sin(np.pi * rate * t))) * 0.5
    return stereo(x.astype(np.float32), 0.2, seed)


def glitch(d=0.4, seed=170):
    n = secs(d); r = np.random.default_rng(seed)
    x = np.zeros(n, np.float32); pos = 0
    while pos < n:
        l = int(r.uniform(0.01, 0.05) * SR); kind = r.integers(3)
        if kind == 0: seg = noise(l / SR, int(r.integers(1e6))) * 0.4
        elif kind == 1: tt = np.arange(l) / SR; seg = np.sign(np.sin(2 * np.pi * r.uniform(200, 1800) * tt)) * 0.15
        else: seg = np.zeros(l)
        x[pos:pos + l] = seg[: n - pos]; pos += l
    return stereo(x, 0.5, seed)


def phone_on(seed=180):
    n = secs(0.6); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 880 * t) * (t < 0.12) + np.sin(2 * np.pi * 1320 * t) * ((t > 0.14) & (t < 0.3))) * np.exp(-t * 4) * 0.25
    return stereo(x.astype(np.float32), 0.1, seed)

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


# ------------------------------------------------------------ ab Folge 2: Fluss, Hund, Falle
def river_amb(d, seed=200, power=1.0):
    n = secs(d)
    rush = bp(noise(d, seed), 200, 5000) * 0.12 * (0.85 + 0.15 * slow_lfo(n, 0.3, seed))
    low = lp(noise(d, seed + 1), 180) * 0.15
    bab = bp(noise(d, seed + 2), 1500, 4000) * 0.05 * np.abs(slow_lfo(n, 4.0, seed + 3))
    return stereo(((rush + low + bab) * power).astype(np.float32), 0.9, seed)


def whine(d=0.9, seed=210, f0=900.0, sad=1.0):
    """Hundewinseln: gleitender Ton mit Vibrato"""
    n = secs(d); t = np.arange(n) / SR; r = np.random.default_rng(seed)
    f = f0 * (1 + 0.25 * np.sin(np.pi * t / d)) * (1 - 0.15 * sad * t / d) + 25 * np.sin(2 * np.pi * 7 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * np.sin(np.pi * t / d) ** 1.5
    x += bp(noise(d, seed), 800, 3000) * 0.08 * np.sin(np.pi * t / d)
    return reverb((x * 0.22).astype(np.float32), 0.8, 0.2, seed=seed)


def growl(d=1.4, seed=220):
    n = secs(d); t = np.arange(n) / SR
    base = lp(noise(d, seed), 400) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 28 * t)))
    tone = np.sin(2 * np.pi * (95 + 8 * np.sin(2 * np.pi * 3 * t)) * t) * 0.5
    env = np.minimum(1, t / 0.15) * np.minimum(1, (d - t) / 0.25)
    x = np.tanh((base * 2.2 + tone) * 1.5) * env * 0.35
    return stereo(x.astype(np.float32), 0.2, seed)


def metal(seed=230, f0=420.0, d=1.2, hard=1.0):
    """Metall-Klonk (unharmonische Partialtöne)"""
    n = secs(d); t = np.arange(n) / SR
    x = np.zeros(n)
    for k, (m, a) in enumerate(((1.0, 1.0), (2.76, 0.6), (5.4, 0.4), (8.93, 0.25), (13.3, 0.15))):
        x += a * np.sin(2 * np.pi * f0 * m * t + k) * np.exp(-t * (5 + 3 * k))
    click = hp(noise(0.03, seed), 1500) * np.exp(-np.arange(secs(0.03)) / SR * 150)
    x[: len(click)] += click * 1.5 * hard
    return reverb((x * 0.3 * hard).astype(np.float32), 0.6, 0.15, seed=seed)


def pant(d=2.0, seed=240, rate=4.5):
    n = secs(d); t = np.arange(n) / SR
    x = bp(noise(d, seed), 700, 3500) * (np.abs(np.sin(np.pi * rate * t)) ** 3) * 0.25
    return stereo(x.astype(np.float32), 0.2, seed)


def chomp(seed=250):
    return S.crack(seed)


def branch_snap(seed=260):
    a = S.crack(seed); b = S.crack(seed + 1)
    a = a if a.ndim == 2 else stereo(a); b = b if b.ndim == 2 else stereo(b)
    o = secs(0.04); x = np.zeros((len(a) + o, 2), np.float32); x[: len(a)] += a; x[o: o + len(b)] += b * 0.8
    return x * 1.6


# ------------------------------------------------------------------ ab Folge 3
def bark(seed=270, f0=520.0):
    """kurzes Bellen: Formant-Ton mit hartem Einsatz + Rauschanteil"""
    d = 0.32; n = secs(d); t = np.arange(n) / SR
    f = f0 * (1 + 0.35 * np.exp(-t * 18)) * (1 - 0.25 * t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.tanh((np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.3 * np.sin(3.1 * ph)) * 2.0)
    x = bp(x, 300, 3500) + bp(noise(d, seed), 500, 2500) * 0.35
    env = np.minimum(1, t / 0.012) * np.exp(-t * 9)
    return stereo(reverb((x * env * 0.45).astype(np.float32), 0.7, 0.18, seed=seed), 0.2, seed)


def stick_hum(d, seed=280):
    """Leuchtstab der Wächter: leises elektrisches Summen mit Schwebung"""
    n = secs(d); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 110 * t) + 0.5 * np.sin(2 * np.pi * 220.7 * t) + 0.25 * np.sin(2 * np.pi * 331 * t)) * (0.75 + 0.25 * np.sin(2 * np.pi * 3.1 * t))
    x += bp(noise(d, seed), 2000, 6000) * 0.05
    return stereo((x * 0.08).astype(np.float32), 0.3, seed)


def wire_twang(seed=290, f0=180.0, d=1.4):
    """gespannter Draht: metallisches Schwingen mit Schwebung"""
    n = secs(d); t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f0 * m * t + k) * np.exp(-t * (3 + 2 * k)) for k, (m, a) in enumerate(((1, 1), (2.01, 0.6), (3.03, 0.4), (4.07, 0.25))))
    x *= 1 + 0.3 * np.sin(2 * np.pi * 6 * t)
    return reverb((x * 0.18).astype(np.float32), 0.8, 0.2, seed=seed)


def tear(d=0.7, seed=300):
    """Stoff reißt: raues, schnell gepulstes Rauschen"""
    n = secs(d); t = np.arange(n) / SR; r = np.random.default_rng(seed)
    x = bp(noise(d, seed), 900, 7000) * (r.random(n) > 0.55) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.5
    return stereo((x * 0.5).astype(np.float32), 0.3, seed)


def stomach(d=1.4, seed=310):
    """Magenknurren: tiefes, blubberndes Brummen"""
    n = secs(d); t = np.arange(n) / SR
    f = 70 + 25 * np.sin(2 * np.pi * 1.3 * t) + 15 * slow_lfo(n, 6, seed)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.abs(slow_lfo(n, 9, seed + 1)))
    x = lp(np.tanh(x * 2) + lp(noise(d, seed), 300) * 0.4, 500) * np.sin(np.pi * t / d)
    return stereo((x * 0.35).astype(np.float32), 0.1, seed)


def arrow_fly(d=0.6, seed=320):
    """Pfeil zischt vorbei: Rauschen hoch -> tief (Doppler), links -> rechts"""
    n = secs(d); t = np.arange(n) / SR; x = noise(d, seed)
    k = np.clip((t - d * 0.4) / (d * 0.25), 0, 1)
    y = bp(x, 2500, 9000) * (1 - k) + bp(x, 600, 2500) * k
    env = np.exp(-((t - d * 0.5) / 0.1) ** 2)
    y = (y * env * 0.7).astype(np.float32)
    pnn = np.clip(t / d, 0, 1)
    return np.stack([y * (1 - pnn), y * pnn], 1).astype(np.float32)


def arrow_thunk(seed=330):
    """Pfeil schlägt ins Holz: dumpfer Schlag + Schaft-Vibration"""
    d = 0.9; n = secs(d); t = np.arange(n) / SR
    hit = lp(noise(d, seed), 1200) * np.exp(-t * 40) + np.sin(2 * np.pi * 140 * t) * np.exp(-t * 25)
    vib = np.sin(2 * np.pi * 38 * t) * np.sin(2 * np.pi * 420 * t) * np.exp(-t * 5) * 0.25
    return stereo(reverb(((hit + vib) * 0.55).astype(np.float32), 0.5, 0.15, seed=seed), 0.1, seed)


# ---------------------------------------------------------------- ab Folge 4
def siren(d=4.0, seed=340, f_lo=420.0, f_hi=880.0, period=2.4):
    """Alarmsirene (auf- und abschwellend), weit entfernt aus mehreren Masten"""
    t = np.arange(secs(d)) / SR
    ph = (t / period) % 1.0
    f = f_lo + (f_hi - f_lo) * (0.5 - 0.5 * np.cos(2 * np.pi * ph))
    w = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(w) + 0.35 * np.sin(2 * w) + 0.15 * np.sin(3 * w)
    x = np.tanh(x * 1.6) * 0.5
    a = smooth_env(len(x), [(0, 0.0), (0.6, 1.0), (d - 0.4, 1.0), (d, 0.0)])
    x = bp(x * a, 300, 3500)
    # zweiter, entfernter Mast leicht verstimmt und verzögert
    dl = secs(0.37); y = x.copy(); y[dl:] += 0.5 * lp(x, 1500)[:-dl]
    return stereo(reverb(y.astype(np.float32), 2.4, 0.45, seed=seed, damp=3500), 0.4, seed)


def dig(seed=350):
    """Ein Griff in weiche Erde: dumpfes Rascheln mit Krümeln"""
    rng = np.random.default_rng(seed); n = secs(0.35)
    x = lp(noise(0.35, seed), 900) * np.exp(-np.linspace(0, 6, n)) * 1.4
    for _ in range(6):
        p = rng.integers(0, n - secs(0.02)); x[p:p + secs(0.02)] += hp(noise(0.02, seed + p), 2000) * 0.3
    return x.astype(np.float32)

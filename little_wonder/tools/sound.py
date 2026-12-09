"""Eigenes, prozedural erzeugtes Sounddesign + Musik für Little Wonder World (keine Fremd-Samples,
daher keine Lizenzfragen). 48 kHz, float32. Alle Funktionen geben Mono-Arrays zurück."""
import numpy as np
from scipy import signal
SR = 48000
def n(d): return int(round(d * SR))
def t_(d): return np.arange(n(d)) / SR
def env(d, a=0.005, r=0.2):
    t = t_(d); e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(r, 1e-4)); return e
def lp(x, f): b, a = signal.butter(2, min(f, SR / 2 - 100) / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f): b, a = signal.butter(2, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, f1, f2): b, a = signal.butter(2, [f1 / (SR / 2), f2 / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
rng = np.random.default_rng(2026)
def noise(d): return rng.standard_normal(n(d))
def midi(m): return 440 * 2 ** ((m - 69) / 12)

# ---------- Instrumente ----------
def marimba(f, d=0.6, v=1.0):
    t = t_(d); x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30) + 0.1 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t * 60)
    return v * x * env(d, 0.002, 0.22)
def glock(f, d=1.2, v=1.0):
    t = t_(d); x = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12)
    return v * x * env(d, 0.001, 0.45)
def pluck_bass(f, d=0.45, v=1.0):
    t = t_(d); x = signal.sawtooth(2 * np.pi * f * t) * 0.5 + np.sin(2 * np.pi * f * t)
    return v * lp(x, 900) * env(d, 0.004, 0.16)
def pad(freqs, d, v=1.0):
    t = t_(d); x = sum(np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * 0.3 * t) * 0.3) + 0.3 * np.sin(2 * np.pi * f * 2.002 * t) for f in freqs)
    e = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6); return v * lp(x, 2500) * e / len(freqs)
def shaker(d=0.08, v=1.0): return v * hp(noise(d), 6000) * env(d, 0.003, 0.025)

# ---------- Geräusche ----------
def boing(d=0.32, f0=260, f1=620, v=1.0):
    t = t_(d); f = f0 + (f1 - f0) * (1 - np.exp(-t * 18)); ph = 2 * np.pi * np.cumsum(f) / SR
    return v * np.sin(ph + 0.4 * np.sin(2 * np.pi * 14 * t)) * env(d, 0.003, 0.11)
def pling(v=1.0):
    out = np.zeros(n(1.4))
    for i, m in enumerate([84, 88, 91, 96]):
        g = glock(midi(m), 1.2, 0.5); o = n(i * 0.06); out[o:o + len(g)] += g[:len(out) - o]
    return v * out
def twinkle(v=1.0): return glock(midi(rng.choice([96, 98, 100, 103, 105])), 0.6, v * 0.35)
def step(v=1.0): d = 0.11; x = bp(noise(d), 500, 3500) * env(d, 0.004, 0.03) + lp(noise(d), 200) * env(d, 0.002, 0.02) * 0.6; return v * x
def rustle(d=0.6, v=1.0): x = bp(noise(d), 800, 5000); e = np.convolve(np.abs(noise(d)), np.ones(800) / 800, 'same'); e *= np.minimum(1, t_(d) / 0.1) * np.minimum(1, (d - t_(d)) / 0.2); return v * x * e * 0.6
def tick(v=1.0): d = 0.05; return v * hp(noise(d), 2500) * env(d, 0.001, 0.008)
def rattle(f=900, v=1.0):
    d = 0.08; t = t_(d); x = (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 2.3 * t)) * env(d, 0.001, 0.015) + bp(noise(d), 1500, 6000) * env(d, 0.001, 0.008) * 0.5
    return v * x
def crack(v=1.0):
    d = 0.18; x = np.zeros(n(d))
    for k in range(4): o = n(k * 0.025 + rng.random() * 0.01); c = hp(noise(0.03), 1800) * env(0.03, 0.0005, 0.006); x[o:o + len(c)] += c * (1 - k * 0.2)
    return v * x
def riser(d=1.2, v=1.0):
    t = t_(d); f = 300 * 2 ** (t / d * 2); ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + 0.5 * np.sin(2 * ph)) * (t / d) ** 2 + bp(noise(d), 2000, 8000) * (t / d) ** 3 * 0.4
    return v * x * np.minimum(1, (d - t) / 0.05)
def pop(v=1.0):
    d = 0.25; t = t_(d); f = 900 * np.exp(-t * 25) + 180; ph = 2 * np.pi * np.cumsum(f) / SR
    return v * (np.sin(ph) * env(d, 0.001, 0.06) + lp(noise(d), 3000) * env(d, 0.0005, 0.02) * 0.8)
def poof(v=1.0):
    d = 1.3; t = t_(d); x = lp(noise(d), 1800) * np.minimum(1, t / 0.02) * np.exp(-t * 3.2)
    sp = np.zeros(n(d))
    for k in range(10): g = glock(midi(rng.choice([91, 93, 96, 98, 100, 103])), 0.5, 0.18); o = n(0.05 + k * 0.08); sp[o:o + len(g)] += g[:len(sp) - o]
    return v * (x * 1.1 + sp)
def thud(v=1.0): d = 0.18; t = t_(d); return v * (np.sin(2 * np.pi * (90 + 60 * np.exp(-t * 30)) * t) * env(d, 0.002, 0.05) + lp(noise(d), 700) * env(d, 0.001, 0.02) * 0.5)
def flap(v=1.0): d = 0.12; return v * bp(noise(d), 300, 1600) * np.sin(np.pi * t_(d) / d) ** 2
def bird(v=1.0):
    d = 0.35; t = t_(d); out = np.zeros(n(d))
    for k in range(3):
        o = n(k * 0.1); dd = 0.07; tt = t_(dd); f = 3200 + 1400 * np.sin(np.pi * tt / dd) + rng.random() * 400
        out[o:o + len(tt)] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / dd) ** 2
    return v * out
def wind(d, v=1.0): x = lp(noise(d), 500); m = 0.6 + 0.4 * np.sin(2 * np.pi * t_(d) * 0.13); return v * x * m

# ---------- Musik ----------
def music(dur, bpm=112):
    """Eigene Komposition, C-Dur. Abschnitte: verspielt → geheimnisvoll → Spannung → Freude (Stop beim Nieser) → Finale"""
    out = np.zeros(n(dur) + n(2)); beat = 60 / bpm
    def put(x, at, g=1.0):
        o = n(at)
        if o >= len(out): return
        e = min(len(out), o + len(x)); out[o:e] += g * x[:e - o]
    chords = {'C': [60, 64, 67], 'F': [53, 57, 60], 'G': [55, 59, 62], 'Am': [57, 60, 64], 'Dm': [50, 53, 57], 'E': [52, 56, 59]}
    melody_a = [72, 74, 76, 79, 76, 74, 72, None, 74, 76, 77, 76, 74, 72, 71, None]
    prog_a = ['C', 'Am', 'F', 'G']
    b = 0.0
    # Teil 1 (0–5.5): verspielt
    while b * beat < 5.4:
        bar = int(b // 4); ch = chords[prog_a[bar % 4]]
        if b % 1 == 0: put(pluck_bass(midi(ch[0] - 12)), b * beat, 0.5 if b % 2 == 0 else 0.3)
        idx = int(b * 2) % len(melody_a); m = melody_a[idx]
        if m: put(marimba(midi(m), 0.5), b * beat, 0.32)
        put(shaker(), b * beat + beat / 2, 0.07)
        b += 0.5
    # Teil 2 (5.5–15.5): geheimnisvoll, Pads + Glockenspiel-Tupfer
    for i, (c, at) in enumerate([('Am', 5.5), ('F', 8.0), ('Dm', 10.5), ('E', 13.0)]):
        put(pad([midi(m) for m in chords[c]], 2.7), at, 0.22)
        for k in range(4): put(glock(midi(chords[c][k % 3] + 24), 0.9), at + k * 0.62 + 0.2, 0.07)
    # Teil 3 (15.5–20): Spannung – Tremolo, das aufsteigt
    t0 = 15.5
    for k in range(int(4.4 / 0.125)):
        m = 64 + (k // 8) * 2; put(marimba(midi(m), 0.2), t0 + k * 0.125, 0.12 + 0.004 * k)
    put(pad([midi(52), midi(56), midi(59)], 4.5), 15.5, 0.18)
    # Teil 4 (20–26): Freude
    melody_b = [79, 76, 79, 81, 79, 76, 74, 76, 72, 74, 76, 79, 77, 76, 74, None]
    b = 0.0; t0 = 20.1
    while t0 + b * beat < 25.95:
        bar = int(b // 4); ch = chords[['C', 'F', 'G', 'C'][bar % 4]]
        if b % 1 == 0: put(pluck_bass(midi(ch[0] - 12)), t0 + b * beat, 0.5)
        if b % 2 == 1: put(marimba(midi(ch[1]), 0.3) + marimba(midi(ch[2]), 0.3), t0 + b * beat, 0.12)
        m = melody_b[int(b * 2) % 16]
        if m: put(marimba(midi(m), 0.45), t0 + b * beat, 0.3)
        put(shaker(), t0 + b * beat + beat / 2, 0.07); b += 0.5
    # Stille beim Nieser, dann Finale (27–36)
    b = 0.0; t0 = 27.3
    while t0 + b * beat < 35.0:
        bar = int(b // 4); ch = chords[['F', 'G', 'Am', 'G', 'F', 'G', 'C', 'C'][bar % 8]]
        if b % 1 == 0: put(pluck_bass(midi(ch[0] - 12)), t0 + b * beat, 0.5)
        if b % 2 == 1: put(marimba(midi(ch[1]), 0.3) + marimba(midi(ch[2]), 0.3), t0 + b * beat, 0.12)
        m = melody_a[int(b * 2) % 16]
        if m: put(marimba(midi(m + 0), 0.45), t0 + b * beat, 0.28)
        put(shaker(), t0 + b * beat + beat / 2, 0.07); b += 0.5
    for m in [60, 64, 67, 72, 76]: put(marimba(midi(m), 1.5), 35.0, 0.18); put(glock(midi(m + 24), 1.5), 35.0, 0.06)
    return out[:n(dur)]

# ---------- Pip (Welpe) + Seifenblasen ----------
def yip(v=1.0, f0=950, up=1.45, d=0.14):
    t = t_(d); u = t / d; f = f0 * (1 + (up - 1) * np.sin(np.pi * np.minimum(u * 1.4, 1)) ) * (1 - 0.25 * u)
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)
    x = bp(x, 700, 4500) * np.sin(np.pi * u) ** 0.6 + bp(noise(d), 2000, 5000) * 0.05 * np.exp(-t * 30)
    return v * x
def whimper(v=1.0, d=0.55):
    t = t_(d); u = t / d; f = 1250 - 450 * u + 40 * np.sin(2 * np.pi * 7 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    return v * bp(np.sin(ph) + 0.4 * np.sin(2 * ph), 600, 4000) * np.sin(np.pi * u) ** 0.8
def pant(v=1.0, n_=6):
    out = np.zeros(n(n_ * 0.14 + 0.1))
    for k in range(n_): x = bp(noise(0.08), 900 + 200 * (k % 2), 3500) * np.sin(np.pi * t_(0.08) / 0.08) ** 2; o = n(k * 0.14); out[o:o + len(x)] += x
    return v * out
def lick(v=1.0): d = 0.12; return v * bp(noise(d), 1500, 6000) * np.sin(np.pi * t_(d) / d) ** 3 * 0.7
def blow_air(d=2.2, v=1.0): x = bp(noise(d), 300, 2500); e = np.minimum(1, t_(d) / 0.15) * np.minimum(1, (d - t_(d)) / 0.4); return v * x * e
def bubble_grow(d=3.0, v=1.0):
    t = t_(d); f = 220 + 180 * (t / d); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph + 2 * np.sin(2 * np.pi * 5.5 * t)) * 0.4 + blow_air(d, 0.5)
    return v * x * np.minimum(1, t / 0.2) * np.minimum(1, (d - t) / 0.3)
def bubble_pop(v=1.0, big=True):
    d = 0.3 if big else 0.12; t = t_(d); f = (1400 if big else 2600) * np.exp(-t * 18) + 300; ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * env(d, 0.0005, 0.03 if big else 0.015) + hp(noise(d), 3000) * env(d, 0.0003, 0.01) * 0.8
    return v * x
def shimmer(d=1.0, v=1.0):
    out = np.zeros(n(d) + n(0.6))
    for k in range(int(d / 0.09)): g = glock(midi(rng.choice([93, 96, 98, 100, 103, 105])), 0.5, 0.12); o = n(k * 0.09); out[o:o + len(g)] += g[:len(out) - o]
    return v * out[:n(d)]
def whoosh(d=0.5, v=1.0): t = t_(d); x = bp(noise(d), 400, 3000) * np.sin(np.pi * t / d) ** 2; return v * x

def ukulele(f, d=0.5, v=1.0):
    """Karplus-Strong-Zupfton (warm, ukulele-artig)"""
    N_ = n(d); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); out = np.zeros(N_)
    for i in range(N_): out[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return v * lp(out, 4000) * env(d, 0.002, 0.35)

def music2(dur, bpm=104):
    """„Bubble Song“ – eigene Komposition, F-Dur. Verspielt → schwebend → Idee → Freude."""
    out = np.zeros(n(dur) + n(2)); beat = 60 / bpm
    def put(x, at, g=1.0):
        o = n(at)
        if 0 <= o < len(out): e = min(len(out), o + len(x)); out[o:e] += g * x[:e - o]
    ch = {'F': [53, 57, 60], 'Bb': [58, 62, 65], 'C': [48, 52, 55], 'Dm': [50, 53, 57], 'Gm': [55, 58, 62], 'A': [57, 61, 64]}
    mel = [72, 69, 72, 74, 72, 69, 65, None, 67, 69, 70, 72, 74, 72, 69, None]
    def groove(t0, t1, prog, g=1.0, melody=True):
        b = 0.0
        while t0 + b * beat < t1:
            bar = int(b // 4); c = ch[prog[bar % len(prog)]]; at = t0 + b * beat
            if b % 1 == 0: put(pluck_bass(midi(c[0] - 12)), at, 0.45 * g)
            if b % 1 == 0.5: put(ukulele(midi(c[1] + 12), 0.4) + ukulele(midi(c[2] + 12), 0.4), at, 0.13 * g)
            if melody:
                m = mel[int(b * 2) % 16]
                if m: put(marimba(midi(m), 0.45), at, 0.26 * g)
            put(shaker(), at + beat / 2, 0.06 * g); b += 0.5
    groove(0.0, 8.3, ['F', 'Dm', 'Bb', 'C'])
    for c, at in [('Dm', 9.4), ('Bb', 12.0), ('Gm', 14.6), ('A', 17.2)]:
        put(pad([midi(m) for m in ch[c]], 2.8), at, 0.2)
        for k in range(8): put(glock(midi(ch[c][k % 3] + 24 + (12 if k % 4 == 3 else 0)), 0.8), at + k * 0.32, 0.06)
    for k in range(int(3.9 / 0.25)): put(marimba(midi(65 + (k // 4) * 2 + [0, 4, 7, 12][k % 4]), 0.3), 20.6 + k * 0.25, 0.1 + 0.006 * k)
    put(pad([midi(53), midi(57), midi(60), midi(64)], 3.9), 20.6, 0.15)
    groove(25.0, 35.0, ['F', 'Bb', 'C', 'F'], 1.0)
    for m in [53, 57, 60, 65, 69]: put(ukulele(midi(m + 12), 1.4), 35.0, 0.18); put(glock(midi(m + 24), 1.4), 35.0, 0.05)
    return out[:n(dur)]

# ---------- Folge 003: Luna ----------
def chirp(v=1.0, f0=2600, d=0.09, up=True):
    """Kurzer Küken-Piepser (Tonhöhen-Bogen, weich)"""
    t = t_(d); u = t / d; f = f0 * (1 + (0.45 if up else -0.3) * u + 0.15 * np.sin(np.pi * u))
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + 0.25 * np.sin(2 * ph)
    return v * x * np.sin(np.pi * u) ** 1.2
def chirps(n_=2, v=1.0, f0=2600, gap=0.11):
    out = np.zeros(n(n_ * gap + 0.12))
    for k in range(n_): x = chirp(1, f0 * (1 + 0.08 * k), up=k % 2 == 0); o = n(k * gap); out[o:o + len(x)] += x
    return v * out
def sad_chirp(v=1.0): d = 0.32; t = t_(d); u = t / d; f = 2300 - 900 * u; ph = 2 * np.pi * np.cumsum(f) / SR; return v * np.sin(ph) * np.sin(np.pi * u) ** 0.8
def flutter(d=1.0, hz=9, v=1.0):
    out = np.zeros(n(d) + n(0.15))
    for k in range(int(d * hz)): x = flap(1.0); o = n(k / hz); out[o:o + len(x)] += x * (0.7 + 0.3 * rng.random())
    return v * out[:n(d)]
def music3(dur, bpm=100):
    """„Flying Song“ – eigene Komposition, G-Dur. Morgen im Nest → Plumps → traurig → Üben → Countdown → Fliegen → Freude."""
    out = np.zeros(n(dur) + n(2)); beat = 60 / bpm
    def put(x, at, g=1.0):
        o = n(at)
        if 0 <= o < len(out): e = min(len(out), o + len(x)); out[o:e] += g * x[:e - o]
    ch = {'G': [55, 59, 62], 'C': [48, 52, 55], 'D': [50, 54, 57], 'Em': [52, 55, 59], 'Am': [57, 60, 64]}
    mel = [74, None, 71, 74, 76, 74, 71, None, 72, 71, 69, None, 67, 69, 71, None]
    def groove(t0, t1, prog, g=1.0, melody=True, mel_g=0.24):
        b = 0.0
        while t0 + b * beat < t1:
            c = ch[prog[int(b // 4) % len(prog)]]; at = t0 + b * beat
            if b % 1 == 0: put(pluck_bass(midi(c[0] - 12)), at, 0.42 * g)
            if b % 1 == 0.5: put(ukulele(midi(c[1] + 12), 0.4) + ukulele(midi(c[2] + 12), 0.4), at, 0.12 * g)
            if melody:
                m = mel[int(b * 2) % 16]
                if m: put(glock(midi(m), 0.6), at, mel_g * 0.5 * g); put(marimba(midi(m), 0.4), at, mel_g * 0.6 * g)
            put(shaker(), at + beat / 2, 0.05 * g); b += 0.5
    # Morgen: zarte Glocken + Pad
    put(pad([midi(m) for m in ch['G']], 4.9), 0, 0.16)
    for k, m in enumerate([79, 83, 86, 83, 79, 83, 86, 91]): put(glock(midi(m), 0.9), 0.3 + k * 0.55, 0.06)
    groove(3.3, 4.9, ['G'], 0.8, melody=False)
    # traurig (Em/Am, langsam)
    for c, at in [('Em', 7.3), ('Am', 9.8), ('C', 12.3)]:
        put(pad([midi(m) for m in ch[c]], 2.7), at, 0.18)
        for k in range(4): put(glock(midi(ch[c][k % 3] + 24), 1.0), at + k * 0.62, 0.045)
    # Üben: verspielter Groove
    groove(14.8, 18.5, ['C', 'G', 'D', 'G'], 0.9)
    # Countdown: Spannung, aufsteigend
    for k in range(int(2.6 / 0.2)): put(marimba(midi(62 + k), 0.25), 18.6 + k * 0.2, 0.07 + 0.006 * k)
    put(pad([midi(50), midi(54), midi(57), midi(62)], 2.7), 18.6, 0.14)
    # Fliegen + Freude: voller Groove mit Melodie
    groove(21.2, 34.9, ['G', 'Em', 'C', 'D'], 1.0)
    for m in [55, 59, 62, 67, 71]: put(ukulele(midi(m + 12), 1.4), 34.9, 0.18); put(glock(midi(m + 24), 1.4), 34.9, 0.05)
    return out[:n(dur)]

# ---------- Folge 005: Kurzformat-Comedy ----------
def drip(v=1.0): d = 0.18; t = t_(d); f = 900 + 1500 * np.exp(-t * 30); return v * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.001, 0.05)
def chomp(v=1.0): d = 0.12; return v * (lp(noise(d), 2500) * env(d, 0.0005, 0.02) + np.sin(2 * np.pi * 140 * t_(d)) * env(d, 0.001, 0.03) * 0.8)
def crunch(v=1.0, d=0.16):
    x = np.zeros(n(d))
    for k in range(6): c = bp(noise(0.025), 1500, 7000) * env(0.025, 0.0005, 0.006); o = n(rng.random() * (d - 0.03)); x[o:o + len(c)] += c * (0.5 + rng.random() * 0.5)
    return v * x
def gulp(v=1.0): d = 0.22; t = t_(d); f = 380 - 220 * t / d; return v * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2
def slide_whistle(d=0.6, f0=1800, f1=500, v=1.0): t = t_(d); f = f0 * (f1 / f0) ** (t / d); return v * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.08)
def bonk(v=1.0): return v * (boing(0.4, 420, 160) * 0.7 + np.pad(thud(), (0, n(0.4) - n(0.18))))
def plop(v=1.0): d = 0.16; t = t_(d); f = 260 + 500 * np.exp(-t * 40); return v * (np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.001, 0.05) + lp(noise(d), 1500) * env(d, 0.0005, 0.01) * 0.4)
def wiggle(v=1.0): d = 0.09; t = t_(d); return v * np.sin(2 * np.pi * (700 + 300 * np.sin(np.pi * t / d)) * t) * np.sin(np.pi * t / d) ** 2
def music4(dur, bpm=132):
    """„Cookie Caper“ – eigene Komposition, d-Moll/F-Dur. Spannung (Loop-Anfang = Loop-Ende) → Schleichen → Chaos → Freude."""
    out = np.zeros(n(dur) + n(2)); beat = 60 / bpm
    def put(x, at, g=1.0):
        o = n(at)
        if 0 <= o < len(out): e = min(len(out), o + len(x)); out[o:e] += g * x[:e - o]
    def suspense(t0, t1):
        k = 0
        while t0 + k * beat < t1:
            at = t0 + k * beat
            if k % 2 == 0: put(pluck_bass(midi(38 if k % 4 == 0 else 39)), at, 0.5)
            put(glock(midi(86 + (k % 2)), 0.25), at + beat / 2, 0.05); k += 1
    suspense(0.0, 2.0)
    # Schleichen: staccato Marimba-Linie (eigene Melodie)
    sneak = [62, None, 65, 64, None, 62, 61, None, 62, 65, 69, None, 68, None, 67, None]
    for k in range(int(1.6 / (beat / 2))):
        at = 2.0 + k * beat / 2; m = sneak[k % 16]
        if m: put(marimba(midi(m), 0.18), at, 0.28)
        if k % 2 == 0: put(pluck_bass(midi(38 if (k // 4) % 2 == 0 else 41)), at, 0.4)
    put(riser(0.55), 3.08, 0.25)
    # Sprung + Chaos bis zum Aufprall, dann Comedy-Pause
    for k in range(5): put(marimba(midi(74 + k * 2), 0.15), 3.62 + k * 0.08, 0.2)
    # benommen: wackelnde Glocken
    for k in range(10): put(glock(midi([81, 84, 79, 83][k % 4]), 0.5), 5.1 + k * 0.2, 0.05)
    # Freude
    ch = {'F': [53, 57, 60], 'Bb': [58, 62, 65], 'C': [48, 52, 55], 'Dm': [50, 53, 57]}; prog = ['F', 'Dm', 'Bb', 'C']
    mel = [72, 74, 77, None, 74, 72, 69, None, 70, 72, 74, 72, 69, None, 65, None]
    b = 0.0
    while 7.6 + b * beat < 14.25:
        c = ch[prog[int(b // 4) % 4]]; at = 7.6 + b * beat
        if b % 1 == 0: put(pluck_bass(midi(c[0] - 12)), at, 0.42)
        if b % 1 == 0.5: put(ukulele(midi(c[1] + 12), 0.35) + ukulele(midi(c[2] + 12), 0.35), at, 0.12)
        m = mel[int(b * 2) % 16]
        if m: put(marimba(midi(m), 0.35), at, 0.22)
        put(shaker(), at + beat / 2, 0.05); b += 0.5
    suspense(15.4, dur + 0.5)
    return out[:n(dur)]

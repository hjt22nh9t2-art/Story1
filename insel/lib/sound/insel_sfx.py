"""Zusätzliche Geräusche + Musik für das Survival-Format (alles synthetisch, keine Fremd-Samples)."""
import numpy as np
from scipy import signal
from sfx import SR, secs, noise, lp, hp, bp, stereo, reverb, norm, slow_lfo, sub_hit, smooth_env


def env_ad(n, a=0.005, dcy=8.0):
    t = np.arange(n) / SR
    return (np.minimum(1, t / a) * np.exp(-t * dcy)).astype(np.float32)


# ------------------------------------------------------------ Natur
def crickets(d, seed=60, density=1.0):
    n = secs(d); t = np.arange(n) / SR; x = np.zeros(n, np.float32); r = np.random.default_rng(seed)
    for k in range(4):
        f = r.uniform(3800, 5200); rate = r.uniform(14, 22); ph0 = r.uniform(0, 6)
        chirp = (np.sin(2 * np.pi * rate * t + ph0) > 0.55).astype(np.float32)
        group = (np.sin(2 * np.pi * r.uniform(0.4, 0.8) * t + ph0) > -0.2).astype(np.float32)
        x += np.sin(2 * np.pi * f * t) * lp(chirp * group, 400) * r.uniform(0.3, 0.6) * density
    return stereo(x * 0.5, 0.8, seed)


def jungle_amb(d, seed=61):
    n = secs(d); t = np.arange(n) / SR; r = np.random.default_rng(seed)
    bed = bp(noise(d, seed), 2500, 7000) * 0.05 * (0.7 + 0.3 * slow_lfo(n, 0.3, seed))
    insects = np.sin(2 * np.pi * 6200 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * t)) * 0.03 * (0.5 + 0.5 * slow_lfo(n, 0.2, seed + 1))
    x = (bed + insects).astype(np.float32)
    out = stereo(x, 0.7, seed)
    # Vogelrufe
    for _ in range(int(d * 0.8)):
        s = r.uniform(0, max(0.1, d - 1)); b = bird(int(r.integers(1e6)))
        i = secs(s); e = min(n, i + len(b)); p = r.uniform(-0.8, 0.8)
        out[i:e, 0] += b[: e - i, 0] * (1 - p) * 0.35; out[i:e, 1] += b[: e - i, 1] * (1 + p) * 0.35
    return out


def bird(seed=0):
    r = np.random.default_rng(seed); parts = []
    f0 = r.uniform(1800, 3200)
    for k in range(int(r.integers(2, 6))):
        d = r.uniform(0.06, 0.16); n = secs(d); t = np.arange(n) / SR
        f = f0 * (1 + r.uniform(-0.3, 0.3) * t / d) + 300 * np.sin(2 * np.pi * r.uniform(20, 40) * t)
        parts.append(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d)); parts.append(np.zeros(secs(r.uniform(0.03, 0.1))))
    x = np.concatenate(parts).astype(np.float32)
    return reverb(x, 1.2, 0.4, seed=seed % 100)


def rain(d, seed=62, heavy=1.0):
    n = secs(d)
    x = bp(noise(d, seed), 600, 9000) * 0.5 + lp(noise(d, seed + 1), 500) * 0.4
    drops = (np.random.default_rng(seed).random(n) > 0.997).astype(np.float32)
    drops = hp(signal.lfilter([1], [1, -0.9], drops), 1500) * 1.5
    return stereo(((x + drops) * heavy).astype(np.float32), 0.9, seed)


def thunder(seed=63, d=4.0):
    n = secs(d); t = np.arange(n) / SR; r = np.random.default_rng(seed)
    crack = hp(noise(0.25, seed), 800) * np.exp(-np.arange(secs(0.25)) / SR * 18)
    rumble = lp(noise(d, seed + 1), 160) * (np.minimum(1, t / 0.15) * np.exp(-t * 0.9)) * (0.6 + 0.4 * np.abs(slow_lfo(n, 5, seed)))
    x = rumble * 3.0; x[: len(crack)] += crack * 1.2
    return reverb(x.astype(np.float32), 2.5, 0.4, seed=seed)


def fire_crackle(d, seed=64, size=1.0):
    n = secs(d); r = np.random.default_rng(seed)
    roar = lp(noise(d, seed), 300) * 0.5 * size * (0.8 + 0.2 * slow_lfo(n, 2, seed))
    pops = (r.random(n) > 0.9985 - 0.001 * size).astype(np.float32) * r.uniform(0.3, 1.0, n)
    pops = bp(signal.lfilter([1], [1, -0.6], pops), 1500, 7000) * 2.0
    return stereo((roar + pops).astype(np.float32), 0.5, seed)


def ignite(d=1.6, seed=65):
    n = secs(d); t = np.arange(n) / SR
    env = np.minimum(1, t / 0.12) * np.exp(-t * 1.5)
    x = lp(noise(d, seed), 900) * env * 1.6 + bp(noise(d, seed + 1), 1000, 5000) * env * 0.4
    return stereo(x.astype(np.float32), 0.6)


def friction(d, seed=66, rate=13.0):
    n = secs(d); t = np.arange(n) / SR
    am = 0.35 + 0.65 * np.abs(np.sin(np.pi * rate * t))
    x = bp(noise(d, seed), 300, 2500) * am + bp(noise(d, seed + 1), 2500, 6000) * am ** 4 * 0.3
    return stereo(x.astype(np.float32) * 0.8, 0.3)


def splash(seed=67, size=1.0):
    d = 0.9; n = secs(d); t = np.arange(n) / SR
    x = bp(noise(d, seed), 300, 6000) * np.exp(-t * 5) * np.minimum(1, t / 0.01)
    x += lp(noise(d, seed + 1), 400) * np.exp(-t * 10) * 0.6
    return reverb((x * size).astype(np.float32), 0.6, 0.15, seed=seed % 50)


def slosh(d=1.2, seed=68):
    n = secs(d); t = np.arange(n) / SR
    x = bp(noise(d, seed), 400, 3000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 2.4 * t))) * np.sin(np.pi * t / d)
    return stereo(x.astype(np.float32) * 0.6, 0.5)


def thud(seed=69, f=70, d=0.5):
    n = secs(d); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (f + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 14) + lp(noise(d, seed), 1500) * np.exp(-t * 40) * 0.6
    return stereo(x.astype(np.float32))


def crack(seed=70):
    d = 0.35; n = secs(d); t = np.arange(n) / SR
    x = hp(noise(d, seed), 1200) * np.exp(-t * 35) + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 50) * 0.4
    return stereo(x.astype(np.float32), 0.2)


def gulp(seed=71):
    d = 0.22; n = secs(d); t = np.arange(n) / SR
    f = 180 + 500 * (t / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2
    return stereo(lp(x.astype(np.float32), 1200) * 0.7)


def pop(seed=72, f=900):
    d = 0.16; n = secs(d); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.2 * np.exp(-t * 40))) / SR) * np.exp(-t * 28)
    return stereo(x.astype(np.float32) * 0.8)


def buzz(d=0.28):
    n = secs(d); t = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.4 + np.sign(np.sin(2 * np.pi * 116 * t)) * 0.4
    return stereo(lp(x * np.minimum(1, (d - t) / 0.03), 2200).astype(np.float32) * 0.5)


def whoosh(d=0.5, seed=73, up=True):
    n = secs(d); t = np.arange(n) / SR
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    f1 = np.linspace(500, 3000, n) if up else np.linspace(3000, 500, n)
    x = noise(d, seed)
    # gleitender Bandpass über Blöcke
    out = np.zeros(n, np.float32); B = 1024
    for i in range(0, n, B):
        fc = f1[i]; b, a = signal.butter(2, [max(80, fc * 0.5) / (SR / 2), min(SR / 2 - 100, fc * 1.6) / (SR / 2)], 'band')
        out[i:i + B] = signal.lfilter(b, a, x[i:i + B])
    return stereo(out * env * 1.6, 0.9)


def horn(d=2.2, f=82.0):
    n = secs(d); t = np.arange(n) / SR
    env = np.minimum(1, t / 0.15) * np.minimum(1, (d - t) / 0.4)
    x = sum(a * np.sin(2 * np.pi * f * k * t + k) for k, a in [(1, 1), (2, 0.6), (3, 0.45), (4, 0.25), (5, 0.15)])
    return reverb(lp(x * env, 1200).astype(np.float32) * 0.6, 3.0, 0.5, seed=74)


def chatter(d, seed=75):  # Zähneklappern
    n = secs(d); r = np.random.default_rng(seed); x = np.zeros(n, np.float32); per = secs(0.07)
    for s in range(0, n - per, per):
        ln = secs(0.02); tt = np.arange(ln) / SR
        x[s:s + ln] += hp(noise(0.02, int(r.integers(1e6))), 2000) * np.exp(-tt * 300) * r.uniform(0.4, 1.0)
    return stereo(x * 0.5)


def rustle(d=0.8, seed=76):
    n = secs(d); t = np.arange(n) / SR
    x = bp(noise(d, seed), 1500, 8000) * (np.random.default_rng(seed).random(n) > 0.4) * np.sin(np.pi * t / d)
    return stereo(x.astype(np.float32) * 0.6, 0.6)


def step_sand(seed=0):
    d = 0.25; n = secs(d); t = np.arange(n) / SR
    x = bp(noise(d, seed), 300, 4000) * np.exp(-t * 18) * np.minimum(1, t / 0.02)
    return stereo(x.astype(np.float32) * 0.7)


def heat_whine(d, seed=77):  # Zikaden in der Hitze
    n = secs(d); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 5200 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 47 * t)) * (0.6 + 0.4 * slow_lfo(n, 0.5, seed))
    return stereo(x.astype(np.float32) * 0.12, 0.6)


def hit(seed=78):  # „Dun“ – Spannungs-Schlag
    body = np.zeros(secs(2.0), np.float32); k = secs(0.4)
    body[:k] = bp(noise(0.4, seed), 80, 900) * np.exp(-np.arange(k) / SR * 9)
    return sub_hit(2.0, 45) * 1.1 + reverb(stereo(body), 2.0, 0.5, seed=seed % 40)


# ------------------------------------------------------------ Musik
NOTE = {'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'Gb': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}


def hz(name, octave):
    return 440.0 * 2 ** ((NOTE[name] + 12 * (octave + 1) - 69) / 12)


CHORDS = {  # Grundton, Terz-Typ (0 = Moll, 1 = Dur)
    'Dm': ('D', 0), 'Bb': ('Bb', 1), 'F': ('F', 1), 'C': ('C', 1), 'A': ('A', 1), 'Gm': ('G', 0), 'Am': ('A', 0),
}


def chord_freqs(name, octave=3):
    root, major = CHORDS[name]; f0 = hz(root, octave)
    return [f0, f0 * 2 ** ((4 if major else 3) / 12), f0 * 2 ** (7 / 12)]


def pluck(f, d=0.9, bright=1.0):
    n = secs(d); t = np.arange(n) / SR
    x = np.zeros(n)
    for k in range(1, 9):
        x += np.sin(2 * np.pi * f * k * t) / k ** 1.3 * np.exp(-t * (3.0 + k * 1.6 / bright))
    return (x * np.minimum(1, t / 0.003)).astype(np.float32)


def pad_note(freqs, d, cutoff=900):
    n = secs(d); t = np.arange(n) / SR; x = np.zeros(n)
    for f0 in freqs:
        for det in (-0.005, 0, 0.005):
            ph = 2 * np.pi * f0 * (1 + det) * t
            x += (2 * ((ph / (2 * np.pi)) % 1) - 1) * 0.15
    env = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6)
    return lp((x * env).astype(np.float32), cutoff)


def tom(f=70, d=0.6):
    n = secs(d); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (f + 50 * np.exp(-t * 25)) * t) * np.exp(-t * 7)).astype(np.float32)


def shaker(seed=0):
    d = 0.09; n = secs(d); t = np.arange(n) / SR
    return (hp(noise(d, seed), 5000) * np.exp(-t * 60)).astype(np.float32)


def music(D, sections, bpm=92):
    """sections: Liste von (start, ende, stil, akkordfolge). Stile: dark, adventure, night, suspense, emotional, epic, calm.
    Gibt Stems zurück: dict name -> (N, 2)"""
    N = secs(D); beat = 60 / bpm; bar = beat * 4
    stems = {k: np.zeros(N, np.float32) for k in ('pad', 'pluck', 'bass', 'perc', 'drone')}

    def add(name, x, t0, g=1.0):
        s = secs(t0); e = min(N, s + len(x))
        if e > s and s >= 0: stems[name][s:e] += x[: e - s] * g

    nbars = int(D / bar) + 2
    for b in range(nbars):
        t0 = b * bar
        sec = next((s for s in sections if s[0] <= t0 + 0.01 < s[1]), None)
        if not sec: continue
        st, prog = sec[2], sec[3]
        ch = prog[b % len(prog)]
        fr = chord_freqs(ch, 3)
        if st in ('adventure', 'night', 'emotional', 'epic', 'calm', 'dark'):
            add('pad', pad_note([f * (0.5 if st == 'dark' else 1) for f in fr], bar + 0.8, 1400 if st == 'epic' else 800), t0 - 0.2, 0.9 if st != 'dark' else 0.7)
        if st in ('adventure', 'emotional', 'epic', 'calm', 'night'):
            # Arpeggio in Achteln (emotional/calm/night: Viertel)
            step = beat / 2 if st in ('adventure', 'epic') else beat
            arp = [fr[0] * 2, fr[1] * 2, fr[2] * 2, fr[1] * 4, fr[2] * 2, fr[1] * 2, fr[0] * 4, fr[2] * 2]
            for i in range(int(bar / step)):
                add('pluck', pluck(arp[i % len(arp)], 1.0, 1.4 if st == 'epic' else 1.0), t0 + i * step, 0.55 if i % 2 else 0.75)
        if st in ('adventure', 'epic', 'suspense'):
            for i in range(8 if st != 'suspense' else 8):
                f = fr[0] / 2 if st != 'suspense' else hz('D', 2)
                n = secs(beat / 2 * 0.9); t = np.arange(n) / SR
                x = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 4) * np.minimum(1, t / 0.005)
                add('bass', x.astype(np.float32), t0 + i * beat / 2, 0.9 if i % 2 == 0 else 0.5)
        if st in ('adventure', 'epic'):
            for i in range(4):
                add('perc', tom(68 if i % 2 == 0 else 90), t0 + i * beat, 0.9 if i % 2 == 0 else 0.45)
            for i in range(8):
                add('perc', shaker(b * 8 + i), t0 + i * beat / 2, 0.25 if i % 2 else 0.12)
            if st == 'epic':
                for i in range(2): add('perc', tom(55, 0.9), t0 + (i * 2 + 1.5) * beat, 0.7)
    for s in sections:
        if s[2] in ('dark', 'suspense'):
            dr = drone_simple(s[1] - s[0] + 1.0, hz('D', 1))
            add('drone', dr, s[0], 1.0)
    return {k: reverb(stereo(v), 2.2, 0.28, seed=80 + i) for i, (k, v) in enumerate(stems.items())}


def drone_simple(d, f0):
    n = secs(d); t = np.arange(n) / SR
    x = np.zeros(n)
    for mult, a in ((1, 1), (2, 0.5), (3, 0.25), (1.5, 0.2)):
        x += a * np.sin(2 * np.pi * f0 * mult * t * (1 + 0.002 * np.sin(2 * np.pi * 0.13 * mult * t)))
    env = np.minimum(1, t / 1.0) * np.minimum(1, (d - t) / 1.0)
    return lp((x * env).astype(np.float32), 600)

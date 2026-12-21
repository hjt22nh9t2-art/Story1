"""Tonmischung Wolf-Doku – Stimme + prozedurale Musik (Drone, Puls, Fläche) + Sounddesign.
Alle Klänge synthetisch (serie/assets/sound/sfx.py) -> keine Lizenzfragen.
Aufruf: python3 mix.py -> roh/mix.wav
"""
import os, sys, importlib.util
import numpy as np
from scipy.io import wavfile
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'serie', 'assets', 'sound'))
import sfx
from sfx import SR, secs
spec = importlib.util.spec_from_file_location('r', os.path.join(HERE, 'render.py')); R = importlib.util.module_from_spec(spec); spec.loader.exec_module(R)

D = R.DUR; N = secs(D)
mix = np.zeros((N, 2), np.float32); mus = np.zeros((N, 2), np.float32)


def put(buf, x, t, db=0.0):
    x = sfx.stereo(x) if x.ndim == 1 else x
    s = secs(t); e = min(N, s + len(x))
    if s < 0: x = x[-s:]; s = 0
    if e > s: buf[s:e] += x[: e - s] * 10 ** (db / 20)


def ticks(t0, n, dur=1.0, db=-30):
    for k in range(1, n + 1):
        tt = t0 + dur * (1 - (1 - k / n) ** (1 / 3))
        put(mix, sfx.hp(sfx.noise(0.012, k) * np.hanning(secs(0.012)), 3000), tt, db)


# Stimme
sr0, v = wavfile.read(os.path.join(HERE, 'roh', 'stimme.wav'))
v = v.astype(np.float32) / 32768.0
if sr0 != SR: v = signal.resample_poly(v, SR, sr0).astype(np.float32)
v = sfx.hp(v, 80)
b, a = signal.butter(2, [2500 / (SR / 2), 5000 / (SR / 2)], 'band'); v = v + 0.25 * signal.lfilter(b, a, v).astype(np.float32)
v = sfx.set_rms(v, -19)
voice = np.zeros(N, np.float32); voice[:min(N, len(v))] = v[:N]
mix += np.stack([voice, voice], 1)

# Musikbett
mus += sfx.drone(D, root=43.65, seed=31) * 0.55
padx = sfx.pad(D, freqs=(87.31, 103.83, 130.81, 174.61), seed=32)
padx = padx[:N] if len(padx) >= N else np.pad(padx, ((0, N - len(padx)), (0, 0)))
mus += padx * 0.35
per = 60 / 96; t = 0.4; kick = sfx.sub_hit(0.5, 48) * 0.7
SCH0, SCH1 = R.B[11][0], R.B[13][0]          # Red-One-Vorwurf: ohne Puls
while t < D - 2.4:
    if SCH0 - 0.1 <= t < SCH1 - 0.1: t += per; continue
    put(mus, kick, t, -2 if t > 25 else -5)
    if int(round(t / per)) % 2 == 1:
        put(mus, sfx.hp(sfx.noise(0.05, int(t * 10)) * np.exp(-np.arange(secs(0.05)) / SR * 70), 5000), t, -26)
    t += per
env = sfx.smooth_env(N, [(0, 0.7), (20, 0.95), (SCH0, 1.05), (SCH0 + 0.3, 0.5), (SCH1 - 0.2, 0.5), (SCH1 + 0.2, 1.15), (D - 2.3, 1.25), (D - 0.1, 0.0), (D, 0)])
mus *= env[:, None]
mus = sfx.set_rms(mus, -30)
venv = signal.lfilter([1 - 0.9995], [1, -0.9995], np.abs(voice))
duck = 1 - 0.55 * np.clip(venv / (np.max(venv) * 0.25), 0, 1)
mix += mus * duck[:, None].astype(np.float32)

# Sounddesign
for i, c in enumerate(R.CUTS):
    put(mix, sfx.whoosh_riser(0.35, seed=100 + i), c - 0.33, -22)
    put(mix, sfx.bp(sfx.noise(0.12, 200 + i), 1500, 9000) * np.exp(-np.arange(secs(0.12)) / SR * 30), c, -27)
for h in [h for h in R.HITS if h > 2.0]:
    put(mix, sfx.sub_hit(1.8, 42), h, -11)
# Bewusst kein Effekt-Sound ganz am Anfang
put(mix, sfx.reverse_whoosh(0.8), R.wt('Dwayne') - 0.85, -16)        # Name (nicht ganz am Anfang)
put(mix, sfx.knock(seed=60, heavy=0.9, room=0.25), R.wt('raus') - 0.2, -14)        # Stempel aussortiert
put(mix, sfx.knock(seed=61, heavy=0.8, room=0.25), R.wt('buhen') - 0.2, -15)       # Stempel Buhrufe
ticks(R.wt('Forbes', 22) - 0.25, 18, 0.8, -33)                          # Zähler 89,4 Mio.
put(mix, sfx.glass_tone(3.0, 660), SCH0 + 0.1, -27)                   # Vorwurf
put(mix, sfx.knock(seed=62, heavy=1.0, room=0.25), R.wt('falsch') - 0.2, -13)      # Stempel falsch
ticks(R.wt('15') - 0.25, 15, 0.7, -33)                                  # Zähler 15 Minuten
put(mix, sfx.knock(seed=64, heavy=0.8, room=0.25), R.wt('weint') - 0.2, -15)       # Stempel er weint
ticks(R.wt('Im', 48) - 0.1, 14, 0.8, -33)                               # Zähler 5,9 Mio.
put(mix, sfx.sub_hit(3.0, 38), R.B[-1][0], -14)                       # Ausklang
mix *= sfx.smooth_env(N, [(0, 0), (0.02, 1), (D - 0.5, 1), (D, 0)])[:, None]
peak = np.max(np.abs(mix)); print('Peak vor Master:', round(20 * np.log10(peak), 2), 'dBFS'); mix *= 0.7 / peak
wavfile.write(os.path.join(HERE, 'roh', 'mix.wav'), SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
print('roh/mix.wav', round(D, 2), 's')

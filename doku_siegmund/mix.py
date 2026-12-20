"""Tonmischung – Stimme + prozedurale Musik (Drone, Puls, Fläche) + Sounddesign.
Alle Klänge synthetisch (serie/assets/sound/sfx.py) -> keine Lizenzfragen.
Aufruf: python3 mix.py -> roh/mix.wav
"""
import json, os, sys
import numpy as np
from scipy.io import wavfile
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'serie', 'assets', 'sound'))
sys.path.insert(0, HERE)
import sfx
from sfx import SR, secs
import importlib.util
spec = importlib.util.spec_from_file_location('r', os.path.join(HERE, 'render.py')); R = importlib.util.module_from_spec(spec); spec.loader.exec_module(R)

D = R.DUR; N = secs(D)
mix = np.zeros((N, 2), np.float32); mus = np.zeros((N, 2), np.float32)


def put(buf, x, t, db=0.0):
    x = sfx.stereo(x) if x.ndim == 1 else x
    s = secs(t); e = min(N, s + len(x))
    if s < 0: x = x[-s:]; s = 0
    if e > s: buf[s:e] += x[: e - s] * 10 ** (db / 20)


# ---------------- Stimme
sr0, v = wavfile.read(os.path.join(HERE, 'roh', 'stimme.wav'))
v = v.astype(np.float32) / 32768.0
if sr0 != SR: v = signal.resample_poly(v, SR, sr0).astype(np.float32)
v = sfx.hp(v, 80)
b, a = signal.butter(2, [2500 / (SR / 2), 5000 / (SR / 2)], 'band'); v = v + 0.25 * signal.lfilter(b, a, v).astype(np.float32)  # Präsenz
v = sfx.set_rms(v, -19)
voice = np.zeros(N, np.float32); voice[:min(N, len(v))] = v[:N]
mix += np.stack([voice, voice], 1)

# ---------------- Musik (Bett)
mus += sfx.drone(D, root=41.2, seed=21) * 0.55
padx = sfx.pad(D, freqs=(82.41, 98.0, 123.47, 146.83), seed=22)
padx = padx[:N] if len(padx) >= N else np.pad(padx, ((0, N - len(padx)), (0, 0)))
mus += padx * 0.35
# Puls 90 bpm (gedämpfte Kick + tiefer Herzschlag), pausiert im Kontroverse-Teil zur Spannungsänderung
per = 60 / 90; t = 0.0
kick = sfx.sub_hit(0.5, 48) * 0.7
while t < D - 2.2:
    if not (65.3 <= t < 66.6) and not (117.9 <= t):
        put(mus, kick, t, -4 if 65.3 <= t < 87.2 else 0)
        if int(round(t / per)) % 2 == 1: put(mus, sfx.hp(sfx.noise(0.05, int(t * 10)) * np.exp(-np.arange(secs(0.05)) / SR * 70), 5000), t, -26)
    t += per
# Fläche im Schlussteil heller (Spannungsbogen)
env = sfx.smooth_env(N, [(0, 0.8), (65, 0.8), (66, 1.1), (87, 1.0), (108, 1.25), (117.6, 1.25), (119.9, 0.0), (D, 0)])
mus *= env[:, None]
mus = sfx.set_rms(mus, -30)
# Ducking unter der Stimme
venv = np.abs(voice); venv = signal.lfilter([1 - 0.9995], [1, -0.9995], venv)
duck = 1 - 0.55 * np.clip(venv / (np.max(venv) * 0.25), 0, 1)
mix += mus * duck[:, None].astype(np.float32)

# ---------------- Sounddesign
for i, c in enumerate(R.CUTS):
    put(mix, sfx.whoosh_riser(0.35, seed=100 + i), c - 0.33, -22)
    put(mix, sfx.bp(sfx.noise(0.12, 200 + i), 1500, 9000) * np.exp(-np.arange(secs(0.12)) / SR * 30), c, -27)  # Glitch-Knistern
for h in R.HITS:
    put(mix, sfx.sub_hit(1.8, 42), h, -11)
put(mix, sfx.sting(2.6), 65.3, -16)                                   # Kontroverse
put(mix, sfx.reverse_whoosh(0.8), 108.4 - 0.75, -14)                  # Reveal
put(mix, sfx.sub_hit(3.0, 36), 108.4, -8)
put(mix, sfx.reverse_whoosh(0.8), 9.69 - 0.75, -15)                   # Titel
# Stempel
for tt in (R.wt('gesichert') - 0.1, R.wt('wenig') - 0.2):
    put(mix, sfx.knock(seed=int(tt), heavy=1.6, room=0.2), tt + 0.12, -12)
# Zähler-Ticks
def ticks(t0, n, dur=1.0, db=-30):
    for k in range(1, n + 1):
        x = (k / n); tt = t0 + dur * (1 - (1 - x) ** (1 / 3))
        put(mix, sfx.hp(sfx.noise(0.012, k) * np.hanning(secs(0.012)), 3000), tt, db)
ticks(R.wt('41') - 0.8, 41); ticks(99.5, 44); ticks(R.wt('98') - 0.3, 30, 1.1)
# Timeline-Knoten
for w in ('2008', 'Bruch', '2016', '2022', 'Mai'):
    put(mix, sfx.glass_tone(1.2, 880, seed=7) * 0.5, R.wt(w) - 0.2, -30)
# Ausklang
put(mix, sfx.sub_hit(3.0, 38), 117.9, -14)

# ---------------- Ausgabe
mix *= sfx.smooth_env(N, [(0, 0), (0.02, 1), (D - 0.6, 1), (D, 0)])[:, None]
peak = np.max(np.abs(mix)); print('Peak vor Master:', round(20 * np.log10(peak), 2), 'dBFS'); mix *= 0.7 / peak
wavfile.write(os.path.join(HERE, 'roh', 'mix.wav'), SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
print('roh/mix.wav', round(D, 2), 's')

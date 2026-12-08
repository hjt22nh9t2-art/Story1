"""Lippensynchron-Daten aus den echten Sprachaufnahmen: pro Bild (60 Hz) Mundöffnung (Lautstärke) und
Mundbreite (Klangfarbe: helle Laute wie „ee“ = breit, dunkle wie „oo“ = rund). Aufruf: python tools/lipsync.py story_002"""
import json, sys, pathlib, numpy as np, soundfile as sf
ROOT = pathlib.Path(__file__).resolve().parent.parent; story = ROOT / sys.argv[1]
sc = json.loads((story / 'script.json').read_text()); RATE = 60; out = {}
for ln in sc['lines']:
    x, sr = sf.read(story / 'audio' / f"{ln['id']}.wav"); hop = sr // RATE; win = hop * 2
    op, wd = [], []
    for i in range(0, max(1, len(x) - win), hop):
        seg = x[i:i + win] * np.hanning(win); db = 20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9)
        sp = np.abs(np.fft.rfft(seg)); f = np.fft.rfftfreq(win, 1 / sr); band = (f > 200) & (f < 5000)
        cen = (sp[band] * f[band]).sum() / (sp[band].sum() + 1e-9)
        op.append(np.clip((db + 44) / 24, 0, 1) ** 0.9); wd.append(np.clip((cen - 900) / 2200, 0, 1))
    op, wd = np.array(op), np.array(wd)
    sm = np.copy(op)  # schnell auf, langsamer zu
    for i in range(1, len(sm)): sm[i] = op[i] if op[i] > sm[i - 1] else sm[i - 1] * 0.72 + op[i] * 0.28
    wd = np.convolve(wd, np.ones(5) / 5, 'same')
    out[ln['id']] = {'open': [round(float(v) * 0.85, 3) for v in sm], 'wide': [round(0.72 + 0.5 * float(v), 3) for v in wd]}
(story / 'audio' / 'lipsync.json').write_text(json.dumps(out)); print('ok', {k: len(v['open']) for k, v in out.items()})

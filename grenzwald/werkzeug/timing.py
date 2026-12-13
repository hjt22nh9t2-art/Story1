"""Timing für eine Folge: Schnitte im Stimm-Take, eingefügte Pausen, Nebenstimmen, Wortzeiten auf der Video-Zeitachse.
Aufruf: python3 werkzeug/timing.py folge_01
Liest   folge_XX/schnitt.json, folge_XX/roh/stimme_take.wav, folge_XX/roh/asr_stimme.json (+ Nebenstimmen)
Schreibt folge_XX/timing.json
"""
import json, os, sys
import numpy as np
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EP = os.path.join(ROOT, sys.argv[1] if len(sys.argv) > 1 else 'folge_01')
cfg = json.load(open(os.path.join(EP, 'schnitt.json')))
asr = json.load(open(os.path.join(EP, 'roh', 'asr_stimme.json')))['woerter']
sr, v = wavfile.read(os.path.join(EP, 'roh', 'stimme_take.wav'))
v = v.astype(np.float32) / 32768
OFFSET = cfg.get('offset', 0.15)


def quietest(t, r=0.18):
    w = int(sr * 0.02); best, bt = 1e9, t
    for c in np.arange(t - r, t + r, 0.005):
        i = int(c * sr); e = float(np.mean(v[max(0, i - w // 2):i + w // 2] ** 2))
        if e < best: best, bt = e, c
    return round(float(bt), 3)


cuts = [(quietest(t), g) for t, g in cfg['pausen']]


def to_video(t, snap=0.0):
    s = OFFSET
    for c, g in cuts:
        if t >= c - snap: s += g
    return round(t + s, 3)


# Anzeige-Korrekturen
words = []; i = 0
merge = {(a, b): m for a, b, m in cfg.get('zusammen', [])}
while i < len(asr):
    t, s, e = asr[i]
    if i + 1 < len(asr) and (t, asr[i + 1][0]) in merge:
        words.append([merge[(t, asr[i + 1][0])], s, asr[i + 1][2]]); i += 2; continue
    words.append([cfg.get('ersetzen', {}).get(t, t), s, e]); i += 1
for k, w in enumerate(words):  # Großschreibung nach Satzende
    prev = words[k - 1][0] if k else '.'
    if prev.endswith(('.', '!', '?')) and w[0][:1].islower() and not w[0][:1].isdigit(): w[0] = w[0][:1].upper() + w[0][1:]
out = [{'text': t, 's': max(to_video(s / 1000, 0.1), to_video(s / 1000)), 'e': to_video(e / 1000 - 0.001)} for t, s, e in words]

neben = []
for n in cfg.get('nebenstimmen', []):
    c, g = cuts[n['pause']]
    start = round(to_video(c) - g + n.get('verzug', 0.25), 3)
    ws = json.load(open(os.path.join(EP, n['woerter'])))['woerter']
    neben.append({'datei': n['datei'], 'start': start, 'flag': n.get('flag', 1),
                  'woerter': [{'text': t, 's': round(start + s / 1000, 3), 'e': round(start + e / 1000, 3), 'f': n.get('flag', 1)} for t, s, e in ws]})

dur = round(to_video(len(v) / sr) + cfg.get('abspann', 4.0), 2)
json.dump({'stimme': 'roh/stimme_take.wav', 'offset': OFFSET, 'schnitt': cuts, 'dauer': dur, 'woerter': out, 'neben': neben},
          open(os.path.join(EP, 'timing.json'), 'w'), ensure_ascii=False, indent=1)
print('Dauer', dur)
for w in out: print(f"{w['s']:6.2f} {w['text']}", end=' |')
print()
for n in neben: print('Nebenstimme', n['datei'], n['start'], [w['text'] for w in n['woerter']])

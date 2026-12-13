"""Erzeugt timing.json: Schnittpunkte im Stimm-Take, eingefügte Pausen, Wortzeiten auf der Video-Zeitachse.
Aufruf: python3 build_timing.py
"""
import json, os
import numpy as np
from scipy.io import wavfile

HERE = os.path.dirname(os.path.abspath(__file__))
asr = json.load(open(os.path.join(HERE, 'roh', 'asr_words.json')))
sr, v = wavfile.read(os.path.join(HERE, 'roh', 'stimme_take.wav'))
v = v.astype(np.float32) / 32768

OFFSET = 0.15  # Stimme startet bei 0.15 s
# (ungefähre Take-Zeit, eingefügte Pause in s)
WANT = [(8.05, 0.35), (24.1, 0.6), (33.2, 0.3), (34.25, 0.6), (39.95, 0.5), (45.3, 0.6), (49.3, 0.4),
        (65.6, 0.6), (73.15, 3.0), (77.05, 0.45), (83.5, 0.3), (88.15, 0.6), (94.55, 0.65)]
ALTER_AT_GAP = 8          # Index der Pause, in der der alte Mann spricht
ALTER_DELAY = 0.3
OUTRO = 3.6                # Endtafel nach der letzten Silbe


def quietest(t, r=0.18):
    w = int(sr * 0.02)
    best, bt = 1e9, t
    for c in np.arange(t - r, t + r, 0.005):
        i = int(c * sr); e = float(np.mean(v[i - w // 2:i + w // 2] ** 2))
        if e < best: best, bt = e, c
    return round(float(bt), 3)


cuts = [(quietest(t), g) for t, g in WANT]


def to_video(t, snap=0.0):
    # snap: ASR-Zeiten sind auf 100 ms gerastert; Wortanfänge kurz vor einem Schnitt gehören hinter den Schnitt
    s = OFFSET
    for c, g in cuts:
        if t >= c - snap: s += g
    return round(t + s, 3)


# Anzeige-Korrekturen (ASR -> Drehbuch-Schreibweise)
FIX = {('Mehr', 'Wasser'): 'Meerwasser', ('hierher', 'gekommen'): 'hierhergekommen'}
REPL = {'Insel,': 'Insel.', 'aber': 'Aber', 'Sand,': 'Sand.', 'Baum': 'Baum:', 'Horizont': 'Horizont:',
        'fragt,': 'fragt:', 'er': 'Er', 'Dann': 'Dann:', 'Feuer.': 'Feuer!', 'Schiff.': 'Schiff!', 'Palmblättern,': 'Palmblättern.',
        'doch': 'Doch', 'Fisch': 'Fisch.', 'und': 'und', 'gezählt,': 'gezählt.', 'über': 'Über', 'darin,': 'darin.', 'ein': 'ein',
        'Kurs,': 'Kurs.', 'direkt': 'Direkt', 'Fußspuren,': 'Fußspuren.', 'Dschungel,': 'Dschungel.', 'zu': 'zu'}
words = []
raw = asr['stimme']
i = 0
while i < len(raw):
    t, s, e = raw[i]
    if i + 1 < len(raw) and (t, raw[i + 1][0]) in FIX:
        words.append([FIX[(t, raw[i + 1][0])], s, raw[i + 1][2]]); i += 2; continue
    if t == 'soweit':
        m = (s + e) // 2; words += [['so', s, m], ['weit', m, e]]; i += 1; continue
    words.append([t, s, e]); i += 1
# kontextabhängige Korrekturen
for k, w in enumerate(words):
    prev = words[k - 1][0] if k else ''
    if w[0] in ('aber',) and prev.endswith(','): pass
    if w[0] == 'Insel,': w[0] = 'Insel.'
    elif w[0] == 'aber' and prev in ('Insel,', 'Insel.', 'Fußspuren,', 'Fußspuren.'): w[0] = 'Aber'
    elif w[0] in REPL and w[0] not in ('und', 'ein', 'zu', 'er', 'über', 'doch', 'direkt', 'aber'): w[0] = REPL[w[0]]
    elif w[0] == 'er' and prev == 'fragt:': w[0] = 'Er'
    elif w[0] == 'doch' and prev.endswith('.'): w[0] = 'Doch'
    elif w[0] == 'über' and prev.endswith('.'): w[0] = 'Über'
    elif w[0] == 'direkt' and prev.endswith('.'): w[0] = 'Direkt'
    elif w[0] == 'und' and prev in ('Fisch.',): w[0] = 'Und'
    elif w[0] == 'und' and prev == 'an': w[0] = 'und'
    elif w[0] == 'ein' and prev == 'Rauch,': w[0] = 'ein'
    elif w[0] == 'ein' and prev == 'darin.': w[0] = 'Ein'
    elif w[0] == 'zu' and prev == 'Dschungel.': w[0] = 'Zu'
for k, w in enumerate(words):  # zweiter Durchlauf, weil sich Vorgänger geändert haben
    prev = words[k - 1][0] if k else ''
    if w[0] == 'Er' or w[0] == 'er':
        w[0] = 'Er' if prev.endswith(('.', ':')) else 'er'
    for a, b in (('doch', 'Doch'), ('über', 'Über'), ('direkt', 'Direkt'), ('zu', 'Zu'), ('ein', 'Ein'), ('und', 'Und')):
        if w[0] == a and prev.endswith(('.', ':', '!')): w[0] = b

out_words = [{'text': t, 's': max(to_video(s / 1000, 0.1), to_video(s/1000)), 'e': to_video(e / 1000 - 0.001)} for t, s, e in words]
gap_start = to_video(cuts[ALTER_AT_GAP][0]) - cuts[ALTER_AT_GAP][1]
alter_start = round(gap_start + ALTER_DELAY, 3)
alter = [{'text': t, 's': round(alter_start + s / 1000, 3), 'e': round(alter_start + e / 1000, 3), 'f': 1} for t, s, e in asr['alter']]
dur = round(to_video(len(v) / sr) + OUTRO, 2)
json.dump({'stimme': 'roh/stimme_take.wav', 'alter': 'roh/alter_take.wav', 'offset': OFFSET,
           'schnitt': cuts, 'alter_start': alter_start, 'dauer': dur, 'woerter': out_words, 'woerter_alter': alter},
          open(os.path.join(HERE, 'timing.json'), 'w'), ensure_ascii=False, indent=1)
print('Dauer', dur, 'Schnitte', cuts, 'alter', alter_start)
for w in out_words: print(f"{w['s']:7.2f} {w['text']}", end=' |')
print()

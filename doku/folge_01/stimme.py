"""Sprecher-Take aufbereiten: lange Pausen kürzen, leicht straffen (atempo), Wortzeiten umrechnen.
Eingang: roh/stimme_take.wav (Cartesia „Sebastian – Orator“) + roh/transkript.json (Speko audio.transcribe, word_timestamps)
Ausgang: roh/stimme.wav (48 kHz) + timing.json (Wörter mit Video-Zeit)
"""
import json, os, subprocess
import numpy as np
from scipy.io import wavfile

HERE = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(HERE, 'roh')
START = 0.35          # Stimme beginnt bei 0,35 s Video-Zeit
MAXGAP = 0.55         # längere Pausen werden auf diesen Wert gekürzt
TEMPO = 1.06          # leichte Straffung

sr, v = wavfile.read(os.path.join(R, 'stimme_take.wav'))
v = v.astype(np.float32) / 32768.0
words = json.load(open(os.path.join(R, 'transkript.json')))['words']
for w in words: w['s'] = w['start_ms'] / 1000; w['e'] = w['end_ms'] / 1000

# --- Schnittliste: Pausen > MAXGAP kürzen (Schnitt in der Mitte der Pause)
segs = []; a = 0.0; removed = []  # removed: (zeit_im_take, entfernte_dauer)
for i in range(len(words) - 1):
    g0, g1 = words[i]['e'], words[i + 1]['s']
    if g1 - g0 > MAXGAP:
        cut = g1 - g0 - MAXGAP; m0 = g0 + MAXGAP / 2
        segs.append((a, m0)); a = m0 + cut; removed.append((m0, cut))
segs.append((a, len(v) / sr))

def remap(t):
    return t - sum(c for m, c in removed if m < t)

out = []
for s0, s1 in segs:
    seg = v[int(s0 * sr):int(s1 * sr)].copy(); f = int(0.012 * sr)
    if len(seg) > 2 * f: seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    out.append(seg)
tight = np.concatenate(out)
wavfile.write(os.path.join(R, 'stimme_kurz.wav'), sr, (tight * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(R, 'stimme_kurz.wav'),
                '-af', f'atempo={TEMPO},aresample=48000', os.path.join(R, 'stimme.wav')], check=True)

# --- Anzeige-Text (Untertitel) korrigieren
fix = {'verband': 'verbannt', 'St.': 'St.'}
disp = []; i = 0; seen_bon = 0
while i < len(words):
    w = dict(words[i]); t = w['text']
    if t == 'Notre' and words[i + 1]['text'] == 'Dame':
        w['text'] = 'Notre-Dame'; w['e'] = words[i + 1]['e']; i += 1
    elif t == '1,69' and words[i + 1]['text'] == 'm':
        w['text'] = '1,69 m'; w['e'] = words[i + 1]['e']; i += 1
    elif t.startswith('Bonaparte'):
        seen_bon += 1
        if seen_bon == 2: w['text'] = 'Buonaparte'
    else:
        w['text'] = fix.get(t, t)
    disp.append(w); i += 1

# Satzzeichen ergänzen, wo das Transkript Pausen hat, die Sprache aber weiterläuft
punct = {('Kopf', 'und'): 'Kopf.', ('Akzent', 'und'): 'Akzent', ('Dann', '1789.'): 'Dann:', ('Schlacht', 'und'): 'Schlacht.',
         ('überwachen', 'und'): 'überwachen.', ('Dann', 'Russland,'): 'Dann:', ('Elba,', 'doch'): 'Elba.', ('zurück', 'für'): 'zurück.',
         ('übrigens,', 'klein'): 'übrigens:', ('Toulon.', 'Napoleons'): 'Toulon:'}
for j in range(len(disp) - 1):
    k = (disp[j]['text'], disp[j + 1]['text'])
    if k in punct: disp[j]['text'] = punct[k]
for j in range(1, len(disp)):  # Satzanfang groß
    if disp[j - 1]['text'][-1] in '.:' and disp[j]['text'] in ('und', 'doch', 'klein', 'für'):
        disp[j]['text'] = disp[j]['text'].capitalize()

# Hervorhebungen (gold): Jahreszahlen, Namen, Schlüsselbegriffe
HI = {'Kaiserkrone', 'Gefangener', 'Atlantik.', 'Napoleon', 'Bonaparte.', 'Außenseiter.', 'Revolution.', 'General.', 'Macht.', 'Kaiser.',
      'Code', 'civil,', 'Krieg.', 'Katastrophe.', 'Bruchteil', 'Elba.', 'Waterloo.', 'Südatlantik.', 'Millionen', 'Toulon:',
      'Austerlitz.', 'Moskau,', 'Leipzig.', '600.000', 'zensieren', 'überwachen.', '100', 'Notre-Dame', 'groß.'}
res = []
for w in disp:
    s = remap(w['s']) / TEMPO + START; e = remap(w['e']) / TEMPO + START
    hi = w['text'] in HI or any(ch.isdigit() for ch in w['text']) and len(w['text'].strip('.,')) >= 4
    res.append({'text': w['text'], 's': round(s, 3), 'e': round(e, 3), **({'hi': 1} if hi else {})})

dur = len(tight) / sr / TEMPO + START
json.dump({'stimme': 'folge_01/roh/stimme.wav', 'start': START, 'tempo': TEMPO, 'dauer_stimme': round(dur, 2), 'woerter': res},
          open(os.path.join(HERE, 'timing.json'), 'w'), ensure_ascii=False, indent=1)
print('Stimme endet bei', round(dur, 2), 's; Wörter:', len(res), '; gekürzt:', round(sum(c for _, c in removed), 2), 's')

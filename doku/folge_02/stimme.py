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
TEMPO = 1.07          # leichte Straffung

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

# --- Anzeige-Text (Untertitel) korrigieren und Satzzeichen ergänzen
fix = {'Cleopatra.': 'Kleopatra.', 'Mächtigen': 'mächtigen', 'Roms': 'Roms', '15.': '15.'}
disp = [dict(w, text=fix.get(w['text'], w['text'])) for w in words]
punct = {('Roms', 'und'): 'Roms.', ('Konsul,', 'dann'): 'Konsul.', ('dann', 'Gallien.'): 'Dann:', ('Kalender.', '365'): 'Kalender:',
         ('Roms', 'und'): 'Roms.', ('weiter', 'in'): 'weiter:', ('übrigens,', 'auch'): 'übrigens:', ('auch', 'du,'): '„Auch',
         ('Brutus.', 'Diesen'): 'Brutus?“', ('Würfel', 'ist'): 'Würfel', ('ihnen', 'Brutus,'): 'ihnen:', ('berichten,', 'Caesar'): 'berichten:',
         ('Der', 'Würfel'): '„Der', ('gefallen,', 'soll'): 'gefallen“,', ('Männern,', 'die'): 'Männern,', ('Rom', 'im'): 'Rom,'}
for j in range(len(disp) - 1):
    k = (disp[j]['text'], disp[j + 1]['text'])
    if k in punct: disp[j]['text'] = punct[k]
for j in range(1, len(disp)):  # Satzanfang groß
    if disp[j - 1]['text'][-1] in '.:?“' and disp[j]['text'] in ('und', 'dann', 'doch'):
        disp[j]['text'] = disp[j]['text'].capitalize()
# „Der Würfel …“ nur im Zitat, nicht „Der Senat“
seen = 0
for w in disp:
    if w['text'] == '„Der': pass

HI = {'Roms.', 'ermordet', 'Caesar.', 'Sulla', 'Piraten.', 'Talente', 'Schulden', 'Priester', 'Pompeius', 'Crassus.', 'Konsul.', 'Gallien.',
      'Vercingetorix', 'Alesia.', 'Hunderttausende', 'Rubikon,', 'Bürgerkrieg.', 'Würfel', 'Kleopatra.', 'Kalender:', 'Juli', 'Lebenszeit',
      'Iden', 'März.', 'Brutus,', 'Octavian', 'Kaiser', 'Zar.', 'Shakespeare', 'Wort.', 'Pompeius'}
res = []
for w in disp:
    s = remap(w['s']) / TEMPO + START; e = remap(w['e']) / TEMPO + START
    hi = w['text'] in HI or any(ch.isdigit() for ch in w['text'])
    res.append({'text': w['text'], 's': round(s, 3), 'e': round(e, 3), **({'hi': 1} if hi else {})})

dur = len(tight) / sr / TEMPO + START
json.dump({'stimme': 'folge_02/roh/stimme.wav', 'start': START, 'tempo': TEMPO, 'dauer_stimme': round(dur, 2), 'woerter': res},
          open(os.path.join(HERE, 'timing.json'), 'w'), ensure_ascii=False, indent=1)
print('Stimme endet bei', round(dur, 2), 's; Wörter:', len(res), '; gekürzt:', round(sum(c for _, c in removed), 2), 's')

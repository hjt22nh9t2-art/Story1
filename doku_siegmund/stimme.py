"""Sprecher-Take aufbereiten: lange Pausen kürzen, leicht beschleunigen, Wortzeiten umrechnen.
Eingang:  roh/stimme_reinhard.wav (Speko -> Inworld „Reinhard“), roh/transkript.json (Speko audio.transcribe)
Ausgang:  roh/stimme.wav (48 kHz mono), timing.json (Wortzeiten in Videozeit)
"""
import json, os, subprocess
import numpy as np
from scipy.io import wavfile

HERE = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(HERE, 'roh')
TEMPO = 1.13          # leichte Beschleunigung (atempo, tonhöhenneutral)
LEAD = 0.5            # Stille vor dem ersten Wort (Video-Sekunden)
MAXGAP = 0.26         # normale Pause (Take-Sekunden)
BIGGAP = 0.55         # Pause an Szenengrenzen (Take-Sekunden)
SZENEN = ['Ulrich', 'Politisch', 'Sein', 'Dann', 'September', 'Ulrich', 'Ist']  # erstes Wort jeder neuen Szene

sr, v = wavfile.read(os.path.join(R, 'stimme_reinhard.wav'))
v = v.astype(np.float32) / 32768.0
words = json.load(open(os.path.join(R, 'transkript.json')))['words']

# Energie-basierte Stillen (20 ms Fenster, -42 dBFS)
hop = int(sr * 0.01)
fr = np.array([np.sqrt(np.mean(v[i:i + 2 * hop] ** 2) + 1e-12) for i in range(0, len(v) - 2 * hop, hop)])
silent = 20 * np.log10(fr) < -42
runs, i = [], 0
while i < len(silent):
    if silent[i]:
        j = i
        while j < len(silent) and silent[j]: j += 1
        if (j - i) * 0.01 > 0.25: runs.append((i * 0.01, j * 0.01))
        i = j
    else: i += 1

# Szenengrenzen: Start-Zeiten der Szenenwörter (in Reihenfolge)
starts, k = [], 0
for w in words:
    if k < len(SZENEN) and w['text'].strip('.,?:').startswith(SZENEN[k]) and w['start_ms'] > (starts[-1] * 1000 if starts else 5000):
        starts.append(w['start_ms'] / 1000); k += 1

segs, cut_map, t_in, t_out = [], [], 0.0, 0.0   # cut_map: (take_t, out_t)
for a, b in runs:
    if a < 0.05 or b > len(v) / sr - 0.05: continue
    big = any(abs(b - s) < 0.7 for s in starts)
    keep = BIGGAP if big else MAXGAP
    if b - a <= keep: continue
    mid_a = a + keep / 2; mid_b = b - keep / 2
    segs.append(v[int(t_in * sr):int(mid_a * sr)])
    t_out += mid_a - t_in; cut_map.append((mid_a, t_out)); t_in = mid_b; cut_map.append((mid_b, t_out))
segs.append(v[int(t_in * sr):])
out = np.concatenate(segs)


def remap(t):
    shift = 0.0
    prev_in, prev_out = 0.0, 0.0
    for ti, to in cut_map:
        if t < ti: break
        prev_in, prev_out = ti, to
    return (prev_out + (t - prev_in)) / TEMPO + LEAD


wavfile.write(os.path.join(R, 'stimme_gekuerzt.wav'), sr, (out * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(R, 'stimme_gekuerzt.wav'), '-af',
                f'atempo={TEMPO},aresample=48000,adelay={int(LEAD * 1000)}', '-ac', '1',
                os.path.join(R, 'stimme.wav')], check=True)

ws = [{'text': w['text'], 's': round(remap(w['start_ms'] / 1000), 3), 'e': round(remap(w['end_ms'] / 1000), 3)} for w in words]
dur = LEAD + len(out) / sr / TEMPO
json.dump({'stimme': 'roh/stimme.wav', 'dauer_stimme': round(dur, 3), 'szenen_start': [round(remap(s), 3) for s in starts],
           'woerter': ws}, open(os.path.join(HERE, 'timing.json'), 'w'), ensure_ascii=False, indent=1)
print('Stimme:', round(dur, 2), 's  | Szenen ab:', [round(remap(s), 2) for s in starts])

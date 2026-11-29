"""Voice-over preparation:
1. Shorten long pauses in the take to at most MAXGAP (sentence pauses stay, the gaps just get tighter)
2. Time-stretch slightly with ffmpeg atempo (TEMPO) -> runtime around 88 s
3. Carry the word timestamps over exactly (piecewise mapping) -> subtitles/words.json + .srt
Usage: python3 audio/voice_prep.py
"""
import json, os, subprocess
import numpy as np
from scipy.io import wavfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
TEMPO = 1.07
MAXGAP = 0.42      # longest pause in seconds (before the tempo change)
LEAD = 0.25        # silence before the first word in the video

sr, v = wavfile.read(os.path.join(HERE, 'take2_charon.wav'))
v = v.astype(np.float32) / 32768.0
words = json.load(open(os.path.join(HERE, 'words_take2_raw.json')))

# Silences from the signal energy (10 ms windows)
hop = sr // 100
rms = np.sqrt(np.convolve(v ** 2, np.ones(hop) / hop, 'same'))[::hop]
quiet = rms < 10 ** (-42 / 20)
gaps = []
i = 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]: j += 1
        a, b = i / 100, j / 100
        if b - a > MAXGAP: gaps.append((a, b))
        i = j
    else: i += 1

# Segments to keep: everything except the middle of each overly long pause
keep, cur = [], 0.0
for a, b in gaps:
    m = (a + b) / 2
    keep.append((cur, m - MAXGAP / 2)); cur = m + MAXGAP / 2
keep.append((cur, len(v) / sr))

out, mapping, t_out = [], [], 0.0
fade = int(0.006 * sr)
for a, b in keep:
    seg = v[int(a * sr):int(b * sr)].copy()
    if len(seg) > 2 * fade: seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
    mapping.append((a, b, t_out)); out.append(seg); t_out += len(seg) / sr
cut = np.concatenate(out)
cut = np.concatenate([np.zeros(int(LEAD * TEMPO * sr), np.float32), cut])
wavfile.write(os.path.join(HERE, 'voice_cut.wav'), sr, (cut * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', os.path.join(HERE, 'voice_cut.wav'),
                '-af', f'atempo={TEMPO}', '-ar', '48000', os.path.join(HERE, 'voice_final.wav')], check=True)


def remap(t):
    for a, b, o in mapping:
        if t <= b: return (LEAD * TEMPO + o + max(0.0, t - a)) / TEMPO
    a, b, o = mapping[-1]; return (LEAD * TEMPO + o + (t - a)) / TEMPO


# Highlight words (key facts are shown in gold)
KEY = {'1985', 'Funchal', 'Madeira', 'Cristiano', 'Ronaldo', 'ball', '12', 'Sporting', 'Lisbon', 'Alone', 'heart', 'surgery', '15',
       '2003', 'Manchester', 'United', 'Ferguson', 'seven', 'father', '2008', 'Ballon', "d'Or", "d'Ors", 'Real', 'Madrid', 'world-record',
       'Five', '2016', 'Portugal', 'Europe', 'goals', 'airport', 'legend', 'anyway', 'Four', 'pitch', 'champions'}
res = []
for w in words:
    s, e = remap(w['s']), remap(w['e'])
    core = w['text'].strip('.,!?')
    res.append({'text': w['text'], 's': round(s, 3), 'e': round(max(e, s + 0.08), 3), 'k': 1 if core in KEY else 0})
dur = len(cut) / sr / TEMPO
os.makedirs(os.path.join(ROOT, 'subtitles'), exist_ok=True)
json.dump({'duration_voice': round(dur, 3), 'words': res}, open(os.path.join(ROOT, 'subtitles', 'words.json'), 'w'), indent=1)

# SRT (sentence-level) for the platforms
def ts(x):
    h, m = int(x // 3600), int(x % 3600 // 60); s = x % 60
    return f'{h:02d}:{m:02d}:{int(s):02d},{int((s % 1) * 1000):03d}'
lines, cur = [], []
for w in res:
    cur.append(w)
    if w['text'][-1] in '.!?' or len(cur) >= 8:
        lines.append(cur); cur = []
if cur: lines.append(cur)
with open(os.path.join(ROOT, 'subtitles', 'CRISTIANO_RONALDO_EN.srt'), 'w') as f:
    for i, l in enumerate(lines, 1):
        f.write(f"{i}\n{ts(l[0]['s'])} --> {ts(l[-1]['e'] + 0.2)}\n{' '.join(x['text'] for x in l)}\n\n")
print('voice duration', round(dur, 2), 's,', len(gaps), 'pauses shortened')
print('marks:', [(w['text'], w['s']) for w in res if w['text'].endswith('.')][:60])

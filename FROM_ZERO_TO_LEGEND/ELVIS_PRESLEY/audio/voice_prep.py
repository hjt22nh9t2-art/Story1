"""Voice-over preparation (Elvis Presley):
1. Shorten long pauses to MAXGAP  2. atempo TEMPO  3. carry word timestamps over exactly
4. German subtitles: each English sub-sentence (script punctuation . : ) gets its German translation
   (script/subtitles_de.txt, separated by |), split into 2-4-word chunks spread across the sub-sentence by character length.
Output: audio/voice_final.wav, subtitles/words.json, subtitles/subs_de.json, *.srt
"""
import json, os, re, subprocess
import numpy as np
from scipy.io import wavfile

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
TEMPO = float(os.environ.get('TEMPO', 1.15)); MAXGAP = float(os.environ.get('MAXGAP', 0.36)); LEAD = 0.3

sr, v = wavfile.read(os.path.join(HERE, 'take1_charon.wav')); v = v.astype(np.float32) / 32768.0
words = json.load(open(os.path.join(HERE, 'words_take1_raw.json')))
hop = sr // 100
rms = np.sqrt(np.convolve(v ** 2, np.ones(hop) / hop, 'same'))[::hop]
quiet = rms < 10 ** (-42 / 20)
gaps = []; i = 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]: j += 1
        if (j - i) / 100 > MAXGAP: gaps.append((i / 100, j / 100))
        i = j
    else: i += 1
keep, cur = [], 0.0
for a, b in gaps:
    m = (a + b) / 2; keep.append((cur, m - MAXGAP / 2)); cur = m + MAXGAP / 2
keep.append((cur, len(v) / sr))
out, mapping, t_out = [], [], 0.0; fade = int(0.006 * sr)
for a, b in keep:
    seg = v[int(a * sr):int(b * sr)].copy()
    if len(seg) > 2 * fade: seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
    mapping.append((a, b, t_out)); out.append(seg); t_out += len(seg) / sr
cut = np.concatenate([np.zeros(int(LEAD * TEMPO * sr), np.float32)] + out)
wavfile.write(os.path.join(HERE, 'voice_cut.wav'), sr, (cut * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', os.path.join(HERE, 'voice_cut.wav'),
                '-af', f'atempo={TEMPO}', '-ar', '48000', os.path.join(HERE, 'voice_final.wav')], check=True)

def remap(t):
    for a, b, o in mapping:
        if t <= b: return (LEAD * TEMPO + o + max(0.0, t - a)) / TEMPO
    a, b, o = mapping[-1]; return (LEAD * TEMPO + o + (t - a)) / TEMPO

res = [{'text': w['text'], 's': round(remap(w['s']), 3), 'e': round(max(remap(w['e']), remap(w['s']) + 0.08), 3)} for w in words]
dur = len(cut) / sr / TEMPO

# English sub-sentences from the script (word indices are 1:1 with the transcript)
script_lines = [l.strip() for l in open(os.path.join(ROOT, 'script', 'voiceover_en.txt')) if l.strip()]
de_lines = [l.strip() for l in open(os.path.join(ROOT, 'script', 'subtitles_de.txt')) if l.strip()]
assert len(script_lines) == len(de_lines)
sw = ' '.join(script_lines).split()
assert len(sw) == len(res), (len(sw), len(res))
subs_en = []  # (start idx, end idx)
st = 0
for i, t in enumerate(sw):
    if (t[-1] in '.:' and t not in ('Dr.', 'St.')) or i == len(sw) - 1:
        subs_en.append((st, i)); st = i + 1
de_parts = [p.strip() for l in de_lines for p in l.split('|')]
assert len(de_parts) == len(subs_en), (len(de_parts), len(subs_en))

KEY = re.compile(r"^(\d[\d.,]*|Elvis|Presley|Tupelo|Mississippi|Memphis|Gitarre|Lastwagen|Mutter|Sam|Phillips|Sun|Records|Grand|Ole|Opry|RCA|Dollar|Heartbreak|Hotel|„Heartbreak|Hotel“|Ed|Sullivan|Amerika|Armee|Leder|„Aloha|Hawaii“|Satellit|King|Rock|Roll|Legend|Zero|Chance|kalt|Solokünstler|Film)[.,:!?]*$")
chunks = []
for (a, b), de in zip(subs_en, de_parts):
    t0, t1 = res[a]['s'], res[b]['e']
    ws = de.split()
    groups, g = [], []
    for w in ws:
        g.append(w)
        n = sum(len(x) for x in g) + len(g) - 1
        if len(g) >= 4 or n >= 17 or (w[-1] in ',.:' and not re.match(r'^\d+\.$', w)): groups.append(g); g = []
    if g:
        if groups and len(g) == 1 and len(g[0]) < 6 and sum(len(x) for x in groups[-1]) < 14: groups[-1] += g
        else: groups.append(g)
    tot = sum(sum(len(x) for x in g) + 2 for g in groups); acc = 0
    for g in groups:
        L = sum(len(x) for x in g) + 2
        s = t0 + (t1 - t0) * acc / tot; acc += L; e = t0 + (t1 - t0) * acc / tot
        chunks.append({'s': round(s, 3), 'e': round(e, 3), 'words': [{'t': x, 'k': 1 if KEY.match(x) else 0} for x in g]})
# close gaps: a chunk stays visible until the next one starts (max. +0.6 s)
for c, n in zip(chunks, chunks[1:]): c['e'] = round(min(n['s'], c['e'] + 0.6), 3)
os.makedirs(os.path.join(ROOT, 'subtitles'), exist_ok=True)
json.dump({'duration_voice': round(dur, 3), 'words': res, 'sentences': [{'s': res[a]['s'], 'e': res[b]['e'], 'en': ' '.join(sw[a:b + 1]), 'de': d} for (a, b), d in zip(subs_en, de_parts)]},
          open(os.path.join(ROOT, 'subtitles', 'words.json'), 'w'), indent=1, ensure_ascii=False)
json.dump(chunks, open(os.path.join(ROOT, 'subtitles', 'subs_de.json'), 'w'), indent=1, ensure_ascii=False)
def ts(x):
    h, m = int(x // 3600), int(x % 3600 // 60); s = x % 60
    return f'{h:02d}:{m:02d}:{int(s):02d},{int((s % 1) * 1000):03d}'
for name, key in (('ELVIS_PRESLEY_DE.srt', 'de'), ('ELVIS_PRESLEY_EN.srt', 'en')):
    with open(os.path.join(ROOT, 'subtitles', name), 'w') as f:
        for i, ((a, b), d) in enumerate(zip(subs_en, de_parts), 1):
            f.write(f"{i}\n{ts(res[a]['s'])} --> {ts(res[b]['e'] + 0.15)}\n{d if key == 'de' else ' '.join(sw[a:b + 1])}\n\n")
print('voice duration', round(dur, 2), 's;', len(gaps), 'pauses shortened;', len(chunks), 'DE chunks')
for (a, b), d in zip(subs_en, de_parts): print(f"{res[a]['s']:6.2f}-{res[b]['e']:6.2f}  {' '.join(sw[a:b+1])}")

"""Erzeugt untertitel.srt aus timing.json (Wortzeiten der gekürzten Stimme)."""
import json
W = json.load(open('timing.json'))['woerter']
def ts(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02}:{m:02}:{s:02},{ms:03}'
blocks, cur = [], []
for w in W:
    cur.append(w)
    end = w['text'].rstrip('…').endswith(('.', '?', '!', ':')) or w['text'].endswith('…')
    if end or len(cur) >= 6 or len(' '.join(x['text'] for x in cur)) > 34:
        blocks.append(cur); cur = []
if cur: blocks.append(cur)
out = []
for i, b in enumerate(blocks, 1):
    s = b[0]['s']; e = b[-1]['e']
    if i < len(blocks): e = min(e + 0.25, blocks[i][0]['s'] - 0.02)
    out.append(f"{i}\n{ts(s)} --> {ts(e)}\n{' '.join(x['text'] for x in b)}\n")
open('untertitel.srt', 'w').write('\n'.join(out))
print(len(blocks), 'Untertitel')

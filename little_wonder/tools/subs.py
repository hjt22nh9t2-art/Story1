"""Untertitel je Sprache: build/<lang>.ass (eingebrannt, Figurenfarben, Logo am Ende) + output/*.srt."""
import json, sys, pathlib, textwrap
ROOT = pathlib.Path(__file__).resolve().parent.parent
script = json.loads((ROOT / 'story/script.json').read_text()); dur = json.loads((ROOT / 'audio/voices.json').read_text())
COL = {'narrator': '&H00FFFFFF', 'milo': '&H006AE3FF', 'dragon': '&H00C0F08F'}
def ts(t, ass=True):
    h, m, s = int(t // 3600), int(t % 3600 // 60), t % 60
    return f"{h}:{m:02d}:{s:05.2f}" if ass else f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"
def cues(lang):
    ls = script['lines']; out = []
    for i, l in enumerate(ls):
        a = l['at'] - 0.05; b = max(l['at'] + dur[lang][l['id']] + 0.35, l['at'] + 1.1)
        if i + 1 < len(ls): b = min(b, ls[i + 1]['at'] - 0.08)
        out.append((a, b, l['who'], l[lang]))
    return out
def build(lang, srt_name):
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Baloo 2 ExtraBold,88,&H00FFFFFF,&H00FFFFFF,&H00402A1E,&H80000000,0,0,0,0,100,100,0,0,1,7,3,2,90,170,430,1
Style: Logo,Baloo 2 ExtraBold,118,&H00FFFFFF,&H00FFFFFF,&H00402A1E,&H80000000,0,0,0,0,100,100,2,0,1,9,4,8,60,60,300,1
Style: Small,Baloo 2 ExtraBold,54,&H00FFFFFF,&H00FFFFFF,&H00402A1E,&H80000000,0,0,0,0,100,100,1,0,1,5,2,8,60,60,300,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ev = []
    for a, b, who, text in cues(lang):
        wrapped = r'\N'.join(textwrap.wrap(text, 20))
        ev.append(f"Dialogue: 0,{ts(a)},{ts(b)},Sub,,0,0,0,,{{\\c{COL[who]}\\fad(80,80)\\t(0,120,\\fscx106\\fscy106)\\t(120,240,\\fscx100\\fscy100)}}{wrapped}")
    rainbow = ['&H004E5AFF', '&H003CC9FF', '&H005ED46F', '&H00FFB13F', '&H00FF6BA5']
    word = ''.join(f"{{\\c{rainbow[i % 5]}}}{ch}" for i, ch in enumerate('LITTLE WONDER'))
    ev.append(f"Dialogue: 1,{ts(34.2)},{ts(36.0)},Logo,,0,0,0,,{{\\fad(250,300)\\t(0,250,\\fscx112\\fscy112)\\t(250,450,\\fscx100\\fscy100)}}{word}\\N{{\\c&H00FFFFFF}}WORLD")
    (ROOT / 'build').mkdir(exist_ok=True); (ROOT / 'build' / f'{lang}.ass').write_text(head + '\n'.join(ev) + '\n')
    srt = '\n'.join(f"{i + 1}\n{ts(a, False)} --> {ts(b, False)}\n{text}\n" for i, (a, b, who, text) in enumerate(cues(lang)))
    (ROOT / 'output').mkdir(exist_ok=True); (ROOT / 'output' / srt_name).write_text(srt)
build('de', 'little_wonder_milo_DE.srt'); build('en', 'little_wonder_milo_EN.srt'); print('ok')

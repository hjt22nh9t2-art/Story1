"""Untertitel (ASS + SRT), Export (−14 LUFS) und Qualitätskontrolle für eine englische Folge.
Aufruf: python tools/finish.py story_002 little_wonder_bubble"""
import json, re, subprocess, sys, pathlib, textwrap, numpy as np, soundfile as sf
ROOT = pathlib.Path(__file__).resolve().parent.parent; story = ROOT / sys.argv[1]; name = sys.argv[2]
sc = json.loads((story / 'script.json').read_text()); dp = story / 'audio/durations.json'; dur = json.loads(dp.read_text()) if dp.exists() else {}
OUT = ROOT / 'output'; OUT.mkdir(exist_ok=True); B = ROOT / 'build'; B.mkdir(exist_ok=True)
COL = {'narrator': '&H00FFFFFF', 'milo': '&H006AE3FF', 'pip': '&H0066B8FF', 'dragon': '&H00A0D35F', 'luna': '&H00F06C9C'}
def ts(t, ass=True):
    h, m, s = int(t // 3600), int(t % 3600 // 60), t % 60
    return f"{h}:{m:02d}:{s:05.2f}" if ass else f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"
ls = sc['lines']; cues = []
for i, l in enumerate(ls):
    if l.get('nosub'): continue
    grp = [l] + [x for x in ls[i + 1:i + 9] if x.get('nosub')][:max(0, next((k for k, x in enumerate(ls[i + 1:]) if not x.get('nosub')), len(ls)))]
    last = grp[-1]; a, b = l['at'] - 0.05, max(last['at'] + dur[last['id']] + 0.35, l['at'] + 1.1)
    nx = next((x for x in ls[i + 1:] if not x.get('nosub')), None)
    if nx: b = min(b, nx['at'] - 0.08)
    cues.append((a, b, l['who'], l['en'], l.get('top', False)))
head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Baloo 2 ExtraBold,90,&H00FFFFFF,&H00FFFFFF,&H00402A1E,&H80000000,0,0,0,0,100,100,0,0,1,7,3,2,90,170,430,1
Style: Logo,Baloo 2 ExtraBold,118,&H00FFFFFF,&H00FFFFFF,&H00402A1E,&H80000000,0,0,0,0,100,100,2,0,1,9,4,8,60,60,300,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ev = [f"Dialogue: 0,{ts(a)},{ts(b)},Sub,,0,0,0,,{{\\c{COL[w]}{'\\an8\\pos(540,150)' if top else ''}\\fad(80,80)\\t(0,120,\\fscx106\\fscy106)\\t(120,240,\\fscx100\\fscy100)}}{chr(92) + 'N' if False else ''}{r'\N'.join(textwrap.wrap(t, 20))}" for a, b, w, t, top in cues]
rb = ['&H004E5AFF', '&H003CC9FF', '&H005ED46F', '&H00FFB13F', '&H00FF6BA5']
if sc.get('logo', True):
    L0 = sc['duration'] - 1.8
    ev.append(f"Dialogue: 1,{ts(L0)},{ts(sc['duration'])},Logo,,0,0,0,,{{\\fad(250,300)\\t(0,250,\\fscx112\\fscy112)\\t(250,450,\\fscx100\\fscy100)}}" + ''.join(f"{{\\c{rb[i % 5]}}}{c}" for i, c in enumerate('LITTLE WONDER')) + "\\N{\\c&H00FFFFFF}WORLD")
for o in sc.get('overlays', []):
    ev.append(f"Dialogue: 2,{ts(o['at'])},{ts(o['end'])},Logo,,0,0,0,,{{\\an8\\pos(540,{o.get('y', 230)})\\fs{o.get('size', 104)}\\fad(120,200)\\t(0,180,\\fscx110\\fscy110)\\t(180,360,\\fscx100\\fscy100)}}{o['text']}")
(B / f'{story.name}_en.ass').write_text(head + '\n'.join(ev) + '\n')
if cues: (OUT / f'{name}_EN.srt').write_text('\n'.join(f"{i + 1}\n{ts(a, False)} --> {ts(b, False)}\n{t}\n" for i, (a, b, w, t, top) in enumerate(cues)))
# Export
mix = B / f'{story.name}_mix_en.wav'; video = story / 'roh/video_stumm.mp4'; mp4 = OUT / f'{name}_EN.mp4'
j = json.loads(re.findall(r'\{[^{}]*\}', subprocess.run(['ffmpeg', '-hide_banner', '-i', str(mix), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(video), '-i', str(mix), '-filter_complex',
  f"[0:v]ass={B / (story.name + '_en.ass')}:fontsdir={ROOT / 'fonts'},format=yuv420p[v];[1:a]{ln},alimiter=limit=0.79:attack=1:release=60:level=disabled,aresample=48000[a]",
  '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-profile:v', 'high', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
  '-movflags', '+faststart', '-metadata', f"title={sc['title']} – Little Wonder World", str(mp4)], check=True)
# QC
rep = [f"# QC-Bericht – {story.name} „{sc['title']}“ (EN)", '']; ok = True
def chk(n_, c, info=''):
    global ok; ok &= bool(c); rep.append(f"- {'✅' if c else '❌'} {n_}{(' – ' + str(info)) if info != '' else ''}")
pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(mp4)], capture_output=True, text=True).stdout)
v = next(s for s in pr['streams'] if s['codec_type'] == 'video'); a = [s for s in pr['streams'] if s['codec_type'] == 'audio']; d = float(pr['format']['duration'])
chk('Datei', mp4.exists(), f'{mp4.stat().st_size / 1e6:.1f} MB'); chk('1080×1920 (9:16)', (v['width'], v['height']) == (1080, 1920)); chk('H.264 yuv420p 30 fps', v['codec_name'] == 'h264' and v['pix_fmt'] == 'yuv420p' and v['r_frame_rate'] == '30/1')
chk('Länge 10–60 s', 10 <= d <= 60, f'{d:.2f} s'); chk('AAC 48 kHz Stereo', a and a[0]['codec_name'] == 'aac' and a[0]['sample_rate'] == '48000' and a[0]['channels'] == 2)
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(mp4), '-vf', 'blackdetect=d=0.2:pix_th=0.08,freezedetect=n=0.002:d=1.5', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
bl = re.findall(r'black_start:([\d.]+)', log); fr = re.findall(r'freeze_start: ([\d.]+)', log)
chk('Keine schwarzen Szenen', not bl, ', '.join(bl)); chk('Keine eingefrorenen Bilder', not fr, ', '.join(fr))
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', log)[-1]); TP = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', log)[-1]); chk('Lautheit ≈ −14 LUFS', -15.5 <= I <= -12.5, I); chk('True Peak ≤ −1 dBTP', TP <= -1, TP)
miss = [l['id'] for l in ls if (lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9))(sf.read(story / 'audio' / f"{l['id']}.wav")[0]) < -40]
chk(f'Alle {len(ls)} Dialogzeilen hörbar', not miss, ', '.join(miss))
srt = (OUT / f'{name}_EN.srt').read_text() if cues else ''; chk('Untertitel = Dialogtext', all(l['en'] in srt for l in ls if not l.get('nosub')) and srt.count('-->') == len([l for l in ls if not l.get('nosub')]))
chk('Lippensync-Daten für alle Milo-Zeilen', all(l['id'] in json.loads((story / 'audio/lipsync.json').read_text()) for l in ls if l['who'] == 'milo'))
sheet = OUT / f'{name}_qc_kontaktbogen.jpg'; subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(mp4), '-vf', f'fps=16/{d:.2f},scale=270:480,tile=8x2:padding=4', '-frames:v', '1', str(sheet)])
rep += [f'- Kontaktbogen: `{sheet.name}`', '', f"**Gesamt: {'BESTANDEN' if ok else 'NICHT BESTANDEN'}** (automatisch). Sichtprüfung + Freigabe durch dich – keine automatische Veröffentlichung."]
(OUT / f'{name}_qc_report.md').write_text('\n'.join(rep) + '\n'); print('\n'.join(rep))

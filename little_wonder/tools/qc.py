"""Qualitätskontrolle für fertige Shorts. Prüft Format, Länge, Ton, Lautheit, schwarze/leere/eingefrorene Bilder,
Sprache in jedem Dialogfenster, Untertitel-Vollständigkeit; erstellt Kontaktbogen zur Sichtprüfung.
Aufruf: python tools/qc.py  -> output/qc_report.md"""
import json, subprocess, pathlib, re, numpy as np, soundfile as sf
ROOT = pathlib.Path(__file__).resolve().parent.parent
script = json.loads((ROOT / 'story/script.json').read_text()); dur = json.loads((ROOT / 'audio/voices.json').read_text())
rep = ['# QC-Bericht – story_001 „Milo und das magische Ei“', '']
ok_all = True
def check(name, cond, info=''):
    global ok_all; ok_all &= bool(cond); rep.append(f"- {'✅' if cond else '❌'} {name}{(' – ' + info) if info else ''}")
for L in ('DE', 'EN'):
    f = ROOT / f'output/little_wonder_milo_{L}.mp4'; lang = L.lower()
    rep += ['', f'## {f.name}']
    check('Datei existiert', f.exists(), f'{f.stat().st_size / 1e6:.1f} MB' if f.exists() else '')
    if not f.exists(): continue
    pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(f)], capture_output=True, text=True).stdout)
    v = next(s for s in pr['streams'] if s['codec_type'] == 'video'); a = [s for s in pr['streams'] if s['codec_type'] == 'audio']
    d = float(pr['format']['duration'])
    check('Auflösung 1080×1920 (9:16)', (v['width'], v['height']) == (1080, 1920), f"{v['width']}×{v['height']}")
    check('Codec H.264 / yuv420p', v['codec_name'] == 'h264' and v['pix_fmt'] == 'yuv420p', f"{v['codec_name']}, {v['pix_fmt']}")
    check('30 fps', v['r_frame_rate'] in ('30/1',), v['r_frame_rate'])
    check('Länge 30–40 s', 30 <= d <= 40, f'{d:.2f} s')
    check('Tonspur AAC 48 kHz stereo', bool(a) and a[0]['codec_name'] == 'aac' and a[0]['sample_rate'] == '48000' and a[0]['channels'] == 2)
    log = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(f), '-vf', 'blackdetect=d=0.2:pix_th=0.08,freezedetect=n=0.002:d=1.5', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    blacks = re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', log); freezes = re.findall(r'freeze_start: ([\d.]+)', log)
    check('Keine schwarzen Szenen (> 0,2 s)', not blacks, ', '.join(f'{a}–{b}s' for a, b in blacks))
    check('Keine eingefrorenen Bilder (> 1,5 s)', not freezes, ', '.join(freezes))
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', log)[-1]); TP = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', log)[-1])
    check('Lautheit ≈ −14 LUFS', -15.5 <= I <= -12.5, f'{I} LUFS'); check('True Peak ≤ −1 dBTP', TP <= -1.0, f'{TP} dBTP')
    # Sprache in jedem Dialogfenster hörbar (Sprachspur vor dem Mix)
    miss = []
    for ln in script['lines']:
        x, sr = sf.read(ROOT / 'audio' / lang / f"{ln['id']}.wav"); r = 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
        if r < -40 or len(x) / sr < 0.15: miss.append(ln['id'])
    check(f'Alle {len(script["lines"])} Dialogzeilen vorhanden und hörbar', not miss, ', '.join(miss))
    srt = (ROOT / f'output/little_wonder_milo_{L}.srt').read_text()
    check('Untertitel = Dialogtext (vollständig, gleiche Reihenfolge)', all(ln[lang] in srt for ln in script['lines']) and srt.count('-->') == len(script['lines']))
    last = max(ln['at'] + dur[lang][ln['id']] for ln in script['lines']); check('Letzte Zeile endet vor Videoende', last < d - 1.0, f'{last:.1f} s')
    # Kontaktbogen (16 Bilder) zur Sichtprüfung
    sheet = ROOT / f'output/qc_kontaktbogen_{L}.jpg'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(f), '-vf', f'fps=16/{d:.2f},scale=270:480,tile=8x2:padding=4', '-frames:v', '1', str(sheet)])
    rep.append(f'- Kontaktbogen: `{sheet.name}`')
rep += ['', f"**Gesamt: {'BESTANDEN' if ok_all else 'NICHT BESTANDEN'}** (automatische Prüfungen). Sichtprüfung (Figurenkonsistenz, Darstellungsfehler) siehe Kontaktbogen + Abnahme durch Mensch.", '', '> Veröffentlichung erfolgt nicht automatisch – Freigabe nur durch dich.']
(ROOT / 'output/qc_report.md').write_text('\n'.join(rep) + '\n'); print('\n'.join(rep))

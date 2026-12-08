"""Fertiges Short je Sprache: Video (eine Animation) + Mix + eingebrannte Untertitel, Lautheit −14 LUFS.
Aufruf: python tools/export.py de|en"""
import json, subprocess, sys, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
lang = sys.argv[1]; L = lang.upper()
video = ROOT / 'story_001/roh/video_stumm.mp4'; mix = ROOT / f'build/mix_{lang}.wav'; out = ROOT / f'output/little_wonder_milo_{L}.mp4'
meas = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(mix), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(re.findall(r'\{[^{}]*\}', meas)[-1])
ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(video), '-i', str(mix),
  '-filter_complex', f"[0:v]ass={ROOT / 'build' / (lang + '.ass')}:fontsdir={ROOT / 'fonts'},format=yuv420p[v];[1:a]{ln},alimiter=limit=0.79:attack=1:release=60:level=disabled,aresample=48000[a]",
  '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-profile:v', 'high', '-r', '30',
  '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-metadata', f'title=Little Wonder World – {L}', str(out)], check=True)
print('ok', out)

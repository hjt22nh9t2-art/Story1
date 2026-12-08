"""Sprachzeilen mit Kokoro-82M (Apache-2.0, lokal, kostenlos). Aufruf: python tools/tts_kokoro.py story_002
Schreibt <story>/audio/<id>.wav (48 kHz mono) + <story>/audio/durations.json"""
import json, sys, subprocess, pathlib, soundfile as sf
from kokoro_onnx import Kokoro
ROOT = pathlib.Path(__file__).resolve().parent.parent; story = ROOT / sys.argv[1]
sc = json.loads((story / 'script.json').read_text()); out = story / 'audio'; out.mkdir(exist_ok=True)
k = Kokoro(str(ROOT / 'voices/kokoro/kokoro-v1.0.onnx'), str(ROOT / 'voices/kokoro/voices-v1.0.bin'))
dur = {}
for ln in sc['lines']:
    c = sc['cast'][ln['who']]; s, sr = k.create(ln.get('say', ln['en']), voice=c['voice'], speed=c['speed'], lang=c['lang'])
    raw = out / f"{ln['id']}_raw.wav"; sf.write(raw, s, sr)
    af = 'aresample=48000,' + (f"rubberband=pitch={c['pitch']}:formant=shifted:pitchq=quality," if c['pitch'] != 1 else '')
    af += 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,highpass=f=80,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), '-af', af, '-ac', '1', str(out / f"{ln['id']}.wav")], check=True); raw.unlink()
    x, r = sf.read(out / f"{ln['id']}.wav"); dur[ln['id']] = round(len(x) / r, 3)
(out / 'durations.json').write_text(json.dumps(dur, indent=1))
for i, ln in enumerate(sc['lines']):
    nxt = sc['lines'][i + 1]['at'] if i + 1 < len(sc['lines']) else sc['duration']
    print(f"{ln['id']:3} {ln['at']:5.1f}s  {dur[ln['id']]:4.2f}s  endet {ln['at'] + dur[ln['id']]:5.2f}s  (nächste {nxt:5.1f}s){'  !!! ÜBERLAPPUNG' if ln['at'] + dur[ln['id']] > nxt - 0.2 else ''}")

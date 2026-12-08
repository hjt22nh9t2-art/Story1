"""Erzeugt alle Sprachzeilen (DE/EN) lokal mit Piper und schreibt audio/<lang>/<id>.wav (48 kHz mono)
sowie audio/voices.json mit den Längen. Stimmenzuordnung + Lizenzen: siehe LIZENZEN.md."""
import json, subprocess, sys, pathlib, soundfile as sf
ROOT = pathlib.Path(__file__).resolve().parent.parent
VOICES = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'voices')
PY = sys.executable
# who -> lang -> (modell, sprecher-id, length_scale, pitch-faktor)
CAST = {
  'narrator': {'de': ('de-thorsten-low', 0, 1.08, 1.00), 'en': ('en-us-libritts-high', 20, 1.08, 1.00)},
  'milo':     {'de': ('de-kerstin-low', 0, 0.95, 1.30),  'en': ('en-us-libritts-high', 250, 0.95, 1.22)},
  'dragon':   {'de': ('de-kerstin-low', 0, 0.85, 1.85),  'en': ('en-us-libritts-high', 250, 0.85, 1.75)},
}
script = json.loads((ROOT / 'story/script.json').read_text())
out = {}
for lang in ('de', 'en'):
    d = ROOT / 'audio' / lang; d.mkdir(parents=True, exist_ok=True)
    for ln in script['lines']:
        model, spk, ls, pitch = CAST[ln['who']][lang]
        raw = d / f"{ln['id']}_raw.wav"; wav = d / f"{ln['id']}.wav"
        text = ln[lang].replace('…', ',')
        subprocess.run([PY, '-m', 'piper', '-m', str(VOICES / model / f'{model}.onnx'), '-s', str(spk),
                        '--length-scale', str(ls), '--sentence-silence', '0.1', '-f', str(raw)], input=text.encode(), check=True,
                       stderr=subprocess.DEVNULL)
        af = f'aresample=48000,rubberband=pitch={pitch}:formant=shifted,' if pitch != 1 else 'aresample=48000,'
        af += 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), '-af', af, '-ac', '1', str(wav)], check=True)
        raw.unlink()
        x, sr = sf.read(wav); out.setdefault(lang, {})[ln['id']] = round(len(x) / sr, 3)
(ROOT / 'audio/voices.json').write_text(json.dumps(out, indent=1))
for ln in script['lines']:
    de, en = out['de'][ln['id']], out['en'][ln['id']]
    print(f"{ln['id']:3} {ln['at']:5.1f}s  DE {de:4.2f}s  EN {en:4.2f}s  -> frei bis {ln['at'] + max(de, en):5.2f}s")

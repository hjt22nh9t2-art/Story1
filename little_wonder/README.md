# Little Wonder World – Produktionspipeline (Prototyp)

Echte 3D-Animation: Three.js, headless Chromium mit Software-Rendering, kein GPU nötig. Lokale Sprachsynthese mit Piper,
eigene Musik und Geräusche, FFmpeg-Export. Kosten: 0 €.

## Ablauf (eine Animation → zwei Sprachversionen)
```bash
python3 -m venv .venv && .venv/bin/pip install piper-tts numpy scipy soundfile fonttools
npm i                                   # three.js
tools/get_voices.sh                     # CC0/CC-BY-Stimmen laden
.venv/bin/python tools/voices.py voices # 1. Sprache DE+EN aus story/script.json
node render.mjs story_001 --workers 3   # 2. Animation rendern (~15 min, 1080×1920, 30 fps)
.venv/bin/python tools/subs.py          # 3. Untertitel (ASS eingebrannt + SRT)
.venv/bin/python tools/mix.py de; .venv/bin/python tools/mix.py en      # 4. Ton
.venv/bin/python tools/export.py de; .venv/bin/python tools/export.py en # 5. MP4s
.venv/bin/python tools/qc.py            # 6. Qualitätskontrolle -> output/qc_report.md
```
Testbilder: `node render.mjs story_001 --stills 3.5,20.4,32`

## Struktur
- `src/` – wiederverwendbar: `engine.js` (Licht/Look), `world.js` (Wunderwiese), `milo.js` (Figur + Rig), `face.js` (Augen/Mund/Brauen), `dragon.js`, `props.js` (Ei, Effekte), `lib.js`
- `story_001/episode.js` – Choreografie dieser Folge (Bewegungen, Mimik, Kamera)
- `story/script.json` – Dialoge DE/EN mit Zeitpunkten (gemeinsame Animation; Sprechfenster = längere Sprachversion)
- `tools/` – Stimmen, Ton, Untertitel, Export, QC
- `output/` – fertige Videos, Untertitel, Texte für YouTube, QC-Bericht

# Insel-Shorts – animierte Survival-Storys (2D-Cartoon, 9:16)

## Fertig
| Video | Titel | Datei | Länge |
|---|---|---|---|
| 1 | 30 Tage allein auf einer Insel … dachtest du. | `video_01/insel_video_01.mp4` | 109,4 s, 1080 × 1920, 30 fps, H.264/AAC, −13,9 LUFS |

Dazu gehören: `video_01/cover.png` (Titelbild), `video_01/beschreibung.txt` (Caption und Hashtags), `video_01/skript.md` (Drehbuch und Szenenliste), `video_01/prompts.md` (Prompts für externe Videotools, optional), `charakterblatt.png` (Charakterdesign).

## So entsteht das Video
Hier gibt es keine Bild- oder Videogenerierungs-API. Deshalb wird jede Einstellung **als 2D-Vektorzeichnung im Code animiert**: Canvas 2D in headless Chromium, Bild für Bild gerendert. Dadurch sieht die Figur in jeder Szene exakt gleich aus. Sie entsteht immer aus derselben Funktion mit denselben Farben und derselben Frisur.

- `lib/core.js`: Kamera mit Zoom, Fahrt und leichter Handkamera, Papier- und Kornstruktur, Farbstimmungen (Tag, Nacht, Sonnenuntergang, Sturm), Untertitel, Tageskarten
- `lib/hero.js`: Held (gelber Hoodie) und alter Mann. Ansichten: vorne, hinten, Seite, sitzend. 16 Gesichtsausdrücke, Blinzeln, Lippenbewegung, Laufzyklus, Bartschatten und Schmutz wachsen mit den Tagen
- `lib/env.js`: Himmel, Meer, Strand mit Schaumkante, Palmen im Wind, Dschungel, Feuer, Rauch, Regen, Blitze, Hütte, Schiff, Boot, Netz, Fußspuren, Strichliste
- `video_01/episode.js`: 47 Einstellungen, synchron zur Stimme
- Stimme: Speko `audio.synthesize`. Erzähler: Cartesia „Sebastian“ (sonic-3.5). Alter Mann: Inworld „Reinhard“. Wortzeiten kommen aus Speko `audio.transcribe`, siehe `video_01/build_timing.py` und `timing.json`. (ElevenLabs war im Speko-Konto gesperrt, eine Aufladung wäre nötig.)
- Ton: `video_01/mix.py`. Musik und alle Geräusche werden prozedural erzeugt (`lib/sound/`), es werden keine Fremd-Samples verwendet

## Befehle
```bash
cd insel && npm i                                     # Schriften (Montserrat, Anton)
python3 video_01/build_timing.py                      # Schnitte + Wortzeiten -> timing.json
node render.mjs video_01 --stills 3.5,40,77           # Testbilder -> video_01/roh/stills/
node render.mjs video_01 --workers 4                  # Video ohne Ton (ca. 2–3 min)
python3 video_01/mix.py                               # Ton -> video_01/roh/mix.wav
bash video_01/export.sh                               # Mastering + MP4
node render.mjs video_01 --special cover --out video_01/cover.png
node render.mjs video_01 --special sheet --out charakterblatt.png
```
Der Renderer arbeitet in Blöcken zu 60 Bildern. Nach einer Änderung reicht es, die betroffenen `roh/seg/seg_XXXXX.mp4` zu löschen und neu zu rendern.

## Qualitätskontrolle (Video 1)
- Figuren: Held und alter Mann werden in jeder Szene aus derselben Zeichenfunktion erzeugt (siehe Charakterblatt).
- Bildausschnitt: Alle 47 Einstellungen wurden als Standbild geprüft. Abgeschnittene Figuren und Untertitel über Gesichtern sind korrigiert.
- Untertitel: Der Text folgt dem Drehbuch, nicht der Spracherkennung (diese hatte „Mehr Wasser“ statt „Meerwasser“ gehört). Zahlen stehen als Ziffern („TAG 18“, „1000“). Die Zeiten beruhen auf Wortmarken mit 100 ms Raster und können um etwa 0,1 s abweichen.
- Sichere Zonen: Untertitel bei y ≈ 1400 px, Tageszähler bei y ≈ 205–275 px, also außerhalb der TikTok-Bedienelemente rechts und unten.
- Ton: −13,9 LUFS integriert, Spitze −1,3 dBFS. Die Musik liegt ca. 16 dB unter der Stimme.
- Grenzen: Die Bewegungen sind Cartoon-Animation aus Posen, Kamera und Effekten, keine Bild-für-Bild-Handzeichnung. Wer noch flüssigere Körperbewegung will, kann einzelne Szenen mit `prompts.md` in Kling, Runway oder Hailuo neu erzeugen.

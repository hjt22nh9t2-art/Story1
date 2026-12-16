# Status – MACHT & FALL

## Folge 1: Napoleon – fertig produziert
- Datei: `folge_01/folge_01.mp4` (1080×1920, 30 fps, H.264 CRF 18, AAC 192 kbit/s, 123,5 s)
- Cover: `folge_01/cover.png`, Caption: `folge_01/beschreibung.txt`, Skript mit Quellen: `folge_01/skript.md`

### Bekannte Einschränkungen
- Stimme: Cartesia „Sebastian – Orator“. ElevenLabs war nicht nutzbar, weil das Speko-Guthaben aufgeladen werden muss (Fehler 402). Nach dem Aufladen kann die Stimme neu erzeugt werden: `stimme.py` → `mix.py` → `export.sh`. Das Video muss dann neu gerendert werden, weil die Schnitte auf das Timing abgestimmt sind.
- Musik und Effekte sind prozedural erzeugt (keine Lizenzmusik). Damit gibt es keine Rechteprobleme, sie klingen aber einfacher als eine Studioproduktion.
- Figuren und Räume sind stilisiert (Chibi-3D) und keine historischen Rekonstruktionen.

## Neu bauen
```bash
cd doku && npm i                      # einmalig
python3 folge_01/stimme.py            # nur bei neuer Sprachaufnahme
node render.mjs folge_01 --workers 3  # ca. 35 min auf 4 Kernen; fortsetzbar
python3 folge_01/mix.py               # Ton (benötigt numpy, scipy)
bash folge_01/export.sh               # Endmontage
node render.mjs folge_01 --cover folge_01/cover.png
node render.mjs folge_01 --stills 4,50.9,98.8   # Standbilder für die Qualitätskontrolle
```
Vorschau im Browser: `player.html?ep=folge_01` (statisch ausliefern, z. B. `npx http-server`).

## Nächste Folge
Neuen Ordner `folge_02/` anlegen, `episode.js` und `stimme.py` aus Folge 1 als Vorlage nehmen. Die Sets in `assets/sets.js` und die Karte in `assets/map.js` lassen sich wiederverwenden.

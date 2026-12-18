# Status – MACHT & FALL

## Folge 3 (2D): Kleopatra – fertig produziert und geprüft
- **Datei:** `folge_03/folge_03.mp4` (1080×1920, 30 fps, H.264 und AAC, 103,2 s).
- **Begleitdateien:** Cover, Character-Sheet, Skript mit Quellen (`skript.md`), Titel und Captions (`veroeffentlichung.md`).
- **Neue Bausteine:**
  - Das Rig kann jetzt Bärte (`beard`) und das Pharaonen-Kopftuch (`hat: 'nemes'`).
  - Die Besetzung steht in `assets2d/cast3.js`.
  - Ägyptische Kulissen (Palast mit Lotussäulen, Thron, Pyramiden, Hafen) liegen in `folge_03/episode.js`.
- **Ton:** keine Möwen, keine Menschenmenge und kein Gemurmel (siehe Stilbibel).
- **Bauen:** `node render.mjs folge_03 --workers 3`, dann `python3 folge_03/mix.py` und `bash folge_03/export.sh`.

## Ton-Überarbeitung Folge 1 (2D) und Folge 2
Beide Folgen wurden ohne Möwen und ohne synthetische Menge oder Gemurmel neu gemischt und exportiert. Das Bild ist unverändert.

## Folge 2 (2D): Caesar – fertig produziert und geprüft
- **Datei:** `folge_02/folge_02.mp4` (1080×1920, 30 fps, H.264 und AAC, 120,5 s).
- **Begleitdateien:** Cover, Character-Sheet, Skript mit Quellen (`skript.md`), Titel und Captions (`veroeffentlichung.md`).
- **Neue Bausteine:** Das Figuren-Rig kann jetzt antike Kostüme: Toga mit Purpursaum, Tunika, Legionär mit Schienenpanzer und Helm, Gallier, ägyptisches Gewand, Umhang. Dazu kommen die Frisuren `caesar`, `roman`, `cleo` und `gaul`. Neue Kulissen in `assets2d/bg2.js`: Tempel, Säule, Feldzeichen, Galeere, Palme, Leuchtturm, Amtsstuhl, Fluss, Palisade, Würfel, Schriftrolle. Die Besetzung steht in `assets2d/cast2.js`.
- **Bauen:** `node render.mjs folge_02 --workers 3` (ca. 2,5 min), dann `python3 folge_02/mix.py` und `bash folge_02/export.sh`.
- **Qualitätskontrolle:**
  - Kontaktabzüge (1 Bild/s) zweimal durchgesehen; Bildausschnitte, Pins und Texte korrigiert.
  - Helligkeitsscan aller 3.615 Bilder: keine Fehlbilder.
  - Stimme liegt bei 0,353 s (Soll 0,35 s).
  - Lautheit −13,8 LUFS, Peak −1,8 dBFS (wie Folge 1).

## Folge 1 (2D-Fassung): Napoleon – fertig produziert und geprüft
- Datei: `folge_01_2d/folge_01_2d.mp4` (1080×1920, 30 fps, H.264, AAC, 123,5 s). Komplett 2D-Cartoon (Cut-out-Rig, Cel-Shading), ohne 3D.
- Begleitdateien: Cover `folge_01_2d/cover.png`, Character-Sheet `folge_01_2d/character_sheet.png`, Stil `folge_01_2d/stilbibel_2d.md`. Skript und Quellen wie in der 3D-Fassung (`folge_01/skript.md`).
- Bauen: `node render.mjs folge_01_2d --workers 3` (ca. 3 min), danach `python3 folge_01_2d/mix.py` und `bash folge_01_2d/export.sh`.
- Qualitätskontrolle:
  - Kontaktabzüge mit 1 Bild/s durchgesehen. Gefunden und behoben wurden: Bildausschnitt Brienne, Pin Korsika, Zoom auf der Russland-Karte, Pins im Atlantik, Bildausschnitt Gesetzbuch.
  - Helligkeitsscan aller 3.705 Bilder: keine einzelnen Ausreißer-Bilder, keine Schwarzbilder.
  - Stimme liegt bei 0,353 s (Soll 0,35 s).
  - Lautheit −13,8 LUFS, Peak −1,4 dBFS.

## Folge 1: Napoleon – fertig produziert und geprüft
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

## Qualitätskontrolle Folge 1 (Endfassung)
- Kontaktabzug alle 2 s geprüft und Helligkeit Bild für Bild gemessen: ein fehlerhaftes Bild bei 116,0 s (3D-Objekt mit Skalierung 0) gefunden, behoben und neu gerendert.
- Synchronität: Die Stimme liegt im Endmix bei 0,353 s, Soll 0,35 s (per Kreuzkorrelation gemessen). Die Untertitel kommen aus den Wort-Zeitstempeln derselben Aufnahme.
- Lautheit: −13,8 LUFS integriert, True Peak ca. −1,2 dBTP. Die Musik liegt im Schnitt etwa 17 dB unter der Stimme.
- Technik: 1080×1920, 30 fps, 3.705 Bilder, 123,5 s, H.264 und AAC.

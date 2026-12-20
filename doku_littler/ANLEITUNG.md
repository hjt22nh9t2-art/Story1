# Anleitung – Luke-Littler-Kurz-Doku (Teil 4 der Serie)

## Was automatisch entstanden ist
- Recherche, Drehbuch, Sprechertext, Storyboard und Faktencheck: `skript.md`
- Bildrecherche mit Lizenzprüfung (19 Originalfotos): `QUELLEN_LIZENZEN.md`, `assets/fotos/fotos.json`
- Sprecherstimme, Szenen, Einblendungen, Sounddesign, Mix, Schnitt und Export: `littler_doku.mp4`
- Untertitel: `untertitel.srt`
- Caption mit Quellen und Bildnachweisen: `beschreibung.txt`

## Neu rendern
```bash
cd doku_littler
python3 stimme.py                    # nur nach neuem Sprecher-Take
rm -rf roh/seg                       # nach Änderungen an render.py oder Fotos
python3 render.py --stills 7,22,41   # Testbilder -> roh/stills/
python3 render.py --workers 4        # Bild -> roh/video_stumm.mp4 (≈ 10 min)
python3 mix.py                       # Ton -> roh/mix.wav
bash export.sh                       # -> littler_doku.mp4, bricht ab, wenn > 65 s
python3 lizenzen.py && python3 beschreibung.py && python3 untertitel.py
```

## Fotos
Der Renderer liest `assets/fotos/fotos.json` mit 19 Slots (`ally`, `jung`, `portrait`, `board`, `humphries`, `pl2024`, `wurf1`–`wurf4`, `wm25`, `trophy`, `boos`, `ernst`, `talent`, `jubel`, `ally2`, `druck`, `taylor`). Fehlt das Foto eines Slots, zeigt die Szene stattdessen eine Grafik.

Felder pro Eintrag:
- `datei`, `modus` (`full` = Ken Burns, `card` = schwebender Abzug für Querformate)
- `fokus` ([x, y] des Gesichts, 0–1)
- `zeile`: Datumsstempel, der das echte Aufnahmedatum nennt
- `nachweis`: wird im Bild eingeblendet
- `quelle`, `beschreibung`

Hinweise zu den Bildern:
- Die meisten Fotos stammen von Sandro Halank (Premier League Darts Berlin 2025/2026). Der Stempel zeigt immer das echte Aufnahmedatum und nicht das Ereignis, über das gerade gesprochen wird.
- Die Dartscheibe ist ein **Symbolfoto** und wird so markiert.
- Die Trophäe ist der Tagessieg in Berlin, nicht der WM-Pokal; der Stempel sagt das.

Keine KI-generierten Bilder realer Personen. TV-Bilder von Sky, ITV oder DAZN und PDC-Pressefotos brauchen eine Lizenz und sind deshalb nicht enthalten.

## Stimme
Cartesia sonic-3.5, deutsche Männerstimme (wie Teil 3). Der Take läuft ohne Beschleunigung; nur zu lange Pausen werden gekürzt.

## Checkliste vor der Veröffentlichung
- [ ] Bildnachweise aus `beschreibung.txt` in Caption oder ersten Kommentar übernehmen (CC-Pflicht; bei CC BY-SA bleibt das Video unter derselben Lizenz)
- [ ] Plattform-Kennzeichnung „KI-generierte Inhalte“ setzen (Stimme synthetisch)
- [ ] `untertitel.srt` hochladen
- [ ] Vor dem Posten den WM-Stand prüfen: Das Video nennt „Stand 20.12.2026“. Scheidet Littler vorher aus, muss die Szene ab 0:44 angepasst werden.

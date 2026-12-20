# Anleitung – Phil-Taylor-Kurz-Doku (Teil 3 der Serie)

## Was automatisch entstanden ist
- Recherche, Drehbuch, Sprechertext, Storyboard und Faktencheck: `skript.md`
- Bildrecherche mit Lizenzprüfung: `QUELLEN_LIZENZEN.md`, `assets/fotos/fotos.json`
- Sprecherstimme, Szenen, Einblendungen, Sounddesign, Mix, Schnitt und Export: `taylor_doku.mp4`
- Untertitel: `untertitel.srt`
- Caption mit Quellen und Bildnachweisen: `beschreibung.txt`
- Stimmproben zum Vergleich: `stimmproben/`

## Neu rendern
```bash
cd doku_taylor
python3 stimme.py                    # nur nach neuem Sprecher-Take
rm -rf roh/seg                       # nach Änderungen an render.py oder Fotos
python3 render.py --stills 7,13,32   # Testbilder -> roh/stills/
python3 render.py --workers 4        # Bild -> roh/video_stumm.mp4 (≈ 10 min)
python3 mix.py                       # Ton -> roh/mix.wav
bash export.sh                       # -> taylor_doku.mp4, bricht ab, wenn > 65 s
python3 lizenzen.py && python3 beschreibung.py && python3 untertitel.py
```

## Fotos
Der Renderer liest `assets/fotos/fotos.json`. Für jede Szene gibt es einen Slot. Fehlt das Foto eines Slots, zeigt die Szene automatisch eine Grafik.

| Slot | Szene | Freie Quelle (geprüft) |
|---|---|---|
| `portrait` | Titel | Commons „Phil Taylor (4237057320).jpg“, sachab, 28.06.2009, CC BY 2.0 |
| `bristow` | Mentor | Commons „Eric Bristow 1985.jpg“, Nicola, Winmau World Masters 06.12.1985, CC BY-SA 4.0 |
| `oche` | 8 WM-Titel in Folge | Commons „Phil Taylor and Adrian Lewis at the oche (4236279571).jpg“, sachab, 2009, CC BY 2.0 |
| `heute` | Comeback 2026 | Commons „Phil Taylor 2026 2.png“, YouTube-Standbild von Oche180, 15.09.2026, CC BY 4.0 |
| `littler` | Luke Littler | Commons „2026-03-26 Premier League Darts – Night 8 – Berlin 2026 by Sandro Halank–082.jpg“, CC BY-SA 4.0 |
| `london` | Schlussfrage | Commons „Philthepower.jpg“, Jason Cartwright, London 15.04.2009, CC BY 2.0 |

Pflichtfelder pro Eintrag: `datei`, `modus` (`full` oder `card`), `fokus` ([x, y] des Gesichts, 0–1), `nachweis` (wird im Bild eingeblendet), `quelle`, `beschreibung`.

Keine KI-generierten Bilder realer Personen verwenden. Ein öffentlich abrufbares Bild ist nicht automatisch frei nutzbar; TV-Bilder von Sky, ITV oder DAZN und PDC-Pressefotos brauchen eine Lizenz.

## Stimme
Verwendet wird Cartesia sonic-3.5 mit einer muttersprachlich deutschen Männerstimme. Inworld „Reinhard“ aus den ersten beiden Teilen wird nicht mehr verwendet. Der Take wird nur dezent um 7 % beschleunigt; die Pausen werden gekürzt.

So tauschst du die Stimme aus:
1. Den Sprechertext aus `skript.md` mit der neuen Stimme synthetisieren und als `roh/stimme_cartesia.wav` ablegen.
2. Den Take transkribieren lassen und als `roh/transkript.json` speichern.
3. Neu rendern (siehe oben).

ElevenLabs-Stimmen klingen oft noch natürlicher, laufen über Speko aber erst nach einer einmaligen Aufladung ab 5 $.

## Checkliste vor der Veröffentlichung
- [ ] Bildnachweise aus `beschreibung.txt` in Caption oder ersten Kommentar übernehmen (CC-Pflicht; bei CC BY-SA bleibt das Video unter derselben Lizenz)
- [ ] Plattform-Kennzeichnung „KI-generierte Inhalte“ setzen (Stimme synthetisch)
- [ ] `untertitel.srt` hochladen

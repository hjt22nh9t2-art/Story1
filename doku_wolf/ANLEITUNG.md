# Anleitung – Christian-Wolf-Kurz-Doku (Teil 6 der Serie)

## Was automatisch entstanden ist
- Recherche, Drehbuch, Sprechertext, Storyboard und Faktencheck: `skript.md`
- Bildrecherche mit Lizenzprüfung (11 echte Bilder): `QUELLEN_LIZENZEN.md`, `assets/fotos/fotos.json`
- Sprecherstimme, Szenen, Einblendungen, Sounddesign, Mix, Schnitt und Export: `wolf_doku.mp4` (64,5 s, also über 1 Minute und unter 65 s)
- Untertitel: `untertitel.srt`
- Caption mit Quellen und Bildnachweisen: `beschreibung.txt`

## Neu rendern
```bash
cd doku_wolf
python3 stimme.py                    # nur nach neuem Sprecher-Take
rm -rf roh/seg                       # nach Änderungen an render.py oder Fotos
python3 render.py --workers 4        # Bild -> roh/video_stumm.mp4
python3 mix.py                       # Ton -> roh/mix.wav
bash export.sh                       # -> wolf_doku.mp4, bricht ab, wenn > 65 s
python3 lizenzen.py && python3 beschreibung.py && python3 untertitel.py
```

## Bilder
Von Christian Wolf gibt es kein frei lizenziertes Foto. Darum zeigt das Video sein Gesicht nicht und ersetzt es auch nicht durch eine KI-Figur. Verwendet werden:
- **Fotos von The Quality Group:** Zentrale, Produktion, Luftbild. Die Firma hat sie selbst unter CC BY 4.0 auf Commons freigegeben.
- **Echte Orte:** Ziviljustizgebäude Hamburg, Paphos (Zypern).
- **Jan Böhmermann (2021):** CC BY-SA 4.0.
- **Symbolfotos:** Hörsaal, Regal, Shake, Messe. Sie sind im Bild als SYMBOLFOTO gekennzeichnet und zeigen keine More-Produkte.

Wenn du ein Foto von Wolf mit Freigabe bekommst (z. B. über die Presseabteilung von TQG), trage es als neuen Slot in `fotos.json` ein und setze es in `s_title` ein.

## Ton
Am Anfang liegt kein Effekt-Sound. Musik und Effekte sind selbst synthetisiert.

## Checkliste vor der Veröffentlichung
- [ ] Bildnachweise aus `beschreibung.txt` in die Caption oder den ersten Kommentar übernehmen (Pflicht bei CC; bei CC BY-SA bleibt das Video unter derselben Lizenz)
- [ ] Plattform-Kennzeichnung „KI-generierte Inhalte“ setzen (die Stimme ist synthetisch)
- [ ] `untertitel.srt` hochladen
- [ ] Kein More-Logo und keine Produktbilder nachträglich einfügen (Marken- und Urheberrecht)

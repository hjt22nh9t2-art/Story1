# Anleitung – Rocky-Balboa-Kurz-Doku (Teil 5 der Serie)

## Was automatisch entstanden ist
- Recherche, Drehbuch, Sprechertext, Storyboard und Faktencheck: `skript.md`
- Bildrecherche mit Lizenzprüfung (14 echte Bilder): `QUELLEN_LIZENZEN.md`, `assets/fotos/fotos.json`
- Sprecherstimme, Szenen, Einblendungen, Sounddesign, Mix, Schnitt und Export: `rocky_doku.mp4`
- Untertitel: `untertitel.srt`
- Caption mit Quellen und Bildnachweisen: `beschreibung.txt`

## Neu rendern
```bash
cd doku_rocky
python3 stimme.py                    # nur nach neuem Sprecher-Take
rm -rf roh/seg                       # nach Änderungen an render.py oder Fotos
python3 render.py --stills 5.8,26.9,47.5   # Testbilder -> roh/stills/
python3 render.py --workers 4        # Bild -> roh/video_stumm.mp4 (≈ 10 min)
python3 mix.py                       # Ton -> roh/mix.wav
bash export.sh                       # -> rocky_doku.mp4, bricht ab, wenn > 65 s
python3 lizenzen.py && python3 beschreibung.py && python3 untertitel.py
```

## Bilder
Rocky ist eine Filmfigur. Filmstills, Trailer und Plakate gehören MGM/United Artists und sind nicht frei nutzbar. Verwendet werden deshalb nur:
- **Echte Rocky-Bilder aus Rocky III (1982):** Zeitschriftenabdrucke, laut Commons gemeinfrei, weil sie ohne Copyright-Vermerk erschienen sind.
- **Stallone im Rocky-Kostüm, 2005:** Foto des US Marine Corps, gemeinfrei.
- **Archivmaterial:** AP-Pressefoto 1975, Kinoanzeige 1976, Museumstreppe 1973.
- **Aktuelle CC-Fotos:** Treppe, Statue, Fußabdrücke, Stallone 1984 und 2015.

Der Renderer liest `assets/fotos/fotos.json` (Slots `steps`, `spuren`, `rocky`, `stallone84`, `wepner`, `dreh`, `anzeige`, `rocky3`, `rocky2005`, `creed`, `statue`, `requisite`, `laeufer`). Fehlt das Foto eines Slots, zeigt die Szene stattdessen eine Grafik.

**Restrisiko Statue:** Die Rocky-Statue ist selbst ein Kunstwerk, und die USA kennen keine Panoramafreiheit für Skulpturen. Wikimedia Commons führt das Foto frei. Wer ganz sicher gehen will, entfernt den Slot `statue`.

## Ton
Am Anfang liegt bewusst kein Effekt-Sound (Rückmeldung zur Littler-Doku). Musik und Effekte sind selbst synthetisiert, keine Rocky-Filmmusik.

## Checkliste vor der Veröffentlichung
- [ ] Bildnachweise aus `beschreibung.txt` in Caption oder ersten Kommentar übernehmen (CC-Pflicht; bei CC BY-SA bleibt das Video unter derselben Lizenz)
- [ ] Plattform-Kennzeichnung „KI-generierte Inhalte“ setzen (Stimme synthetisch)
- [ ] `untertitel.srt` hochladen
- [ ] Keine Rocky-Filmmusik nachträglich in der App unterlegen: Sie ist geschützt, und der Upload kann gesperrt werden.

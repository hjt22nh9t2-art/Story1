# Anleitung – Maximilian-Krah-Kurz-Doku

## Was automatisch entstanden ist
- Recherche, Drehbuch, Sprechertext, Storyboard und Faktencheck: `skript.md`
- Bildrecherche mit Lizenzprüfung (8 echte Fotos, 4 davon zeigen Krah): `QUELLEN_LIZENZEN.md`, `assets/fotos/fotos.json`
- Video: `krah_doku.mp4` (60–65 s; `export.sh` bricht ab, wenn die Länge außerhalb liegt)
- Untertitel: `untertitel.srt`
- Caption mit Quellen und Bildnachweisen: `beschreibung.txt`

## Neu rendern
```bash
cd doku_krah
python3 stimme.py                    # nur nach neuem Sprecher-Take
rm -rf roh/seg                       # nach Änderungen an render.py oder Fotos
python3 render.py --workers 4
python3 mix.py
bash export.sh
python3 lizenzen.py && python3 beschreibung.py && python3 untertitel.py
```

## Bilder
Alle Fotos stammen von Wikimedia Commons: offizielles EP-Porträt (© European Union 2024 – Source: EP), Vincent Eisfeld (CC BY-SA 4.0), Marcus Popillius (CC BY-SA 4.0), Diliff (CC BY-SA 3.0), Sebastian Wallroth (CC BY 4.0), Maksym Kozlenko (CC BY-SA 4.0) und Tilman2007 (CC BY-SA 4.0). Der Bildnachweis steht in jeder Szene unten im Bild. Vom Moskau-Treffen gibt es kein freies Foto, die Szene ist deshalb eine reine Textgrafik.

## Ton
Am Anfang liegt kein Effekt-Sound. Der erste Whoosh kommt erst bei der Namenseinblendung (0:04).

## Checkliste vor der Veröffentlichung
- [ ] Bildnachweise aus `beschreibung.txt` in die Caption oder den ersten Kommentar übernehmen (CC-Pflicht; wegen CC BY-SA steht das Video unter derselben Lizenz)
- [ ] Plattform-Kennzeichnung „KI-generierte Inhalte“ setzen (die Stimme ist synthetisch)
- [ ] `untertitel.srt` hochladen
- [ ] Kurz vor dem Posten prüfen, ob es bei den Ermittlungen gegen Krah etwas Neues gibt (Anklage oder Einstellung). Dann den Text anpassen.

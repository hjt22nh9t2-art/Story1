# Anleitung – Alice-Weidel-Kurz-Doku

## Was automatisch entstanden ist
- Recherche, Drehbuch, Sprechertext, Storyboard und Faktencheck: `skript.md`
- Bildrecherche mit Lizenzprüfung (12 echte Fotos, 8 davon zeigen Weidel): `QUELLEN_LIZENZEN.md`, `assets/fotos/fotos.json`
- Video: `weidel_doku.mp4` (60–65 s; `export.sh` bricht ab, wenn die Länge außerhalb liegt)
- Untertitel: `untertitel.srt`
- Caption mit Quellen und Bildnachweisen: `beschreibung.txt`

## Neu rendern
```bash
cd doku_weidel
python3 stimme.py                    # nur nach neuem Sprecher-Take
rm -rf roh/seg                       # nach Änderungen an render.py oder Fotos
python3 render.py --workers 4
python3 mix.py
bash export.sh
python3 lizenzen.py && python3 beschreibung.py && python3 untertitel.py
```

## Bilder
Alle Fotos stammen von Wikimedia Commons: Sandro Halank (CC BY-SA 4.0), Olaf Kosinsky (CC BY-SA 3.0 DE), Elekes Andor (CC BY 4.0), Lucas Werkmeister (CC BY 4.0), A. Kirch / Stefan Kühn (CC BY-SA 3.0) und Roy Zuo (CC BY-SA 4.0). Der Bildnachweis steht in jeder Szene unten im Bild. Vom Parteitag in Riesa gibt es kein freies Foto, die Zitat-Szene zeigt deshalb einen anderen Auftritt. Datum und Ort sind eingeblendet.

## Ton
Am Anfang liegt kein Effekt-Sound. Der erste Whoosh kommt erst bei der Namenseinblendung (0:10).

## Checkliste vor der Veröffentlichung
- [ ] Bildnachweise aus `beschreibung.txt` in die Caption oder den ersten Kommentar übernehmen (CC-Pflicht; wegen CC BY-SA steht das Video unter derselben Lizenz)
- [ ] Plattform-Kennzeichnung „KI-generierte Inhalte“ setzen (die Stimme ist synthetisch)
- [ ] `untertitel.srt` hochladen
- [ ] Vor dem Posten prüfen, ob es neue Umfragen gibt oder ob das OVG Münster bzw. das VG Köln über die Einstufung entschieden hat

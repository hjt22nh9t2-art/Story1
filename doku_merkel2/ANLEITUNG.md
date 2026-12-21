# Anleitung – Angela-Merkel-Kurz-Doku, Folge 2 („Das Erbe“)

## Was automatisch entstanden ist
- Recherche, Drehbuch, Sprechertext, Storyboard und Faktencheck: `skript.md`
- Bildrecherche mit Lizenzprüfung (16 echte Fotos, 7 davon zeigen Angela Merkel): `QUELLEN_LIZENZEN.md`, `assets/fotos/fotos.json`
- Video: `merkel2_doku.mp4` (60–65 s; `export.sh` bricht ab, wenn die Länge außerhalb liegt)
- Untertitel: `untertitel.srt`
- Caption mit Quellen und Bildnachweisen: `beschreibung.txt`

## Neu rendern
```bash
cd doku_merkel2
python3 stimme.py                    # nur nach neuem Sprecher-Take
rm -rf roh/seg                       # nach Änderungen an render.py oder Fotos
python3 render.py --workers 4
python3 mix.py
bash export.sh
python3 lizenzen.py && python3 beschreibung.py && python3 untertitel.py
```

## Bilder
Alle Fotos stammen von Wikimedia Commons (CC BY 2.0 bis CC BY-SA 4.0). Der Bildnachweis steht in jeder Szene unten im Bild. Das Buchcover von „Freiheit“ und Fotos vom Zapfenstreich sind bewusst nicht enthalten (keine freie Lizenz); dort stehen eigene Textgrafiken.

## Schnitt
Es gibt 24 Einstellungen in 61 s, im Schnitt also alle 2,5 s ein neues Bild oder eine neue Grafik. Die Szenenliste `_SC` in `render.py` legt jeden Schnitt auf ein Wort des Sprechers.

## Ton
Am Anfang liegt kein Effekt-Sound. Der erste Whoosh kommt erst bei der Namenseinblendung (0:03).

## Checkliste vor der Veröffentlichung
- [ ] Bildnachweise aus `beschreibung.txt` in die Caption oder den ersten Kommentar übernehmen (CC-Pflicht; wegen CC BY-SA steht das Video unter derselben Lizenz)
- [ ] Plattform-Kennzeichnung „KI-generierte Inhalte“ setzen (die Stimme ist synthetisch)
- [ ] `untertitel.srt` hochladen

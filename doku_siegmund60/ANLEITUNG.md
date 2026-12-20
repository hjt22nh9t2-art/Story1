# Anleitung – Ulrich Siegmund, 60-Sekunden-Fassung mit echten Fotos

## Was automatisch entstanden ist
- Recherche, Drehbuch, Sprechertext, Storyboard und Faktencheck: `skript.md`
- Bildrecherche mit Lizenzprüfung (12 echte Fotos, 8 davon zeigen Siegmund selbst): `QUELLEN_LIZENZEN.md`, `assets/fotos/fotos.json`
- Video: `siegmund60_doku.mp4` (60–65 s; `export.sh` bricht ab, wenn die Länge außerhalb liegt)
- Untertitel: `untertitel.srt`
- Caption mit Quellen und Bildnachweisen: `beschreibung.txt`

## Neu rendern
```bash
cd doku_siegmund60
python3 stimme.py                    # nur nach neuem Sprecher-Take
rm -rf roh/seg                       # nach Änderungen an render.py oder Fotos
python3 render.py --workers 4
python3 mix.py
bash export.sh
python3 lizenzen.py && python3 beschreibung.py && python3 untertitel.py
```

## Bilder
Alle Fotos stammen von Wikimedia Commons und stehen unter CC BY-SA. Die meisten Siegmund-Fotos hat Roy Zuo am 28.07.2026 am Infostand in Magdeburg aufgenommen, dazu kommen Fotos aus Zeitz (Dirk Bindmann) und Eisleben (Mozamaniac). Der Bildnachweis steht in jeder Szene unten im Bild.

**Lizenzfolge:** Wegen CC BY-SA steht das bearbeitete Video unter derselben Lizenz. Bildnachweise bitte immer mitveröffentlichen.

## Ton
Am Anfang liegt kein Effekt-Sound. Der erste Whoosh kommt erst bei der Namenseinblendung (0:05).

## Checkliste vor der Veröffentlichung
- [ ] Bildnachweise aus `beschreibung.txt` in die Caption oder den ersten Kommentar übernehmen
- [ ] Plattform-Kennzeichnung „KI-generierte Inhalte“ setzen (die Stimme ist synthetisch)
- [ ] `untertitel.srt` hochladen
- [ ] Vor dem Posten prüfen, ob es nach dem 20.12.2026 neue Entwicklungen gibt (z. B. Urteil zur Verfassungsschutz-Einstufung)

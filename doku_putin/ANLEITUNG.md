# Anleitung – Kurz-Doku „Wladimir Putin“ (Rot-Stil)

## Was automatisch entstanden ist
- Recherche, Sprechertext, Storyboard, Faktencheck und Stilregeln: `skript.md`
- Bildrecherche mit Lizenzprüfung (12 echte Fotos): `QUELLEN_LIZENZEN.md`, `assets/fotos/fotos.json`
- Video: `putin_doku.mp4` (60–65 s; `export.sh` bricht ab, wenn die Länge außerhalb liegt)
- Untertitel: `untertitel.srt`
- Caption mit Quellen und Bildnachweisen: `beschreibung.txt`

## Neu rendern
```bash
pip install rembg onnxruntime        # einmalig, für die Freisteller (Modell u2net_human_seg)
cd doku_putin
rm -rf roh/seg
python3 render.py --workers 4        # Freisteller werden beim ersten Lauf als assets/fotos/cut_*.png gespeichert
python3 mix.py
bash export.sh
python3 lizenzen.py && python3 beschreibung.py && python3 untertitel.py
```

## Stil-Bausteine in `render.py`
- `bild()`: rot eingefärbtes Hintergrundfoto
- `person()`: Freisteller, mit `silhouette=True` oder `sil_from=` als Silhouette
- `kw()`: großes Schlagwort mit Unterzeile, kommt aus der Unschärfe
- `zitat()`: weiße Zitatkarte
- `papier()`: Dokumentkarte mit Stempel
- `balken()`: Balkendiagramm

## Checkliste vor der Veröffentlichung
- [ ] Bildnachweise aus `beschreibung.txt` in die Caption übernehmen (CC-Pflicht)
- [ ] Plattform-Kennzeichnung „KI-generierte Inhalte“ setzen (die Stimme ist synthetisch)
- [ ] `untertitel.srt` hochladen

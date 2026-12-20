# Anleitung – Merkel-Kurz-Doku (Teil 2 der Serie)

## Was automatisch entstanden ist
- Recherche und Drehbuch, Sprechertext, Storyboard: `skript.md`
- Bildrecherche mit Lizenzprüfung: `QUELLEN_LIZENZEN.md`, `assets/fotos/fotos.json`
- Sprecherstimme, Szenen, Einblendungen, Sounddesign, Mix, Schnitt und Export: `merkel_doku.mp4`
- Untertitel: `untertitel.srt`
- Caption mit Quellen und Bildnachweisen: `beschreibung.txt`

## Neu rendern
```bash
cd doku_merkel
pip install numpy scipy pillow       # einmalig
python3 render.py --stills 10,37,55  # Testbilder -> roh/stills/
rm -rf roh/seg                       # nach Änderungen an render.py oder Fotos
python3 render.py --workers 4        # Bild -> roh/video_stumm.mp4 (≈ 10 min)
python3 mix.py                       # Ton -> roh/mix.wav
bash export.sh                       # -> merkel_doku.mp4, bricht ab, wenn > 65 s
python3 lizenzen.py                  # Quellen- und Lizenzübersicht aktualisieren
python3 untertitel.py                # Untertitel aus timing.json
```

## Weitere Originalfotos einsetzen
Der Renderer liest `assets/fotos/fotos.json`. Ein neuer Eintrag mit einem der folgenden Slots ersetzt die Grafik in der jeweiligen Szene automatisch:

| Slot | Szene | Derzeit | Geeignete freie Quelle (Lizenz selbst prüfen) |
|---|---|---|---|
| `kohl` | Hook 0:00–0:09 | Zeitungsgrafik | Foto Kohl + Merkel, z. B. Bundesarchiv auf Commons (CC BY-SA 3.0 DE) |
| `ministerin` | „Kohls Mädchen“ 0:17 | Grafik „1991“ | Bundesarchiv B 145 Bild-F087611-0001 (1991, Engelbert Reineke, CC BY-SA 3.0 DE) |
| `cdu1999` | Spendenaffäre / CDU-Chefin 0:21–0:27 | Zeitungsgrafik | „Angela Merkel with CDU MEPs in Brussels“ (1999, Europäisches Parlament, CC0) |
| `kanzlerin` | 2005 erste Kanzlerin 0:27 | Typografie | Commons „Angela Merkel, 2005 (cropped)“ (CC BY 3.0 DE). Die Bildzeile darf keine Vereidigung behaupten, wenn das Foto keine zeigt |

Pflichtfelder pro Eintrag: `datei`, `modus` (`full` oder `card`), `nachweis` (Urheber / Lizenz, wird im Bild eingeblendet), `quelle` (Commons- bzw. Archivseite), `beschreibung` (Ort und Datum).

**Wichtig:** Ein öffentlich abrufbares Bild ist nicht automatisch frei nutzbar. Nur gemeinfreie Bilder oder Bilder mit CC-Lizenz bzw. schriftlicher Freigabe verwenden. Keine KI-generierten Bilder realer Personen.

## Bewegtbild (manuell, nur mit Lizenz)
Ich habe kein frei lizenziertes Video von Angela Merkel gefunden. Mitschnitte von ARD, ZDF, phoenix und der Bundesregierung sind öffentlich abrufbar, aber nicht frei lizenziert. Wer Originalton nutzen will, z. B. „Wir schaffen das“ (31.08.2015), braucht eine Lizenz, etwa über den Lizenzvertrieb des jeweiligen Senders. Danach den Clip im Schnittprogramm unter die Grafikebene legen (Szene 0:37–0:41), entsättigen und mit `#E2141A` im Modus „Multiplizieren“ einfärben.

## Stimme
Verwendet wurde Inworld „Reinhard“ über Speko, weil die ElevenLabs-Stimme erst nach einer Aufladung des Speko-Kontos verfügbar ist. So tauschst du sie aus:
1. Neuen Take als `roh/stimme_reinhard.wav` ablegen.
2. Take transkribieren lassen und als `roh/transkript.json` speichern.
3. `python3 stimme.py` ausführen.
4. Neu rendern, mixen und exportieren (siehe oben).

Die 65-Sekunden-Prüfung in `export.sh` bleibt dabei aktiv.

## Checkliste vor der Veröffentlichung
- [ ] Kernfakten auf tagesschau.de bzw. mdr.de gegenprüfen (aus dieser Umgebung gesperrt)
- [ ] Bildnachweise aus `beschreibung.txt` in Caption oder ersten Kommentar übernehmen (CC-Pflicht)
- [ ] Plattform-Kennzeichnung „KI-generierte Inhalte“ setzen (Stimme synthetisch)
- [ ] `untertitel.srt` hochladen oder die Auto-Untertitel prüfen

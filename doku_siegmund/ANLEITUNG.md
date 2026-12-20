# Anleitung – was automatisch entstand und was du manuell aufwerten kannst

## Komplett automatisch erstellt
Drehbuch, Sprechertext, Storyboard (`skript.md`), Sprecherstimme, alle Animationen und Einblendungen, Sounddesign, Mix, Schnitt und Export (`siegmund_doku.mp4`), Untertitel (`untertitel.srt`), Caption (`beschreibung.txt`).

## Neu rendern
```bash
cd doku_siegmund
pip install numpy scipy pillow          # einmalig
python3 render.py --stills 11,52,83     # Testbilder -> roh/stills/
python3 render.py --workers 4           # Bild -> roh/video_stumm.mp4 (≈ 25 min auf 4 Kernen)
python3 mix.py                          # Ton -> roh/mix.wav
bash export.sh                          # -> siegmund_doku.mp4
```
Nach Änderungen in `render.py` vorher `rm -rf roh/seg` ausführen, weil fertige Segmente sonst wiederverwendet werden.

## 1. Echte Fotos einsetzen (empfohlen, ca. 10 Minuten)
Ich konnte aus dieser Umgebung keine Bildarchive abrufen. Deshalb zeigt das Video an zwei Stellen gestaltete Platzhalter: eine neutrale Silhouette und eine stilisierte Landtagsfassade. Der Renderer tauscht sie automatisch aus:

| Datei | Wird verwendet in | Mögliche Quelle |
|---|---|---|
| `assets/foto_siegmund.jpg` (Hochformat, Kopf und Schultern) | Beat 2 (0:03) und Beat 26 (1:48) | Wikimedia Commons, Kategorie „Ulrich Siegmund“ (Lizenz CC BY-SA prüfen), oder Pressefoto des Landtags bzw. der Fraktion mit Freigabe |
| `assets/foto_landtag.jpg` (Querformat) | Beat 3 (0:06) | Wikimedia Commons „Landtag von Sachsen-Anhalt“ (Domplatz Magdeburg) |

Die Fotos werden automatisch rot-schwarz eingefärbt (Duotone). **Bei CC-Lizenzen den Urheber in den Abspann eintragen:** in `render.py` die Funktion `s_credits` um eine Zeile ergänzen und danach neu rendern.

## 2. Bewegtbild ergänzen (optional, manuell im Schnittprogramm)
Rechtlich verwendbares Bewegtbild, zum Beispiel Landtags-Livestream-Mitschnitte (Nutzungsbedingungen des Landtags beachten) oder eigene Aufnahmen aus Havelberg und Tangermünde:
1. `siegmund_doku.mp4` in CapCut, DaVinci Resolve oder Premiere laden.
2. Clip auf eine eigene Spur unter die Grafiken legen: Beat 3 (0:06–0:09,7) Landtag, Beat 5 (0:12–0:14,8) Altstadt Tangermünde.
3. Clip einfärben: Sättigung 0, danach Farbebene `#E2141A` im Modus „Multiplizieren“ (Deckkraft 80 %), Kontrast +30.
4. Die Grafik-Ebene darüber im Modus „Bildschirm“ oder „Aufhellen“ legen.

**Bitte keine KI-generierten Bilder von Ulrich Siegmund selbst verwenden.** Erfundene Szenen mit einer realen Person sind journalistisch nicht vertretbar.

## 3. Stimme (Alternative)
Verwendet wurde Inworld „Reinhard“, weil die ElevenLabs-Stimme der Serie („Thomas“) auf deinem Speko-Konto erst nach einer Aufladung (ab 5 $) freigeschaltet wird. Nach einer Aufladung kannst du den Take neu erzeugen: gleicher Text aus `skript.md`, Voice-ID `5faieqDE3osz75KiOI2M`, Modell `eleven_v3_conversational`. Die Datei als `roh/stimme_reinhard.wav` ablegen, transkribieren lassen (`roh/transkript.json`), danach `python3 stimme.py`, `rm -rf roh/seg`, neu rendern, mixen und exportieren.

## 4. Checkliste vor der Veröffentlichung
- [ ] Kernzahlen auf **mdr.de** und **tagesschau.de** gegenprüfen (aus dieser Umgebung gesperrt): 43,8 %, 39/83 Sitze, Wahlgänge 41 und 44, Datum 8.12.2026
- [ ] Prüfen, ob es nach dem 20.12.2026 neue Entwicklungen gibt (Klagen, Koalitionsfragen). Falls ja, den Stand im Abspann anpassen
- [ ] Untertitel (`untertitel.srt`) beim Upload hochladen oder die automatischen Plattform-Untertitel prüfen
- [ ] Bei TikTok und Instagram „KI-generierte Inhalte“ kennzeichnen (die Stimme ist synthetisch)
- [ ] Quellen aus `beschreibung.txt` in die Caption oder den ersten Kommentar übernehmen

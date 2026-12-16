# GRENZWALD – „Du bist Nummer 7“

Eine fortlaufende Survival-Mystery-Serie für TikTok, YouTube Shorts und Reels. Sie ist ein 2D-Cartoon, wird in der Du-Perspektive erzählt und ist im Format 9:16 (1080×1920) gerendert. Jede Folge dauert 75–90 s. **Die Serie ist abgeschlossen: 5 Folgen, Folge 5 ist das Finale.**

| Datei | Inhalt |
|---|---|
| `serienbibel.md` | Name, Grundidee, Figuren, Look, Stimme, Geheimnisse, Regeln |
| `episodenplan.md` | ursprünglicher Plan (20 Folgen); produziert wurden 1–5 |
| `kontinuitaet.md` | Endstand nach dem Finale und Verlauf aller Folgen |
| `charaktere.png` | Referenzblatt Hauptfigur (Ansichten, Gesichter, Farben) |
| `kompass.png` | Referenzblatt Kompass, der Hund (ab Folge 2) |
| `lena.png`, `waechter.png` | Referenzblätter Lena (03) und Wächter (ab Folge 3) |
| `mia.png` | Referenzblatt Mia (01), deine Schwester (Foto ab Folge 4) |
| `welt.png` | Referenzblatt Welt (Wald, Drohne, Logo, Schild, Zaun, Inschrift, Ausrüstung) |
| `folge_01/grenzwald_folge_01.mp4` | **fertige Folge 1** (90,6 s, H.264/AAC, −14 LUFS) |
| `folge_01/cover.png` | Titelbild |
| `folge_01/beschreibung.txt` | Captions, Titel, angepinnter Kommentar |
| `folge_01/skript.md`, `prompts.md` | Erzähltext, Shotlist, Prompts |
| `folge_02/grenzwald_folge_02.mp4` | **fertige Folge 2 „Der Fluss“** (92,2 s), dazu cover.png, beschreibung.txt, skript.md, prompts.md |
| `folge_03/grenzwald_folge_03.mp4` | **fertige Folge 3 „Nummer 3“** (92,0 s), dazu cover.png, beschreibung.txt, skript.md, prompts.md |
| `folge_04/grenzwald_folge_04.mp4` | **fertige Folge 4 „Das Grab“** (85,4 s), dazu cover.png, beschreibung.txt, skript.md, prompts.md |
| `folge_05/grenzwald_folge_05.mp4` | **fertige Folge 5 „Der Wächter“ – FINALE** (90,3 s), dazu cover.png, beschreibung.txt, skript.md, prompts.md |

## Technik
- **Bild:** Alles wird im Code gezeichnet (Canvas 2D in Headless-Chromium). Figuren entstehen aus *einem* Skelett und *einem* Kopf-Generator (`lib/hero.js`), deshalb sieht die Figur in jeder Szene gleich aus. Der Hund steht in `lib/kompass.js`, gemeinsame Szenen-Bausteine in `lib/helfer.js`. Kulissen und Requisiten liegen in `lib/wald.js` und `lib/env.js`, Look und Untertitel in `lib/core.js`.
- **Stimme:** Speko MCP → Cartesia „Sebastian – Orator“ (Erzähler, immer dieselbe), Lena: Cartesia „Alina“, Mia: Soniox „Nina“. Wortzeiten kommen von Speko `audio.transcribe`.
- **Ton:** Musik und Geräusche sind prozedural (`lib/sound/*.py`), es gibt keine Fremd-Samples.

## Ablauf „Produziere Episode N“
1. `kontinuitaet.md` (Abschnitt „So MUSS Folge N beginnen“), `episodenplan.md` (Folge N) und `serienbibel.md` lesen.
2. Erzähltext schreiben (Hook 0–5 s, Fortsetzung, Entwicklung, Eskalation, Cliffhanger; ca. 180–210 Wörter ≈ 85 s).
3. Stimme erzeugen: ein Take mit Cartesia Sebastian (speed 0.9), speichern als `folge_NN/roh/stimme_take.wav`. Nebenstimmen ggf. einzeln erzeugen.
4. Transkribieren mit Wortzeiten → `folge_NN/roh/asr_stimme.json` (`{"woerter": [[text, start_ms, end_ms], …]}`).
5. `folge_NN/schnitt.json` anlegen (Pausen, Nebenstimmen, Wort-Ersetzungen), dann `python3 werkzeug/timing.py folge_NN` ausführen → `timing.json`.
6. `folge_NN/episode.js` schreiben (Einstellungen synchron zu `timing.json`, Kontinuität beachten: Armband links, Inventar, Verletzungen).
7. Kontrolle: `node render.mjs folge_NN --stills 1,5,10,…` (Standbilder in `roh/stills`).
8. `node render.mjs folge_NN --workers 4` → `roh/video_stumm.mp4`
9. `python3 folge_NN/mix.py` → `roh/mix.wav`, danach `folge_NN/export.sh` → fertige MP4 (−14 LUFS, < 100 MB).
10. Cover: `node render.mjs folge_NN --special cover --out folge_NN/cover.png`
11. **`kontinuitaet.md` aktualisieren** (neuer Stand oben), danach Caption, Commit und Push.

Einrichtung: `npm i` (Schriften); Python braucht `numpy`, `scipy` und `pillow`. Playwright und Chromium sind vorinstalliert.

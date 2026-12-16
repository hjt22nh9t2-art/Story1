# SERIENBIBEL – „GRENZWALD“

> Feste Regeln für alle Episoden. Nur mit gutem Grund innerhalb der Geschichte ändern.
> Den laufenden Stand nach jeder Episode enthält `kontinuitaet.md`, den Episodenplan `episodenplan.md`.

## 1. Name und Grundidee
**Titel:** GRENZWALD
**Untertitel / Hook-Satz:** „Du bist Nummer 7.“
**Genre:** Survival-Mystery-Abenteuer. Spannung, Geheimnisse, Gefahr und Gefühl, aber kein Blut und kein Horror-Gore.
**Umfang:** Die Serie umfasst **5 Folgen** und endet mit dem Finale in Folge 5 („Der Wächter“). Ursprünglich waren 20 Folgen geplant (siehe `episodenplan.md`).

**Erzählweise:** Konsequent in der 2. Person („Du …“) und im Präsens. Kurze Sätze und klare Bilder. Jede Folge dauert 75–90 s (nie unter 60 s).

**Grundidee:** Du wachst in einem riesigen, eingezäunten Wald auf. An deinem Handgelenk sitzt ein oranges Armband mit der Nummer 07, das sich nicht öffnen lässt. Dein Handy ist kaputt, und drei Tage fehlen in deinem Gedächtnis. Der Wald ist das geheime Versuchsgelände von **Projekt LUMEN**. Zwölf Menschen mit Nummern wurden hier ausgesetzt. Drohnen mit rotem Auge beobachten sie. Ein weißer Nebel löscht Erinnerungen, und maskierte Wächter kontrollieren alles.

**Langfristiges Ziel der Hauptfigur:**
1. Kurzfristig: überleben (Wasser, Essen, Schutz, Wärme).
2. Mittelfristig: herausfinden, wer dich hergebracht hat und warum dir drei Tage fehlen.
3. Langfristig: deine kleine Schwester **Mia** finden, die hier gefangen ist, mit ihr fliehen und Projekt LUMEN beenden.

## 2. Look (in jeder Folge gleich)
- **Stil:** 2D-Cartoon mit flächigen Farben, dunkelbrauner Kontur (`#22170f`), Papierstruktur und leichtem Korn. Kein 3D, kein Anime.
- **Wald:** dunkelgrüne Nadel- und Laubbäume mit graubraunen Stämmen, Farne, Moos, Lichtstrahlen und Bodennebel.
- **Farben:** Wald grün/blaugrün. Orange ist für das Armband und Feuer reserviert, Rot nur für LUMEN (Drohnenauge, Schilder, Logo).
- **Tageszeiten:** Tag (warm-grün), Dämmerung (violett-orange), Nacht (tiefblau, nur Feuer und Drohnen leuchten), Morgengrauen (kühles Rosa).
- **LUMEN-Logo:** roter Kreis, darin ein weißer, stilisierter Baum.
- **Kamera:** Wechsel aus Nahaufnahme (Gesicht, Hände, Gegenstände), Halbtotale, Totale und Rückansicht. Langsame Fahrten, harte Schnitte bei Schreckmomenten.
- **Untertitel:** Montserrat 900, Großbuchstaben, weiß mit schwarzer Kontur, Schlüsselwörter gelb (`#ffd21f`). Drohnen- und LUMEN-Stimmen rot (`#ff6b5b`), andere Figuren hellblau. Max. 3 Wörter pro Einblendung, y ≈ 1400 px.
- **Kopfzeile:** „GRENZWALD · FOLGE X“ (0–3 s). Danach oben eine dezente Pille mit Ort und Uhrzeit, z. B. „TAG 1 · 06:12“.
- **Abspann:** „FOLGE X+1 KOMMT“ (im Finale: „GRENZWALD · ENDE“) + Frage an die Zuschauer + „Folgen, um nichts zu verpassen“.

## 3. Stimme (nie wechseln)
- **Erzähler:** Speko `audio.synthesize` → Cartesia `sonic-3.5`, Stimme **„Sebastian – Orator“** (Voice-ID `b7187e84-fe22-4344-ba4a-bc013fcb533e`), `speed 0.9`, `language de`. Der ganze Erzähltext wird in EINEM Take erzeugt.
- **Drohnen / LUMEN-Lautsprecher:** Soniox „Daniel“ (`tts-rt-v1`), im Mix verfremdet (Bandpass, Ringmodulation, Hall). Untertitel rot.
- **Lena** (ab Folge 3, fest, nie wechseln): Speko `audio.synthesize` → Cartesia `sonic-3.5`, Stimme **„Alina“** (Voice-ID `38aabb6a-f52b-4fb0-a3d1-988518f4dc06`), `speed 0.85`, `language de`. Eigene Takes pro Szene, im Mix natürlich mit leichtem Waldhall. Untertitel hellblau.
- **Mia** (nur Folge 5): Speko `audio.synthesize` → Soniox, Stimme **„Nina“**, Modell `tts-rt-v1`. Untertitel hellblau. Im Mix mit sanftem Hall.
- Wortzeiten kommen aus Speko `audio.transcribe` (`word_timestamps`). Die Schnitte stehen in `folge_XX/schnitt.json`, gebaut wird mit `werkzeug/timing.py`.

## 4. Figuren (Referenz: `charaktere.png`)
### DU – „Nummer 07“ (Hauptfigur)
- Ende 20, schlank, normale Proportionen (ca. 3,3 Kopfhöhen im Cartoon-Stil)
- **Gesicht:** rund, große braune Augen, kleine Nase, kräftige braune Augenbrauen
- **Frisur:** braun (`#7a4a26`), kurz, abstehend, 17 feste Spitzen, Fransen in der Stirn
- **Kleidung:** **gelber Hoodie** (`#f7c325`) mit weißen Kordeln und Bauchtasche, dunkelblaue Jeans (`#3d4c66`), weiße Sneaker
- **Feste Ausrüstung ab Folge 1:** **roter Rucksack** (`#c8402e`), **oranges Armband „07“** am linken Handgelenk, Handy mit gesprungenem Display
- **Charakter:** neugierig, hilfsbereit, stur, spricht innerlich mit sich selbst. Er gibt nicht auf. Er hat Angst, Menschen zu verlieren (wegen Mia).
- Bartschatten wächst langsam über die Tage. Verletzungen bleiben sichtbar, bis sie in der Geschichte heilen (siehe `kontinuitaet.md`).

### KOMPASS – der Hund (ab Folge 2)
Referenz: `kompass.png`. Code: `lib/kompass.js`.
Grau-weißer Wolfsmischling mit einem geknickten Ohr (links) und blauem Halstuch. Er humpelt ab Folge 2 vorne links (Falle) bis Folge 5, ab Folge 6 läuft er wieder normal. Er ist treu, warnt mit Knurren und findet Spuren.

### LENA – „Nummer 03“ (ab Folge 3)
Referenz: `lena.png` (Ansichten, Gesichter, Farben, Klebeband-Armband). Code: `LENA` in `lib/hero.js`.
Mitte 20, schwarzer kurzer Bob, kleine Narbe durch die rechte Augenbraue, olivgrüne Feldjacke, schwarze Hose, braune Stiefel, Bogen und Köcher. Ihr Armband 03 ist mit Klebeband umwickelt (Geheimnis). Sie ist misstrauisch, kompetent und trocken-humorvoll und rettet Menschen, auch wenn sie es nicht zugibt.

### BRUNO – „der Förster“ (ab Folge 6)
Ca. 65, grauer Schnurrbart, Hut mit Krempe, rot-schwarz kariertes Hemd, Hosenträger, Petroleumlaterne. Er ist freundlich, kocht Suppe und lügt. In Wahrheit ist er **Dr. Bruno Voss**, Gründer von LUMEN.

### DIE WÄCHTER
Referenz: `waechter.png`. Code: `GUARD` in `lib/hero.js`, Leuchtstab `glowStick` in `lib/wald.js`.
Graue Overalls, glatte weiße Masken ohne Gesicht, Leuchtstäbe. Man sieht nie ein Gesicht (außer bei der Enthüllung im Finale: der kleine Wächter am Tor ist Mia).

### DIE DROHNEN
Schwarze Quadrokopter mit EINEM roten Auge und dem LUMEN-Logo. Sie summen und scannen mit einem roten Lichtkegel.

### MIA – „Nummer 01“ (Foto in Folge 4, live im Finale Folge 5)
Deine Schwester, 17, rotbraune Zöpfe (gelbe Haargummis), gelbes Haarband, grüne Augen, lila Jacke. Referenz: `mia.png`. Auf dem Foto aus dem Grab (Folge 4) ist ihr Gesicht weggerieben. Im Finale (Folge 5) steht sie als kleiner Wächter (grauer Overall, Maske, ein lila Handschuh links) am Zauntor, ohne Erinnerung. Der Handschuh „MIA“ weckt sie: „Großer… Bruder?“

### Weitere Nummern
02 (unbekannt), 04–06 (Armbänder im verlassenen Lager, Folge 3), **08 Tobi** (16, nervös, Brille, blaue Mütze, ab Folge 12), **11 Frau Okafor** (Krankenschwester, ruhig, ab Folge 12), 09/10/12 offen für Staffel 2.

## 5. Wiederkehrende Elemente
- **Die Zahl 7** und der Satz „Trau niemandem. Folge dem Fluss.“ (in deiner Handschrift)
- **Das Summen** der Drohnen, bevor man sie sieht
- **Der weiße Nebel** (ab Folge 4): Wer ihn einatmet, vergisst. Er kommt nach einer Sirene.
- **Der Fluss** als Orientierung. Er führt zum Turm im Zentrum.
- **Countdown auf dem Armband** (ab Folge 16)

## 6. Geheimnisse und wann sie aufgedeckt werden
> Die Serie endet mit Folge 5. Aufgedeckt wurden G2, G3, G4 und G8. G1, G5, G6, G7 und G9 bleiben ungelöst (geplant für Folgen, die nicht produziert werden).
| # | Geheimnis | angedeutet | aufgedeckt |
|---|---|---|---|
| G1 | Du warst schon einmal hier, die Baum-Nachricht stammt von dir. | F1 | F9 (Video auf dem Handy) |
| G2 | Der Nebel löscht Erinnerungen. Daher fehlen dir 3 Tage. | F4 | F5 |
| G3 | Mia, deine Schwester, ist im Wald. | F4 (Foto) | F5 (Finale) |
| G4 | Du bist FREIWILLIG gekommen, um Mia zu suchen. | F5 | F5 (Finale) |
| G5 | Lena war Wächterin (Kommandantin Haller), bis der Nebel ihr Gedächtnis nahm. | F7 | F11 |
| G6 | Bruno ist Dr. Bruno Voss, Gründer von LUMEN. | F6 | F14 |
| G7 | Du hast schon 3 „Resets“ hinter dir. Du kommst immer wieder. | F12 | F18 |
| G8 | Ein Wächter ist Mia, ohne Erinnerung. | F5 | F5 (Finale) |
| G9 | LUMEN will den Nebel als „Vergessen auf Knopfdruck“ verkaufen. | F10 | F17 |

## 7. Kontinuitäts-Regeln
1. Jede Folge beginnt genau dort, wo die letzte aufgehört hat, oder unmittelbar danach.
2. Gegenstände, Verletzungen und Entscheidungen bleiben bestehen (immer `kontinuitaet.md` prüfen).
3. Figuren ändern ihr Aussehen nur mit Grund in der Geschichte (Verband, Schmutz, Kleidung getauscht → in `kontinuitaet.md` notieren).
4. Kein Geheimnis vor dem Plan aufdecken. Höchstens EINE große Enthüllung pro Folge.
5. Neue Probleme entstehen aus Entscheidungen der Hauptfigur.
6. Jede Folge folgt dieser Struktur: Hook (0–5 s) → Fortsetzung (5–20) → Entwicklung (20–50) → Eskalation (50–70) → Cliffhanger (Ende).
7. Nach jeder Folge wird `kontinuitaet.md` aktualisiert.

# MACHT & FALL – 2D-Stilbibel (Serie ab Folge 1)

## Herkunft des Stils
Die erste Serie im Repo („Der Leuchtturm von Nebelsand“, `serie/`) ist in 3D umgesetzt. Ein 2D-Stil ließ sich von dort also nicht übernehmen. Deshalb legt diese Stilbibel den 2D-Look der History-Serie fest. Übernommen werden Farbwelt, Schriften, Untertitel und Overlays der bisherigen Produktionen.

## Look
- **Klassischer 2D-Cartoon, Cut-out-Animation:** Jede Figur ist ein Skelett aus Kopf, Rumpf, Armen und Beinen mit Gelenken. Es gibt keine 3D-Modelle und keine KI-Videos. Alles wird per Canvas-2D-Code gezeichnet (`assets2d/`).
- **Tusche-Kontur** `#2a1c2b`, ca. 4–5 px. **Cel-Shading:** Pro Form gibt es eine Schatten-Sichel, die sich nach einer festen Lichtrichtung pro Szene richtet (`setLight`). Glanzlichter sind sparsam gesetzt.
- **Proportionen:** große Köpfe (etwa 1:3), große Augen mit Glanzpunkt, Ausdruck über Brauen und Mund. Mimik: neutral, smile, grin, laugh, frown, sad, open, o, smirk, wavy.
- **Farbstimmung pro Szene** über `setTone` (z. B. Feuer orange, Winter blaugrau, Exil warm-dunkel).
- **Hintergründe** in Parallax-Ebenen (`layer`). Die Kamera kann fahren, zoomen und wackeln.

## Figurenkonsistenz
- Alle Figuren sind in `assets2d/cast.js` definiert. Napoleon hat in jeder Altersstufe dieselbe Haut-, Haar- und Augenfarbe sowie dieselbe Stirnlocke. Es ändern sich nur Kostüm, Statur und Hut.
- Das Character-Sheet zum Abgleich liegt in `folge_01_2d/character_sheet.png` (wird erzeugt mit `node render.mjs folge_01_2d --sheet …`).

## Bewegung
- Laufen, Atmen (idle), Sprechen (talk) und Blinzeln sind animiert. Posen, z. B. Krönung, Zeigen, Schreiben, Fernrohr, Hand in der Weste, werden geblendet.
- Die Figuren interagieren: Napoleon greift die Krone vom Kissen und setzt sie sich auf, der Vater winkt zum Abschied, Kadetten zeigen auf ihn, Grenadiere marschieren ein und Abgeordnete fliehen.

## Text und Grafik (wie Referenzvideo)
- **Untertitel:** groß, weiß, mit dunkler Kontur, Schlüsselwörter in Gold. Sie sind wortgenau zur Stimme getimt.
- **Weitere Elemente:** Datumskarten, animierte Jahreszahlen und Zähler, Zeitleiste, Stempel, Karten mit Routen und Pins (`assets2d/map2d.js`).

## Ton
- **Sprecherstimme:** dieselbe Stimme für die ganze Serie, Cartesia „Sebastian – Orator“.
- **Musik und SFX:** prozedural erzeugt, ohne Lizenzrechte (`assets/music.py`, `assets/sfx.py`).
- **Tabu (Zuschauerwunsch nach Folge 2):** keine Vogel- oder Möwengeräusche (`sfx.gull`) und keine synthetische Menschenmenge oder Gemurmel (`mu.crowd`), auch nicht leise im Hintergrund. Jubel und Volksmengen werden nur im Bild gezeigt.

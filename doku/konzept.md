# MACHT & FALL – Produktionskonzept

## 1. Analyse des Referenzvideos (nur als Inspiration)

Referenz: Kurzvideo „Diktator Roulette – Saddam“ (TikTok, 576×1024, ca. 112 s).

| Merkmal | Beobachtung | Übernommen? |
|---|---|---|
| Figuren | Chibi-3D, große runde Augen, übertriebene Mimik | **Stilprinzip** übernommen, eigene Figuren |
| Schnitt | Bildwechsel etwa alle 2 s | ja, Schnitt etwa alle 2–4 s |
| Text oben | Serien-Badge + „Ort · Jahr“-Badge | eigene Variante: Serien-Pille „MACHT & FALL“ + Ort/Jahr-Pille |
| Datumskarten | Karten mit Rahmen bei Jahreszahlen | eigene Karten (Navy #14203a, Gold #ffc83a) |
| Untertitel | 1–3 Wörter, fett, versal, Schlüsselwörter farbig | ja, Oswald 700, weiß mit dunkler Kontur, Gold-Hervorhebung |
| Statistik-Kästen | Zahl + Quellzeile | ja, immer mit Quellenhinweis bzw. Schätzungsspanne |
| Erzählform | 2. Person („Du bist …“), Spielshow-Rahmen | **nicht** übernommen: sachlicher Erzähler in der 3. Person |

Nicht übernommen wurden Geschichte, Szenen, Figuren, Texte, Musik und das Roulette-Format.

## 2. Serie

- **Titel:** MACHT & FALL – Herkunft, Aufstieg, Herrschaft, Wendepunkt, Ende.
- **Format:** 9:16, 1080×1920, 30 fps, 90–125 s, deutsche Erzählstimme, eingebrannte deutsche Untertitel.
- **Haltung:** nüchtern, keine Verherrlichung. Leid wird benannt, aber nicht ausgeschlachtet. Keine Details zu Waffen oder Gewalt. Zahlen als Schätzungsspanne mit Quelle. Keine erfundenen Zitate.

## 3. Dramaturgie (Schema jeder Folge)

1. **Hook (0–9 s):** stärkster Gegensatz der Biografie („krönte sich selbst – starb als Gefangener“).
2. **Herkunft:** Ort, Jahr, Familie, Prägung (Karte).
3. **Aufstieg:** Wendepunkte mit Datumskarten.
4. **Herrschaft:** Leistungen *und* Repression (Infokarten, Karte, Zeitleiste).
5. **Wendepunkt:** der entscheidende Fehler, mit Verlusten als Schätzung.
6. **Ende:** Sturz, Tod, historische Einordnung, Mythos-Check, Teaser zur nächsten Folge.

## 4. Visuelle Sprache

- Echtzeit-3D (Three.js) mit ACES-Tonemapping, Bloom, Farbgrading pro Szene (warm = Aufstieg, entsättigt/kalt = Russland, Sepia = Exil).
- Figuren: gemeinsames Rig mit fester Proportion; Napoleon behält Gesicht, Frisur und Farbcode (blaue Uniform, später grauer Mantel und Zweispitz) in allen Lebensphasen.
- Kamerafahrten mit leichtem Handkamera-Rauschen, keine statischen Folien.
- Karten: echte Küstenlinien (Natural Earth über world-atlas), keine modernen Grenzen.
- Text: groß, fett, weiß mit dunkler Kontur; Jahreszahlen und Schlüsselbegriffe in Gold.

## 5. Ton

- Erzähler: deutsche KI-Stimme (Cartesia „Sebastian – Orator“), ruhig und dokumentarisch.
- Musik: prozedural komponiert (d-Moll, Streicher, Blech, Pauken, Orgel, Klavier) und unter der Stimme automatisch abgesenkt (Ducking).
- Effekte dezent: Atmos (Wind, Meer, Menge, Regen, Feuer), Karten-Pops, Stempel, Übergangs-Whooshes.
- Master: ca. −14 LUFS, Spitzen max. −1 dBTP.

## 6. Technische Pipeline

`assets/` (Engine, Figuren, Sets, Karte, Ton) → `folge_XX/episode.js` (Shots) → `render.mjs` (Headless-Chromium → ffmpeg) → `mix.py` (Ton) → `export.sh` (Endmontage). Details in `status.md`.

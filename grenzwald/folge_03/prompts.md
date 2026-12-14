# Folge 3 – Bild- und Stimm-Prompts

Alle Bilder sind im Code gezeichnet (`lib/hero.js` mit `LENA` und `GUARD`, `lib/wald.js`, `lib/kompass.js`, `folge_03/episode.js`). Die Prompts sind Vorlagen für einen späteren Nachbau mit Bild- oder Video-Tools. Dann immer `charaktere.png`, `kompass.png`, `lena.png`, `waechter.png` und `welt.png` als Referenz mitgeben.

**Stil-Präfix:** 2D cartoon illustration, flat colors, thick dark-brown outlines, soft paper texture, light film grain, vertical 9:16, no 3D, no anime

**Wächter:** figure in a grey coverall with hood, smooth blank white oval mask with NO facial features, dark gloves, black boots, small round badge with a tree logo on the chest, holding a softly glowing white-blue light stick

**Lena:** young woman mid-20s, black chin-length bob with side-swept bangs, small pale scar through her right eyebrow, green eyes, olive field jacket with chest pockets, black trousers, brown boots, brown leather quiver with white-fletched arrows, wooden recurve bow, left wristband wrapped in grey tape

## Schlüssel-Einstellungen
1. scared young man in a yellow hoodie sitting at a misty riverbank, in the background a masked grey figure standing in the fog
2. close-up of a smooth blank white mask inside a grey hood, cold morning light, unsettling
3. the young man running uphill through a pine forest, a grey-white limping wolfdog with blue bandana behind him
4. old wooden fence posts with three rows of barbed wire across the forest floor, fog behind
5. close-up: arm in a yellow sleeve sliding under barbed wire, a barb tearing the sleeve, red scratch
6. close-up: forearm wrapped in a cream fabric strip tied with a white cord, blood seeping through
7. abandoned forest camp: two torn tents, smoking stone fire pit, tree stump in a clearing
8. top-down: tree stump with three cut-open orange wristbands numbered 04, 05, 06
9. arrow stuck in a tree trunk right next to the frightened young man's head
10. the young woman drawing her bow among ferns, aiming, determined expression

## Stimmen
- Erzähler: `{"model":"sonic-3.5","voice":"b7187e84-fe22-4344-ba4a-bc013fcb533e","speed":0.9,"intent":{"language":"de"},"constraints":{"allowedProviders":{"tts":["cartesia"]}}}`
- Lena: `{"model":"sonic-3.5","voice":"38aabb6a-f52b-4fb0-a3d1-988518f4dc06","speed":0.85,"intent":{"language":"de"},"constraints":{"allowedProviders":{"tts":["cartesia"]}}}`

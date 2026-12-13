# Folge 2 – Bild- und Stimm-Prompts

Alle Bilder sind im Code gezeichnet (`lib/kompass.js`, `lib/wald.js`, `lib/helfer.js`, `folge_02/episode.js`). Ein externer Bildgenerator wurde nicht benutzt. Die Prompts sind Vorlagen für einen späteren Nachbau mit Bild- oder Video-Tools. Dann immer `charaktere.png`, `kompass.png` und `welt.png` als Referenz mitgeben.

**Stil-Präfix:** 2D cartoon illustration, flat colors, thick dark-brown outlines, soft paper texture, light film grain, vertical 9:16, no 3D, no anime

**Kompass:** grey-and-white wolfdog, amber eyes, white muzzle, chest and paws, LEFT ear folded forward, right ear upright, blue bandana with white dots and an empty metal ring (no tag), limping on the left front leg

## Schlüssel-Einstellungen
1. foggy pine forest at dawn, carved words on tree bark "TRAU NIEMANDEM. FOLGE DEM FLUSS. – 7"
2. wide fast cold river with mossy rocks and white foam, the hero seen from behind on a muddy bank, morning haze
3. close-up: hand holding a water bottle under flowing water, air bubbles
4. wolfdog lying between tree roots on a muddy riverbank, sad eyes, front paw caught in a steel leg-hold trap
5. top-down close-up: two hands in yellow sleeves pressing down the spring levers of a steel trap, jaws opening
6. the hero sitting on the bank, the wolfdog resting its head on his knee, warm light rays
7. macro: muddy steel trap base plate, a thumb rubbing away mud to reveal a stamped circle logo with a pine tree
8. muddy ground with deep fresh boot prints with coarse tread, filled with water
9. low angle: a grey coverall leg with a black boot stepping on a branch that snaps, the hero and the growling dog small in the background

## Stimme
Speko `audio.synthesize`: `{"model":"sonic-3.5","voice":"b7187e84-fe22-4344-ba4a-bc013fcb533e","speed":0.9,"intent":{"language":"de"},"constraints":{"allowedProviders":{"tts":["cartesia"]}}}`, ganzer Text in einem Take.

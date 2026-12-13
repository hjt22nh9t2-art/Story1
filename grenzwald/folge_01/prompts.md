# Folge 1 – Bild- und Stimm-Prompts

Alle Bilder dieser Folge sind **im Code gezeichnet** (2D-Canvas, `lib/hero.js`, `lib/wald.js`, `folge_01/episode.js`). Es wurde kein externer Bildgenerator benutzt. Die Prompts unten beschreiben dieselben Motive als Vorlage, falls einzelne Einstellungen später mit einem Bild- oder Video-Tool nachgebaut werden sollen. Dann immer `charaktere.png` und `welt.png` als Referenzbild mitgeben.

## Stil-Präfix (immer gleich)
> 2D cartoon illustration, flat colors, thick dark-brown outlines, soft paper texture, light film grain, vertical 9:16, no 3D, no anime

## Figur „DU / Nummer 07“
> young man late 20s, round face, big brown eyes, short spiky brown hair (many sharp spikes), yellow hoodie with white drawstrings and kangaroo pocket, dark blue jeans, white sneakers, red backpack, orange rubber wristband with "07" on his LEFT wrist

## Schlüssel-Einstellungen
1. *Hook:* extreme close-up, young man's face lying on mossy forest floor with autumn leaves, eyes slowly opening, confused, morning light rays
2. *Armband:* close-up of a raised fist, orange seamless wristband with "07" embossed, misty pine forest behind, shallow depth of field
3. *Handy:* POV, two hands holding a smartphone with cracked screen, lock screen "06:12, Freitag 17. Oktober", calendar 14–17 with 15 and 16 crossed out in red
4. *Flatlay:* top-down view on moss: open red backpack, water bottle, two purple nut bars, green lighter, coiled rope
5. *Schild:* white metal warning sign with red header "SPERRZONE", big text "VERLASSEN VERBOTEN", small "LUMEN STIFTUNG · AREAL 7", red circle logo with white pine tree
6. *Zaun:* wide shot from behind the hero, the sign faces him, behind it a tall chain-link fence with barbed wire, endless forest beyond, late afternoon haze
7. *Lagerfeuer:* night forest, deep blue, small campfire, hero sitting and eating a bar, warm firelight on his face
8. *Drohne:* black quadcopter with ONE glowing red eye and red-white logo, hovering in a dark tree canopy, red scan beam
9. *Inschrift:* tree bark close-up, carved handwriting "TRAU NIEMANDEM. FOLGE DEM FLUSS. – 7", pale wood inside the cuts, morning fog

## Stimmen (Speko `audio.synthesize`)
- Erzähler: `{"provider":"cartesia","model":"sonic-3.5","voice":"b7187e84-fe22-4344-ba4a-bc013fcb533e","language":"de","speed":0.9}`, ganzer Text in einem Take, nur Klartext
- Drohne: Soniox „Daniel“ (`tts-rt-v1`), Text „Nummer sieben. Aktiv.“, danach `wald_sfx.robot()`

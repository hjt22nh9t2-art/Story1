# Animationsprompts (optional: Neu-Rendern mit einem externen KI-Videotool)

Das Video in `insel_video_01.mp4` ist **komplett fertig** und wurde ohne externes Tool erzeugt (Code-Animation, siehe `../README.md`).
Diese Prompts brauchst du nur, wenn du einzelne Szenen zusätzlich mit einem Bild-zu-Video-Tool neu generieren willst, zum Beispiel mit **Kling, Runway Gen-4, Hailuo/MiniMax oder Pika**.

**So bleibt die Figur gleich:** In jeder Szene `../charakterblatt.png` als Referenzbild (Character Reference / Start Frame) hochladen. Als Startbild eignet sich ein Standbild der jeweiligen Szene aus dem fertigen Video, z. B. `ffmpeg -ss 12.0 -i insel_video_01.mp4 -frames:v 1 szene07.png`. Jede Szene als Clip mit 3–5 s, 9:16 erzeugen und im Schnittprogramm auf die Zeiten der Szenenliste (`skript.md`) legen. Ton und Untertitel liegen bereits im fertigen Video.

## Stil-Präfix (vor jeden Prompt setzen)
```
2D hand-drawn cartoon animation, flat colors with subtle paper texture, clean dark-brown outlines, expressive faces,
vertical 9:16, cinematic camera. Main character: young man, brown messy spiky hair, round friendly face, big eyes,
bright yellow hoodie with white drawstrings and front pocket, dark blue jeans, white sneakers — identical in every shot.
Old man: long white beard, wild white hair, tanned skin, torn beige shirt with a patch, brown shorts, barefoot.
No 3D, no anime, no realism, no text.
```

## Prompts pro Szene
| # | Prompt (nach dem Präfix) | Kamera |
|---|---|---|
| 1 | extreme close-up of the young man lying with his cheek on wet sand, sea foam washing in, his eyes slowly open, confused | slow zoom out |
| 2 | wide shot of a tropical beach, he sits up in the sand and looks left and right, palm trees swaying | slight pan |
| 3 | edge of a dark jungle, a shadowy human figure half hidden behind bushes, two eyes glint for a moment | slow push in |
| 4 | from behind, he stands alone on the beach facing an endless ocean, small island on the horizon | slow push in |
| 6 | medium shot, he shrugs with empty hands, worried face, beach background | static, slight drift |
| 7 | from behind, he stands on a rock in the ocean, waves splashing around | fast pull back to reveal endless sea |
| 8 | close-up, sweating, exhausted, dry lips, harsh sun, heat shimmer | slow push in |
| 9 | close-up of cupped hands scooping sea water, water drips through fingers | static |
| 10 | low angle, he climbs up a tall palm tree towards coconuts | tilt up |
| 11 | close-up, hands smash a coconut onto a rock, it cracks open, coconut water splashes | static, impact shake |
| 12 | he drinks from a coconut, eyes closed, relieved, warm backlight | slow push in |
| 13 | night beach, moonlight, he sits hugging his knees, shivering, breath clouds | slow push in |
| 14 | close-up of hands spinning a wooden stick on a wooden board (fire drill), fast motion | static, slight shake |
| 15 | close-up face, gritted teeth, sweat, determination, night | slight zoom |
| 16 | macro shot, smoke rises from the wooden board, an ember glows, a small flame appears | slow push in |
| 17 | night, he jumps with both arms up in joy next to a campfire, warm orange light | static |
| 18 | day, he stands proudly next to a small A-frame hut made of sticks and palm leaves | slow pan |
| 19 | night storm, lightning, heavy rain, the hut's palm leaves fly away, palm tree bends, he looks terrified | shaky |
| 20 | morning, from behind, he looks at the destroyed hut, shoulders slumped | slow pull back |
| 21 | he stands waist-deep in turquoise water with a wooden spear, stabs down, lifts a fish | static |
| 22 | aerial view of a small island at sunset, tiny campfire on the beach, birds flying | slow zoom in |
| 23 | side view, he walks along the beach, stops and looks down at the sand | tracking |
| 24 | top-down view of large bare footprints in the sand leading away | track along footprints |
| 25 | extreme close-up, shocked face, eyes wide, mouth open, speed lines | quick punch zoom |
| 26 | from behind, he follows footprints into a dense jungle, light rays through leaves | slow push in |
| 27 | abandoned camp in the jungle: ragged tarp between sticks, cold fire pit, fish bones | slow pan |
| 28 | close-up of a tree trunk covered with hundreds of carved tally marks | slow tilt up |
| 29 | he stands in front of the tally-mark tree, looking up, worried | pull back |
| 30 | night campfire, a fish on a stick suddenly disappears, he turns his head in shock | static |
| 31 | pitch black jungle, two glowing yellow eyes open between the trees and blink | very slow push in |
| 32 | day, jungle, he bends a young tree and ties a rope to build a net trap | static |
| 33 | misty morning, a net hangs from a tree with a dark figure inside, he approaches from behind | slow push in |
| 34 | the old man sits trapped inside the hanging net, frightened | static |
| 35 | close-up of the old man behind net ropes, wide eyes, whispering, a tear runs down | slow push in |
| 36 | night beach, both sit at a campfire, the old man talks, the young man listens | static |
| 37 | close-up, old man smiles with tears, a hand in a yellow sleeve rests on his shoulder | slow push in |
| 38 | side view, sunset, both carry heavy logs up a grassy hill | tracking |
| 39 | from behind on the hilltop, both look at a tiny ship on the horizon, he points | zoom towards ship |
| 40 | huge signal bonfire ignites on the hill, thick smoke column, both step back | static, shake |
| 41 | a white and blue ship turns towards the island, bow wave, horn | slow push in |
| 42 | both jump and cheer in front of the fire, arms up | static |
| 43 | morning, both sit in an orange rescue boat on the sea, happy | slow pan |
| 44 | from behind, he looks back at the island from the boat | slow push in |
| 45 | beach, fresh wet bare footprints lead from the water into the jungle | slow push in |
| 46 | in the boat, he turns his head and sees the old man sitting right next to him, smiling strangely | push in |
| 47 | dusk, island far away, a dark silhouette stands on the beach with two tiny glowing eyes | very slow zoom |

(Szene 5 ist eine Texttafel und braucht keinen Prompt.)

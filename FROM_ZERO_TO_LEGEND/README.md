# FROM ZERO TO LEGEND – production pipeline

Animated 9:16 life stories (TikTok/Reels, 75–90 s, 1080×1920, 30 fps). One folder per person:

```
FROM_ZERO_TO_LEGEND/
  engine/                 shared engine for all episodes
    render.mjs            headless renderer (Three.js 0.170 + Chromium/SwiftShader), resumable in 60-frame blocks
    engine.js             look (ACES, bloom, depth of field, teal & orange grade, vignette), subtitles, lower thirds, counters, logo
    character.js          parametric 3D characters: head from profile curves + facial features, morph targets (smile/open/sad),
                          eyes with iris + gloss, hairstyles (quiff, curls, curls with light tips, bun …), kits with number/name,
                          skeleton with poses (walk, run, dribble, Siu, trophy lift, crying, pointing to the sky …)
    sets.js               sky, ocean, island town, alley, interiors, pitch, stadium, tunnel, locker room, studio, aeroplane, particles
    sound/sfx.py          procedural sound effects; sound/music.py: procedural score (piano, strings, brass, choir, drums)
    contact.py            contact sheet of the test stills
  CRISTIANO_RONALDO/
    research/research.md            facts + sources
    script/voiceover_en.txt         voice-over (English)  ·  script/shotlist.md  shot list
    character_design/cr7.js         character sheet (all age stages) + character_sheet_v1.png
    audio/                          take2_charon.wav (voice), voice_prep.py, voice_final.wav, mix.py, mix.wav
    subtitles/                      words.json (word timestamps), CRISTIANO_RONALDO_EN.srt
    scenes/episode.js               all shots
    final_video/                    CRISTIANO_RONALDO_LIFE_STORY_FINAL.mp4, cover.png, caption.txt
  MICHAEL_JACKSON/                  same structure; style "cinematic silhouette" (see script/shotlist.md)
    character_design/mj.js          eras (kid5 … late), afro/long hair, fedora, white glove, socks, costume textures
```
`engine/stage.js`: stage, light beams (beamSpot), crowd (instanced, lighters), arena seating, flashes, snow/rain, haze.

## Style lesson (from episode 1)
Procedural faces look like toy figures in close-up. Since episode 2: faces never in close-up – recognisability
through silhouette, hair, costume, props and movement, lit like a concert film (backlight, haze, beams).
Truly photorealistic faces need an AI video/image model (e.g. Google Veo/Imagen via a Gemini API key) – see the final report.

## Producing an episode
```bash
cd FROM_ZERO_TO_LEGEND && npm i
# 1. Voice: Speko audio.synthesize (Google Gemini TTS "Charon", style direction as documentary narrator)
#    then audio.transcribe with word_timestamps -> audio/words_take2_raw.json
python3 CRISTIANO_RONALDO/audio/voice_prep.py        # shorten pauses, tempo x1.07, timestamps -> subtitles/
# 2. Test stills / character sheet
node engine/render.mjs CRISTIANO_RONALDO/scenes --stills 2,5.6,11.5
node engine/render.mjs CRISTIANO_RONALDO/character_design --call renderSheet --png sheet.png
python3 engine/contact.py CRISTIANO_RONALDO/scenes/roh/stills contact.png
# 3. Render (~2 h on 4 CPU cores), mix, export
node engine/render.mjs CRISTIANO_RONALDO/scenes --workers 3 --from 0 --to 89
python3 CRISTIANO_RONALDO/audio/mix.py
bash CRISTIANO_RONALDO/export.sh
node engine/render.mjs CRISTIANO_RONALDO/scenes --call renderCover --png CRISTIANO_RONALDO/final_video/cover.png
```

## Voice
- Speko → Google `gemini-3.8-flash-tts`, voice **Charon**, `intent.language = "en"`, style direction in `instructions`
  (cinematic documentary narrator, ~165 wpm). ElevenLabs is locked in the Speko workspace until the first top-up (≥ 5 USD).
- Speak the whole text in ONE take (consistent voice), then cut and time it via word timestamps.

## Rules
- Facts only with several sources (see `research/`); no made-up quotes.
- No club crests, sponsors or brand logos – colours and shirt number only.
- Music/sound: generated entirely procedurally (no third-party samples) → no licensing problems.
- Safe areas: subtitles centred at y≈1330, keep 330 px free at the bottom and 140 px on the right (TikTok UI).

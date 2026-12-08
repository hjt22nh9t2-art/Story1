# Lizenzen & Rechte – Little Wonder World

Alle Bestandteile sind entweder selbst erstellt oder ausdrücklich kommerziell nutzbar.

| Bestandteil | Herkunft | Lizenz | Kommerziell |
|---|---|---|---|
| Figuren Milo und Baby-Drache, Welt, Animation | selbst programmiert (Three.js-Code in `src/`, `story_001/`) | eigenes Werk | ✅ |
| Musik | selbst komponiert, prozedural erzeugt (`tools/sound.py → music()`) | eigenes Werk | ✅ |
| Soundeffekte | prozedural synthetisiert (`tools/sound.py`), keine Samples | eigenes Werk | ✅ |
| Stimme Erzähler DE | Piper-Stimme `de-thorsten-low`, Datensatz Thorsten-Voice | CC0 | ✅ |
| Stimme Milo + Drache DE | Piper-Stimme `de-kerstin-low` (Tonhöhe verschoben), Datensatz dataset-voice-kerstin | CC0 | ✅ |
| Stimmen EN (Erzähler: Sprecher 20, Milo + Drache: Sprecher 250, Tonhöhe verschoben) | Piper-Stimme `en-us-libritts-high`, Datensatz LibriTTS (openslr.org/60) | CC BY 4.0 | ✅ mit Namensnennung (siehe unten) |
| TTS-Software | piper-tts 1.9.0 (OHF-Voice/piper1-gpl) | GPL-3.0 | ✅ (die erzeugten Audiodateien fallen nicht unter die GPL) |
| Figur Pip, Seifenblasen, Video 2 (`story_002/`) | selbst programmiert | eigenes Werk | ✅ |
| Figur Luna, Baumstumpf mit Nest, Video 3 (`story_003/`) | selbst programmiert | eigenes Werk | ✅ |
| Stimmen EN Video 2 (Erzähler: `af_heart`, Milo: `af_bella`, Tonhöhe +15 %) | Kokoro-82M (hexgrad), Modelldateien über kokoro-onnx-Releases | Apache-2.0 | ✅ (keine Namensnennung im Video nötig) |
| TTS-Software Video 2 | kokoro-onnx 0.6.1 (MIT); Phonemisierung über espeak-ng (GPL-3.0, nur Werkzeug) | MIT / GPL-3.0 | ✅ (erzeugte Audiodateien sind frei) |
| Pip-Laute (Jaulen, Hecheln, Schlecken) | prozedural synthetisiert | eigenes Werk | ✅ |
| 3D-Bibliothek | three.js 0.170 | MIT | ✅ |
| Schrift Untertitel | Baloo 2 ExtraBold (`fonts/`) | SIL Open Font License 1.1 | ✅ |

**Nicht verwendet, weil nicht kommerziell freigegeben:** `en-us-lessac` (Blizzard-Lizenz), `de-pavoque` (CC BY-NC-SA), M-AILABS-Stimmen (eva_k, karlsson, ramona; Lizenz unklar).

**Pflicht-Namensnennung für LibriTTS (CC BY 4.0), z. B. in der Kanal-Info oder Videobeschreibung:**
„English voices: Piper TTS model trained on LibriTTS (Zen et al., 2019), CC BY 4.0.“


**Hinweis:** Die LibriTTS-Namensnennung gilt nur für Video 1 (EN). Video 2 nutzt Kokoro (Apache-2.0) – keine Pflicht-Namensnennung.

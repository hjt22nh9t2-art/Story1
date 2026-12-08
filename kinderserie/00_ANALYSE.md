# Phase 0 – Anforderungsanalyse, Architektur, APIs & Kosten

Stand: 08.12.2026. Noch keine Implementierung. Dieses Dokument ist die Entscheidungsgrundlage für Phase 1–5.

## 1. Was im Projekt schon da ist

- `serie/` enthält die Mystery-Serie „Der Leuchtturm von Nebelsand“ (4 von 10 Teilen fertig): ein eigener Three.js-Renderer (headless Chromium, SwiftShader, ohne GPU), prozedurale Soundeffekte (`sfx.py`), FFmpeg-Export, Untertitel mit Wortzeiten.
- **Geprüft und funktionsfähig:** Sprachausgabe über **Speko → ElevenLabs** (`audio.synthesize`, Modell `eleven_v3_conversational`) und Wortzeiten über `audio.transcribe`. Beides wird schon produktiv genutzt.
- **Nicht vorhanden:** Schlüssel für Bild- oder Video-KI, eine GPU, Blender, ein YouTube-API-Zugang.
- Bewertung: Der Three.js-Ansatz reicht für den stilisierten Nebel-Look. Für **„hochwertigen 3D-Cartoon mit natürlicher Mimik“** reicht er nicht: Ohne riggende Animatoren und ohne GPU entsteht damit keine Pixar-ähnliche Figurenanimation. Wiederverwendbar sind aber Untertitel-Engine, Ton-Mix, Mastering, Export und die Speko-Anbindung.

## 2. Realitätscheck der Ziele

| Ziel | Einschätzung |
|---|---|
| 1.000 Abos + 10 Mio. Shorts-Aufrufe in 90 Tagen | Erreichbar nur mit echten Hits (einzelne Shorts mit 1–5 Mio.). Planbar sind Qualität und Taktung, nicht die Viralität. |
| Einnahmen | Shorts-RPM liegt grob im Bereich weniger Cent pro 1.000 Aufrufe. Bei „Made for Kids“ ist er eher niedriger (keine personalisierte Werbung). 10 Mio. Aufrufe bringen eher drei- als fünfstellige Beträge. Die Marke, längere Videos und Lizenzen sind der langfristige Hebel. |
| Massenproduktion | Ist seit der Klarstellung der „Inauthentic Content“-Regel (Juli 2025/2026) **das Hauptrisiko**. Genannt werden ausdrücklich Vorlagen-Storys und Figuren, die immer wieder in dieselbe Situation geraten. Darum lieber 3–5 starke Shorts pro Woche als 3 pro Tag. |

## 3. Architektur-Optionen für die Animation

| Option | Qualität | Konsistenz | Automatisierbar | Kosten/Video | Fazit |
|---|---|---|---|---|---|
| A. Echtes 3D (Blender-Rigs, eigene Modelle) | sehr hoch | perfekt | ja, sobald Rigs da sind | gering, aber GPU nötig | Braucht Modellierer/Animator und Wochen bis Monate Vorlauf. Option für Stufe 2 der Marke. |
| B. Text-zu-Video direkt | hoch | schwach | ja | mittel | Figuren „driften“, daher ungeeignet |
| **C. Hybrid: Referenz-Bibliothek → Keyframes → Bild/Referenz-zu-Video** | hoch | **gut** | ja | 10–35 $ | **Empfehlung** |

**Empfohlener Ablauf (Option C):**
1. **Charakter-Master:** Pro Figur ein festes Referenz-Set: Turnaround (vorn, ¾, seitlich, hinten), 6 Emotionen, Farbwerte, Silhouette. Einmal erzeugen, von dir freigeben lassen, danach eingefroren.
2. **Keyframe pro Shot:** Ein Bildmodell mit Mehrfach-Referenzen setzt Figur, Ort und Pose (z. B. Nano Banana Pro, FLUX Kontext, Runway Gen-4 Image).
3. **Animation:** Bild-zu-Video bzw. Referenz-zu-Video (Kling „Elements“, Seedance 2.x Reference, Veo 3.1 Reference, Vidu Q3). Startbild ist der Keyframe, die Figuren-Referenzen kommen zusätzlich dazu. Clips von 4–8 s.
4. **Stimmen:** ElevenLabs über Speko (läuft schon). Eine feste Voice-ID pro Figur.
5. **Lippensynchronität:** Dialog möglichst in Nahaufnahmen. Entweder Modelle mit nativer Lippensynchronität oder ein Lipsync-Durchgang. Ein Erzähler und visuelle Komik sparen Kosten und Fehlerquellen.
6. **Schnitt:** FFmpeg mit der vorhandenen Untertitel- und Mix-Technik aus `serie/`.

**Anbieter-Abstraktion:** ein Python-Interface pro Gattung (`ImageProvider`, `VideoProvider`, `VoiceProvider`, `LLMProvider`). Als Start empfehle ich **fal.ai** als Aggregator: ein Schlüssel für viele Modelle, das Modell lässt sich per Konfiguration wechseln. Direkte Adapter (Kling, Google, Runway) lassen sich später ergänzen. Welche Endpunkte und Parameter tatsächlich funktionieren, wird erst in Phase 2 mit echtem Schlüssel getestet. Bis dahin ist nichts davon als „funktionierend“ zu betrachten.

## 4. Benötigte Dienste & Zugangsdaten

| Zweck | Dienst | Status | Variable |
|---|---|---|---|
| Story, Dialog, Prompts, Vision-QC | Anthropic Claude API | fehlt (in dieser Session kann ich das selbst übernehmen; für Automatisierung außerhalb der Session nötig) | `ANTHROPIC_API_KEY` |
| Bilder + Video | fal.ai (alternativ: Kling/Google/Runway direkt) | **fehlt** | `FAL_KEY` |
| Stimmen + Transkription | Speko → ElevenLabs | **verbunden, getestet** | (MCP / `SPEKO_API_KEY` für Skripte) |
| Musik | eigene Produktion, prozedural oder lizenzierte Bibliothek mit Lizenznachweis | offen | – |
| Upload (erst nach Freigabe) | YouTube Data API v3 (OAuth) | später | `YT_CLIENT_SECRET` |

Hinweis YouTube-API: Uploads aus nicht verifizierten API-Projekten bleiben „privat“, bis Google das Projekt geprüft hat. Für uns passt das, denn veröffentlicht wird ohnehin nur nach deiner Freigabe.

## 5. Kosten pro fertigem Short (≈ 45 s, 10–14 Shots)

Preise laut Drittquellen von Ende November 2026. Sie müssen vor dem Einsatz auf den Preisseiten der Anbieter geprüft werden.

| Posten | Annahme | Kosten |
|---|---|---|
| Keyframes | 14 Shots × 3 Varianten × 0,04–0,15 $ | 2–6 $ |
| Video | 45 s × Ausschussfaktor 2 = 90 s × 0,08–0,30 $/s | 7–27 $ |
| Premium-Video (1080p Top-Modell) | 90 s × 0,40–0,68 $/s | 36–61 $ |
| Stimmen | ca. 600–1.000 Zeichen | < 1 $ |
| LLM (Story, Prompts, QC) | | 0,20–1 $ |
| **Summe Standard** | | **≈ 10–35 $** |
| Einmalig: Charakter-Master + Welt | | ≈ 20–60 $ |

Bei 4 Shorts pro Woche sind das etwa 160–560 $ im Monat. Das Kostenrisiko liegt fast nur im Video-Ausschuss. Deshalb prüft die QC jeden Keyframe **vor** dem teuren Video-Schritt.

## 6. Qualitätskontrolle (automatisch + manuell)

- Format: `ffprobe` (1080×1920, 25–55 s, H.264/AAC, 30 fps)
- Ton: EBU R128 (≈ −14 LUFS, ≤ −1 dBTP), Clipping, Stille
- Verständlichkeit: Ton per STT zurück in Text und mit dem Skript vergleichen. Dasselbe für Untertitel gegen Dialog (Wortfehlerquote).
- Figurenkonsistenz: Bild-Embedding-Ähnlichkeit (z. B. DINOv2/CLIP) gegen das Master-Set, zusätzlich eine Vision-Prüfung durch ein LLM (Farben, Kleidung, Merkmale)
- Animationsfehler: Stichproben-Frames per Vision-LLM (Extra-Finger, Gesichter, Morphing). Wird ein Shot markiert, wird er neu generiert.
- Story: Checkliste Hook ≤ 2 s, Problem, Wendung, Auflösung. Ähnlichkeitsprüfung gegen alle bisherigen Storys (Embedding).
- Rechte: Jede Musik- und SFX-Datei braucht einen Lizenzeintrag in der Datenbank. Ohne Eintrag gibt es keinen Export.
- **Freigabe-Gate:** Status `freigegeben` setzt nur du im Dashboard. Ohne ihn ist kein Upload möglich.

## 7. YouTube-Richtlinien im System verankert

- Story-Generator mit „Ideenraum“ (Ort × Konflikt × Thema × Wendung) und einem Duplikat-Filter. Jede Story bekommt eine menschliche Freigabe.
- Zielgruppe ehrlich einstellen: Richtet sich der Inhalt vor allem an Kinder, muss „Made for Kids“ gesetzt werden (COPPA). Folgen: keine Kommentare, keine personalisierte Werbung.
- KI-Kennzeichnung: Die Pflicht zielt vor allem auf realistisch wirkende Inhalte. Bei offensichtlichem Cartoon ist sie meist nicht vorgeschrieben. Das System schlägt die Einstellung pro Video vor, die Entscheidung bleibt bei dir.
- Keine fremden Figuren, Stimmen oder Musik. Prompts enthalten keine Markennamen und keine „im Stil von <Kanal>“-Formulierungen.

## 8. Vorgeschlagene Struktur (wird erst ab Phase 2/3 angelegt)

```
kinderserie/
  bibel/            Welt, Figuren, Orte, Stilregeln (Markdown + YAML)
  bibliothek/       freigegebene Referenzbilder je Figur/Ort
  pipeline/         story · szenen · bild · video · stimme · schnitt · publish · qc
  providers/        austauschbare Adapter (fal, kling, google, speko, anthropic)
  episoden/<id>/    story.json, shots/, audio/, final.mp4, meta.json, cover.png
  dashboard/        FastAPI + einfache Web-Oberfläche
  data/studio.db    SQLite: Figuren, Storys, Shots, Kosten, Status, Statistiken
  .env.example      nur Variablennamen, keine Schlüssel
```

## 9. Phasenplan

1. **Welt + Figuren:** Bibel, Charakterblätter, Master-Referenzbilder → deine Freigabe
2. **Prototyp:** 1 Short vollständig, dazu ein Anbieter-Vergleich (derselbe Shot mit 2–3 Videomodellen, Konsistenz und Kosten gemessen)
3. **Pipeline:** Module A–F, Kosten-Logging, QC
4. **Dashboard:** Storys, Produktion, Freigabe, Archiv, Kosten, Statistiken
5. **Optimierung:** Ausschuss senken, günstigere Modelle für einfache Shots, Vorlagen für Kamera und Licht

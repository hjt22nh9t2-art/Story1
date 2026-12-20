"""Erzeugt QUELLEN_LIZENZEN.md und den Bildnachweis-Block für die Caption aus assets/fotos/fotos.json."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(HERE, 'assets', 'fotos', 'fotos.json')))
SZENE = {'portrait': 'Titel „Phil Taylor“ (0:07)', 'bristow': 'Mentor Eric Bristow (0:13)', 'oche': '„8 WM-Titel in Folge“ (0:32)',
         'heute': 'Comeback November 2026 (0:46)', 'littler': 'Luke Littler (0:51)', 'london': 'Schlussfrage (0:56)'}
L = ['# Quellen- und Lizenzübersicht – Phil Taylor', '', 'Stand: 20.12.2026 · automatisch erzeugt aus `assets/fotos/fotos.json` (`python3 lizenzen.py`)', '',
     '## Bildmaterial (Originalfotos)', '',
     '| Szene | Datei | Beschreibung | Urheber / Nachweis (so im Bild eingeblendet) | Lizenz | Quelle |', '|---|---|---|---|---|---|']
for k, f in F.items():
    import re; lic = re.search(r'CC[ -]BY[^,|]*|CC0|gemeinfrei', f['nachweis']).group(0).strip()
    L.append(f"| {SZENE.get(k, k)} | `{f['datei']}` | {f.get('beschreibung', '')} | {f['nachweis']} | {lic} | [Commons]({f['quelle']}) |")
L += ['', '**Bearbeitung:** Alle Fotos wurden zugeschnitten, rot-schwarz eingefärbt (Duotone), animiert (Zoom/Schwenk) und mit Text überlagert. '
      'CC BY-SA-Material: Die bearbeiteten Fassungen stehen unter derselben Lizenz (CC BY-SA 3.0 DE / 4.0).', '',
      '**Lizenztexte:** CC BY 2.0: https://creativecommons.org/licenses/by/2.0/ · CC BY 3.0 DE: https://creativecommons.org/licenses/by/3.0/de/ · '
      'CC BY 4.0: https://creativecommons.org/licenses/by/4.0/ · CC BY-SA 3.0 DE: https://creativecommons.org/licenses/by-sa/3.0/de/ · '
      'CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/', '',
      '## Weiteres Material', '',
      '| Element | Herkunft | Lizenz |', '|---|---|---|',
            '| Dartscheibe, Flaschenöfen-Silhouetten, Anzeigetafeln, Diagramme, Übergänge | eigene Motion Graphics (render.py) | eigenes Werk |',
      '| Schriften | Anton, Barlow Condensed, JetBrains Mono (Google Fonts) | SIL Open Font License |',
      '| Musik und Soundeffekte | prozedural synthetisiert (serie/assets/sound/sfx.py) | eigenes Werk, keine Fremd-Samples |',
      '| Sprecherstimme | Speko → Cartesia sonic-3.5, deutsche Stimme (KI-Stimme) | kommerziell nutzbar laut Anbieter; als KI gekennzeichnet |', '',
      '## Bewusst NICHT verwendet', '',
      '- Keine KI-generierten Bilder oder Videos von Phil Taylor oder anderen realen Personen.',
      '- Kein TV-Material von Sky Sports, ITV, BBC oder DAZN und keine PDC-Bilder: öffentlich abrufbar, aber nicht frei lizenziert.',
      '- Keine Verbands- oder Sponsorenlogos als Grafik; die Dartscheibe ist eine eigene, stilisierte Zeichnung.', '',
      '## Textquellen (Faktencheck)', '',
      '- Sky Sports: „Phil Taylor: I owed everything to Eric Bristow“ – https://www.skysports.com/darts/news/12288/11320345/phil-taylor-i-owed-everything-to-eric-bristow',
      '- William Hill News: Taylors Aufstieg (Fabrikjob, 52 £/Woche, Darlehen Bristow) – https://news.williamhill.com/darts/phil-taylor-meteoric-rise-darts-superstar/',
      '- DartsNews: WM-Finale 1990, Taylor – Bristow 6:1 – https://dartsnews.com/bdo/throwback-video-taylor-wins-first-of-sixteen-world-titles-with-victory-over-bristow-in-1990-final',
      '- PDC: „25 Years On – The Split“ (1993, 16 Spieler, WDC) – https://pdc.tv/node/7492',
      '- Sky Sports: „Taylor makes history“ (zwei Neun-Darter, Premier-League-Finale 24.05.2010) – https://www.skysports.com/more-sports/news/6170991/taylor-makes-history',
      '- RTÉ Sport, 06.03.2001: Verurteilung wegen „indecent assault“ an zwei weiblichen Fans – https://www.rte.ie/sport/2001/0306/154626-darts/',
      '- Sky Sports: Rob Cross schlägt Taylor 7:2 (WM-Finale 01.01.2018) – https://www.skysports.com/darts/news/12288/11192183/rob-cross-beats-phil-taylor-7-2-to-win-world-darts-championship',
      '- Sky Sports, 26.11.2026: Taylor/Lewis verlieren alle fünf Spiele (MODUS International Pairs) – https://www.skysports.com/news/13616906/phil-taylor-and-adrian-lewis-suffer-five-straight-defeats-at-modus-super-series-international-pairs',
      '- Sky Sports, 03.01.2026: Littler verteidigt WM-Titel gegen Gian van Veen – https://www.skysports.com/darts/news/12288/13489993/world-darts-championship-2026-luke-littler-thrashes-gian-van-veen-in-final-to-retain-title-at-alexandra-palace', '']
open(os.path.join(HERE, 'QUELLEN_LIZENZEN.md'), 'w').write('\n'.join(L))
cap = 'Bildnachweise: ' + ' | '.join(dict.fromkeys(f['nachweis'] for f in F.values())) + ' (Wikimedia Commons; bearbeitet)'
open(os.path.join(HERE, 'bildnachweise.txt'), 'w').write(cap + '\n')
print(cap)

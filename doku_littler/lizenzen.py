"""Erzeugt QUELLEN_LIZENZEN.md und den Bildnachweis-Block für die Caption aus assets/fotos/fotos.json."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(HERE, 'assets', 'fotos', 'fotos.json')))
SZENE = {'ally': 'Hook „Januar 2024“ (0:00)', 'jung': '„16 Jahre alt im WM-Finale“ (0:05)', 'portrait': 'Titel (0:09) + „Der nächste Phil Taylor?“ (0:49)',
         'board': '„Erste Pfeile mit 18 Monaten“ (0:10) – Symbolfoto', 'humphries': 'WM-Finale 2024 (0:16)', 'pl2024': 'Premier League 2024 (0:20)',
         'wurf1': '9-Darter, Wurfserie (0:22)', 'wurf2': '9-Darter, Wurfserie (0:22)', 'wurf3': '9-Darter, Wurfserie (0:22)', 'wurf4': '9-Darter, Wurfserie (0:22)',
         'wm25': 'Weltmeister 2025 (0:24)', 'trophy': 'Titelverteidigung 2026 (0:29)', 'boos': 'Buhrufe (0:34)', 'ernst': '„setzt ihm zu“ (0:38)',
         'talent': 'Meinung „Ausnahmetalent“ (0:40)', 'jubel': 'Meinung „zu provokant“ (0:40)', 'ally2': 'WM 2027 läuft (0:44)',
         'taylor': '„Der nächste Phil Taylor?“ (0:49)', 'druck': 'Schlussfrage (0:50)'}
L = ['# Quellen- und Lizenzübersicht – Luke Littler', '', 'Stand: 20.12.2026 · automatisch erzeugt aus `assets/fotos/fotos.json` (`python3 lizenzen.py`)', '',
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
            '| Anzeigetafel 4:7, Texteinblendungen, Übergänge | eigene Motion Graphics (render.py), keine KI-Bilder | eigenes Werk |',
      '| Schriften | Anton, Barlow Condensed, JetBrains Mono (Google Fonts) | SIL Open Font License |',
      '| Musik und Soundeffekte | prozedural synthetisiert (serie/assets/sound/sfx.py) | eigenes Werk, keine Fremd-Samples |',
      '| Sprecherstimme | Speko → Cartesia sonic-3.5, deutsche Stimme (KI-Stimme) | kommerziell nutzbar laut Anbieter; als KI gekennzeichnet |', '',
      '## Bewusst NICHT verwendet', '',
      '- Keine KI-generierten Bilder oder Videos. Alle 19 Bilder im Video sind echte Fotos bzw. Video-Standbilder mit freier Lizenz.',
      '- Kein TV-Material von Sky Sports, ITV, BBC oder DAZN und keine PDC-Bilder: öffentlich abrufbar, aber nicht frei lizenziert.',
      '- Keine Verbands- oder Sponsorenlogos als Grafik; Logos auf Trikots sind Teil der Originalfotos.', '',
      '## Textquellen (Faktencheck)', '',
      '- Sky Sports: WM-Finale 03.01.2024, Humphries schlägt Littler 7:4 – https://www.skysports.com/darts/news/12288/13041260/world-darts-championship-luke-littlers-dreams-ended-by-luke-humphries-in-sensational-final',
      '- Wikipedia: Luke Littler (geb. 21.01.2007; erste Pfeile mit 18 Monaten auf Magnetscheibe) – https://en.wikipedia.org/wiki/Luke_Littler',
      '- Sky Sports: Premier-League-Finale 2024, 9-Darter, 11:7 gegen Humphries – https://www.skysports.com/darts/news/12040/13141984/premier-league-darts-luke-littler-hits-nine-darter-on-way-to-victory-over-luke-humphries-in-final',
      '- ESPN: WM-Finale 2025, 7:3 gegen Van Gerwen, jüngster Weltmeister – https://africa.espn.com/darts/story/_/id/43274391/world-darts-championship-luke-littler-thrashes-michael-van-gerwen-first-title',
      '- PDC: Titelverteidigung 2026, erster Weltmeister mit 1 Mio. £ – https://www.pdc.tv/node/19552',
      '- ESPN: Titel, Preisgeld, Karriere – https://www.espn.com/darts/story/_/id/46685589/luke-littler-darts-titles-prize-money-career-history-pdc-world-darts-championship',
      '- Sky Sports: Littler nach der Titelverteidigung 2026 – https://www.skysports.com/darts/news/12040/13489996/luke-littler-on-special-feeling-of-going-back-to-back-at-world-darts-championship-my-name-is-on-that-short-list',
      '- ESPN: Warum Littler ausgebuht wird – https://africa.espn.com/darts/story/_/id/48511008/why-luke-littler-getting-booed-darts-fans-world-darts-championship-premier-league',
      '- Sky Sports: Buhrufe in Brighton – https://www.skysports.com/darts/news/12040/13529896/luke-littler-world-no-1-booed-in-brighton-was-his-premier-league-quarter-final-exit-a-knock-on-from-gian-van-veen-spat',
      '- Sky Sports: Buhrufe in Liverpool und Rotterdam – https://www.skysports.com/darts/news/12040/13535693/luke-littler-shrugs-off-boos-at-premier-league-in-liverpool-reaction-in-rotterdam-the-worst-i-have-experienced',
      '- ESPN: WM 2027, Auftakt 3:0 gegen Christian Kist – https://www.espn.com/darts/story/_/id/50754532/world-darts-championship-luke-littler-christian-kist', '']
open(os.path.join(HERE, 'QUELLEN_LIZENZEN.md'), 'w').write('\n'.join(L))
cap = 'Bildnachweise: ' + ' | '.join(dict.fromkeys(f['nachweis'] for f in F.values())) + ' (Wikimedia Commons; bearbeitet)'
open(os.path.join(HERE, 'bildnachweise.txt'), 'w').write(cap + '\n')
print(cap)

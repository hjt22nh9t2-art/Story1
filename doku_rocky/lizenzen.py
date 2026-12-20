"""Erzeugt QUELLEN_LIZENZEN.md und den Bildnachweis-Block für die Caption aus assets/fotos/fotos.json."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(HERE, 'assets', 'fotos', 'fotos.json')))
SZENE = {'steps': 'Hook „November 2026 · 570 Menschen“ (0:00)', 'spuren': '„… den es nie gegeben hat“ (0:08)',
         'rocky': 'Titel (0:10) + Schlussfrage (0:57)', 'stallone84': '„1975: kaum Geld – Sylvester Stallone“ (0:11)',
         'wepner': 'Wepner gegen Ali (0:16)', 'dreh': '28 Drehtage, ≈ 1 Mio. Dollar (0:27)', 'anzeige': 'Erfolgreichster Film, Oscar (0:31)',
         'rocky3': '8 Filme (0:36)', 'rocky2005': '8 Filme, „über vier Jahrzehnte“ (0:38)', 'creed': 'Golden Globe für Creed (0:39)',
         'statue': 'Rocky Steps, Statue (0:42)', 'requisite': '„Filmrequisite“ (0:47) + „Und doch rennen Menschen seine Treppe hinauf“ (0:53)', 'laeufer': 'Meinung „Denkmal“ (0:47)'}
L = ['# Quellen- und Lizenzübersicht – Rocky Balboa', '', 'Stand: 20.12.2026 · automatisch erzeugt aus `assets/fotos/fotos.json` (`python3 lizenzen.py`)', '',
     '## Bildmaterial (Originalfotos und Archivmaterial)', '',
     '| Szene | Datei | Beschreibung | Urheber / Nachweis (so im Bild eingeblendet) | Lizenz | Quelle |', '|---|---|---|---|---|---|']
for k, f in F.items():
    lic = re.search(r'CC[ -]BY[^,|/]*|CC0|gemeinfrei', f['nachweis']).group(0).strip()
    L.append(f"| {SZENE.get(k, k)} | `{f['datei']}` | {f.get('beschreibung', '')} | {f['nachweis']} | {lic} | [Commons]({f['quelle']}) |")
L += ['', '**Bearbeitung:** Alle Bilder wurden zugeschnitten, rot-schwarz eingefärbt (Duotone), animiert (Zoom/Schwenk) und mit Text überlagert. '
      'CC BY-SA-Material: Die bearbeiteten Fassungen stehen unter derselben Lizenz (CC BY-SA 2.0 / 3.0 / 4.0).', '',
      '**Lizenztexte:** CC BY 2.0: https://creativecommons.org/licenses/by/2.0/ · CC BY 3.0: https://creativecommons.org/licenses/by/3.0/ · '
      'CC BY-SA 2.0: https://creativecommons.org/licenses/by-sa/2.0/ · CC BY-SA 3.0: https://creativecommons.org/licenses/by-sa/3.0/ · '
      'CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/', '',
      '## Hinweise zur Rechtslage einzelner Bilder', '',
      '- **Rocky-Filmbilder (Rocky III, 1982):** Abdrucke aus der Zeitschrift „Sports Review Wrestling Annual“ (Sommer 1982). Laut Wikimedia Commons gemeinfrei, weil '
      'sie in den USA zwischen 1978 und Februar 1989 ohne Copyright-Vermerk veröffentlicht wurden. Das ist eine US-Regel; die Einstufung stammt von Commons, nicht von einem Gericht.',
      '- **Kinoanzeige 1976 und AP-Foto 1975:** ebenfalls ohne Copyright-Vermerk veröffentlicht (US-Regel für Werke 1931–1977), laut Commons gemeinfrei.',
      '- **Stallone 2005 und Museumstreppe 1973:** Werke von US-Bundesbehörden (Marine Corps, Umweltbehörde EPA), in den USA gemeinfrei.',
      '- **Rocky-Statue (A. Thomas Schomberg):** Die Statue ist selbst ein Kunstwerk. In den USA gibt es keine Panoramafreiheit für Skulpturen. '
      'Wikimedia Commons führt das Foto trotzdem frei; ein Restrisiko bleibt. Wer es ganz vermeiden will, ersetzt den Slot `statue` in `fotos.json` (die Szene zeigt dann eine Grafik).',
      '- Original-Filmstills, Trailer, Poster und das Rocky-Logo von MGM/United Artists wurden **nicht** verwendet: urheberrechtlich geschützt, nicht frei lizenziert.', '',
      '## Weiteres Material', '',
      '| Element | Herkunft | Lizenz |', '|---|---|---|',
      '| Drehbuchseite mit Stempel „ABGELEHNT“, Zähler, Jahres-Kacheln, Texteinblendungen, Übergänge | eigene Motion Graphics (render.py), keine KI-Bilder; Symbolgrafik, kein echtes Drehbuch | eigenes Werk |',
      '| Schriften | Anton, Barlow Condensed, JetBrains Mono (Google Fonts) | SIL Open Font License |',
      '| Musik und Soundeffekte | prozedural synthetisiert (serie/assets/sound/sfx.py), keine Rocky-Filmmusik | eigenes Werk, keine Fremd-Samples |',
      '| Sprecherstimme | Speko → Cartesia sonic-3.5, deutsche Stimme (KI-Stimme) | kommerziell nutzbar laut Anbieter; als KI gekennzeichnet |', '',
      '## Bewusst NICHT verwendet', '',
      '- Keine KI-generierten Bilder oder Videos. Alle 14 Bilder im Video sind echte Fotos bzw. Archivmaterial mit freier Lizenz oder gemeinfrei.',
      '- Keine Filmausschnitte, Trailer oder Plakate aus der Rocky-Reihe, keine Filmmusik („Gonna Fly Now“).',
      '- Kein Foto vom Rekordtreffen am 13.11.2026: Dafür gibt es kein frei lizenziertes Bild. Das Video zeigt die Treppe im Juli 2026 und sagt das im Bild.', '',
      '## Textquellen (Faktencheck)', '',
      '- Guinness World Records: 570 Menschen im Rocky-Kostüm, 13.11.2026 – https://www.guinnessworldrecords.com/news/commercial/2026/11/hundreds-of-italian-stallions-gather-in-philly-for-record-breaking-rocky-costume-meetup',
      '- 6abc: Rekordtreffen zum 50. Jubiläum – https://6abc.com/post/rocky-fans-break-world-record-philadelphia-50-years-release-film/20039354/',
      '- History.com: Stallone beginnt 1976 mit den Dreharbeiten (Entstehung, Drehbuch, Budget) – https://www.history.com/this-day-in-history/January-9/stallone-starts-filming-rocky',
      '- Smithsonian Magazine: Rocky – die Außenseitergeschichte – https://www.smithsonianmag.com/arts-culture/rocky-story-underdog-created-underdog-spawned-box-office-champions-half-century-180989274/',
      '- No Film School: Stallone verkauft das Drehbuch nicht ohne die Hauptrolle – https://nofilmschool.com/how-stallone-saved-the-rocky-script',
      '- Wikipedia: Muhammad Ali vs. Chuck Wepner (24.03.1975, technischer K. o. 19 Sekunden vor Schluss) – https://en.wikipedia.org/wiki/Muhammad_Ali_vs._Chuck_Wepner',
      '- Yahoo Movies: Der Kampf Ali gegen Wepner (24.03.1975) – https://www.yahoo.com/movies/the-real-life-muhammad-ali-fight-that-inspired-192532598.html',
      '- AFI Catalog: Rocky (1976), 28 Drehtage, Budget – https://catalog.afi.com/Film/53862-ROCKY',
      '- Wikipedia: Rocky (Oscars, Einspielergebnis, National Film Registry) – https://en.wikipedia.org/wiki/Rocky',
      '- The Numbers: Einspielergebnis – https://www.the-numbers.com/movie/Rocky-(1976)',
      '- Philadelphia Magazine: Oscar-Nominierung für Creed – https://www.phillymag.com/ticket/2016/01/14/sylvester-stallone-oscar-nomination/',
      '- IBTimes: Golden Globe für Creed (10.01.2016) – https://ibtimes.com/creed-star-sylvester-stallone-wins-first-golden-globe-playing-rocky-balboa-didnt-2258576',
      '- Wikipedia: Rocky Steps (72 Stufen, Streit um die Statue als „Filmrequisite“) – https://en.wikipedia.org/wiki/Rocky_Steps',
      '- Philadelphia Inquirer: Statue oben an der Treppe installiert (23.09.2026) – https://www.inquirer.com/arts/rocky-statue-art-museum-steps-top-20260923.html',
      '- CBS Philadelphia: Neuer, dauerhafter Platz oben an der Treppe – https://www.cbsnews.com/philadelphia/news/rocky-statue-philadelphia-art-museum-steps', '']
open(os.path.join(HERE, 'QUELLEN_LIZENZEN.md'), 'w').write('\n'.join(L))
cap = 'Bildnachweise: ' + ' | '.join(dict.fromkeys(f['nachweis'] for f in F.values())) + ' (Wikimedia Commons; bearbeitet)'
open(os.path.join(HERE, 'bildnachweise.txt'), 'w').write(cap + '\n')
print(cap)

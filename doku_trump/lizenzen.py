"""Erzeugt QUELLEN_LIZENZEN.md und den Bildnachweis-Block für die Caption aus assets/fotos/fotos.json."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(HERE, 'assets', 'fotos', 'fotos.json')))
SZENE = {'p2025': 'Name, 1× verurteilt, Faust, Comeback, Bericht, Schluss (Freisteller/Silhouette)', 'p2017': '2016 (Freisteller)', 'biden': '2020 (Freisteller)',
         't2015': 'Wahlbetrug? / Und Trump? (Freisteller/Silhouette)', 't2015b': 'Kämpfer / Gefahr (Freisteller/Silhouette)', 'capitol': '2× gewählt, November 2024, Beide Kammern',
         'jan6a': '6. Januar 2021', 'butler': 'Butler', 'gericht': '4× angeklagt, Mai 2024', 'nyse': 'Börsensturz', 'wallst': 'Zölle'}
L = ['# Quellen- und Lizenzübersicht – Donald Trump', '', 'Stand: 22.12.2026 · automatisch erzeugt aus `assets/fotos/fotos.json` (`python3 lizenzen.py`)', '',
     '## Bildmaterial (11 echte Fotos im Video, davon 4 von Donald Trump und 1 von Joe Biden)', '',
     '| Szene | Datei | Beschreibung | Urheber / Nachweis (so im Bild eingeblendet) | Lizenz | Quelle |', '|---|---|---|---|---|---|']
for k, f in F.items():
    m = re.search(r'CC[ -]BY[^,|/]*|CC0|gemeinfrei', f['nachweis'])
    L.append(f"| {SZENE.get(k, k)} | `{f['datei']}` | {f.get('beschreibung', '')} | {f['nachweis']} | {m.group(0).strip()} | [Commons]({f['quelle']}) |")
L += ['', '**Bearbeitung:** Alle Bilder wurden rot eingefärbt, zugeschnitten und animiert. Porträts wurden automatisch freigestellt (rembg) und teils als schwarze Silhouette gezeigt. '
      'Wegen der CC-BY-SA-Fotos steht das Video unter CC BY-SA 4.0.', '',
      '**Schrift:** Bebas Neue (SIL Open Font License, siehe `assets/fonts/OFL_BebasNeue.txt`), Barlow Condensed (OFL).', '',
      '**Lizenztexte:** CC BY 2.0: https://creativecommons.org/licenses/by/2.0/ · CC BY 4.0: https://creativecommons.org/licenses/by/4.0/ · CC BY-SA 2.0: https://creativecommons.org/licenses/by-sa/2.0/ · '
      'CC BY-SA 3.0: https://creativecommons.org/licenses/by-sa/3.0/ · CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/ · CC0: https://creativecommons.org/publicdomain/zero/1.0/', '',
      '## Rechtliche Hinweise', '',
      '- **Donald Trump, Joe Biden:** Personen der Zeitgeschichte (§ 23 Abs. 1 Nr. 1 KUG). Die offiziellen Porträts sind Werke von US-Bundesbediensteten und gemeinfrei. Das bedeutet keine Unterstützung durch das Weiße Haus.',
      '- **Silhouetten:** Sie stehen als Stilmittel für Behauptungen und Zitate. Sie werden nicht als echtes Foto des jeweiligen Moments ausgegeben.',
      '- **6. Januar:** Menschenmenge bei einem zeitgeschichtlichen Ereignis (§ 23 Abs. 1 Nr. 3 KUG).',
      '- **Papierkarten und Zitatkarte:** eigener Satz, keine Reproduktion von Gerichtsdokumenten oder Screenshots.', '',
      '## Bewusst NICHT verwendet', '',
      '- **Das Foto mit der erhobenen Faust in Butler** (AP/Evan Vucci) ist urheberrechtlich geschützt. Stattdessen werden eine Silhouette und ein CC0-Luftbild des Geländes gezeigt.',
      '- Keine TV-Bilder, keine Screenshots von Truth Social, keine KI-Bilder.',
      '- Der Stil (rote Fläche, Schlagwörter, Silhouetten) ist an das Referenzvideo angelehnt. Inhalte, Bilder oder Texte daraus wurden nicht übernommen.', '',
      '## Fakt, Behauptung, Meinung', '',
      '- **Fakt:** Wahlsiege 2016 und 2024, Niederlage 2020. 2023 vier Strafverfahren (New York, Florida, Washington, Georgia). Schuldspruch in New York am 30.05.2024 in 34 Punkten (Fälschung von Geschäftsunterlagen), Strafmaß am 10.01.2025 ohne Strafe.',
      '- **Behauptung ohne Belege:** Wahlbetrug 2020. Mehr als 60 Klagen sind gescheitert.',
      '- **Fakt:** 06.01.2021 Sturm auf das Kapitol. 13.07.2024 Attentat in Butler, Trump am Ohr verletzt. 02.04.2025 „Liberation Day“-Zölle, danach fiel der S&P 500 in zwei Handelstagen um rund 10 %.',
      '- **Fakt:** Bei den Kongresswahlen am 03.11.2026 gewannen die Demokraten Repräsentantenhaus und Senat.',
      '- **Behauptung:** Trump nennt einen vorerst geheimen Bericht zu Wahlbetrug „comprehensive and highly accurate“ (Truth Social, 20.12.2026). Öffentliche Belege gibt es bis Stand 22.12.2026 nicht.',
      '- **Umfrage:** NYT-Durchschnitt am 11.12.2026: 36 % Zustimmung, 60 % Ablehnung.',
      '- **Meinung:** „Comeback“, „Kämpfer“ (Anhänger) und „Gefahr“ (Kritiker) sind im Bild als Meinung markiert.', '',
      '## Textquellen (Faktencheck)', '',
      '- Variety: Midterm-Ergebnis, Demokraten gewinnen beide Kammern – https://variety.com/2026/politics/news/midterm-election-results-democrats-win-house-senate-1236938473/',
      '- U.S. News: Endergebnis der Midterms 2026 – https://www.usnews.com/news/national-news/articles/2026-midterm-results-which-races-are-still-undecided',
      '- U.S. News/Reuters: Trump zum Wahlbetrugs-Bericht (20.12.2026) – https://usnews.com/news/world/articles/2026-12-20/trump-says-report-on-election-fraud-foreign-interference-submitted-on-time',
      '- IBTimes: Bericht „highly accurate“, aber ohne Belege – https://www.ibtimes.co.uk/trump-classified-election-report-highly-accurate-1839885',
      '- PBS NewsHour: Dokumente stützen seine Behauptungen nicht – https://www.pbs.org/newshour/show/trump-tries-to-undermine-trust-in-elections-but-documents-dont-support-his-claims',
      '- Newsweek: Umfragen auf Rekordtief (Dezember 2026) – https://newsweek.com/every-pollster-showing-donald-trumps-approval-rating-at-a-record-low-12831639',
      '- Wikipedia: Prosecution of Donald Trump in New York – https://en.wikipedia.org/wiki/Prosecution_of_Donald_Trump_in_New_York',
      '- Wikipedia: Attempted assassination of Donald Trump in Pennsylvania – https://en.wikipedia.org/wiki/Attempted_assassination_of_Donald_Trump_in_Pennsylvania',
      '- Wikipedia: January 6 United States Capitol attack – https://en.wikipedia.org/wiki/January_6_United_States_Capitol_attack',
      '- Wikipedia: Post-election lawsuits related to the 2020 U.S. presidential election – https://en.wikipedia.org/wiki/Post-election_lawsuits_related_to_the_2020_United_States_presidential_election',
      '- Wikipedia: Liberation Day tariffs – https://en.wikipedia.org/wiki/Liberation_Day_tariffs', '']
open(os.path.join(HERE, 'QUELLEN_LIZENZEN.md'), 'w').write('\n'.join(L))
cap = 'Bildnachweise: ' + ' | '.join(dict.fromkeys(f['nachweis'] for f in F.values())) + ' (Wikimedia Commons; bearbeitet)'
open(os.path.join(HERE, 'bildnachweise.txt'), 'w').write(cap + '\n')
print(cap)

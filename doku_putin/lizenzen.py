"""Erzeugt QUELLEN_LIZENZEN.md und den Bildnachweis-Block für die Caption aus assets/fotos/fotos.json."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(HERE, 'assets', 'fotos', 'fotos.json')))
SZENE = {'kgb': '1989 (Freisteller)', 'eid': '2000', 'medw': '2008 (Freisteller)', 'demo': 'Die DDR zerfällt', 'nawalny': 'Nawalny (Freisteller)',
         'icc': 'Haftbefehl', 'kreml': '26 Jahre, 2020, 87 %', 'p2020': 'Regierungschef, Stark, Kriegsverbrecher (Freisteller/Silhouette)',
         'p2021': 'Name, Bestritten, Schluss (Freisteller/Silhouette)', 'p2023': 'März 2024, Frieden?, Atomwaffen (Freisteller/Silhouette)',
         'kyiv1': 'Krieg', 'kyiv2': 'Waffenruhe'}
L = ['# Quellen- und Lizenzübersicht – Wladimir Putin', '', 'Stand: 22.12.2026 · automatisch erzeugt aus `assets/fotos/fotos.json` (`python3 lizenzen.py`)', '',
     '## Bildmaterial (12 echte Fotos, davon 5 von Wladimir Putin)', '',
     '| Szene | Datei | Beschreibung | Urheber / Nachweis (so im Bild eingeblendet) | Lizenz | Quelle |', '|---|---|---|---|---|---|']
for k, f in F.items():
    m = re.search(r'CC[ -]BY[^,|/]*|CC0|gemeinfrei', f['nachweis'])
    L.append(f"| {SZENE.get(k, k)} | `{f['datei']}` | {f.get('beschreibung', '')} | {f['nachweis']} | {m.group(0).strip()} | [Commons]({f['quelle']}) |")
L += ['', '**Bearbeitung:** Alle Bilder wurden rot eingefärbt, zugeschnitten und animiert, Porträts freigestellt (rembg) und teils als Silhouette gezeigt. Wegen der CC-BY-SA-Fotos steht das Video unter CC BY-SA 4.0.', '',
      '**Schrift:** Bebas Neue und Barlow Condensed (beide SIL Open Font License).', '',
      '**Lizenztexte:** CC BY 2.0: https://creativecommons.org/licenses/by/2.0/ · CC BY 4.0: https://creativecommons.org/licenses/by/4.0/ · CC BY-SA 3.0: https://creativecommons.org/licenses/by-sa/3.0/ · CC BY-SA 3.0 DE: https://creativecommons.org/licenses/by-sa/3.0/de/ · CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/', '',
      '## Rechtliche Hinweise', '',
      '- **Kreml-Fotos (kremlin.ru):** Die Website des russischen Präsidenten stellt ihre Fotos unter CC BY 4.0. Das ist kein Hinweis auf Unterstützung durch den Kreml.',
      '- **Putin, Medwedew, Nawalny:** Personen der Zeitgeschichte (§ 23 Abs. 1 Nr. 1 KUG). Nawalny ist verstorben; das Foto wird sachlich im Kontext seines Todes gezeigt.',
      '- **KGB-Foto:** Urheber unbekannt, über das Archiv von kremlin.ru veröffentlicht. Die Lizenzangabe auf Commons wurde übernommen; das ist der Punkt mit der geringsten Sicherheit.',
      '- **Silhouetten:** Stilmittel bei Behauptungen und Meinungen. Sie werden nicht als echtes Foto des Moments ausgegeben.',
      '- **Kriegsbilder Kyjiw:** zerstörte Gebäude, keine erkennbaren Opfer.', '',
      '## Bewusst NICHT verwendet', '',
      '- Kein Foto der Krim 2014: Commons war während der Recherche kaum erreichbar. Die Szene ist eine reine Schlagwort-Tafel.',
      '- Keine Bilder aus Dresden 1989 mit Putin (keine freien bekannt); stattdessen eine Demonstration in Berlin vom 04.11.1989 (Bundesarchiv).',
      '- Keine TV-Bilder, keine KI-Bilder.', '',
      '## Fakt, Behauptung, Meinung', '',
      '- **Fakt:** Präsident seit 2000, 2008–2012 Ministerpräsident. Damit führt er Russland länger als jeder Kremlchef seit Stalin (Breschnew: 18 Jahre).',
      '- **Fakt:** 1985–1990 KGB-Offizier in Dresden. 2014 Annexion der Krim (UN-Vollversammlung, Resolution 68/262: nicht anerkannt). Verfassungsänderung 2020 ermöglicht Amtszeiten bis 2036.',
      '- **Fakt:** 24.02.2022 Großangriff auf die Ukraine. 17.03.2023 Haftbefehl des IStGH (Verschleppung ukrainischer Kinder).',
      '- **Fakt:** Nawalny starb am 16.02.2024 im Straflager Charp. **Behauptung des Kremls:** keine Verantwortung. Westliche Regierungen machen den Kreml verantwortlich.',
      '- **Fakt:** März 2024 offiziell 87 % (Zentrale Wahlkommission). **Einordnung:** EU und OSZE-Beobachter nannten die Wahl nicht frei und fair.',
      '- **Fakt:** Dezember 2026 vereinbarte Feiertags-Waffenruhen (24.–26.12., 31.12.–02.01., 06.–08.01.). Putin per Video beim G20 am 14.12.2026: offen für Frieden. Jahrespressekonferenz am 10.12.2026 mit Drohungen und Atomwaffen-Rhetorik.',
      '- **Meinung:** „stark gemacht“ (Anhänger) und „Kriegsverbrecher“ (Kritiker) sind im Bild als Meinung markiert. Rechtlich besteht ein Haftbefehl, kein Urteil.', '',
      '## Textquellen (Faktencheck)', '',
      '- Washington Post: Jahrespressekonferenz 10.12.2026 – https://www.washingtonpost.com/world/2026/12/10/russian-president-putin-boasts-about-war-gains-nuclear-weapons-news-conference/',
      '- NBC News: Jahrespressekonferenz – https://www.nbcnews.com/world/russia/russia-putin-direct-line-press-conference-ukraine-war-kremlin-rcna613650',
      '- NPR: G20-Videoansprache 14.12.2026 – https://www.npr.org/2026/12/15/nx-s1-6079629/putin-g20-ukraine',
      '- CNBC: G20-Gipfel – https://www.cnbc.com/2026/12/15/g20-summit-putin-trump-russia-ukraine-war.html',
      '- Al Jazeera: Feiertags-Waffenruhe – https://www.aljazeera.com/news/2026/12/12/russia-ukraine-agree-holiday-ceasefire-will-it-hold',
      '- The Defense Post: Verlängerung der Waffenruhen – https://thedefensepost.com/2026/12/19/zelensky-wants-holiday-ceasefires-with-russia-extended-beyond-january-8/',
      '- Wikipedia: Vladimir Putin – https://en.wikipedia.org/wiki/Vladimir_Putin',
      '- Wikipedia: 2020 Russian constitutional referendum – https://en.wikipedia.org/wiki/2020_Russian_constitutional_referendum',
      '- Wikipedia: Annexation of Crimea by the Russian Federation – https://en.wikipedia.org/wiki/Annexation_of_Crimea_by_the_Russian_Federation',
      '- Wikipedia: International Criminal Court arrest warrants (Putin) – https://en.wikipedia.org/wiki/International_Criminal_Court_arrest_warrant_for_Vladimir_Putin',
      '- Wikipedia: Death of Alexei Navalny – https://en.wikipedia.org/wiki/Death_of_Alexei_Navalny',
      '- Wikipedia: 2024 Russian presidential election – https://en.wikipedia.org/wiki/2024_Russian_presidential_election', '']
open(os.path.join(HERE, 'QUELLEN_LIZENZEN.md'), 'w').write('\n'.join(L))
cap = 'Bildnachweise: ' + ' | '.join(dict.fromkeys(f['nachweis'] for f in F.values())) + ' (Wikimedia Commons; bearbeitet)'
open(os.path.join(HERE, 'bildnachweise.txt'), 'w').write(cap + '\n')
print(cap)

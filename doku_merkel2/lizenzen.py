"""Erzeugt QUELLEN_LIZENZEN.md und den Bildnachweis-Block für die Caption aus assets/fotos/fotos.json."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(HERE, 'assets', 'fotos', 'fotos.json')))
SZENE = {'rp_saal': 'Einstieg: Streit um ihr Erbe (0:00)', 'm2019': 'Name, 16 Jahre Kanzlerin (0:04)', 'm2021': 'Abschied Dez. 2021 (0:06), Schlussfrage (0:57)',
         'kyiv1': '24.02.2022: Russland greift an (0:12)', 'kyiv2': 'Erbe auf dem Prüfstand (0:14)', 'pipes': 'Nord Stream 2 (0:17), „kein Fehler“ (0:29)',
         'putin': 'Abhängigkeit von russischem Gas (0:18)', 'keleti': 'Flüchtlingspolitik 2015 (0:20)', 'westbalkan': 'Meinung Kritiker (0:23, 0:55)',
         'm2023': 'Ihre Antwort: ein Buch (0:25), „falsch“ (0:39)', 'merz_arena': 'Antrag mit AfD-Stimmen (0:35), Kanzler Merz (0:45)',
         'merz_abend': 'Merz kontert (0:41)', 'landtag': 'Sachsen-Anhalt (0:47)', 'siegmund': 'Erster AfD-Ministerpräsident (0:48)',
         'rp_buehne': 'Und Merkel? re:publica (0:50)', 'rp_gespraech': 'Meinung Anhänger (0:53)'}
L = ['# Quellen- und Lizenzübersicht – Angela Merkel (Folge 2: Das Erbe)', '', 'Stand: 21.12.2026 · automatisch erzeugt aus `assets/fotos/fotos.json` (`python3 lizenzen.py`)', '',
     '## Bildmaterial (16 echte Fotos, davon 7 von Angela Merkel)', '',
     '| Szene | Datei | Beschreibung | Urheber / Nachweis (so im Bild eingeblendet) | Lizenz | Quelle |', '|---|---|---|---|---|---|']
for k, f in F.items():
    m = re.search(r'CC[ -]BY[^,|/]*|CC0|gemeinfrei', f['nachweis'])
    L.append(f"| {SZENE.get(k, k)} | `{f['datei']}` | {f.get('beschreibung', '')} | {f['nachweis']} | {m.group(0).strip()} | [Commons]({f['quelle']}) |")
L += ['', '**Bearbeitung:** Alle Bilder wurden zugeschnitten, rot-schwarz eingefärbt (Duotone), animiert und mit Text überlagert. '
      'Wegen der CC-BY-SA-Fotos steht das Video unter CC BY-SA 4.0.', '',
      '**Lizenztexte:** CC BY 2.0: https://creativecommons.org/licenses/by/2.0/ · CC BY 4.0: https://creativecommons.org/licenses/by/4.0/ · '
      'CC BY-SA 2.0: https://creativecommons.org/licenses/by-sa/2.0/ · CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/', '',
      '## Rechtliche Hinweise', '',
      '- **Angela Merkel, Friedrich Merz, Ulrich Siegmund, Wladimir Putin:** Personen der Zeitgeschichte bei öffentlichen Auftritten (§ 23 Abs. 1 Nr. 1 KUG).',
      '- **re:publica-Fotos (Stefanie Loos):** offizielle Konferenzfotos, von re:publica unter CC BY-SA 4.0 freigegeben; das Publikum erscheint nur als Menge (Versammlung, § 23 Abs. 1 Nr. 3 KUG).',
      '- **Kyjiw-Fotos:** Freigaben ukrainischer Behörden (CC BY 4.0). Es sind keine Opfer erkennbar.',
      '- **Budapest-Keleti 2015:** Menschenmenge am Bahnhof, Zeitgeschichte; nur als Ortsbild zur Flüchtlingspolitik, nicht mit wertendem Text („Problem“) kombiniert.',
      '- **Putin-Foto:** zeigt das Treffen Merkel–Putin 2018 in Meseberg und illustriert die Gas-Beziehung, ohne Vorwurf an eine Einzelperson.', '',
      '## Bewusst NICHT verwendet', '',
      '- **Kein Buchcover von „Freiheit“** (Kiepenheuer & Witsch, urheberrechtlich geschützt): Der Titel wird in eigener Typografie gezeigt.',
      '- **Kein Foto vom Großen Zapfenstreich** am 02.12.2021: Es gibt kein frei lizenziertes Foto. Stattdessen eine eigene Textgrafik.',
      '- **Kein Nina-Hagen-Song** im Ton: Der Titel wird nur genannt, die Musik ist rechtlich geschützt.',
      '- Keine KI-generierten Bilder oder Personen.',
      '- Nicht verifizierbare Zitate Merkels aus Dezember 2026 (z. B. zur Siegmund-Wahl) wurden weggelassen.', '',
      '## Fakt, Aussage, Meinung', '',
      '- **Fakt:** Merkel war von 2005 bis 2021 Kanzlerin. Großer Zapfenstreich am 02.12.2021 mit „Du hast den Farbfilm vergessen“. Amtsübergabe an Olaf Scholz am 08.12.2021. Russlands Großangriff auf die Ukraine am 24.02.2022 (≈ 11 Wochen später).',
      '- **Fakt:** Memoiren „Freiheit. Erinnerungen 1954–2021“ (mit Beate Baumann), erschienen am 26.11.2024, über 700 Seiten.',
      '- **Merkels eigene Sicht (sinngemäß):** Nord Stream 2 sei kein Fehler gewesen (Buch, Interviews 2024). Das Minsker Abkommen sei der Versuch gewesen, der Ukraine Zeit zu geben (Die Zeit, 07.12.2022).',
      '- **Fakt:** Am 29.01.2025 kam ein Unions-Antrag zur Migration im Bundestag mit Stimmen der AfD durch. Merkel nannte das am 30.01.2025 in einer Erklärung „falsch“.',
      '- **Merz‘ Gegenposition (sinngemäß):** Auch die Flüchtlingspolitik unter Merkel habe zum Erstarken der AfD beigetragen.',
      '- **Fakt:** Merz ist Bundeskanzler. Ulrich Siegmund (AfD) wurde am 08.12.2026 mit 44 von 83 Stimmen zum Ministerpräsidenten von Sachsen-Anhalt gewählt.',
      '- **Fakt:** Merkel trat am 18.05.2026 auf der re:publica 26 auf (Session „Trotz allem: Hoffnung Europa?“).',
      '- **Meinung:** „Sie hat Probleme hinterlassen“, „Stimme der Mitte“ und „Anfang des Problems“ sind im Bild als Meinung markiert.', '',
      '## Textquellen (Faktencheck)', '',
      '- zdfheute: Merkel kritisiert Abstimmung mit AfD-Stimmen – https://www.zdfheute.de/politik/deutschland/migrationsabstimmung-merkel-aerger-rat-union-100.html',
      '- Euronews: Merkel criticises Merz for teaming up with Germany\'s far right (30.01.2025) – https://www.euronews.com/2025/01/30/merkel-criticises-merz-for-teaming-up-with-germanys-far-right-on-migration-vote',
      '- Al Jazeera: Germany\'s Merkel blasts CDU leader (30.01.2025) – https://www.aljazeera.com/amp/news/2025/1/30/germanys-merkel-blasts-cdu-leader-for-cooperating-with-far-right-afd',
      '- beck-aktuell: Merkel-Kritik an Unionsabstimmung – https://www.beck-aktuell.de/daily/meldung/detail/merkel-kritik-union-abstimmung-asyl-afd',
      '- Blick: „Das halte ich für falsch“ – https://www.blick.ch/schweiz/das-halte-ich-fuer-falsch-altkanzlerin-merkel-kritisiert-merz-nach-asyl-abstimmung-scharf-id20542170.html',
      '- zdfheute: Merkels Buch „Freiheit“ – https://www.zdfheute.de/politik/merkel-buch-freiheit-putin-merz-seehofer-100.html',
      '- Project Syndicate: Merkel memoir defends controversial record (12/2024) – https://project-syndicate.org/onpoint/angela-merkel-memoir-defends-controversial-record-by-helmut-k-anheier-2024-12',
      '- Arab News / AFP: No regrets – Merkel looks back at refugee crisis, Russia ties – https://www.arabnews.pk/world/no-regrets-merkel-looks-back-at-refugee-crisis-russia-ties-2580756',
      '- Al Jazeera: „Nothing to apologise for“ – Merkel defends Russia legacy (08.06.2022) – https://www.aljazeera.com/news/2022/6/8/nothing-to-apologise-for-merkel-defends-russia-legacy',
      '- Berliner Zeitung zum Zeit-Interview (Minsk) – https://www.berliner-zeitung.de/article/233960',
      '- UnHerd: Were the Minsk agreements designed to fail? – https://unherd.com/newsroom/were-the-minsk-agreements-designed-to-fail/',
      '- Wikipedia: Wahl des Ministerpräsidenten von Sachsen-Anhalt am 8. Dezember 2026 – https://de.wikipedia.org/wiki/Wahl_des_Ministerpr%C3%A4sidenten_von_Sachsen-Anhalt_am_8._Dezember_2026',
      '- zdfheute-Liveblog zur Ministerpräsidentenwahl – https://www.zdfheute.de/politik/deutschland/ministerpraesidentenwahl-sachsen-anhalt-afd-ulrich-siegmund-liveblog-100.html',
      '- SRF: Reaktionen auf Siegmund-Wahl – https://www.srf.ch/news/international/nach-wahl-in-sachsen-anhalt-historisch-entsetzlich-reaktionen-auf-siegmund-wahl',
      '- re:publica 26, Merkel-Session 18.05.2026 – Metadaten der Commons-Fotos (siehe oben)', '']
open(os.path.join(HERE, 'QUELLEN_LIZENZEN.md'), 'w').write('\n'.join(L))
cap = 'Bildnachweise: ' + ' | '.join(dict.fromkeys(f['nachweis'] for f in F.values())) + ' (Wikimedia Commons; bearbeitet)'
open(os.path.join(HERE, 'bildnachweise.txt'), 'w').write(cap + '\n')
print(cap)

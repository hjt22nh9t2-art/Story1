"""Erzeugt QUELLEN_LIZENZEN.md und den Bildnachweis-Block für die Caption aus assets/fotos/fotos.json."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(HERE, 'assets', 'fotos', 'fotos.json')))
SZENE = {'plenum': 'Einstieg „nach Europa führen“ (0:00)', 'portrait': 'Name, seit 2019 im EU-Parlament (0:05)',
         'rede_a': 'SS-Interview, Mai 2024 (0:08), Foto von 2023, im Bild datiert', 'plenum2': 'Folgen: Auftritte gestoppt, Rauswurf aus ID-Fraktion (0:16)',
         'olg': 'Spionagefall Jian G., Urteil OLG Dresden (0:21)', 'rede_b': 'Ermittlungen gegen Krah, Immunität (0:31), Foto von 2023, im Bild datiert',
         'regensburg': 'Wechsel nach Bayern / Regensburg (0:46)', 'p2016': 'Schlussfrage (0:57)'}
L = ['# Quellen- und Lizenzübersicht – Maximilian Krah', '', 'Stand: 21.12.2026 · automatisch erzeugt aus `assets/fotos/fotos.json` (`python3 lizenzen.py`)', '',
     '## Bildmaterial (8 echte Fotos, davon 4 von Maximilian Krah)', '',
     '| Szene | Datei | Beschreibung | Urheber / Nachweis (so im Bild eingeblendet) | Lizenz | Quelle |', '|---|---|---|---|---|---|']
for k, f in F.items():
    m = re.search(r'CC[ -]BY[^,|/]*|CC0|gemeinfrei', f['nachweis'])
    lic = m.group(0).strip() if m else 'EP-Rechtshinweis: Wiederverwendung mit Quellenangabe „© European Union 2024 – Source: EP“'
    L.append(f"| {SZENE.get(k, k)} | `{f['datei']}` | {f.get('beschreibung', '')} | {f['nachweis']} | {lic} | [Commons]({f['quelle']}) |")
L += ['', '**Bearbeitung:** Alle Bilder wurden zugeschnitten, rot-schwarz eingefärbt (Duotone), animiert (Zoom/Schwenk) und mit Text überlagert. '
      'Wegen der CC-BY-SA-Fotos steht das Video unter CC BY-SA 4.0.', '',
      '**Lizenztexte:** CC BY 4.0: https://creativecommons.org/licenses/by/4.0/ · CC BY-SA 3.0: https://creativecommons.org/licenses/by-sa/3.0/ · '
      'CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/ · EP-Porträt: Rechtshinweis des Europäischen Parlaments, auf Commons über die EP-Vorlage dokumentiert', '',
      '## Rechtliche Hinweise', '',
      '- **Maximilian Krah:** Person des öffentlichen Lebens, gezeigt bei öffentlichen Auftritten bzw. im offiziellen Abgeordnetenporträt (§ 23 Abs. 1 Nr. 1 KUG).',
      '- **SS-Interview und Ermittlungen:** Die Fotos stammen von 2023 (Nordhausen) und zeigen nicht den Moment des Interviews oder der Ermittlungen. Datum und Ort sind im Bild eingeblendet.',
      '- **Gebäude:** EU-Parlament Straßburg, OLG Dresden und Regensburg dienen nur als Ortsbilder (Panoramafreiheit, CC-Lizenz).',
      '- **Moskau / Medwedew:** Es gibt kein frei lizenziertes Foto des Treffens. Die Szene ist eine reine Textgrafik und das wird im Bild gesagt.', '',
      '## Bewusst NICHT verwendet', '',
      '- Keine KI-generierten Bilder oder Personen.',
      '- Kein Foto „Laue-krah.jpg“ (Commons, CC0): sieht nach einem Screenshot aus einem Video aus, die Rechte des Uploaders sind zweifelhaft.',
      '- Keine Agenturfotos (dpa, Reuters) und keine Bilder aus russischen Staatsmedien vom Medwedew-Treffen: urheberrechtlich geschützt.', '',
      '## Fakt, Vorwurf, Meinung', '',
      '- **Fakt:** SS-Äußerung im Interview mit La Repubblica (Mai 2024), danach Auftrittsstopp und Ausschluss der AfD-Delegation aus der ID-Fraktion (23.05.2024).',
      '- **Fakt (Urteil):** Ex-Mitarbeiter Jian G. wurde vom OLG Dresden am 30.09.2025 wegen Spionage für China zu 4 Jahren und 9 Monaten verurteilt (Az. 4 St 1/25). Das Urteil ist rechtskräftig, der BGH hat die Revision verworfen (Dez. 2026). Krah selbst war nicht angeklagt.',
      '- **Vorwurf (nicht bewiesen):** Ermittlungsverfahren der Generalstaatsanwaltschaft Dresden gegen Krah wegen Verdachts auf Bestechlichkeit und Geldwäsche (seit Mai 2025). Immunität aufgehoben am 11.09.2025 und erneut im Februar 2026. Keine Anklage bekannt (Stand 21.12.2026). Krah weist die Vorwürfe zurück. Es gilt die Unschuldsvermutung.',
      '- **Meinung:** „Mann des Ausgleichs“ (Krah über Medwedew) und „Sicherheitsrisiko“ (Kritiker) sind als Meinungen gekennzeichnet.', '',
      '## Textquellen (Faktencheck)', '',
      '- Wikipedia (en): Maximilian Krah – https://en.wikipedia.org/wiki/Maximilian_Krah',
      '- Quotidiano.net: Krah, SS-Äußerung in La Repubblica – https://www.quotidiano.net/esteri/krah-ss-dimissioni-chi-e-vwaeqicz',
      '- Domani: Le dimissioni di Krah da capolista di AfD – https://www.editorialedomani.it/politica/europa/le-dimissioni-di-krah-da-capolista-di-afd-a-scintilla-della-spaccatura-tra-i-sovranisti-c74thgwx',
      '- Al Jazeera: Germany’s AfD expelled from far-right EU parliament group – https://www.aljazeera.com/news/2024/5/23/germanys-afd-expelled-from-far-right-eu-parliament-group',
      '- Irish Times: AfD in freefall over European lead candidate – https://www.irishtimes.com/world/europe/2024/05/23/afd-in-freefall-over-european-lead-candidate',
      '- LTO: OLG Dresden verurteilt Jian G. (4 St 1/25) – https://www.lto.de/recht/nachrichten/n/4st125-olg-dresden-afd-china-krah-jian-g-verurteilt',
      '- ZDFheute: Urteil im Spionageprozess – https://www.zdfheute.de/politik/deutschland/prozess-urteil-krah-spionage-china-100.html',
      '- beck-aktuell: BGH, 3 StR 210/26 – https://beck-aktuell.de/heute-im-recht/rechtsprechung/bgh-3str21026-spion-china-jian-g-europaparlament-maximilian-krah-2026-12-14',
      '- Volksstimme: Spionage-Urteil gegen Ex-Krah-Mitarbeiter rechtskräftig – https://www.volksstimme.de/panorama/spionage-urteil-gegen-ex-krah-mitarbeiter-rechtskraftig-4373721',
      '- LTO: Ermittlungsverfahren gegen Krah eingeleitet – https://www.lto.de/recht/nachrichten/n/maximilian-krah-afd-politiker-ermittlungsverfahren-bestechlichkeit-geldwaesche',
      '- LTO: Bundestag hebt Krahs Immunität auf – https://www.lto.de/recht/nachrichten/n/aufhebung-immunitaet-bundestag-abgeordneter-maximilian-krah-ermittlungen-bestechlichkeit-geldwaesche',
      '- ZDFheute: Bundestag hebt Immunität auf – https://www.zdfheute.de/politik/afd-immunitaet-krah-aufgehoben-100.html',
      '- Berliner Zeitung: Immunität erneut aufgehoben – https://www.berliner-zeitung.de/article/durchsuchungen-bei-afd-abgeordnetem-maximilian-krah-immunitaet-erneut-aufgehoben-10021561',
      '- Bundeswahlleiterin: Wahlkreis 162 (Erststimmen Krah 44,2 %, CDU 27,7 %) – https://bundeswahlleiterin.de/bundestagswahlen/2025/ergebnisse/bund-99/land-14/wahlkreis-162.html',
      '- Tagesspiegel (dpa): Krah wechselt von Sachsen nach Bayern – https://www.tagesspiegel.de/politik/dpa-afd-politiker-krah-wechselt-von-sachsen-nach-bayern-16371806.html',
      '- news.de (dpa): Krah wechselt nach Bayern – https://www.news.de/politik/860245546/afd-politiker-krah-wechselt-von-sachsen-nach-bayern-maximilian-krah-news-der-dpa-aktuell-zu-politik-partei-wahl-und-parlament/1/',
      '- Euronews: Foto mit Russland-Hardliner Medwedew – https://de.euronews.com/2026/12/18/foto-mit-russland-hardliner-medwedew-afd-politiker-krah-in-erklarungsnot',
      '- Stuttgarter Zeitung (dpa): Krah sprach in Moskau mit Medwedew – https://www.stuttgarter-zeitung.de/politik/moskau-besuch-afd-mann-krah-sprach-in-moskau-mit-ex-kremlchef-medwedew-79873300.html',
      '- t-online: Krah trifft sich in Moskau mit Medwedew – https://www.t-online.de/nachrichten/deutschland/id_101584420/afd-mann-krah-trifft-sich-in-moskau-mit-putins-gefolgsmann-medwedew.html', '']
open(os.path.join(HERE, 'QUELLEN_LIZENZEN.md'), 'w').write('\n'.join(L))
cap = 'Bildnachweise: ' + ' | '.join(dict.fromkeys(f['nachweis'] for f in F.values())) + ' (Wikimedia Commons; bearbeitet)'
open(os.path.join(HERE, 'bildnachweise.txt'), 'w').write(cap + '\n')
print(cap)

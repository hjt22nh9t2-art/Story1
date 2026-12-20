"""Erzeugt QUELLEN_LIZENZEN.md und den Bildnachweis-Block für die Caption aus assets/fotos/fotos.json."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(HERE, 'assets', 'fotos', 'fotos.json')))
SZENE = {'hook': 'Einstieg Goldman Sachs / China / Schweiz (0:00)', 'spitze': '„An der Spitze der AfD“, Name (0:09)', 'gruppe': 'Eintritt 2013, Rechtsruck (0:12)',
         'rede2017': 'Spitzenkandidatin 2017, Vorsitz 2022 (0:20)', 'pult': 'Zitat Riesa (0:25) – anderer Auftritt, im Bild vermerkt', 'wahlarena': 'Bundestagswahl 20,8 % (0:32)',
         'bfv': 'Verfassungsschutz und Gerichtsbeschluss (0:38)', 'siegmund': 'Sachsen-Anhalt: erster AfD-Ministerpräsident (0:47)', 'rede2025': '„Schmales Fenster“ (0:50)',
         'empfang': 'Meinung der Anhänger (0:53)', 'protest': 'Meinung der Kritiker (0:53)', 'portrait': 'Schlussfrage (0:58)'}
L = ['# Quellen- und Lizenzübersicht – Alice Weidel', '', 'Stand: 20.12.2026 · automatisch erzeugt aus `assets/fotos/fotos.json` (`python3 lizenzen.py`)', '',
     '## Bildmaterial (12 echte Fotos, davon 8 von Alice Weidel)', '',
     '| Szene | Datei | Beschreibung | Urheber / Nachweis (so im Bild eingeblendet) | Lizenz | Quelle |', '|---|---|---|---|---|---|']
for k, f in F.items():
    lic = re.search(r'CC[ -]BY[^,|/]*|CC0|gemeinfrei', f['nachweis']).group(0).strip()
    L.append(f"| {SZENE.get(k, k)} | `{f['datei']}` | {f.get('beschreibung', '')} | {f['nachweis']} | {lic} | [Commons]({f['quelle']}) |")
L += ['', '**Bearbeitung:** Alle Bilder wurden zugeschnitten, rot-schwarz eingefärbt (Duotone), animiert (Zoom/Schwenk) und mit Text überlagert. '
      'Wegen der CC-BY-SA-Fotos steht das Video unter CC BY-SA (3.0 DE / 4.0).', '',
      '**Lizenztexte:** CC BY 4.0: https://creativecommons.org/licenses/by/4.0/ · CC BY-SA 3.0: https://creativecommons.org/licenses/by-sa/3.0/ · '
      'CC BY-SA 3.0 DE: https://creativecommons.org/licenses/by-sa/3.0/de/ · CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/', '',
      '## Rechtliche Hinweise', '',
      '- **Alice Weidel** und **Ulrich Siegmund:** Personen des öffentlichen Lebens, gezeigt bei öffentlichen Auftritten im politischen Zusammenhang (§ 23 Abs. 1 Nr. 1 KUG).',
      '- **Zitat-Szene Riesa:** Vom Parteitag in Riesa gibt es kein freies Foto. Das Bild zeigt einen anderen Auftritt (Budapest, Mai 2025). Datum und Ort sind im Bild eingeblendet.',
      '- **Demonstration und Publikum:** Teilnehmende an Versammlungen (§ 23 Abs. 1 Nr. 3 KUG), niemand wird gezielt herausgestellt. Das Demo-Schild mit Weidels Namen ist eine Meinungsäußerung der Demonstrierenden und wird als Kritiker-Perspektive gekennzeichnet.', '',
      '## Weiteres Material', '',
      '| Element | Herkunft | Lizenz |', '|---|---|---|',
      '| Umfrage-Balken, Zähler, Stempel, Texteinblendungen, Übergänge | eigene Motion Graphics (render.py), keine KI-Bilder | eigenes Werk |',
      '| Schriften | Anton, Barlow Condensed, JetBrains Mono (Google Fonts) | SIL Open Font License |',
      '| Musik und Soundeffekte | prozedural synthetisiert (serie/assets/sound/sfx.py), keine Fremdmusik | eigenes Werk |',
      '| Sprecherstimme | Speko → Cartesia sonic-3.5, deutsche Stimme (KI-Stimme) | kommerziell nutzbar laut Anbieter; als KI gekennzeichnet |', '',
      '## Bewusst NICHT verwendet', '',
      '- Keine KI-generierten Bilder oder Personen.',
      '- Keine Fernsehbilder (ARD, ZDF, Phoenix) und keine Screenshots aus dem Musk-Gespräch auf X: urheberrechtlich geschützt.',
      '- Keine Bilder der Partnerin oder der Kinder: Privatsphäre.', '',
      '## Textquellen (Faktencheck)', '',
      '- Deutscher Bundestag, Abgeordnetenbiografie Dr. Alice Weidel – https://www.bundestag.de/abgeordnete/biografien/W/weidel_alice-1048026',
      '- Wikipedia (en): Alice Weidel – Goldman Sachs 2005–2006, Bank of China, Mandarin, Promotion 2011, AfD seit 2013 – https://en.wikipedia.org/wiki/Alice_Weidel',
      '- t-online: AfD-Chefin lebt in der Schweiz – https://www.t-online.de/nachrichten/deutschland/bundestagswahl/id_100606458/alice-weidel-afd-chefin-lebt-in-der-schweiz-regieren-aus-dem-ausland-.html',
      '- Stuttgarter Zeitung: Wo wohnt Alice Weidel wirklich? – https://www.stuttgarter-zeitung.de/panorama/schweiz-deutschland-wo-wohnt-alice-weidel-wirklich-steuern-78864551.html',
      '- ZDFheute: AfD-Bundesparteitag – Weidel zur Kanzlerkandidatin gewählt – https://www.zdfheute.de/politik/deutschland/afd-weidel-kanzlerkandidatin-100.html',
      '- derStandard: Remigration, Familie und Preußen – AfD beschloss Wahlprogramm (Zitat Weidel) – https://www.derstandard.at/story/3000000252515/remigration-familie-und-preussen-afd-beschloss-wahlprogramm',
      '- ZDFheute: Musk verschafft AfD Millionenpublikum – https://www.zdfheute.de/politik/deutschland/afd-musk-parteitag-weidel-100.html',
      '- LTO: VG Köln stoppt Hochstufung – AfD erstmal nicht „gesichert rechtsextrem“ (Az. 13 L 1109/25) – https://www.lto.de/recht/nachrichten/n/13l110925-vg-koeln-stoppt-hochstufung-afd-als-gesichert-rechtsextrem',
      '- ZDFheute: Beschluss – AfD nicht gesichert rechtsextremistisch, vorerst – https://www.zdfheute.de/politik/deutschland/afd-gericht-einstufung-rechtsextrem-100.html',
      '- CORRECTIV: Ab wann ist die AfD gesichert rechtsextrem? – https://correctiv.org/aktuelles/afd/2026/03/05/justiz-ab-wann-ist-die-afd-gesichert-rechtsextrem/',
      '- Infratest dimap: ARD-DeutschlandTrend Dezember 2026 – https://www.infratest-dimap.de/umfragen-analysen/bundesweit/ard-deutschlandtrend/2026/dezember/',
      '- YouGov: Sonntagsfrage Dezember 2026 – https://yougov.com/de-de/artikel/56160-yougov-sonntagsfrage-abstand-zwischen-afd-und-union-schrumpft-zwei-drittel-erwarten-ein-schlechtes-jahr-2027-fur-deutschland',
      '- leinetal24: INSA – AfD 28,5 %, Union bei 20 % – https://www.leinetal24.de/welt/trotz-plus-in-neuer-umfrage-union-kommt-der-afd-nicht-naeher-zr-94628773.html',
      '- echo24: Forsa – AfD mit 26 % vorn – https://www.echo24.de/welt/sonntagsfrage-aktuell-afd-vorn-spd-gewinnt-leicht-bei-forsa-zr-94629822.html',
      '- Landtag Sachsen-Anhalt: Ulrich Siegmund (AfD) ist Ministerpräsident – https://www.landtag.sachsen-anhalt.de/artikel/ulrich-siegmund-afd-ist-ministerpraesident',
      '- news.de (dpa): Weidel – schmales Fenster für AfD-Regierungschance im Bund – https://www.news.de/politik/860280319/weidel-schmales-fenster-fuer-afd-regierungschance-im-bund-alice-weidel-news-der-dpa-aktuell-zu-partei-und-afd/1/', '']
open(os.path.join(HERE, 'QUELLEN_LIZENZEN.md'), 'w').write('\n'.join(L))
cap = 'Bildnachweise: ' + ' | '.join(dict.fromkeys(f['nachweis'] for f in F.values())) + ' (Wikimedia Commons; bearbeitet)'
open(os.path.join(HERE, 'bildnachweise.txt'), 'w').write(cap + '\n')
print(cap)

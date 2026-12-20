"""Erzeugt QUELLEN_LIZENZEN.md und den Bildnachweis-Block für die Caption aus assets/fotos/fotos.json."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(HERE, 'assets', 'fotos', 'fotos.json')))
SZENE = {'infostand': 'Einstieg „Juli 2026, Infostand“ (0:00)', 'huefte': 'Name „Ulrich Siegmund“ (0:05)', 'landtag': '„5 Monate später regiert er“ (0:07)',
         'gespraech': 'CDU → AfD → Landtag (0:11)', 'eisleben': '„Seine stärkste Waffe: das Smartphone“ (0:15)', 'portrait': 'Meinung der Kritiker (0:21)',
         'zeitz': 'Verfassungsschutz-Einstufung (0:25)', 'fahne': 'Landtagswahl 43,8 % (0:30)', 'gegner': '8.12.: Gegner (0:36)',
         'anhaenger': '8.12.: Anhänger (0:36) und „Neuanfang“ (0:54)', 'fassade': '1. und 2. Wahlgang (0:39)', 'stehend': '„Erster AfD-Ministerpräsident“ (0:51)'}
L = ['# Quellen- und Lizenzübersicht – Ulrich Siegmund (60-Sekunden-Fassung)', '', 'Stand: 20.12.2026 · automatisch erzeugt aus `assets/fotos/fotos.json` (`python3 lizenzen.py`)', '',
     '## Bildmaterial (12 echte Fotos, davon 8 von Ulrich Siegmund)', '',
     '| Szene | Datei | Beschreibung | Urheber / Nachweis (so im Bild eingeblendet) | Lizenz | Quelle |', '|---|---|---|---|---|---|']
for k, f in F.items():
    lic = re.search(r'CC[ -]BY[^,|/]*|CC0|gemeinfrei', f['nachweis']).group(0).strip()
    L.append(f"| {SZENE.get(k, k)} | `{f['datei']}` | {f.get('beschreibung', '')} | {f['nachweis']} | {lic} | [Commons]({f['quelle']}) |")
L += ['', '**Bearbeitung:** Alle Bilder wurden zugeschnitten, rot-schwarz eingefärbt (Duotone), animiert (Zoom/Schwenk) und mit Text überlagert. '
      'Alle Fotos stehen unter CC BY-SA; die bearbeiteten Fassungen und damit das Video stehen unter derselben Lizenz (CC BY-SA 2.0 / 3.0 DE / 4.0).', '',
      '**Lizenztexte:** CC BY-SA 2.0: https://creativecommons.org/licenses/by-sa/2.0/ · CC BY-SA 3.0 DE: https://creativecommons.org/licenses/by-sa/3.0/de/ · '
      'CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/', '',
      '## Rechtliche Hinweise', '',
      '- **Ulrich Siegmund:** Person des öffentlichen Lebens (Ministerpräsident). Alle Fotos zeigen ihn bei öffentlichen Wahlkampfauftritten (§ 23 Abs. 1 Nr. 1 und 3 KUG). Er wird nur im politischen Zusammenhang gezeigt, ohne entstellende Bearbeitung.',
      '- **Personen im Hintergrund:** Teilnehmende an Infoständen, Kundgebungen und Demonstrationen (Versammlungen, § 23 Abs. 1 Nr. 3 KUG). Niemand wird gezielt herausgestellt.',
      '- Wikimedia Commons weist bei mehreren Bildern auf Persönlichkeitsrechte hin. Das betrifft die Nutzung außerhalb dieser Ausnahmen, etwa in der Werbung, und gilt hier nicht.', '',
      '## Weiteres Material', '',
      '| Element | Herkunft | Lizenz |', '|---|---|---|',
      '| Sitz-Halbrund (83 Sitze), Zähler, Stempel, Texteinblendungen, Übergänge | eigene Motion Graphics (render.py), keine KI-Bilder | eigenes Werk |',
      '| Schriften | Anton, Barlow Condensed, JetBrains Mono (Google Fonts) | SIL Open Font License |',
      '| Musik und Soundeffekte | prozedural synthetisiert (serie/assets/sound/sfx.py), keine Fremdmusik | eigenes Werk |',
      '| Sprecherstimme | Speko → Cartesia sonic-3.5, deutsche Stimme (KI-Stimme) | kommerziell nutzbar laut Anbieter; als KI gekennzeichnet |', '',
      '## Bewusst NICHT verwendet', '',
      '- Keine KI-generierten Bilder oder Personen.',
      '- Keine Screenshots aus Siegmunds TikTok- oder Instagram-Kanal, keine Fernsehbilder: urheberrechtlich geschützt.',
      '- Keine Pressefotos von Agenturen (dpa, Reuters, Getty): nicht frei lizenziert.', '',
      '## Textquellen (Faktencheck)', '',
      '- Landtag Sachsen-Anhalt: Ulrich Siegmund (AfD) ist Ministerpräsident – https://www.landtag.sachsen-anhalt.de/artikel/ulrich-siegmund-afd-ist-ministerpraesident',
      '- Tagesspiegel (dpa): Siegmund zum ersten AfD-Ministerpräsidenten gewählt (41 / 44 Stimmen) – https://www.tagesspiegel.de/politik/dpa-ministerprasidentenwahl-siegmund-zum-ersten-afd-ministerprasidenten-gewahlt-16379622.html',
      '- Volksstimme: Protokoll der Ministerpräsidentenwahl – https://www.volksstimme.de/sachsen-anhalt/landespolitik/ministerpraesidentenwahl-afd-ulrich-siegmund-minister-4366520',
      '- ZDFheute: Liveblog zur Wahl und Reaktionen – https://www.zdfheute.de/politik/deutschland/ministerpraesidentenwahl-sachsen-anhalt-afd-ulrich-siegmund-liveblog-100.html',
      '- leinetal24: Merz – „tiefe Zäsur für unser Land“ – https://www.leinetal24.de/welt/merz-kuendigt-statement-nach-siegmund-wahl-in-sachsen-anhalt-an-zr-94628853.html',
      '- ZDFheute: Merz – „Es bringt unsere Demokratie nicht um“ – https://www.zdfheute.de/politik/deutschland/friedrich-merz-was-nun-siegmund-wahl-100.html',
      '- Landeswahlleiterin: Sitzverteilung Landtag 2026 (AfD 39 von 83) – https://wahlergebnisse.sachsen-anhalt.de/wahlen/lt26/downloads/Sitzverteilung_Abgeordnete_LT_2026.pdf',
      '- ZDFheute: Historischer Sieg für die AfD (43,8 %) – https://www.zdfheute.de/politik/deutschland/landtagswahl-sachsen-anhalt-historisches-ergebnis-100.html',
      '- Verfassungsschutzbericht Sachsen-Anhalt 2025 (Einstufung des Landesverbands) – https://www.sachsen-anhalt.de/fileadmin/Bibliothek/Politik_und_Verwaltung/StK/STK/Startseite_pdf_Dokumente/Verfassungsschutzbericht_2025.pdf',
      '- beck-aktuell: AfD Sachsen-Anhalt gesichert rechtsextremistisch – https://www.beck-aktuell.de/daily/meldung/detail/verfassungsschutz--afd-sachsen-anhalt-gesichert-rechtsextremistisch',
      '- CORRECTIV: Wie stufen die Verfassungsschutzämter die AfD ein? (Verfahren in Sachsen-Anhalt läuft, Stand Juni 2026) – https://correctiv.org/aktuelles/afd/2026/06/17/wie-stuft-der-verfassungsschutz-die-afd-in-den-bundeslaendern-ein/',
      '- Wikipedia (en): Ulrich Siegmund – CDU 2008–2014, Landtag seit 2016 – https://en.wikipedia.org/wiki/Ulrich_Siegmund',
      '- Uni Potsdam, Social-Media-Monitor: politische TikTok-Profile im Wahlkampf – https://www.uni-potsdam.de/de/nachrichten/detail/2026-09-01-wer-im-wahlkampf-auf-social-media-gesehen-wird-potsdam-social-media-monitor-wertet-oeffentliche-daten-politischer-tiktok-profile-aus',
      '- Blick: Siegmunds Social-Media-Strategie (Kritiker-Perspektive) – https://www.blick.ch/ausland/afd-politiker-ulrich-siegmund-erreicht-in-den-sozialen-medien-millionen-diese-strategie-macht-ihn-zum-gefaehrlichsten-mann-deutschlands-id22194271.html', '']
open(os.path.join(HERE, 'QUELLEN_LIZENZEN.md'), 'w').write('\n'.join(L))
cap = 'Bildnachweise: ' + ' | '.join(dict.fromkeys(f['nachweis'] for f in F.values())) + ' (Wikimedia Commons; bearbeitet)'
open(os.path.join(HERE, 'bildnachweise.txt'), 'w').write(cap + '\n')
print(cap)

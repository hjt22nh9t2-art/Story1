"""Erzeugt QUELLEN_LIZENZEN.md und den Bildnachweis-Block für die Caption aus assets/fotos/fotos.json."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(HERE, 'assets', 'fotos', 'fotos.json')))
SZENE = {'jung': 'Titel (0:09) + „Promovierte Physikerin“ (0:12)', 'ministerin': '„Kohl macht sie zur Ministerin“ (0:17)',
         'cdu1999': 'Spendenaffäre / FAZ-Zitat (0:21)', 'kanzlerin': '„Die erste Bundeskanzlerin“ (0:28)',
         'f2015': '„Wir schaffen das“ (0:37)', 'putin': '„Ihr Erbe“ / russisches Gas (0:48)', 'spaet': '„Garantin der Stabilität?“ (0:54)',
         'kohl': 'Hook „gegen den Mann …“ (0:06)', 'atom': 'Fukushima (0:34)', 'chefin': 'CDU-Chefin (0:24)'}
L = ['# Quellen- und Lizenzübersicht – Angela Merkel', '', 'Stand: 20.12.2026 · automatisch erzeugt aus `assets/fotos/fotos.json` (`python3 lizenzen.py`)', '',
     '## Bildmaterial (Originalfotos)', '',
     '| Szene | Datei | Beschreibung | Urheber / Nachweis (so im Bild eingeblendet) | Lizenz | Quelle |', '|---|---|---|---|---|---|']
for k, f in F.items():
    lic = f['nachweis'].split('·')[-1].strip() if '·' in f['nachweis'] else f['nachweis'].split('/')[-1].strip()
    L.append(f"| {SZENE.get(k, k)} | `{f['datei']}` | {f.get('beschreibung', '')} | {f['nachweis']} | {lic} | [Commons]({f['quelle']}) |")
L += ['', '**Bearbeitung:** Alle Fotos wurden zugeschnitten, rot-schwarz eingefärbt (Duotone), animiert (Zoom/Schwenk) und mit Text überlagert. '
      'CC BY-SA-Material: Die bearbeiteten Fassungen stehen unter derselben Lizenz (CC BY-SA 3.0 DE / 4.0).', '',
      '**Lizenztexte:** CC BY 2.0: https://creativecommons.org/licenses/by/2.0/ · CC BY 3.0 DE: https://creativecommons.org/licenses/by/3.0/de/ · '
      'CC BY 4.0: https://creativecommons.org/licenses/by/4.0/ · CC BY-SA 3.0 DE: https://creativecommons.org/licenses/by-sa/3.0/de/ · '
      'CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/', '',
      '## Weiteres Material', '',
      '| Element | Herkunft | Lizenz |', '|---|---|---|',
      '| Karte Deutschland/DDR-Gebiet | deutschlandGeoJSON (github.com/isellsoap/deutschlandGeoJSON) | Open Data |',
      '| Zeitungsseite, Diagramme, Symbole, Übergänge | eigene Motion Graphics (render.py) | eigenes Werk |',
      '| Schriften | Anton, Barlow Condensed, JetBrains Mono (Google Fonts) | SIL Open Font License |',
      '| Musik und Soundeffekte | prozedural synthetisiert (serie/assets/sound/sfx.py) | eigenes Werk, keine Fremd-Samples |',
      '| Sprecherstimme | Speko → Inworld „Reinhard“ (KI-Stimme) | kommerziell nutzbar laut Anbieter; als KI gekennzeichnet |', '',
      '## Bewusst NICHT verwendet', '',
      '- Keine KI-generierten Bilder oder Videos von Angela Merkel oder anderen realen Personen.',
      '- Kein Videomaterial von ARD/ZDF/phoenix/Bundesregierung: Diese Mitschnitte sind öffentlich abrufbar, aber nicht frei lizenziert.',
      '- Kein Logo oder Titelkopf der FAZ; die Zeitungsseite ist eine generische Grafik.', '',
      '## Textquellen (Faktencheck)', '',
      '- German History in Documents (GHI): A. Merkel, FAZ-Gastbeitrag 22.12.1999 – https://germanhistorydocs.org/de/ein-neues-deutschland-1990-2023/der-partei-schaden-zugefuegt-22-dezember-1999',
      '- German History in Documents (GHI): „Wir schaffen das“, 31.08.2015 – https://germanhistorydocs.org/de/ein-neues-deutschland-1990-2023/wir-schaffen-das-angela-merkel-ueber-die-aufnahme-von-fluechtlingen-31-august-2015',
      '- ZDF/phoenix: Mitschnitt Sommerpressekonferenz 31.08.2015 – https://www.zdf.de/video/livestream/phoenix-collection-phoenix-2739734-126/phoenix-310815---wir-schaffen-das-100',
      '- Konrad-Adenauer-Stiftung, Biogramm Angela Merkel – https://www.kas.de/web/geschichte-der-cdu/personen/biogramm-detail/-/content/angela-merkel-1',
      '- Tagesspiegel: Amtszeit-Vergleich Merkel/Kohl – https://www.tagesspiegel.de/politik/was-diesen-machtwechsel-vom-abgang-helmut-kohls-unterscheidet-8016706.html',
      '- Tagesspiegel/dpa: Zehn Jahre „Wir schaffen das“ (890.000 Asylsuchende 2015) – https://www.tagesspiegel.de/politik/migrationspolitik-merkel-zu-migration-haben-so-vieles-geschafft-14222849.html',
      '- bpb: Reformbilanz der Regierungen Merkel – https://www.bpb.de/apuz/343509/eine-reformbilanz-der-regierungen-unter-angela-merkel', '']
open(os.path.join(HERE, 'QUELLEN_LIZENZEN.md'), 'w').write('\n'.join(L))
cap = 'Bildnachweise: ' + ' | '.join(f['nachweis'] for f in F.values()) + ' (Wikimedia Commons; bearbeitet)'
open(os.path.join(HERE, 'bildnachweise.txt'), 'w').write(cap + '\n')
print(cap)

"""Erzeugt QUELLEN_LIZENZEN.md und den Bildnachweis-Block für die Caption aus assets/fotos/fotos.json."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(HERE, 'assets', 'fotos', 'fotos.json')))
SZENE = {'hoersaal': '„3 Studiengänge abgebrochen“ (0:00) – Symbolfoto', 'regal': '„≈ 100 Mio. € Vermögen“ (0:02) – Symbolfoto',
         'zentrale': 'Titel (0:06) + Fusion zu The Quality Group (0:20)', 'shake': 'Start von More 2017 (0:10) – Symbolfoto',
         'produktion1': 'CVC kauft die Mehrheit (0:24)', 'boehmermann': 'ZDF Magazin Royale (0:34)', 'gericht': 'Landgericht Hamburg (0:38)',
         'luftbild': '> 1 Mrd. € Umsatz (0:43)', 'zypern': 'Family Office auf Zypern (0:49)', 'messe': 'Meinung „Vorbild“ (0:55) – Symbolfoto',
         'produktion2': 'Meinung „Werbemaschine“ (0:55) + Schlussfrage (0:59)'}
L = ['# Quellen- und Lizenzübersicht – Christian Wolf', '', 'Stand: 20.12.2026 · automatisch erzeugt aus `assets/fotos/fotos.json` (`python3 lizenzen.py`)', '',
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
      '## Warum kein Foto von Christian Wolf', '',
      '- Auf Wikimedia Commons und anderen freien Archiven gibt es **kein frei lizenziertes Foto von Christian Wolf** (Stand 20.12.2026). Seine Instagram-, TikTok- und YouTube-Bilder sowie Pressefotos sind urheberrechtlich geschützt.',
      '- Deshalb zeigt das Video sein Gesicht nicht und ersetzt es auch **nicht** durch eine KI-Figur. Stattdessen: echte Fotos der Firma (von The Quality Group selbst unter CC BY 4.0 freigegeben), echte Orte (Gericht, Zypern), Symbolfotos (als solche gekennzeichnet) und eigene Grafiken.',
      '- Wer eine Freigabe für ein Foto bekommt (z. B. vom Pressebereich von The Quality Group oder von Wolfs Team), kann es als Slot `portrait` in `fotos.json` eintragen.', '',
      '- **Jan Böhmermann:** Personenfoto (CC BY-SA 4.0). Persönlichkeitsrechte: Er ist Person des öffentlichen Lebens und wird im Zusammenhang mit seiner eigenen Sendung gezeigt.', '',
      '## Weiteres Material', '',
      '| Element | Herkunft | Lizenz |', '|---|---|---|',
      '| Smartphone mit Feed-Kacheln (ohne echte Inhalte), Zähler, Texteinblendungen, Übergänge | eigene Motion Graphics (render.py), keine KI-Bilder | eigenes Werk |',
      '| Schriften | Anton, Barlow Condensed, JetBrains Mono (Google Fonts) | SIL Open Font License |',
      '| Musik und Soundeffekte | prozedural synthetisiert (serie/assets/sound/sfx.py), keine Fremdmusik | eigenes Werk, keine Fremd-Samples |',
      '| Sprecherstimme | Speko → Cartesia sonic-3.5, deutsche Stimme (KI-Stimme) | kommerziell nutzbar laut Anbieter; als KI gekennzeichnet |', '',
      '## Bewusst NICHT verwendet', '',
      '- Keine KI-generierten Bilder oder Personen. Alle 11 Bilder im Video sind echte Fotos mit freier Lizenz.',
      '- Keine Screenshots aus Wolfs Social-Media-Kanälen, aus der ZDF-Sendung oder aus STRG_F: urheberrechtlich geschützt.',
      '- Keine More-Produktfotos aus Shop oder Werbung; Produktfotos im Video sind als Symbolfotos anderer Marken gekennzeichnet.',
      '- Keine unbelegten Vorwürfe: Boulevard-Berichte über Privates und Streitigkeiten mit anderen Influencern wurden nicht übernommen.', '',
      '## Textquellen (Faktencheck)', '',
      '- gruender.de: More-Gründer, Start 2017, Mitgründer, Studienabbrüche – https://www.gruender.de/online-marketing/more-nutrition-gruender/',
      '- business punk: Wolf nennt sein Vermögen (rund 100 Mio. €, eigene Angabe) – https://www.business-punk.com/brand/more-nutrition-gruender-christian-wolf-packt-aus-ueber-sein-vermoegen/',
      '- profil.at: „Das System Christian Wolf“ – Influencer-Marketing – https://profil.at/wirtschaft/der-tiktok-guru-das-system-christian-wolf-more-nutrition-influencer-marketing/403174226',
      '- CVC: Mehrheitsübernahme an The Quality Group, 19.05.2022 (Fusion von ESN und More im Dezember 2020) – https://www.cvc.com/media/news/2022/2022-05-19-cvc-fund-viii-to-acquire-majority-stake-in-the-quality-group/',
      '- Börsen-Zeitung: CVC kauft The Quality Group – https://www.boersen-zeitung.de/unternehmen-branchen/cvc-futtert-sich-fit-mit-kauf-von-the-quality-group-49b42562-d773-11ec-91db-7926653cc795',
      '- gannikus.de: Wolf zieht sich aus den sozialen Medien zurück (August 2023) – https://www.gannikus.de/news/christian-wolf-zieht-sich-aus-den-sozialen-medien-zurueck/',
      '- gannikus.de: Wolf ist bei More komplett raus (Unternehmensstatement) – https://www.gannikus.de/news/christian-wolf-zieht-sich-vollstaendig-aus-dem-more-nutrition-geschaeft-heraus/',
      '- Händlerbund: More Nutrition in der Kritik des ZDF Magazin Royale (16.11.2023) – https://ohn.haendlerbund.de/recht/rechtsfragen/139108-social-media-hype-more-nutrition-in-der-kritik-des-zdf-magazin-royale',
      '- web.de: Böhmermann warnt vor „Scientology zum Abnehmen“ – https://web.de/magazine/unterhaltung/tv-shows/zdf-magazin-royale-jan-boehmermann-warnt-scientology-abnehmen-38856144',
      '- Verbraucherzentrale NRW: Erfolg vor Gericht gegen More Nutrition – https://www.verbraucherzentrale.nrw/pressemeldungen/lebensmittel/verbraucherzentrale-nrw-erfolg-vor-gericht-gegen-more-nutrition-92924',
      '- LTO: LG Hamburg, Az. 315 O 175/22 – Werbung für Protein-Brownies irreführend – https://www.lto.de/recht/nachrichten/n/lg-hamburg-315o17522-werbung-more-nutrition-unzulaessige-irrefuehrung-verbraucherschutz-brownies',
      '- The Quality Group via yumda/Presseportal: erstmals über 1 Mrd. € Umsatz 2025, H1 2026 über 850 Mio. € – https://www.yumda.com/de/news/1189354/the-quality-group-steigert-den-umsatz-im-ersten-halbjahr-um-mehr-als-40-prozent-auf-ueber-850-millionen-euro.html',
      '- private banking magazin: Wolf baut sein Family Office aus (Paphos, Zypern) – https://www.private-banking-magazin.de/christian-wolf-baut-sein-family-office-aus/',
      '- Investmentweek: Christian Wolf und More – wie groß ist sein Einfluss noch? (Dez. 2026) – https://www.investmentweek.com/christian-wolf-und-more-wie-gross-ist-sein-einfluss-noch/', '']
open(os.path.join(HERE, 'QUELLEN_LIZENZEN.md'), 'w').write('\n'.join(L))
cap = 'Bildnachweise: ' + ' | '.join(dict.fromkeys(f['nachweis'] for f in F.values())) + ' (Wikimedia Commons; bearbeitet)'
open(os.path.join(HERE, 'bildnachweise.txt'), 'w').write(cap + '\n')
print(cap)

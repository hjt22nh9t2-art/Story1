"""Erzeugt QUELLEN_LIZENZEN.md und den Bildnachweis-Block für die Caption aus assets/fotos/fotos.json."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(HERE, 'assets', 'fotos', 'fotos.json')))
SZENE = {'marquee': 'Einstieg: Film (0:00)', 'nyse_flag': '„Opfer: nur ein Bruchteil“ (0:03), Meinung Kritiker (0:54)', 'b2017': 'Name (0:05), „Heute“ (0:50), Schlussfrage (0:57)',
         'wallst': '„Der echte Wolf of Wall Street“ (0:07)', 'bronx': 'Geboren in der Bronx, mit 25 pleite (0:08)', 'lake': '1989: Stratton Oakmont, Lake Success (0:11)',
         'genf': 'Millionen in die Schweiz (0:21)', 'nyse2012': '1.513 Anleger, ≈ 200 Mio. $ (0:23)', 'gericht': '1999 schuldig, Entschädigung (0:26, 0:31)',
         'taft': '22 Monate Haft, Taft (0:28)', 'b2010': 'Buch (0:37), Meinung Fans (0:54)', 'scorsese': 'Regie Scorsese (0:38)', 'dicaprio': 'DiCaprio (0:40)',
         'dicaprio2': '„Die Pointe“ (0:42)', 'kl': '1MDB-Vorwurf, Kuala Lumpur (0:43)', 'doj': 'Vergleich 60 Mio. $ (0:47)'}
L = ['# Quellen- und Lizenzübersicht – Jordan Belfort', '', 'Stand: 21.12.2026 · automatisch erzeugt aus `assets/fotos/fotos.json` (`python3 lizenzen.py`)', '',
     '## Bildmaterial (16 echte Fotos, davon 2 von Jordan Belfort und 3 von Scorsese/DiCaprio bei Filmpremieren)', '',
     '| Szene | Datei | Beschreibung | Urheber / Nachweis (so im Bild eingeblendet) | Lizenz | Quelle |', '|---|---|---|---|---|---|']
for k, f in F.items():
    m = re.search(r'CC[ -]BY[^,|/]*|CC0|gemeinfrei', f['nachweis'])
    L.append(f"| {SZENE.get(k, k)} | `{f['datei']}` | {f.get('beschreibung', '')} | {f['nachweis']} | {m.group(0).strip()} | [Commons]({f['quelle']}) |")
L += ['', '**Bearbeitung:** Alle Bilder wurden zugeschnitten, rot-schwarz eingefärbt (Duotone), animiert und mit Text überlagert. '
      'Wegen der CC-BY-SA-Fotos steht das Video unter CC BY-SA 4.0.', '',
      '**Lizenztexte:** CC BY 2.0: https://creativecommons.org/licenses/by/2.0/ · CC BY 3.0: https://creativecommons.org/licenses/by/3.0/ · CC BY 4.0: https://creativecommons.org/licenses/by/4.0/ · '
      'CC BY-SA 2.0: https://creativecommons.org/licenses/by-sa/2.0/ · CC BY-SA 3.0: https://creativecommons.org/licenses/by-sa/3.0/ · CC BY-SA 3.0 FR: https://creativecommons.org/licenses/by-sa/3.0/fr/ · CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/', '',
      '## Rechtliche Hinweise', '',
      '- **Jordan Belfort, Martin Scorsese, Leonardo DiCaprio:** Personen der Zeitgeschichte, gezeigt bei öffentlichen Auftritten (Interview, Premieren) (§ 23 Abs. 1 Nr. 1 KUG). DiCaprio und Scorsese erscheinen nur im Zusammenhang mit dem Film, ihnen wird nichts vorgeworfen. Das steht auch im Bild.',
      '- **Belfort 2017:** Standbild aus einem YouTube-Interview, das der Kanal unter CC BY 3.0 veröffentlicht hat (auf Commons geprüft).',
      '- **Belfort 2010:** Das Original ist klein (269 px). Es wird deshalb als gerahmter Abzug gezeigt und nicht formatfüllend.',
      '- **Gebäude und Orte** (NYSE, Gericht Brooklyn, Gefängnis Taft, Justizministerium, Genf, Kuala Lumpur, Lake Success, Bronx) sind reine Ortsbilder. Datum und Ort sind eingeblendet. Das Genf-Foto zeigt keine bestimmte Bank.', '',
      '## Bewusst NICHT verwendet', '',
      '- **Keine Filmszenen, Filmplakate oder Trailer-Bilder** aus „The Wolf of Wall Street“ (Paramount/Red Granite): urheberrechtlich geschützt. Gezeigt wird nur eine Kinoanzeigetafel im öffentlichen Raum (CC-Foto).',
      '- Keine KI-generierten Bilder oder Personen.',
      '- Keine Pop-Art-Porträts von Belfort (Commons): Kunstwerke, keine Originalfotos.',
      '- Kein Foto „Artur Shakhnazarov With Jordan Belfort“ (Commons, CC0): Der Uploader ist selbst abgebildet, der Fotograf ist unklar.', '',
      '## Fakt, Vorwurf, Meinung', '',
      '- **Fakt (Urteil):** Belfort bekannte sich 1999 des Wertpapierbetrugs und der Geldwäsche schuldig. 2003 wurde er zu 4 Jahren verurteilt und saß 22 Monate (Taft). Die Entschädigung wurde auf 110,4 Mio. $ für 1.513 Geschädigte festgesetzt.',
      '- **Schätzung:** „Bei den Opfern kommt rund ein Achtel an“: Laut Analysen der Gerichtsakten wurden ca. 12–13 % der 110,4 Mio. $ ausgezahlt. Eine offizielle Schlussabrechnung gibt es nicht.',
      '- **Vorwurf, mit Vergleich beendet:** Laut US-Justizministerium (Klage 2016) wurde der Film mit Geld finanziert, das aus dem malaysischen Staatsfonds 1MDB veruntreut wurde. Red Granite zahlte 2018 60 Mio. $ ohne Schuldeingeständnis. DiCaprio wurde nichts vorgeworfen.',
      '- **Bericht:** Die Zahlungspflicht endete laut TMZ am 28.04.2026 (20-Jahres-Frist). Belfort sagt, er habe die Entschädigung „erfüllt“.',
      '- **Meinung:** „Comeback“ (Fans) und „Hohn für die Opfer“ (Kritiker) sind als Meinung gekennzeichnet.', '',
      '## Textquellen (Faktencheck)', '',
      '- Wikipedia (en): Jordan Belfort – https://en.wikipedia.org/wiki/Jordan_Belfort',
      '- Wikipedia (en): Stratton Oakmont (Sitz 1979 Marcus Avenue, Lake Success) – https://en.wikipedia.org/wiki/Stratton_Oakmont',
      '- Bloomberg: Jordan Belfort, the Real Wolf of Wall Street (2013) – https://www.bloomberg.com/news/articles/2013-11-07/jordan-belfort-the-real-wolf-of-wall-street',
      '- CNN Money: Bericht zur Entschädigung, 31.12.2013 – https://money.cnn.com/2013/12/31/news/economy/wolf-wall-street/',
      '- MoneyWeek: Great frauds in history – Jordan Belfort and Stratton Oakmont – https://moneyweek.com/512249/great-frauds-in-history-jordan-belfort-and-stratton-oakmont',
      '- CNBC: Wolf of Wall Street producers pay $60 million to settle US lawsuit linked to 1MDB (2018) – https://www.cnbc.com/2018/03/07/the-wolf-of-wall-street-producers-pay-60-million-to-settle-us-lawsuit-linked-to-1mdb.html',
      '- CNN Money: Red Granite settlement (2018) – https://money.cnn.com/2018/03/07/media/wolf-wall-street-red-granite-1mdb-settlement/index.html',
      '- TMZ: Jordan Belfort finally free from court-ordered restitution (13.07.2026) – https://www.tmz.com/2026/07/13/jordan-belfort-done-with-court-ordered-restitution/',
      '- Crowdfunded Wealth: Belforts 110-Mio.-Entschädigung, was die Gerichtsakten zeigen – https://www.crowdfundedwealth.com/articles/jordan-belfort-wolf-of-wall-street-restitution-what-court-records-show',
      '- Variety: Docuseries „The Real Wolf of Wall Street“ bei Paramount+ (2026) – https://variety.com/2026/tv/news/jordan-belfort-docuseries-real-wolf-of-wall-street-1236641049/', '']
open(os.path.join(HERE, 'QUELLEN_LIZENZEN.md'), 'w').write('\n'.join(L))
cap = 'Bildnachweise: ' + ' | '.join(dict.fromkeys(f['nachweis'] for f in F.values())) + ' (Wikimedia Commons; bearbeitet)'
open(os.path.join(HERE, 'bildnachweise.txt'), 'w').write(cap + '\n')
print(cap)

"""Erzeugt QUELLEN_LIZENZEN.md und den Bildnachweis-Block für die Caption aus assets/fotos/fotos.json."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(HERE, 'assets', 'fotos', 'fotos.json')))
SZENE = {'ven1': '„Mehr als Muskeln“ (0:40), Schlussfrage (0:59)', 'ven2': 'The Smashing Machine (0:42)', 'ven3': 'Venedig 15 Minuten (0:45), Meinung Fans (0:55)',
         'ven4': 'Einstieg 7 $ (0:00), „Er weint“ (0:46)', 'vater': 'Wrestler-Familie (0:10)', 'opa': 'Wrestler-Familie (0:10)', 'wwf': 'Wrestler, Buhrufe (0:12)',
         'kotr': 'The Rock (0:15)', 'wm28': 'Superstar der WWE (0:16)', 'fast5': 'Hollywood (0:18)', 'gijoe': 'Seven Bucks (0:25)', 'portrait': 'Name (0:07)',
         'pentagon': '„Das Bild bekommt Risse“ (0:29)', 'eyebrow': 'Seine Antwort (0:37)', 'globes': 'Golden-Globe-Nominierung (0:51)', 'met2': 'Jumanji an Weihnachten (0:53)',
         'wm32': 'Meinung Kritiker (0:55)'}
L = ['# Quellen- und Lizenzübersicht – Dwayne „The Rock“ Johnson', '', 'Stand: 21.12.2026 · automatisch erzeugt aus `assets/fotos/fotos.json` (`python3 lizenzen.py`)', '',
     '## Bildmaterial (17 echte Fotos, davon 14 mit Dwayne Johnson)', '',
     '| Szene | Datei | Beschreibung | Urheber / Nachweis (so im Bild eingeblendet) | Lizenz | Quelle |', '|---|---|---|---|---|---|']
for k, f in F.items():
    m = re.search(r'CC[ -]BY[^,|/]*|CC0|gemeinfrei', f['nachweis'])
    L.append(f"| {SZENE.get(k, k)} | `{f['datei']}` | {f.get('beschreibung', '')} | {f['nachweis']} | {m.group(0).strip()} | [Commons]({f['quelle']}) |")
L += ['', '**Bearbeitung:** Alle Bilder wurden zugeschnitten, rot-schwarz eingefärbt (Duotone), animiert und mit Text überlagert. '
      'Wegen der CC-BY-SA-Fotos steht das Video unter CC BY-SA 4.0.', '',
      '**Lizenztexte:** CC BY 2.0: https://creativecommons.org/licenses/by/2.0/ · CC BY 3.0: https://creativecommons.org/licenses/by/3.0/ · CC BY 4.0: https://creativecommons.org/licenses/by/4.0/ · '
      'CC BY-SA 2.0: https://creativecommons.org/licenses/by-sa/2.0/ · CC BY-SA 3.0: https://creativecommons.org/licenses/by-sa/3.0/ · CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/', '',
      '## Rechtliche Hinweise', '',
      '- **Dwayne Johnson und andere Prominente** (Vin Diesel, Paul Walker, Ludacris, Jordana Brewster, Pamela Anderson, Carey Mulligan, Lauren Hashian): Personen der Zeitgeschichte bei öffentlichen Auftritten (§ 23 Abs. 1 Nr. 1 KUG). Ihnen wird nichts vorgeworfen.',
      '- **Rocky Johnson und Peter Maivia:** Auf Commons als gemeinfrei markiert (US-Veröffentlichung ohne Copyright-Vermerk, Urheber unbekannt). Das ist eine Angabe von Commons. Eine eigene Prüfung des Erstdrucks war nicht möglich.',
      '- **Pentagon-Fotos 2023:** Werke von US-Bundesbediensteten, gemeinfrei. Kein Hinweis auf Unterstützung durch das US-Militär.',
      '- **Golden-Globes-Foto:** stammt von 2025, also aus dem Vorjahr seiner Nominierung. Das Datum ist eingeblendet.',
      '- **Kleine Originale** (WWF-Champion 400 px, Golden Globes 573 px) werden als gerahmter Abzug gezeigt, nicht formatfüllend.', '',
      '## Bewusst NICHT verwendet', '',
      '- **Keine Filmszenen, Filmplakate oder Trailer** (The Smashing Machine, Red One, Jumanji, Fast & Furious): urheberrechtlich geschützt.',
      '- **Keine WWE-TV-Bilder und keine Logos.** Die Wrestling-Fotos sind Zuschauerfotos unter CC-Lizenz.',
      '- **Kein Foto aus seiner Football-Zeit** (Miami, Calgary): Es gibt kein frei lizenziertes Foto. Stattdessen eine Textgrafik.',
      '- Keine KI-generierten Bilder oder Personen.', '',
      '## Fakt, Vorwurf, Meinung', '',
      '- **Fakt / eigene Erzählung:** 1995 von den Calgary Stampeders (CFL) aussortiert. Die „7 Dollar“ sind seine eigene Darstellung, nach der auch seine Firma Seven Bucks benannt ist.',
      '- **Fakt:** Vater Rocky Johnson und Großvater Peter Maivia waren Wrestler. WWF-Debüt 1996 als „Rocky Maivia“, anfangs mit Buhrufen.',
      '- **Fakt:** Forbes 2019: bestbezahlter Schauspieler, rund 89,4 Mio. $ (Juni 2018 bis Juni 2019).',
      '- **Vorwurf:** TheWrap (30.04.2024) berichtete mit anonymen Quellen, er sei am Set von „Red One“ bis zu 8 Stunden zu spät gekommen, das Budget sei gestiegen. Amazon MGM nannte das „falsch“. Johnson räumte ein, manchmal zu spät gewesen zu sein, sah darin aber kein Problem (sinngemäß).',
      '- **Fakt:** „The Smashing Machine“ (Regie Benny Safdie): Premiere in Venedig am 01.09.2025 mit rund 15 Minuten stehendem Applaus, Johnson weinte. US-Start im Oktober 2025 mit 5,9 Mio. $, sein schwächster Start. Erste Golden-Globe-Nominierung (Bester Hauptdarsteller Drama), aber keine Oscar-Nominierung.',
      '- **Fakt (Stand 21.12.2026):** „Jumanji: Open World“ startet am 25.12.2026 in den USA.',
      '- **Meinung:** „Härtester Arbeiter Hollywoods“ (Fans) und „nur noch eine Marke“ (Kritiker) sind im Bild als Meinung markiert.', '',
      '## Textquellen (Faktencheck)', '',
      '- The Globe and Mail: Dwayne Johnson und die Calgary Stampeders – https://www.theglobeandmail.com/news/alberta/dwayne-johnson-the-rock-calgary-stampeders/article36282340/',
      '- Global News: Johnson dankt Wally Buono („Best thing that never happened“) – https://globalnews.ca/news/4383732/dwayne-johnson-bc-lions-the-rock',
      '- NBC News: Johnson führt die Forbes-Liste 2019 an – https://www.nbcnews.com/pop-culture/celebrity/dwayne-johnson-leads-forbes-list-highest-paid-actors-n1044896',
      '- TheWrap: „Red One“ Down (30.04.2024) – https://thewrap.com/dwayne-johnson-red-one-late-budget-problems',
      '- Just Jared: Studio nennt Bericht „false“ – https://www.justjared.com/2024/04/30/dwayne-the-rock-johnson-lateness-report-slammed-by-studio-ridiculous-false/',
      '- The Hollywood Reporter: Johnsons Stellungnahme – https://www.hollywoodreporter.com/movies/movie-news/dwayne-johnson-late-to-set-pees-in-bottles-explaination-1236058385/',
      '- CBC: 15 Minuten stehender Applaus in Venedig – https://www.cbc.ca/lite/story/1.7622879',
      '- Variety: Premiere in Venedig – https://au.variety.com/2025/film/news/the-rock-venice-smashing-machine-premiere-standing-ovation-27098',
      '- TheWrap: Startwochenende 5,9 Mio. $ – https://www.thewrap.com/dwayne-johnson-smashing-machine-box-office-flop-explained',
      '- The Hollywood Reporter: Golden-Globe-Nominierung – https://www.hollywoodreporter.com/movies/movie-news/dwayne-johnson-golden-globes-nomination-smashing-machine-1236444898/',
      '- Vice: Oscar-Nominierung nur für Maske, Johnson leer ausgegangen – https://www.vice.com/en/article/the-smashing-machine-earns-oscar-nomination-dwayne-johnson-snubbed/',
      '- Particle / Hollywood Reporter: „Jumanji: Open World“ startet am 25.12.2026 – https://particle.news/story/jumanji-open-world-tracks-to-4547-million-opening-weekend', '']
open(os.path.join(HERE, 'QUELLEN_LIZENZEN.md'), 'w').write('\n'.join(L))
cap = 'Bildnachweise: ' + ' | '.join(dict.fromkeys(f['nachweis'] for f in F.values())) + ' (Wikimedia Commons; bearbeitet)'
open(os.path.join(HERE, 'bildnachweise.txt'), 'w').write(cap + '\n')
print(cap)

import sys, json, datetime as dt
from kern import *

OUT = sys.argv[1] if len(sys.argv) > 1 else 'Immobilien_Investment_Profi.xlsx'
B = Book(OUT); B.ranges = {}
D = dt.date
STD = [2, 42, 28, 44, 2, 42, 27, 44]
NAVSTD = {1: ('◄ Dashboard', 'DASHBOARD'), 2: ('Bewertung', 'BEWERTUNG'), 3: ('Anleitung', 'ANLEITUNG'), 5: ('Szenarioanalyse', 'SZENARIOANALYSE'), 6: ('Prüfung', 'PRÜFUNG'), 7: ('Einstellungen', 'EINSTELLUNGEN')}
S_IN, S_CALC, S_SET = '#2F5D8C', '#2E7D5B', '#7A828C'

# Blätter in Reihenfolge anlegen
dash = B.sheet('DASHBOARD', 'Immobilien-Investment-Profi', '', [1.5] + [13.5, 13.5, 1.2] * 6, tab=NAVY, lastcol=17)
im = B.sheet('IMMOBILIENDATEN', 'Immobiliendaten', 'Grunddaten des Objekts – hier beginnt jede Analyse', STD, S_IN)
kn = B.sheet('KAUFNEBENKOSTEN', 'Kaufnebenkosten', 'Grunderwerbsteuer nach Bundesland, Notar, Grundbuch, Makler und sonstige Erwerbskosten', STD, S_IN)
fi = B.sheet('FINANZIERUNG', 'Finanzierung', 'Annuitätendarlehen mit Zinsbindung, Anschlusszins, Sondertilgung und 100-/110-%-Finanzierung', STD, S_IN)
re_ = B.sheet('RENOVIERUNG & SANIERUNG', 'Renovierung & Sanierung', 'Gewerke, bezahlte Kosten und kalkulatorische Eigenleistung strikt getrennt', [2, 26, 28, 14, 14, 13, 13, 14, 15, 15, 12, 12, 9], S_IN)
ve = B.sheet('VERMIETUNG & CASHFLOW', 'Vermietung & Cashflow', 'Wirtschaftlichkeit der vermieteten Immobilie (Buy & Hold)', STD, S_IN)
st = B.sheet('STEUERN & AfA', 'Steuern & AfA', 'Modellrechnung nach deutschem Steuerrecht – ersetzt keine Steuerberatung', [2, 42, 31, 34] + [17.5] * 9, S_IN)
fl = B.sheet('FIX & FLIP', 'Fix & Flip', 'Kaufen, renovieren, verkaufen – inkl. Kaufpreisrechner und Steuer-Modellrechnung', [2, 42, 18, 18, 18, 2, 42, 30, 46], S_IN)
ma = B.sheet('MARKTANALYSE', 'Marktanalyse', 'Alle Marktdaten werden manuell mit Datum und Quelle erfasst – das Tool liefert keine eigenen Marktdaten', [2, 42, 20, 15, 17, 15, 17, 24, 24, 44], S_IN)
sz = B.sheet('SZENARIOANALYSE', 'Szenarioanalyse', 'Optimistisch, realistisch, pessimistisch – vor Steuern, automatisch aus dem Hauptmodell abgeleitet', [2, 40] + [17] * 11, S_CALC)
tp = B.sheet('TILGUNGSPLAN', 'Tilgungsplan', 'Monatliche Aufschlüsselung über bis zu 40 Jahre', [2, 8, 13, 8, 17, 11, 15, 15, 15, 15, 15, 17, 17], S_CALC, freeze=5)
vm = B.sheet('VERMÖGENSENTWICKLUNG', 'Langfristige Vermögensentwicklung', '30-Jahres-Projektion: Wert, Schulden, Cashflow, Steuern und Eigenkapital', [2, 34] + [16] * 14, S_CALC)
mk = B.sheet('MAX. KAUFPREIS', 'Maximaler Kaufpreis (Buy & Hold)', 'Höchster Kaufpreis, bei dem Ihre persönlichen Mindestziele noch erreicht werden', [2, 44, 17, 12, 20, 18, 16, 46], S_CALC)
ov = B.sheet('OBJEKTVERGLEICH', 'Objektvergleich', 'Bis zu zehn Immobilien nebeneinander – Zeile 1 übernimmt automatisch das aktuelle Objekt', [2, 5, 36] + [17] * 14, S_CALC, freezecol=3)
eo = B.sheet('EIGENKAPITALOPTIMIERUNG', 'Eigenkapitaloptimierung', 'Wirkung unterschiedlicher Eigenkapitalquoten auf Rate, Cashflow und Rendite', [2, 44] + [14] * 8, S_CALC)
sv = B.sheet('STRATEGIEVERGLEICH', 'Strategievergleich', 'Buy & Hold und Fix & Flip für dasselbe Objekt', [2, 46, 22, 22, 22, 52], S_CALC)
bw = B.sheet('BEWERTUNG', 'Bewertung & Investitionsampel', 'Nachvollziehbare Punktbewertung und persönliche Ziele – alle Schwellenwerte anpassbar', [2, 40, 15, 13, 13, 13, 13, 11, 11, 13, 40], S_SET)
es = B.sheet('EINSTELLUNGEN', 'Einstellungen & Stammdaten', 'Steuersätze, Listen und Rechengrößen – bei Gesetzesänderungen hier aktualisieren', [2, 40, 17, 52, 2, 34, 34, 34, 34], S_SET)
pr = B.sheet('PRÜFUNG', 'Modellprüfung', 'Automatische Kontrollrechnungen und Vollständigkeitsprüfung der Eingaben', [2, 62, 20, 20, 16, 14, 46], S_SET)
an = B.sheet('ANLEITUNG', 'Anleitung', 'So arbeiten Sie mit dem Tool', [2, 30, 110], S_SET)
for w in (im, kn, fi, ve): B.nav(w, NAVSTD)
for w in (re_, st, fl, ma, sz, vm, mk, ov, eo, sv, bw, es, pr, an, tp):
    B.nav(w, {1: ('◄ Dashboard', 'DASHBOARD')})

# ============================================================ EINSTELLUNGEN
B.section(es, 4, 1, 'Grunderwerbsteuer nach Bundesland')
for c, t in ((1, 'Bundesland'), (2, 'Steuersatz'), (3, 'Hinweis')): es.write(5, c, t, B.head())
LAND = [('Baden-Württemberg', .05, ''), ('Bayern', .035, ''), ('Berlin', .06, ''), ('Brandenburg', .065, ''),
        ('Bremen', .055, 'seit 01.07.2025 (zuvor 5,0 %)'), ('Hamburg', .055, 'seit 01.01.2023'), ('Hessen', .06, ''), ('Mecklenburg-Vorpommern', .06, ''),
        ('Niedersachsen', .05, ''), ('Nordrhein-Westfalen', .065, 'Senkung auf 5,0 % nur als Gesetzentwurf eingebracht (Drs. 18/21628)'), ('Rheinland-Pfalz', .05, ''), ('Saarland', .065, ''),
        ('Sachsen', .055, 'seit 01.01.2023 – Standardwert dieses Tools'), ('Sachsen-Anhalt', .05, ''), ('Schleswig-Holstein', .065, ''), ('Thüringen', .05, 'seit 01.01.2024 (zuvor 6,5 %)')]
for i, (l, p, h) in enumerate(LAND):
    r = 6 + i; es.write(r, 1, l, B.lab()); B.I(es, r, 2, p, B.inp(PCTIN), dv=P30); es.write(r, 3, h, B.hint(indent=1))
B.ranges['landnamen'] = ('EINSTELLUNGEN', 6, 1, 21, 1); B.ranges['landsatz'] = ('EINSTELLUNGEN', 6, 2, 21, 2)
B.note(es, 22, 1, 3, 'Stand: Dezember 2026. Steuersätze sind Ländersache und können sich ändern – vor jedem Kauf beim zuständigen Finanzamt bzw. Landesportal prüfen und hier überschreiben.', 109, 'warn')
B.section(es, 24, 1, 'Steuerliche Rechengrößen')
r = 25
for k, l, v, nf, h, dv in [
    ('t_grenze15', 'Grenze anschaffungsnahe Herstellungskosten', .15, PCTIN, '§ 6 Abs. 1 Nr. 1a EStG – bezogen auf die Anschaffungskosten des Gebäudes', P100),
    ('t_frist', 'Betrachtungszeitraum (Monate)', 36, '0', 'Drei Jahre ab Anschaffung, taggenau', integer(1, 120, 'Monate eingeben')),
    ('t_afa_neu', 'AfA – Fertigstellung ab 01.01.2023', .03, PCTIN, '§ 7 Abs. 4 Satz 1 Nr. 2 a EStG (Wohngebäude)', P100),
    ('t_afa_mid', 'AfA – Fertigstellung 1925 bis 2022', .02, PCTIN, '§ 7 Abs. 4 Satz 1 Nr. 2 b EStG', P100),
    ('t_afa_alt', 'AfA – Fertigstellung vor 1925', .025, PCTIN, '§ 7 Abs. 4 Satz 1 Nr. 2 c EStG', P100),
    ('t_afa_deg', 'Degressive AfA (vom Restwert)', .05, PCTIN, '§ 7 Abs. 5a EStG – nur neue Wohngebäude, Baubeginn bzw. Kaufvertrag 01.10.2023 bis 30.09.2029', P100),
    ('t_kueche', 'Nutzungsdauer Einbauküche (Jahre)', 10, '0', 'BFH, Urteil vom 03.08.2016 – IX R 14/15: einheitliches Wirtschaftsgut, 10 Jahre', integer(1, 30, 'Jahre eingeben')),
    ('t_spek', 'Veräußerungsfrist Privatvermögen (Jahre)', 10, '0', '§ 23 Abs. 1 Nr. 1 EStG', integer(0, 30, 'Jahre eingeben')),
    ('t_frei23', 'Freigrenze private Veräußerungsgeschäfte', 1000, EUR, '§ 23 Abs. 3 EStG – Freigrenze, kein Freibetrag', POS),
    ('t_messz', 'Gewerbesteuer-Messzahl', .035, PCTIN, '§ 11 Abs. 2 GewStG', P100),
    ('t_gewfb', 'Gewerbesteuer-Freibetrag', 24500, EUR, '§ 11 Abs. 1 GewStG – nur natürliche Personen und Personengesellschaften', POS),
    ('t_anr', 'Anrechnungsfaktor auf die Einkommensteuer', 4, '0.0', '§ 35 EStG – höchstens tatsächlich gezahlte Gewerbesteuer', dec(0, 10, 'Faktor eingeben')),
    ('t_kst', 'Körperschaftsteuer inkl. SolZ', .15825, '0.000%', '15 % KSt + 5,5 % SolZ; ab 2028 gesetzlich stufenweise sinkend', P100)]:
    B.rin(es, r, 1, k, l, v, nf, h, dv, hw=52); r += 1
LISTS = {
 'art': ['Eigentumswohnung', 'Mehrfamilienhaus', 'Einfamilienhaus', 'Zweifamilienhaus', 'Reihenhaus', 'Doppelhaushälfte', 'Mehrere Wohneinheiten'],
 'zustand': ['Neubau / neuwertig', 'Saniert / modernisiert', 'Gepflegt', 'Renovierungsbedürftig', 'Sanierungsbedürftig', 'Abbruchreif / Rohzustand'],
 'finart': ['Eigenkapital vorgeben', 'Darlehensbetrag vorgeben', '100-%-Finanzierung', '110-%-Finanzierung'],
 'anschl': ['Rate beibehalten', 'Volltilgung bis Laufzeitende'],
 'steuerart': ['Erhaltungsaufwand', 'Jährlich übliche Erhaltung', 'Wesentliche Verbesserung (HK)', 'Erweiterung / Ausbau (HK)', 'Einbauküche (eigene AfA)', 'Nicht abziehbar'],
 'afaart': ['Automatisch nach Baujahr', 'Linear 3,0 % (ab 2023)', 'Linear 2,0 % (1925–2022)', 'Linear 2,5 % (vor 1925)', 'Degressiv 5 % (§ 7 Abs. 5a)', 'Individueller Satz (Gutachten)'],
 'flipst': ['Gewerblicher Grundstückshandel', 'Privates Veräußerungsgeschäft', 'GmbH'],
 'janein': ['Ja', 'Nein']}
TIT = {'art': 'Immobilienart', 'zustand': 'Zustand', 'finart': 'Finanzierungsart', 'anschl': 'Anschlussfinanzierung', 'steuerart': 'Steuerliche Einordnung Gewerke', 'afaart': 'AfA-Methode', 'flipst': 'Steuerliche Behandlung Flip', 'janein': 'Ja / Nein'}
B.section(es, 4, 5, 'Auswahllisten (nicht ändern – Formeln greifen darauf zu)', 4)
pos = {'art': (5, 5), 'zustand': (5, 6), 'finart': (5, 7), 'anschl': (5, 8), 'steuerart': (15, 5), 'afaart': (15, 6), 'flipst': (15, 7), 'janein': (15, 8)}
DV = {}
for k, (r0, c0) in pos.items():
    es.write(r0, c0, TIT[k], B.head())
    for i, v in enumerate(LISTS[k]): es.write(r0 + 1 + i, c0, v, B.out(align='left'))
    DV[k] = lst(f"='EINSTELLUNGEN'!{rc(r0+1,c0,1,1)}:{rc(r0+len(LISTS[k]),c0,1,1)}")
DV['land'] = lst("='EINSTELLUNGEN'!$B$7:$B$22")

# ============================================================ IMMOBILIENDATEN
B.section(im, 4, 1, 'Objekt'); r = 5
for k, l, v, nf, h, dv in [
    ('name', 'Objektname', 'BEISPIEL – Musterwohnung', TXT, 'Alle Werte sind Beispieldaten – bitte überschreiben', None),
    ('adresse', 'Adresse', 'Musterstraße 1', TXT, '', None),
    ('stadt', 'Stadt', 'Musterstadt', TXT, '', None),
    ('stadtteil', 'Stadtteil', 'Zentrum', TXT, '', None),
    ('land', 'Bundesland', 'Sachsen', TXT, 'Steuert die Grunderwerbsteuer', DV['land']),
    ('art', 'Immobilienart', 'Eigentumswohnung', TXT, '', DV['art']),
    ('baujahr', 'Baujahr (Fertigstellung)', 1985, YEAR, 'Bestimmt den automatischen AfA-Satz', integer(1500, 2100, 'Jahr vierstellig eingeben')),
    ('zustand', 'Zustand der Immobilie', 'Renovierungsbedürftig', TXT, '', DV['zustand']),
    ('wfl', 'Wohnfläche', 70, QM, 'Gesamte Wohnfläche aller Einheiten', POS),
    ('gfl', 'Grundstücksfläche', None, QM, 'Bei Eigentumswohnungen: Miteigentumsanteil oder leer lassen', POS),
    ('zimmer', 'Anzahl Zimmer', 3, '0.0', '', dec(0, 1000, 'Anzahl eingeben')),
    ('we', 'Anzahl Wohnungen', 1, '0', 'Basis für Verwaltungskosten je Einheit', integer(0, 1000, 'Ganze Zahl eingeben'))]:
    B.rin(im, r, 1, k, l, v, nf, h, dv); r += 1
B.section(im, 4, 5, 'Kaufpreis und Termine'); r = 5
KW, MW = ['Geplanter Kaufpreis', 'Aktueller Kaufpreis'], ['Realistisch erzielbare Miete', 'Aktuelle Miete']
for k, l, v, nf, h, dv in [
    ('kp_akt', 'Aktueller Kaufpreis (Angebot)', 145000, EUR, 'Angebotspreis laut Exposé', POS),
    ('kp_plan', 'Geplanter Kaufpreis (Ihr Zielpreis)', 135000, EUR, 'Preis, den Sie verhandeln möchten', POS),
    ('kp_wahl', 'Kalkulieren mit', KW[0], TXT, 'Ist das gewählte Feld leer, gilt automatisch das andere', lst(KW)),
    ('kaufdatum', 'Anschaffungsdatum', D(2027, 3, 1), DAT, 'Übergang Besitz, Nutzen und Lasten', DATE),
    ('vermbeg', 'Geplanter Vermietungsbeginn', D(2027, 6, 1), DAT, 'Bereits vermietet: Anschaffungsdatum eintragen', DATE)]:
    B.rin(im, r, 5, k, l, v, nf, h, dv); r += 1
B.section(im, 11, 5, 'Miete'); r = 12
for k, l, v, nf, h, dv in [
    ('miete_akt', 'Aktuelle Kaltmiete pro Monat', 480, EUR, 'Gesamtobjekt', POS),
    ('miete_real', 'Realistisch erzielbare Kaltmiete pro Monat', 650, EUR, 'Nach Renovierung, gesetzliche Mietgrenzen beachten', POS),
    ('miete_wahl', 'Kalkulieren mit', MW[0], TXT, '', lst(MW)),
    ('leer', 'Leerstandsquote', .03, PCTIN, 'Anteil der Sollmiete, der langfristig ausfällt', P100)]:
    B.rin(im, r, 5, k, l, v, nf, h, dv); r += 1
B.section(im, 18, 1, 'Automatisch berechnet'); B.section(im, 18, 5, 'Für die Kalkulation verwendet')
B.rout(im, 19, 1, 'kp_qm', 'Kaufpreis pro m² Wohnfläche', '=IF({wfl}>0,{kp}/{wfl},0)', EQM)
B.rout(im, 20, 1, 'miete_qm', 'Kaltmiete pro m² Wohnfläche', '=IF({wfl}>0,{miete}/{wfl},0)', EQM)
B.rout(im, 21, 1, 'verh', 'Verhandlungsspielraum Angebot zu Zielpreis', '=IF(AND({kp_akt}>0,{kp_plan}>0),{kp_plan}/{kp_akt}-1,0)', PCT)
B.rout(im, 19, 5, 'kp', 'Kaufpreis (Kalkulationsbasis)', f'=IF({{kp_wahl}}="{KW[1]}",IF({{kp_akt}}>0,{{kp_akt}},{{kp_plan}}),IF({{kp_plan}}>0,{{kp_plan}},{{kp_akt}}))+0', EUR, 'Speist alle weiteren Tabellenblätter', total=True)
B.rout(im, 20, 5, 'miete', 'Nettokaltmiete pro Monat (Kalkulationsbasis)', f'=IF({{miete_wahl}}="{MW[1]}",{{miete_akt}},IF({{miete_real}}>0,{{miete_real}},{{miete_akt}}))+0', EUR, total=True)
B.rout(im, 21, 5, 'leermon', 'Monate ohne Miete nach dem Kauf', '=IF(OR({kaufdatum}="",{vermbeg}=""),0,MAX(0,ROUND(({vermbeg}-{kaufdatum})/30.4375,0)))', NUM, 'Mindert die Mieteinnahmen im Anlaufzeitraum')
B.note(im, 23, 1, 7, 'Farblogik: Blaue Schrift auf hellblauem Feld = Ihre Eingabe. Schwarz = automatische Berechnung. Grün/Rot = positives/negatives Ergebnis. Grau = Hinweis. Die Blätter sind ohne Passwort geschützt, damit Formeln nicht versehentlich überschrieben werden (Überprüfen > Blattschutz aufheben).', 190)

# ============================================================ KAUFNEBENKOSTEN
B.section(kn, 4, 1, 'Eingaben'); r = 5
B.rout(kn, r, 1, 'grest_auto', 'Grunderwerbsteuersatz laut Bundesland', '=IFERROR(INDEX({landsatz},MATCH({land},{landnamen},0)),0)', PCT, 'Automatisch aus EINSTELLUNGEN'); r += 1
for k, l, v, nf, h, dv in [
    ('grest_man', 'Abweichender Grunderwerbsteuersatz', None, PCTIN, 'Optional – leer lassen für automatischen Satz', P30),
    ('notar_p', 'Notarkosten', .012, PCTIN, 'Annahme – exakte Gebühr nach GNotKG beim Notar erfragen', P30),
    ('gb_p', 'Grundbuchkosten', .005, PCTIN, 'Annahme – Eigentumsumschreibung', P30),
    ('makler_p', 'Maklerprovision (Käuferanteil, inkl. USt)', .0357, PCTIN, 'Laut Exposé; provisionsfrei = 0 %', P30),
    ('sonst_nk', 'Sonstige Erwerbskosten', 500, EUR, 'z. B. Gutachten, Fahrtkosten, Übersetzer', POS),
    ('grundsch', 'Grundschuldbestellung (Notar + Grundbuch)', 800, EUR, 'Finanzierungskosten: steuerlich getrennt von Anschaffungskosten', POS),
    ('inventar', 'Im Kaufpreis enthaltenes Inventar', 0, EUR, 'z. B. gebrauchte Einbauküche; laut Kaufvertrag. Mindert die Grunderwerbsteuer', POS)]:
    B.rin(kn, r, 1, k, l, v, nf, h, dv); r += 1
B.section(kn, 4, 5, 'Berechnete Kaufnebenkosten')
B.rout(kn, 5, 5, None, 'Kaufpreis', '={kp}', EUR)
B.rout(kn, 6, 5, 'grest', 'Verwendeter Grunderwerbsteuersatz', '=IF({grest_man}="",{grest_auto},{grest_man})', PCT)
B.rout(kn, 7, 5, 'k_grest', 'Grunderwerbsteuer', '=MAX(0,{kp}-{inventar})*{grest}', EUR, 'Bemessungsgrundlage: Kaufpreis ohne Inventar')
B.rout(kn, 8, 5, 'k_notar', 'Notarkosten', '={kp}*{notar_p}', EUR)
B.rout(kn, 9, 5, 'k_gb', 'Grundbuchkosten', '={kp}*{gb_p}', EUR)
B.rout(kn, 10, 5, 'k_makler', 'Maklerprovision', '={kp}*{makler_p}', EUR)
B.rout(kn, 11, 5, 'k_sonst', 'Sonstige Erwerbskosten', '={sonst_nk}+0', EUR)
B.rout(kn, 12, 5, 'k_gs', 'Grundschuldbestellung', '={grundsch}+0', EUR)
B.rout(kn, 13, 5, 'nk', 'Kaufnebenkosten gesamt', '=SUM(G8:G13)', EUR, total=True)
B.rout(kn, 14, 5, 'nk_q', 'Kaufnebenkosten in % des Kaufpreises', '=IF({kp}>0,{nk}/{kp},0)', PCT)
B.rout(kn, 15, 5, None, 'Kaufpreis inkl. Nebenkosten', '={kp}+{nk}', EUR, total=True)
B.rout(kn, 16, 5, 'ank', 'davon steuerliche Anschaffungsnebenkosten', '={nk}-{k_gs}', EUR, 'Erhöhen die AfA-Basis anteilig')
B.rout(kn, 17, 5, 'nk_p', 'Kaufpreisabhängiger Nebenkostensatz', '={grest}+{notar_p}+{gb_p}+{makler_p}', PCT, 'Hilfsgröße für Maximalpreis- und Szenariorechnung')
B.rout(kn, 18, 5, 'nk_fix', 'Kaufpreisunabhängige Nebenkosten', '={nk}-{kp}*{nk_p}', EUR, 'Hilfsgröße')

# ============================================================ FINANZIERUNG
B.section(fi, 4, 1, 'Kapitalbedarf')
B.rout(fi, 5, 1, None, 'Kaufpreis', '={kp}', EUR, 'aus IMMOBILIENDATEN')
B.rout(fi, 6, 1, None, 'Kaufnebenkosten', '={nk}', EUR, 'aus KAUFNEBENKOSTEN')
B.rout(fi, 7, 1, None, 'Renovierungskosten (bezahlt)', '={reno}', EUR, 'aus RENOVIERUNG – ohne Eigenleistung')
B.rout(fi, 8, 1, None, 'Bereitstellungszinsen', '={bz}', EUR)
B.rout(fi, 9, 1, 'invest', 'Gesamte Investitionskosten', '=SUM(C6:C9)', EUR, total=True)
B.section(fi, 11, 1, 'Eingaben Finanzierung'); r = 12
for k, l, v, nf, h, dv in [
    ('finart', 'Finanzierungsart', LISTS['finart'][0], TXT, 'Bestimmt, wie Darlehen und Eigenkapital ermittelt werden', DV['finart']),
    ('ek_in', 'Eigenkapital', 45000, EUR, 'Wirkt bei „Eigenkapital vorgeben“', POS),
    ('dar_in', 'Darlehensbetrag', None, EUR, 'Wirkt bei „Darlehensbetrag vorgeben“', POS),
    ('q110', 'Darlehensquote bei 110-%-Finanzierung', 1.1, PCTIN, 'in % des Kaufpreises, höchstens Gesamtinvestition', dec(1, 1.5, 'Zwischen 100 % und 150 %')),
    ('zins', 'Sollzinssatz p. a.', .039, PCTIN, 'Beispielwert – Angebot Ihrer Bank eintragen', P30),
    ('tilg', 'Anfangstilgung p. a.', .02, PCTIN, '', P30),
    ('zb_in', 'Zinsbindung (volle Jahre)', 10, JAHRE, '', integer(1, 40, 'Ganze Jahre von 1 bis 40')),
    ('zins2', 'Kalkulatorischer Anschlusszins p. a.', .045, PCTIN, 'Annahme für die Zeit nach der Zinsbindung', P30),
    ('anschl', 'Rate nach der Zinsbindung', LISTS['anschl'][0], TXT, 'Rate beibehalten (mind. Zinsen) oder Volltilgung zum Laufzeitende', DV['anschl']),
    ('dauer_in', 'Finanzierungsdauer (Jahre)', 30, JAHRE, 'Geplante Gesamtlaufzeit', integer(1, 40, 'Ganze Jahre von 1 bis 40')),
    ('st_j', 'Sondertilgung pro Jahr', 0, EUR, 'Jeweils am Ende eines Darlehensjahres', POS),
    ('bz_betrag', 'Noch nicht abgerufener Darlehensteil', 0, EUR, 'Basis der Bereitstellungszinsen', POS),
    ('bz_satz', 'Bereitstellungszins pro Monat', .0025, PCTIN, 'Laut Darlehensvertrag', P30),
    ('bz_mon', 'Monate bis Vollauszahlung', 0, '0', '', integer(0, 60, 'Monate eingeben')),
    ('bz_frei', 'Bereitstellungszinsfreie Monate', 3, '0', 'Laut Darlehensvertrag', integer(0, 60, 'Monate eingeben')),
    ('bel_q', 'Beleihungswert in % des Kaufpreises', .9, PCTIN, 'Annahme – Banken setzen meist einen Sicherheitsabschlag an', dec(.1, 1.5, 'Zwischen 10 % und 150 %'))]:
    B.rin(fi, r, 1, k, l, v, nf, h, dv); r += 1
fa = LISTS['finart']
B.rout(fi, 28, 1, 'zb', 'Verwendete Zinsbindung (Jahre)', '=MAX(1,MIN(40,INT({zb_in}+0)))', '0')
B.rout(fi, 29, 1, 'dauer', 'Verwendete Finanzierungsdauer (Jahre)', '=MAX({zb},MIN(40,INT({dauer_in}+0)))', '0', 'Mindestens so lang wie die Zinsbindung')
B.section(fi, 4, 5, 'Darlehen und monatliche Belastung')
def DARL(inv, kp, ek='{ek_in}'):
    return (f'IF({{finart}}="{fa[2]}",MIN({kp},{inv}),IF({{finart}}="{fa[3]}",MIN({kp}*{{q110}},{inv}),'
            f'IF({{finart}}="{fa[1]}",MIN({{dar_in}}+0,{inv}),MAX(0,{inv}-{ek}))))')
B.rout(fi, 5, 5, 'darl', 'Darlehenssumme', '=' + DARL('{invest}', '{kp}'), EUR, total=True)
B.rout(fi, 6, 5, 'ek', 'Eigenkapitalbedarf', '={invest}-{darl}', EUR, total=True)
B.rout(fi, 7, 5, 'rate', 'Monatliche Annuität', '={darl}*({zins}+{tilg})/12', EUR2, total=True)
B.rout(fi, 8, 5, None, 'Monatliche Zinsbelastung (1. Rate)', '={darl}*{zins}/12', EUR2)
B.rout(fi, 9, 5, None, 'Monatliche Tilgung (1. Rate)', '=G8-G9', EUR2)
B.rout(fi, 10, 5, 'kd', 'Jährliche Kreditbelastung', '=12*{rate}', EUR, 'ohne Sondertilgung')
B.rout(fi, 11, 5, 'bz', 'Bereitstellungszinsen einmalig', '={bz_betrag}*{bz_satz}*MAX(0,{bz_mon}-{bz_frei})', EUR)
B.section(fi, 13, 5, 'Restschuld und Zinskosten')
for i, y in enumerate((5, 10, 15, 20)):
    B.rout(fi, 14 + i, 5, f'rest{y}', f'Restschuld nach {y} Jahren', f'=INDEX({{tp_ende}},{y*12})', EUR)
B.rout(fi, 18, 5, 'rest_zb', 'Restschuld am Ende der Zinsbindung', '=IF({zb}>0,INDEX({tp_ende},MIN(480,{zb}*12)),{darl})', EUR, 'Anschlussfinanzierungsbedarf')
B.rout(fi, 19, 5, 'rest_ld', 'Restschuld am Ende der Finanzierungsdauer', '=IF({dauer}>0,INDEX({tp_ende},MIN(480,{dauer}*12)),{darl})', EUR)
B.rout(fi, 20, 5, None, 'Zinskosten während der Zinsbindung', '=SUMIFS({tp_zins},{tp_jahr},"<="&{zb})', EUR)
B.rout(fi, 21, 5, 'zinsges', 'Gesamte Zinskosten', '=SUMIFS({tp_zins},{tp_jahr},"<="&{dauer})', EUR, 'bis Tilgung bzw. Ende der Finanzierungsdauer')
B.rout(fi, 22, 5, 'lz', 'Vollständig getilgt nach (Jahren)', '=IF({darl}<=0,0,IF(INDEX({tp_ende},480)>0.005,0,COUNTIF({tp_anf},">0.005")/12))', NUM1, '„–“ = kein Darlehen oder nicht innerhalb von 40 Jahren getilgt')
B.section(fi, 24, 5, 'Beleihung')
B.rout(fi, 25, 5, None, 'Beleihungswert (angenommen)', '={kp}*{bel_q}', EUR)
B.rout(fi, 26, 5, 'bel', 'Beleihungsauslauf', '=IF(G26>0,{darl}/G26,0)', PCT1, 'Darlehen / Beleihungswert')
B.rout(fi, 27, 5, 'ltv', 'Darlehen in % des Kaufpreises', '=IF({kp}>0,{darl}/{kp},0)', PCT1)
B.rout(fi, 28, 5, None, 'Einordnung', '=IF({darl}<=0,"Kein Darlehen",IF({bel}<=0.6,"Beste Konditionen möglich",IF({bel}<=0.8,"Übliche Finanzierung",IF({bel}<=1,"Hoher Beleihungsauslauf","Über Beleihungswert"))))', GEN, align='left')
B.note(fi, 30, 1, 7, '100-%- und 110-%-Finanzierungen sind nicht garantiert: Sie hängen von Bonität, Einkommen, Zusatzsicherheiten und der individuellen Entscheidung der Bank ab und sind in der Regel mit Zinsaufschlägen verbunden. Tragen Sie den tatsächlich angebotenen Zinssatz ein.', 190, 'warn')

# ============================================================ TILGUNGSPLAN
T0, TN = 5, 484
for k, c in (('tp_jahr', 3), ('tp_anf', 4), ('tp_soll', 6), ('tp_zahl', 7), ('tp_zins', 8), ('tp_tilg', 9), ('tp_sonder', 10), ('tp_ende', 11)):
    B.ranges[k] = ('TILGUNGSPLAN', T0, c, TN, c)
tp.set_row(3, 6)
for c, t in enumerate(['Monat', 'Datum', 'Jahr', 'Restschuld Anfang', 'Sollzins p. a.', 'Vereinbarte Rate', 'Gezahlte Rate', 'davon Zinsen', 'davon Tilgung', 'Sondertilgung', 'Restschuld Ende', 'Zinsen kumuliert'], 1):
    tp.write(4, c, t, B.head())
tp.set_row(4, 32); tp.repeat_rows(4)
o2, oi, op, od = B.out(EUR2), B.out('0'), B.out(PCT), B.out(DAT)
for i in range(480):
    r = T0 + i; x = r + 1
    if i == 0:
        tp.write_number(r, 1, 1, oi); B.F(tp, r, 4, '={darl}', o2); B.F(tp, r, 6, '={rate}', o2)
    else:
        B.F(tp, r, 1, f'=B{x-1}+1', oi); B.F(tp, r, 4, f'=L{x-1}', o2)
        B.F(tp, r, 6, f'=IF(E{x}<=0.005,0,IF(B{x}={{zb}}*12+1,IF({{anschl}}="{LISTS["anschl"][1]}",-PMT({{zins2}}/12,MAX(1,({{dauer}}-{{zb}})*12),E{x}),MAX(G{x-1},E{x}*{{zins2}}/12)),G{x-1}))', o2)
    B.F(tp, r, 2, f'=IF({{kaufdatum}}="","",EDATE({{kaufdatum}},B{x}))', od)
    B.F(tp, r, 3, f'=INT((B{x}-1)/12)+1', oi)
    B.F(tp, r, 5, f'=IF(E{x}<=0.005,0,IF(B{x}<={{zb}}*12,{{zins}},{{zins2}}))', op)
    B.F(tp, r, 7, f'=MIN(G{x},E{x}+I{x})', o2)
    B.F(tp, r, 8, f'=E{x}*F{x}/12', o2)
    B.F(tp, r, 9, f'=H{x}-I{x}', o2)
    B.F(tp, r, 10, f'=IF(MOD(B{x},12)=0,MIN({{st_j}}+0,E{x}-J{x}),0)', o2)
    B.F(tp, r, 11, f'=IF(E{x}-J{x}-K{x}<0.005,0,E{x}-J{x}-K{x})', o2)
    B.F(tp, r, 12, f'=I{x}' if i == 0 else f'=M{x-1}+I{x}', o2)
tp.autofilter(4, 1, TN, 12)
tp.conditional_format(T0, 1, TN, 12, {'type': 'formula', 'criteria': '=MOD($B6,12)=0', 'format': B.wb.add_format({'bg_color': GREENXL})})
tp.conditional_format(T0, 1, TN, 12, {'type': 'formula', 'criteria': '=$E6<=0.005', 'format': B.wb.add_format({'font_color': '#C5CBD3'})})

# ============================================================ RENOVIERUNG
re_.set_row(3, 6)
for c in range(1, 13): re_.write_blank(4, c, None, B.sec())
re_.write(4, 1, 'Eingaben je Gewerk', B.sec())
for c, t in enumerate(['Gewerk', 'Beschreibung', 'Materialkosten (brutto)', 'Handwerker (brutto)', 'Eigenleistung Stunden', 'Stundensatz kalkulat.', 'Wert der Eigenleistung', 'Bezahlte Kosten', 'Gesamtkosten inkl. Eigenleistung', 'Geplanter Beginn', 'Geplantes Ende', 'Tage'], 1):
    re_.write(5, c, t, B.head())
re_.set_row(5, 46)
G = [('Badezimmer', 'Fliesen, Wanne/Dusche, Objekte', 3200, 4800, 20, 25, D(2027, 3, 8), D(2027, 4, 2)),
     ('Küche', 'Neue Einbauküche', 3500, 400, 6, 25, D(2027, 5, 10), D(2027, 5, 14)),
     ('Bodenbeläge', 'Vinyl / Laminat 55 m²', 1600, None, 30, 25, D(2027, 4, 26), D(2027, 5, 7)),
     ('Malerarbeiten', 'Wände und Decken', 600, None, 50, 25, D(2027, 4, 12), D(2027, 4, 23)),
     ('Elektrik', 'Unterverteilung, Schalter', 500, 1700, None, 25, D(2027, 3, 8), D(2027, 3, 19)),
     ('Sanitär', '', None, None, None, None, None, None), ('Fenster', '', None, None, None, None, None, None),
     ('Türen', 'Innentüren lackieren', 250, None, 16, 25, D(2027, 4, 12), D(2027, 4, 16))] + [(n, '', None, None, None, None, None, None) for n in ('Heizung', 'Dämmung', 'Dach', 'Fassade', 'Trockenbau', 'Sonstige Arbeiten', 'Weitere Position 1', 'Weitere Position 2', 'Weitere Position 3', 'Weitere Position 4')]
R0, RN = 6, 6 + len(G) - 1
for i, g in enumerate(G):
    r = R0 + i; x = r + 1
    B.I(re_, r, 1, g[0], B.inp(TXT)); B.I(re_, r, 2, g[1], B.inp(TXT))
    for c, v, nf, k in ((3, g[2], EUR, 'mat'), (4, g[3], EUR, 'hw'), (5, g[4], NUM1, 'std'), (6, g[5], EUR2, 'satz')): B.I(re_, r, c, v, B.inp(nf), f'{k}{i}', POS)
    B.F(re_, r, 7, f'=F{x}*G{x}', B.out(EUR)); B.F(re_, r, 8, f'=D{x}+E{x}', B.out(EUR)); B.F(re_, r, 9, f'=H{x}+I{x}', B.out(EUR))
    B.I(re_, r, 10, g[6], B.inp(DAT), f'beg{i}', DATE); B.I(re_, r, 11, g[7], B.inp(DAT), f'end{i}', DATE)
    B.F(re_, r, 12, f'=IF(OR(K{x}="",L{x}=""),0,L{x}-K{x}+1)', B.out(NUM)); re_.set_row(r, 18)
x = RN + 2
re_.write(RN + 1, 1, 'Summe Gewerke', B.tot()); re_.write_blank(RN + 1, 2, None, B.tot())
for c, nf in ((3, EUR), (4, EUR), (5, NUM1), (6, None), (7, EUR), (8, EUR), (9, EUR), (10, None), (11, None), (12, None)):
    if nf: B.F(re_, RN + 1, c, f'=SUM({cn(c)}{R0+1}:{cn(c)}{RN+1})', B.tot(nf))
    else: re_.write_blank(RN + 1, c, None, B.tot())
for k, c in (('s_mat', 3), ('s_hw', 4), ('s_std', 5), ('eigenl', 7)): B.key(k, re_, RN + 1, c)
re_.autofilter(5, 1, RN, 12)
re_.conditional_format(R0, 11, RN, 11, {'type': 'formula', 'criteria': f'=AND($K{R0+1}<>"",$L{R0+1}<>"",$L{R0+1}<$K{R0+1})', 'format': B.wb.add_format({'bg_color': '#F9DEDB', 'font_color': REDC})})
r = RN + 3
def rsec(r, c1, c2, t):
    for c in range(c1, c2 + 1): re_.write_blank(r, c, None, B.sec())
    re_.write(r, c1, t, B.sec())
rsec(r, 1, 4, 'Risikozuschläge'); rsec(r, 6, 12, 'Gesamtkosten der Renovierung')
for i, (k, l, v, h) in enumerate([('preisst', 'Materialpreissteigerung', .03, 'auf Materialkosten'), ('unvorh', 'Unvorhergesehene Kosten', .08, 'auf bezahlte Kosten'), ('reserve', 'Sicherheitsreserve', .05, 'auf bezahlte Kosten; steuerlich erst bei Ausgabe relevant'), ('ust', 'Umsatzsteuersatz in den Kosten', .19, 'zur Ermittlung der Nettobeträge (15-%-Grenze)')]):
    re_.merge_range(r + 1 + i, 1, r + 1 + i, 1 + 0, '', B.lab()) if False else re_.write(r + 1 + i, 1, l, B.lab())
    B.I(re_, r + 1 + i, 2, v, B.inp(PCTIN, align='right'), k, P100); re_.merge_range(r + 1 + i, 3, r + 1 + i, 4, h, B.hint(indent=1)); re_.set_row(r + 1 + i, 28)
res = [('r_basis', 'Material und Handwerker (eingegeben)', '={s_mat}+{s_hw}', 0), ('r_preis', 'Materialpreissteigerung', '={s_mat}*{preisst}', 0),
       ('r_unv', 'Unvorhergesehene Kosten', '=({r_basis}+{r_preis})*{unvorh}', 0), ('r_res', 'Sicherheitsreserve', '=({r_basis}+{r_preis})*{reserve}', 0),
       ('reno', 'Tatsächlich zu bezahlende Renovierungskosten', '={r_basis}+{r_preis}+{r_unv}+{r_res}', 1),
       (None, 'Kalkulatorischer Wert der Eigenleistung (kein Geldabfluss)', '={eigenl}', 0), ('reno_ges', 'Wirtschaftliche Gesamtkosten inkl. Eigenleistung', '={reno}+{eigenl}', 1),
       ('reno_qm', 'Bezahlte Kosten pro m² Wohnfläche', '=IF({wfl}>0,{reno}/{wfl},0)', 0)]
for i, (k, l, f, t) in enumerate(res):
    rr = r + 1 + i; lf = B.tot() if t else B.lab()
    re_.merge_range(rr, 6, rr, 9, l, lf); re_.merge_range(rr, 10, rr, 11, '', B.tot(EUR) if t else B.out(EUR))
    B.F(re_, rr, 10, f, B.tot(EUR) if t else B.out(EUR))
    if k: B.key(k, re_, rr, 10)
    if i > 3: re_.set_row(rr, 20)
B.note(re_, r + 10, 1, 12, 'Eigenleistung wird nur kalkulatorisch bewertet: Sie erhöht weder die Investitionskosten noch das benötigte Eigenkapital und ist steuerlich nicht abziehbar. Sie zeigt, was Ihre Arbeitszeit wert ist, und fließt nur in den Gewinn nach kalkulatorischen Kosten (FIX & FLIP) ein. Materialkosten für Eigenleistung gehören in die Spalte Materialkosten.', 180)

# ============================================================ VERMIETUNG & CASHFLOW
B.section(ve, 4, 1, 'Eingaben')
B.rout(ve, 5, 1, None, 'Monatliche Nettokaltmiete', '={miete}', EUR, 'aus IMMOBILIENDATEN')
B.rout(ve, 6, 1, None, 'Anzahl der Wohneinheiten', '={we}+0', NUM, 'aus IMMOBILIENDATEN')
B.rout(ve, 7, 1, None, 'Leerstandsquote', '={leer}+0', PCT, 'aus IMMOBILIENDATEN'); r = 8
for k, l, v, nf, h, dv in [
    ('sonstmiete', 'Sonstige Mieteinnahmen pro Monat', 0, EUR, 'z. B. Stellplatz, Küche', POS),
    ('ausfall', 'Mietausfallrisiko', .02, PCTIN, 'Nicht gezahlte Miete trotz Vermietung', P100),
    ('umlagen', 'Umlagefähige Nebenkosten pro Monat', 150, EUR, 'Vom Mieter getragen; bei Leerstand zahlen Sie', POS),
    ('hausgeld', 'Nicht umlagefähiges Hausgeld pro Monat', 65, EUR, 'inkl. WEG-Verwaltung und Erhaltungsrücklage', POS),
    ('hg_rl', 'davon Zuführung zur Erhaltungsrücklage', 35, EUR, 'Steuerlich erst bei Verwendung durch die WEG abziehbar', POS),
    ('inst_qm', 'Eigene Instandhaltungsrücklage pro m² und Jahr', 4, EUR2, 'Für das Sondereigentum bzw. das ganze Haus', POS),
    ('verw_we', 'Verwaltungskosten je Einheit und Monat', 0, EUR, 'Miet-/Sondereigentumsverwaltung', POS),
    ('vers', 'Versicherungen pro Jahr (nicht umlagefähig)', 60, EUR, 'z. B. Vermieterhaftpflicht, Mietausfall', POS),
    ('sonstk', 'Sonstige laufende Kosten pro Monat', 5, EUR, 'z. B. Kontoführung, Steuerberatung', POS),
    ('kostst', 'Kostensteigerung pro Jahr', .02, PCTIN, 'Annahme für die Langfristprojektion', PPM)]:
    B.rin(ve, r, 1, k, l, v, nf, h, dv); r += 1
B.rout(ve, r, 1, None, 'Mietsteigerung pro Jahr', '={mietst}+0', PCT, 'aus MARKTANALYSE')
B.section(ve, 4, 5, 'Mieteinnahmen')
B.rout(ve, 5, 5, 'soll_m', 'Monatliche Bruttomiete (Soll, kalt)', '={miete}+{sonstmiete}', EUR, 'vor Leerstand und Ausfall')
B.rout(ve, 6, 5, None, 'Monatliche Warmmiete', '={soll_m}+{umlagen}', EUR, 'inkl. umlagefähiger Nebenkosten')
B.rout(ve, 7, 5, 'soll_j', 'Jährliche Bruttomiete', '=12*{soll_m}', EUR)
B.rout(ve, 8, 5, 'eff_j', 'Effektive Jahresmiete', '={soll_j}*(1-{leer})*(1-{ausfall})', EUR, 'nach Leerstand und Mietausfall', total=True)
B.section(ve, 10, 5, 'Laufende Kosten pro Jahr')
for i, (k, l, f) in enumerate([('c_hg', 'Nicht umlagefähiges Hausgeld', '=12*{hausgeld}'), ('c_inst', 'Instandhaltungsrücklage', '={inst_qm}*{wfl}'), ('c_verw', 'Verwaltungskosten', '=12*{verw_we}*{we}'),
     ('c_vers', 'Versicherungen', '={vers}+0'), ('c_sonst', 'Sonstige laufende Kosten', '=12*{sonstk}'), ('c_uml', 'Umlagen während Leerstand', '=12*{umlagen}*{leer}')]):
    B.rout(ve, 11 + i, 5, k, l, f, EUR)
B.rout(ve, 17, 5, 'kost', 'Laufende Kosten gesamt', '=SUM(G12:G17)', EUR, total=True)
B.section(ve, 20, 1, 'Cashflow (volles Vermietungsjahr, vor Steuern)')
B.rout(ve, 21, 1, None, 'Monatlicher Überschuss vor Finanzierung', '={noi}/12', EUR, sign=True)
B.rout(ve, 22, 1, 'noi', 'Jährlicher Überschuss vor Finanzierung', '={eff_j}-{kost}', EUR, sign=True)
B.rout(ve, 23, 1, None, 'Jährliche Kreditbelastung', '=-{kd}', EUR)
B.rout(ve, 24, 1, 'cf_j', 'Jährlicher Cashflow', '={noi}-{kd}', EUR, total=True, sign=True)
B.rout(ve, 25, 1, 'cf_m', 'Monatlicher Cashflow nach Finanzierung', '={cf_j}/12', EUR, total=True, sign=True)
B.rout(ve, 26, 1, 'be', 'Break-even-Miete (Nettokaltmiete pro Monat)', '=IF((1-{leer})*(1-{ausfall})>0,MAX(0,({kost}+{kd})/((1-{leer})*(1-{ausfall}))/12-{sonstmiete}),0)', EUR, 'Ab dieser Miete ist der Cashflow nicht negativ')
B.rout(ve, 27, 1, None, 'Break-even-Miete pro m²', '=IF({wfl}>0,{be}/{wfl},0)', EQM)
B.section(ve, 20, 5, 'Renditekennzahlen')
B.rout(ve, 21, 5, 'bmr', 'Bruttomietrendite', '=IF({kp}>0,{soll_j}/{kp},0)', PCT, 'Jahresbruttomiete / Kaufpreis')
B.rout(ve, 22, 5, 'nmr', 'Nettomietrendite', '=IF({invest}>0,{noi}/{invest},0)', PCT, 'Überschuss vor Finanzierung / Gesamtinvestition', sign=True)
B.rout(ve, 23, 5, 'faktor', 'Kaufpreisfaktor', '=IF({soll_j}>0,{kp}/{soll_j},0)', FAC, 'Kaufpreis / Jahresbruttomiete')
B.rout(ve, 24, 5, 'coc', 'Cash-on-Cash-Return', '=IF({ek}>=1,{cf_j}/{ek},0)', PCT, 'Jährlicher Cashflow / Eigenkapital', sign=True)
B.rout(ve, 25, 5, 'ekr', 'Eigenkapitalrendite (1. Jahr)', '=IF({ek}>=1,({cf_j}+{tilg_1})/{ek},0)', PCT, '(Cashflow + Tilgung) / Eigenkapital; ohne Wertsteigerung', sign=True)
B.rout(ve, 26, 5, 'dscr', 'Kapitaldienstdeckung (DSCR)', '=IF({kd}>0,{noi}/{kd},0)', DSC, 'Über 1,0 trägt die Miete Zins und Tilgung')
B.rout(ve, 27, 5, 'tilg_1', 'Tilgung im 1. Jahr', '=SUMIFS({tp_tilg},{tp_jahr},1)', EUR, 'aus TILGUNGSPLAN')
B.note(ve, 28, 1, 7, 'Bei einer Finanzierung ohne Eigenkapital sind Cash-on-Cash-Return und Eigenkapitalrendite mathematisch nicht definiert („–“) und werden in der Bewertung ausgelassen.', 190)
B.section(ve, 30, 1, 'Monatlicher Cashflow der ersten 24 Monate', 7)
ve.set_row(31, 32)
for c, t in ((1, 'Monat nach Anschaffung'), (2, 'Miete (effektiv)'), (3, 'Bewirtschaftung inkl. nicht gedeckter Umlagen'), (5, 'Kreditrate inkl. Sondertilgung'), (6, 'Cashflow'), (7, 'Cashflow kumuliert')): ve.write(31, c, t, B.head())
ve.write_blank(31, 4, None, B.head())
for i in range(24):
    r = 32 + i; x = r + 1; j = i // 12
    ve.write_number(r, 1, i + 1, B.out('0', align='center'))
    B.F(ve, r, 2, f'=IF(B{x}<={{leermon}},0,{{eff_j}}/12*(1+{{mietst}})^{j})', B.out(EUR))
    B.F(ve, r, 3, f'=-(({{kost}}-{{c_uml}})/12+{{umlagen}}*IF(B{x}<={{leermon}},1,{{leer}}))*(1+{{kostst}})^{j}', B.out(EUR))
    B.F(ve, r, 5, f'=-(INDEX({{tp_zahl}},B{x})+INDEX({{tp_sonder}},B{x}))', B.out(EUR, align='right'))
    B.F(ve, r, 6, f'=C{x}+D{x}+F{x}', B.out(EUR))
    B.F(ve, r, 7, f'=G{x}' if i == 0 else f'=H{x-1}+G{x}', B.out(EUR))
for c, t in ((8, 'Diagramm +'), (9, 'Diagramm –')):
    ve.write(31, c, t, B.hint()); ve.set_column(c, c, 11)
    for i in range(24): B.F(ve, 32 + i, c, f'={"MAX" if c == 8 else "MIN"}(0,G{33+i})', B.f(font_color='#B0B7C0', font_size=9, num_format=NUM))
B.sign(ve, 32, 6, 55, 7)
B.ranges['cf24_m'] = ('VERMIETUNG & CASHFLOW', 32, 1, 55, 1); B.ranges['cf24'] = ('VERMIETUNG & CASHFLOW', 32, 6, 55, 6)

# ============================================================ STEUERN & AfA
def stsec(r, t, c2=3, c1=1):
    for c in range(c1, c2 + 1): st.write_blank(r, c, None, B.sec())
    st.write(r, c1, t, B.sec())
B.note(st, 3, 1, 12, 'MODELLRECHNUNG: Die steuerlichen Ergebnisse sind vereinfachte Schätzungen für Wohnimmobilien im Privatvermögen (Einkünfte aus Vermietung und Verpachtung). Die Einordnung einzelner Maßnahmen ist eine Einzelfallentscheidung. Vor jeder Kaufentscheidung und Steuererklärung ist die Prüfung durch einen Steuerberater notwendig.', 250, 'warn')
stsec(5, 'Eingaben'); r = 6
for k, l, v, nf, h, dv in [
    ('satz', 'Persönlicher Grenzsteuersatz', .42, PCTIN, 'inkl. SolZ/Kirchensteuer, falls relevant', P100),
    ('geb_p', 'Gebäudeanteil in Prozent', .75, PCTIN, 'Annahme – laut Kaufvertrag oder BMF-Arbeitshilfe', P100),
    ('afaart', 'AfA-Methode', LISTS['afaart'][0], TXT, 'Automatisch oder manuell wählen', DV['afaart']),
    ('afa_ind', 'Individueller AfA-Satz', None, PCTIN, 'Nur mit Nachweis kürzerer Nutzungsdauer', P100),
    ('vert', 'Erhaltungsaufwand verteilen auf (Jahre)', 1, '0', '§ 82b EStDV: 1 = sofort, 2 bis 5 möglich', integer(1, 5, 'Zwischen 1 und 5 Jahren')),
    ('inst_abz', 'Eigene Instandhaltungsrücklage: jährlich verausgabt', 0, PCTIN, 'Nur tatsächlich Ausgegebenes ist abziehbar', P100)]:
    B.rin(st, r, 1, k, l, v, nf, h, dv, hw=34); r += 1
B.rout(st, 12, 1, None, 'Baujahr', '={baujahr}+0', '0;-0;"–"', 'aus IMMOBILIENDATEN')
B.rout(st, 13, 1, None, 'Anschaffungsdatum', '=IF({kaufdatum}="","",{kaufdatum})', DAT, 'aus IMMOBILIENDATEN')
stsec(5, 'Aufteilung der Anschaffungskosten', 12, 4)
def sr(r, k, l, f, nf, h='', tot=False, sign=False):
    lf = B.tot() if tot else B.lab(); vf = B.tot(nf, align='right') if tot else B.out(nf, align='right')
    st.merge_range(r, 4, r, 6, l, lf); B.F(st, r, 7, f, vf)
    if k: B.key(k, st, r, 7)
    if sign: B.sign(st, r, 7, r, 7)
    if h: st.merge_range(r, 8, r, 12, h, B.hint(indent=1))
sr(6, None, 'Kaufpreis', '={kp}', EUR)
sr(7, 'ak_ges', 'Anschaffungskosten Immobilie', '=MAX(0,{kp}-{inventar})+{ank}', EUR, 'Kaufpreis ohne Inventar + Anschaffungsnebenkosten (ohne Grundschuldkosten)')
sr(8, 'ak_geb', 'davon Gebäude', '={ak_ges}*{geb_p}', EUR, 'Maßgebliche Bezugsgröße der 15-%-Grenze', True)
sr(9, 'ak_gru', 'davon Grund und Boden (nicht abschreibbar)', '={ak_ges}-{ak_geb}', EUR)
sr(10, 'ak_grenz', '15-%-Grenze (netto, ohne Umsatzsteuer)', '={ak_geb}*{t_grenze15}', EUR, '§ 6 Abs. 1 Nr. 1a EStG', True)
sr(11, 'ak_rel', 'Relevante Baukosten in drei Jahren (netto)', '=G{SUMZ}', EUR, 'Summe aus der Gewerke-Tabelle unten')
sr(12, 'ak_luft', 'Verbleibender Spielraum bis zur Grenze', '={ak_grenz}-{ak_rel}', EUR, 'Negativ = Grenze überschritten', sign=True)
sr(13, 'ueber', 'Ergebnis der 15-%-Prüfung', '=IF({ak_geb}<=0,"Keine Daten",IF({ak_rel}>{ak_grenz},"ÜBERSCHRITTEN","Eingehalten"))', GEN, 'Überschreitung: Erhaltungsaufwand wird vollständig aktiviert (nur über AfA)')
B.status(st, 13, 7, 13, 7, ['Eingehalten'], ['ÜBERSCHRITTEN'])
# Gewerke
stsec(15, 'Aufteilung der Renovierungskosten nach Gewerken', 12); st.set_row(16, 58)
for c, t in ((1, 'Gewerk'), (2, 'Bezahlte Kosten brutto'), (3, 'Steuerliche Einordnung (Auswahl)'), (4, 'Netto ohne USt'), (5, 'Beginn in 3-Jahres-Frist?'), (6, 'Zählt zur 15-%-Grenze (netto)'), (7, 'Erhaltungsaufwand abziehbar'), (8, 'Anschaffungsnahe HK'), (9, 'Übrige Herstellungskosten'), (10, 'Einbauküche'), (11, 'Nicht abziehbar'), (12, 'Kontrolle')): st.write(16, c, t, B.head())
S0 = 17; SN = S0 + len(G) - 1; SA = LISTS['steuerart']
EIN = {'Küche': SA[4]}
for i, g in enumerate(G):
    r = S0 + i; x = r + 1; rx = R0 + i + 1; RS = "'RENOVIERUNG & SANIERUNG'!"
    B.F(st, r, 1, f'={RS}$B${rx}&""', B.lab())
    B.F(st, r, 2, f'=({RS}$D${rx}*(1+{{preisst}})+{RS}$E${rx})*(1+{{unvorh}})', B.out(EUR))
    B.I(st, r, 3, EIN.get(g[0], SA[0]), B.inp(TXT, indent=1), f'ein{i}', DV['steuerart'])
    B.F(st, r, 4, f'=C{x}/(1+{{ust}})', B.out(EUR))
    B.F(st, r, 5, f'=IF(OR({{kaufdatum}}="",{RS}$K${rx}=""),"Ja",IF({RS}$K${rx}<=EDATE({{kaufdatum}},{{t_frist}}),"Ja","Nein"))', B.out(align='center'))
    B.F(st, r, 6, f'=IF(AND(F{x}="Ja",OR(D{x}="{SA[0]}",D{x}="{SA[2]}")),E{x},0)', B.out(EUR))
    B.F(st, r, 7, f'=IF(D{x}="{SA[1]}",C{x},IF(AND(D{x}="{SA[0]}",NOT(AND(F{x}="Ja",{{ueber}}="ÜBERSCHRITTEN"))),C{x},0))', B.out(EUR))
    B.F(st, r, 8, f'=IF(AND(D{x}="{SA[0]}",F{x}="Ja",{{ueber}}="ÜBERSCHRITTEN"),C{x},0)', B.out(EUR))
    B.F(st, r, 9, f'=IF(OR(D{x}="{SA[2]}",D{x}="{SA[3]}"),C{x},0)', B.out(EUR))
    B.F(st, r, 10, f'=IF(D{x}="{SA[4]}",C{x},0)', B.out(EUR))
    B.F(st, r, 11, f'=IF(OR(D{x}="{SA[5]}",D{x}=""),C{x},0)', B.out(EUR))
    B.F(st, r, 12, f'=IF(ABS(C{x}-SUM(H{x}:L{x}))<0.01,"OK","Prüfen")', B.out(align='center'))
r = SN + 1; x = r + 1
st.write(r, 1, 'Summe', B.tot()); st.write_blank(r, 3, None, B.tot()); st.write_blank(r, 5, None, B.tot()); st.write_blank(r, 12, None, B.tot())
for c in (2, 4, 6, 7, 8, 9, 10, 11): B.F(st, r, c, f'=SUM({cn(c)}{S0+1}:{cn(c)}{SN+1})', B.tot(EUR))
B.q = [(w, a, b, f.replace('G{SUMZ}', f'G{x}'), m) for w, a, b, f, m in B.q]
for k, c in (('s_brutto', 2), ('s_erh', 7), ('s_ahk', 8), ('s_hk', 9), ('s_ku', 10), ('s_na', 11)): B.key(k, st, r, c)
B.note(st, r + 1, 1, 12, 'Erhaltungsaufwand = Instandsetzung/Modernisierung ohne Substanzmehrung. Wesentliche Verbesserung (HK) = Hebung des Standards, z. B. mindestens drei der vier Kerngewerke Heizung, Sanitär, Elektro, Fenster; immer zu aktivieren und auf die 15-%-Grenze anzurechnen. Erweiterung/Ausbau (HK) = neue Fläche oder Substanzmehrung; zählt nicht zur Grenze. Jährlich übliche Erhaltung zählt nicht zur Grenze. Einbauküche = eigenes Wirtschaftsgut. '
       'Quellen: § 6 Abs. 1 Nr. 1a EStG, § 255 HGB, BMF-Schreiben vom 26.01.2026 (IV C 1 – S 2253). Die Sicherheitsreserve ist nicht enthalten. Eigenleistung ist nie enthalten. Das Tool rechnet vereinfachend alle Kosten dem 1. Jahr zu.', 250)
r += 3
stsec(r, 'Abschreibung'); a0 = r + 1
AF = LISTS['afaart']
B.rout(st, a0, 1, 'afa_satz', 'Verwendeter AfA-Satz Gebäude', f'=IF({{afaart}}="{AF[1]}",{{t_afa_neu}},IF({{afaart}}="{AF[2]}",{{t_afa_mid}},IF({{afaart}}="{AF[3]}",{{t_afa_alt}},IF({{afaart}}="{AF[4]}",{{t_afa_deg}},IF({{afaart}}="{AF[5]}",{{afa_ind}}+0,IF({{baujahr}}>=2023,{{t_afa_neu}},IF(OR({{baujahr}}="",{{baujahr}}>=1925),{{t_afa_mid}},{{t_afa_alt}})))))))', PCT, 'Voraussetzungen siehe EINSTELLUNGEN', hw=34)
B.rout(st, a0 + 1, 1, 'afa_bas', 'AfA-Bemessungsgrundlage Gebäude', '={ak_geb}+{s_ahk}+{s_hk}', EUR, 'Gebäude + anschaffungsnahe HK + HK', hw=34)
B.rout(st, a0 + 2, 1, 'afa_geb', 'Jährliche Gebäude-AfA', '={afa_bas}*{afa_satz}', EUR, 'Volles Jahr', total=True, hw=34)
B.rout(st, a0 + 3, 1, 'afa_kub', 'Bemessungsgrundlage Einbauküche/Inventar', '={s_ku}+MIN({inventar}+0,{kp})', EUR, hw=34)
B.rout(st, a0 + 4, 1, 'afa_ku', 'Jährliche AfA Einbauküche/Inventar', '=IF({t_kueche}>0,{afa_kub}/{t_kueche},0)', EUR, 'Geringwertige Wirtschaftsgüter ggf. sofort', hw=34)
B.rout(st, a0 + 5, 1, 'afa_kal', 'Info: Gebäude-AfA im Kalenderjahr des Kaufs', '=IF({kaufdatum}="",0,{afa_geb}*(13-MONTH({kaufdatum}))/12)', EUR, 'Zeitanteilig; Modell rechnet mit vollen Jahren ab Kauf', hw=34)
stsec(r, 'Steuerliches Ergebnis aus Vermietung und Verpachtung', 12, 4)
st.merge_range(r + 1, 4, r + 1, 6, 'Position', B.head()); st.write(r + 1, 7, '1. Jahr', B.head()); st.write(r + 1, 8, '2. Jahr', B.head()); st.write(r + 1, 9, '10. Jahr', B.head())
Y0 = a0 + 13; YN = Y0 + 29    # Jahrestabelle
pos_ = [('Mieteinnahmen (effektiv)', 2, 1), ('Zinsen als Werbungskosten', 3, -1), ('Laufende abzugsfähige Kosten', 4, -1), ('Gebäude-AfA', 5, -1), ('AfA Einbauküche/Inventar', 6, -1), ('Erhaltungsaufwand', 7, -1), ('Einmalige Finanzierungskosten', 8, -1), ('Steuerliches Ergebnis', 10, 1), ('Steuerbelastung (+) / Steuerentlastung (–)', 11, 1)]
for i, (l, c, sg) in enumerate(pos_):
    rr = r + 2 + i; t = i >= 7
    st.merge_range(rr, 4, rr, 6, l, B.tot() if t else B.lab())
    for j, y in enumerate((1, 2, 10)):
        B.F(st, rr, 7 + j, f'={"-" if sg < 0 else ""}{cn(c)}{Y0+y}', B.tot(EUR) if t else B.out(EUR))
        if t: B.key(('st_erg' if i == 7 else 'st_st') + str(y), st, rr, 7 + j)
r2 = Y0 - 2
stsec(r2, 'Steuerplan über 30 Jahre', 12); st.set_row(r2 + 1, 46)
for c, t in enumerate(['Jahr nach Anschaffung', 'Mieteinnahmen', 'Zinsen', 'Laufende abzugsfähige Kosten', 'Gebäude-AfA', 'AfA Küche / Inventar', 'Erhaltungsaufwand', 'Einmalige Finanzierungskosten', 'Werbungskosten gesamt', 'Steuerliches Ergebnis', 'Steuer (+) / Entlastung (–)', 'AfA kumuliert'], 1): st.write(r2 + 1, c, t, B.head())
V0 = 24; VX = "'VERMÖGENSENTWICKLUNG'!"   # Zeile (0-basiert) Jahr 0 in VERMÖGENSENTWICKLUNG
for i in range(30):
    r = Y0 + i; x = r + 1; v = V0 + 1 + i + 1; f = B.out(EUR); j = i
    st.write_number(r, 1, i + 1, B.out('0', align='center'))
    B.F(st, r, 2, f'={VX}E{v}', f); B.F(st, r, 3, f'={VX}G{v}', f)
    B.F(st, r, 4, f'={VX}F{v}-(12*{{hg_rl}}+{{c_inst}}*(1-{{inst_abz}}))*(1+{{kostst}})^{i}', f)
    prev = f'SUM(F{Y0+1}:F{x-1})' if i else '0'
    B.F(st, r, 5, f'=IF({{afaart}}="{AF[4]}",{{afa_satz}}*({{afa_bas}}-{prev}),MAX(0,MIN({{afa_geb}},{{afa_bas}}-{prev})))', f)
    B.F(st, r, 6, f'=IF(B{x}<={{t_kueche}},{{afa_ku}},0)', f)
    B.F(st, r, 7, f'=IF(B{x}<=MAX(1,{{vert}}),{{s_erh}}/MAX(1,{{vert}}),0)', f)
    B.F(st, r, 8, '={k_gs}+{bz}' if i == 0 else '=0', f)
    B.F(st, r, 9, f'=SUM(D{x}:I{x})', f); B.F(st, r, 10, f'=C{x}-J{x}', f); B.F(st, r, 11, f'=K{x}*{{satz}}', f)
    B.F(st, r, 12, f'=SUM(F{Y0+1}:G{x})', f)
B.sign(st, Y0, 10, YN, 10)
B.ranges['st_steuer'] = ('STEUERN & AfA', Y0, 11, YN, 11); B.ranges['st_afakum'] = ('STEUERN & AfA', Y0, 12, YN, 12)
B.note(st, YN + 2, 1, 12, 'Annahmen: Umlagen sind als durchlaufender Posten nicht dargestellt (Einnahme = Ausgabe). Verluste werden mit anderen Einkünften zum Grenzsteuersatz verrechnet; das setzt Einkünfteerzielungsabsicht und bei verbilligter Vermietung mindestens 66 % der ortsüblichen Miete voraus (§ 21 Abs. 2 EStG). Sonderabschreibungen (§ 7b, § 7h, § 7i EStG) sind nicht enthalten. '
       'Das Jahressteuergesetz 2026 sieht in der Bundestagsfassung eine neue Regel zur Kaufpreisaufteilung (§ 6f EStG) vor – Inkrafttreten und Auswirkungen auf den Gebäudeanteil mit dem Steuerberater klären.', 250)

# ============================================================ MARKTANALYSE
def msec(r, t, c2=9):
    for c in range(1, c2 + 1): ma.write_blank(r, c, None, B.sec())
    ma.write(r, 1, t, B.sec())
msec(4, 'Marktdaten (manuelle Eingabe)')
for c, t in ((1, 'Kennzahl'), (2, 'Wert'), (3, 'Datum'), (5, 'Quelle')): ma.write(5, c, t, B.head())
ma.write(5, 4, 'Datenstand', B.head()); ma.merge_range(5, 5, 5, 6, 'Quelle', B.head()); ma.merge_range(5, 7, 5, 9, 'Hinweis', B.head())
MD = [('m_miete', 'Durchschnittliche Kaltmiete pro m²', None, EQM, 'z. B. Mietspiegel, Portalauswertung', POS),
      ('m_vmiete', 'Vergleichsmiete pro m² (ortsüblich)', None, EQM, 'Ortsübliche Vergleichsmiete laut Mietspiegel', POS),
      ('m_kp', 'Durchschnittlicher Kaufpreis pro m² (ähnlicher Zustand)', None, EQM, 'z. B. Gutachterausschuss, BORIS', POS),
      ('m_kp_ren', 'Durchschnittlicher Verkaufspreis pro m² (renoviert)', None, EQM, 'Basis für den marktgerechten Verkaufspreis', POS),
      ('wertst', 'Erwartete Wertentwicklung pro Jahr', .015, PCTIN, 'Annahme, keine Marktprognose', PPM),
      ('mietst', 'Geplante Mietsteigerung pro Jahr', .015, PCTIN, 'Annahme; Kappungsgrenze und Mietpreisbremse beachten', PPM)]
for i, (k, l, v, nf, h, dv) in enumerate(MD):
    r = 6 + i; ma.write(r, 1, l, B.lab()); B.I(ma, r, 2, v, B.inp(nf, align='right'), k, dv)
    B.I(ma, r, 3, None, B.inp(DAT), k + '_d', DATE)
    B.F(ma, r, 4, f'=IF(C{r+1}="","Fehlt",IF(D{r+1}="","Datum fehlt",IF(TODAY()-D{r+1}>365,"Veraltet","Aktuell")))', B.out(align='center'))
    ma.merge_range(r, 5, r, 6, '', B.inp(TXT)); B.I(ma, r, 5, 'Eigene Annahme' if v else None, B.inp(TXT)); ma.merge_range(r, 7, r, 9, h, B.hint(indent=1)); ma.set_row(r, 30 if len(l) > 45 else 20)
B.status(ma, 6, 4, 11, 4, ['Aktuell'], ['Veraltet'], ['Fehlt', 'Datum fehlt'])
msec(13, 'Objektbezogene Annahmen')
for i, (k, l, v, nf, h, dv) in enumerate([('basis_m', 'Marktpreis-Basis', 'Marktdurchschnitt', TXT, 'Marktdurchschnitt oder Mittelwert der Vergleichsobjekte unten', lst(['Marktdurchschnitt', 'Vergleichsobjekte'])),
      ('startw_in', 'Marktwert nach Renovierung (vermietet)', 155000, EUR, 'Startwert der Wertentwicklung. Beispielwert; leer = Kaufpreis (vorsichtig, Renovierung ohne Wertzuwachs)', POS),
      ('kapp', 'Kappungsgrenze Mieterhöhung (3 Jahre)', .2, PCTIN, '§ 558 Abs. 3 BGB: 20 %, in angespannten Märkten 15 %', P100)]):
    ma.write(14 + i, 1, l, B.lab()); B.I(ma, 14 + i, 2, v, B.inp(nf, align='right'), k, dv); ma.merge_range(14 + i, 3, 14 + i, 8, h, B.hint(indent=1))
msec(18, 'Auswertung')
def mo(r, k, l, f, nf, h='', tot=False, sign=False):
    ma.write(r, 1, l, B.tot() if tot else B.lab()); B.F(ma, r, 2, f, B.tot(nf, align='right') if tot else B.out(nf, align='right'))
    if k: B.key(k, ma, r, 2)
    if sign: B.sign(ma, r, 2, r, 2)
    if h: ma.merge_range(r, 3, r, 8, h, B.hint(indent=1))
mo(19, None, 'Aktueller Kaufpreis pro m²', '={kp_qm}', EQM)
mo(20, 'm_ref', 'Vergleichspreis pro m² (Markt)', '=IF({basis_m}="Vergleichsobjekte",{vo_kp},{m_kp}+0)', EQM, '„–“ = noch keine Marktdaten eingegeben')
mo(21, 'm_abw', 'Abweichung vom Marktpreis', '=IF(AND({m_ref}>0,{kp_qm}>0),{kp_qm}/{m_ref}-1,0)', PCT, 'Negativ = Kauf unter Marktpreis')
mo(22, 'm_urt', 'Kaufpreis im Vergleich zum Markt', '=IF(OR({m_ref}<=0,{kp_qm}<=0),"Marktdaten fehlen",IF({m_abw}<=-0.05,"Unter Markt",IF({m_abw}>=0.05,"Über Markt","Marktgerecht")))', GEN)
B.status(ma, 22, 2, 22, 2, ['Unter Markt'], ['Über Markt'], ['Marktdaten fehlen'])
mo(23, 'm_soll', 'Marktübliche Monatsmiete', '=IF({m_vmiete}>0,{m_vmiete},{m_miete}+0)*{wfl}', EUR, 'Vergleichsmiete × Wohnfläche; ersatzweise Durchschnittsmiete')
mo(24, 'm_pot', 'Potenzielle Mietsteigerung pro Monat', '=IF(AND({m_soll}>0,{miete_akt}>0),{m_soll}-{miete_akt},0)', EUR, 'Marktmiete abzüglich aktueller Miete', sign=True)
mo(25, None, 'davon im Bestand binnen 3 Jahren durchsetzbar', '=MAX(0,MIN({m_pot},{miete_akt}*{kapp}))', EUR, 'Begrenzt durch die Kappungsgrenze; bei Neuvermietung gelten andere Regeln')
mo(26, 'm_vk', 'Marktgerechter Verkaufspreis (renoviert)', '=IF({m_kp_ren}>0,{m_kp_ren},{m_ref})*{wfl}', EUR, 'Wird in FIX & FLIP übernommen, wenn dort kein eigener Preis steht', True)
mo(27, 'm_wsp', 'Potenzielles Wertsteigerungspotenzial', '=IF({m_vk}>0,{m_vk}-{kp}-{reno},0)', EUR, 'Marktgerechter Verkaufspreis – Kaufpreis – bezahlte Renovierung', True, True)
mo(28, 'startw', 'Startwert für die Vermögensentwicklung', '=IF({startw_in}>0,{startw_in},{kp})', EUR)
msec(30, 'Vergleichsobjekte'); ma.set_row(31, 32)
for c, t in enumerate(['Bezeichnung / Lage', 'Kaufpreis', 'Wohnfläche m²', 'Kaufpreis pro m²', 'Kaltmiete Monat', 'Miete pro m²', 'Datum', 'Zustand', 'Quelle / Link'], 1): ma.write(31, c, t, B.head())
for i in range(12):
    r = 32 + i; x = r + 1
    B.I(ma, r, 1, None, B.inp(TXT)); B.I(ma, r, 2, None, B.inp(EUR), f'vo_k{i}', POS); B.I(ma, r, 3, None, B.inp(NUM1), f'vo_f{i}', POS)
    B.F(ma, r, 4, f'=IF(D{x}>0,C{x}/D{x},0)', B.out(EQM)); B.I(ma, r, 5, None, B.inp(EUR), None, POS); B.F(ma, r, 6, f'=IF(D{x}>0,F{x}/D{x},0)', B.out(EQM))
    B.I(ma, r, 7, None, B.inp(DAT), None, DATE); B.I(ma, r, 8, None, B.inp(TXT), None, DV['zustand']); B.I(ma, r, 9, None, B.inp(TXT))
ma.autofilter(31, 1, 43, 9)
ma.write(44, 1, 'Mittelwert', B.tot())
for c, k in ((2, None), (3, None), (4, 'vo_kp'), (5, None), (6, 'vo_mi')):
    B.F(ma, 44, c, f'=IFERROR(AVERAGEIF({cn(c)}33:{cn(c)}44,">0"),0)', B.tot({2: EUR, 3: NUM1, 4: EQM, 5: EUR, 6: EQM}[c]))
    if k: B.key(k, ma, 44, c)
ma.write_blank(44, 7, None, B.tot()); ma.write_blank(44, 8, None, B.tot()); ma.write_blank(44, 9, None, B.tot())
B.note(ma, 46, 1, 9, 'Dieses Tool enthält bewusst keine vorgegebenen Marktdaten. Geeignete Quellen: Mietspiegel der Gemeinde, Kaufpreissammlung des Gutachterausschusses, BORIS-D (Bodenrichtwerte), eigene Portalrecherche. Tragen Sie immer Datum und Quelle ein.', 170)

# ============================================================ VERMÖGENSENTWICKLUNG
def vsec(r, t, c1=1, c2=16):
    for c in range(c1, c2 + 1): vm.write_blank(r, c, None, B.sec())
    vm.write(r, c1, t, B.sec())
vsec(4, 'Annahmen', 1, 6)
def vi(r, k, l, v, nf, h, dv):
    vm.write(r, 1, l, B.lab()); B.I(vm, r, 2, v, B.inp(nf), k, dv); vm.merge_range(r, 3, r, 6, h, B.hint(indent=1))
vi(5, 'halte_in', 'Haltedauer für Renditerechnung', 10, JAHRE, 'Verkauf am Ende dieses Jahres (nach Ablauf der Frist)', integer(1, 30, 'Zwischen 1 und 30 Jahren'))
vi(6, 'vk_p', 'Verkaufskosten beim Exit', .04, PCTIN, 'Makler, Notar-/Löschungskosten; in % des Werts', P30)
for i, (l, f, nf) in enumerate([('Startwert der Immobilie', '={startw}', EUR), ('Wertentwicklung pro Jahr', '={wertst}+0', PCT), ('Mietsteigerung pro Jahr', '={mietst}+0', PCT), ('Kostensteigerung pro Jahr', '={kostst}+0', PCT)]):
    vm.write(7 + i, 1, l, B.lab()); B.F(vm, 7 + i, 2, f, B.out(nf))
vm.write(11, 1, 'Verwendete Haltedauer (Jahre)', B.lab()); B.F(vm, 11, 2, '=MAX(1,MIN(30,INT({halte_in}+0)))', B.out(JAHRE)); B.key('halte', vm, 11, 2)
vsec(4, 'Verkauf am Ende der Haltedauer', 8, 13)
def vo(r, k, l, f, nf, t=False, s=False):
    vm.merge_range(r, 8, r, 11, l, B.tot() if t else B.lab()); vm.merge_range(r, 12, r, 13, '', B.tot(nf) if t else B.out(nf)); B.F(vm, r, 12, f, B.tot(nf) if t else B.out(nf))
    if k: B.key(k, vm, r, 12)
    if s: B.sign(vm, r, 12, r, 12)
vo(5, 'x_wert', 'Verkaufspreis (Immobilienwert)', '=INDEX({v_wert},{halte})', EUR)
vo(6, 'x_kost', 'Verkaufskosten', '={x_wert}*{vk_p}', EUR)
vo(7, 'x_rest', 'Ablösung Restschuld', '=INDEX({v_rest},{halte})', EUR)
vo(8, 'x_gew', 'Steuerlicher Veräußerungsgewinn', '={x_wert}-{x_kost}-({kp}+{ank}+{s_ahk}+{s_hk}+{s_ku}-INDEX({st_afakum},{halte}))', EUR, s=True)
vo(9, 'x_st', 'Steuer auf Veräußerungsgewinn (§ 23 EStG)', '=IF(AND({halte}<{t_spek},{x_gew}>={t_frei23}),{x_gew}*{satz},0)', EUR)
vo(10, 'x_netto', 'Nettoerlös nach Restschuld und Steuer', '={x_wert}-{x_kost}-{x_rest}-{x_st}', EUR, True, True)
vo(11, 'irr', 'Gesamtrendite p. a. nach Steuern (IRR)', '=IF({ek}<1,0,IFERROR(IRR({v_flow},0.05),IFERROR(IRR({v_flow},-0.2),IF(SUM({v_flow})<0,-1,0))))', PCT, True, True)
vo(12, 'v_gew', 'Gesamtgewinn über die Haltedauer', '=SUM({v_flow})', EUR, True, True)
vsec(14, 'Meilensteine', 1, 13); vm.write(15, 1, 'Nach Jahren', B.head())
MS = [('Immobilienwert', 2), ('Restschuld', 12), ('Eigenkapital in der Immobilie', 13), ('Cashflow kumuliert nach Steuern', 11), ('Gesamtvermögen aus dem Investment', 14)]
for j, y in enumerate((10, 20, 30)):
    vm.merge_range(15, 2 + 2 * j, 15, 3 + 2 * j, y, B.head()); 
for i, (l, c) in enumerate(MS):
    vm.write(16 + i, 1, l, B.tot() if i == 4 else B.lab())
    for j, y in enumerate((10, 20, 30)):
        F_ = B.tot(EUR) if i == 4 else B.out(EUR)
        vm.merge_range(16 + i, 2 + 2 * j, 16 + i, 3 + 2 * j, '', F_); B.F(vm, 16 + i, 2 + 2 * j, f'={cn(c)}{V0+1+y}', F_)
        B.key(f'ms{i}_{y}', vm, 16 + i, 2 + 2 * j)
vm.merge_range(15, 9, 20, 13, 'Gesamtvermögen = Immobilienwert – Restschuld + kumulierter Cashflow nach Steuern. Negative kumulierte Cashflows sind zusätzlich eingezahltes Eigenkapital. Latente Verkaufskosten und Inflation sind nicht abgezogen. Prognosen sind Annahmen, keine Zusagen.', B.f(font_size=9.5, font_color='#4A5260', bg_color='#F4F6F9', text_wrap=True, left=5, left_color=GREY, indent=1))
vsec(22, 'Projektion über 30 Jahre', 1, 15); vm.set_row(23, 46)
for c, t in enumerate(['Jahr nach Anschaffung', 'Immobilienwert', 'Sollmiete p. a.', 'Miete effektiv', 'Bewirtschaftung', 'Zinsen', 'Tilgung inkl. Sondertilgung', 'Cashflow vor Steuern', 'Steuer', 'Cashflow nach Steuern', 'Cashflow kumuliert', 'Restschuld', 'Eigenkapital in der Immobilie', 'Gesamtvermögen', 'Zahlungsreihe Eigenkapital'], 1): vm.write(23, c, t, B.head())
e = B.out(EUR)
for t in range(31):
    r = V0 + t; x = r + 1
    vm.write_number(r, 1, t, B.out('0', align='center'))
    if t == 0:
        B.F(vm, r, 2, '={startw}', e)
        for c in (3, 4, 5, 6, 7, 8, 9, 10): vm.write_number(r, c, 0, e)
        vm.write_number(r, 11, 0, e); B.F(vm, r, 12, '={darl}', e); B.F(vm, r, 13, f'=C{x}-M{x}', e); B.F(vm, r, 14, f'=N{x}+L{x}', e); B.F(vm, r, 15, '=-{ek}', e)
        continue
    mon = f'MAX(0,MIN(12,12*B{x}-{{leermon}}))'
    B.F(vm, r, 2, f'=C{x-1}*(1+{{wertst}})', e)
    B.F(vm, r, 3, f'={{soll_j}}*(1+{{mietst}})^(B{x}-1)', e)
    B.F(vm, r, 4, f'=D{x}*(1-{{leer}})*(1-{{ausfall}})*{mon}/12', e)
    B.F(vm, r, 5, f'=({{kost}}-{{c_uml}}+{{umlagen}}*(12-{mon}*(1-{{leer}})))*(1+{{kostst}})^(B{x}-1)', e)
    B.F(vm, r, 6, f'=SUMIFS({{tp_zins}},{{tp_jahr}},B{x})', e)
    B.F(vm, r, 7, f'=SUMIFS({{tp_tilg}},{{tp_jahr}},B{x})+SUMIFS({{tp_sonder}},{{tp_jahr}},B{x})', e)
    B.F(vm, r, 8, f'=E{x}-F{x}-G{x}-H{x}', e)
    B.F(vm, r, 9, f'=INDEX({{st_steuer}},B{x})', e)
    B.F(vm, r, 10, f'=I{x}-J{x}', e); B.F(vm, r, 11, f'=L{x-1}+K{x}', e)
    B.F(vm, r, 12, f'=INDEX({{tp_ende}},B{x}*12)', e); B.F(vm, r, 13, f'=C{x}-M{x}', e); B.F(vm, r, 14, f'=N{x}+L{x}', e)
    B.F(vm, r, 15, f'=IF(B{x}>{{halte}},0,K{x}+IF(B{x}={{halte}},{{x_netto}},0))', e)
for c, t in ((16, 'Diagramm +'), (17, 'Diagramm –')):
    vm.write(23, c, t, B.hint()); vm.set_column(c, c, 11)
    for i in range(1, 31): B.F(vm, V0 + i, c, f'={"MAX" if c == 16 else "MIN"}(0,K{V0+i+1})', B.f(font_color='#B0B7C0', font_size=9, num_format=NUM))
B.sign(vm, V0, 8, V0 + 30, 8); B.sign(vm, V0, 10, V0 + 30, 11); B.sign(vm, V0, 13, V0 + 30, 14)
for k, c in (('v_wert', 2), ('v_rest', 12)): B.ranges[k] = ('VERMÖGENSENTWICKLUNG', V0 + 1, c, V0 + 30, c)
B.ranges['v_flow'] = ('VERMÖGENSENTWICKLUNG', V0, 15, V0 + 30, 15)

# ============================================================ FIX & FLIP
def fsec(r, t, c1=1, c2=4):
    for c in range(c1, c2 + 1): fl.write_blank(r, c, None, B.sec())
    fl.write(r, c1, t, B.sec()); B.height(fl, r, '', 10, 22)
fsec(4, 'Projektdaten')
for c, t in ((1, 'Position'), (2, 'Aus dem Objekt'), (3, 'Eigene Eingabe'), (4, 'Verwendet')): fl.write(5, c, t, B.head())
def f3(r, k, l, auto, v=None, nf=EUR, dv=POS, tot=False):
    fl.write(r, 1, l, B.lab()); B.F(fl, r, 2, auto, B.out(nf, font_color=GREY)); B.I(fl, r, 3, v, B.inp(nf), k + '_in', dv)
    B.F(fl, r, 4, f'=IF(D{r+1}="",C{r+1},D{r+1})', B.out(nf, bold=True)); B.key(k, fl, r, 4); B.key(k + '_a', fl, r, 2)
f3(6, 'f_kp', 'Kaufpreis', '={kp}')
f3(7, 'f_nk', 'Kaufnebenkosten', '=IF({f_kp}>0,{f_kp}*{nk_p}+{nk_fix},0)')
f3(8, 'f_mat', 'Materialkosten inkl. Preissteigerung', '={s_mat}+{r_preis}')
f3(9, 'f_hw', 'Handwerkerkosten', '={s_hw}')
f3(10, 'f_res', 'Unvorhergesehenes und Reserve', '={r_unv}+{r_res}')
f3(11, 'f_el', 'Eigenleistung (kalkulatorisch, kein Geldabfluss)', '={eigenl}')
f3(12, 'f_vk', 'Geplanter Verkaufspreis', '={m_vk}', 199000)
fsec(14, 'Eingaben Projekt und Finanzierung'); r = 15
def f1(r, k, l, v, nf, h, dv):
    fl.write(r, 1, l, B.lab()); fl.merge_range(r, 2, r, 3, h, B.hint()); B.I(fl, r, 4, v, B.inp(nf), k, dv); B.height(fl, r, h, 36)
for a in [('f_dau', 'Projektdauer bis Verkaufsstart (Monate)', 4, '0', 'Kauf bis Abschluss der Renovierung', integer(0, 120, 'Monate eingeben')),
          ('f_verm', 'Vermarktung bis Kaufpreiszahlung (Monate)', 4, '0', 'Inserat, Notar, Fälligkeit', integer(0, 120, 'Monate eingeben')),
          ('f_fkq', 'Fremdkapitalanteil', .6, PCTIN, 'an Kaufpreis, Nebenkosten und Renovierung', P100),
          ('f_zins', 'Zinssatz p. a. (endfällig)', .055, PCTIN, 'Beispielwert – Bankangebot eintragen', P30),
          ('f_geb', 'Bearbeitungs-/Kreditgebühr', .01, PCTIN, 'in % des Darlehens', P30),
          ('f_fin_in', 'Finanzierungskosten manuell', None, EUR, 'Optional – ersetzt die Berechnung', POS),
          ('f_lauf', 'Laufende Nebenkosten pro Monat', 230, EUR, 'Hausgeld, Strom, Versicherung', POS),
          ('f_vkk', 'Verkaufskosten', 1500, EUR, 'Energieausweis, Fotos, Löschung Grundschuld', POS),
          ('f_mak', 'Maklerkosten Verkäuferanteil', .0357, PCTIN, 'in % des Verkaufspreises, inkl. USt', P30),
          ('f_kalk', 'Kalkulatorischer Eigenkapitalzins p. a.', .05, PCTIN, 'Entgangene Alternativrendite', P30),
          ('f_marge', 'Gewünschte Gewinnmarge', .15, PCTIN, 'Nettogewinn vor Steuern / Verkaufspreis', P100),
          ('f_mingew', 'Gewünschter Mindestgewinn', 15000, EUR, 'Es gilt der höhere Wert aus Marge und Betrag', POS)]:
    f1(r, *a); r += 1
def fr(r, k, l, f, nf, h='', tot=False, sign=False):
    fl.write(r, 6, l, B.tot() if tot else B.lab()); B.F(fl, r, 7, f, B.tot(nf, align='right') if tot else B.out(nf, align='right'))
    if k: B.key(k, fl, r, 7)
    if sign: B.sign(fl, r, 7, r, 7)
    if h: fl.write(r, 8, h, B.hint(indent=1)); B.height(fl, r, h, 44)
fsec(4, 'Projektergebnis', 6, 8)
fr(5, 'f_reno', 'Renovierungskosten (bezahlt)', '={f_mat}+{f_hw}+{f_res}', EUR)
fr(6, 'f_kb', 'Kapitalbindung gesamt (Monate)', '={f_dau}+{f_verm}', NUM)
fr(7, 'f_dar', 'Fremdkapital', '=({f_kp}+{f_nk}+{f_reno})*{f_fkq}', EUR)
fr(8, 'f_fin', 'Finanzierungskosten', '=IF({f_fin_in}="",{f_dar}*({f_zins}*{f_kb}/12+{f_geb}),{f_fin_in})', EUR)
fr(9, 'f_lk', 'Laufende Nebenkosten gesamt', '={f_lauf}*{f_kb}', EUR)
fr(10, 'f_vkges', 'Verkaufs- und Maklerkosten', '={f_vkk}+{f_vk}*{f_mak}', EUR)
fr(11, 'f_ges', 'Gesamte Projektkosten', '={f_kp}+{f_nk}+{f_reno}+{f_fin}+{f_lk}+{f_vkges}', EUR, 'Nur tatsächliche Zahlungen, ohne Eigenleistung', True)
fr(12, None, 'Gesamter Verkaufserlös', '={f_vk}', EUR, tot=True)
fr(13, 'f_brutto', 'Bruttogewinn', '=IF({f_vk}>0,{f_vk}-{f_kp}-{f_nk}-{f_reno},0)', EUR, 'Vor Finanzierung, Haltekosten und Verkauf', sign=True)
fr(14, 'f_net', 'Nettogewinn vor Steuern', '=IF({f_vk}>0,{f_vk}-{f_ges},0)', EUR, tot=True, sign=True)
fr(15, 'f_ma_ist', 'Gewinnmarge', '=IF({f_vk}>0,{f_net}/{f_vk},0)', PCT, 'Nettogewinn / Verkaufspreis', sign=True)
fr(16, 'f_ek', 'Eingesetztes Eigenkapital', '={f_kp}+{f_nk}+{f_reno}-{f_dar}+{f_fin}+{f_lk}', EUR, 'inkl. Finanzierungs- und Haltekosten')
fr(17, 'f_roi', 'Rendite auf eingesetztes Kapital', '=IF({f_ek}>=1,{f_net}/{f_ek},0)', PCT, 'Nettogewinn / Eigenkapital, gesamter Zeitraum', True, True)
fr(18, 'f_roia', 'Rendite auf Eigenkapital p. a.', '=IF(AND({f_ek}>=1,{f_kb}>0),MAX(0,1+{f_roi})^(12/{f_kb})-1,0)', PCT, 'Annualisiert; unterstellt Wiederanlage', sign=True)
fr(19, 'f_roig', 'Rendite auf Gesamtkosten', '=IF({f_ges}>0,{f_net}/{f_ges},0)', PCT, sign=True)
fr(20, 'f_mkb', 'Monatliche Kapitalbindungskosten', '={f_dar}*{f_zins}/12+{f_ek}*{f_kalk}/12+{f_lauf}', EUR, 'Zinsen + kalkulatorischer EK-Zins + laufende Kosten: Preis eines Monats Verzögerung')
fr(21, 'f_be', 'Break-even-Verkaufspreis', '=IF({f_mak}<1,({f_ges}-{f_vk}*{f_mak})/(1-{f_mak}),0)', EUR, 'Unterhalb entsteht Verlust', True)
fr(22, 'f_nkalk', 'Gewinn nach kalkulatorischen Kosten', '=IF({f_vk}>0,{f_net}-{f_el}-{f_ek}*{f_kalk}*{f_kb}/12,0)', EUR, 'Nach Ihrer Arbeitszeit und Eigenkapitalverzinsung', sign=True)
fr(23, 'f_max', 'Maximal sinnvoller Einkaufspreis', '=MAX(0,({f_vk}*(1-{f_mak})-MAX({f_vk}*{f_marge},{f_mingew})-{f_vkk}-{f_lk}-{f_ffix}-({f_reno}+{f_nkfix})*(1+{f_ff}))/((1+{f_nkp})*(1+{f_ff})))', EUR, 'Für die gewünschte Marge bzw. den Mindestgewinn', True)
fr(24, None, 'Spielraum zum geplanten Kaufpreis', '=IF({f_vk}>0,{f_max}-{f_kp},0)', EUR, 'Negativ = Kaufpreis zu hoch', sign=True)
for i, (k, l, f, nf) in enumerate([('f_nkp', 'Hilfsgröße: variabler Nebenkostensatz', '=IF({f_nk_in}="",{nk_p},0)', PCT), ('f_nkfix', 'Hilfsgröße: fixe Nebenkosten', '=IF({f_nk_in}="",{nk_fix},{f_nk_in})', EUR),
                                  ('f_ff', 'Hilfsgröße: Finanzierungskostensatz', '=IF({f_fin_in}="",{f_fkq}*({f_zins}*{f_kb}/12+{f_geb}),0)', PCT), ('f_ffix', 'Hilfsgröße: fixe Finanzierungskosten', '=IF({f_fin_in}="",0,{f_fin_in})', EUR)]):
    fr(25 + i, k, l, f, nf)
# Kaufpreisrechner
K = 31
fsec(K, 'Kaufpreisrechner: Was darf ich höchstens bezahlen?')
for c, t in ((1, 'Position'), (2, 'Aus Projekt'), (3, 'Eigene Eingabe'), (4, 'Verwendet')): fl.write(K + 1, c, t, B.head())
f3(K + 2, 'k_vk', 'Erwarteter Verkaufspreis', '={f_vk}'); f3(K + 3, 'k_re', 'Renovierungskosten (bezahlt)', '={f_reno}'); f3(K + 4, 'k_ma', 'Gewünschte Gewinnmarge', '={f_marge}+0', nf=PCT, dv=P100); f3(K + 5, 'k_mg', 'Gewünschter Mindestgewinn', '={f_mingew}+0'); f3(K + 6, 'k_mo', 'Kapitalbindung (Monate)', '={f_kb}', nf=NUM)
fl.write(K + 7, 1, 'Maximaler Kaufpreis', B.tot(font_size=13)); fl.write_blank(K + 7, 2, None, B.tot()); fl.write_blank(K + 7, 3, None, B.tot())
kff = '{f_fkq}*({f_zins}*{k_mo}/12+{f_geb})'
def KMAX(vk, reno): return f'MAX(0,({vk}*(1-{{f_mak}})-MAX({vk}*{{k_ma}},{{k_mg}})-{{f_vkk}}-{{f_lauf}}*{{k_mo}}-({reno}+{{nk_fix}})*(1+{kff}))/((1+{{nk_p}})*(1+{kff})))'
B.F(fl, K + 7, 4, '=IF({k_vk}>0,' + KMAX('{k_vk}', '{k_re}') + ',0)', B.tot(EUR, font_size=13)); B.key('k_max', fl, K + 7, 4)
fl.write(K + 8, 1, 'Erwarteter Gewinn bei diesem Kaufpreis', B.lab()); fl.write_blank(K + 8, 2, None, B.lab()); fl.write_blank(K + 8, 3, None, B.lab())
B.F(fl, K + 8, 4, '=IF({k_max}>0,{k_vk}*(1-{f_mak})-{f_vkk}-{f_lauf}*{k_mo}-({k_max}*(1+{nk_p})+{nk_fix}+{k_re})*(1+' + kff + '),0)', B.out(EUR)); B.key('k_gew', fl, K + 8, 4)
fl.write(K + 9, 1, 'Maximaler Kaufpreis pro m²', B.lab()); fl.write_blank(K + 9, 2, None, B.lab()); fl.write_blank(K + 9, 3, None, B.lab())
B.F(fl, K + 9, 4, '=IF({wfl}>0,{k_max}/{wfl},0)', B.out(EQM))
fl.set_row(K + 7, 26)
B.note(fl, K + 11, 1, 4, 'So nutzen: Verkaufspreis und Renovierungskosten in die blauen Felder eintragen. Leere Felder übernehmen die Projektwerte. Nebenkosten, Finanzierung und Verkaufskosten werden automatisch berücksichtigt.', 96)
# Steuer
fsec(K, 'Steuer-Modellrechnung (individuell zu prüfen)', 6, 8)
def fi_(r, k, l, v, nf, h, dv):
    fl.write(r, 6, l, B.lab()); B.I(fl, r, 7, v, B.inp(nf, align='right' if nf != TXT else 'left', shrink=(nf == TXT)), k, dv); fl.write(r, 8, h, B.hint(indent=1)); B.height(fl, r, h, 44)
FS = LISTS['flipst']
fi_(K + 1, 'f_sta', 'Steuerliche Behandlung', FS[0], TXT, 'Auswahl laut Steuerberater', DV['flipst'])
fi_(K + 2, 'f_heb', 'Gewerbesteuer-Hebesatz der Gemeinde', 4.5, '0%', 'Beispielwert – Hebesatz der Gemeinde eintragen', dec(0, 10, 'Hebesatz in %, z. B. 450 %'))
fi_(K + 3, 'f_anz', 'Objektverkäufe innerhalb von 5 Jahren', 1, '0', 'inkl. dieses Projekts', integer(0, 1000, 'Anzahl eingeben'))
fr(K + 4, 'f_mess', 'Gewerbesteuer-Messbetrag', f'=IF({{f_sta}}="{FS[1]}",0,MAX(0,MAX(0,{{f_net}})-IF({{f_sta}}="{FS[0]}",{{t_gewfb}},0))*{{t_messz}})', EUR)
fr(K + 5, 'f_gew', 'Gewerbesteuer', '={f_mess}*{f_heb}', EUR)
fr(K + 6, 'f_est', 'Einkommen- bzw. Körperschaftsteuer', f'=IF({{f_sta}}="{FS[2]}",MAX(0,{{f_net}})*{{t_kst}},IF({{f_sta}}="{FS[1]}",IF({{f_net}}>={{t_frei23}},{{f_net}}*{{satz}},0),MAX(0,{{f_net}})*{{satz}}))', EUR)
fr(K + 7, 'f_anr', 'Anrechnung Gewerbesteuer (§ 35 EStG)', f'=IF({{f_sta}}="{FS[0]}",-MIN({{f_gew}},{{f_mess}}*{{t_anr}},{{f_est}}),0)', EUR, 'Nur Einzelunternehmer/Personengesellschaften')
fr(K + 8, 'f_steu', 'Geschätzte Steuer gesamt', '={f_gew}+{f_est}+{f_anr}', EUR, tot=True)
fr(K + 9, 'f_nst', 'Nettogewinn nach Steuern (Modell)', '={f_net}-{f_steu}', EUR, 'Bei GmbH vor Ausschüttung', True, True)
fr(K + 10, 'f_3obj', 'Drei-Objekt-Grenze', '=IF({f_anz}>3,"Überschritten",IF({f_anz}=3,"Grenze erreicht","Nicht überschritten"))', GEN, 'Nur Indiz: Gewerblichkeit ist auch darunter möglich, z. B. bei unbedingter Veräußerungsabsicht')
B.status(fl, K + 10, 7, K + 10, 7, ['Nicht über'], ['Überschritten'], ['erreicht'])
fl.merge_range(K + 11, 6, K + 11, 8, 'Beim gewerblichen Grundstückshandel ist die Immobilie Umlaufvermögen (keine AfA). Renovierte Objekte mit kurzer Haltedauer werden oft als gewerblich eingestuft. Verluste, Kirchensteuer und Umsatzsteueroptionen sind nicht modelliert. Unbedingt vorab mit einem Steuerberater klären.', B.f(font_size=9.5, font_color='#4A5260', bg_color='#FCF3E0', left=5, left_color=AMBER, text_wrap=True, indent=1))
fl.set_row(K + 11, 58)
g0 = K + 14
fsec(g0, 'Maximaler Kaufpreis je Verkaufspreis und Renovierungskosten', 1, 8)
fl.write(g0 + 1, 1, 'Renovierung ▼   Verkaufspreis ►', B.head())
gc = [2, 3, 4, 6, 7]
for c, d in zip(gc, (-.1, -.05, 0, .05, .1)): B.F(fl, g0 + 1, c, f'={{k_vk}}*{1+d}', B.f(num_format=EUR, bold=True, bg_color=GREENXL, align='center'))
for i, d in enumerate((-.2, 0, .2, .4)):
    B.F(fl, g0 + 2 + i, 1, f'={{k_re}}*{round(1+d,2)}', B.f(num_format=EUR, bold=True, bg_color=GREENXL, align='center'))
    for c in gc: B.F(fl, g0 + 2 + i, c, '=IF({k_vk}>0,' + KMAX(f'{cn(c)}${g0+2}', f'$B{g0+3+i}') + ',0)', B.out(EUR, align='center'))
fl.write(g0 + 1, 8, 'Verkaufspreis –10 % bis +10 %, Renovierung –20 % bis +40 %. Grün: Geplanter Kaufpreis liegt darunter.', B.hint(indent=1)); fl.set_row(g0 + 1, 28)
for c in gc:
    a = rc(g0 + 2, c)
    fl.conditional_format(g0 + 2, c, g0 + 5, c, {'type': 'formula', 'criteria': f'=AND({a}>0,{a}>=$E$7)', 'format': B.wb.add_format({'bg_color': '#D8EFE3', 'font_color': '#1E7B4F'})})
    fl.conditional_format(g0 + 2, c, g0 + 5, c, {'type': 'formula', 'criteria': f'=AND({a}>0,{a}<$E$7)', 'format': B.wb.add_format({'bg_color': '#F9DEDB', 'font_color': REDC})})

exec(open(__file__.replace('build.py', 'build2.py')).read())

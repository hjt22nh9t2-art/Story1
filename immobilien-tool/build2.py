AN = LISTS['anschl']
# ============================================================ SZENARIOANALYSE
def zsec(r, t, c1=1, c2=11):
    for c in range(c1, c2 + 1): sz.write_blank(r, c, None, B.sec())
    sz.write(r, c1, t, B.sec())
SN3 = ['Optimistisch', 'Realistisch', 'Pessimistisch']; SCOL = ['#2E7D5B', '#2F5D8C', '#C0703B']
zsec(4, 'Veränderungen gegenüber dem Hauptmodell (Eingaben)', 1, 4)
def zhead(r, first):
    sz.write(r, 1, first, B.head())
    for j in range(3): sz.write(r, 2 + j, SN3[j], B.f(bold=True, font_color='#FFFFFF', bg_color=SCOL[j], align='center', font_size=11))
zhead(5, 'Parameter')
PM = '+0.0%;-0.0%;0.0%'; PP = '+0.00%;-0.00%;0.00%'
DEL = [('kp', 'Kaufpreis', (-.03, 0, .02), PM), ('reno', 'Renovierungskosten', (-.05, 0, .2), PM), ('miete', 'Mietpreis', (.05, 0, -.07), PM), ('leer', 'Leerstand (Prozentpunkte)', (-.01, 0, .04), PP),
       ('zins', 'Zinssatz (Prozentpunkte)', (-.003, 0, .01), PP), ('vk', 'Verkaufspreis', (.05, 0, -.1), PM), ('wert', 'Immobilienwertentwicklung (Prozentpunkte)', (.01, 0, -.02), PP), ('dau', 'Projektdauer (Monate)', (-1, 0, 4), '+0;-0;0')]
for i, (k, l, v, nf) in enumerate(DEL):
    sz.write(6 + i, 1, l, B.lab())
    for j in range(3): B.I(sz, 6 + i, 2 + j, v[j], B.inp(nf, align='center'), f'd_{k}{j}', dec(-1, 1, 'Zwischen -100 % und 100 %') if k != 'dau' else dec(-60, 60, 'Monate'))
sz.merge_range(5, 5, 13, 6, 'Alle Szenarien leiten sich aus Ihren Eingaben ab. „Realistisch“ steht auf null und entspricht damit exakt dem Hauptmodell. Die Abweichungen sind Annahmen zum Stresstest und frei änderbar. Ergebnisse vor Steuern.', B.f(font_size=9.5, font_color='#4A5260', bg_color='#F4F6F9', text_wrap=True, left=5, left_color=GREY, indent=1))
zsec(15, 'Verwendete Werte und Buy & Hold', 1, 4); zhead(16, 'Kennzahl')
T1 = 72   # Start der Jahrestabellen
def tcol(j): return 2 + 0  # Platzhalter
SY = [T1 + j * 35 for j in range(3)]
def sq(j): return lambda name: '{s_' + name + str(j) + '}'
rows = [('kp', 'Kaufpreis', EUR), ('reno', 'Renovierungskosten', EUR), ('miete', 'Monatliche Bruttomiete (Soll)', EUR), ('leer', 'Leerstandsquote', PCT), ('zins', 'Sollzinssatz', PCT), ('wert', 'Wertentwicklung p. a.', PCT),
        ('nk', 'Kaufnebenkosten', EUR), ('inv', 'Gesamtinvestition', EUR), ('darl', 'Darlehen', EUR), ('ek', 'Eigenkapitalbedarf', EUR), ('rate', 'Monatliche Kreditrate', EUR), ('noi', 'Überschuss vor Finanzierung p. a.', EUR),
        ('cfm', 'Monatlicher Cashflow', EUR), ('cfj', 'Jährlicher Cashflow', EUR), ('bmr', 'Bruttomietrendite', PCT), ('nmr', 'Nettomietrendite', PCT), ('coc', 'Cash-on-Cash-Return', PCT), ('ekr', 'Eigenkapitalrendite (1. Jahr)', PCT),
        ('irr', 'Gesamtrendite p. a. vor Steuern (IRR)', PCT), ('v10', 'Gesamtvermögen nach 10 Jahren', EUR), ('v20', 'Gesamtvermögen nach 20 Jahren', EUR), ('v30', 'Gesamtvermögen nach 30 Jahren', EUR)]
frow = [('fkp', 'Kaufpreis', EUR), ('fre', 'Renovierungskosten', EUR), ('fvk', 'Verkaufspreis', EUR), ('fmo', 'Kapitalbindung (Monate)', NUM), ('fges', 'Gesamte Projektkosten', EUR), ('fnet', 'Nettogewinn vor Steuern', EUR), ('fek', 'Eingesetztes Eigenkapital', EUR), ('froi', 'Rendite auf eingesetztes Kapital', PCT), ('froia', 'Rendite auf Eigenkapital p. a.', PCT)]
SG = {'noi', 'cfm', 'cfj', 'nmr', 'coc', 'ekr', 'irr', 'v10', 'v20', 'v30', 'fnet', 'froi', 'froia'}; TOTS = {'cfm', 'irr', 'fnet', 'froi'}
for i, (k, l, nf) in enumerate(rows): sz.write(17 + i, 1, l, B.tot() if k in TOTS else B.lab())
F0 = 17 + len(rows) + 1
zsec(F0, 'Fix & Flip', 1, 4); zhead(F0 + 1, 'Kennzahl')
for i, (k, l, nf) in enumerate(frow): sz.write(F0 + 2 + i, 1, l, B.tot() if k in TOTS else B.lab())
for j in range(3):
    s = lambda n: '{s_' + n + str(j) + '}'; d = lambda n: '{d_' + n + str(j) + '}'
    y = SY[j]; tr = lambda c, a, b: f'${c}${a}:${c}${b}'
    fm = {'kp': f'={{kp}}*(1+{d("kp")})', 'reno': f'={{reno}}*(1+{d("reno")})', 'miete': f'={{miete}}*(1+{d("miete")})+{{sonstmiete}}', 'leer': f'=MIN(1,MAX(0,{{leer}}+{d("leer")}))',
          'zins': f'=MAX(0,{{zins}}+{d("zins")})', 'wert': f'={{wertst}}+{d("wert")}', 'nk': f'=IF({s("kp")}>0,{s("kp")}*{{nk_p}}+{{nk_fix}},0)', 'inv': f'={s("kp")}+{s("nk")}+{s("reno")}+{{bz}}',
          'darl': '=' + DARL(s('inv'), s('kp')), 'ek': f'={s("inv")}-{s("darl")}', 'rate': f'={s("darl")}*({s("zins")}+{{tilg}})/12',
          'noi': f'=12*{s("miete")}*(1-{s("leer")})*(1-{{ausfall}})-({{kost}}-{{c_uml}}+12*{{umlagen}}*{s("leer")})', 'cfm': f'={s("cfj")}/12', 'cfj': f'={s("noi")}-12*{s("rate")}',
          'bmr': f'=IF({s("kp")}>0,12*{s("miete")}/{s("kp")},0)', 'nmr': f'=IF({s("inv")}>0,{s("noi")}/{s("inv")},0)', 'coc': f'=IF({s("ek")}>=1,{s("cfj")}/{s("ek")},0)',
          'ekr': f'=IF({s("ek")}>=1,({s("cfj")}+$G${y+4}-$H${y+4})/{s("ek")},0)', 'irr': f'=IF({s("ek")}<1,0,IFERROR(IRR({tr("L",y+3,y+33)},0.05),IFERROR(IRR({tr("L",y+3,y+33)},-0.2),IF(SUM({tr("L",y+3,y+33)})<0,-1,0))))',
          'v10': f'=$K${y+13}', 'v20': f'=$K${y+23}', 'v30': f'=$K${y+33}'}
    ff = f'{{f_fkq}}*(MAX(0,{{f_zins}}+{d("zins")})*{s("fmo")}/12+{{f_geb}})'
    base = f'({s("fkp")}*(1+{{f_nkp}})+{{f_nkfix}}+{s("fre")})'
    fm |= {'fkp': f'={{f_kp}}*(1+{d("kp")})', 'fre': f'={{f_reno}}*(1+{d("reno")})', 'fvk': f'={{f_vk}}*(1+{d("vk")})', 'fmo': f'=MAX(1,{{f_kb}}+{d("dau")})',
           'fges': f'={base}+IF({{f_fin_in}}="",{base}*{ff},{{f_fin_in}})+{{f_lauf}}*{s("fmo")}+{{f_vkk}}+{s("fvk")}*{{f_mak}}',
           'fnet': f'=IF({s("fvk")}>0,{s("fvk")}-{s("fges")},0)', 'fek': f'={s("fges")}-{{f_vkk}}-{s("fvk")}*{{f_mak}}-{base}*{{f_fkq}}',
           'froi': f'=IF({s("fek")}>=1,{s("fnet")}/{s("fek")},0)', 'froia': f'=IF({s("fek")}>=1,MAX(0,1+{s("froi")})^(12/{s("fmo")})-1,0)'}
    for i, (k, l, nf) in enumerate(rows + frow):
        r = 17 + i if i < len(rows) else F0 + 2 + i - len(rows)
        B.F(sz, r, 2 + j, fm[k], B.tot(nf, align='center') if k in TOTS else B.out(nf, align='center')); B.key(f's_{k}{j}', sz, r, 2 + j)
        if k in SG: B.sign(sz, r, 2 + j, r, 2 + j)
    # Jahrestabelle j
    zsec(y, f'Jahresrechnung {SN3[j]} (vor Steuern)', 1, 11); sz.set_row(y + 1, 32)
    for c, t in enumerate(['Jahr', 'Immobilienwert', 'Miete effektiv', 'Bewirtschaftung', 'Zinssatz', 'Jahresrate 12 × Annuität', 'Zinsen', 'Tilgung inkl. Sondertilgung', 'Restschuld', 'Gesamtvermögen', 'Zahlungsreihe'], 1): sz.write(y + 1, c, t, B.head())
    e = B.out(EUR); z2 = f'MAX(0,{{zins2}}+{d("zins")})'
    for t in range(31):
        r = y + 2 + t; x = r + 1; p = x - 1
        sz.write_number(r, 1, t, B.out('0', align='center'))
        if t == 0:
            B.F(sz, r, 2, '={startw}', e)
            for c in (3, 4, 5, 6, 7, 8): sz.write_number(r, c, 0, e)
            B.F(sz, r, 9, f'={s("darl")}', e); B.F(sz, r, 10, f'=C{x}-J{x}', e); B.F(sz, r, 11, f'=-{s("ek")}', e); continue
        mon = f'MAX(0,MIN(12,12*B{x}-{{leermon}}))'
        B.F(sz, r, 2, f'=C{p}*(1+{s("wert")})', e)
        B.F(sz, r, 3, f'=12*{s("miete")}*(1+{{mietst}})^(B{x}-1)*(1-{s("leer")})*(1-{{ausfall}})*{mon}/12', e)
        B.F(sz, r, 4, f'=({{kost}}-{{c_uml}}+{{umlagen}}*(12-{mon}*(1-{s("leer")})))*(1+{{kostst}})^(B{x}-1)', e)
        B.F(sz, r, 5, f'=IF(B{x}<={{zb}},{s("zins")},{z2})', B.out(PCT))
        if t == 1: B.F(sz, r, 6, f'=12*{s("rate")}', e)
        else: B.F(sz, r, 6, f'=IF(J{p}<=0.005,0,IF(B{x}={{zb}}+1,IF({{anschl}}="{AN[1]}",-12*PMT({z2}/12,MAX(1,({{dauer}}-{{zb}})*12),J{p}),MAX(G{p},J{p}*{z2})),G{p}))', e)
        i12 = f'(F{x}/12)'; a = f'(G{x}/12)'
        full = f'(J{p}*(1+{i12})^12-{a}*((1+{i12})^12-1)/{i12})'
        n = f'INT(NPER({i12},-{a},J{p}))'
        part = f'({n}*{a}+(J{p}*(1+{i12})^{n}-{a}*((1+{i12})^{n}-1)/{i12})*(1+{i12})-J{p})'
        B.F(sz, r, 7, f'=IF(OR(J{p}<=0.005,F{x}<=0),0,IF({full}>=0,12*{a}-J{p}+{full},{part}))', e)
        B.F(sz, r, 8, f'=IF(J{p}<=0.005,0,MIN(J{p},12*{a}-H{x}+{{st_j}}))', e)
        B.F(sz, r, 9, f'=IF(J{p}-I{x}<0.005,0,J{p}-I{x})', e)
        cf = f'(D{x}-E{x}-H{x}-I{x})'
        B.F(sz, r, 10, f'=C{x}-J{x}+SUM(D${y+4}:D{x})-SUM(E${y+4}:E{x})-SUM(H${y+4}:I{x})', e)
        B.F(sz, r, 11, f'=IF(B{x}>{{halte}},0,{cf}+IF(B{x}={{halte}},C{x}*(1-{{vk_p}})-J{x},0))', e)
SZ = 'SZENARIOANALYSE'

# ============================================================ BEWERTUNG
def bsec(r, t, c1=1, c2=10):
    for c in range(c1, c2 + 1): bw.write_blank(r, c, None, B.sec())
    bw.write(r, c1, t, B.sec())
def crit(r0, title, pre, rows_, ko):
    bsec(r0, title); bw.set_row(r0 + 1, 34)
    for c, t in enumerate(['Kriterium', 'Ist-Wert', '4 Punkte ab', '3 Punkte ab', '2 Punkte ab', '1 Punkt ab', 'Gewicht', 'Punkte', 'Gewichtet', 'Erläuterung'], 1): bw.write(r0 + 1, c, t, B.head())
    for i, (l, ref, th, w, nf, h, low, cond) in enumerate(rows_):
        r = r0 + 2 + i; x = r + 1
        bw.write(r, 1, l, B.lab()); B.F(bw, r, 2, f'={ref}', B.out(nf, align='center'))
        for c, v in enumerate(th): B.I(bw, r, 3 + c, v, B.inp(nf.split(';')[0], align='center'))
        B.I(bw, r, 7, w, B.inp('0%', align='center'), None, P100)
        op = '<=' if low else '>='
        pts = f'IF(C{x}{op}D{x},4,IF(C{x}{op}E{x},3,IF(C{x}{op}F{x},2,IF(C{x}{op}G{x},1,0))))'
        B.F(bw, r, 8, f'=IF({cond},{pts},"–")', B.out('0', align='center'))
        B.F(bw, r, 9, f'=IF(ISNUMBER(I{x}),I{x}*H{x},0)', B.out('0.00', align='center')); bw.write(r, 10, h, B.hint(indent=1)); bw.set_row(r, 28)
    a, b = r0 + 3, r0 + 2 + len(rows_); r = b
    bw.write(r, 1, 'Punktzahl (0 bis 100)', B.tot())
    for c in range(2, 11): bw.write_blank(r, c, None, B.tot())
    B.F(bw, r, 2, f'=IF(SUMPRODUCT(--ISNUMBER(I{a}:I{b}),H{a}:H{b})>0,ROUND(SUM(J{a}:J{b})/SUMPRODUCT(--ISNUMBER(I{a}:I{b}),H{a}:H{b})/4*100,0),0)', B.tot('0', align='center')); B.key(pre + '_score', bw, r, 2)
    return r + 1
kpok = 'AND({kp}>0,{soll_j}>0)'
e1 = crit(4, 'Punktbewertung Buy & Hold', 'b', [
    ('Monatlicher Cashflow nach Finanzierung', '{cf_m}', (150, 50, -50, -200), .20, EUR, 'Volles Vermietungsjahr, vor Steuern', 0, kpok),
    ('Nettomietrendite', '{nmr}', (.055, .045, .035, .025), .25, PCT, 'Überschuss vor Finanzierung / Gesamtinvestition', 0, kpok),
    ('Eigenkapitalrendite (1. Jahr)', '{ekr}', (.10, .07, .04, .01), .15, PCT, 'Entfällt ohne Eigenkapitaleinsatz', 0, 'AND({kp}>0,{soll_j}>0,{ek}>=1)'),
    ('Kaufpreisfaktor', '{faktor}', (18, 22, 26, 30), .15, FAC, 'Niedriger ist besser', 1, kpok),
    ('Kapitaldienstdeckung (DSCR)', '{dscr}', (1.25, 1.1, 1, .85), .10, DSC, 'Entfällt ohne Darlehen', 0, 'AND({kp}>0,{soll_j}>0,{kd}>0)'),
    ('Gesamtrendite p. a. nach Steuern (IRR)', '{irr}', (.10, .07, .04, .01), .15, PCT, 'Über die gewählte Haltedauer', 0, 'AND({kp}>0,{soll_j}>0,{ek}>=1)')], None)
def ko(r, k, l, v, nf, h):
    bw.write(r, 1, l, B.lab()); B.I(bw, r, 2, v, B.inp(nf, align='center'), k, None); bw.merge_range(r, 3, r, 10, h, B.hint(indent=1))
ko(e1, 'ko_b', 'K.-o.-Schwelle Cashflow pro Monat', -300, '#,##0 "€"', 'Liegt der Cashflow darunter, lautet das Urteil höchstens „Kritisches Investment“')
bw.write(e1 + 1, 1, 'Bewertung Buy & Hold', B.tot(font_size=12)); bw.merge_range(e1 + 1, 2, e1 + 1, 5, '', B.tot(font_size=12, align='center'))
e2 = crit(e1 + 4, 'Punktbewertung Fix & Flip', 'f', [
    ('Gewinnmarge', '{f_ma_ist}', (.20, .15, .10, .05), .35, PCT, 'Nettogewinn vor Steuern / Verkaufspreis', 0, 'AND({f_kp}>0,{f_vk}>0)'),
    ('Rendite auf eingesetztes Kapital', '{f_roi}', (.40, .25, .15, .05), .25, PCT, 'Gesamter Projektzeitraum', 0, 'AND({f_kp}>0,{f_vk}>0,{f_ek}>=1)'),
    ('Rendite auf Gesamtkosten', '{f_roig}', (.20, .14, .08, .03), .20, PCT, 'Unabhängig von der Finanzierung', 0, 'AND({f_kp}>0,{f_vk}>0)'),
    ('Nettogewinn vor Steuern', '{f_net}', (40000, 25000, 15000, 5000), .20, EUR, 'Absoluter Ertrag für Aufwand und Risiko', 0, 'AND({f_kp}>0,{f_vk}>0)')], None)
ko(e2, 'ko_f', 'K.-o.-Schwelle Nettogewinn', 0, '#,##0 "€"', 'Liegt der Gewinn darunter, lautet das Urteil „Unwirtschaftliches Investment“')
bw.write(e2 + 1, 1, 'Bewertung Fix & Flip', B.tot(font_size=12)); bw.merge_range(e2 + 1, 2, e2 + 1, 5, '', B.tot(font_size=12, align='center'))
e3 = e2 + 4
KAT = ['Sehr attraktives Investment', 'Attraktives Investment', 'Durchschnittliches Investment', 'Kritisches Investment', 'Unwirtschaftliches Investment']
bsec(e3, 'Bewertungskategorien', 1, 3); bw.write(e3 + 1, 1, 'Kategorie', B.head()); bw.write(e3 + 1, 2, 'ab Punktzahl', B.head()); bw.write_blank(e3 + 1, 3, None, B.head())
for i, (l, v) in enumerate(zip(KAT, (80, 60, 40, 20, 0))):
    bw.write(e3 + 2 + i, 1, l, B.lab()); B.key(f'kat{i}', bw, e3 + 2 + i, 1)
    if i < 4: B.I(bw, e3 + 2 + i, 2, v, B.inp('0', align='center'), f'kg{i}', dec(0, 100, '0 bis 100'))
    else: bw.write_number(e3 + 2 + i, 2, 0, B.out('0', align='center'))
def KATF(s): return f'IF({s}>={{kg0}},{{kat0}},IF({s}>={{kg1}},{{kat1}},IF({s}>={{kg2}},{{kat2}},IF({s}>={{kg3}},{{kat3}},{{kat4}}))))'
B.F(bw, e1 + 1, 2, f'=IF(NOT({kpok}),"Keine Daten",IF(AND({{cf_m}}<{{ko_b}},{{b_score}}>={{kg2}}),{{kat3}},{KATF("{b_score}")}))', B.tot(font_size=12, align='center')); B.key('b_kat', bw, e1 + 1, 2)
B.F(bw, e2 + 1, 2, f'=IF(OR({{f_kp}}<=0,{{f_vk}}<=0),"Keine Daten",IF({{f_net}}<{{ko_f}},{{kat4}},{KATF("{f_score}")}))', B.tot(font_size=12, align='center')); B.key('f_kat', bw, e2 + 1, 2)
GOOD, BAD, MID = ['Sehr attraktiv', 'Attraktiv', 'GRÜN', 'Erfüllt'], ['Unwirtschaftlich', 'ROT', 'Verfehlt', 'Kritisch'], ['Durchschnitt', 'GELB']
B.status(bw, e1 + 1, 2, e1 + 1, 2, GOOD, BAD, MID); B.status(bw, e2 + 1, 2, e2 + 1, 2, GOOD, BAD, MID)
# Ziele / Ampel
e4 = e3 + 9
bsec(e4, 'Persönliche Ziele und Investitionsampel (Zielwerte gelten auch für MAX. KAUFPREIS)')
for c, t in enumerate(['Ziel', 'Zielwert', 'Aktiv?', 'Ist-Wert', 'Status'], 1): bw.write(e4 + 1, c, t, B.head())
Z = [('z_cf', 'Mindest-Cashflow pro Monat', 0, EUR, '{cf_m}', 'Ja', kpok, 0), ('z_nmr', 'Mindest-Nettomietrendite', .04, PCT, '{nmr}', 'Ja', kpok, 0), ('z_bmr', 'Mindest-Bruttomietrendite', .055, PCT, '{bmr}', 'Ja', kpok, 0),
     ('z_ekr', 'Mindest-Eigenkapitalrendite', .05, PCT, '{ekr}', 'Ja', 'AND({kp}>0,{ek}>=1)', 0), ('z_coc', 'Mindest-Cash-on-Cash-Return', .02, PCT, '{coc}', 'Nein', 'AND({kp}>0,{ek}>=1)', 0), ('z_fak', 'Höchster Kaufpreisfaktor', 22, FAC, '{faktor}', 'Ja', kpok, 1),
     ('z_fg', 'Mindestgewinn Fix & Flip (vor Steuern)', 20000, EUR, '{f_net}', 'Ja', 'AND({f_kp}>0,{f_vk}>0)', 0), ('z_fm', 'Mindestmarge Fix & Flip', .12, PCT, '{f_ma_ist}', 'Ja', 'AND({f_kp}>0,{f_vk}>0)', 0)]
for i, (k, l, v, nf, ist, ak, cond, low) in enumerate(Z):
    r = e4 + 2 + i; x = r + 1
    bw.write(r, 1, l, B.lab()); B.I(bw, r, 2, v, B.inp(nf.replace('"–"', '0 "€"' if '€' in nf else '0'), align='center'), k, None); B.I(bw, r, 3, ak, B.inp(TXT, align='center'), k + '_on', DV['janein'])
    B.F(bw, r, 4, f'={ist}', B.out(nf, align='center')); B.F(bw, r, 5, f'=IF(D{x}<>"Ja","Inaktiv",IF(NOT({cond}),"n. def.",IF({ist}{"<=" if low else ">="}C{x},"Erfüllt","Verfehlt")))', B.out(align='center'))
zb0, zb1, zf0, zf1 = e4 + 3, e4 + 8, e4 + 9, e4 + 10
B.status(bw, e4 + 2, 5, e4 + 9, 5, ['Erfüllt'], ['Verfehlt'])
bw.write(e4 + 10, 1, 'GELB ab erfülltem Anteil der aktiven Ziele', B.lab()); B.I(bw, e4 + 10, 2, .5, B.inp('0%', align='center'), 'gelb', P100); bw.merge_range(e4 + 10, 3, e4 + 10, 10, 'GRÜN = alle aktiven Ziele erfüllt; ROT = Anteil unter dieser Schwelle', B.hint(indent=1))
def amp(r, k, l, a, b):
    ok, no = f'COUNTIF($F${a}:$F${b},"Erfüllt")', f'COUNTIF($F${a}:$F${b},"Verfehlt")'
    bw.write(r, 1, l, B.tot(font_size=12)); bw.merge_range(r, 2, r, 3, '', B.tot(font_size=12, align='center'))
    B.F(bw, r, 2, f'=IF({ok}+{no}=0,"Keine Daten",IF({no}=0,"GRÜN",IF({ok}/({ok}+{no})>={{gelb}},"GELB","ROT")))', B.tot(font_size=12, align='center')); B.key(k, bw, r, 2)
    B.F(bw, r, 4, f'={ok}&" von "&({ok}+{no})&" Zielen erfüllt"', B.f(font_size=10)); B.key(k + '_t', bw, r, 4); B.status(bw, r, 2, r, 2, GOOD, BAD, MID)
amp(e4 + 11, 'amp_b', 'Ampel Buy & Hold', zb0, zb1); amp(e4 + 12, 'amp_f', 'Ampel Fix & Flip', zf0, zf1)
B.note(bw, e4 + 14, 1, 10, 'Schwellenwerte und Gewichte sind Startwerte ohne amtliche Grundlage. Passen Sie sie an Ihre Strategie, Region und Risikobereitschaft an. Die Bewertung ist eine Rechenhilfe und keine Anlageberatung.', 195)

# ============================================================ MAX. KAUFPREIS
def ksec(r, t, c1=1, c2=7):
    for c in range(c1, c2 + 1): mk.write_blank(r, c, None, B.sec())
    mk.write(r, c1, t, B.sec())
ksec(4, 'Rechengrößen', 1, 7)
def km(r, k, l, f, nf, h=''):
    mk.write(r, 1, l, B.lab()); B.F(mk, r, 2, f, B.out(nf, align='right')); B.key(k, mk, r, 2); mk.merge_range(r, 3, r, 7, h, B.hint(indent=1))
km(5, 'q_noi', 'Jährlicher Überschuss vor Finanzierung', '={noi}', EUR, 'Unabhängig vom Kaufpreis')
km(6, 'q_fix', 'Fixe Investitionen neben dem Kaufpreis', '={nk_fix}+{reno}+{bz}', EUR, 'Fixe Nebenkosten, bezahlte Renovierung, Bereitstellungszinsen')
km(7, 'q_k', 'Annuitätensatz p. a.', '={zins}+{tilg}', PCT, 'Sollzins + Anfangstilgung')
km(8, 'q_tau', 'Tilgungsanteil im 1. Jahr', '=IF({zins}>0,{tilg}/{zins}*((1+{zins}/12)^12-1),{tilg})', PCT, 'Tilgung des 1. Jahres / Darlehen')
km(9, 'q_nk', 'Kaufpreisabhängige Nebenkosten', '={nk_p}', PCT)
ksec(11, 'Maximaler Kaufpreis je Ziel', 1, 7); mk.set_row(12, 34)
for c, t in enumerate(['Ziel', 'Zielwert', 'Aktiv?', 'Maximaler Kaufpreis', 'Ist-Wert', 'Status heute', 'Rechenweg'], 1): mk.write(12, c, t, B.head())
BIG = '999999999'
def m_cf(c):
    L = f'(({{q_noi}}-({c}))/{{q_k}})'
    return (f'IF({{q_k}}<=0,{BIG},IF({L}<0,0,IF({{finart}}="{fa[2]}",{L},IF({{finart}}="{fa[3]}",MAX({L}/{{q110}},({L}-{{q_fix}})/(1+{{q_nk}})),'
            f'IF({{finart}}="{fa[1]}",IF({{dar_in}}+0<={L},{BIG},({L}-{{q_fix}})/(1+{{q_nk}})),({L}+{{ek_in}}-{{q_fix}})/(1+{{q_nk}}))))))')
def m_ek(z, k):
    N, X = '{q_noi}', '{q_fix}'
    c110 = f'(({N}-{z}*{X})/({{q110}}*{k}+{z}*(1+{{q_nk}}-{{q110}})))'
    return (f'IF(OR({z}<=0,{k}<=0),{BIG},IF({{finart}}="{fa[2]}",({N}-{z}*{X})/({k}+{z}*{{q_nk}}),'
            f'IF({{finart}}="{fa[3]}",IF({c110}*(1+{{q_nk}}-{{q110}})+{X}>=0,{c110},({N}/{{q_k}}-{X})/(1+{{q_nk}})),'
            f'IF({{finart}}="{fa[1]}",IF({N}<{{dar_in}}*{k},0,({{dar_in}}+({N}-{{dar_in}}*{k})/{z}-{X})/(1+{{q_nk}})),'
            f'IF({N}>={z}*{{ek_in}},(({N}-{z}*{{ek_in}})/{k}+{{ek_in}}-{X})/(1+{{q_nk}}),({N}/{z}-{X})/(1+{{q_nk}}))))))')
MR = [('z_cf', '{cf_m}', m_cf('12*{z_cf}'), 'Tragbares Darlehen aus Überschuss und Annuitätensatz, zuzüglich Eigenkapital'),
      ('z_nmr', '{nmr}', f'IF({{z_nmr}}<=0,{BIG},({{q_noi}}/{{z_nmr}}-{{q_fix}})/(1+{{q_nk}}))', '(Überschuss / Zielrendite – fixe Investitionen) / (1 + Nebenkostensatz)'),
      ('z_bmr', '{bmr}', f'IF({{z_bmr}}<=0,{BIG},{{soll_j}}/{{z_bmr}})', 'Jahresbruttomiete / Zielrendite'),
      ('z_ekr', '{ekr}', m_ek('{z_ekr}', '({q_k}-{q_tau})'), 'Auflösung von (Cashflow + Tilgung) / Eigenkapital nach dem Kaufpreis'),
      ('z_coc', '{coc}', m_ek('{z_coc}', '{q_k}'), 'Auflösung von Cashflow / Eigenkapital nach dem Kaufpreis'),
      ('z_fak', '{faktor}', '{z_fak}*{soll_j}', 'Zielfaktor × Jahresbruttomiete')]
for i, (k, ist, f, h) in enumerate(MR):
    r = 13 + i; x = r + 1; nf = Z[i][3]
    mk.write(r, 1, Z[i][1], B.lab()); B.F(mk, r, 2, f'={{{k}}}', B.out(nf.replace('"–"', '0 "€"') if nf == EUR else nf, align='right')); B.F(mk, r, 3, f'={{{k}_on}}', B.out(align='center'))
    B.F(mk, r, 4, f'=IF({{soll_j}}<=0,0,MAX(0,{f}))', B.out('[>=999999999]"keine Grenze";[>0]#,##0 "€";"–"', align='right', bold=True)); B.key('mx_' + k, mk, r, 4)
    B.F(mk, r, 5, f'={ist}', B.out(nf, align='right')); B.F(mk, r, 6, f"='BEWERTUNG'!$F${e4+3+i}", B.out(align='center')); mk.write(r, 7, h, B.hint(indent=1)); mk.set_row(r, 28)
B.status(mk, 13, 6, 18, 6, ['Erfüllt'], ['Verfehlt'])
mk.write(20, 1, 'MAXIMALER KAUFPREIS (alle aktiven Ziele)', B.tot(font_size=14)); mk.write_blank(20, 2, None, B.tot()); mk.write_blank(20, 3, None, B.tot()); mk.set_row(20, 30)
B.F(mk, 20, 4, f'=IF(COUNTIF(D14:D19,"Ja")=0,0,MIN(' + ','.join(f'IF(D{14+i}="Ja",E{14+i},{BIG})' for i in range(6)) + '))', B.tot('[>=999999999]"keine Grenze";[>0]#,##0 "€";"–"', font_size=14, align='right')); B.key('maxkp', mk, 20, 4)
mk.write(21, 1, 'Begrenzendes Ziel', B.lab()); mk.merge_range(21, 2, 21, 4, '', B.out(align='right'))
B.F(mk, 21, 2, '=IF(OR({maxkp}<=0,{maxkp}>=999999999),"–",' + ''.join(f'IF(AND(D{14+i}="Ja",E{14+i}={{maxkp}}),B{14+i},' for i in range(6)) + '"–"' + ')' * 7, B.out(align='right')); B.key('maxgr', mk, 21, 2)
mk.write(22, 1, 'Geplanter Kaufpreis', B.lab()); mk.merge_range(22, 2, 22, 4, '', B.out(EUR)); B.F(mk, 22, 2, '={kp}', B.out(EUR))
mk.write(23, 1, 'Spielraum (+) bzw. nötiger Preisnachlass (–)', B.tot()); mk.merge_range(23, 2, 23, 4, '', B.tot(EUR)); B.F(mk, 23, 2, '=IF(OR({maxkp}<=0,{maxkp}>=999999999,{kp}<=0),0,{maxkp}-{kp})', B.tot(EUR)); B.key('maxsp', mk, 23, 2); B.sign(mk, 23, 2, 23, 2)
mk.write(24, 1, 'Nachlass gegenüber dem Angebotspreis in %', B.lab()); mk.merge_range(24, 2, 24, 4, '', B.out(PCT)); B.F(mk, 24, 2, '=IF(OR({maxkp}<=0,{maxkp}>=999999999,{kp_akt}<=0),0,{maxkp}/{kp_akt}-1)', B.out(PCT)); B.sign(mk, 24, 2, 24, 2)
B.note(mk, 26, 1, 7, 'Zielwerte und Aktiv/Inaktiv ändern Sie im Blatt BEWERTUNG. „–“ bedeutet: Das Ziel ist mit den aktuellen Mieten, Kosten und Finanzierungsbedingungen zu keinem Kaufpreis erreichbar. Den maximalen Einkaufspreis für Fix & Flip finden Sie im Blatt FIX & FLIP.', 175)
ksec(28, 'Maximaler Kaufpreis nach Nettomietrendite und Miete', 1, 7)
mk.write(29, 1, 'Ziel-Nettomietrendite ▼   Monatsmiete ►', B.head()); hf = lambda nf: B.f(num_format=nf, bold=True, bg_color=GREENXL, align='center')
for c, d in zip(range(2, 7), (.9, .95, 1, 1.05, 1.1)): B.F(mk, 29, c, f'={{soll_m}}*{d}', hf(EUR))
for i, d in enumerate((-.01, -.005, 0, .005, .01)):
    r = 30 + i; B.F(mk, r, 1, f'=MAX(0.005,{{z_nmr}}+{d})', hf(PCT))
    for c in range(2, 7): B.F(mk, r, c, f'=IF({{soll_j}}<=0,0,MAX(0,((12*{cn(c)}$30*(1-{{leer}})*(1-{{ausfall}})-{{kost}})/$B{r+1}-{{q_fix}})/(1+{{q_nk}})))', B.out(EUR, align='center'))
mk.write(29, 7, 'Grün: geplanter Kaufpreis liegt darunter', B.hint(indent=1))
mk.conditional_format(30, 2, 34, 6, {'type': 'formula', 'criteria': '=AND(C31>0,C31>=$C$23)', 'format': B.wb.add_format({'bg_color': '#D8EFE3', 'font_color': '#1E7B4F'})})
mk.conditional_format(30, 2, 34, 6, {'type': 'formula', 'criteria': '=AND(C31>0,C31<$C$23)', 'format': B.wb.add_format({'bg_color': '#F9DEDB', 'font_color': REDC})})

# ============================================================ OBJEKTVERGLEICH
def osec(r, t, c2=16):
    for c in range(1, c2 + 1): ov.write_blank(r, c, None, B.sec())
    ov.write(r, 1, t, B.sec())
osec(4, 'Eingaben je Objekt', 13); ov.set_row(5, 46)
IH = ['Nr.', 'Objekt', 'Bundesland', 'Kaufpreis', 'Wohnfläche m²', 'Renovierung (bezahlt)', 'Kaltmiete pro Monat', 'Leerstand + Ausfall', 'Lfd. Kosten pro Monat', 'Eigenkapital', 'Sollzins p. a.', 'Tilgung p. a.', 'Marktwert nach Renovierung']
for c, t in enumerate(IH, 1): ov.write(5, c, t, B.head())
OB = [('BEISPIEL A – vermietete Wohnung', 'Sachsen', 120000, 62, 0, 560, .04, 75, 35000, .038, .02, None),
      ('BEISPIEL B – renovierungsbedürftig', 'Thüringen', 78000, 68, 24000, 545, .05, 80, 30000, .039, .02, 125000),
      ('BEISPIEL C – Fix-&-Flip-Objekt', 'Brandenburg', 145000, 80, 38000, 720, .05, 90, 85000, .042, .02, 245000),
      ('BEISPIEL D – negativer Cashflow', 'Berlin', 320000, 71, 5000, 900, .03, 110, 70000, .04, .015, None),
      ('BEISPIEL E – 100-%-Finanzierung', 'Sachsen-Anhalt', 95000, 75, 0, 590, .05, 85, None, .043, .015, None)] + [None] * 4
IFm = [None, TXT, TXT, EUR, NUM1, EUR, EUR, PCTIN, EUR, EUR, PCTIN, PCTIN, EUR]; IDV = [None, None, DV['land'], POS, POS, POS, POS, P100, POS, POS, P30, P30, POS]
CUR = ['=IF({name}="","Aktuelles Objekt",{name})', '={land}&""', '={kp}', '={wfl}+0', '={reno}', '={soll_m}', '=1-(1-{leer})*(1-{ausfall})', '={kost}/12', '={ek}', '={zins}+0', '={tilg}+0', '=IF({m_vk}>0,{m_vk},{startw_in}+0)']
for i in range(10):
    r = 6 + i; ov.write_number(r, 1, i + 1, B.out('0', align='center')); ov.set_row(r, 19)
    for c in range(2, 14):
        if i == 0: B.F(ov, r, c, CUR[c - 2], B.f(num_format=IFm[c - 1] if IFm[c - 1] != TXT else GEN, bg_color=GREENXL, bottom=1, bottom_color=LINE, shrink=(c == 2)))
        else:
            o = OB[i - 1] if i - 1 < len(OB) else None
            v = o[c - 2] if o else None
            if o and o[0].startswith('BEISPIEL E') and c == 10: B.I(ov, r, c, None, B.inp(EUR), f'o{i}_{c}', POS); continue
            B.I(ov, r, c, v, B.inp(IFm[c - 1]), f'o{i}_{c}', IDV[c - 1])
B.note(ov, 16, 1, 16, 'Zeile 1 (grün) kommt automatisch aus der laufenden Kalkulation. Die BEISPIEL-Zeilen sind erfundene Demo-Objekte ohne Marktbezug – bitte überschreiben. Eigenkapital leer = 100-%-Finanzierung (Darlehen = Kaufpreis, Nebenkosten und Renovierung aus Eigenmitteln). Nebenkosten: Grunderwerbsteuer des Landes + Notar-, Grundbuch- und Maklersätze aus KAUFNEBENKOSTEN.', 250)
osec(18, 'Ergebnisse im Vergleich (Filter nutzen; nicht sortieren)', 17 - 1); ov.set_row(19, 46)
OHD = ['Nr.', 'Objekt', 'Kaufpreis', 'Preis pro m²', 'Nebenkosten', 'Gesamtkosten', 'Darlehen', 'Eigenkapitalbedarf', 'Bruttomietrendite', 'Nettomietrendite', 'Kreditrate pro Monat', 'Cashflow pro Monat', 'Eigenkapitalrendite', 'Renovierung pro m²', 'Wertsteigerungspotenzial', 'Gesamtrang']
for c, t in enumerate(OHD, 1): ov.write(19, c, t, B.head())
for i in range(10):
    r = 20 + i; x = r + 1; q = 7 + i; ok = f'E{q}>0'
    w = lambda c, f, nf, **k: B.F(ov, r, c, f, B.out(nf, **k))
    w(1, f'=B{q}', '0', align='center'); w(2, f'=IF(C{q}="","–",C{q})', GEN, shrink=True); w(3, f'=E{q}+0', EUR); w(4, f'=IF(F{q}>0,E{q}/F{q},0)', EUR)
    w(5, '={nk}+{bz}' if i == 0 else f'=IF({ok},E{q}*(IFERROR(INDEX({{landsatz}},MATCH(D{q},{{landnamen}},0)),0)+{{notar_p}}+{{gb_p}}+{{makler_p}}),0)', EUR)
    w(6, f'=IF({ok},E{q}+F{x}+G{q},0)', EUR)
    w(7, '={darl}' if i == 0 else f'=IF({ok},IF(K{q}="",E{q},MAX(0,G{x}-K{q})),0)', EUR); w(8, f'=G{x}-H{x}', EUR)
    w(9, f'=IF({ok},12*H{q}/E{q},0)', PCT); w(10, f'=IF({ok},12*(H{q}*(1-I{q})-J{q})/G{x},0)', PCT); w(11, f'=H{x}*(L{q}+M{q})/12', EUR)
    w(12, f'=IF({ok},H{q}*(1-I{q})-J{q}-L{x},0)', EUR, bold=True)
    w(13, f'=IF(AND({ok},I{x}>=1),(12*M{x}+H{x}*IF(L{q}>0,M{q}/L{q}*((1+L{q}/12)^12-1),M{q}))/I{x},0)', PCT)
    w(14, f'=IF(F{q}>0,G{q}/F{q},0)', EUR); w(15, f'=IF(AND({ok},N{q}>0),N{q}-E{q}-G{q},0)', EUR)
    rk = lambda c: f'COUNTIFS($G$21:$G$30,">0",{c}$21:{c}$30,">"&{c}{x})'
    w(17, f'=IF({ok},{rk("K")}+{rk("M")}+{rk("N")}+{rk("P")},9999)', '0')   # Hilfsspalte
    w(16, f'=IF({ok},1+COUNTIF($R$21:$R$30,"<"&R{x}),"–")', '0', align='center', bold=True)
ov.write(19, 17, 'Hilfswert Rang', B.hint()); ov.set_column(17, 17, 9)
ov.autofilter(19, 1, 29, 16)
for c in (10, 12, 13, 15): B.sign(ov, 20, c, 29, c)
ov.conditional_format(20, 16, 29, 16, {'type': 'cell', 'criteria': '==', 'value': 1, 'format': B.wb.add_format({'bg_color': '#D8EFE3', 'font_color': '#1E7B4F'})})
B.note(ov, 30, 1, 16, 'Gesamtrang: Für Nettomietrendite, Cashflow, Eigenkapitalrendite und Wertsteigerungspotenzial wird gezählt, wie viele Objekte besser sind. Die kleinste Summe ergibt Rang 1. Objekte ohne Marktwert erhalten beim Wertpotenzial null.', 250)

# ============================================================ EIGENKAPITALOPTIMIERUNG
def esec(r, t, c2=9):
    for c in range(1, c2 + 1): eo.write_blank(r, c, None, B.sec())
    eo.write(r, 1, t, B.sec())
esec(4, 'Eigenkapitalquoten im Vergleich')
eo.write(5, 1, 'Eigenkapital in % der Gesamtinvestition', B.head())
QU = (0, .1, .2, .3, .4, .5, .6, .8)
for j, v in enumerate(QU): B.I(eo, 5, 2 + j, v, B.inp('0%', align='center', bold=True), f'e_q{j}', P100)
eo.write(6, 1, 'Zinsauf-/-abschlag gegenüber Ihrem Sollzins', B.lab())
for j in range(8): B.I(eo, 6, 2 + j, 0, B.inp(PP, align='center'), f'e_z{j}', dec(-.1, .1, 'Zwischen -10 und 10 Prozentpunkten'))
ER = [('Eigenkapital', '={invest}*#6', EUR), ('Darlehen', '={invest}-#8', EUR), ('Darlehen in % des Kaufpreises', '=IF({kp}>0,#9/{kp},0)', PCT1), ('Sollzins', '=MAX(0,{zins}+#7)', PCT), ('Monatliche Kreditrate', '=#9*(#11+{tilg})/12', EUR),
      ('Monatlicher Cashflow', '={noi}/12-#12', EUR), ('Cash-on-Cash-Return', '=IF(#8>=1,12*#13/#8,0)', PCT), ('Eigenkapitalrendite (1. Jahr)', '=IF(#8>=1,(12*#13+#9*IF(#11>0,{tilg}/#11*((1+#11/12)^12-1),{tilg}))/#8,0)', PCT),
      ('Kapitaldienstdeckung (DSCR)', '=IF(#12>0,{noi}/(12*#12),0)', DSC), ('Restschuld am Ende der Zinsbindung', '=IF(#11>0,MAX(0,#9*(1+#11/12)^(12*{zb})-(#12*((1+#11/12)^12-1)/(#11/12)+{st_j})*((1+#11/12)^(12*{zb})-1)/((1+#11/12)^12-1)),MAX(0,#9-{zb}*(12*#12+{st_j})))', EUR),
      ('Bewertung Cashflow', '=IF({kp}<=0,"–",IF(#13>=0,"Tragfähig","Zuschuss nötig"))', GEN)]
for i, (l, f, nf) in enumerate(ER):
    r = 7 + i; eo.write(r, 1, l, B.tot() if i in (5, 7) else B.lab())
    for j in range(8):
        B.F(eo, r, 2 + j, re.sub(r'#(\d+)', lambda m: f'{cn(2+j)}{m.group(1)}', f), (B.tot if i in (5, 7) else B.out)(nf, align='center')); 
B.sign(eo, 12, 2, 14, 9); B.status(eo, 17, 2, 17, 9, ['Tragfähig'], ['Zuschuss'])
esec(19, 'Optimierungshilfe', 9)
def eo1(r, k, l, f, nf, h):
    eo.write(r, 1, l, B.tot()); eo.merge_range(r, 2, r, 3, '', B.tot(nf)); B.F(eo, r, 2, f, B.tot(nf, align='right')); B.key(k, eo, r, 2); eo.merge_range(r, 4, r, 9, h, B.hint(indent=1))
eo1(20, 'e_min', 'Eigenkapital für Cashflow-Ziel', '=IF({q_k}>0,MAX(0,MIN({invest},{invest}-({noi}-12*{z_cf})/{q_k})),0)', EUR, 'Ab diesem Eigenkapital wird der Mindest-Cashflow aus BEWERTUNG erreicht (höchstens Gesamtinvestition)')
eo1(21, None or 'e_minq', 'in % der Gesamtinvestition', '=IF({invest}>0,{e_min}/{invest},0)', PCT1, '100 % kann bedeuten, dass das Ziel selbst ohne Darlehen verfehlt wird')
eo1(22, 'e_heb', 'Fremdkapitalhebel', '=IF(OR({kp}<=0,{darl}<=0),"–",IF({nmr}>{zins},"Positiv","Negativ"))', GEN, 'Positiv, wenn die Nettomietrendite über dem Sollzins liegt: Mehr Darlehen erhöht dann die Eigenkapitalrendite')
eo1(23, 'e_opt', 'Quote mit höchster Eigenkapitalrendite', '=IF({kp}>0,INDEX(C6:J6,MATCH(MAX(C15:J15),C15:J15,0)),0)', PCT1, 'Nur Rendite – Zinsänderungs- und Ausfallrisiko steigen mit dem Fremdkapital')
B.status(eo, 22, 2, 22, 2, ['Positiv'], ['Negativ'])
B.note(eo, 25, 1, 9, 'Banken verlangen bei höherem Beleihungsauslauf meist Aufschläge. Tragen Sie in Zeile 7 die Konditionen aus Ihren Angeboten ein; das Tool erfindet keine Werte. Quoten unter 10 % bis 15 % (Nebenkosten) sind nur mit guter Bonität und Bankzustimmung realistisch.', 160, 'warn')

# ============================================================ STRATEGIEVERGLEICH
for c in range(1, 6): sv.write_blank(4, c, None, B.sec())
sv.write(4, 1, 'Direkter Vergleich', B.sec())
for c, t in enumerate(['Kennzahl', 'Buy & Hold', 'Fix & Flip', 'Vorteil', 'Erläuterung'], 1): sv.write(5, c, t, B.head())
CMP = [('v_ek', 'Eingesetztes Eigenkapital', '={ek}', '={f_ek}', EUR, -1, 'Fix & Flip mit eigener Projektfinanzierung'),
       ('v_dau', 'Kapitalbindung in Jahren', '={halte}+0', '={f_kb}/12', NUM1, -1, 'Haltedauer bzw. Projektzeitraum'),
       ('v_gvs', 'Gewinn vor Steuern', '={v_gew}+SUMIFS({st_steuer},{v_j},"<="&{halte})+{x_st}', '={f_net}', EUR, 1, 'Buy & Hold: laufende Cashflows, Tilgung und Wertzuwachs nach Verkaufskosten'),
       ('v_gns', 'Gewinn nach Steuern (Modell)', '={v_gew}', '={f_nst}', EUR, 1, 'Persönliche Steuerlage entscheidend'),
       ('v_gpj', 'Gewinn nach Steuern pro Jahr', '=IF({v_dau0}>0,{v_gns0}/{v_dau0},0)', '=IF({v_dau1}>0,{v_gns1}/{v_dau1},0)', EUR, 1, 'Fix & Flip nur wiederholbar, wenn laufend Projekte gefunden werden'),
       ('v_ren', 'Rendite auf Eigenkapital p. a. nach Steuern', '={irr}', '=IF(AND({f_ek}>=1,{f_kb}>0),MAX(0,1+{f_nst}/{f_ek})^(12/{f_kb})-1,0)', PCT, 1, 'Buy & Hold: IRR; Fix & Flip: annualisiert, unterstellt sofortige Wiederanlage'),
       ('v_mul', 'Gewinn nach Steuern / Eigenkapital', '=IF({ek}>=1,{v_gns0}/{ek},0)', '=IF({f_ek}>=1,{f_nst}/{f_ek},0)', PCT1, 1, 'Über den gesamten Zeitraum'),
       ('v_cf', 'Laufender Cashflow pro Monat', '={cf_m}', '=-({f_lauf}+{f_dar}*{f_zins}/12)', EUR, 1, 'Fix & Flip: laufende Kosten und Zinsen bis zum Verkauf'),
       ('v_pes', 'Gewinn im pessimistischen Szenario (vor Steuern)', '=SUM({v_pf})', '={s_fnet2}', EUR, 1, 'Belastungstest aus SZENARIOANALYSE'),
       ('v_sco', 'Punktzahl', '={b_score}', '={f_score}', '0', 1, 'aus BEWERTUNG')]
B.ranges['v_j'] = ('STEUERN & AfA', Y0, 1, YN, 1); B.ranges['v_pf'] = (SZ, SY[2] + 2, 11, SY[2] + 32, 11)
for i, (k, l, a, b, nf, sg, h) in enumerate(CMP):
    r = 6 + i; x = r + 1; sv.write(r, 1, l, B.lab()); B.F(sv, r, 2, a, B.out(nf, align='center', font_size=12)); B.F(sv, r, 3, b, B.out(nf, align='center', font_size=12)); B.key(k + '0', sv, r, 2); B.key(k + '1', sv, r, 3)
    o = '>' if sg > 0 else '<'
    B.F(sv, r, 4, f'=IF(OR({{kp}}<=0,{{f_vk}}<=0,C{x}=D{x}),"–",IF(C{x}{o}D{x},"Buy & Hold","Fix & Flip"))', B.out(align='center')); sv.write(r, 5, h, B.hint(indent=1)); sv.set_row(r, 28)
    if sg > 0 and k != 'v_sco': B.sign(sv, r, 2, r, 3)
r = 16
for l, a, b in (('Bewertung', '={b_kat}', '={f_kat}'), ('Investitionsampel', '={amp_b}', '={amp_f}')):
    sv.write(r, 1, l, B.tot()); B.F(sv, r, 2, a, B.tot(align='center', text_wrap=True)); B.F(sv, r, 3, b, B.tot(align='center', text_wrap=True)); sv.write_blank(r, 4, None, B.tot()); sv.write_blank(r, 5, None, B.tot()); sv.set_row(r, 32); r += 1
B.status(sv, 16, 2, 17, 3, GOOD, BAD, MID)
sv.write(19, 1, 'Rechnerisch stärkere Strategie', B.tot(font_size=13)); sv.merge_range(19, 2, 19, 4, '', B.tot(font_size=13, align='center')); sv.set_row(19, 28)
B.F(sv, 19, 2, '=IF(OR({b_kat}="Keine Daten",{f_kat}="Keine Daten"),"Eingaben unvollständig",IF(MAX({b_score},{f_score})<{kg2},"Keine der beiden überzeugt",IF(ABS({b_score}-{f_score})<10,"Etwa gleichwertig",IF({b_score}>{f_score},"Buy & Hold","Fix & Flip"))))', B.tot(font_size=13, align='center')); B.key('empf', sv, 19, 2)
sv.write(19, 5, 'Vergleich der Punktzahlen; Unterschiede unter 10 Punkten gelten als gleichwertig', B.hint(indent=1))
B.note(sv, 21, 1, 5, 'Annualisierte Renditen kurzer Flip-Projekte wirken sehr hoch, weil sie eine sofortige Wiederanlage zu gleichen Bedingungen unterstellen. Vergleichen Sie deshalb immer auch den absoluten Gewinn, das Risiko im pessimistischen Szenario und Ihren Zeitaufwand.', 165, 'warn')

# ============================================================ PRÜFUNG
for c, t in enumerate(['Kontrollrechnung', 'Wert A', 'Wert B', 'Differenz', 'Status', 'Erläuterung'], 1): pr.write(4, c, t, B.head())
rz = 'AND(' + ','.join('{d_' + k + '1}=0' for k, *_ in DEL) + ')'
PR = [('Eigenkapital + Darlehen = Gesamtinvestition', '={ek}+{darl}', '={invest}', '', 'Mittelherkunft = Mittelverwendung'),
      ('Tilgungsplan: Tilgung + Sondertilgung + Restschuld = Darlehen', '=SUM({tp_tilg})+SUM({tp_sonder})+INDEX({tp_ende},480)', '={darl}', '', 'Vollständigkeit des Tilgungsplans'),
      ('Restschuld Zinsbindung: Plan gegen finanzmathematische Formel', '={rest_zb}', '=IF({zins}>0,MAX(0,{darl}*(1+{zins}/12)^(12*{zb})-({rate}*((1+{zins}/12)^12-1)/({zins}/12)+{st_j})*((1+{zins}/12)^(12*{zb})-1)/((1+{zins}/12)^12-1)),MAX(0,{darl}-{zb}*(12*{rate}+{st_j})))', '', 'Unabhängige Kontrolle der Restschuld'),
      ('Erste 12 Monate = 1. Jahr der Vermögensentwicklung', "=SUM('VERMIETUNG & CASHFLOW'!$G$33:$G$44)", f"={VX}$I${V0+2}", '', 'Monats- gegen Jahresrechnung'),
      ('Realistisches Szenario = Hauptmodell (Cashflow p. a.)', '={s_cfj1}', '={cf_j}', rz, 'Gilt, solange die realistischen Abweichungen null sind'),
      ('Realistisches Szenario = Hauptmodell (Restschuld nach 30 Jahren)', f"='{SZ}'!$J${SY[1]+33}", f'={VX}$M${V0+31}', rz, 'Jahresformel gegen Monatsplan'),
      ('Realistisches Szenario = Hauptmodell (Flip-Gewinn)', '={s_fnet1}', '={f_net}', rz, 'Zwei getrennte Rechenwege'),
      ('Objektvergleich Zeile 1 = Hauptmodell (Cashflow p. M.)', "='OBJEKTVERGLEICH'!$M$21", '={cf_m}', '{kp}>0', 'Zwei getrennte Rechenwege'),
      ('Objektvergleich Zeile 1 = Hauptmodell (Eigenkapitalrendite)', "='OBJEKTVERGLEICH'!$N$21*1000000", '={ekr}*1000000', '{kp}>0', 'Skaliert auf ein Millionstel'),
      ('Steuerliche Aufteilung der Renovierung vollständig', '={s_erh}+{s_ahk}+{s_hk}+{s_ku}+{s_na}', '={r_basis}+{r_preis}+{r_unv}', '', 'Ohne Sicherheitsreserve'),
      ('Fix & Flip: Gewinn beim Break-even-Verkaufspreis = 0', '={f_be}*(1-{f_mak})-({f_ges}-{f_vk}*{f_mak})', '=0', '', 'Probe des Break-even'),
      ('Break-even-Miete: Cashflow = 0', '=IF({be}>0,12*({be}+{sonstmiete})*(1-{leer})*(1-{ausfall})-{kost}-{kd},0)', '=0', '', 'Probe der Break-even-Miete'),
      ('Kaufpreisrechner: Gewinn beim Maximalpreis = Zielgewinn', '={k_gew}', '=IF({k_max}>0,MAX({k_vk}*{k_ma},{k_mg}),0)', '', 'Probe des Flip-Maximalpreises')]
for i, (l, a, b, cond, h) in enumerate(PR):
    r = 5 + i; x = r + 1; pr.write(r, 1, l, B.lab()); B.F(pr, r, 2, a, B.out(EUR2)); B.F(pr, r, 3, b, B.out(EUR2)); B.F(pr, r, 4, f'=ROUND(C{x}-D{x},2)', B.out('0.00'))
    t = f'IF(ABS(E{x})<1,"OK","FEHLER")'; B.F(pr, r, 5, f'=IF({cond},{t},"Entfällt")' if cond else '=' + t, B.out(align='center')); pr.write(r, 6, h, B.hint(indent=1))
pe = 5 + len(PR)
pr.write(pe, 1, 'Gesamtergebnis der Modellprüfung', B.tot(font_size=12)); [pr.write_blank(pe, c, None, B.tot()) for c in (2, 3, 4, 6)]
B.F(pr, pe, 5, f'=IF(COUNTIF(F6:F{pe},"FEHLER")=0,"OK","FEHLER")', B.tot(align='center')); B.key('pr_ok', pr, pe, 5); B.status(pr, 5, 5, pe, 5, ['OK'], ['FEHLER'])
q = pe + 3
for c, t in enumerate(['Vollständigkeit der Eingaben', 'Aktueller Wert', '', '', 'Status', 'Bedeutung'], 1): pr.write(q - 1, c, t, B.head())
CK = [('Kaufpreis', '{kp}', '{kp}>0', 1, EUR, 'Pflichtfeld'), ('Wohnfläche', '{wfl}', '{wfl}>0', 1, NUM1, 'Pflichtfeld'), ('Bundesland gültig', '{land}', '{grest}>0', 1, GEN, 'Sonst keine Grunderwerbsteuer'), ('Baujahr', '{baujahr}', '{baujahr}>0', 1, YEAR, 'Leer: 2,0 % AfA'),
      ('Kaltmiete', '{miete}', '{miete}>0', 1, EUR, 'Pflichtfeld für Buy & Hold'), ('Anschaffungsdatum', '{kaufdatum}', '{kaufdatum}>0', 1, DAT, 'Für Fristen und Tilgungsplan'), ('Zinssatz', '{zins}', '{zins}>0', 1, PCT, 'Angebot der Bank'),
      ('Verkaufspreis Fix & Flip', '{f_vk}', '{f_vk}>0', 1, EUR, 'Eigene Eingabe oder MARKTANALYSE'), ('Marktpreis pro m²', '{m_ref}', '{m_ref}>0', 0, EQM, 'Ohne Marktdaten kein Marktvergleich'), ('Marktmiete', '{m_soll}', '{m_soll}>0', 0, EUR, 'Ohne Marktdaten kein Mietpotenzial')]
for i, (l, a, cnd, must, nf, h) in enumerate(CK):
    r = q + i; pr.write(r, 1, l, B.lab()); B.F(pr, r, 2, f'=IF({a}="","",{a})', B.out(nf, align='right')); pr.write_blank(r, 3, None, B.out()); pr.write_blank(r, 4, None, B.out())
    B.F(pr, r, 5, f'=IF({cnd},"OK","{"Fehlt" if must else "Empfohlen"}")', B.out(align='center')); pr.write(r, 6, h, B.hint(indent=1))
B.status(pr, q, 5, q + len(CK) - 1, 5, ['OK'], ['Fehlt'], ['Empfohlen'])

# ============================================================ ANLEITUNG
r = 4
def ablock(title, items):
    global r
    an.write(r, 1, title, B.sec()); an.write_blank(r, 2, None, B.sec()); an.set_row(r, 22); r += 1
    for a, b in items:
        an.write(r, 1, a, B.f(bold=True, text_wrap=True, valign='top', bottom=1, bottom_color=LINE)); an.write(r, 2, b, B.f(text_wrap=True, valign='top', bottom=1, bottom_color=LINE))
        an.set_row(r, max(1, math.ceil(len(b) / 118)) * 15 + 6); r += 1
    r += 1
ablock('1. Daten eingeben', [
    ('Farblogik', 'Nur blaue Schrift auf hellblauem Feld ausfüllen. Schwarze Werte rechnet das Tool, Grün ist positiv, Rot negativ, Grau sind Hinweise. „–“ steht für null oder nicht berechenbar.'),
    ('Beispieldaten ersetzen', 'Die Datei ist mit einem erfundenen Beispielobjekt gefüllt. Überschreiben Sie die blauen Felder in dieser Reihenfolge. Für jedes neue Objekt am besten eine Kopie der Datei speichern.'),
    ('Schritt 1', 'IMMOBILIENDATEN: Objekt, Kaufpreis, Miete, Bundesland, Termine. Unter „Kalkulieren mit“ festlegen, welcher Kaufpreis und welche Miete gelten.'),
    ('Schritt 2', 'KAUFNEBENKOSTEN: Makler-, Notar- und Grundbuchsätze prüfen. Die Grunderwerbsteuer kommt automatisch aus dem Bundesland.'),
    ('Schritt 3', 'RENOVIERUNG & SANIERUNG: Kosten je Gewerk brutto eintragen, Eigenleistung nur als Stunden. Risikozuschläge prüfen.'),
    ('Schritt 4', 'FINANZIERUNG: Finanzierungsart, Eigenkapital, Zins, Tilgung und Zinsbindung laut Bankangebot.'),
    ('Schritt 5', 'VERMIETUNG & CASHFLOW: laufende Kosten. MARKTANALYSE: Marktpreise, Mieten und Steigerungsraten mit Datum und Quelle.'),
    ('Schritt 6', 'STEUERN & AfA: Grenzsteuersatz, Gebäudeanteil und steuerliche Einordnung jedes Gewerks. FIX & FLIP: Verkaufspreis, Projektdauer und Projektfinanzierung.'),
    ('Schritt 7', 'BEWERTUNG: eigene Ziele und Schwellenwerte festlegen. Danach das DASHBOARD auswerten und in PRÜFUNG kontrollieren, ob alles auf OK steht.')])
ablock('2. Verbindungen zwischen den Blättern', [
    ('Eingabeblätter (blaue Reiter)', 'IMMOBILIENDATEN, KAUFNEBENKOSTEN und RENOVIERUNG speisen die Gesamtinvestition in FINANZIERUNG. Daraus entstehen Darlehen und Rate.'),
    ('Rechenblätter (grüne Reiter)', 'TILGUNGSPLAN liefert Zinsen und Tilgung. STEUERN & AfA nutzt Mieten, Zinsen und Gewerke. VERMÖGENSENTWICKLUNG führt alles über 30 Jahre zusammen.'),
    ('Auswertung', 'SZENARIOANALYSE, MAX. KAUFPREIS, EIGENKAPITALOPTIMIERUNG, OBJEKTVERGLEICH und STRATEGIEVERGLEICH greifen auf dieselben Eingaben zu. Das DASHBOARD zeigt nur an und enthält keine Eingaben.'),
    ('Übernahme mit Überschreiben', 'In FIX & FLIP stehen die Objektwerte grau. Ein Eintrag unter „Eigene Eingabe“ ersetzt sie nur für den Flip. Leeren des Felds stellt den Objektwert wieder her.')])
ablock('3. Wichtigste Ergebnisse', [
    ('Cashflow pro Monat', 'Was nach allen Kosten und der Kreditrate übrig bleibt. Negativ bedeutet: Sie zahlen monatlich zu.'),
    ('Nettomietrendite', 'Überschuss vor Finanzierung geteilt durch Gesamtinvestition. Liegt sie unter dem Sollzins, verschlechtert zusätzliches Fremdkapital die Rendite.'),
    ('Eigenkapitalrendite', 'Cashflow plus Tilgung im ersten Jahr geteilt durch Eigenkapital, ohne Wertsteigerung.'),
    ('Gesamtrendite (IRR)', 'Jährliche Rendite nach Steuern über die Haltedauer inklusive Verkauf. Hängt stark von der angenommenen Wertentwicklung ab.'),
    ('15-%-Prüfung', 'In STEUERN & AfA. Bei Überschreitung ist Renovierungsaufwand nur noch über die Gebäude-AfA absetzbar.'),
    ('Pessimistisches Szenario', 'Kaufen Sie möglichst nur, wenn Sie auch dieses Ergebnis tragen könnten.')])
ablock('4. Maximal sinnvollen Kaufpreis berechnen', [
    ('Buy & Hold', 'In BEWERTUNG Ziele eintragen und auf „Ja“ stellen. MAX. KAUFPREIS berechnet je Ziel den höchsten Preis; der niedrigste davon ist Ihre Obergrenze. Das begrenzende Ziel wird genannt.'),
    ('Fix & Flip', 'In FIX & FLIP unter „Kaufpreisrechner“ Verkaufspreis, Renovierungskosten und Wunschmarge eintragen. Die Tabelle darunter zeigt, wie stark der Höchstpreis bei Abweichungen schwankt.')])
ablock('5. Buy & Hold und Fix & Flip vergleichen', [
    ('Vorgehen', 'Beide Rechnungen für dasselbe Objekt ausfüllen und STRATEGIEVERGLEICH öffnen. Neben der Rendite p. a. immer absoluten Gewinn, Kapitalbindung und pessimistisches Szenario beachten.'),
    ('Mehrere Objekte', 'In OBJEKTVERGLEICH steht das aktuelle Objekt in Zeile 1. Tragen Sie bis zu neun weitere ein, um Renditen, Cashflow und Eigenkapitalbedarf nebeneinander zu sehen.')])
ablock('6. Grenzen des Modells', [
    ('Keine Beratung', 'Das Tool ersetzt keine Steuer-, Rechts- oder Finanzberatung und keine Objektprüfung (Teilungserklärung, Protokolle, Rücklagen, Bausubstanz).'),
    ('Vereinfachungen', 'Jahre laufen ab Anschaffung, nicht nach Kalenderjahr. Renovierungskosten gelten als im ersten Jahr bezahlt. Szenarien rechnen vor Steuern. Ein Exit im letzten Fristjahr unterstellt den Verkauf nach Fristablauf.'),
    ('Aktualität', 'Steuersätze und Fristen haben den Stand Dezember 2026 und stehen änderbar in EINSTELLUNGEN.'),
    ('Blattschutz', 'Ohne Passwort. Zum Anpassen von Formeln: Überprüfen > Blattschutz aufheben.')])

# ============================================================ DIAGRAMME
CH = {'font': {'name': FONT, 'size': 9, 'color': '#5A6470'}}
def chart(typ, title, sub=None, legend=True, nf='#,##0', **k):
    c = B.wb.add_chart({'type': typ, **({'subtype': sub} if sub else {})})
    c.set_title({'name': title, 'name_font': {'name': FONT, 'size': 12, 'bold': True, 'color': NAVY}, 'overlay': False, 'layout': {'x': .03, 'y': .03}})
    c.set_legend({'position': 'bottom', 'font': {'name': FONT, 'size': 9, 'color': '#5A6470'}} if legend else {'none': True})
    c.set_x_axis({'num_font': {'name': FONT, 'size': 9, 'color': '#5A6470'}, 'line': {'color': LINE}, 'label_position': 'low', 'major_tick_mark': 'none', **k.get('x', {})})
    c.set_y_axis({'num_font': {'name': FONT, 'size': 9, 'color': '#5A6470'}, 'num_format': nf, 'line': {'none': True}, 'major_gridlines': {'visible': True, 'line': {'color': '#E6EAF0', 'width': .75}}, 'major_tick_mark': 'none', **k.get('y', {})})
    c.set_chartarea({'border': {'color': LINE}, 'fill': {'color': '#FFFFFF'}}); c.set_plotarea({'fill': {'none': True}})
    c.show_blanks_as('gap')
    return c
VN = 'VERMÖGENSENTWICKLUNG'
def line(c, name, sh, col, color, r1=V0, r2=V0 + 30, cat=1, area=False, w=2.25, dash=None):
    d = {'name': name, 'categories': [sh, r1, cat, r2, cat], 'values': [sh, r1, col, r2, col]}
    d |= {'fill': {'color': color, 'transparency': 65}, 'line': {'color': color, 'width': 1.5}} if area else {'line': {'color': color, 'width': w, **({'dash_type': dash} if dash else {})}, 'smooth': False}
    c.add_series(d)
YX = {'x': {'interval_unit': 5, 'interval_tick': 5, 'num_font': {'name': FONT, 'size': 9, 'color': '#5A6470'}}}
# FINANZIERUNG
c = chart('line', 'Restschuld über 40 Jahre', legend=False, x={'interval_unit': 60, 'interval_tick': 60, 'name': 'Monat', 'name_font': {'size': 9, 'bold': False, 'color': '#5A6470', 'name': FONT}})
c.add_series({'name': 'Restschuld', 'categories': ['TILGUNGSPLAN', T0, 1, TN, 1], 'values': ['TILGUNGSPLAN', T0, 11, TN, 11], 'line': {'color': BLUE2, 'width': 2.25}}); c.set_size({'width': 760, 'height': 290}); fi.insert_chart(32, 1, c, {'x_offset': 2, 'y_offset': 4})
c = chart('column', 'Zinsen und Tilgung pro Jahr', 'stacked', gap=60, **YX)
for n, col, colr in (('Zinsen', 6, '#C0703B'), ('Tilgung', 7, GREEN)): c.add_series({'name': n, 'categories': [VN, V0 + 1, 1, V0 + 30, 1], 'values': [VN, V0 + 1, col, V0 + 30, col], 'fill': {'color': colr}, 'gap': 40})
c.set_size({'width': 760, 'height': 290}); fi.insert_chart(32, 5, c, {'x_offset': 2, 'y_offset': 4})
# RENOVIERUNG
c = chart('bar', 'Bezahlte Kosten und Eigenleistung je Gewerk', 'stacked', y={'major_gridlines': {'visible': False}, 'reverse': True, 'num_font': {'name': FONT, 'size': 9}}, x={'num_format': '#,##0', 'major_gridlines': {'visible': True, 'line': {'color': '#E6EAF0'}}})
for n, col, colr in (('Bezahlte Kosten', 8, BLUE2), ('Eigenleistung (kalkulatorisch)', 7, GREENL)): c.add_series({'name': n, 'categories': ['RENOVIERUNG & SANIERUNG', R0, 1, R0 + 13, 1], 'values': ['RENOVIERUNG & SANIERUNG', R0, col, R0 + 13, col], 'fill': {'color': colr}, 'gap': 40})
c.set_size({'width': 1180, 'height': 380}); re_.insert_chart(RN + 15, 1, c)
# VERMIETUNG
c = chart('column', 'Cashflow der ersten 24 Monate (€)', legend=False)
[c.add_series({'name': n, 'categories': ['VERMIETUNG & CASHFLOW', 32, 1, 55, 1], 'values': ['VERMIETUNG & CASHFLOW', 32, cc, 55, cc], 'fill': {'color': fc}, 'gap': 35, 'overlap': 100}) for n, cc, fc in (('Positiv', 8, GREEN), ('Negativ', 9, REDC))]; c.set_size({'width': 1100, 'height': 300}); ve.insert_chart(57, 1, c)
# VERMÖGEN
def ch_v(w, h):
    c = chart('line', 'Immobilienwert, Restschuld und Eigenkapital (€)', **YX); line(c, 'Immobilienwert', VN, 2, BLUE2); line(c, 'Restschuld', VN, 12, '#C0703B'); line(c, 'Eigenkapital in der Immobilie', VN, 13, GREEN); c.set_size({'width': w, 'height': h}); return c
vm.insert_chart(56, 1, ch_v(820, 330)); c = chart('column', 'Cashflow nach Steuern pro Jahr (€)', legend=False, **YX)
[c.add_series({'name': n, 'categories': [VN, V0 + 1, 1, V0 + 30, 1], 'values': [VN, V0 + 1, cc, V0 + 30, cc], 'fill': {'color': fc}, 'gap': 35, 'overlap': 100}) for n, cc, fc in (('Positiv', 16, GREEN), ('Negativ', 17, REDC))]; c.set_size({'width': 820, 'height': 330}); vm.insert_chart(56, 8, c, {'x_offset': 30})
# SZENARIO
def scol(title, key, nf='#,##0'):
    _, rr, _c = B.reg['s_' + key + '1']; c = chart('column', title, legend=False, nf=nf)
    c.add_series({'name': title, 'categories': [SZ, 16, 2, 16, 4], 'values': [SZ, rr, 2, rr, 4], 'points': [{'fill': {'color': x}} for x in SCOL], 'gap': 70, 'data_labels': {'value': True, 'num_format': nf, 'font': {'name': FONT, 'size': 10, 'bold': True}}})
    c.set_size({'width': 440, 'height': 270}); return c
sz.insert_chart(15, 5, scol('Monatlicher Cashflow (€)', 'cfm'), {'x_offset': 14}); sz.insert_chart(15, 9, scol('Gesamtrendite p. a. (IRR)', 'irr', '0.0%'), {'x_offset': -0})
sz.insert_chart(29, 5, scol('Flip: Nettogewinn vor Steuern (€)', 'fnet'), {'x_offset': 14, 'y_offset': 6}); sz.insert_chart(29, 9, scol('Flip: Rendite auf Eigenkapital', 'froi', '0.0%'), {'y_offset': 6})
c = chart('line', 'Gesamtvermögen je Szenario über 30 Jahre (€)', **YX)
for j in range(3): c.add_series({'name': SN3[j], 'categories': [SZ, SY[j] + 2, 1, SY[j] + 32, 1], 'values': [SZ, SY[j] + 2, 10, SY[j] + 32, 10], 'line': {'color': SCOL[j], 'width': 2.25}})
c.set_size({'width': 1260, 'height': 340}); sz.insert_chart(F0 + 12, 1, c, {'y_offset': 6})
# OBJEKTVERGLEICH
for col, t, cc, nf in ((12, 'Cashflow pro Monat (€)', 1, '#,##0'), (10, 'Nettomietrendite', 6, '0.0%'), (13, 'Eigenkapitalrendite', 11, '0.0%')):
    c = chart('column', t, legend=False, nf=nf); c.add_series({'name': t, 'categories': ['OBJEKTVERGLEICH', 20, 1, 29, 1], 'values': ['OBJEKTVERGLEICH', 20, col, 29, col], 'fill': {'color': BLUE2}, 'invert_if_negative': True, 'invert_if_negative_color': REDC, 'gap': 50}); c.set_size({'width': 540, 'height': 270}); ov.insert_chart(32, cc, c, {'x_offset': 6})
# EK-OPT
c = chart('column', 'Monatliche Rate und Cashflow (€)', x={'num_format': '0%'}); 
for n, rr, colr in (('Kreditrate', 11, BLUE2), ('Cashflow', 12, GREENL)): c.add_series({'name': n, 'categories': ['EIGENKAPITALOPTIMIERUNG', 5, 2, 5, 9], 'values': ['EIGENKAPITALOPTIMIERUNG', rr, 2, rr, 9], 'fill': {'color': colr}, 'gap': 60})
c.set_size({'width': 580, 'height': 300}); eo.insert_chart(27, 1, c)
c = chart('line', 'Eigenkapitalrendite und Cash-on-Cash-Return', nf='0.0%', x={'num_format': '0%'})
for n, rr, colr in (('Eigenkapitalrendite', 14, GREEN), ('Cash-on-Cash-Return', 13, BLUE2)): c.add_series({'name': n, 'categories': ['EIGENKAPITALOPTIMIERUNG', 5, 3, 5, 9], 'values': ['EIGENKAPITALOPTIMIERUNG', rr, 3, rr, 9], 'line': {'color': colr, 'width': 2.25}, 'marker': {'type': 'circle', 'size': 6, 'fill': {'color': colr}, 'border': {'color': '#FFFFFF'}}})
c.set_size({'width': 580, 'height': 300}); eo.insert_chart(27, 5, c, {'x_offset': 0})
def ch_cmp(w, h, k='v_gns', t='Buy & Hold und Fix & Flip: Gewinn nach Steuern (€)', nf='#,##0'):
    c = chart('column', t, legend=False, nf=nf); rr = B.reg[k + '0'][1]
    c.add_series({'name': t, 'categories': ['STRATEGIEVERGLEICH', 5, 2, 5, 3], 'values': ['STRATEGIEVERGLEICH', rr, 2, rr, 3], 'points': [{'fill': {'color': BLUE2}}, {'fill': {'color': GREEN}}], 'gap': 90, 'data_labels': {'value': True, 'num_format': nf, 'font': {'name': FONT, 'size': 10, 'bold': True}}}); c.set_size({'width': w, 'height': h}); return c
sv.insert_chart(23, 1, ch_cmp(560, 300)); sv.insert_chart(23, 3, ch_cmp(560, 300, 'v_ren', 'Rendite auf Eigenkapital p. a. nach Steuern', '0.0%'), {'x_offset': 90})

# ============================================================ DASHBOARD
def dband(r, t):
    for c in range(1, 18): dash.write_blank(r, c, None, B.sec())
    dash.write(r, 1, t, B.sec()); dash.set_row(r, 22)
B.F(dash, 1, 1, '={name}&IF({adresse}="",""," | "&{adresse})&IF({stadt}="",""," | "&{stadt})&IF({art}="",""," | "&{art})', B.f(font_size=11, font_color='#C9D6E8', bg_color=NAVY))
for i, (l, t) in enumerate([('Daten eingeben', 'IMMOBILIENDATEN'), ('Finanzierung', 'FINANZIERUNG'), ('Fix & Flip', 'FIX & FLIP'), ('Szenarien', 'SZENARIOANALYSE'), ('Max. Kaufpreis', 'MAX. KAUFPREIS'), ('Anleitung', 'ANLEITUNG')]):
    dash.write_url(2, 1 + 3 * i, f"internal:'{t}'!A1", B.f(font_size=10, bold=True, font_color=NAVY, bg_color=GREENXL, underline=1), l + ' ►')
dash.set_row(3, 8)
def panel(r, c1, c2, label, f, sub, subnf=GEN):
    dash.merge_range(r, c1, r, c2, label, B.f(font_size=10, font_color=GREY, bg_color=GREYL, align='center', top=5, top_color=NAVY))
    dash.merge_range(r + 1, c1, r + 1, c2, '', B.f(font_size=16, bold=True, align='center', bg_color=GREYL)); B.F(dash, r + 1, c1, f, B.f(font_size=16, bold=True, align='center', bg_color=GREYL))
    dash.merge_range(r + 2, c1, r + 2, c2, '', B.f(font_size=10, font_color='#4A5260', align='center', bg_color=GREYL)); B.F(dash, r + 2, c1, sub, B.f(font_size=10, font_color='#4A5260', align='center', bg_color=GREYL))
def panelcf(r, c1, c2):
    a = rc(r, c1, 1, 1)
    for words, bg, fg in ((GOOD, '#D8EFE3', '#1E7B4F'), (MID, '#FCF0D5', '#8A5A00'), (BAD, '#F9DEDB', '#A93226')):
        for w in words: dash.conditional_format(r, c1, r, c2, {'type': 'formula', 'criteria': f'=ISNUMBER(SEARCH("{w}",{a}))', 'format': B.wb.add_format({'bg_color': bg, 'font_color': fg}), 'stop_if_true': True})
panel(4, 1, 5, 'BEWERTUNG BUY & HOLD', '={b_kat}', '="Punktzahl "&{b_score}&" von 100"'); panel(4, 7, 11, 'BEWERTUNG FIX & FLIP', '={f_kat}', '="Punktzahl "&{f_score}&" von 100"')
for c1, l, k in ((13, 'AMPEL BUY & HOLD', 'amp_b'), (16, 'AMPEL FIX & FLIP', 'amp_f')): panel(4, c1, c1 + 1, l, '={' + k + '}', '={' + k + '_t}'); panelcf(5, c1, c1 + 1)
panelcf(5, 1, 5); panelcf(5, 7, 11)
dash.set_row(4, 20); dash.set_row(5, 32); dash.set_row(6, 20); dash.set_row(7, 8)
dband(8, 'Kennzahlen')
nd = lambda k: f'=IF({{ek}}<1,"n. def.",{{{k}}})'
CARDS = [('Kaufpreis', '={kp}', EUR, '=ROUND({kp_qm},0)&" € pro m²"', 0), ('Gesamte Investitionskosten', '={invest}', EUR, '="inkl. Nebenkosten und Renovierung"', 0), ('Kaufnebenkosten', '={nk}', EUR, '=ROUND({nk_q}*100,1)&" % des Kaufpreises"', 0), ('Renovierungskosten', '={reno}', EUR, '="Eigenleistung: "&ROUND({eigenl},0)&" € kalk."', 0), ('Benötigtes Eigenkapital', '={ek}', EUR, '=IF({invest}>0,ROUND({ek}/{invest}*100,0),0)&" % der Investition"', 0), ('Darlehenssumme', '={darl}', EUR, '=ROUND({ltv}*100,0)&" % des Kaufpreises"', 0),
         ('Monatliche Kreditrate', '={rate}', EUR, '="Restschuld Zinsbindung: "&ROUND({rest_zb},0)&" €"', 0), ('Monatliche Nettokaltmiete', '={miete}', EUR, '=ROUND({miete_qm},2)&" € pro m²"', 0), ('Monatlicher Cashflow', '={cf_m}', EUR, '="vor Steuern, voll vermietet"', 1), ('Jährlicher Cashflow', '={cf_j}', EUR, '="vor Steuern, voll vermietet"', 1), ('Break-even-Miete', '={be}', EUR, '="Nettokalt pro Monat"', 0), ('Kaufpreisfaktor', '={faktor}', FAC, '="Kaufpreis / Jahresmiete"', 0),
         ('Bruttomietrendite', '={bmr}', PCT, '="Miete / Kaufpreis"', 0), ('Nettomietrendite', '={nmr}', PCT, '="nach Kosten und Nebenkosten"', 1), ('Eigenkapitalrendite', nd('ekr'), PCT, '="1. Jahr, inkl. Tilgung"', 1), ('Cash-on-Cash-Return', nd('coc'), PCT, '="Cashflow / Eigenkapital"', 1), ('Gesamtrendite p. a. (IRR)', nd('irr'), PCT, '="nach Steuern, "&{halte}&" Jahre"', 1), ('Erwarteter Verkaufsgewinn', '={f_net}', EUR, '="Fix & Flip, vor Steuern"', 1),
         ('Max. Kaufpreis Buy & Hold', '={maxkp}', '[>=999999999]"keine Grenze";[>0]#,##0 "€";"–"', '="Grenze: "&{maxgr}', 0), ('Max. Kaufpreis Fix & Flip', '={f_max}', EUR, '="für "&ROUND({f_marge}*100,0)&" % Wunschmarge"', 0), ('Flip-Rendite auf Kapital', '={f_roi}', PCT, '={f_kb}&" Monate Kapitalbindung"', 1), ('Vermögen in 10 Jahren', '={ms4_10}', EUR, '="Wert – Schulden + Cashflow"', 1), ('Vermögen in 20 Jahren', '={ms4_20}', EUR, '="Wert – Schulden + Cashflow"', 1), ('Vermögen in 30 Jahren', '={ms4_30}', EUR, '="Wert – Schulden + Cashflow"', 1)]
for i, (l, f, nf, sb, sg) in enumerate(CARDS):
    r = 9 + (i // 6) * 4; c = 1 + (i % 6) * 3
    if i % 6 == 0:
        dash.set_row(r, 18); dash.set_row(r + 1, 28); dash.set_row(r + 2, 16); dash.set_row(r + 3, 7)
    k = dict(bg_color=GREYL); L_ = dict(left=5, left_color=GREEN if i >= 18 else BLUE2)
    dash.merge_range(r, c, r, c + 1, l, B.f(font_size=10, font_color='#4A5260', bold=True, indent=1, **k, **L_))
    big = B.f(font_size=18, bold=True, num_format=nf, align='left', indent=1, **k, **L_); dash.merge_range(r + 1, c, r + 1, c + 1, '', big); B.F(dash, r + 1, c, f, big)
    s_ = B.f(font_size=8.5, font_color=GREY, indent=1, shrink=True, **k, **L_); dash.merge_range(r + 2, c, r + 2, c + 1, '', s_); B.F(dash, r + 2, c, sb, s_)
    if sg:
        a = rc(r + 1, c, 1, 1)
        for o, fc in (('<', REDC), ('>', '#1E7B4F')): dash.conditional_format(r + 1, c, r + 1, c + 1, {'type': 'formula', 'criteria': f'=AND(ISNUMBER({a}),{a}{o}0)', 'format': B.wb.add_format({'font_color': fc})})
g = 25
dband(g, 'Diagramme')
# Hilfsdaten Einnahmen/Ausgaben (unter VERMIETUNG)
VB = 'VERMIETUNG & CASHFLOW'; h0 = 74
B.section(ve, h0, 1, 'Diagrammdaten: Einnahmen und Ausgaben pro Jahr', 2)
for i, (l, f) in enumerate([('Miete effektiv', '={eff_j}'), ('Laufende Kosten', '=-{kost}'), ('Zinsen', '=-({kd}-{tilg_1})'), ('Tilgung', '=-{tilg_1}'), ('Cashflow', '={cf_j}')]):
    ve.write(h0 + 1 + i, 1, l, B.lab()); B.F(ve, h0 + 1 + i, 2, f, B.out(EUR))
W, H = 412, 262
c1 = chart('column', 'Einnahmen und Ausgaben pro Jahr (€)', legend=False)
c1.add_series({'name': 'Betrag', 'categories': [VB, h0 + 1, 1, h0 + 5, 1], 'values': [VB, h0 + 1, 2, h0 + 5, 2], 'points': [{'fill': {'color': x}} for x in (GREEN, '#8C97A5', '#C0703B', BLUE2, NAVY)], 'gap': 50, 'data_labels': {'value': True, 'num_format': '#,##0', 'font': {'name': FONT, 'size': 9}}})
c2 = chart('column', 'Monatlicher Cashflow, erste 24 Monate (€)', legend=False, x={'interval_unit': 3})
[c2.add_series({'name': n, 'categories': [VB, 32, 1, 55, 1], 'values': [VB, 32, cc, 55, cc], 'fill': {'color': fc}, 'gap': 35, 'overlap': 100}) for n, cc, fc in (('Positiv', 8, GREEN), ('Negativ', 9, REDC))]
def one(t, col, color):
    c = chart('area', t, legend=False, **YX); line(c, t, VN, col, color, area=True); return c
c6 = ch_cmp(W, H, t='Buy & Hold / Fix & Flip: Gewinn n. St. (€)')
for i, c in enumerate([c1, c2, one('Entwicklung des Immobilienwerts (€)', 2, BLUE2), one('Restschuldentwicklung (€)', 12, '#C0703B'), one('Eigenkapitalentwicklung (€)', 13, GREEN), c6]):
    c.set_size({'width': W, 'height': H}); dash.insert_chart(g + 1 + (i // 3) * 14, 1 + (i % 3) * 6, c, {'x_offset': 0, 'y_offset': 6, 'object_position': 2})
v = g + 30
dband(v, 'Strategievergleich und Hinweise')
def cell(r, c1, c2, f, fm, txt=False):
    dash.merge_range(r, c1, r, c2, '', fm); (dash.write(r, c1, f, fm) if txt else B.F(dash, r, c1, f, fm))
for (a, b), t in zip(((1, 4), (5, 7), (8, 10)), ('Kennzahl', 'Buy & Hold', 'Fix & Flip')): cell(v + 1, a, b, t, B.head(), True)
for i, (l, k, nf) in enumerate([('Eigenkapital', 'v_ek', EUR), ('Kapitalbindung (Jahre)', 'v_dau', NUM1), ('Gewinn vor Steuern', 'v_gvs', EUR), ('Gewinn nach Steuern', 'v_gns', EUR), ('Rendite p. a. nach Steuern', 'v_ren', PCT1), ('Pessimistisches Szenario', 'v_pes', EUR)]):
    r = v + 2 + i; cell(r, 1, 4, l, B.lab(), True); cell(r, 5, 7, '={' + k + '0}', B.out(nf, align='center')); cell(r, 8, 10, '={' + k + '1}', B.out(nf, align='center')); dash.set_row(r, 20)
    if i > 1:
        B.sign(dash, r, 5, r, 5); B.sign(dash, r, 8, r, 8)
cell(v + 8, 1, 4, 'Rechnerisch stärker', B.tot(), True); cell(v + 8, 5, 10, '={empf}', B.tot(align='center')); dash.set_row(v + 8, 22)
cell(v + 1, 12, 17, 'Hinweise zu diesem Objekt', B.head(), True)
HIN = ['=IF({pr_ok}="OK","✓ Alle Kontrollrechnungen in Ordnung","⚠ Kontrollrechnung fehlerhaft – siehe PRÜFUNG")',
       '=IF({kp}<=0,"⚠ Kaufpreis fehlt",IF({maxkp}<=0,"⚠ Renditeziele zu keinem Kaufpreis erreichbar",IF({maxsp}<0,"⚠ Kaufpreis "&ROUND(-{maxsp},0)&" € über Ihrem Maximalpreis","✓ Kaufpreis innerhalb Ihrer Zielvorgaben")))',
       '=IF({cf_m}<0,"⚠ Zuschuss von "&ROUND(-{cf_m},0)&" € pro Monat nötig","✓ Miete deckt Kosten und Kreditrate")',
       '=IF({ueber}="ÜBERSCHRITTEN","⚠ 15-%-Grenze überschritten – Kosten nur über AfA","✓ 15-%-Grenze eingehalten (Spielraum "&ROUND({ak_luft},0)&" € netto)")',
       '=IF({ltv}>=1,"⚠ Vollfinanzierung – nur bei guter Bonität möglich",IF({darl}<=0,"✓ Kein Darlehen nötig",IF({bel}>0.9,"⚠ Hoher Beleihungsauslauf: ","✓ Beleihungsauslauf ")&ROUND({bel}*100,0)&" %"))',
       '=IF({m_ref}<=0,"⚠ Marktdaten fehlen – siehe MARKTANALYSE","✓ Marktvergleich: "&{m_urt})',
       '=IF({s_cfm2}<0,"⚠ Pessimistisch: "&ROUND({s_cfm2},0)&" € Cashflow pro Monat","✓ Cashflow auch pessimistisch nicht negativ")']
for i, f in enumerate(HIN):
    r = v + 2 + i; cell(r, 12, 17, f, B.f(font_size=10.5, bottom=1, bottom_color=LINE, indent=1))
    a = rc(r, 12, 1, 1); dash.conditional_format(r, 12, r, 17, {'type': 'formula', 'criteria': f'=LEFT({a},1)="⚠"', 'format': B.wb.add_format({'font_color': '#A93226'})}); dash.conditional_format(r, 12, r, 17, {'type': 'formula', 'criteria': f'=LEFT({a},1)="✓"', 'format': B.wb.add_format({'font_color': '#1E7B4F'})})
B.note(dash, v + 10, 1, 17, 'Modellrechnung auf Basis Ihrer Eingaben und Annahmen. Keine Anlage-, Steuer- oder Rechtsberatung. Die Schwellenwerte ändern Sie in BEWERTUNG.', 160)
dash.set_first_sheet(); dash.activate(); dash.print_area(0, 0, v + 10, 17); dash.fit_to_pages(1, 1); dash.set_portrait()
B.wb.set_properties({'title': 'Immobilien-Investment-Profi', 'subject': 'Immobilienkalkulation Buy & Hold und Fix & Flip', 'comments': 'Beispieldaten enthalten'})
for w in (im, kn, fi, re_, ve, fl, ma, mk, ov, eo, sv, bw, es, pr): w.fit_to_pages(1, 1)
B.flush(); assert max(len(B.resolve(f, w.nm)) for w, _, _, f, _ in B.q) < 8000
B.wb.close()
json.dump({'reg': {k: [s, rc(r, c)] for k, (s, r, c) in B.reg.items()}, 'inputs': list(B.inputs)}, open(__file__.replace('build.py', 'keys.json') if len(sys.argv) < 3 else sys.argv[2], 'w'), ensure_ascii=False)

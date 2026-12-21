"""Prüft die Arbeitsmappe: setzt Eingaben, lässt LibreOffice neu rechnen und vergleicht
mit einem unabhängig geschriebenen Referenzmodell (Schleifen statt Excel-Formeln)."""
import sys, json, subprocess, os, datetime as dt, openpyxl
X, KEYS, TMP = sys.argv[1:4]
J = json.load(open(KEYS)); REG = J['reg']; D = dt.datetime
ERR = ('#DIV/0!', '#VALUE!', '#REF!', '#NAME?', '#NUM!', '#N/A', 'Err:')

def run(name, ch, blank=False):
    wb = openpyxl.load_workbook(X)
    if blank:
        for k in J['inputs']:
            s, a = REG[k]; wb[s][a].value = None
    for k, v in ch.items():
        s, a = REG[k]; wb[s][a].value = v
    p = f'{TMP}/{name}.xlsx'; wb.save(p); os.makedirs(f'{TMP}/o', exist_ok=True)
    subprocess.run(['soffice', f'-env:UserInstallation=file://{TMP}/lo_{os.getpid()}', '--headless', '--convert-to', 'xlsx:Calc MS Excel 2007 XML', '--outdir', f'{TMP}/o', p], capture_output=True, check=True)
    w = openpyxl.load_workbook(f'{TMP}/o/{name}.xlsx', data_only=True)
    errs = [(s.title, c.coordinate, c.value) for s in w for row in s.iter_rows() for c in row if isinstance(c.value, str) and c.value.startswith(ERR)]
    v = {k: w[s][a].value for k, (s, a) in REG.items()}
    return v, errs, w

def irr(fl):
    lo, hi = -.99, 5
    f = lambda r: sum(c / (1 + r) ** i for i, c in enumerate(fl))
    if f(lo) * f(hi) > 0: return None
    for _ in range(200):
        m = (lo + hi) / 2
        if f(lo) * f(m) <= 0: hi = m
        else: lo = m
    return m

def modell(v, w):
    """Referenzrechnung nur aus Eingabewerten."""
    g = lambda k: v[k] or 0
    m = {}
    kp = (g('kp_plan') or g('kp_akt')) if v['kp_wahl'] != 'Aktueller Kaufpreis' else (g('kp_akt') or g('kp_plan'))
    miete = (g('miete_real') or g('miete_akt')) if v['miete_wahl'] != 'Aktuelle Miete' else g('miete_akt')
    gr = {'Sachsen': .055, 'Berlin': .06, 'Bayern': .035, 'Thüringen': .05}[v['land']] if v['grest_man'] is None else v['grest_man']
    nk = max(0, kp - g('inventar')) * gr + kp * (g('notar_p') + g('gb_p') + g('makler_p')) + g('sonst_nk') + g('grundsch')
    mat = sum(g(f'mat{i}') for i in range(18)); hw = sum(g(f'hw{i}') for i in range(18))
    basis = mat * (1 + g('preisst')) + hw; reno = basis * (1 + g('unvorh') + g('reserve'))
    bz = g('bz_betrag') * g('bz_satz') * max(0, g('bz_mon') - g('bz_frei'))
    inv = kp + nk + reno + bz
    darl = {'Eigenkapital vorgeben': max(0, inv - g('ek_in')), 'Darlehensbetrag vorgeben': min(g('dar_in'), inv), '100-%-Finanzierung': min(kp, inv), '110-%-Finanzierung': min(kp * g('q110'), inv)}[v['finart']]
    ek = inv - darl; rate = darl * (g('zins') + g('tilg')) / 12
    # Monatsschleife
    b, r = darl, rate; zi, ti, so, rest = [0] * 40, [0] * 40, [0] * 40, []
    for mo in range(480):
        y = mo // 12; i = g('zins') if y < g('zb') else g('zins2')
        if mo == g('zb') * 12 and b > .005:
            if v['anschl'] == 'Volltilgung bis Laufzeitende':
                n = max(1, (g('dauer') - g('zb')) * 12); r = b * (i / 12) / (1 - (1 + i / 12) ** -n)
            else: r = max(r, b * i / 12)
        z = b * i / 12; t = min(r, b + z) - z; b -= t; zi[y] += z; ti[y] += t
        if mo % 12 == 11: s = min(g('st_j'), b); b -= s; so[y] += s
        if b < .005: b = 0
        rest.append(b)
    eff = 12 * (miete + g('sonstmiete')) * (1 - g('leer')) * (1 - g('ausfall'))
    k0 = 12 * g('hausgeld') + g('inst_qm') * g('wfl') + 12 * g('verw_we') * g('we') + g('vers') + 12 * g('sonstk')
    kost = k0 + 12 * g('umlagen') * g('leer'); noi = eff - kost; cf = noi - 12 * rate
    lm = max(0, round((v['vermbeg'] - v['kaufdatum']).days / 30.4375)) if v['vermbeg'] and v['kaufdatum'] else 0
    # Steuer
    akg = max(0, kp - g('inventar')) + nk - g('grundsch'); geb = akg * g('geb_p')
    rel = erh = ahk = hk = ku = na = 0; erh_in = 0
    for i in range(18):
        br = (g(f'mat{i}') * (1 + g('preisst')) + g(f'hw{i}')) * (1 + g('unvorh')); e = v[f'ein{i}']
        in3 = not (v['kaufdatum'] and v[f'beg{i}']) or v[f'beg{i}'] <= v['kaufdatum'].replace(year=v['kaufdatum'].year + 3)
        if e == 'Erhaltungsaufwand':
            if in3: rel += br / (1 + g('ust')); erh_in += br
            else: erh += br
        elif e.startswith('Wesentliche'): hk += br; rel += br / (1 + g('ust')) if in3 else 0
        elif e.startswith('Erweiterung'): hk += br
        elif e.startswith('Jährlich'): erh += br
        elif e.startswith('Einbau'): ku += br
    if rel > .15 * geb: ahk = erh_in
    else: erh += erh_in
    bj = g('baujahr'); satz = .03 if bj >= 2023 else .02 if bj >= 1925 else .025
    if v['afaart'].startswith('Degressiv'): satz = .05
    bas = geb + ahk + hk; cum = 0; kum = 0; val = g('startw_in') or kp; fl = [-ek]; N = g('halte'); ges = []
    ergs = []
    for t in range(1, 31):
        mon = max(0, min(12, 12 * t - lm)); val *= 1 + g('wertst')
        e_ = eff * (1 + g('mietst')) ** (t - 1) * mon / 12
        c_ = (k0 + g('umlagen') * (12 - mon * (1 - g('leer')))) * (1 + g('kostst')) ** (t - 1)
        afa = satz * (bas - cum) if satz == .05 else min(bas * satz, bas - cum)
        cum += afa; aku = (ku + min(g('inventar'), kp)) / 10 if t <= 10 else 0; kum += aku
        nichtabz = (12 * g('hg_rl') + g('inst_qm') * g('wfl') * (1 - g('inst_abz'))) * (1 + g('kostst')) ** (t - 1)
        vt = max(1, g('vert'))
        erg = e_ - zi[t-1] - (c_ - nichtabz) - afa - aku - (erh / vt if t <= vt else 0) - (g('grundsch') + bz if t == 1 else 0); ergs.append(erg)
        cfn = e_ - c_ - zi[t-1] - ti[t-1] - so[t-1] - erg * g('satz')
        re = rest[12 * t - 1]
        if t <= N:
            x = cfn
            if t == N:
                gw = val * (1 - g('vk_p')) - (kp + nk - g('grundsch') + ahk + hk + ku - cum - kum)
                x += val * (1 - g('vk_p')) - re - (gw * g('satz') if N < 10 and gw >= 1000 else 0)
            fl.append(x)
        ges.append(cfn)
        if t in (10, 20, 30): m[f'ms4_{t}'] = val - re + sum(ges)
    # Flip
    fkp = v['f_kp_in'] if v['f_kp_in'] is not None else kp
    nkv = gr + g('notar_p') + g('gb_p') + g('makler_p')
    fnk = v['f_nk_in'] if v['f_nk_in'] is not None else fkp * nkv + g('sonst_nk') + g('grundsch') - gr * min(g('inventar'), kp)
    fvk = v['f_vk_in'] if v['f_vk_in'] is not None else (g('m_kp_ren') or g('m_kp')) * g('wfl')
    mo = g('f_dau') + g('f_verm'); fk = (fkp + fnk + reno) * g('f_fkq'); fin = fk * (g('f_zins') * mo / 12 + g('f_geb'))
    ge = fkp + fnk + reno + fin + g('f_lauf') * mo + g('f_vkk') + fvk * g('f_mak'); net = fvk - ge if fvk else 0
    fek = fkp + fnk + reno - fk + fin + g('f_lauf') * mo
    mb = max(0, max(0, net) - 24500) * .035; gs = mb * g('f_heb'); est = max(0, net) * g('satz'); st = gs + est - min(gs, 4 * mb, est)
    I_ = irr(fl); m |= dict(kp=kp, nk=nk, reno=reno, invest=inv, darl=darl, ek=ek, rate=rate, rest10=rest[119], rest20=rest[239], zinsges=sum(zi[:g('dauer')]), noi=noi, cf_m=cf / 12, cf_j=cf,
              nmr=noi / inv, bmr=12 * (miete + g('sonstmiete')) / kp, ekr=(cf + ti[0]) / ek if ek >= 1 else 0, coc=cf / ek if ek >= 1 else 0, ak_geb=geb, ak_rel=rel, afa_geb=satz * bas, st_erg1=ergs[0], st_erg2=ergs[1], st_erg10=ergs[9],
              irr=(I_ if I_ is not None else -1) if ek >= 1 else 0, f_net=net, f_roi=net / fek, f_nst=net - st, f_ges=ge)
    return m

PLAIN = {f'{k}{i}': None for k in ('mat', 'hw', 'std') for i in range(18)}
F = {
 '1_vermietete_ETW': dict(PLAIN, kp_plan=120000, kp_akt=120000, miete_akt=560, miete_wahl='Aktuelle Miete', wfl=62, vermbeg=D(2027, 3, 1), ek_in=35000, baujahr=1972, m_kp=2100, m_kp_ren=2500, m_vmiete=9.4, f_vk_in=None),
 '2_Renovierung_dann_Vermietung': dict(kp_plan=78000, wfl=68, land='Thüringen', baujahr=1910, mat0=9000, hw0=9000, hw4=8000, ein4='Wesentliche Verbesserung (HK)', miete_real=545, ek_in=30000, vermbeg=D(2027, 9, 1), inventar=2000, st_j=1000, vert=1, halte_in=7, wertst=.03),
 '3_Fix_und_Flip': dict(kp_plan=145000, wfl=80, land='Bayern', mat2=14000, hw0=16000, hw4=9000, f_vk_in=290000, f_dau=6, f_verm=4, f_heb=4.9, ek_in=85000),
 '4_negativer_Cashflow': dict(PLAIN, kp_plan=320000, land='Berlin', wfl=71, miete_real=900, ek_in=70000, zins=.04, tilg=.015, zb_in=15, anschl='Volltilgung bis Laufzeitende', dauer_in=35, baujahr=2024, startw_in=None, m_kp_ren=5000, f_vk_in=None),
 '5_100_Prozent_Finanzierung': dict(PLAIN, kp_plan=95000, wfl=75, miete_real=590, finart='100-%-Finanzierung', zins=.043, tilg=.015, zins2=.05, bz_betrag=50000, bz_mon=8, st_j=500),
 '6_110_Prozent_Finanzierung': dict(PLAIN, kp_plan=100000, miete_real=800, finart='110-%-Finanzierung', afaart='Degressiv 5 % (§ 7 Abs. 5a)', baujahr=2025),
  '8_Totalverlust': dict(PLAIN, kp_plan=320000, land='Berlin', miete_real=700, ek_in=70000, zins=.05, startw_in=150000),
 '7_hohe_Tilgung_Darlehen': dict(finart='Darlehensbetrag vorgeben', dar_in=60000, tilg=.09, st_j=2500, zb_in=5)}
def fall(a):
    n, ch, blank = a; bad = 0; out = []; print = lambda *x: out.append(' '.join(map(str, x)))
    if not blank:
        v, errs, w = run(n, ch); m = modell(v, w); dif = []
        for k, a in m.items():
            b = v[k]
            if a is None or b is None or abs(a - b) > max(.02, abs(a) * 1e-6) * (1 if abs(a) > 5 else .0005): dif.append((k, a, b))
        P = [w['PRÜFUNG'].cell(r, 6).value for r in range(6, 19)]
        print(f"\n{n}: {len(m)} Kennzahlen, Abweichungen: {dif or 'keine'}; Fehlerzellen: {errs[:5] or 'keine'}; PRÜFUNG: {v['pr_ok']} {set(P)}")
        print('   ', {k: round(v[k], 4) if isinstance(v[k], float) else v[k] for k in ('kp', 'invest', 'ek', 'darl', 'rate', 'cf_m', 'nmr', 'ekr', 'irr', 'ueber', 'f_net', 'b_kat', 'f_kat', 'amp_b', 'amp_f', 'maxkp', 'maxgr', 'f_max')})
        bad += bool(dif) + bool(errs) + (v['pr_ok'] != 'OK')
        # Maximalpreise zurückrechnen: beim Höchstpreis muss das Ziel genau erreicht sein
        for z, ist in (('z_cf', 'cf_m'), ('z_nmr', 'nmr'), ('z_ekr', 'ekr'), ('z_coc', 'coc')):
            mx = v['mx_' + z]
            if 0 < mx < 9e8:
                q, e2, _ = run(n + '_probe', dict(ch, kp_plan=mx, kp_wahl='Geplanter Kaufpreis')); ok = abs(q[ist] - q[z]) < 1e-4 * (100 if z == 'z_cf' else 1) or (q['ek'] < 1)
                print(f"    Maximalpreis {z}: {mx:,.0f} € -> {ist}={q[ist]:.5f} Ziel {q[z]} {'OK' if ok else 'ABWEICHUNG'}"); bad += not ok
        q, _, _ = run(n + '_probe', dict(ch, f_kp_in=v['f_max'])); 
        if v['f_max'] > 0:
            z = max(q['f_vk'] * q['f_marge'], q['f_mingew']); ok = abs(q['f_net'] - z) < .05; print(f"    Flip-Maximalpreis {v['f_max']:,.0f} € -> Gewinn {q['f_net']:.2f} Ziel {z:.2f} {'OK' if ok else 'ABWEICHUNG'}"); bad += not ok
    else:
        v, errs, w = run(n, ch, True); print(f"\nLeertest {n}: Fehlerzellen {errs[:8] or 'keine'}; PRÜFUNG {v['pr_ok']}; {v['b_kat']} / {v['f_kat']} / {v['amp_b']}"); bad += bool(errs) + (v['pr_ok'] != 'OK')
        print('   ', [(c[1].value, c[2].value, c[3].value) for c in w['PRÜFUNG'].iter_rows(min_row=6, max_row=18) if c[5].value == 'FEHLER'])
    return bad, '\n'.join(out)

LEER = (('leer', {}), ('nur_Kaufpreis', {'kp_plan': 100000}), ('kein_Kaufpreis', {'miete_real': 500, 'wfl': 50, 'ek_in': 1000}), ('nullzins', {'kp_plan': 100000, 'miete_real': 500, 'tilg': .03, 'land': 'Sachsen', 'zb_in': 10, 'dauer_in': 30}))
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    jobs = [(n, c, False) for n, c in F.items()] + [(n, c, True) for n, c in LEER]
    with ProcessPoolExecutor(min(4, os.cpu_count() or 1)) as ex: res = list(ex.map(fall, jobs))
    for _, o in res: print(o)
    bad = sum(b for b, _ in res)
    print('\nGESAMT:', 'ALLE TESTS BESTANDEN' if not bad else f'{bad} PROBLEME'); sys.exit(bool(bad))

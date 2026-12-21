"""Kleine Hilfsschicht über xlsxwriter: Schlüssel-Registry, Formate, Formular-Layouts."""
import re, math, xlsxwriter
from xlsxwriter.utility import xl_rowcol_to_cell as rc, xl_col_to_name as cn

NAVY, BLUE2, GREEN, GREENL, GREENXL = '#12284B', '#2F5D8C', '#2E7D5B', '#A9CDBB', '#E6F2EC'
REDC, GREY, GREYL, INFILL, LINE = '#C0392B', '#7A828C', '#F4F6F9', '#E8F1FC', '#D5DBE3'
AMBER = '#E0A030'
FONT = 'Calibri'
EUR = '#,##0 "€";-#,##0 "€";"–"'
EUR2 = '#,##0.00 "€";-#,##0.00 "€";"–"'
PCT = '0.00%;-0.00%;"–"'
PCT1 = '0.0%;-0.0%;"–"'
PCTIN = '0.00%'
NUM = '#,##0;-#,##0;"–"'
NUM1 = '#,##0.0;-#,##0.0;"–"'
FAC = '0.0"x";-0.0"x";"–"'
DSC = '0.00;-0.00;"–"'
DAT = 'dd.mm.yyyy'
YEAR = '0'
QM = '#,##0.00 "m²"'
EQM = '#,##0.00 "€/m²";-#,##0.00 "€/m²";"–"'
MON = '0 "Monate"'
JAHRE = '0 "Jahre"'
TXT = '@'
GEN = 'General'

class Book:
    def __init__(s, path):
        s.wb = xlsxwriter.Workbook(path)
        s.wb.set_calc_mode('auto')
        s.reg, s.q, s.fc, s.sheets, s.inputs = {}, [], {}, {}, {}
        s.rowh = {}
    def f(s, **k):
        k.setdefault('font_name', FONT); k.setdefault('font_size', 11); k.setdefault('valign', 'vcenter')
        key = tuple(sorted(k.items()))
        if key not in s.fc: s.fc[key] = s.wb.add_format(k)
        return s.fc[key]
    # --- Formatvorlagen
    def inp(s, nf=GEN, **k):
        return s.f(num_format=nf, font_color='#0000FF', bg_color=INFILL, border=1, border_color='#9DB9DA', locked=False, **k)
    def out(s, nf=GEN, **k):
        k.setdefault('font_color', '#000000')
        return s.f(num_format=nf, bottom=1, bottom_color=LINE, **k)
    def tot(s, nf=GEN, **k):
        return s.f(num_format=nf, bold=True, bg_color=GREENXL, top=1, top_color=GREEN, bottom=1, bottom_color=GREEN, **k)
    def lab(s, **k): return s.f(bottom=1, bottom_color=LINE, text_wrap=True, **k)
    def hint(s, **k): return s.f(font_size=9, font_color=GREY, italic=True, text_wrap=True, **k)
    def sec(s): return s.f(bold=True, font_color='#FFFFFF', bg_color=BLUE2, font_size=12, indent=1)
    def head(s, **k):
        return s.f(bold=True, font_color='#FFFFFF', bg_color=NAVY, text_wrap=True, align='center', border=1, border_color='#FFFFFF', font_size=10, **k)
    # --- Blatt
    def sheet(s, name, title, sub, widths, tab=NAVY, lastcol=None, freeze=3, freezecol=0, land=True):
        ws = s.wb.add_worksheet(name); s.sheets[name] = ws
        ws.hide_gridlines(2); ws.set_tab_color(tab)
        for i, w in enumerate(widths): ws.set_column(i, i, w)
        last = lastcol if lastcol is not None else len(widths) - 1
        for c in range(last + 1):
            ws.write_blank(0, c, None, s.f(bg_color=NAVY)); ws.write_blank(1, c, None, s.f(bg_color=NAVY))
            ws.write_blank(2, c, None, s.f(bg_color=GREENXL))
        ws.set_row(0, 30); ws.set_row(1, 18); ws.set_row(2, 20)
        ws.write_string(0, 1, title, s.f(bold=True, font_size=20, font_color='#FFFFFF', bg_color=NAVY))
        ws.write_string(1, 1, sub, s.f(font_size=10, font_color='#C9D6E8', bg_color=NAVY))
        if freeze: ws.freeze_panes(freeze, freezecol)
        ws.set_landscape(); ws.set_paper(9); ws.fit_to_pages(1, 0); ws.set_margins(.4, .4, .5, .5)
        ws.set_footer('&L&8Immobilien-Investment-Profi&C&8&A&R&8Seite &P / &N')
        ws.protect('', {'format_cells': True, 'format_columns': True, 'format_rows': True, 'autofilter': True,
                        'sort': True, 'objects': False, 'scenarios': False, 'select_locked_cells': True,
                        'select_unlocked_cells': True})
        ws.nm = name
        return ws
    def nav(s, ws, links):
        for c, (label, target) in links.items():
            ws.write_url(2, c, f"internal:'{target}'!A1", s.f(font_size=10, bold=True, font_color=NAVY, bg_color=GREENXL, underline=1), label)
    def key(s, k, ws, r, c):
        assert k not in s.reg, k
        s.reg[k] = (ws.nm, r, c)
    def height(s, ws, r, text, width, base=19):
        lines = max(1, sum(math.ceil(len(p) / max(1, width * 1.18)) for p in str(text).split('\n')))
        h = max(base, lines * 12.5 + 4)
        d = s.rowh.setdefault(ws.nm, {})
        if h > d.get(r, 0): d[r] = h; ws.set_row(r, h)
    def F(s, ws, r, c, formula, fmt):
        s.q.append((ws, r, c, formula, fmt))
    def I(s, ws, r, c, val, fmt, k=None, dv=None):
        if val is None or val == '': ws.write_blank(r, c, None, fmt)
        elif hasattr(val, 'year'): ws.write_datetime(r, c, val, fmt)
        else: ws.write(r, c, val, fmt)
        if k: s.key(k, ws, r, c); s.inputs[k] = val
        if dv: ws.data_validation(r, c, r, c, dv)
    def ref(s, k, cur):
        sh, r, c = s.reg[k]
        a = rc(r, c, True, True)
        return a if sh == cur else f"'{sh}'!{a}"
    def rng(s, sh, r1, c1, r2, c2, cur):
        a = rc(r1, c1, True, True) + ':' + rc(r2, c2, True, True)
        return a if sh == cur else f"'{sh}'!{a}"
    def resolve(s, formula, cur):
        def rep(m):
            k = m.group(1)
            if k in s.ranges:
                return s.rng(*s.ranges[k], cur)
            return s.ref(k, cur)
        return re.sub(r'\{([^{}]+)\}', rep, formula)
    ranges = {}
    def flush(s):
        for ws, r, c, fo, fmt in s.q:
            ws.write_formula(r, c, s.resolve(fo, ws.nm), fmt)
    # --- Formularbausteine (Spalte c0 = Label, c0+1 = Wert, c0+2 = Hinweis)
    def section(s, ws, r, c0, title, span=3):
        for c in range(c0, c0 + span): ws.write_blank(r, c, None, s.sec())
        ws.write_string(r, c0, title, s.sec()); s.height(ws, r, '', 10, 22)
    def rin(s, ws, r, c0, k, label, val, nf, hint='', dv=None, hw=44):
        ws.write_string(r, c0, label, s.lab()); s.I(ws, r, c0 + 1, val, s.inp(nf, align='right' if nf != TXT else 'left'), k, dv)
        if hint: ws.write_string(r, c0 + 2, hint, s.hint(indent=1))
        s.height(ws, r, hint, hw); s.height(ws, r, label, 40)
    def rout(s, ws, r, c0, k, label, fo, nf, hint='', total=False, sign=False, hw=44, align='right'):
        lf = s.tot() if total else s.lab()
        ws.write_string(r, c0, label, lf)
        s.F(ws, r, c0 + 1, fo, s.tot(nf, align=align) if total else s.out(nf, align=align))
        if k: s.key(k, ws, r, c0 + 1)
        if sign: s.sign(ws, r, c0 + 1, r, c0 + 1)
        if hint: ws.write_string(r, c0 + 2, hint, s.hint(indent=1))
        s.height(ws, r, hint, hw); s.height(ws, r, label, 40)
    def sign(s, ws, r1, c1, r2, c2):
        a = rc(r1, c1)
        ws.conditional_format(r1, c1, r2, c2, {'type': 'formula', 'criteria': f'=AND(ISNUMBER({a}),{a}<0)', 'format': s.wb.add_format({'font_color': REDC})})
        ws.conditional_format(r1, c1, r2, c2, {'type': 'formula', 'criteria': f'=AND(ISNUMBER({a}),{a}>0)', 'format': s.wb.add_format({'font_color': '#1E7B4F'})})
    def status(s, ws, r1, c1, r2, c2, good, bad, mid=()):
        a = rc(r1, c1)
        for words, bg, fg in ((good, '#D8EFE3', '#1E7B4F'), (mid, '#FCF0D5', '#8A5A00'), (bad, '#F9DEDB', '#A93226')):
            for w in words:
                ws.conditional_format(r1, c1, r2, c2, {'type': 'formula', 'criteria': f'=ISNUMBER(SEARCH("{w}",{a}))',
                                      'format': s.wb.add_format({'bg_color': bg, 'font_color': fg, 'bold': True}), 'stop_if_true': True})
    def note(s, ws, r, c1, c2, text, width, kind='info'):
        bg, bar = ('#F4F6F9', GREY) if kind == 'info' else ('#FCF3E0', AMBER)
        ws.merge_range(r, c1, r, c2, text, s.f(font_size=9.5, font_color='#4A5260', bg_color=bg, left=5, left_color=bar, text_wrap=True, indent=1))
        lines = sum(math.ceil(len(p) / (width * 1.1)) for p in text.split('\n'))
        ws.set_row(r, lines * 13.5 + 8)

def lst(src, msg=None): 
    return {'validate': 'list', 'source': src, 'error_title': 'Ungültige Auswahl', 'error_message': msg or 'Bitte einen Eintrag aus der Liste wählen.'}
def dec(lo, hi, msg): 
    return {'validate': 'decimal', 'criteria': 'between', 'minimum': lo, 'maximum': hi, 'ignore_blank': True, 'error_title': 'Ungültiger Wert', 'error_message': msg}
def integer(lo, hi, msg):
    d = dec(lo, hi, msg); d['validate'] = 'integer'; return d
import datetime as _d
DATE = {'validate': 'date', 'criteria': 'between', 'minimum': _d.date(1990, 1, 1), 'maximum': _d.date(2100, 1, 1), 'ignore_blank': True,
        'error_title': 'Ungültiges Datum', 'error_message': 'Bitte ein Datum im Format TT.MM.JJJJ eingeben.'}
POS = dec(0, 1e9, 'Bitte einen Betrag ab 0 eingeben.')
P100 = dec(0, 1, 'Bitte einen Prozentwert zwischen 0 % und 100 % eingeben.')
P30 = dec(0, .3, 'Bitte einen Prozentwert zwischen 0 % und 30 % eingeben.')
PPM = dec(-.5, 1, 'Bitte einen Prozentwert zwischen -50 % und 100 % eingeben.')

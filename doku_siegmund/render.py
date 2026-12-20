"""Motion-Graphics-Renderer – Mini-Doku „Ulrich Siegmund“ (1080x1920, 30 fps, 120 s).

Alles prozedural mit Pillow + numpy. Optional echte Fotos: assets/foto_siegmund.jpg und
assets/foto_landtag.jpg (rechtlich geklärt, z. B. Wikimedia Commons). Liegen sie vor, werden sie
automatisch rot/schwarz eingefärbt und statt der Grafik-Platzhalter (Silhouette/Fassade) verwendet.

Aufruf:
  python3 render.py --stills 2,11,30,52,70,83,91,104,110,119   -> roh/stills/*.png
  python3 render.py --workers 4                                 -> roh/video_stumm.mp4
"""
import json, math, os, sys, subprocess, argparse
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(HERE, 'assets')
W, H, FPS = 1080, 1920, 30
DUR = 120.0
FONTS = {
    'anton': os.path.join(A, 'fonts', 'Anton-Regular.ttf'),
    'bx': os.path.join(A, 'fonts', 'BarlowCondensed-ExtraBold.ttf'),
    'bs': os.path.join(A, 'fonts', 'BarlowCondensed-SemiBold.ttf'),
    'bm': os.path.join(A, 'fonts', 'BarlowCondensed-Medium.ttf'),
    'mono': os.path.join(A, 'fonts', 'JetBrainsMono%5Bwght%5D.ttf'),
}
RED = (226, 20, 26); RED2 = (255, 46, 46); DEEP = (110, 0, 6); BLACK = (10, 5, 6)
WHITE = (246, 241, 238); GREY = (150, 138, 138); DGREY = (70, 60, 62)


# ----------------------------------------------------------------------------- Helfer
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease_out(x): x = clamp(x); return 1 - (1 - x) ** 3
def ease_in_out(x): x = clamp(x); return x * x * (3 - 2 * x)
def back_out(x, s=1.7):
    x = clamp(x) - 1; return x * x * ((s + 1) * x + s) + 1
def lerp(a, b, x): return a + (b - a) * x
def rgba(c, a=255): return (c[0], c[1], c[2], int(clamp(a / 255) * 255))


@lru_cache(maxsize=64)
def font(key, size): return ImageFont.truetype(FONTS[key], int(size))


@lru_cache(maxsize=512)
def text_img(s, key, size, color, tracking=0, stroke=0, stroke_color=None):
    f = font(key, size)
    if tracking == 0:
        l, t, r, b = f.getbbox(s, stroke_width=stroke)
        im = Image.new('RGBA', (r - l + 4, b - t + 4), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((-l + 2, -t + 2), s, font=f, fill=color, stroke_width=stroke,
                                stroke_fill=stroke_color or color)
        return im
    parts = [text_img(ch, key, size, color, 0, stroke, stroke_color) for ch in s]
    adv = [f.getlength(ch) + tracking for ch in s]
    asc = f.getbbox('ÄHg')[1]
    tot = int(sum(adv)) + 8
    hgt = int(f.getbbox('ÄHgy')[3] - asc) + 8
    im = Image.new('RGBA', (tot, hgt), (0, 0, 0, 0)); x = 2
    for ch, p, a in zip(s, parts, adv):
        l, t, _, _ = f.getbbox(ch)
        if ch.strip(): im.alpha_composite(p, (int(x + l - 2), int(t - asc + 2)))
        x += a
    return im


def fit_size(lines, key, size, maxw):
    f = font(key, size)
    w = max(f.getlength(l) for l in lines)
    return int(size * min(1.0, maxw / max(w, 1)))


def paste_c(dst, im, cx, cy, alpha=1.0, scale=1.0):
    if alpha <= 0.003: return
    if scale != 1.0:
        im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.BILINEAR)
    if alpha < 0.999:
        im = im.copy(); a = im.getchannel('A').point(lambda v: int(v * alpha)); im.putalpha(a)
    dst.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))


def headline(dst, lines, t, t0, cy, color=WHITE, size=170, key='anton', maxw=930, lh=0.98, stagger=0.09,
             pop=True, align='c', x=None):
    """Große Zeilen mit Pop-in (Skalierung + Versatz). t0 = Einblendzeit (oder Liste je Zeile)."""
    size = fit_size(lines, key, size, maxw)
    f = font(key, size); step = size * lh
    y0 = cy - step * (len(lines) - 1) / 2
    for i, ln in enumerate(lines):
        ti = (t0[i] if isinstance(t0, (list, tuple)) else t0 + i * stagger)
        k = (t - ti) / 0.22
        if k < 0: continue
        im = text_img(ln, key, size, color)
        sc = lerp(1.22, 1.0, back_out(k, 1.2)) if pop else 1.0
        al = clamp(k * 2.5)
        if align == 'c': paste_c(dst, im, W / 2 if x is None else x, y0 + i * step, al, sc)
        else:
            im2 = im if sc == 1 else im.resize((int(im.width * sc), int(im.height * sc)))
            paste_c(dst, im2, (x or 80) + im2.width / 2, y0 + i * step, al)
    return size


def sub(dst, s, t, t0, cy, color=RED2, size=54, key='bx', tracking=2, maxw=930):
    k = (t - t0) / 0.25
    if k < 0: return
    size = fit_size([s], key, size, maxw - len(s) * tracking)
    im = text_img(s, key, size, color, tracking)
    paste_c(dst, im, W / 2 + (1 - ease_out(k)) * 40, cy, clamp(k * 2))


def tag(dst, s, t, t0, cx, cy, style='white'):
    """Kennzeichnung: BELEGT / BERICHT / AUSSAGE / BEWERTUNG …"""
    k = (t - t0) / 0.25
    if k < 0: return
    fg, bg = {'white': (BLACK, WHITE), 'red': (WHITE, RED), 'black': (WHITE, BLACK), 'outline': (WHITE, None)}[style]
    im = text_img(s, 'bx', 40, fg, 3)
    pw, ph = im.width + 56, im.height + 22
    box = Image.new('RGBA', (pw, ph), (0, 0, 0, 0)); d = ImageDraw.Draw(box)
    if bg: d.rectangle((0, 0, pw - 1, ph - 1), fill=bg)
    else: d.rectangle((1, 1, pw - 2, ph - 2), outline=WHITE, width=3)
    d.ellipse((16, ph / 2 - 7, 30, ph / 2 + 7), fill=fg if bg else RED2)
    box.alpha_composite(im, (40, (ph - im.height) // 2))
    w = int(pw * ease_out(k))
    if w > 2: paste_c(dst, box.crop((0, 0, w, ph)), cx - pw / 2 + w / 2, cy, 1)


def source(dst, s, t, t0, y=1688):
    k = (t - t0) / 0.4
    if k < 0: return
    im = text_img(s, 'bm', 33, (205, 190, 190), 1)
    paste_c(dst, im, W / 2, y, clamp(k) * 0.9)


# ----------------------------------------------------------------------------- Hintergründe
_YY, _XX = np.mgrid[0:H, 0:W].astype(np.float32)


@lru_cache(maxsize=8)
def radial(kind):
    cx, cy = W / 2, H * 0.47
    r = np.sqrt(((_XX - cx) / W) ** 2 + ((_YY - cy) / W) ** 2)
    if kind == 'bright':
        g = np.clip(1 - r / 1.05, 0, 1) ** 1.25
        lo, hi = np.array([40, 0, 2]), np.array([255, 22, 22])
    elif kind == 'dark':
        g = np.clip(1 - r / 0.95, 0, 1) ** 2.2
        lo, hi = np.array([7, 2, 3]), np.array([120, 6, 10])
    else:  # 'black'
        g = np.clip(1 - r / 0.85, 0, 1) ** 2.8
        lo, hi = np.array([4, 2, 2]), np.array([62, 4, 6])
    img = lo + (hi - lo) * g[..., None]
    return Image.fromarray(img.astype(np.uint8), 'RGB').convert('RGBA')


def bg(kind, t, motif=None, pulse=0.0):
    base = radial(kind).copy()
    d = ImageDraw.Draw(base)
    line = (0, 0, 0, 255) if kind == 'bright' else (0, 0, 0, 255)
    if motif == 'rings':
        cx, cy = W / 2, H * 0.47
        for i in range(9):
            r = ((t * 70 + i * 160) % 1440)
            a = int(170 * clamp(1 - r / 1440) * (1 if kind == 'bright' else 0.8))
            col = (0, 0, 0, a) if kind == 'bright' else (150, 10, 14, a // 2)
            d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=col, width=4)
    elif motif == 'stripes':
        off = (t * 40) % 110
        for i in range(-24, 30):
            x = i * 110 + off
            col = (0, 0, 0, 120) if kind == 'bright' else (130, 8, 12, 70)
            d.line((x, H + 40, x + H * 0.9, -40), fill=col, width=3)
    elif motif == 'bands':
        off = (t * 18) % 96
        for i in range(-1, 22):
            y = i * 96 + off
            d.line((0, y, W, y), fill=(0, 0, 0, 150) if kind == 'bright' else (150, 12, 16, 46), width=3)
    if pulse > 0:
        ov = Image.new('RGBA', (W, H), (255, 40, 40, int(60 * pulse)))
        base.alpha_composite(ov)
    return base


# ----------------------------------------------------------------------------- Bildmaterial
def duotone(path, size, dark=(6, 2, 3), light=(255, 40, 40), hi=(255, 225, 220)):
    im = Image.open(path).convert('L')
    im = ImageOps.fit(im, size, Image.LANCZOS, centering=(0.5, 0.35))
    im = ImageOps.autocontrast(im, cutoff=1)
    a = np.asarray(im).astype(np.float32) / 255
    lo, mid, top = np.array(dark), np.array(light), np.array(hi)
    out = np.where(a[..., None] < 0.7, lo + (mid - lo) * (a[..., None] / 0.7),
                   mid + (top - mid) * ((a[..., None] - 0.7) / 0.3))
    return Image.fromarray(out.astype(np.uint8)).convert('RGBA')


@lru_cache(maxsize=2)
def portrait(w=760, h=980):
    p = os.path.join(A, 'foto_siegmund.jpg')
    if os.path.exists(p):
        im = duotone(p, (w, h))
        m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rectangle((0, 0, w, h), fill=255)
        im.putalpha(m); return im
    # Platzhalter: neutrale Silhouette mit roter Kontur (keine Nachbildung eines Gesichts)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    def shape(dd, grow, col):
        cx = w / 2
        dd.ellipse((cx - 150 - grow, 150 - grow, cx + 150 + grow, 520 + grow), fill=col)
        dd.rectangle((cx - 80 - grow, 470, cx + 80 + grow, 600), fill=col)
        dd.pieslice((cx - 380 - grow, 560 - grow, cx + 380 + grow, 1400 + grow), 180, 360, fill=col)
    rim = Image.new('RGBA', (w, h), (0, 0, 0, 0)); shape(ImageDraw.Draw(rim), 9, (255, 40, 40, 255))
    rim = rim.filter(ImageFilter.GaussianBlur(10))
    im.alpha_composite(rim); shape(d, 0, (12, 5, 6, 255))
    # Rippen-Licht auf der linken Kante
    hl = Image.new('RGBA', (w, h), (0, 0, 0, 0)); shape(ImageDraw.Draw(hl), 3, (255, 60, 55, 255))
    msk = Image.new('L', (w, h), 0); ImageDraw.Draw(msk).rectangle((0, 0, w * 0.42, h), fill=120)
    hl.putalpha(Image.composite(hl.getchannel('A'), Image.new('L', (w, h), 0), msk))
    cut = Image.new('RGBA', (w, h), (0, 0, 0, 0)); shape(ImageDraw.Draw(cut), -6, (12, 5, 6, 255))
    im.alpha_composite(hl); im.alpha_composite(cut)
    return im


@lru_cache(maxsize=1)
def facade():
    p = os.path.join(A, 'foto_landtag.jpg')
    if os.path.exists(p): return duotone(p, (1500, 1100))
    w, h = 1500, 1100
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle((60, 260, w - 60, h), fill=(16, 6, 7, 255))
    d.polygon([(40, 270), (w / 2, 120), (w - 40, 270)], fill=(22, 8, 9, 255))      # Giebel
    d.rectangle((40, 262, w - 40, 290), fill=(60, 10, 12, 255))
    rng = np.random.default_rng(7)
    for row in range(5):
        for col in range(13):
            x = 120 + col * 100; y = 340 + row * 140
            lit = rng.random() < 0.35
            c = (255, 70 + int(rng.random() * 60), 50, 255) if lit else (45, 10, 12, 255)
            d.rectangle((x, y, x + 52, y + 92), fill=c)
    d.rectangle((w / 2 - 110, h - 230, w / 2 + 110, h), fill=(255, 90, 60, 255))  # Eingang
    for i in range(7):
        x = w / 2 - 330 + i * 110; d.rectangle((x, 300, x + 30, h), fill=(30, 10, 11, 255))
    return im


@lru_cache(maxsize=1)
def sa_shape():
    d = json.load(open(os.path.join(A, 'geo', 'bundeslaender.geo.json')))
    out = {}
    for f in d['features']:
        g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        out[f['properties']['name']] = [np.array(p[0]) for p in polys]
    return out


def geo2px(lon, lat, cx, cy, s):
    return cx + (lon - 11.7) * s * math.cos(math.radians(51.9)), cy - (lat - 51.95) * s


# ----------------------------------------------------------------------------- Szenen
T = json.load(open(os.path.join(HERE, 'timing.json')))
WT = [(w['text'], w['s'], w['e']) for w in T['woerter']]
def wt(word, after=0.0):
    """Startzeit des ersten Wortes (Präfix) nach 'after'."""
    for txt, s, e in WT:
        if s >= after - 0.01 and txt.strip('.,?:„“').lower().startswith(word.lower()): return s
    raise KeyError(word)


def s_hook1(c, t, d):
    headline(c, ['WIE WURDE AUS', 'EINEM JUNGEN', 'UNTERNEHMER'], t, [0.45, 1.05, 1.7], 860, WHITE, 175)
    sub(c, 'AUS DER ALTMARK …', t, 2.65, 1120)


def s_hook2(c, t, d):
    p = portrait()
    paste_c(c, p, W / 2, 1350 + (1 - ease_out(t / 1.2)) * 120, 0.95 * clamp(t * 3), 1.0 + t * 0.03)
    headline(c, ['EINER DER', 'EINFLUSSREICHSTEN', 'POLITIKER DER AFD?'], t, [0.0, 0.35, 1.15], 560, BLACK, 170)


def s_hook3(c, t, d):
    f = facade(); z = 0.95 + t * 0.045
    paste_c(c, f, W / 2, 1230, clamp(t * 4) * 0.92, z)
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
    for i in range(12): gd.rectangle((0, 1600 + i * 25, W, H), fill=(5, 2, 3, 22))
    c.alpha_composite(g)
    tag(c, 'LANDTAG SACHSEN-ANHALT · MAGDEBURG', t, 0.15, W / 2, 1720, 'black')
    headline(c, ['DEUTSCHLANDS', 'ERSTER AFD-', 'MINISTERPRÄSIDENT?'], t, [0.95, 1.5, 1.95], 560, WHITE, 175)


def s_title(c, t, d):
    k = ease_out(t / 0.35)
    for i, a in enumerate([40, 70, 255]):  # Echo-Schichten
        off = (2 - i) * 26 * (1 - k)
        im = text_img('ULRICH', 'anton', 250, BLACK if i == 2 else (60, 0, 0))
        paste_c(c, im, W / 2 - off, 720, clamp(t * 5) * a / 255)
        im = text_img('SIEGMUND', 'anton', 250, BLACK if i == 2 else (60, 0, 0))
        paste_c(c, im, W / 2 + off, 960, clamp(t * 5) * a / 255)
    w = int(820 * ease_out((t - 0.3) / 0.5)); ImageDraw.Draw(c).rectangle((W / 2 - w / 2, 1110, W / 2 + w / 2, 1118), fill=BLACK)
    sub(c, 'WIE EIN POLITIKER ZUM GESICHT DER AFD WURDE', t, 0.45, 1180, BLACK, 58)
    sub(c, 'EINE KURZ-DOKUMENTATION', t, 0.8, 1260, (60, 0, 0), 38, 'bs', 8)


def s_map(c, t, d):
    shp = sa_shape(); s = 470 + t * 55; cx, cy = W / 2 + 60, 1150 + t * 25
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
    for name, polys in shp.items():
        for p in polys:
            pts = [geo2px(x, y, cx, cy, s) for x, y in p[::2]]
            if name == 'Sachsen-Anhalt':
                dl.polygon(pts, fill=(120, 6, 10, 150))
                n = int(len(pts) * clamp(t / 0.9)); dl.line(pts[:max(2, n)], fill=(255, 60, 55, 255), width=5)
            else:
                dl.line(pts + [pts[0]], fill=(120, 30, 32, 110), width=2)
    glow = lay.filter(ImageFilter.GaussianBlur(9)); c.alpha_composite(glow); c.alpha_composite(lay)
    tag(c, 'SACHSEN-ANHALT · ALTMARK', t, 0.1, W / 2, 330, 'red')
    cities = [('HAVELBERG', '*1990', 12.075, 52.825, wt('Havelberg') - 12.2 - 0.25),
              ('TANGERMÜNDE', 'AUFGEWACHSEN', 11.968, 52.541, wt('Tangermünde') - 12.2 - 0.25)]
    pts = []
    for nm, info, lo, la, t0 in cities:
        x, y = geo2px(lo, la, cx, cy, s); pts.append((x, y)); k = (t - t0) / 0.3
        if k < 0: continue
        r = 16 + 40 * (1 - ease_out(k)); dd = ImageDraw.Draw(c)
        dd.ellipse((x - r, y - r, x + r, y + r), outline=WHITE, width=4); dd.ellipse((x - 10, y - 10, x + 10, y + 10), fill=WHITE)
        rr = 30 + ((t - t0) * 60 % 70); dd.ellipse((x - rr, y - rr, x + rr, y + rr), outline=(255, 255, 255, int(120 * (1 - (rr - 30) / 70))), width=3)
        ti, ii = text_img(nm, 'anton', 74, WHITE), text_img(info, 'bx', 40, RED2, 3)
        paste_c(c, ti, x - 44 - ti.width / 2, y - 34, clamp(k * 2))
        paste_c(c, ii, x - 48 - ii.width / 2, y + 30, clamp(k * 2))
    if len(pts) == 2 and t > cities[1][4]:
        k = ease_out((t - cities[1][4]) / 0.5); (x0, y0), (x1, y1) = pts
        ImageDraw.Draw(c).line((x0, y0, lerp(x0, x1, k), lerp(y0, y1, k)), fill=WHITE, width=3)
    source(c, 'Kartengrundlage: deutschlandGeoJSON (Open Data)', t, 0.5)


def s_card(num, title, line, note=None, src=None, kind='dark'):
    def f(c, t, d):
        paste_c(c, text_img(num, 'anton', 520, (90, 0, 4) if kind == 'dark' else (150, 0, 6)), W / 2, 900 - t * 20, clamp(t * 3) * 0.9)
        headline(c, [title], t, 0.0, 860, WHITE if kind == 'dark' else BLACK, 190)
        w = int(600 * ease_out((t - 0.15) / 0.4)); ImageDraw.Draw(c).rectangle((W / 2 - w / 2, 985, W / 2 + w / 2, 993), fill=RED2 if kind == 'dark' else BLACK)
        for i, ln in enumerate(line): sub(c, ln, t, 0.3 + i * 0.12, 1060 + i * 70, RED2 if kind == 'dark' else BLACK, 58)
        if note: sub(c, note, t, 1.0, 1270, (220, 200, 200) if kind == 'dark' else (50, 0, 0), 34, 'bs', 1)
        if src: source(c, src, t, 0.6)
    return f


TL = None
def s_timeline(c, t, d):
    T0 = 23.2
    nodes = [(2008, 'EINTRITT IN DIE CDU', 'Mitglied 2008 – 2014', wt('2008') - T0),
             (2014, 'WECHSEL ZUR AFD', 'Bruch mit der CDU', wt('Bruch') - T0),
             (2016, 'LANDTAG SACHSEN-ANHALT', 'Einzug mit 25 Jahren', wt('2016') - T0),
             (2022, 'FRAKTIONSVORSITZ', 'Doppelspitze mit Oliver Kirchner', wt('2022') - T0),
             (2025, 'SPITZENKANDIDAT', 'Landtagswahl 2026', wt('Mai') - T0)]
    cur = max([i for i, n in enumerate(nodes) if t >= n[3] - 0.25] + [0])
    # Kamera fährt zum aktuellen Knoten
    pos = 0.0
    for i, n in enumerate(nodes):
        pos = lerp(pos, i, ease_in_out((t - n[3] + 0.25) / 0.6)) if t > n[3] - 0.25 else pos
    sp = 400; base_x = W / 2 - pos * sp; y = 1140
    dd = ImageDraw.Draw(c)
    dd.line((0, y, W, y), fill=(120, 20, 24, 255), width=4)
    prog = base_x + (cur + clamp((t - nodes[cur][3]) / 0.6)) * sp
    dd.line((0, y, min(W, prog - sp + sp * 1.0), y), fill=WHITE, width=6)
    for i, (yr, ttl, info, t0) in enumerate(nodes):
        x = base_x + i * sp
        if -200 < x < W + 200:
            on = t >= t0 - 0.2; r = 22 if on else 14
            dd.ellipse((x - r, y - r, x + r, y + r), fill=WHITE if on else (90, 20, 22), outline=RED2, width=5)
            yi = text_img(str(yr), 'anton', 90, WHITE if on else (110, 40, 42)); paste_c(c, yi, x, y + 95, 1)
    yr, ttl, info, t0 = nodes[cur]; k = t - t0 + 0.2
    big = text_img(str(yr), 'anton', 430, (255, 255, 255) if cur == 1 else (150, 8, 12))
    paste_c(c, big, W / 2, 640 - k * 15, clamp(k * 3) * (0.35 if cur != 1 else 0.18), lerp(1.15, 1.0, ease_out(k / 0.4)))
    headline(c, [ttl], t, t0 - 0.1, 820, WHITE, 140)
    sub(c, info.upper(), t, t0 + 0.15, 920, RED2, 52)
    if cur == 4:  # 98,3 % zählt hoch
        t98 = wt('98') - T0; v = 98.3 * ease_out((t - t98 + 0.3) / 1.1) if t > t98 - 0.3 else 0
        if v > 0:
            s = f'{v:0.1f}'.replace('.', ',') + ' %'
            paste_c(c, text_img(s, 'anton', 250, WHITE), W / 2, 1460, 1, 1 + 0.08 * (1 - ease_out((t - t98 - 0.8) / 0.3)) if t > t98 + 0.8 else 1)
            sub(c, 'DER DELEGIERTEN · MAI 2025', t, t98 + 0.4, 1610, RED2, 44)
    src = {0: 'Quelle: ZDFheute · Landtag Sachsen-Anhalt', 3: 'Quelle: Landtag Sachsen-Anhalt', 4: 'Quelle: Parteitag AfD Sachsen-Anhalt, Mai 2025 (u. a. lex.dk, Wikipedia)'}
    if cur in src: source(c, src[cur], t, t0 + 0.3)


def phone(c, t, cx, cy, sc=1.0, scroll=0.0):
    w, h = int(470 * sc), int(950 * sc)
    ph = Image.new('RGBA', (w + 40, h + 40), (0, 0, 0, 0)); d = ImageDraw.Draw(ph)
    d.rounded_rectangle((0, 0, w + 39, h + 39), 70 * sc, fill=(14, 6, 7, 255), outline=(90, 20, 22, 255), width=4)
    scr = Image.new('RGBA', (w, h), (25, 6, 8, 255)); sd = ImageDraw.Draw(scr)
    th = h * 0.86
    for i in range(-1, 4):
        y0 = i * th - (scroll % 1) * th
        g = int(60 + 40 * ((i + int(scroll)) % 3))
        sd.rectangle((0, y0, w, y0 + th - 8), fill=(g, 6, 10, 255))
        # abstrakte Person im Clip
        cxp = w * 0.45; sd.ellipse((cxp - 70 * sc, y0 + th * 0.28, cxp + 70 * sc, y0 + th * 0.28 + 170 * sc), fill=(10, 3, 4, 255))
        sd.pieslice((cxp - 190 * sc, y0 + th * 0.5, cxp + 190 * sc, y0 + th * 1.2), 180, 360, fill=(10, 3, 4, 255))
        sd.polygon([(w / 2 - 30 * sc, y0 + th * 0.42), (w / 2 - 30 * sc, y0 + th * 0.52), (w / 2 + 40 * sc, y0 + th * 0.47)], fill=(255, 255, 255, 140))
        for j in range(3):  # Icons rechts, ohne Zahlen
            yy = y0 + th * 0.45 + j * 95 * sc; sd.ellipse((w - 80 * sc, yy, w - 30 * sc, yy + 50 * sc), fill=(240, 230, 230, 230))
        for j in range(2): sd.rectangle((30 * sc, y0 + th * 0.8 + j * 34 * sc, w * (0.6 - j * 0.2), y0 + th * 0.8 + j * 34 * sc + 16 * sc), fill=(240, 230, 230, 200))
    ph.alpha_composite(scr, (20, 20))
    m = Image.new('L', ph.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w + 39, h + 39), 70 * sc, fill=255)
    ph.putalpha(Image.composite(ph.getchannel('A'), Image.new('L', ph.size, 0), m))
    glow = Image.new('RGBA', (ph.width + 120, ph.height + 120), (0, 0, 0, 0))
    ImageDraw.Draw(glow).rounded_rectangle((60, 60, ph.width + 60, ph.height + 60), 80, fill=(255, 30, 30, 120))
    paste_c(c, glow.filter(ImageFilter.GaussianBlur(40)), cx, cy, 1)
    paste_c(c, ph, cx, cy, 1)


def s_phone_in(c, t, d):
    y = lerp(2300, 1250, ease_out((t - 0.4) / 0.9))
    phone(c, t, W / 2, y, 1.0, t * 0.4)
    headline(c, ['SEIN STÄRKSTES', 'WERKZEUG'], t, [0.0, 0.2], 420, WHITE, 160)
    t1 = wt('Smartphone') - 46.4
    if t > t1: headline(c, ['DAS SMARTPHONE'], t, t1, 610, RED2, 120)


def s_phone_feed(c, t, d):
    T0 = 49.1
    phone(c, t, W / 2, 1230, 0.92, 0.5 + t * 0.55)
    headline(c, ['HUNDERTTAUSENDE', 'FOLLOWER AUF TIKTOK'], t, [wt('Hunderttausende') - T0, wt('Hunderttausende') - T0 + 0.25], 430, WHITE, 140)
    sub(c, 'Angaben je nach Quelle & Zeitpunkt: ca. 0,5 – 1,2 Mio.', t, wt('Hunderttausende') - T0 + 0.6, 590, (230, 205, 205), 38, 'bs', 1)
    chips = [('KURZE CLIPS', wt('Clips') - T0 - 0.3, 300, 920), ('DIREKTE ANSPRACHE', wt('direkte') - T0, 780, 1180),
             ('SIMSON-TOUREN', wt('Simson') - T0 - 0.2, 290, 1500)]
    for s, t0, x, y in chips:
        k = (t - t0) / 0.3
        if k < 0: continue
        im = text_img(s, 'bx', 50, BLACK, 2); bx = Image.new('RGBA', (im.width + 50, im.height + 28), WHITE)
        bx.alpha_composite(im, (25, 14)); paste_c(c, bx, x, y, clamp(k * 2), lerp(1.4, 1, back_out(k)))
    source(c, 'Quellen: AP, Tagesspiegel, ZEIT, ms-aktuell (2025/26)', t, 1.2)


def s_quote(label, lines, src=None, kind='bright', note=None, labelstyle='white'):
    def f(c, t, d):
        col = BLACK if kind == 'bright' else WHITE
        tag(c, label, t, 0.0, W / 2, 650, labelstyle)
        paste_c(c, text_img('„', 'anton', 300, (120, 0, 4) if kind == 'bright' else (120, 8, 12)), 150, 760, clamp(t * 3) * 0.9)
        headline(c, lines, t, 0.15, 1000, col, 175, stagger=0.15)
        if note:
            for i, n in enumerate(note): sub(c, n, t, 0.6 + i * 0.15, 1270 + i * 60, col if kind == 'bright' else RED2, 46)
        if src: source(c, src, t, 0.5)
    return f


def s_critics(c, t, d):
    T0 = 57.6
    tag(c, 'PERSPEKTIVE · KRITIKER', t, 0.0, W / 2, 360, 'red')
    rng = np.random.default_rng(3); dd = ImageDraw.Draw(c)
    nodes = [(W / 2, 1200, 0.0)]
    for i in range(70):
        a = rng.random() * 6.283; r = 80 + rng.random() * 430
        nodes.append((W / 2 + math.cos(a) * r, 1200 + math.sin(a) * r * 0.95, r / 430 * 1.6))
    for i, (x, y, dl) in enumerate(nodes[1:]):
        k = clamp((t - dl - 0.2) / 0.4)
        if k <= 0: continue
        px, py = nodes[int(i * 0.6) if i > 3 else 0][:2]
        dd.line((px, py, lerp(px, x, k), lerp(py, y, k)), fill=(255, 70, 70, 150), width=2)
        fake = (i % 9 == 4) and t > wt('Fake') - T0
        r = 9 if not fake else 15
        dd.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, 230) if not fake else (0, 0, 0, 255), outline=RED2 if fake else None, width=3)
        if fake: paste_c(c, text_img('?', 'anton', 28, RED2), x, y, 1)
    dd.ellipse((W / 2 - 34, 1166, W / 2 + 34, 1234), fill=RED2)
    headline(c, ['ALGORITHMEN', 'BELOHNEN ZUSPITZUNG'], t, [wt('Algorithmen') - T0, wt('Zuspitzung') - T0], 560, WHITE, 140)
    t2 = wt('Fake') - T0 - 0.4
    if t > t2: sub(c, '+ MÖGLICHE FAKE-ACCOUNTS UNTER DEN FOLLOWERN', t, t2, 1690 - 30, RED2, 46)
    source(c, 'Einordnung: Kritiker laut Tagesspiegel; eine Bevorzugung durch Algorithmen ist umstritten', t, 0.8, 1745)


def s_kontro(c, t, d):
    headline(c, ['DIE', 'KONTROVERSE'], t, [0.0, 0.12], 900, WHITE, 230)


def doc_card(c, t, lines, date, cy=1280):
    w, h = 760, 520
    im = Image.new('RGBA', (w, h), (232, 222, 214, 255)); d = ImageDraw.Draw(im)
    d.text((40, 30), date, font=font('mono', 34), fill=(40, 20, 20))
    d.line((40, 85, w - 40, 85), fill=(80, 40, 40), width=2)
    rng = np.random.default_rng(11)
    for i in range(9):
        y = 115 + i * 42; ww = 120 + rng.random() * 520
        red = (i in (2, 3, 6)); k = clamp((t - 0.3 - i * 0.08) / 0.3)
        d.rectangle((40, y, 40 + ww * (k if red else 1), y + 22), fill=(15, 8, 8) if red else (150, 130, 125))
    for i, ln in enumerate(lines): d.text((40, h - 95 + i * 40), ln, font=font('bx', 38), fill=(160, 0, 8))
    im = im.rotate(-2.5, expand=True, resample=Image.BICUBIC)
    paste_c(c, im, W / 2 + 20, cy + (1 - ease_out(t / 0.5)) * 300, clamp(t * 3), lerp(1.08, 1.0, ease_out(t / 0.6)))


def s_potsdam(c, t, d):
    T0 = 66.4
    tag(c, 'BELEGT', t, 0.0, W / 2, 330, 'white')
    headline(c, ['NOVEMBER 2023'], t, wt('November') - T0 - 0.2, 470, RED2, 130)
    headline(c, ['POTSDAMER TREFFEN'], t, wt('Potsdamer') - T0 - 0.2, 640, WHITE, 150)
    doc_card(c, t - 1.2, ['TEILNEHMER U. A.: ULRICH SIEGMUND (AFD)'], 'POTSDAM · 25.11.2023', 1210)
    source(c, 'Quelle: Correctiv-Recherche (Jan. 2024); Teilnahme von Siegmund nicht bestritten', t, 1.0)


def s_correctiv(c, t, d):
    T0 = 71.3
    tag(c, 'RECHERCHE · CORRECTIV', t, 0.0, W / 2, 600, 'red')
    headline(c, ['PLÄNE ZUR', 'MASSENHAFTEN', 'VERTREIBUNG'], t, [wt('Pläne') - T0 - 0.2, wt('massenhaften') - T0 - 0.15, wt('Vertreibung') - T0 - 0.1], 960, WHITE, 185)
    sub(c, 'VON MENSCHEN AUS DEUTSCHLAND – SO DER BERICHT', t, wt('Menschen') - T0 - 0.2, 1240, RED2, 48)
    source(c, 'Darstellung laut Correctiv, 10.01.2024 · Mehrere Teilnehmer bestreiten Teile davon', t, 0.8)


def s_aussage(c, t, d):
    tag(c, 'SEINE DARSTELLUNG', t, 0.0, W / 2, 640, 'black')
    headline(c, ['„ALS', 'PRIVATPERSON', 'DORT“'], t, [0.15, 0.4, 1.4], 1000, BLACK, 200)
    source(c, 'Laut Siegmund gegenüber Medien und Correctiv', t, 0.6)


def stamp(c, t, t0, text, cx, cy, ang=-8):
    k = (t - t0) / 0.18
    if k < 0: return
    im = text_img(text, 'anton', fit_size([text], 'anton', 92, 760), RED2); bw, bh = im.width + 60, im.height + 40
    b = Image.new('RGBA', (bw, bh), (0, 0, 0, 0)); d = ImageDraw.Draw(b)
    d.rectangle((4, 4, bw - 5, bh - 5), outline=RED2, width=8); b.alpha_composite(im, (30, 20))
    rng = np.random.default_rng(5); a = np.asarray(b).copy()
    holes = rng.random(a.shape[:2]) < 0.12; a[..., 3][holes] = (a[..., 3][holes] * 0.3).astype(np.uint8)
    b = Image.fromarray(a).rotate(ang, expand=True, resample=Image.BICUBIC)
    paste_c(c, b, cx, cy, clamp(k * 2), lerp(1.8, 1.0, ease_out(k)))


def s_vs(c, t, d):
    T0 = 78.7
    tag(c, 'BEHÖRDE · VERFASSUNGSSCHUTZ', t, 0.0, W / 2, 520, 'white')
    headline(c, ['AFD', 'SACHSEN-ANHALT'], t, [wt('AfD', 79) - T0 - 0.2, wt('Sachsen-Anhalt', 80) - T0 - 0.2], 740, WHITE, 190)
    t1 = wt('gesichert') - T0 - 0.1
    stamp(c, t, t1, 'GESICHERT RECHTSEXTREMISTISCH', W / 2, 1110)
    sub(c, 'EINSTUFUNG DES LANDESAMTS SEIT 2023', t, t1 + 0.5, 1290, WHITE, 52)
    source(c, 'Quelle: Verfassungsschutzbericht Sachsen-Anhalt 2025', t, 1.0)


def s_klage(c, t, d):
    tag(c, 'STAND DEZEMBER 2026', t, 0.0, W / 2, 680, 'outline')
    headline(c, ['AFD WEHRT SICH', 'JURISTISCH'], t, [0.1, 0.35], 900, WHITE, 175)
    sub(c, 'VERFAHREN GEGEN DIE EINSTUFUNG NICHT ABGESCHLOSSEN', t, 0.6, 1110, RED2, 46)


def s_wahl_title(c, t, d):
    headline(c, ['6. SEPTEMBER', '2026'], t, [0.0, 0.15], 860, BLACK, 210)
    sub(c, 'LANDTAGSWAHL SACHSEN-ANHALT', t, 0.4, 1110, BLACK, 64)


def s_bars(c, t, d):
    T0 = 89.1
    data = [('AFD', 43.8), ('CDU', 17.2), ('SPD', 9.3), ('GRÜNE', 8.9), ('LINKE', 8.6), ('BSW', 5.3), ('FDP', 2.6)]
    x0, y0, bh, gap, sc = 240, 470, 88, 30, 12.5
    dd = ImageDraw.Draw(c)
    for i, (p, v) in enumerate(data):
        t0 = (wt('43') - T0 - 0.5) if i == 0 else 0.2 + i * 0.12
        k = ease_out((t - t0) / (1.0 if i == 0 else 0.6))
        if t < t0: continue
        y = y0 + i * (bh + gap); col = WHITE if i == 0 else (95, 70, 72)
        dd.rectangle((x0, y, x0 + v * sc * k, y + bh), fill=col)
        paste_c(c, text_img(p, 'bx', 58, WHITE if i == 0 else (200, 180, 180), 2), x0 - 120, y + bh / 2, 1)
        s = f'{v * k:0.1f}'.replace('.', ',') + ' %'
        paste_c(c, text_img(s, 'anton', 70 if i == 0 else 52, WHITE if i == 0 else (200, 180, 180)), x0 + v * sc * k + 115, y + bh / 2, 1)
    t1 = wt('stärkste') - T0 - 0.15
    headline(c, ['STÄRKSTE KRAFT'], t, t1, 1440, WHITE, 140)
    t2 = wt('ohne') - T0 - 0.1
    if t > t2: sub(c, 'ABER OHNE EIGENE MEHRHEIT: 39 VON 83 SITZEN', t, t2, 1570, RED2, 54)
    tag(c, 'AMTLICHES ENDERGEBNIS · ZWEITSTIMMEN', t, 0.0, W / 2, 340, 'red')
    source(c, 'Quelle: Landeswahlleiterin Sachsen-Anhalt, Feststellung 22.09.2026', t, 0.8)


def counter(c, t, t0, n, cy, color=WHITE):
    v = int(round(n * ease_out((t - t0) / 1.0))) if t > t0 else 0
    paste_c(c, text_img(f'{v:02d}', 'anton', 420, color), W / 2 - 110, cy, 1)
    paste_c(c, text_img('/83', 'anton', 150, (150, 120, 120)), W / 2 + 280, cy + 110, 1)


def s_ballot1(c, t, d):
    T0 = 94.0
    tag(c, '8. DEZEMBER 2026 · LANDTAG MAGDEBURG', t, 0.0, W / 2, 380, 'white')
    headline(c, ['1. WAHLGANG'], t, wt('erster', 95) - T0 - 0.2, 560, WHITE, 150)
    counter(c, t, wt('41') - T0 - 0.8, 41, 1020)
    sub(c, 'NÖTIG: ABSOLUTE MEHRHEIT · 42 STIMMEN', t, wt('41') - T0, 1330, (230, 205, 205), 44, 'bs', 1)
    stamp(c, t, wt('wenig') - T0 - 0.2, 'ZU WENIG', W / 2, 1530, -6)


def s_ballot2(c, t, d):
    T0 = 99.1
    headline(c, ['2. WAHLGANG'], t, 0.0, 560, BLACK, 150)
    counter(c, t, 0.4, 44, 1020, BLACK)
    sub(c, 'ABSOLUTE MEHRHEIT ERREICHT', t, 1.3, 1340, BLACK, 60)
    source(c, 'Gegenkandidaten: T. Zieschang (CDU) 25 · E. von Angern (Linke) 9 Stimmen', t, 1.4)


def s_seats(c, t, d):
    T0 = 101.9
    cx, cy = W / 2, 1180; rows = [(260, 15), (330, 19), (400, 22), (470, 27)]
    seats = []
    for r, n in rows:
        for i in range(n): seats.append((math.pi - math.pi * i / (n - 1), r))
    seats.sort(key=lambda s: -s[0]); dd = ImageDraw.Draw(c)
    t_more = wt('Rechnerisch') - T0 - 0.2
    for i, (a, r) in enumerate(seats):
        x, y = cx + math.cos(a) * r, cy - math.sin(a) * r
        k = (t - 0.1 - i * 0.012)
        if i < 39: col = WHITE if k > 0 else (70, 40, 42)
        elif i < 44: col = RED2 if t > t_more + (i - 39) * 0.12 else (70, 40, 42)
        else: col = (70, 40, 42)
        dd.ellipse((x - 17, y - 17, x + 17, y + 17), fill=col)
    a42 = seats[41][0]; dd.line((cx, cy + 10, cx + math.cos(a42) * 520, cy - math.sin(a42) * 520), fill=RED2, width=4)
    headline(c, ['39 SITZE AFD'], t, 0.0, 480, WHITE, 140)
    if t > t_more:
        headline(c, ['+ MIND. 5 STIMMEN'], t, t_more, 1330, RED2, 130)
        sub(c, 'AUS ANDEREN FRAKTIONEN · RECHNERISCH', t, t_more + 0.4, 1460, WHITE, 52)
        sub(c, 'GEHEIME WAHL – WER, IST UNBEKANNT', t, wt('geheimer') - T0 - 0.2, 1535, (230, 205, 205), 44, 'bs', 1)
    source(c, 'Rechnung: 44 Stimmen − 39 AfD-Sitze = mindestens 5', t, t_more + 1.0)


def s_reveal(c, t, d):
    p = portrait(); paste_c(c, p, W / 2, 1380 - t * 10, 0.92 * clamp(t * 3), 1.02 + t * 0.02)
    headline(c, ['ERSTER', 'AFD-MINISTERPRÄSIDENT', 'DEUTSCHLANDS'], t, [0.0, 0.5, 2.5], 560, BLACK, 190)
    tag(c, 'GEWÄHLT AM 8.12.2026', t, 0.9, W / 2, 1720, 'black')


def s_q1(c, t, d):
    headline(c, ['NEUES GESICHT', 'EINER POLITISCHEN', 'BEWEGUNG?'], t, [0.15, 1.0, 1.6], 900, WHITE, 175)


def s_q2(c, t, d):
    headline(c, ['ODER EIN', 'GRUNDLEGENDER WANDEL', 'DER DEUTSCHEN POLITIK?'], t, [0.0, 0.6, 1.7], 900, BLACK, 175)


def s_credits(c, t, d):
    headline(c, ['ULRICH SIEGMUND'], t, 0.0, 470, WHITE, 120, pop=False)
    sub(c, 'WIE EIN POLITIKER ZUM GESICHT DER AFD WURDE', t, 0.05, 570, RED2, 40)
    lines = ['QUELLEN', 'Landtag Sachsen-Anhalt · Landeswahlleiterin', 'Verfassungsschutz Sachsen-Anhalt · Correctiv',
             'ZDFheute · ORF · Volksstimme · Tagesspiegel · AP', '', 'Stand: 20.12.2026',
             'Sprecherstimme KI-generiert · Grafiken illustrativ']
    for i, l in enumerate(lines):
        if not l: continue
        im = text_img(l, 'bx' if i == 0 else 'bs', 46 if i == 0 else 38, RED2 if i == 0 else (225, 210, 210), 2 if i == 0 else 1)
        paste_c(c, im, W / 2, 800 + i * 64, clamp((t - 0.1 - i * 0.05) * 4))


# Beats: (start, ende, hintergrund, motiv, szene, kamera-push)
B = [
    (0.0, 3.45, 'dark', 'bands', s_hook1, 0.05),
    (3.45, 5.95, 'bright', 'rings', s_hook2, 0.04),
    (5.95, 9.69, 'dark', None, s_hook3, 0.07),
    (9.69, 12.2, 'bright', 'stripes', s_title, 0.03),
    (12.2, 14.8, 'dark', 'bands', s_map, 0.02),
    (14.8, 17.6, 'dark', 'bands', s_card('01', 'AUSBILDUNG', ['KAUFMANN IM GROSS- UND AUSSENHANDEL'], src='Quelle: Landtag Sachsen-Anhalt (Abgeordnetenbiografie)'), 0.04),
    (17.6, 20.7, 'dark', 'stripes', s_card('02', 'STUDIUM', ['WIRTSCHAFTSPSYCHOLOGIE & BWL', 'BACHELOR OF ARTS'],
                                          note='Hochschule zunächst nicht genannt – 2026 legte er Unterlagen vor', src='Quelle: Volksstimme'), 0.04),
    (20.7, 23.2, 'bright', 'rings', s_card('2014', 'UNTERNEHMER', ['MACHT SICH SELBSTSTÄNDIG'], kind='bright'), 0.04),
    (23.2, 46.4, 'dark', 'bands', s_timeline, 0.03),
    (46.4, 49.1, 'dark', 'rings', s_phone_in, 0.03),
    (49.1, 55.1, 'dark', 'bands', s_phone_feed, 0.03),
    (55.1, 57.6, 'bright', 'rings', s_quote('SO BESCHREIBEN IHN MEDIEN', ['POLITIK-', 'POPSTAR“'], 'Quelle: u. a. Volksstimme, Nordkurier („gefeiert wie ein Politik-Popstar“)'), 0.04),
    (57.6, 62.4, 'dark', None, s_critics, 0.03),
    (62.4, 65.3, 'dark', 'stripes', s_quote('PERSPEKTIVE · ANHÄNGER', ['EINFACH', 'NAH DRAN“'], kind='dark', labelstyle='white',
                                             note=['DIREKT, PERSÖNLICH, ANSPRECHBAR'], src='Bewertung von Unterstützern – keine Tatsachenfeststellung'), 0.04),
    (65.3, 66.4, 'black', None, s_kontro, 0.06),
    (66.4, 71.3, 'black', 'bands', s_potsdam, 0.03),
    (71.3, 75.8, 'black', None, s_correctiv, 0.04),
    (75.8, 78.7, 'bright', 'stripes', s_aussage, 0.04),
    (78.7, 84.9, 'black', 'bands', s_vs, 0.03),
    (84.9, 87.16, 'dark', None, s_klage, 0.04),
    (87.16, 89.1, 'bright', 'stripes', s_wahl_title, 0.04),
    (89.1, 94.0, 'dark', 'bands', s_bars, 0.02),
    (94.0, 99.1, 'dark', 'rings', s_ballot1, 0.03),
    (99.1, 101.9, 'bright', 'rings', s_ballot2, 0.04),
    (101.9, 108.4, 'dark', 'bands', s_seats, 0.03),
    (108.4, 112.0, 'bright', 'rings', s_reveal, 0.05),
    (112.0, 114.6, 'dark', 'bands', s_q1, 0.05),
    (114.6, 117.9, 'bright', 'stripes', s_q2, 0.05),
    (117.9, 120.0, 'black', None, s_credits, 0.0),
]
CUTS = [b[0] for b in B[1:]]
HITS = [wt('Bruch'), wt('2016'), wt('Kontroverse') - 0.1, wt('gesichert'), wt('wenig'), wt('44'), 108.4]


# ----------------------------------------------------------------------------- Post
_scan = np.ones((H, 1, 1), np.float32); _scan[::4] = 0.86; _scan[1::4] = 0.94
_vig = (1 - 0.55 * np.clip(np.sqrt(((_XX - W / 2) / W) ** 2 * 1.4 + ((_YY - H / 2) / H) ** 2 * 1.1) - 0.2, 0, 1) ** 1.6)[..., None]


def post(img, t):
    a = np.asarray(img.convert('RGB')).astype(np.float32)
    # Glitch an Schnitten
    g = max([clamp(1 - (t - c) / 0.16) for c in CUTS if 0 <= t - c < 0.16] + [0])
    rng = np.random.default_rng(int(t * FPS) + 99)
    if rng.random() < 0.025: g = max(g, 0.35)  # seltene Mikro-Störung
    if g > 0:
        off = int(14 * g + 2)
        a[..., 0] = np.roll(a[..., 0], off, axis=1); a[..., 2] = np.roll(a[..., 2], -off, axis=1)
        for _ in range(int(3 + 6 * g)):
            y = rng.integers(0, H - 60); h = rng.integers(8, 70); s = int(rng.integers(-80, 80) * g)
            a[y:y + h] = np.roll(a[y:y + h], s, axis=1)
        a = a * (1 + 0.5 * g)
    # Lichtreflex: diagonale Bahn alle ~7 s
    ph = (t % 7.0) / 7.0
    if ph < 0.35:
        pos = lerp(-600, W + 1400, ph / 0.35)
        band = np.exp(-(((_XX[::4, ::4] + _YY[::4, ::4] * 0.45) - pos) / 120) ** 2)
        band = np.asarray(Image.fromarray((band * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR)).astype(np.float32)[..., None] / 255
        a = a + band * np.array([60, 30, 28]) * 0.55
    # Treffer: kurzer heller Puls
    hp = max([clamp(1 - (t - h) / 0.25) for h in HITS if 0 <= t - h < 0.25] + [0])
    if hp: a = a * (1 + 0.35 * hp) + np.array([40, 4, 4]) * hp
    # rollender Scanline-Balken
    yb = int((t * 260) % (H + 400)) - 200
    if 0 < yb < H - 30: a[yb:yb + 30] *= 1.12
    a = a * _scan * _vig
    return np.clip(a, 0, 255).astype(np.uint8)


def frame(t):
    bi = max(i for i, b in enumerate(B) if t >= b[0] - 1e-6)
    t0, t1, kind, motif, fn, push = B[bi]
    lt = t - t0
    pulse = 0.5 * max(0, math.sin(t * math.pi * 2 * 1.5)) ** 8 if kind == 'bright' else 0  # 90 bpm Puls
    c = bg(kind, t, motif, pulse)
    fn(c, lt, t1 - t0)
    # Kamera: langsamer Push + Punch bei Treffern + leichtes Handkamera-Zittern
    hp = max([clamp(1 - (t - h) / 0.35) for h in HITS if 0 <= t - h < 0.35] + [0])
    z = 1.0 + push * ease_in_out(lt / max(0.1, t1 - t0)) + 0.05 * hp ** 2
    sx = math.sin(t * 1.7) * 3 + math.sin(t * 3.1) * 2 + (np.random.default_rng(int(t * FPS)).random() - 0.5) * 14 * hp
    sy = math.cos(t * 1.3) * 3
    z = max(z, 1.015)
    if True:
        cw, ch = W / z, H / z
        x0 = clamp((W - cw) / 2 + sx, 0, W - cw); y0 = clamp((H - ch) / 2 + sy, 0, H - ch)
        c = c.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + cw, y0 + ch))
    return post(c, t)


def render_chunk(args):
    i0, i1, path = args
    if os.path.exists(path) and os.path.exists(path + '.ok'): return path
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                          '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', path],
                         stdin=subprocess.PIPE)
    for i in range(i0, i1): p.stdin.write(frame(i / FPS).tobytes())
    p.stdin.close(); p.wait(); open(path + '.ok', 'w').close()
    return path


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--stills'); ap.add_argument('--workers', type=int, default=4)
    ap.add_argument('--start', type=float, default=0); ap.add_argument('--end', type=float, default=DUR)
    a = ap.parse_args()
    R = os.path.join(HERE, 'roh'); os.makedirs(os.path.join(R, 'stills'), exist_ok=True); os.makedirs(os.path.join(R, 'seg'), exist_ok=True)
    if a.stills:
        for s in a.stills.split(','):
            Image.fromarray(frame(float(s))).save(os.path.join(R, 'stills', f'{float(s):06.2f}.png')); print('still', s)
        sys.exit()
    from multiprocessing import Pool
    n0, n1 = int(a.start * FPS), int(a.end * FPS); step = 90
    jobs = [(i, min(i + step, n1), os.path.join(R, 'seg', f'seg_{i:05d}.mp4')) for i in range(n0, n1, step)]
    with Pool(a.workers) as pool:
        for k, pth in enumerate(pool.imap(render_chunk, jobs)): print(f'{k + 1}/{len(jobs)}', flush=True)
    with open(os.path.join(R, 'seg', 'list.txt'), 'w') as f:
        for j in jobs: f.write(f"file '{os.path.basename(j[2])}'\n")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', os.path.join(R, 'seg', 'list.txt'), '-c', 'copy',
                    os.path.join(R, 'video_stumm.mp4')], check=True)
    print('fertig: roh/video_stumm.mp4')

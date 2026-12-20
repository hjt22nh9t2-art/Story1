"""Motion-Graphics-Renderer – Mini-Doku „Angela Merkel“ (1080x1920, 30 fps, max. 65 s).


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
    im = text_img(s, 'bx', min(40, fit_size([s], 'bx', 40, 900 - len(s) * 3)), fg, 3)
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



# ----------------------------------------------------------------------------- Fotos (Originalmaterial)
# Manifest: assets/fotos/fotos.json  ->  slot: {datei, nachweis, jahr, fokus:[x,y], archiv:bool}
_FM = os.path.join(A, 'fotos', 'fotos.json')
FOTOS = json.load(open(_FM)) if os.path.exists(_FM) else {}


def has(slot):
    f = FOTOS.get(slot)
    return bool(f) and os.path.exists(os.path.join(A, 'fotos', f['datei']))


@lru_cache(maxsize=24)
def foto_full(slot, w=1300, h=2310):
    """Duotone, formatfüllend (für Ken-Burns), mit Fokuspunkt."""
    f = FOTOS[slot]; p = os.path.join(A, 'fotos', f['datei'])
    im = Image.open(p).convert('L')
    fx, fy = f.get('fokus', [0.5, 0.35])
    im = ImageOps.fit(im, (w, h), Image.LANCZOS, centering=(fx, fy))
    im = ImageOps.autocontrast(im, cutoff=1)
    a = np.asarray(im).astype(np.float32) / 255
    if f.get('archiv'):  # Archivlook: weicher, kontrastärmer
        a = 0.08 + a * 0.86
    lo, mid, top = np.array([5, 2, 3]), np.array([235, 30, 32]), np.array([255, 228, 222])
    out = np.where(a[..., None] < 0.68, lo + (mid - lo) * (a[..., None] / 0.68) ** 1.15, mid + (top - mid) * ((a[..., None] - 0.68) / 0.32))
    return Image.fromarray(out.astype(np.uint8)).convert('RGBA')


@lru_cache(maxsize=24)
def foto_card(slot, maxw=900, maxh=1000):
    """Duotone-Abzug im Originalformat mit weißem Rand (für Querformate)."""
    f = FOTOS[slot]; im = Image.open(os.path.join(A, 'fotos', f['datei'])).convert('L')
    im.thumbnail((maxw, maxh), Image.LANCZOS); im = ImageOps.autocontrast(im, cutoff=1)
    a = np.asarray(im).astype(np.float32) / 255
    lo, mid, top = np.array([5, 2, 3]), np.array([235, 30, 32]), np.array([255, 228, 222])
    out = np.where(a[..., None] < 0.68, lo + (mid - lo) * (a[..., None] / 0.68), mid + (top - mid) * ((a[..., None] - 0.68) / 0.32))
    ph = Image.fromarray(out.astype(np.uint8)).convert('RGBA')
    b = 18; card = Image.new('RGBA', (ph.width + 2 * b, ph.height + 2 * b), (236, 228, 222, 255)); card.alpha_composite(ph, (b, b))
    return card


@lru_cache(maxsize=24)
def foto_blur(slot):
    return foto_full(slot, 540, 960).filter(ImageFilter.GaussianBlur(14)).resize((W + 160, H + 280), Image.BILINEAR)


def credit(c, slot, t, t0=0.3, y=1755):
    if not has(slot): return
    f = FOTOS[slot]; k = clamp((t - t0) / 0.4)
    im = text_img('FOTO: ' + f['nachweis'], 'bm', 27, (230, 215, 215), 1)
    if im.width > 960: im = im.resize((960, int(im.height * 960 / im.width)), Image.LANCZOS)
    paste_c(c, im, W / 2, y, 0.85 * k)


def foto(c, t, slot, d, mode=None, z0=1.0, z1=1.12, pan=(0, -40), dark=0.35, stamp=None, card_y=None):
    """Foto-Ebene mit Parallax: Hintergrund (Blur, langsam) – Foto (Ken Burns) – Licht/Staub (schnell)."""
    if not has(slot): return False
    f = FOTOS[slot]; mode = mode or f.get('modus', 'full'); k = clamp(t / max(d, 0.1))
    if mode == 'full':
        im = foto_full(slot); z = lerp(z0, z1, ease_in_out(k))
        cw, ch = W / z, H / z; cx = (im.width - cw) / 2 + pan[0] * k; cy = (im.height - ch) / 2 + pan[1] * k
        cx = clamp(cx, 0, im.width - cw); cy = clamp(cy, 0, im.height - ch)
        fr = im.resize((W, H), Image.BILINEAR, box=(cx, cy, cx + cw, cy + ch))
        c.alpha_composite(fr)
    else:  # 'card': Hintergrund weich, Abzug schwebt (Parallax)
        bgi = foto_blur(slot); ox = -80 + 60 * k; oy = -140 + 90 * k
        c.alpha_composite(bgi, (int(ox), int(oy)))
        c.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, 120)))
        card = foto_card(slot); rot = lerp(-3.0, -1.2, ease_out(k))
        cr = card.rotate(rot, expand=True, resample=Image.BICUBIC)
        sh = Image.new('RGBA', cr.size, (0, 0, 0, 0)); sh.putalpha(cr.getchannel('A').point(lambda v: int(v * 0.6)))
        cy0 = card_y or f.get('karte_y', 1180)
        paste_c(c, sh.filter(ImageFilter.GaussianBlur(18)), W / 2 + 22, cy0 + 30, 1, lerp(z0, z1 * 0.97, k))
        paste_c(c, cr, W / 2, cy0 - 20 * k + (1 - ease_out(t / 0.5)) * 120, clamp(t * 4), lerp(z0, z1 * 0.97, k))
    # Lesbarkeit: Verläufe oben/unten
    g = _grad(dark); c.alpha_composite(g)
    if f.get('archiv'):
        a2 = text_img('ARCHIV · ' + str(f.get('jahr', '')), 'mono', 30, (255, 220, 215)); paste_c(c, a2, 120 + a2.width / 2 - 40, 250, 0.8)
    if stamp: tag(c, stamp, t, 0.2, W / 2, 1640, 'black')
    credit(c, slot, t)
    return True


@lru_cache(maxsize=4)
def _grad(dark):
    y = np.linspace(0, 1, H)[:, None]
    a = np.clip(np.maximum((0.42 - y) / 0.42, (y - 0.62) / 0.38), 0, 1) ** 1.3 * 235 * (0.6 + dark)
    a = np.clip(a + 255 * dark * 0.35, 0, 255)
    g = np.zeros((H, W, 4), np.uint8); g[..., :3] = (6, 2, 3); g[..., 3] = np.broadcast_to(a, (H, W)).astype(np.uint8)
    return Image.fromarray(g, 'RGBA')


def dust(c, t, n=40, seed=1):
    rng = np.random.default_rng(seed); d = ImageDraw.Draw(c)
    for i in range(n):
        x = (rng.random() * W + t * (30 + rng.random() * 60)) % W; y = (rng.random() * H - t * (20 + rng.random() * 50)) % H
        r = 1 + rng.random() * 2.5; a = int(60 + 120 * rng.random())
        d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 190, 180, a))


# ----------------------------------------------------------------------------- Karte
@lru_cache(maxsize=1)
def de_shape():
    d = json.load(open(os.path.join(A, 'geo', 'bundeslaender.geo.json'))); out = {}
    for f in d['features']:
        g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        out[f['properties']['name']] = [np.array(p[0]) for p in polys]
    return out


def geo(lon, lat, cx, cy, s, lon0=10.4, lat0=51.2):
    return cx + (lon - lon0) * s * math.cos(math.radians(51.2)), cy - (lat - lat0) * s


DDR = {'Brandenburg', 'Mecklenburg-Vorpommern', 'Sachsen', 'Sachsen-Anhalt', 'Thüringen', 'Berlin'}


# ----------------------------------------------------------------------------- Szenen
T = json.load(open(os.path.join(HERE, 'timing.json')))
WT = [(w['text'], w['s'], w['e']) for w in T['woerter']]
def wt(word, after=0.0):
    for txt, s, e in WT:
        if s >= after - 0.01 and txt.strip('.,?:„“').lower().startswith(word.lower()): return s
    raise KeyError(word)


def newspaper(c, t, hl=None, scroll=0.0):
    """Generische Zeitungsseite (ohne Titelkopf/Marke einer echten Zeitung)."""
    w, h = 980, 1500
    p = Image.new('RGBA', (w, h), (226, 216, 206, 255)); d = ImageDraw.Draw(p)
    rng = np.random.default_rng(1999)
    d.rectangle((50, 60, w - 50, 66), fill=(30, 20, 20)); d.text((50, 80), '22. DEZEMBER 1999', font=font('mono', 30), fill=(40, 25, 25))
    d.rectangle((50, 130, w - 50, 133), fill=(30, 20, 20))
    for col in range(3):
        x0 = 50 + col * 300
        for i in range(36):
            y = 170 + i * 36; ww = 250 if rng.random() > 0.12 else 120 + rng.random() * 100
            d.rectangle((x0, y, x0 + ww, y + 14), fill=(120, 105, 100))
    if hl is not None:
        y = 170 + 14 * 36; k = clamp(hl)
        d.rectangle((350, y - 8, 350 + 560 * k, y + 22), fill=(255, 40, 40, 255))
    p = p.rotate(-4, expand=True, resample=Image.BICUBIC)
    paste_c(c, p, W / 2 + 40, 1080 - scroll * 60, 1, 1.0 + scroll * 0.06)
    c.alpha_composite(Image.new('RGBA', (W, H), (40, 0, 4, 120)))


def s_hook1(c, t, d):
    newspaper(c, t, None, t / 2.6)
    c.alpha_composite(_grad(0.25))
    headline(c, ['DEZEMBER', '1999'], t, [0.15, 0.45], 820, WHITE, 230)


def s_hook2(c, t, d):
    newspaper(c, t, (t - 1.2) / 0.8, 1 + t / 3)
    c.alpha_composite(_grad(0.3))
    headline(c, ['EINE FRAU.'], t, 0.1, 520, WHITE, 190)
    headline(c, ['EIN ARTIKEL.'], t, wt('Zeitungsartikel') - 2.6 - 0.2, 700, RED2, 190)


def s_hook3(c, t, d):
    if not foto(c, t, 'kohl', d, z1=1.1):
        newspaper(c, t, 1.0, 2.0 + t / 3); c.alpha_composite(_grad(0.5))
        ghost = text_img('KOHL', 'anton', 560, (255, 255, 255)); paste_c(c, ghost, W / 2, 1250, 0.13 * clamp(t * 3), 1 + t * 0.02)
    headline(c, ['GEGEN DEN MANN,', 'DER SIE GROSS', 'GEMACHT HAT'], t, [0.85, 1.6, 2.0], 560, WHITE, 165)
    tag(c, 'HELMUT KOHL · KANZLER 1982–1998', t, 1.2, W / 2, 1600, 'white')


def s_title(c, t, d):
    foto(c, t, 'jung', d + 3.7, z0=1.0, z1=1.04, pan=(0, 30), dark=0.45, card_y=1320)
    k = ease_out(t / 0.35)
    for i, a in enumerate([60, 255]):
        off = (1 - i) * 30 * (1 - k)
        paste_c(c, text_img('ANGELA', 'anton', 250, WHITE if i else RED2), W / 2 - off, 560, clamp(t * 5) * a / 255)
        paste_c(c, text_img('MERKEL', 'anton', 250, WHITE if i else RED2), W / 2 + off, 800, clamp(t * 5) * a / 255)


def s_map(c, t, d):
    shp = de_shape(); s = 150 + t * 12; cx, cy = W / 2 - 30, 1130
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
    for name, polys in shp.items():
        for p in polys:
            pts = [geo(x, y, cx, cy, s) for x, y in p[::3]]
            if len(pts) < 3: continue
            east = name in DDR
            dl.polygon(pts, fill=(140, 8, 12, int(170 * clamp((t - 0.6) / 0.5))) if east else (40, 12, 14, 150), outline=(255, 70, 60, 200) if east else (120, 40, 42, 200))
    glow = lay.filter(ImageFilter.GaussianBlur(8)); c.alpha_composite(glow); c.alpha_composite(lay)
    hx, hy = geo(9.99, 53.55, cx, cy, s); tx, ty = geo(13.50, 53.12, cx, cy, s)
    dd = ImageDraw.Draw(c)
    dd.ellipse((hx - 12, hy - 12, hx + 12, hy + 12), fill=WHITE)
    paste_c(c, text_img('HAMBURG', 'anton', 64, WHITE), hx - 20, hy - 60, 1)
    paste_c(c, text_img('GEBOREN 1954', 'bx', 38, RED2, 2), hx - 10, hy + 42, clamp(t * 3))
    k = ease_in_out((t - 0.7) / 0.9)
    if k > 0:
        mx, my = (hx + tx) / 2, min(hy, ty) - 120
        pts = [((1 - u) ** 2 * hx + 2 * (1 - u) * u * mx + u * u * tx, (1 - u) ** 2 * hy + 2 * (1 - u) * u * my + u * u * ty) for u in np.linspace(0, k, 40)]
        dd.line(pts, fill=WHITE, width=5)
    if t > 1.5:
        dd.ellipse((tx - 12, ty - 12, tx + 12, ty + 12), fill=WHITE)
        paste_c(c, text_img('TEMPLIN', 'anton', 64, WHITE), tx - 40, ty + 62, clamp((t - 1.5) * 4))
        paste_c(c, text_img('AUFGEWACHSEN IN DER DDR', 'bx', 38, BLACK, 2), tx - 120, ty + 120, clamp((t - 1.6) * 4))
    tag(c, 'HERKUNFT', t, 0.0, W / 2, 420, 'red')
    source(c, 'Kartengrundlage: deutschlandGeoJSON · DDR-Gebiet vereinfacht', t, 0.5)


def s_physik(c, t, d):
    T0 = wt('Promovierte') - 0.3
    foto(c, t, 'jung', d, z0=1.04, z1=1.12, pan=(-30, -50), dark=0.4, card_y=1010)
    tag(c, '1990 · STELLV. REGIERUNGSSPRECHERIN DER DDR', t, 0.2, W / 2, 1330, 'white')
    headline(c, ['PROMOVIERTE', 'PHYSIKERIN'], t, [0.25, 0.45], 470, WHITE, 165)
    t2 = wt('Erst') - T0
    if t > t2 - 0.1:
        headline(c, ['ERST MIT 35'], t, t2, 1480, RED2, 190)
        sub(c, 'IN DIE POLITIK · 1989', t, wt('Politik') - T0 - 0.2, 1610, WHITE, 58)


def s_kohl(c, t, d):
    T0 = wt('Helmut') - 0.15
    if not foto(c, t, 'ministerin', d, z1=1.1, dark=0.35, stamp='1991 · BUNDESMINISTERIN FÜR FRAUEN UND JUGEND'):
        c.alpha_composite(bg('dark', t, 'bands'))
        paste_c(c, text_img('1991', 'anton', 500, (150, 8, 12)), W / 2, 820, 0.5 * clamp(t * 3), 1 + t * 0.02)
        tag(c, 'JANUAR 1991 · BUNDESMINISTERIN FÜR FRAUEN UND JUGEND', t, 0.6, W / 2, 1640, 'white')
    headline(c, ['KOHL MACHT SIE', 'ZUR MINISTERIN'], t, [0.1, 0.4], 470, WHITE, 165)
    t2 = wt('Kohls') - T0 - 0.2
    if t > t2:
        tag(c, 'IHR SPITZNAME', t, t2 - 0.1, W / 2, 1060, 'red')
        headline(c, ['„KOHLS MÄDCHEN“'], t, t2, 1200, WHITE, 170)


def s_affaere(c, t, d):
    T0 = wt('Doch') - 0.15
    if not foto(c, t, 'cdu1999', d, z1=1.08, dark=0.55):
        newspaper(c, t, 1, 2)
    tag(c, 'CDU-SPENDENAFFÄRE', t, 0.0, W / 2, 380, 'red')
    t2 = wt('Partei', 22) - T0 - 0.25
    headline(c, ['„DIE PARTEI', 'MUSS LAUFEN', 'LERNEN.“'], t, [t2, t2 + 0.35, t2 + 0.75], 820, WHITE, 200)
    sub(c, 'ANGELA MERKEL IN DER FAZ · 22.12.1999', t, t2 + 0.9, 1130, RED2, 46)
    source(c, 'Gastbeitrag, Frankfurter Allgemeine Zeitung, 22.12.1999, S. 2', t, t2 + 1.0, 1690)


def s_chefin(c, t, d):
    if not foto(c, t, 'chefin', d, z1=1.1, dark=0.4):
        c.alpha_composite(bg('bright', t, 'stripes'))
    headline(c, ['WENIGE MONATE', 'SPÄTER'], t, [0.0, 0.2], 520, WHITE, 150)
    headline(c, ['CDU-CHEFIN'], t, wt('CDU-Chefin') - wt('Wenige') + 0.05, 1000, RED2, 230)
    sub(c, 'APRIL 2000 · PARTEITAG IN ESSEN', t, 1.6, 1140, WHITE, 52)


def s_kanzlerin(c, t, d):
    T0 = wt('2005') - 0.2
    big = text_img('2005', 'anton', 520, (255, 255, 255)); paste_c(c, big, W / 2, 700, clamp(t * 4) * (1 - clamp((t - 1.0) / 0.5) * 0.75), lerp(1.25, 1.0, ease_out(t / 0.5)))
    if t > 1.0:
        if foto(c, t - 1.0, 'kanzlerin', d - 1.0, z1=1.08, dark=0.42, stamp='22.11.2005 · VEREIDIGUNG IM BUNDESTAG' if FOTOS.get('kanzlerin', {}).get('vereidigung') else None):
            pass
        paste_c(c, big, W / 2, 560, 0.25)
    headline(c, ['DIE ERSTE', 'BUNDESKANZLERIN'], t, [wt('erste') - T0 - 0.2, wt('Bundeskanzlerin') - T0 - 0.2], 1040, WHITE, 175)
    sub(c, 'DEUTSCHLANDS · AB 22. NOVEMBER 2005', t, wt('Deutschlands', 29) - T0, 1200, RED2, 50)


def s_krisen(c, t, d):
    T0 = wt('Ihre') - 0.1
    headline(c, ['IHRE MACHT', 'ZEIGT SICH', 'IN KRISEN'], t, [0.0, 0.25, 0.6], 560, WHITE, 185)
    items = [('2008', 'FINANZKRISE', wt('Finanzkrise') - T0 - 0.15), ('AB 2010', 'EUROKRISE', wt('Eurokrise') - T0 - 0.15)]
    for i, (yr, tx, t0) in enumerate(items):
        k = (t - t0) / 0.3
        if k < 0: continue
        y = 1050 + i * 220
        bx = Image.new('RGBA', (900, 180), (0, 0, 0, 0)); dd = ImageDraw.Draw(bx)
        dd.rectangle((0, 0, 899, 179), fill=(16, 6, 7, 230), outline=RED2, width=4)
        bx.alpha_composite(text_img(yr, 'anton', 96, RED2), (40, 36)); bx.alpha_composite(text_img(tx, 'anton', 110, WHITE), (360 if i == 0 else 420, 28))
        paste_c(c, bx, W / 2 + (1 - ease_out(k)) * 300, y, clamp(k * 2))


def s_atom(c, t, d):
    T0 = wt('Nach', 34) - 0.1
    if not foto(c, t, 'atom', d, z1=1.1, dark=0.5):
        cx, cy, r = W / 2, 1450, 190 * (1 + 0.03 * math.sin(t * 6)); dd = ImageDraw.Draw(c)
        k = ease_out(t / 0.5)
        dd.ellipse((cx - r - 30, cy - r - 30, cx + r + 30, cy + r + 30), outline=(255, 46, 46, int(200 * k)), width=10)
        for a0 in (90, 210, 330):
            dd.pieslice((cx - r, cy - r, cx + r, cy + r), a0 - 30 + t * 20, a0 + 30 + t * 20, fill=(255, 46, 46, int(230 * k)))
        dd.ellipse((cx - 62, cy - 62, cx + 62, cy + 62), fill=(10, 5, 6, 255)); dd.ellipse((cx - 40, cy - 40, cx + 40, cy + 40), fill=(255, 46, 46, int(255 * k)))
    headline(c, ['FUKUSHIMA'], t, 0.1, 560, WHITE, 200)
    sub(c, 'MÄRZ 2011 · REAKTORKATASTROPHE IN JAPAN', t, 0.4, 690, RED2, 46)
    t2 = wt('Atomausstieg') - T0 - 0.2
    headline(c, ['ATOMAUSSTIEG'], t, t2, 1050, WHITE, 190)
    sub(c, 'LETZTE AKW VOM NETZ: APRIL 2023', t, t2 + 0.4, 1190, (235, 210, 210), 46, 'bs', 1)


def s_2015(c, t, d):
    T0 = wt('Und', 36) - 0.1
    if not foto(c, t, 'f2015', d, z0=1.0, z1=1.1, pan=(0, -20), dark=0.65, stamp='27.08.2015 · WESTBALKAN-KONFERENZ ZUR FLÜCHTLINGSLAGE, WIEN'):
        c.alpha_composite(bg('dark', t, 'rings'))
    big = text_img('2015', 'anton', 420, RED2); paste_c(c, big, W / 2, 520, clamp(t * 4) * 0.9, lerp(1.2, 1.0, ease_out(t / 0.4)))
    t2 = wt('wir', 37) - T0 - 0.25
    headline(c, ['„WIR SCHAFFEN', 'DAS.“'], t, [t2, t2 + 0.25], 900, WHITE, 200)
    tag(c, '31.08.2015 · SOMMERPRESSEKONFERENZ', t, t2 + 0.4, W / 2, 1110, 'white')
    t3 = wt('Hunderttausende') - T0 - 0.2
    sub(c, 'HUNDERTTAUSENDE GEFLÜCHTETE KOMMEN', t, t3, 1250, WHITE, 58)
    source(c, 'Rund 890.000 Asylsuchende 2015 (BMI, korrigierte Zahl)', t, t3 + 0.5)


def s_split(c, t, d):
    T0 = wt('Für') - 0.15
    k = ease_out((t - 0.0) / 0.4); dd = ImageDraw.Draw(c)
    dd.rectangle((0, 0, W, H / 2 - 4), fill=(16, 6, 7, 255)); dd.rectangle((0, H / 2 + 4, W, H), fill=(170, 10, 16, 255))
    dd.rectangle((0, H / 2 - 4, W * k, H / 2 + 4), fill=WHITE)
    tag(c, 'PERSPEKTIVE · BEFÜRWORTER', t, 0.05, W / 2, 520, 'white')
    headline(c, ['HUMANITÄT'], t, wt('Humanität') - T0 - 0.2, 680, WHITE, 210)
    t2 = wt('anderen', 42) - T0 - 0.2
    tag(c, 'PERSPEKTIVE · KRITIKER', t, t2, W / 2, 1220, 'black')
    headline(c, ['KONTROLL-', 'VERLUST'], t, [wt('Kontrollverlust') - T0 - 0.2, wt('Kontrollverlust') - T0], 1420, BLACK, 210)


def s_16(c, t, d):
    T0 = wt('Nach', 44) - 0.1
    headline(c, ['16 JAHRE'], t, 0.0, 450, WHITE, 230)
    sub(c, 'IM AMT · 22.11.2005 – 08.12.2021', t, 0.3, 590, RED2, 48)
    v = int(5860 * ease_out((t - 0.4) / 1.6)) if t > 0.4 else 0
    dd = ImageDraw.Draw(c); x0, w0 = 120, 840
    bars = [('MERKEL', 5860, WHITE, 0.4), ('KOHL', 5869, (150, 120, 120), 1.6)]
    t2 = wt('Kohls', 45) - T0 - 0.2
    for i, (n, val, col, t0) in enumerate(bars):
        if i == 1 and t < t2: continue
        tt0 = t0 if i == 0 else t2
        kk = ease_out((t - tt0) / 1.2); y = 900 + i * 260
        dd.rectangle((x0, y, x0 + w0 * val / 5870 * kk, y + 110), fill=col)
        paste_c(c, text_img(n, 'bx', 52, WHITE, 3), x0 + 80, y - 40, 1)
        num = f'{int(val * kk):,}'.replace(',', '.') + ' TAGE'
        paste_c(c, text_img(num, 'anton', 74, BLACK if i == 0 else WHITE), x0 + 220, y + 56, 1 if kk > 0.2 else 0)
    if t > t2 + 1.0:
        headline(c, ['REKORD UM WENIGE', 'TAGE VERPASST'], t, t2 + 1.0, 1440, RED2, 140)
    source(c, 'Kohl: 5.869 bzw. 5.870 Tage, je nach Zählweise', t, t2 + 0.6)


def s_erbe(c, t, d):
    T0 = wt('Ihr', 48) - 0.1
    if not foto(c, t, 'putin', d, z0=1.0, z1=1.06, dark=0.5):
        c.alpha_composite(bg('black', t, 'bands'))
    headline(c, ['IHR ERBE'], t, 0.0, 330, WHITE, 190)
    sub(c, 'BLEIBT UMSTRITTEN', t, wt('umstritten') - T0 - 0.1, 450, RED2, 56)
    t1 = wt('Stabilität', 49) - T0 - 0.15
    tag(c, 'BILANZ · BEFÜRWORTER', t, t1, W / 2, 575, 'white')
    headline(c, ['STABILITÄT IN EUROPA'], t, t1 + 0.1, 675, WHITE, 120)
    t2 = wt('aber', 51) - T0 - 0.1
    tag(c, 'BILANZ · KRITIKER', t, t2, W / 2, 800, 'red')
    headline(c, ['ABHÄNGIGKEIT VON', 'RUSSISCHEM GAS'], t, [t2 + 0.3, t2 + 0.8], 955, WHITE, 120)
    if has('putin'): tag(c, FOTOS['putin'].get('zeile', 'MIT WLADIMIR PUTIN'), t, 0.4, W / 2, 1700, 'black')


def s_q1(c, t, d):
    if not foto(c, t, 'spaet', d + 4, z0=1.04, z1=1.14, pan=(0, -30), dark=0.4):
        paste_c(c, text_img('2005–2021', 'anton', 210, (140, 8, 12)), W / 2, 700, 0.7 * clamp(t * 3), 1 + t * 0.02)
    headline(c, ['GARANTIN DER', 'STABILITÄT?'], t, [wt('Garantin') - wt('War') + 0.1, wt('Stabilität', 55) - wt('War')], 1130, WHITE, 200)


def s_q2(c, t, d):
    headline(c, ['ODER PROBLEME,', 'DIE DEUTSCHLAND', 'BIS HEUTE', 'BESCHÄFTIGEN?'], t,
             [0.0, wt('Deutschland', 58) - wt('oder', 56) - 0.2, wt('bis', 58) - wt('oder', 56) - 0.2, wt('beschäftigen') - wt('oder', 56) - 0.2], 900, BLACK, 175)


def s_end(c, t, d):
    headline(c, ['ANGELA MERKEL'], t, 0.0, 760, WHITE, 150, pop=False)
    sub(c, 'BUNDESKANZLERIN 2005 – 2021', t, 0.05, 870, RED2, 52)
    for i, l in enumerate(['Quellen & Bildnachweise in der Beschreibung', 'Fotos: Wikimedia Commons (CC-Lizenzen, Urheber im Bild)', 'Sprecherstimme KI-generiert']):
        paste_c(c, text_img(l, 'bs', 36, (225, 210, 210), 1), W / 2, 1010 + i * 56, clamp((t - 0.15 - i * 0.05) * 4))


def b_(a, b): return (a, b)


E = T['dauer_stimme']
B = [
    (0.0, 2.6, 'dark', None, s_hook1, 0.04),
    (2.6, 5.6, 'dark', None, s_hook2, 0.04),
    (5.6, 8.75, 'black', None, s_hook3, 0.05),
    (8.75, 9.85, 'black', None, s_title, 0.03),
    (9.85, 12.35, 'black', None, s_map, 0.02),
    (12.35, 16.7, 'black', None, s_physik, 0.03),
    (16.7, 20.75, 'black', None, s_kohl, 0.03),
    (20.75, 24.4, 'black', None, s_affaere, 0.03),
    (24.4, 27.1, 'bright', 'stripes', s_chefin, 0.04),
    (27.1, 30.4, 'black', None, s_kanzlerin, 0.03),
    (30.4, 34.3, 'dark', 'bands', s_krisen, 0.03),
    (34.3, 36.65, 'black', None, s_atom, 0.04),
    (36.65, 41.0, 'black', None, s_2015, 0.03),
    (41.0, 44.0, 'black', None, s_split, 0.03),
    (44.0, 48.1, 'dark', 'bands', s_16, 0.03),
    (48.1, 53.75, 'black', None, s_erbe, 0.03),
    (53.75, 56.35, 'black', None, s_q1, 0.03),
    (56.35, E + 0.4, 'bright', 'stripes', s_q2, 0.05),
    (E + 0.4, E + 2.6, 'black', None, s_end, 0.0),
]
DUR = round(E + 2.6, 2)
CUTS = [b[0] for b in B[1:]]
HITS = [0.3, wt('Zeitungsartikel'), wt('Angela') - 0.1, wt('Kohls'), wt('laufen'), wt('2005'), wt('schaffen'), wt('Kontrollverlust'), wt('Gas'), B[-2][0]]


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


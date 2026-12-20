"""Motion-Graphics-Renderer – Mini-Doku „Rocky Balboa“ (1080x1920, 30 fps, max. 65 s).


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
    a = np.clip(np.maximum((0.16 - y) / 0.16 * 0.7, (y - 0.42) / 0.40), 0, 1) ** 1.2 * 245 * (0.55 + dark)
    a = np.clip(a + 255 * dark * 0.22, 0, 255)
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



# ----------------------------------------------------------------------------- Grafik-Bausteine (eigene Motion Graphics)
BOARD = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]


@lru_cache(maxsize=4)
def board_img(r=420):
    """Stilisierte Dartscheibe im Rot-Schwarz-Look (kein Markenlogo)."""
    s = 2 * r + 40; im = Image.new('RGBA', (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = s / 2
    rings = [(1.0, 'num'), (0.80, 'dbl'), (0.75, 'sgl'), (0.50, 'trb'), (0.45, 'sgl')]
    d.ellipse((c - r, c - r, c + r, c + r), fill=(14, 8, 9, 255))
    for frac, kind in rings[1:]:
        rr = r * frac
        for i in range(20):
            a0 = -90 - 9 + i * 18
            if kind == 'sgl': col = (22, 12, 13, 255) if i % 2 == 0 else (190, 170, 160, 255)
            else: col = (226, 20, 26, 255) if i % 2 == 0 else (240, 232, 226, 255)
            d.pieslice((c - rr, c - rr, c + rr, c + rr), a0, a0 + 18, fill=col, outline=(120, 110, 110, 255))
    for rr, col in ((r * 0.10, (240, 232, 226, 255)), (r * 0.045, (226, 20, 26, 255))):
        d.ellipse((c - rr, c - rr, c + rr, c + rr), fill=col, outline=(120, 110, 110, 255))
    f = font('bx', int(r * 0.11))
    for i, n in enumerate(BOARD):
        a = math.radians(-90 + i * 18); x, y = c + math.cos(a) * r * 0.9, c + math.sin(a) * r * 0.9
        l, t_, rr_, b = f.getbbox(str(n)); d.text((x - (rr_ - l) / 2 - l, y - (b - t_) / 2 - t_), str(n), font=f, fill=WHITE)
    return im


def seg_pos(num, ring, r, cx, cy):
    """Bildschirmposition eines Felds (ring: 'T','D','S','B')."""
    i = BOARD.index(num); a = math.radians(-90 + i * 18)
    rr = {'T': 0.475, 'D': 0.775, 'S': 0.62, 'B': 0.0}[ring] * r
    return cx + math.cos(a) * rr, cy + math.sin(a) * rr


def board(c, t, cx, cy, r=420, rot=0.0, alpha=1.0, scale=1.0):
    im = board_img(r)
    if rot: im = im.rotate(rot, resample=Image.BICUBIC)
    paste_c(c, im, cx, cy, alpha, scale)


def dart_hit(c, x, y, k, size=1.0):
    """Einschlag: Pfeil-Silhouette + Ring."""
    if k <= 0: return
    d = ImageDraw.Draw(c); kk = ease_out(k)
    rr = 10 + 50 * (1 - kk)
    d.ellipse((x - rr, y - rr, x + rr, y + rr), outline=(255, 255, 255, int(255 * (1 - clamp(k - 0.3)))), width=4)
    L = 110 * size * kk
    d.line((x, y, x + L * 0.55, y - L), fill=(250, 240, 235, 255), width=int(9 * size))
    d.polygon([(x + L * 0.55 - 18 * size, y - L - 6), (x + L * 0.55 + 24 * size, y - L - 30 * size), (x + L * 0.55 + 6, y - L + 20 * size)], fill=(226, 20, 26, 255))
    d.ellipse((x - 7, y - 7, x + 7, y + 7), fill=(255, 255, 255, 255))


def kilns(c, t, y=1500, alpha=1.0):
    """Flaschenöfen (Bottle Kilns) – Silhouetten als Symbol der Keramikstadt Stoke-on-Trent."""
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for i, (x, s) in enumerate([(170, 1.0), (430, 1.35), (720, 1.1), (960, 0.85)]):
        h = 430 * s; w = 230 * s; neck = 60 * s
        pts = [(x - w / 2, y), (x - w / 2 * 0.95, y - h * 0.35), (x - neck, y - h * 0.85), (x - neck * 0.8, y - h),
               (x + neck * 0.8, y - h), (x + neck, y - h * 0.85), (x + w / 2 * 0.95, y - h * 0.35), (x + w / 2, y)]
        d.polygon(pts, fill=(12, 4, 5, 255))
        for j in range(3):  # Rauch
            ph = (t * 0.35 + j / 3 + i * 0.17) % 1.0
            rr = 30 * s + ph * 90 * s; yy = y - h - ph * 360
            d.ellipse((x - rr + ph * 60, yy - rr, x + rr + ph * 60, yy + rr), fill=(60, 10, 12, int(120 * (1 - ph))))
    d.rectangle((0, y, W, H), fill=(12, 4, 5, 255))
    lay = lay.filter(ImageFilter.GaussianBlur(1))
    paste_c(c, lay, W / 2, H / 2, alpha)


def scoreboard(c, t, cy, l, r, sl, sr, k):
    """Anzeigetafel Sätze."""
    if k <= 0: return
    bx = Image.new('RGBA', (960, 300), (0, 0, 0, 0)); d = ImageDraw.Draw(bx)
    d.rectangle((0, 0, 959, 299), fill=(12, 6, 7, 235), outline=RED2, width=5)
    d.line((480, 30, 480, 270), fill=(90, 40, 40, 255), width=3)
    bx.alpha_composite(text_img(l, 'bx', 50, WHITE, 3), (40, 30)); bx.alpha_composite(text_img(r, 'bx', 50, (200, 180, 180), 3), (520, 30))
    for x, v, col in ((240, sl, RED2), (720, sr, WHITE)):
        im = text_img(str(v), 'anton', 170, col); bx.alpha_composite(im, (int(x - im.width / 2), 95))
    paste_c(c, bx, W / 2, cy + (1 - ease_out(k)) * 80, clamp(k * 2))


def tally(c, t, t0, n, cy, labels, cols=4):
    """n Kästchen nacheinander füllen (z. B. WM-Titel in Folge)."""
    bw, bh, gap = 200, 120, 22; x0 = W / 2 - (cols * bw + (cols - 1) * gap) / 2
    d = ImageDraw.Draw(c)
    for i in range(n):
        k = (t - t0 - i * 0.09) / 0.2
        if k < 0: continue
        col, row = i % cols, i // cols
        x = x0 + col * (bw + gap); y = cy + row * (bh + gap)
        d.rectangle((x, y, x + bw, y + bh), fill=(226, 20, 26, int(235 * clamp(k))), outline=WHITE, width=3)
        im = text_img(labels[i], 'anton', 64, WHITE); paste_c(c, im, x + bw / 2, y + bh / 2, clamp(k), lerp(1.4, 1, ease_out(k)))


# ----------------------------------------------------------------------------- Szenen
def foto_box(c, t, slot, d, y0, h, z0=1.0, z1=1.08, pan=(0, -20)):
    """Foto in einem waagrechten Streifen (für Split-Screens), Ken Burns."""
    if not has(slot): return False
    im = foto_full(slot, 1180, int(h * 1.1)); k = clamp(t / max(d, 0.1)); z = lerp(z0, z1, ease_in_out(k))
    cw, ch = W / z, h / z; cx = (im.width - cw) / 2 + pan[0] * k; cy = (im.height - ch) / 2 + pan[1] * k
    cx = clamp(cx, 0, im.width - cw); cy = clamp(cy, 0, im.height - ch)
    fr = im.resize((W, h), Image.BILINEAR, box=(cx, cy, cx + cw, cy + ch))
    c.alpha_composite(fr, (0, int(y0)))
    return True


def credit_at(c, slot, t, y):
    if not has(slot): return
    im = text_img('FOTO: ' + FOTOS[slot]['nachweis'], 'bm', 25, (230, 215, 215), 1)
    paste_c(c, im, W / 2, y, 0.85 * clamp((t - 0.3) / 0.4))


def stamp_of(slot, fallback=''):
    return FOTOS.get(slot, {}).get('zeile', fallback) if has(slot) else fallback


def flash(c, t, t0, dur=0.12, a=150):
    k = (t - t0) / dur
    if 0 <= k < 1: c.alpha_composite(Image.new('RGBA', (W, H), (255, 240, 235, int(a * (1 - k)))))


# ----------------------------------------------------------------------------- Szenen
def s_hook(c, t, d):
    if not foto(c, t, 'steps', d, z0=1.3, z1=1.4, pan=(0, 330), dark=0.45, stamp=stamp_of('steps')):
        c.alpha_composite(bg('dark', t, 'rings'))
    headline(c, ['NOVEMBER 2026'], t, wt('November') - 0.1, 1000, WHITE, 170)
    t2 = wt('570') - 0.2
    if t > t2:
        n = int(570 * ease_out((t - t2) / 0.9))
        paste_c(c, text_img(str(n), 'anton', 260, RED2), W / 2, 1220, clamp((t - t2) * 4))
        sub(c, 'MENSCHEN AUF DEN STUFEN', t, t2 + 0.3, 1390, WHITE, 56)
    t3 = wt('verkleidet') - 0.2
    if t > t3:
        tag(c, 'ALLE ALS ROCKY VERKLEIDET', t, t3, W / 2, 1490, 'red')
        source(c, 'Guinness-Weltrekord, 13.11.2026 · Foto zeigt die Treppe im Juli 2026', t, t3 + 0.3, 1575)


def s_nie(c, t, d):
    T0 = wt('einen') - 0.12
    if not foto(c, t, 'spuren', d, z0=1.05, z1=1.18, pan=(0, -30), dark=0.45, stamp=stamp_of('spuren')):
        c.alpha_composite(bg('dark', t, 'rings'))
    headline(c, ['EIN MANN,', 'DEN ES NIE', 'GEGEBEN HAT'], t, [0.05, wt('nie') - T0 - 0.2, wt('gegeben') - T0 - 0.2], 1180, WHITE, 150)


def s_title(c, t, d):
    if not foto(c, t, 'rocky', d, z0=1.0, z1=1.06, pan=(0, 10), dark=0.4, stamp=stamp_of('rocky')):
        c.alpha_composite(bg('dark', t, 'rings'))
    k = ease_out(t / 0.35)
    for i, a in enumerate([60, 255]):
        off = (1 - i) * 30 * (1 - k)
        paste_c(c, text_img('ROCKY', 'anton', 270, WHITE if i else RED2), W / 2 - off, 1130, clamp(t * 5) * a / 255)
        paste_c(c, text_img('BALBOA', 'anton', 270, WHITE if i else RED2), W / 2 + off, 1380, clamp(t * 5) * a / 255)
    tag(c, 'FIKTIVE FILMFIGUR', t, 0.3, W / 2, 1545, 'white')


def s_stallone(c, t, d):
    T0 = wt('Erfunden') - 0.12
    if not foto(c, t, 'stallone84', d, z0=1.02, z1=1.12, pan=(0, -30), dark=0.5, stamp=stamp_of('stallone84')):
        c.alpha_composite(bg('dark', t, 'rings'))
    sub(c, 'ERFUNDEN VON EINEM SCHAUSPIELER', t, 0.1, 1000, WHITE, 50)
    headline(c, ['1975: KAUM GELD'], t, wt('1975') - T0 - 0.2, 1150, RED2, 150)
    headline(c, ['SYLVESTER', 'STALLONE'], t, [wt('Sylvester') - T0 - 0.2, wt('Stallone') - T0 - 0.15], 1380, WHITE, 165)


def s_wepner(c, t, d):
    T0 = wt('Er', 16) - 0.12
    if not foto(c, t, 'wepner', d, mode='card', z0=1.0, z1=1.05, dark=0.35, stamp=stamp_of('wepner'), card_y=560):
        c.alpha_composite(bg('dark', t, 'rings'))
    tag(c, '24.03.1975 · BOX-WM', t, 0.05, W / 2, 970, 'red')
    headline(c, ['WEPNER GEGEN ALI'], t, [wt('Chuck') - T0 - 0.2], 1120, WHITE, 140)
    t2 = wt('fast', 19) - T0 - 0.2
    headline(c, ['FAST 15 RUNDEN'], t, t2, 1290, RED2, 130)
    source(c, 'Wepner verliert durch technischen K. o. – 19 Sekunden vor Schluss', t, t2 + 0.4, 1420)


def paper(t, k):
    """Eigene Grafik: getippte Drehbuchseite."""
    im = Image.new('RGBA', (620, 800), (236, 228, 222, 255)); d = ImageDraw.Draw(im)
    f = font('mono', 30); fb = font('mono', 44)
    d.text((310, 120), 'ROCKY', font=fb, fill=(20, 10, 10), anchor='mm')
    d.text((310, 175), 'by Sylvester Stallone', font=f, fill=(60, 50, 50), anchor='mm')
    n = int(clamp(k) * 14)
    for i in range(n):
        y = 260 + i * 36; w = 420 + ((i * 37) % 120) - (200 if i % 5 == 4 else 0)
        d.rectangle((70 + (60 if i % 5 == 0 else 0), y, 70 + w, y + 12), fill=(90, 80, 80))
    return im.rotate(-2.5, expand=True, resample=Image.BICUBIC)


def s_skript(c, t, d):
    T0 = wt('Kurz') - 0.12
    c.alpha_composite(bg('dark', t, 'rings'))
    pg = paper(t, t / 1.6)
    paste_c(c, pg, W / 2, 560 - 10 * clamp(t / d), clamp(t * 4), lerp(1.08, 1.0, ease_out(t / 0.5)))
    headline(c, ['DAS DREHBUCH'], t, 0.1, 1080, WHITE, 140)
    t2 = wt('Produzenten') - T0 - 0.2
    if t > t2:
        sub(c, 'PRODUZENTEN WOLLEN ES KAUFEN …', t, t2, 1220, WHITE, 52)
        headline(c, ['OHNE STALLONE?'], t, wt('ohne') - T0 - 0.2, 1340, RED2, 130)
    t3 = wt('lehnt') - T0 - 0.25
    if t > t3:
        st = text_img('ABGELEHNT', 'anton', 150, RED2, 4, stroke=6, stroke_color=RED2)
        box = Image.new('RGBA', (st.width + 60, st.height + 40), (0, 0, 0, 0))
        ImageDraw.Draw(box).rectangle((4, 4, box.width - 5, box.height - 5), outline=RED2, width=10)
        box.alpha_composite(st, (30, 20)); box = box.rotate(12, expand=True, resample=Image.BICUBIC)
        paste_c(c, box, W / 2 + 40, 600, clamp((t - t3) * 6), lerp(1.6, 1.0, ease_out((t - t3) / 0.2)))
    source(c, 'Laut Stallone und Berichten zur Entstehung (u. a. History.com, Smithsonian)', t, 0.6, 1560)


def s_dreh(c, t, d):
    T0 = wt('Gedreht') - 0.12
    if not foto(c, t, 'dreh', d, z0=1.04, z1=1.14, pan=(0, -20), dark=0.55, stamp=stamp_of('dreh')):
        c.alpha_composite(bg('dark', t, 'rings'))
    t1 = wt('achtundzwanzig') - T0 - 0.2
    if t > t1:
        n = int(28 * ease_out((t - t1) / 0.7))
        paste_c(c, text_img(str(n), 'anton', 240, WHITE), W / 2, 1010, clamp((t - t1) * 4))
        sub(c, 'DREHTAGE', t, t1 + 0.2, 1160, RED2, 64)
    t2 = wt('rund') - T0 - 0.2
    if t > t2:
        headline(c, ['≈ 1 MIO. DOLLAR'], t, t2, 1330, WHITE, 140)
        sub(c, 'BUDGET (ANGABEN: CA. 0,96 BIS 1 MIO.)', t, t2 + 0.3, 1460, RED2, 42)


def s_oscar(c, t, d):
    T0 = wt('Rocky', 31) - 0.12
    if not foto(c, t, 'anzeige', d, mode='card', z0=0.86, z1=0.9, dark=0.35, stamp=stamp_of('anzeige'), card_y=560):
        c.alpha_composite(bg('dark', t, 'rings'))
    headline(c, ['ERFOLGREICHSTER', 'FILM VON 1976'], t, [wt('erfolgreichste') - T0 - 0.2, wt('Jahres') - T0 - 0.2], 1120, WHITE, 115)
    t2 = wt('Oscar') - T0 - 0.25
    headline(c, ['OSCAR:', 'BESTER FILM'], t, [t2, t2 + 0.25], 1360, RED2, 125)
    sub(c, '3 OSCARS BEI 10 NOMINIERUNGEN · 28.03.1977', t, t2 + 0.5, 1500, WHITE, 40)


def s_filme(c, t, d):
    T0 = wt('Die', 35.5) - 0.12
    t2 = wt('vier', 38) - T0 - 0.2
    if t < t2:
        foto(c, t, 'rocky3', d, mode='card', z0=1.0, z1=1.04, dark=0.35, stamp=stamp_of('rocky3'), card_y=540)
    else:
        foto(c, t - t2, 'rocky2005', d - t2, z0=1.04, z1=1.1, pan=(0, -20), dark=0.5, stamp=stamp_of('rocky2005'))
        flash(c, t, t2, 0.1, 120)
    headline(c, ['8 FILME'], t, wt('acht') - T0 - 0.2, 1010, WHITE, 170)
    tally(c, t, wt('acht') - T0, 8, 1150, ('1976', '1979', '1982', '1985', '1990', '2006', '2015', '2018'), 4)
    sub(c, 'ROCKY I–V · ROCKY BALBOA · CREED I–II', t, t2, 1440, RED2, 44)


def s_creed(c, t, d):
    T0 = wt('Für', 39) - 0.12
    if not foto(c, t, 'creed', d, z0=1.02, z1=1.1, pan=(0, -20), dark=0.5, stamp=stamp_of('creed')):
        c.alpha_composite(bg('dark', t, 'rings'))
    tag(c, 'CREED (2015)', t, 0.05, W / 2, 980, 'red')
    headline(c, ['GOLDEN GLOBE'], t, wt('Golden') - T0 - 0.2, 1140, WHITE, 170)
    headline(c, ['FÜR DIESELBE ROLLE'], t, wt('derselben') - T0 - 0.2, 1310, RED2, 110)
    sub(c, '10.01.2016 · DAZU OSCAR-NOMINIERUNG, 39 JAHRE NACH DER ERSTEN', t, wt('Rolle', 41.5) - T0, 1420, WHITE, 36)


def s_steps(c, t, d):
    T0 = wt('Und', 42) - 0.12
    if not foto(c, t, 'statue', d, z0=1.0, z1=1.1, pan=(0, -30), dark=0.5, stamp=stamp_of('statue')):
        c.alpha_composite(bg('dark', t, 'rings'))
    headline(c, ['DIE TREPPE?'], t, 0.05, 990, WHITE, 140)
    headline(c, ['ROCKY STEPS'], t, wt('Rocky', 43.5) - T0 - 0.2, 1150, RED2, 180)
    sub(c, '72 STUFEN · PHILADELPHIA MUSEUM OF ART', t, wt('Steps') - T0, 1290, WHITE, 46)
    t2 = wt('Seit', 44.5) - T0 - 0.2
    if t > t2:
        tag(c, 'SEIT SEPTEMBER 2026', t, t2, W / 2, 1400, 'red')
        sub(c, 'STATUE GANZ OBEN AN DER TREPPE', t, wt('ganz', 46) - T0 - 0.2, 1490, WHITE, 50)


def s_meinung(c, t, d):
    T0 = wt('Die', 47) - 0.12
    k = ease_out(t / 0.4)
    if not foto_box(c, t, 'requisite', d, 0, H // 2 - 4, pan=(0, -10)):
        c.alpha_composite(Image.new('RGBA', (W, H // 2), (16, 6, 7, 255)))
    if not foto_box(c, t, 'laeufer', d, H // 2 + 4, H // 2 - 4, pan=(0, -10)):
        ImageDraw.Draw(c).rectangle((0, H / 2 + 4, W, H), fill=(170, 10, 16, 255))
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); do = ImageDraw.Draw(ov)
    do.rectangle((0, 0, W, H / 2), fill=(10, 4, 5, 120)); do.rectangle((0, H / 2, W, H), fill=(150, 8, 14, 120)); c.alpha_composite(ov)
    ImageDraw.Draw(c).rectangle((0, H / 2 - 4, W * k, H / 2 + 4), fill=WHITE)
    tag(c, 'EINSTUFUNG DER STADT (1982)', t, 0.05, W / 2, 520, 'white')
    headline(c, ['„FILM-', 'REQUISITE“'], t, [wt('Filmrequisite') - T0 - 0.25, wt('Filmrequisite') - T0], 720, WHITE, 170)
    t2 = wt('Fans') - T0 - 0.25
    tag(c, 'MEINUNG · FANS', t, t2, W / 2, 1180, 'black')
    headline(c, ['DENKMAL FÜR JEDEN,', 'DER NICHT AUFGIBT'], t, [wt('Denkmal') - T0 - 0.2, wt('nicht', 51) - T0 - 0.2], 1370, WHITE, 120)
    credit_at(c, 'requisite', t, 905); credit_at(c, 'laeufer', t, 1865)


def s_frage(c, t, d):
    T0 = wt('Rocky', 52.5) - 0.12
    t2 = wt('Wie', 57) - T0 - 0.15
    if t < t2:
        foto(c, t, 'requisite', t2, z0=1.0, z1=1.1, pan=(0, -30), dark=0.5, stamp=stamp_of('requisite'))
        headline(c, ['HAT NIE GELEBT'], t, wt('nie', 53.4) - T0 - 0.2, 1080, WHITE, 160)
        t3 = wt('rennen') - T0 - 0.2
        if t > t3:
            headline(c, ['UND DOCH RENNEN', 'MENSCHEN SEINE', 'TREPPE HINAUF'], t, [t3, wt('Menschen', 55) - T0 - 0.2, wt('Treppe', 56) - T0 - 0.2], 1320, RED2, 110)
    else:
        foto(c, t - t2, 'rocky', d - t2 + 3, z0=1.06, z1=1.12, pan=(0, -10), dark=0.5)
        flash(c, t, t2, 0.1, 120)
        headline(c, ['WIE ECHT KANN', 'EINE ERFUNDENE', 'FIGUR WERDEN?'], t, [t2, wt('erfundene') - T0 - 0.2, wt('Figur', 58) - T0 - 0.2], 1180, WHITE, 150)


def s_end(c, t, d):
    headline(c, ['ROCKY BALBOA'], t, 0.0, 760, WHITE, 160, pop=False)
    sub(c, '50 JAHRE · 1976–2026', t, 0.05, 870, RED2, 52)
    for i, l in enumerate(['Quellen & Bildnachweise in der Beschreibung', 'Alle Bilder: echte Fotos & Archivmaterial (CC / gemeinfrei)', 'Sprecherstimme KI-generiert']):
        paste_c(c, text_img(l, 'bs', 36, (225, 210, 210), 1), W / 2, 1010 + i * 56, clamp((t - 0.15 - i * 0.05) * 4))


E = T['dauer_stimme']
def S(w, after=0.0, pre=0.12): return round(wt(w, after) - pre, 2)
B = [
    (0.0, S('einen'), 'black', None, s_hook, 0.03),
    (S('einen'), S('Rocky'), 'black', None, s_nie, 0.03),
    (S('Rocky'), S('Erfunden'), 'black', None, s_title, 0.03),
    (S('Erfunden'), S('Er', 16), 'black', None, s_stallone, 0.03),
    (S('Er', 16), S('Kurz'), 'black', None, s_wepner, 0.02),
    (S('Kurz'), S('Gedreht'), 'black', 'rings', s_skript, 0.02),
    (S('Gedreht'), S('Rocky', 31), 'black', None, s_dreh, 0.03),
    (S('Rocky', 31), S('Die', 35.5), 'black', None, s_oscar, 0.02),
    (S('Die', 35.5), S('Für', 39), 'black', None, s_filme, 0.02),
    (S('Für', 39), S('Und', 42), 'black', None, s_creed, 0.03),
    (S('Und', 42), S('Die', 47), 'black', None, s_steps, 0.03),
    (S('Die', 47), S('Rocky', 52.5), 'black', None, s_meinung, 0.02),
    (S('Rocky', 52.5), E + 0.4, 'black', None, s_frage, 0.03),
    (E + 0.4, E + 2.8, 'black', None, s_end, 0.0),
]
DUR = round(E + 2.8, 2)
CUTS = [b[0] for b in B[1:]]
HITS = [wt('570'), wt('Rocky') - 0.05, wt('Stallone'), wt('fünfzehn'), wt('lehnt') - 0.1, wt('Oscar'), wt('acht', 37),
        wt('Golden'), wt('Rocky', 43.5), wt('Fans'), wt('Wie', 57), B[-1][0]]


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


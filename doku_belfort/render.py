"""Motion-Graphics-Renderer – Mini-Doku „Alice Weidel“ (1080x1920, 30 fps, 60–65 s).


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


def foto(c, t, slot, d, mode=None, z0=1.0, z1=1.12, pan=(0, -40), dark=0.35, stamp=None, card_y=None, oy=0):
    """Foto-Ebene mit Parallax: Hintergrund (Blur, langsam) – Foto (Ken Burns) – Licht/Staub (schnell)."""
    if not has(slot): return False
    f = FOTOS[slot]; mode = mode or f.get('modus', 'full'); k = clamp(t / max(d, 0.1))
    if mode == 'full':
        im = foto_full(slot); z = lerp(z0, z1, ease_in_out(k))
        cw, ch = W / z, H / z; cx = (im.width - cw) / 2 + pan[0] * k; cy = (im.height - ch) / 2 + oy + pan[1] * k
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
def phone(c, t, cx, cy, n_on=1.0, off=0.0, label=None):
    """Eigene Grafik: Smartphone mit Feed-Kacheln (keine echten Inhalte, keine Gesichter)."""
    pw, ph = 470, 900
    im = Image.new('RGBA', (pw, ph), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, pw - 1, ph - 1), 56, fill=(18, 10, 11, 255), outline=WHITE, width=6)
    d.rounded_rectangle((pw / 2 - 60, 18, pw / 2 + 60, 40), 10, fill=(40, 30, 30, 255))
    scroll = (t * 160) % 150
    for r in range(-1, 6):
        for col in range(3):
            x0 = 28 + col * 140; y0 = 70 + r * 150 - scroll
            if y0 < 60 or y0 > ph - 170: continue
            k = clamp(n_on * 3 - (r * 3 + col) * 0.08)
            shade = int(lerp(60, 230, ((r * 3 + col) * 37 % 100) / 100))
            d.rectangle((x0, y0, x0 + 132, y0 + 140), fill=(shade, 20 + shade // 8, 24, int(255 * k)))
            d.polygon([(x0 + 56, y0 + 50), (x0 + 56, y0 + 90), (x0 + 90, y0 + 70)], fill=(255, 235, 230, int(200 * k)))
    if off > 0:
        ov = Image.new('RGBA', (pw - 24, ph - 24), (6, 3, 4, int(250 * clamp(off)))); im.alpha_composite(ov, (12, 12))
        if off > 0.6:
            tx = text_img('OFFLINE', 'anton', 90, RED2, 3); im.alpha_composite(tx, ((pw - tx.width) // 2, ph // 2 - tx.height // 2))
    if label:
        tx = text_img(label, 'anton', 64, WHITE); bar = Image.new('RGBA', (pw - 40, 96), (226, 20, 26, 235))
        bar.alpha_composite(tx, ((bar.width - tx.width) // 2, (96 - tx.height) // 2)); im.alpha_composite(bar, (20, ph - 150))
    paste_c(c, im, cx, cy, clamp(t * 4), lerp(1.06, 1.0, ease_out(t / 0.5)))


def stempel(c, t, t0, text, cy, size=82, rot=-4, col=(200, 14, 20, 230)):
    if t < t0: return
    k = ease_out((t - t0) / 0.25)
    im = text_img(text, 'anton', size, WHITE, 2)
    st = Image.new('RGBA', (im.width + 60, im.height + 40), (0, 0, 0, 0)); ds = ImageDraw.Draw(st)
    ds.rectangle((0, 0, st.width - 1, st.height - 1), fill=col, outline=WHITE, width=6)
    st.alpha_composite(im, (30, 20)); st = st.rotate(rot, expand=True, resample=Image.BICUBIC)
    if st.width > 1020: st = st.resize((1020, int(st.height * 1020 / st.width)), Image.LANCZOS)
    paste_c(c, st, W / 2, cy, clamp((t - t0) * 6), lerp(1.6, 1.0, k))


def T0(w, after=0.0): return wt(w, after) - 0.12
def rel(w, T, after=0.0, pre=0.2): return wt(w, after) - T - pre


def callgrid(c, t, cy):
    """Eigene Grafik: Raster aus Telefon-Leitungen, die nacheinander aufleuchten (Boiler Room)."""
    d = ImageDraw.Draw(c)
    for r in range(5):
        for col in range(4):
            i = r * 4 + col; x0 = 105 + col * 225; y0 = cy + r * 120
            on = (t * 7 + i * 1.7) % 5 < 2.6
            k = clamp(t * 5 - i * 0.08)
            if k <= 0: continue
            fill = (226, 20, 26, int(230 * k)) if on else (40, 22, 24, int(230 * k))
            d.rounded_rectangle((x0, y0, x0 + 195, y0 + 95), 18, fill=fill, outline=(255, 230, 225, int(120 * k)), width=3)
            d.rounded_rectangle((x0 + 22, y0 + 30, x0 + 72, y0 + 66), 12, fill=(255, 235, 230, int(220 * k)))
            lab = text_img('ANRUF' if on else f'LINE {i + 1:02d}', 'bx', 30, WHITE)
            c.alpha_composite(lab, (x0 + 85, y0 + 48 - lab.height // 2))


def chart(c, t, cy, t_sell):
    """Eigene Grafik: Pump & Dump – Kurs wird hochgetrieben, dann verkaufen die Insider."""
    d = ImageDraw.Draw(c); x0, x1, h = 110, 970, 520
    d.line((x0, cy + h, x1, cy + h), fill=(255, 230, 225), width=4); d.line((x0, cy, x0, cy + h), fill=(255, 230, 225), width=4)
    pts = []
    n = 60; kup = clamp(t / max(t_sell, 0.5)); kdn = clamp((t - t_sell) / 0.9)
    for i in range(n + 1):
        u = i / n
        if u <= 0.7:
            if u > 0.7 * kup: break
            y = 0.92 - 0.85 * (u / 0.7) ** 2.2 + 0.03 * math.sin(u * 40)
        else:
            if kdn <= 0 or u > 0.7 + 0.3 * kdn: break
            y = 0.07 + 0.88 * ((u - 0.7) / 0.3) ** 0.6
        pts.append((x0 + u * (x1 - x0), cy + y * h))
    if len(pts) > 1: d.line(pts, fill=RED2, width=12, joint='curve')
    if pts: d.ellipse((pts[-1][0] - 14, pts[-1][1] - 14, pts[-1][0] + 14, pts[-1][1] + 14), fill=WHITE)


def s_film(c, t, d):
    foto(c, t, 'marquee', d, z0=1.0, z1=1.1, pan=(0, -40), dark=0.6, stamp=stamp_of('marquee'))
    headline(c, ['EIN FILM MACHTE', 'IHN WELTBERÜHMT'], t, [0.15, wt('weltberühmt') - 0.3], 1050, WHITE, 120)


def s_opfer(c, t, d):
    T = T0('Seine')
    foto(c, t, 'nyse_flag', d, z0=1.06, z1=1.14, pan=(0, -30), dark=0.65, stamp=stamp_of('nyse_flag'))
    headline(c, ['SEINE OPFER?'], t, 0.05, 900, WHITE, 140)
    headline(c, ['NUR EIN', 'BRUCHTEIL ZURÜCK'], t, [rel('Bruchteil', T, pre=0.35), rel('Bruchteil', T)], 1100, RED2, 120)


def s_name(c, t, d):
    foto(c, t, 'b2017', d, mode='card', z0=1.0, z1=1.04, dark=0.5, stamp=stamp_of('b2017'), card_y=640)
    k = ease_out(t / 0.3)
    for i, a in enumerate([60, 255]):
        off = (1 - i) * 30 * (1 - k)
        paste_c(c, text_img('JORDAN', 'anton', 190, WHITE if i else RED2), W / 2 - off, 1250, clamp(t * 5) * a / 255)
        paste_c(c, text_img('BELFORT', 'anton', 230, WHITE if i else RED2), W / 2 + off, 1450, clamp(t * 5) * a / 255)


def s_wolf(c, t, d):
    foto(c, t, 'wallst', d, z0=1.1, z1=1.2, pan=(-40, 0), dark=0.6, stamp=stamp_of('wallst'))
    sub(c, 'DER ECHTE', t, 0.05, 900, WHITE, 64)
    headline(c, ['WOLF OF', 'WALL STREET'], t, [0.15, rel('Wall', T0('Wall'))], 1080, RED2, 150)


def s_bronx(c, t, d):
    T = T0('Geboren')
    foto(c, t, 'bronx', d, z0=1.04, z1=1.12, pan=(30, 0), dark=0.6, stamp=stamp_of('bronx'))
    tag(c, 'GEBOREN 1962', t, 0.05, W / 2, 860, 'red')
    headline(c, ['IN DER BRONX'], t, 0.15, 1000, WHITE, 140)
    stempel(c, t, rel('25', T, pre=0.15), 'MIT 25: PLEITE', 1240, 100, rot=-4)


def s_stratton(c, t, d):
    T = T0('1989')
    foto(c, t, 'lake', d, z0=1.04, z1=1.12, pan=(0, -20), dark=0.65, stamp=stamp_of('lake'))
    headline(c, ['1989'], t, 0.05, 820, RED2, 200)
    headline(c, ['STRATTON', 'OAKMONT'], t, [rel('Stratton', T), rel('Oakmont', T)], 1060, WHITE, 150)
    sub(c, 'LAKE SUCCESS · LONG ISLAND', t, rel('Long', T), 1250, WHITE, 50)


def s_broker(c, t, d):
    c.alpha_composite(bg('dark', t, 'rings'))
    headline(c, ['HUNDERTE BROKER', 'AM TELEFON'], t, [0.05, 0.4], 560, WHITE, 110)
    callgrid(c, t, 760)
    source(c, 'Eigene Grafik · „Boiler Room“: Verkauf per Telefon unter Druck', t, 0.6, 1420)


def s_pump(c, t, d):
    T = T0('Sie', 16.5)
    c.alpha_composite(bg('dark', t, 'rings'))
    tag(c, 'DAS SYSTEM: „PUMP AND DUMP“', t, 0.05, W / 2, 470, 'red')
    t_sell = rel('verkaufen', T, 19)
    chart(c, t, 640, t_sell)
    sub(c, '1. BILLIGAKTIEN AUFDRÜCKEN', t, rel('Billigaktien', T), 1250, WHITE, 46)
    sub(c, '2. KURS HOCHTREIBEN', t, rel('treiben', T), 1320, WHITE, 46)
    sub(c, '3. SELBST VERKAUFEN – KURS STÜRZT', t, t_sell, 1390, RED2, 46)


def s_schweiz(c, t, d):
    foto(c, t, 'genf', d, z0=1.05, z1=1.15, pan=(-30, 0), dark=0.55, stamp=stamp_of('genf'))
    headline(c, ['MILLIONEN', 'IN DIE SCHWEIZ'], t, [0.05, 0.4], 1000, WHITE, 130)
    sub(c, 'GELDWÄSCHE ÜBER SCHWEIZER KONTEN', t, 0.6, 1170, RED2, 44)


def s_schaden(c, t, d):
    T = T0('Über')
    foto(c, t, 'nyse2012', d, z0=1.06, z1=1.14, pan=(0, -20), dark=0.75, stamp=stamp_of('nyse2012'))
    t1 = rel('1500', T, pre=0.25)
    if t > t1:
        n = int(1513 * ease_out((t - t1) / 0.8))
        paste_c(c, text_img(f'{n:,}'.replace(',', '.'), 'anton', 200, WHITE), W / 2, 820, clamp((t - t1) * 4))
        sub(c, 'GESCHÄDIGTE ANLEGER', t, t1 + 0.2, 950, RED2, 52)
    t2 = rel('200', T, pre=0.25)
    if t > t2:
        n = int(200 * ease_out((t - t2) / 0.8))
        paste_c(c, text_img(f'≈ {n} MIO. $', 'anton', 170, WHITE), W / 2, 1130, clamp((t - t2) * 4))
        sub(c, 'VERLUST', t, t2 + 0.2, 1250, RED2, 52)


def s_schuldig(c, t, d):
    T = T0('1999')
    foto(c, t, 'gericht', d, z0=1.04, z1=1.12, pan=(0, -30), dark=0.65, stamp=stamp_of('gericht'))
    headline(c, ['1999'], t, 0.05, 820, WHITE, 200)
    stempel(c, t, rel('schuldig', T), 'SCHULDIG', 1030, 140, rot=-4)
    sub(c, 'WERTPAPIERBETRUG & GELDWÄSCHE', t, rel('schuldig', T) + 0.3, 1200, WHITE, 50)


def s_haft(c, t, d):
    T = T0('Er', 28.5)
    foto(c, t, 'taft', d, z0=1.04, z1=1.12, pan=(20, -20), dark=0.65, stamp=stamp_of('taft'))
    tag(c, 'KRONZEUGE: ER HILFT DEM FBI', t, 0.05, W / 2, 820, 'white')
    t2 = rel('22', T, pre=0.25)
    if t > t2:
        headline(c, ['NUR 22 MONATE'], t, t2, 1000, WHITE, 140)
        sub(c, 'URTEIL 2003: 4 JAHRE · ABGESESSEN: 22 MONATE', t, t2 + 0.3, 1130, RED2, 40)


def s_summe(c, t, d):
    T = T0('Das', 31.5)
    foto(c, t, 'gericht', d, z0=1.18, z1=1.26, pan=(0, -40), dark=0.75, stamp=stamp_of('gericht'))
    tag(c, 'GERICHT VERLANGT ENTSCHÄDIGUNG', t, 0.05, W / 2, 840, 'red')
    t1 = rel('110', T, pre=0.25)
    if t > t1:
        n = 110.4 * ease_out((t - t1) / 0.8)
        paste_c(c, text_img(f'{n:.1f} MIO. $'.replace('.', ','), 'anton', 170, WHITE), W / 2, 1010, clamp((t - t1) * 4))


def s_achtel(c, t, d):
    c.alpha_composite(bg('dark', t, 'rings'))
    headline(c, ['BEI DEN OPFERN', 'KOMMT AN:'], t, [0.05, 0.3], 640, WHITE, 110)
    dd = ImageDraw.Draw(c); k = ease_out((t - 0.4) / 0.8); x0, x1, y = 110, 970, 900
    if t > 0.4:
        dd.rectangle((x0, y, x1, y + 110), outline=(255, 230, 225), width=5)
        dd.rectangle((x0 + 6, y + 6, x0 + 6 + (x1 - x0 - 12) * 0.125 * k, y + 104), fill=RED2)
        paste_c(c, text_img('≈ 1/8', 'anton', 170, WHITE), W / 2, 1140, clamp((t - 0.9) * 4))
    source(c, 'Schätzungen: ca. 12–13 % von 110,4 Mio. $', t, 1.0, 1280)


def s_buch(c, t, d):
    foto(c, t, 'b2010', d, mode='card', z0=1.0, z1=1.04, dark=0.5, stamp=stamp_of('b2010'), card_y=620)
    headline(c, ['ER SCHREIBT', 'EIN BUCH'], t, [0.05, 0.35], 1290, WHITE, 130)
    sub(c, 'MEMOIREN „THE WOLF OF WALL STREET“ · 2007', t, 0.6, 1460, RED2, 42)


def s_scorsese(c, t, d):
    foto(c, t, 'scorsese', d, mode='card', z0=1.0, z1=1.04, dark=0.5, stamp=stamp_of('scorsese'), card_y=620)
    sub(c, 'REGIE', t, 0.05, 1230, RED2, 56)
    headline(c, ['MARTIN SCORSESE'], t, 0.1, 1340, WHITE, 120)


def s_leo(c, t, d):
    foto(c, t, 'dicaprio', d, mode='card', z0=1.0, z1=1.04, dark=0.5, stamp=stamp_of('dicaprio'), card_y=600)
    sub(c, 'IN DER HAUPTROLLE', t, 0.05, 1250, RED2, 56)
    headline(c, ['LEONARDO DICAPRIO'], t, 0.1, 1360, WHITE, 112)
    sub(c, 'FILM 2013 · 5 OSCAR-NOMINIERUNGEN', t, 0.6, 1470, WHITE, 42)


def s_pointe(c, t, d):
    foto(c, t, 'dicaprio2', d, mode='card', z0=1.0, z1=1.04, dark=0.5, stamp=stamp_of('dicaprio2'), card_y=600)
    headline(c, ['DIE POINTE:'], t, 0.05, 1330, WHITE, 170)


def s_1mdb(c, t, d):
    T = T0('laut')
    foto(c, t, 'kl', d, z0=1.04, z1=1.12, pan=(-30, 0), dark=0.65, stamp=stamp_of('kl'))
    tag(c, 'VORWURF DER US-JUSTIZ (2016)', t, 0.05, W / 2, 700, 'red')
    headline(c, ['FILM BEZAHLT MIT', 'VERUNTREUTEM GELD'], t, [rel('Film', T, 43), rel('veruntreutem', T)], 900, WHITE, 112)
    sub(c, 'AUS DEM MALAYSISCHEN STAATSFONDS 1MDB', t, rel('Malaysia', T), 1060, RED2, 44)


def s_vergleich(c, t, d):
    T = T0('Die', 46.5)
    foto(c, t, 'doj', d, z0=1.04, z1=1.12, pan=(-20, 0), dark=0.65, stamp=stamp_of('doj'))
    tag(c, 'PRODUKTIONSFIRMA RED GRANITE', t, 0.05, W / 2, 760, 'white')
    headline(c, ['ZAHLT 60 MIO. $'], t, rel('60', T, pre=0.3), 920, WHITE, 140)
    stempel(c, t, rel('Schuldeingeständnis', T), 'OHNE SCHULDEINGESTÄNDNIS', 1110, 76, rot=-3, col=(15, 8, 9, 235))
    source(c, 'Vergleich, März 2018 · DiCaprio nichts vorgeworfen', t, rel('Schuldeingeständnis', T) + 0.3, 1230)


def s_heute(c, t, d):
    foto(c, t, 'b2017', d, mode='card', z0=1.04, z1=1.08, dark=0.5, stamp=stamp_of('b2017'), card_y=600)
    tag(c, 'HEUTE', t, 0.05, W / 2, 1180, 'red')
    headline(c, ['VERKAUFS-', 'TRAININGS'], t, [0.15, 0.4], 1340, WHITE, 140)
    sub(c, 'REDNER UND AUTOR', t, 0.7, 1510, WHITE, 46)


def s_frei(c, t, d):
    c.alpha_composite(bg('dark', t, 'rings'))
    tag(c, 'SEIT 28. APRIL 2026', t, 0.05, W / 2, 700, 'red')
    headline(c, ['KEINE ZAHLUNGS-', 'PFLICHT MEHR'], t, [0.2, 0.5], 880, WHITE, 120)
    sub(c, 'DIE 20-JAHRES-FRIST IST ABGELAUFEN', t, 0.8, 1040, RED2, 44)
    source(c, 'Laut TMZ, 13.07.2026 · Belfort: Entschädigung „erfüllt“', t, 1.0, 1120)


def s_meinung(c, t, d):
    T = T0('Für', 54)
    k = ease_out(t / 0.4)
    foto_box(c, t, 'b2010', d, 0, H // 2 - 4, pan=(0, -10))
    foto_box(c, t, 'nyse_flag', d, H // 2 + 4, H // 2 - 4, pan=(0, -10))
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); do = ImageDraw.Draw(ov)
    do.rectangle((0, 0, W, H / 2), fill=(10, 4, 5, 150)); do.rectangle((0, H / 2, W, H), fill=(150, 8, 14, 150)); c.alpha_composite(ov)
    ImageDraw.Draw(c).rectangle((0, H / 2 - 4, W * k, H / 2 + 4), fill=WHITE)
    tag(c, 'MEINUNG · FANS', t, 0.05, W / 2, 560, 'white')
    headline(c, ['COMEBACK'], t, rel('Comeback', T), 720, WHITE, 170)
    t2 = rel('Kritiker', T)
    tag(c, 'MEINUNG · KRITIKER', t, t2, W / 2, 1240, 'black')
    headline(c, ['EIN HOHN', 'FÜR DIE OPFER'], t, [rel('Hohn', T), rel('Hohn', T) + 0.15], 1420, WHITE, 140)
    credit_at(c, 'b2010', t, 925); credit_at(c, 'nyse_flag', t, 1865)


def s_frage(c, t, d):
    foto(c, t, 'b2017', d + 3, mode='card', z0=1.0, z1=1.06, dark=0.5, stamp=stamp_of('b2017'), card_y=600)
    T = T0('Geläutert')
    headline(c, ['GELÄUTERT?'], t, 0.0, 1230, WHITE, 150)
    headline(c, ['ODER VERKAUFT', 'ER NUR WEITER?'], t, [rel('oder', T, 57), rel('weiter', T)], 1430, RED2, 110)


def s_end(c, t, d):
    headline(c, ['JORDAN BELFORT'], t, 0.0, 700, WHITE, 150, pop=False)
    sub(c, '„WOLF OF WALL STREET“ · VERURTEILT 2003', t, 0.05, 810, RED2, 46)
    for i, l in enumerate(['Stand: 21.12.2026 · Quellen & Bildnachweise in der Beschreibung', 'Alle Fotos echt (Wikimedia Commons, CC-Lizenzen)',
                           'Keine KI-Bilder · keine Filmszenen · Sprecherstimme KI-generiert']):
        paste_c(c, text_img(l, 'bs', 36, (225, 210, 210), 1), W / 2, 950 + i * 56, clamp((t - 0.15 - i * 0.05) * 4))


E = T['dauer_stimme']
def S(w, after=0.0, pre=0.12): return round(wt(w, after) - pre, 2)
_SC = [(0.0, s_film), (S('Seine'), s_opfer), (S('Jordan'), s_name), (S('Wall'), s_wolf), (S('Geboren'), s_bronx),
       (S('1989'), s_stratton), (S('Hunderte'), s_broker), (S('Sie', 16.5), s_pump), (S('Millionen', 20.5), s_schweiz),
       (S('Über'), s_schaden), (S('1999'), s_schuldig), (S('Er', 28.5), s_haft), (S('Das', 31.5), s_summe), (S('Bei', 34.4), s_achtel),
       (S('Belfort', 36.9), s_buch), (S('Martin'), s_scorsese), (S('Leonardo'), s_leo), (S('Die', 41.5), s_pointe), (S('laut'), s_1mdb),
       (S('Die', 46.5), s_vergleich), (S('Heute'), s_heute), (S('Seit'), s_frei), (S('Für', 54), s_meinung), (S('Geläutert'), s_frage),
       (E + 0.4, s_end)]
B = [(s, (_SC[i + 1][0] if i + 1 < len(_SC) else E + 3.2), 'black', None, fn, 0.0 if fn is s_end else 0.04) for i, (s, fn) in enumerate(_SC)]
DUR = round(E + 3.2, 2)
CUTS = [b[0] for b in B[1:]]
HITS = [wt('Jordan') - 0.05, wt('25'), wt('1989'), wt('verkaufen', 19), wt('1500'), wt('schuldig'), wt('22'), wt('110'),
        wt('Martin'), wt('Leonardo'), wt('Pointe'), wt('60'), wt('Heute'), wt('Geläutert'), B[-1][0]]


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


"""Motion-Graphics-Renderer – Mini-Doku „Donald Trump“ im Rot-Stil (Keyword-Schnitt) (1080x1920, 30 fps, 60–65 s).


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
    'bebas': os.path.join(A, 'fonts', 'BebasNeue-Regular.ttf'),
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


def counter(c, t, t2, val, fmt, cy, size=150, col=None, dur=0.8):
    if t > t2:
        v = val * ease_out((t - t2) / dur)
        paste_c(c, text_img(fmt(v), 'anton', size, col or RED2), W / 2, cy, clamp((t - t2) * 4))


# ============================================================================= ROT-STIL (nach Referenz)
INK = (22, 6, 8)                     # Schwarz-Rot für Schrift und Silhouetten
R_LO, R_MID, R_HI = np.array([34, 0, 4]), np.array([206, 18, 24]), np.array([236, 60, 58])


@lru_cache(maxsize=1)
def red_base():
    d = np.sqrt(((_XX - W / 2) / W) ** 2 + ((_YY - H * 0.45) / H) ** 2)
    k = np.clip(1 - d * 1.25, 0, 1)[..., None]
    col = np.array([150, 4, 10]) + (np.array([226, 26, 30]) - np.array([150, 4, 10])) * k ** 0.8
    return Image.fromarray(col.astype(np.uint8)).convert('RGBA')


def red_map(lum, lo=R_LO, mid=R_MID, hi=R_HI, knee=0.72):
    a = lum[..., None]
    return np.where(a < knee, lo + (mid - lo) * (a / knee) ** 0.9, mid + (hi - mid) * ((a - knee) / (1 - knee)))


@lru_cache(maxsize=24)
def rot_bild(slot, w=1240, h=2200):
    """Foto formatfüllend in Rot (dunkle Partien fast schwarz, helle verschmelzen mit dem Rot)."""
    f = FOTOS[slot]; im = Image.open(os.path.join(A, 'fotos', f['datei'])).convert('L')
    im = ImageOps.fit(im, (w, h), Image.LANCZOS, centering=tuple(f.get('fokus', [0.5, 0.35])))
    im = ImageOps.autocontrast(im, cutoff=1)
    out = red_map(np.asarray(im).astype(np.float32) / 255)
    return Image.fromarray(out.astype(np.uint8)).convert('RGBA')


def bild(c, t, slot, d, z0=1.04, z1=1.12, pan=(0, -30), alpha=0.85, cy=None):
    """Rot getöntes Hintergrundbild mit Ken Burns; alpha < 1 lässt das Rot durchscheinen."""
    im = rot_bild(slot); k = clamp(t / max(d, 0.1)); z = lerp(z0, z1, ease_in_out(k))
    cw, ch = W / z, H / z; x0 = (im.width - cw) / 2 + pan[0] * k; y0 = (im.height - ch) / 2 + pan[1] * k
    x0 = clamp(x0, 0, im.width - cw); y0 = clamp(y0, 0, im.height - ch)
    fr = im.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + cw, y0 + ch))
    if alpha < 1: fr.putalpha(int(255 * alpha))
    c.alpha_composite(fr)
    credit_klein(c, slot, t)


@lru_cache(maxsize=24)
def cut_img(slot, h=1150, silhouette=False):
    """Freigestellte Person (rembg, im Cache assets/fotos/cut_*.png), rot getönt oder als Silhouette."""
    f = FOTOS[slot]; cp = os.path.join(A, 'fotos', 'cut_' + slot + '.png')
    if not os.path.exists(cp):
        from rembg import remove, new_session
        src = Image.open(os.path.join(A, 'fotos', f['datei'])).convert('RGB')
        if 'crop' in f:
            x0, y0, x1, y1 = f['crop']; src = src.crop((int(x0 * src.width), int(y0 * src.height), int(x1 * src.width), int(y1 * src.height)))
        remove(src, session=new_session('u2net_human_seg'), post_process_mask=True).save(cp)
    im = Image.open(cp).convert('RGBA'); bb = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox(); im = im.crop(bb)
    im = im.resize((int(im.width * h / im.height), h), Image.LANCZOS)
    al = im.getchannel('A')
    if silhouette:
        out = Image.new('RGBA', im.size, INK + (255,)); out.putalpha(al); return out
    lum = np.asarray(ImageOps.autocontrast(im.convert('L'), cutoff=1)).astype(np.float32) / 255
    col = red_map(lum, np.array([22, 2, 4]), np.array([128, 22, 26]), np.array([232, 150, 146]), 0.66)
    out = Image.fromarray(col.astype(np.uint8)).convert('RGBA'); out.putalpha(al)
    return out


def person(c, t, slot, cx, bottom=H, h=1150, silhouette=False, t0=0.0, drift=20, sil_from=None):
    """Person unten im Bild, leichtes Hochfahren; optional Umschalten zur Silhouette ab sil_from."""
    k = ease_out((t - t0) / 0.5)
    if k <= 0: return
    sil = silhouette or (sil_from is not None and t >= sil_from)
    im = cut_img(slot, h, sil)
    y = bottom - im.height + drift * (1 - k) - 6 * clamp(t / 6)
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); sh.putalpha(im.getchannel('A').point(lambda v: int(v * 0.45)))
    c.alpha_composite(sh.filter(ImageFilter.GaussianBlur(18)), (int(cx - im.width / 2 + 16), int(y + 20)))
    a = im if k >= 1 else Image.blend(Image.new('RGBA', im.size, (0, 0, 0, 0)), im, k)
    c.alpha_composite(a, (int(cx - im.width / 2), int(y)))
    if not silhouette: credit_klein(c, slot, t)


def credit_klein(c, slot, t):
    f = FOTOS[slot]
    l1 = text_img(f['zeile'], 'bs', 30, INK + (210,), 1)
    l2 = text_img(f['nachweis'], 'bm', 24, INK + (170,), 0)
    paste_c(c, l1, W / 2, 1800, clamp(t * 4)); paste_c(c, l2, W / 2, 1838, clamp(t * 4))


def kw(c, words, t, t0, cy, size=250, sub=None, sub_t0=None, col=INK, maxw=980, cx=None):
    """Großes Schlüsselwort in Bebas, kommt aus der Unschärfe; darunter kleine Unterzeile."""
    if t < t0: return
    lines = words if isinstance(words, list) else [words]
    s = fit_size(lines, 'bebas', size, maxw); k = clamp((t - t0) / 0.32)
    blur = 22 * (1 - ease_out(k)); sc = lerp(1.07, 1.0, ease_out(k))
    lh = s * 0.9; y = cy - lh * (len(lines) - 1) / 2
    for ln in lines:
        im = text_img(ln, 'bebas', s, col + (255,), 2)
        if blur > 0.5:
            pad = Image.new('RGBA', (im.width + 80, im.height + 80), (0, 0, 0, 0)); pad.alpha_composite(im, (40, 40))
            im = pad.filter(ImageFilter.GaussianBlur(blur))
        paste_c(c, im, cx or W / 2, y, ease_out(k) ** 0.7, sc); y += lh
    if sub:
        st = sub_t0 if sub_t0 is not None else t0 + 0.15
        if t >= st:
            k2 = clamp((t - st) / 0.3)
            paste_c(c, text_img(sub, 'bs', 58, col + (255,), 1), cx or W / 2, cy + lh * (len(lines) - 1) / 2 + s * 0.55, ease_out(k2))


def zitat(c, t, t0, kopf, text, cy, w=920):
    """Weiße Zitatkarte wie in der Referenz: kleine Kopfzeile, Zitat darunter."""
    if t < t0: return
    k = ease_out((t - t0) / 0.35)
    f = font('bm', 56); lines, cur = [], ''
    for wd in text.split():
        if f.getlength(cur + ' ' + wd) > w - 80 and cur: lines.append(cur); cur = wd
        else: cur = (cur + ' ' + wd).strip()
    lines.append(cur)
    hgt = 124 + 70 * len(lines)
    card = Image.new('RGBA', (w, hgt), (0, 0, 0, 0)); d = ImageDraw.Draw(card)
    d.rounded_rectangle((0, 0, w - 1, hgt - 1), 14, fill=(244, 238, 236, 242))
    d.text((40, 30), kopf.upper(), font=font('bs', 34), fill=(120, 100, 100))
    for i, ln in enumerate(lines): d.text((40, 82 + i * 70), ln, font=f, fill=(20, 12, 14))
    paste_c(c, card, W / 2, cy + 30 * (1 - k), k)


def papier(c, t, t0, kopf, zeilen, cy, stempel_txt=None, t_st=None, w=960):
    """Weißes Papier (eigener Satz, kein Originaldokument)."""
    if t < t0: return
    k = ease_out((t - t0) / 0.4)
    hgt = 170 + 74 * len(zeilen) + (150 if stempel_txt else 0)
    card = Image.new('RGBA', (w, hgt), (0, 0, 0, 0)); d = ImageDraw.Draw(card)
    d.rectangle((0, 0, w - 1, hgt - 1), fill=(240, 234, 226, 250))
    d.text((50, 46), kopf, font=font('bs', 40), fill=(90, 80, 80)); d.line((50, 108, w - 50, 108), fill=(150, 140, 140), width=2)
    for i, z in enumerate(zeilen): d.text((50, 136 + i * 74), z, font=font('bm', 56), fill=(25, 18, 20))
    card = card.rotate(-1.5, expand=True, resample=Image.BICUBIC)
    paste_c(c, card, W / 2, cy + 40 * (1 - k), k)
    if stempel_txt and t_st is not None: stempel(c, t, t_st, stempel_txt, cy + hgt / 2 - 70, 110, rot=-6, col=(190, 10, 16, 235))


def balken(c, t, t0, rows, cy):
    """Einfaches Balkendiagramm (eigene Grafik) in Schwarz auf Rot."""
    if t < t0: return
    d = ImageDraw.Draw(c)
    for i, (lab, val, mx) in enumerate(rows):
        k = ease_out((t - t0 - i * 0.15) / 0.6)
        y = cy + i * 190
        paste_c(c, text_img(lab, 'bs', 56, INK + (255,), 1), 300, y - 64, clamp(k * 3))
        d.rectangle((100, y - 20, 100 + 880 * val / mx * k, y + 40), fill=INK + (235,))
        paste_c(c, text_img(f'{int(round(val * k))}', 'bebas', 90, INK + (255,), 1), 100 + 880 * val / mx * k + 70 if val / mx < 0.85 else 900, y - 80 if val / mx >= 0.85 else y + 10, clamp(k * 3))


def src_line(c, txt, t, t0, y):
    if t >= t0: paste_c(c, text_img(txt, 'bs', 34, INK + (220,), 1), W / 2, y, clamp((t - t0) * 4))


def s_gewaehlt(c, t, d):
    bild(c, t, 'capitol', d, alpha=0.5)
    kw(c, ['2× GEWÄHLT'], t, 0.1, 860, 260, '2016 · 2024')


def s_angeklagt(c, t, d):
    bild(c, t, 'gericht', d, alpha=0.5)
    kw(c, ['4× ANGEKLAGT'], t, 0.05, 860, 260, '2023 · VIER STRAFVERFAHREN')


def s_verurteilt(c, t, d):
    person(c, t, 'p2025', 540, 1760, 1080, silhouette=True)
    kw(c, ['1× VERURTEILT'], t, 0.05, 380, 250, 'NEW YORK · 2024')


def s_name(c, t, d):
    person(c, t, 'p2025', 540, 1760, 1080)
    kw(c, ['DONALD', 'TRUMP'], t, 0.0, 330, 300)


def s_2016(c, t, d):
    T = T0('2016')
    person(c, t, 'p2017', 640, 1760, 1080)
    kw(c, '2016', t, 0.05, 380, 340, '45. PRÄSIDENT DER USA', rel('Präsident', T))


def s_2020(c, t, d):
    T = T0('2020')
    person(c, t, 'biden', 640, 1760, 1080)
    kw(c, '2020', t, 0.05, 380, 340, 'NIEDERLAGE GEGEN JOE BIDEN', rel('Joe', T))


def s_betrug(c, t, d):
    person(c, t, 't2015', 540, 1760, 1080, silhouette=True)
    kw(c, 'WAHLBETRUG?', t, 0.1, 380, 260, 'SEINE BEHAUPTUNG')


def s_beweise(c, t, d):
    T = T0('Beweise')
    kw(c, 'BEWEISE?', t, 0.0, 360, 220)
    papier(c, t, 0.15, 'GERICHTE & WAHLBEHÖRDEN · 2020/21', ['Klagen gegen das Ergebnis: über 60', 'Belege für Betrug, der die Wahl', 'entschieden hätte: keine'], 900, 'KEINE BEWEISE', rel('keine', T, 12.4))


def s_jan6(c, t, d):
    bild(c, t, 'jan6a', d, alpha=0.78, pan=(-20, -20))
    kw(c, ['6. JANUAR', '2021'], t, 0.1, 760, 250, 'STURM AUF DAS KAPITOL', rel('stürmen', T0('Am', 13)))


def s_mai(c, t, d):
    bild(c, t, 'gericht', d, alpha=0.6)
    kw(c, 'MAI 2024', t, 0.05, 860, 280, 'STRAFPROZESS IN NEW YORK')


def s_schuldig(c, t, d):
    T = T0('Geschworene')
    kw(c, '34', t, 0.0, 380, 300, 'ANKLAGEPUNKTE', rel('Punkten', T))
    papier(c, t, 0.2, 'NEW YORK · 30.05.2024', ['Vorwurf: Fälschung von', 'Geschäftsunterlagen', 'Urteil der Geschworenen:'], 960, 'SCHULDIG', rel('schuldig', T))
    src_line(c, 'Strafmaß 10.01.2025: keine Strafe („unconditional discharge“)', t, rel('schuldig', T) + 0.4, 1440)


def s_6wochen(c, t, d):
    kw(c, ['6 WOCHEN', 'SPÄTER'], t, 0.05, 860, 300)


def s_butler(c, t, d):
    T = T0('in', 21.8)
    bild(c, t, 'butler', d, alpha=0.7, z0=1.08, z1=1.2)
    kw(c, 'BUTLER', t, 0.1, 800, 330, '13.07.2024 · ATTENTAT', rel('schießt', T))


def s_faust(c, t, d):
    person(c, t, 'p2025', 540, 1760, 1080, silhouette=True)
    kw(c, 'DIE FAUST', t, 0.05, 380, 300, 'AM OHR VERLETZT')
    src_line(c, 'Kein frei lizenziertes Foto des Moments', t, 0.4, 1800)


def s_wahl(c, t, d):
    bild(c, t, 'capitol', d, alpha=0.45)
    kw(c, ['NOVEMBER', '2024'], t, 0.05, 860, 280, 'SIEG BEI DER PRÄSIDENTSCHAFTSWAHL')


def s_comeback(c, t, d):
    person(c, t, 'p2025', 600, 1760, 1080)
    kw(c, 'COMEBACK', t, 0.1, 380, 300, 'MEINUNG · ANHÄNGER')


def s_april(c, t, d):
    kw(c, ['APRIL', '2025'], t, 0.05, 860, 300, '„LIBERATION DAY“ · 02.04.2025')


def s_zoelle(c, t, d):
    bild(c, t, 'wallst', d, alpha=0.5)
    kw(c, 'ZÖLLE', t, 0.05, 860, 380, 'AUF IMPORTE AUS FAST ALLEN LÄNDERN')


def s_boerse(c, t, d):
    bild(c, t, 'nyse', d, alpha=0.6, pan=(-40, 0))
    kw(c, 'BÖRSENSTURZ', t, 0.05, 860, 260, 'S&P 500: RUND −10 % IN ZWEI TAGEN')


def s_nov26(c, t, d):
    kw(c, ['3. NOVEMBER', '2026'], t, 0.05, 860, 260, 'KONGRESSWAHLEN')


def s_kammern(c, t, d):
    T = T0('Die', 37.5)
    bild(c, t, 'capitol', d, alpha=0.72, z0=1.1, z1=1.2)
    kw(c, ['BEIDE', 'KAMMERN'], t, 0.05, 820, 300, 'MEHRHEIT FÜR DIE DEMOKRATEN', rel('Kammern', T))


def s_undtrump(c, t, d):
    T = T0('Und', 40)
    ts = rel('Wahlbetrug', T, 41.5)
    person(c, t, 't2015', 540, 1760, 1080, sil_from=ts)
    if t < ts: kw(c, 'UND TRUMP?', t, 0.05, 380, 280)
    else: kw(c, 'WAHLBETRUG', t, ts, 380, 280, 'SCHON WIEDER')


def s_bericht(c, t, d):
    person(c, t, 'p2025', 540, 1760, 980, silhouette=True)
    zitat(c, t, 0.05, 'Trump auf Truth Social · 20.12.2026', 'Bericht zu Wahlbetrug: „both comprehensive and highly accurate“', 380)
    kw(c, 'VORERST GEHEIM', t, rel('beweisen', T0('Ein', 42.5)), 680, 130)


def s_belege(c, t, d):
    kw(c, ['KEINE', 'BELEGE'], t, 0.05, 860, 320, 'ÖFFENTLICH · STAND 22.12.2026')


def s_umfragen(c, t, d):
    T = T0('In', 46.5)
    kw(c, 'UMFRAGEN', t, 0.0, 380, 280, 'ZUSTIMMUNG FÜR TRUMP')
    balken(c, t, rel('schlecht', T), [('ZUSTIMMUNG IN %', 36, 100), ('ABLEHNUNG IN %', 60, 100)], 900)
    src_line(c, 'Umfragedurchschnitt der New York Times, 11.12.2026', t, rel('schlecht', T) + 0.5, 1300)


def s_kaempfer(c, t, d):
    person(c, t, 't2015b', 600, 1760, 1080)
    kw(c, 'KÄMPFER', t, 0.1, 380, 320, 'MEINUNG · ANHÄNGER')


def s_gefahr(c, t, d):
    person(c, t, 't2015b', 600, 1760, 1080, silhouette=True)
    kw(c, 'GEFAHR', t, 0.1, 380, 340, 'MEINUNG · KRITIKER')


def s_ende(c, t, d):
    person(c, t, 'p2025', 540, 1760, 1150)
    kw(c, ['WIE ENDET', 'DAS?'], t, 0.1, 400, 280)


def s_end(c, t, d):
    kw(c, 'DONALD TRUMP', t, 0.0, 720, 230, '45. UND 47. PRÄSIDENT DER USA')
    for i, l in enumerate(['Stand: 22.12.2026 · Quellen & Bildnachweise in der Beschreibung', 'Alle Fotos echt (Wikimedia Commons, CC-Lizenzen / gemeinfrei)',
                           'Keine KI-Bilder · Sprecherstimme KI-generiert']):
        paste_c(c, text_img(l, 'bs', 38, INK + (235,), 1), W / 2, 950 + i * 58, clamp((t - 0.2 - i * 0.05) * 4))


E = T['dauer_stimme']
def S(w, after=0.0, pre=0.1): return round(wt(w, after) - pre, 2)
_SC = [(0.0, s_gewaehlt), (S('Viermal'), s_angeklagt), (S('Einmal'), s_verurteilt), (S('Donald'), s_name), (S('2016'), s_2016),
       (S('2020'), s_2020), (S('Er', 10.3), s_betrug), (S('Beweise'), s_beweise), (S('Am', 13), s_jan6), (S('Mai'), s_mai),
       (S('Geschworene'), s_schuldig), (S('Sechs'), s_6wochen), (S('in', 21.8), s_butler), (S('Er', 24), s_faust), (S('Im', 25), s_wahl),
       (S('Seine', 26.5), s_comeback), (S('April'), s_april), (S('Zölle'), s_zoelle), (S('Die', 33.5), s_boerse), (S('Dann', 35), s_nov26),
       (S('Die', 37.5), s_kammern), (S('Und', 40), s_undtrump), (S('Ein', 42.5), s_bericht), (S('Öffentliche'), s_belege),
       (S('In', 46.5), s_umfragen), (S('Für', 50), s_kaempfer), (S('Für', 52.5), s_gefahr), (S('Wie', 55), s_ende), (E + 0.4, s_end)]
B = [(s, (_SC[i + 1][0] if i + 1 < len(_SC) else E + 3.8), 'red', None, fn, 0.0 if fn is s_end else 0.03) for i, (s, fn) in enumerate(_SC)]
DUR = round(E + 3.8, 2)
CUTS = [b[0] for b in B[1:]]
HITS = [wt('Donald') - 0.05, wt('keine', 12.4), wt('Am', 13), wt('schuldig'), wt('Butler'), wt('Comeback'), wt('Zölle'), wt('Kammern'),
        wt('Gefahr'), B[-1][0]]


# ----------------------------------------------------------------------------- Post
_GR = np.random.default_rng(7).normal(0, 1, (8, H // 2, W // 2)).astype(np.float32)
_vig = (1 - 0.42 * np.clip(np.sqrt(((_XX - W / 2) / W) ** 2 * 1.2 + ((_YY - H / 2) / H) ** 2) - 0.25, 0, 1) ** 1.4)[..., None]


def post(img, t):
    a = np.asarray(img.convert('RGB')).astype(np.float32)
    hp = max([clamp(1 - (t - h) / 0.25) for h in HITS if 0 <= t - h < 0.25] + [0])
    if hp: a = a * (1 + 0.18 * hp)
    g = _GR[int(t * FPS) % 8]; g = np.repeat(np.repeat(g, 2, 0), 2, 1)[..., None]
    a = a * _vig + g * 5
    return np.clip(a, 0, 255).astype(np.uint8)


def frame(t):
    bi = max(i for i, b in enumerate(B) if t >= b[0] - 1e-6)
    t0, t1, kind, motif, fn, push = B[bi]
    lt = t - t0
    c = red_base().copy()
    fn(c, lt, t1 - t0)
    hp = max([clamp(1 - (t - h) / 0.35) for h in HITS if 0 <= t - h < 0.35] + [0])
    z = 1.0 + push * ease_in_out(lt / max(0.1, t1 - t0)) + 0.03 * hp ** 2
    if z > 1.001:
        cw, ch = W / z, H / z; x0 = (W - cw) / 2; y0 = (H - ch) / 2
        c = c.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + cw, y0 + ch))
    # weicher Schnitt: die ersten 3 Frames einer Szene leicht unscharf (wie die Referenz)
    if 0 < bi and lt < 0.1: c = c.filter(ImageFilter.GaussianBlur(6 * (1 - lt / 0.1)))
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


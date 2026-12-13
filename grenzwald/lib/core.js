// Kern der 2D-Engine: Mathe, Zufall, Kamera, Texturen, Look (Grading, Vignette, Korn), Untertitel, Tageskarten.
export const W = 1080, H = 1920, FPS = 30;

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, x) => a + (b - a) * x;
export const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const ease = {
  inOut: (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
  out: (x) => 1 - Math.pow(1 - clamp(x), 3),
  in: (x) => Math.pow(clamp(x), 3),
  back: (x) => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
  elastic: (x) => { x = clamp(x); return x === 0 || x === 1 ? x : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3) + 1; },
};
export function hash(n) { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
export function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// glattes 1D-Rauschen (-1..1)
export function noise(x, seed = 0) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), u) * 2 - 1;
}
export const fbm = (x, seed = 0) => noise(x, seed) * 0.6 + noise(x * 2.1, seed + 9) * 0.3 + noise(x * 4.3, seed + 17) * 0.1;

// Kamera: Weltpunkt (x, y) in die Bildmitte, mit Zoom, Drehung und leichter Handkamera
export function camera(ctx, x, y, zoom = 1, rot = 0, t = 0, shake = 1) {
  const hx = fbm(t * 0.35, 3) * 7 * shake, hy = fbm(t * 0.3, 7) * 7 * shake, hr = fbm(t * 0.25, 11) * 0.004 * shake;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.translate(W / 2 + hx, H / 2 + hy);
  ctx.rotate(rot + hr);
  ctx.scale(zoom, zoom);
  ctx.translate(-x, -y);
}
export const reset = (ctx) => ctx.setTransform(1, 0, 0, 1, 0, 0);

// ---------------------------------------------------------------- Texturen
export const TEX = {};
export function makeTextures() {
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // feines Korn
  const g = mk(256, 256), gc = g.getContext('2d'), gd = gc.createImageData(256, 256), r = rng(5);
  for (let i = 0; i < gd.data.length; i += 4) { const v = 128 + (r() - 0.5) * 120; gd.data[i] = gd.data[i + 1] = gd.data[i + 2] = v; gd.data[i + 3] = 255; }
  gc.putImageData(gd, 0, 0); TEX.grain = g;
  // Papier/Pinsel-Struktur: weiche Flecken + feine Fasern
  const p = mk(1024, 1024), pc = p.getContext('2d'); pc.fillStyle = '#808080'; pc.fillRect(0, 0, 1024, 1024);
  const r2 = rng(9);
  for (let i = 0; i < 900; i++) {
    const x = r2() * 1024, y = r2() * 1024, rad = 20 + r2() * 120, v = r2() < 0.5 ? 0 : 255;
    const gr = pc.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(${v},${v},${v},${0.05 + r2() * 0.05})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
    pc.fillStyle = gr; pc.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  pc.lineWidth = 1;
  for (let i = 0; i < 2500; i++) {
    const x = r2() * 1024, y = r2() * 1024, a = r2() * Math.PI, l = 6 + r2() * 26, v = r2() < 0.5 ? 40 : 220;
    pc.strokeStyle = `rgba(${v},${v},${v},0.12)`; pc.beginPath(); pc.moveTo(x, y); pc.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); pc.stroke();
  }
  TEX.paper = p;
}

// ---------------------------------------------------------------- Look / Post
export function post(ctx, t, o = {}) {
  reset(ctx);
  // Stimmung (Tag/Nacht/Sonnenuntergang) per Mischmodus
  if (o.grade) for (const [mode, color, a] of o.grade) { ctx.globalCompositeOperation = mode; ctx.globalAlpha = a; ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  // Lichtquellen nach der Farbkorrektur (Feuer, Augen, Glut) – leuchten auch in der Nacht
  if (o.after) { ctx.save(); o.after(ctx); ctx.restore(); reset(ctx); }
  // Papierstruktur
  ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = o.paper ?? 0.55;
  ctx.fillStyle = ctx.createPattern(TEX.paper, 'repeat'); ctx.fillRect(0, 0, W, H);
  // Korn (pro Frame verschoben)
  const f = Math.floor(t * FPS); ctx.globalAlpha = o.grain ?? 0.07;
  const pat = ctx.createPattern(TEX.grain, 'repeat'); pat.setTransform(new DOMMatrix().translate(hash(f) * 256, hash(f + 7) * 256));
  ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  // Vignette
  const v = o.vignette ?? 0.45;
  if (v > 0) {
    const gr = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.72);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(10,8,20,${v})`);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  }
  if (o.flash) { ctx.fillStyle = `rgba(255,255,255,${o.flash})`; ctx.fillRect(0, 0, W, H); }
  if (o.red) { ctx.fillStyle = `rgba(200,20,20,${o.red})`; ctx.globalCompositeOperation = 'multiply'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (o.black) { ctx.fillStyle = `rgba(0,0,0,${o.black})`; ctx.fillRect(0, 0, W, H); }
}
export const GRADE = {
  day: [['soft-light', '#ffd9a0', 0.25]],
  hot: [['soft-light', '#ffb347', 0.5], ['screen', '#3a1d00', 0.15]],
  sunset: [['soft-light', '#ff8a4c', 0.55], ['multiply', '#f0c0a8', 0.35]],
  dusk: [['multiply', '#7a7fc8', 0.55], ['soft-light', '#ff9a6a', 0.3]],
  night: [['multiply', '#26336e', 0.84], ['soft-light', '#4060c0', 0.25]],
  storm: [['multiply', '#3a4660', 0.75], ['soft-light', '#8090b0', 0.2]],
  jungle: [['multiply', '#9fd0a8', 0.3], ['soft-light', '#204020', 0.2]],
  dark: [['multiply', '#1a2650', 0.88]],
  morning: [['soft-light', '#ffe7c0', 0.35], ['screen', '#2a2a40', 0.08]],
};

// ---------------------------------------------------------------- Zeichen-Helfer
export const LINE = '#22170f';
export function blob(ctx, pts, closed = true) { // weiche Kurve durch Punkte (Catmull-Rom)
  const n = pts.length; ctx.beginPath();
  if (!closed) ctx.moveTo(pts[0][0], pts[0][1]); else ctx.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2);
  const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    if (closed) ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    else if (i === m - 1) ctx.quadraticCurveTo(p[0], p[1], q[0], q[1]);
    else ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  }
  if (closed) ctx.closePath();
}
export function fillStroke(ctx, fill, lw = 5, line = LINE) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = line; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
export function ellipse(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); }
// Schlauch (Arm/Bein): erst Kontur, dann Füllung
export function tube(ctx, pts, w, fill, lw = 5, line = LINE) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
  if (lw) { ctx.strokeStyle = line; ctx.lineWidth = w + lw * 2; ctx.stroke(); }
  ctx.strokeStyle = fill; ctx.lineWidth = w; ctx.stroke();
}
export function glow(ctx, x, y, r, color, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = op;
}

// ---------------------------------------------------------------- Untertitel
const KEY = new Set(['armband', 'sieben', 'kaputt', 'datum', 'erinnerung', 'rucksack', 'riegel', 'feuerzeug', 'seil', 'vielleicht', 'öffnen', 'verschluss', 'naht', 'stundenlang', 'gleich', 'schild', 'sperrzone', 'verlassen', 'drin', 'dunkel', 'summen', 'rotes', 'drohne', 'lichtstrahl', 'gesicht', 'nummer', 'aktiv', 'kaum', 'eingeritzt', 'niemandem', 'fluss', 'schlimmste', 'handschrift', 'stimme', 'riesigen', 'hierhergekommen',
  'strand', 'allein', 'nicht', 'handy', 'essen', 'wasser', 'meer', 'durst', 'meerwasser', 'umbringen', 'palme', 'kokosnuss', 'leben',
  'eiskalt', 'stock', 'holz', 'brennen', 'rauch', 'funke', 'feuer', 'hütte', 'sturm', 'weg', 'speer', 'fischen', 'insel', 'fußspuren', 'dir',
  'dschungel', 'lager', 'striche', 'tage', '1000', 'fisch', 'augen', 'falle', 'jemand', 'alter', 'mann', 'echt', 'drei', 'jahren', 'traum',
  'hügel', 'schiff', 'kurs', 'gerettet', 'frische', 'neben', 'zwei', 'hunderte', 'tag']);
const NOKEY = new Set(['nicht@weißt']);
const norm = (w) => w.toLowerCase().replace(/[.,!?:;…"„“]/g, '');

export function buildChunks(words, maxWords = 3, maxChars = 17) {
  const chunks = []; let cur = [];
  const flush = () => { if (cur.length) chunks.push(cur); cur = []; };
  words.forEach((w, i) => {
    const nx = words[i + 1];
    // „Tag 18“ immer zusammen
    if (cur.length && (cur.length >= maxWords || (cur.map((x) => x.text).join(' ') + ' ' + w.text).length > maxChars) && !(norm(cur[cur.length - 1].text) === 'tag')) flush();
    cur.push(w);
    const endP = /[.!?:]$/.test(w.text) || (/,$/.test(w.text) && cur.length >= 2);
    if (endP || (nx && nx.s - w.e > 0.45)) flush();
  });
  flush();
  return chunks.map((c, i) => ({ words: c, s: c[0].s - 0.03, e: chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.03, c[c.length - 1].e + 0.9) : c[c.length - 1].e + 0.8 }));
}

export function drawSubs(ctx, t, chunks, o = {}) {
  const ch = chunks.find((c) => t >= c.s && t < c.e); if (!ch) return;
  reset(ctx);
  const size = o.size || 92, yC = o.y || 1400, maxW = 940;
  ctx.font = `900 ${size}px Montserrat`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const toks = ch.words.map((w) => ({ w, txt: w.text.toUpperCase().replace(/[,]$/, ''), key: (KEY.has(norm(w.text)) && !NOKEY.has(norm(w.text) + '@')) || w.k }));
  const sp = size * 0.28;
  // Zeilen umbrechen
  const lines = [[]]; let lw = 0;
  for (const tk of toks) { tk.wd = ctx.measureText(tk.txt).width; if (lines[lines.length - 1].length && lw + sp + tk.wd > maxW) { lines.push([]); lw = 0; } lines[lines.length - 1].push(tk); lw += (lw ? sp : 0) + tk.wd; }
  const age = t - ch.s, pop = 0.82 + 0.18 * ease.back(age / 0.16);
  const lh = size * 1.08;
  ctx.save(); ctx.translate(W / 2, yC); ctx.scale(pop, pop); ctx.rotate(o.rot || 0);
  lines.forEach((ln, li) => {
    const tw = ln.reduce((a, tk) => a + tk.wd, 0) + sp * (ln.length - 1);
    let x = -tw / 2; const y = (li - (lines.length - 1) / 2) * lh;
    for (const tk of ln) {
      const active = t >= tk.w.s - 0.02;
      const col = tk.w.f === 2 ? '#ff5b4d' : tk.w.f ? (tk.key ? '#ffe14a' : '#bfe9ff') : (tk.key ? '#ffd21f' : '#ffffff');
      ctx.globalAlpha = active ? 1 : 0.0; // Wörter erscheinen mit der Stimme
      ctx.lineJoin = 'round'; ctx.miterLimit = 2;
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillText(tk.txt, x + 4, y + 9);
      ctx.strokeStyle = '#000'; ctx.lineWidth = size * 0.2; ctx.strokeText(tk.txt, x, y);
      ctx.fillStyle = col; ctx.fillText(tk.txt, x, y);
      x += tk.wd + sp;
    }
  });
  ctx.restore(); ctx.globalAlpha = 1;
}

export const addKeys = (arr) => arr.forEach((w) => KEY.add(w));
export const dropKeys = (arr) => arr.forEach((w) => KEY.delete(w));

// Info-Pille oben (z. B. „TAG 1 · 06:12“)
export function infoBadge(ctx, txt, a = 1, o = {}) {
  if (a <= 0) return;
  reset(ctx); ctx.globalAlpha = a;
  ctx.font = '800 40px Montserrat'; const w = ctx.measureText(txt).width + 64, x = W / 2 - w / 2, y = o.y || 200;
  ctx.fillStyle = 'rgba(12,16,14,0.7)'; ctx.beginPath(); ctx.roundRect(x, y, w, 64, 32); ctx.fill();
  ctx.fillStyle = o.dot || '#ff8a1f'; ctx.beginPath(); ctx.arc(x + 30, y + 32, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x + 48, y + 33);
  ctx.globalAlpha = 1;
}
// Serienkopf „GRENZWALD · FOLGE 1“
export function seriesHeader(ctx, ep, a = 1) {
  if (a <= 0) return;
  reset(ctx); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '400 92px Anton'; ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#0b0f0c';
  ctx.strokeText('GRENZWALD', W / 2, 250); ctx.fillStyle = '#ffffff'; ctx.fillText('GRENZWALD', W / 2, 250);
  ctx.font = '800 40px Montserrat'; ctx.lineWidth = 10; const s = `FOLGE ${ep}`;
  ctx.strokeText(s, W / 2, 330); ctx.fillStyle = '#ff8a1f'; ctx.fillText(s, W / 2, 330);
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
}

// ---------------------------------------------------------------- Tages-Anzeigen
export function dayBadge(ctx, day, a = 1) {
  if (!day || a <= 0) return;
  reset(ctx); ctx.globalAlpha = a;
  const txt = `TAG ${day}/30`; ctx.font = '800 44px Montserrat'; const w = ctx.measureText(txt).width + 70, x = W / 2 - w / 2, y = 205;
  ctx.fillStyle = 'rgba(15,20,25,0.72)'; ctx.beginPath(); ctx.roundRect(x, y, w, 70, 35); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.roundRect(x + 28, y + 58, w - 56, 5, 3); ctx.fill(); ctx.fillStyle = '#ffd21f'; ctx.beginPath(); ctx.roundRect(x + 28, y + 58, (w - 56) * day / 30, 5, 3); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + 31);
  ctx.globalAlpha = 1;
}
// große Karte „TAG 18“, lt = Zeit seit Beginn, d = Dauer
export function dayCard(ctx, lt, d, day, o = {}) {
  reset(ctx);
  const inA = ease.out(lt / 0.25), outA = 1 - ease.in((lt - d + 0.22) / 0.22);
  const a = Math.min(inA, outA);
  ctx.fillStyle = `rgba(8,10,14,${0.45 * a})`; ctx.fillRect(0, 0, W, H);
  const slam = lt < 0.3 ? lerp(1.7, 1, ease.back(lt / 0.3)) : 1 + (lt - 0.3) * 0.04;
  const shake = lt > 0.18 && lt < 0.45 ? (hash(Math.floor(lt * 60)) - 0.5) * 18 : 0;
  ctx.save(); ctx.translate(W / 2 + shake, H * 0.44 + shake * 0.6); ctx.scale(slam, slam); ctx.globalAlpha = a;
  // Pinselband dahinter
  ctx.fillStyle = o.color || '#ffd21f'; ctx.save(); ctx.rotate(-0.05);
  ctx.beginPath(); const bw = lerp(0, 760, ease.out((lt - 0.05) / 0.3));
  ctx.moveTo(-bw / 2, -95); ctx.lineTo(bw / 2, -110); ctx.lineTo(bw / 2 - 20, 105); ctx.lineTo(-bw / 2 + 15, 95); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '400 250px Anton'; ctx.lineJoin = 'round';
  ctx.lineWidth = 26; ctx.strokeStyle = '#111'; ctx.strokeText(`TAG ${day}`, 0, 8);
  ctx.fillStyle = '#ffffff'; ctx.fillText(`TAG ${day}`, 0, 8);
  if (o.sub) { ctx.font = '800 50px Montserrat'; ctx.lineWidth = 12; ctx.strokeText(o.sub, 0, 175); ctx.fillStyle = o.subColor || '#ffd21f'; ctx.fillText(o.sub, 0, 175); }
  ctx.restore(); ctx.globalAlpha = 1;
}

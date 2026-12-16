// Zeichentrick-Grundlagen: Farben, Cel-Shading mit Kontur, Mathe-Helfer
export const INK = '#2a1c2b';
export const SHADOW = '#3a2858';
export const W = 1080, H = 1920;

// ---------- Mathe
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const easeIn = (x) => Math.pow(clamp(x), 3);
export const backOut = (x) => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export function rng(seed = 1) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function hash(i) { i = (i << 13) ^ i; return 1 - ((i * (i * i * 15731 + 789221) + 1376312589) & 0x7fffffff) / 1073741824; }
export function noise1(x, seed = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + seed * 131), hash(i + 1 + seed * 131), u); }
export const wob = (t, f = 1, seed = 0) => noise1(t * f, seed);

// ---------- Farben
const cache = new Map();
function rgb(c) {
  if (cache.has(c)) return cache.get(c);
  let r, g, b;
  if (c[0] === '#') { const h = c.length === 4 ? c.slice(1).split('').map((x) => x + x).join('') : c.slice(1); r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16); }
  else { [r, g, b] = c.match(/[\d.]+/g).map(Number); }
  const v = [r, g, b]; cache.set(c, v); return v;
}
export function mix(a, b, k) { const A = rgb(a), B = rgb(b); return `rgb(${Math.round(lerp(A[0], B[0], k))},${Math.round(lerp(A[1], B[1], k))},${Math.round(lerp(A[2], B[2], k))})`; }
export function rgba(c, a) { const A = rgb(c); return `rgba(${A[0]},${A[1]},${A[2]},${a})`; }
// Szenen-Tönung (warmes Kerzenlicht, kalter Winter …) wirkt auf alle Figuren-Farben
export const TONE = { color: '#ffffff', k: 0, shade: SHADOW };
export const tc = (c) => (TONE.k ? mix(c, TONE.color, TONE.k) : c);
export const dark = (c, k = 0.3) => mix(tc(c), TONE.shade, k);
export const light = (c, k = 0.3) => mix(tc(c), '#fff8e8', k);
export function setTone(color = '#ffffff', k = 0, shade = SHADOW) { TONE.color = color; TONE.k = k; TONE.shade = shade; }

// ---------- Licht: kommt in Bildschirmkoordinaten von oben links
export const LIGHT = { x: -0.55, y: -0.83 };
export function setLight(x, y) { const l = Math.hypot(x, y); LIGHT.x = x / l; LIGHT.y = y / l; }
function localDir(ctx, sx, sy) {
  const m = ctx.getTransform(); const det = m.a * m.d - m.b * m.c || 1;
  let lx = (m.d * sx - m.c * sy) / det, ly = (-m.b * sx + m.a * sy) / det; const l = Math.hypot(lx, ly) || 1;
  return [lx / l, ly / l];
}

// Cel-Shading: Grundfarbe, harte Schattenkante abgewandt vom Licht, Kontur
export function cel(ctx, path, color, { lw = 5, shade = 0.32, off = 9, ink = INK, hi = 0, stroke = true, alpha = 1 } = {}) {
  const base = tc(color);
  if (alpha < 1) { ctx.save(); ctx.globalAlpha *= alpha; }
  if (shade > 0) {
    ctx.fillStyle = mix(base, TONE.shade, shade); ctx.fill(path);
    const [lx, ly] = localDir(ctx, LIGHT.x, LIGHT.y);
    ctx.save(); ctx.clip(path); ctx.translate(lx * off, ly * off);
    if (hi > 0) { ctx.fillStyle = mix(base, '#fffaf0', hi); ctx.fill(path); ctx.translate(-lx * off * 0.45, -ly * off * 0.45); }
    ctx.fillStyle = base; ctx.fill(path);
    ctx.restore();
  } else { ctx.fillStyle = base; ctx.fill(path); }
  if (stroke && lw > 0) { ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = ink; ctx.stroke(path); }
  if (alpha < 1) ctx.restore();
}
// Glanzlicht (kleiner heller Streifen)
export function gloss(ctx, x, y, rx, ry, rot = -0.6, a = 0.55) {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
export function line(ctx, pts, { lw = 4, color = INK, close = false } = {}) {
  ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); if (close) ctx.closePath();
  ctx.lineWidth = lw; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
export function curve(ctx, x0, y0, cx, cy, x1, y1, { lw = 4, color = INK } = {}) {
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.lineWidth = lw; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.stroke();
}
// Pfad-Bausteine
export function P(fn) { const p = new Path2D(); fn(p); return p; }
export const ell = (x, y, rx, ry, rot = 0) => P((p) => p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2));
export const rr = (x, y, w, h, r) => P((p) => p.roundRect(x, y, w, h, r));
export function poly(pts, close = true) { return P((p) => { p.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i], pts[i + 1]); if (close) p.closePath(); }); }
// weiche, geschlossene Form durch Punkte (Catmull-Rom)
export function blob(pts, tension = 0.5) {
  return P((p) => {
    const n = pts.length / 2; const g = (i) => [pts[((i + n) % n) * 2], pts[((i + n) % n) * 2 + 1]];
    p.moveTo(...g(0));
    for (let i = 0; i < n; i++) {
      const [x0, y0] = g(i - 1), [x1, y1] = g(i), [x2, y2] = g(i + 1), [x3, y3] = g(i + 2);
      p.bezierCurveTo(x1 + (x2 - x0) * tension / 3, y1 + (y2 - y0) * tension / 3, x2 - (x3 - x1) * tension / 3, y2 - (y3 - y1) * tension / 3, x2, y2);
    }
    p.closePath();
  });
}
// verjüngte Röhre (Arm, Bein) von (0,0) nach (0,len)
export function limb(len, w0, w1) {
  return P((p) => { p.moveTo(-w0, 0); p.quadraticCurveTo(-w0 * 1.05, len * 0.5, -w1, len); p.arc(0, len, w1, Math.PI, 0, true); p.quadraticCurveTo(w0 * 1.05, len * 0.5, w0, 0); p.arc(0, 0, w0, 0, Math.PI, true); p.closePath(); });
}

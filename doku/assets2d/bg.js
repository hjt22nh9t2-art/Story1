// Gezeichnete 2D-Hintergründe und Requisiten im Zeichentrick-Stil
import { INK, cel, gloss, line, curve, P, ell, rr, poly, blob, mix, rgba, tc, dark, light, clamp, lerp, rng, noise1, wob } from './toon.js';

const TAU = Math.PI * 2;
export function sky(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
}
export function rect(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
// Wolke: mehrere Kreise, heller Rand oben, weiche Kontur
export function cloud(ctx, x, y, s = 1, { color = '#ffffff', shade = '#c9d6ea', ink = null, a = 1 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  const bumps = [[-90, 10, 50], [-40, -20, 62], [20, -30, 70], [80, -6, 54], [120, 18, 40], [-130, 26, 34]];
  const path = P((q) => { for (const [bx, by, r] of bumps) { q.moveTo(bx + r, by); q.arc(bx, by, r, 0, TAU); } q.rect(-150, 14, 300, 46); });
  ctx.fillStyle = shade; ctx.fill(path);
  ctx.save(); ctx.clip(path); ctx.translate(-8, -12); ctx.fillStyle = color; ctx.fill(path); ctx.restore();
  if (ink) { ctx.lineWidth = 4; ctx.strokeStyle = ink; ctx.save(); ctx.globalCompositeOperation = 'destination-over'; ctx.restore(); }
  ctx.restore();
}
export function clouds(ctx, t, items, opts) { for (const [x, y, s, v] of items) cloud(ctx, x + t * (v ?? 8), y, s, opts); }
export function sun(ctx, x, y, r, t, color = '#ffe08a') {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 4); g.addColorStop(0, rgba(color, 0.65)); g.addColorStop(1, rgba(color, 0)); ctx.fillStyle = g; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  ctx.restore(); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
// Hügelkette (gefüllt bis unten)
export function hills(ctx, x0, x1, y, amp, color, seed = 1, { bottom = 4000, freq = 0.004, ink = null, lw = 4, detail = 0.3 } = {}) {
  const path = P((q) => { q.moveTo(x0, bottom); for (let x = x0; x <= x1; x += 20) q.lineTo(x, y - amp * (0.5 + 0.5 * noise1(x * freq, seed)) - amp * detail * noise1(x * freq * 4, seed + 7)); q.lineTo(x1, bottom); q.closePath(); });
  ctx.fillStyle = tc(color); ctx.fill(path); if (ink) { ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke(path); }
  return path;
}
// Meer mit Wellenlinien und Schaum
export function sea(ctx, x0, x1, y, t, { top = '#4fa3c7', deep = '#1f5f8c', bottom = 3000, lines = '#bfe7f5', speed = 1 } = {}) {
  const g = ctx.createLinearGradient(0, y, 0, y + 700); g.addColorStop(0, top); g.addColorStop(1, deep); ctx.fillStyle = g; ctx.fillRect(x0, y, x1 - x0, bottom);
  ctx.save(); ctx.strokeStyle = rgba(lines, 0.55); ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const yy = y + 12 + i * i * 2.2, sc = 0.4 + i * 0.07; ctx.lineWidth = 2 + i * 0.25;
    for (let x = x0 + ((i * 97) % 160) - 160 + ((t * 30 * speed * (i % 2 ? 1 : -0.6)) % 160); x < x1; x += 160 * sc + 60) {
      ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + 18 * sc, yy - 7 * sc, x + 36 * sc, yy); ctx.stroke();
    }
  }
  ctx.restore();
}
// Brandung an einer Küstenlinie
export function foam(ctx, pts, t) {
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.setLineDash([26, 18]); ctx.lineDashOffset = -t * 30;
  ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.stroke(); ctx.restore();
}

// ---------- Gebäude
export function house(ctx, x, y, w, h, o = {}) {
  const { wall = '#f0d9b0', roof = '#c45a3a', roofH = 70, floors = 3, cols = 3, shutters = '#3d7a5a', door = true, sign = null, chimney = true, lw = 4, balcony = false, flat = false } = o;
  ctx.save(); ctx.translate(x, y);
  cel(ctx, rr(-w / 2, -h, w, h, 2), wall, { lw, off: 10, shade: 0.22 });
  // Putzflecken
  ctx.save(); ctx.globalAlpha *= 0.12; ctx.fillStyle = INK; const r = rng(Math.round(x + w)); for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(-w / 2 + r() * w, -h + r() * h, 10 + r() * 16, 5 + r() * 6, 0, 0, TAU); ctx.fill(); } ctx.restore();
  if (!flat) cel(ctx, poly([-w / 2 - 14, -h + 4, -w / 2 + 10, -h - roofH, w / 2 - 10, -h - roofH, w / 2 + 14, -h + 4]), roof, { lw, off: 8 });
  else cel(ctx, rr(-w / 2 - 8, -h - 16, w + 16, 20, 3), roof, { lw, off: 4 });
  if (chimney && !flat) cel(ctx, rr(w * 0.2, -h - roofH - 30, 26, 46, 2), mix(wall, '#7a5a4a', 0.4), { lw, off: 4 });
  const fh = (h - (door ? 0 : 0)) / floors;
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const wx = -w / 2 + (c + 0.5) * (w / cols), wy = -h + f * fh + fh * 0.22, ww = Math.min(44, w / cols * 0.5), wh = fh * 0.56;
    if (door && f === floors - 1 && c === Math.floor(cols / 2)) { cel(ctx, rr(wx - ww * 0.65, -fh * 0.78, ww * 1.3, fh * 0.78, [14, 14, 0, 0]), '#6a3e2a', { lw, off: 4 }); continue; }
    cel(ctx, rr(wx - ww / 2, wy, ww, wh, 3), '#2c3a52', { lw: lw * 0.8, off: 3, shade: 0.1 });
    ctx.fillStyle = 'rgba(160,210,240,0.35)'; ctx.fillRect(wx - ww / 2 + 4, wy + 4, ww * 0.35, wh * 0.4);
    if (shutters) for (const s of [-1, 1]) cel(ctx, rr(wx + s * ww * 0.5 + (s < 0 ? -ww * 0.36 : 0), wy, ww * 0.36, wh, 2), shutters, { lw: lw * 0.7, off: 2 });
    if (balcony && f === 1) cel(ctx, rr(wx - ww * 0.7, wy + wh - 4, ww * 1.4, 10, 2), '#3a3036', { lw: 3, off: 2 });
  }
  if (sign) { cel(ctx, rr(-w * 0.38, -h + 10, w * 0.76, 46, 6), '#efe3c2', { lw: 4, off: 3 }); ctx.fillStyle = INK; ctx.font = `700 ${sign.size || 26}px Oswald`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(sign.text, 0, -h + 34); }
  ctx.restore();
}
// Fahne an Stange, weht (kind: fr, uk, hrr, royal, ru, at)
export function flag(ctx, x, y, w, h, kind, t, { pole = 260, seed = 0, wind = 1 } = {}) {
  ctx.save(); ctx.translate(x, y);
  if (pole) { cel(ctx, rr(-5, -pole, 10, pole, 4), '#6a4a32', { lw: 3.5, off: 2 }); cel(ctx, ell(0, -pole - 6, 9, 9), '#e2b24a', { lw: 3, off: 2 }); }
  ctx.translate(4, -pole + 4);
  const N = 12; const pts = []; for (let i = 0; i <= N; i++) { const u = i / N; pts.push([u * w, Math.sin(u * 5 - t * 6 * wind + seed) * 10 * u * wind + u * 6]); }
  const shape = P((q) => { q.moveTo(0, 0); for (const [px, py] of pts) q.lineTo(px, py); for (let i = N; i >= 0; i--) q.lineTo(pts[i][0], pts[i][1] + h); q.closePath(); });
  ctx.save(); ctx.clip(shape);
  const band = (u0, u1, c) => { ctx.fillStyle = tc(c); ctx.beginPath(); const i0 = Math.round(u0 * N), i1 = Math.round(u1 * N); ctx.moveTo(pts[i0][0], pts[i0][1] - 20); for (let i = i0; i <= i1; i++) ctx.lineTo(pts[i][0], pts[i][1] - 20); for (let i = i1; i >= i0; i--) ctx.lineTo(pts[i][0], pts[i][1] + h + 20); ctx.fill(); };
  if (kind === 'fr') { band(0, 1 / 3 + 0.01, '#2448a6'); band(1 / 3, 2 / 3 + 0.01, '#f7f4ee'); band(2 / 3, 1, '#d12a34'); }
  else if (kind === 'uk') { band(0, 1, '#25356e'); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = h * 0.22; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, h + 10); ctx.moveTo(w, 0); ctx.lineTo(0, h + 10); ctx.stroke(); ctx.strokeStyle = '#c8202c'; ctx.lineWidth = h * 0.08; ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = h * 0.3; ctx.beginPath(); ctx.moveTo(w / 2, -20); ctx.lineTo(w / 2, h + 30); ctx.moveTo(0, h / 2 + 6); ctx.lineTo(w, h / 2 + 10); ctx.stroke(); ctx.strokeStyle = '#c8202c'; ctx.lineWidth = h * 0.18; ctx.stroke(); }
  else if (kind === 'hrr') { band(0, 1, '#f2c531'); ctx.save(); ctx.translate(w / 2, h / 2 + 8); eagle(ctx, h * 0.0085); ctx.restore(); }
  else if (kind === 'royal') { band(0, 1, '#f7f4ee'); ctx.fillStyle = '#e2b24a'; for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(w * (0.25 + i * 0.25), h / 2 + 6 * (i / 2)); fleur(ctx, h * 0.006); ctx.restore(); } }
  else if (kind === 'ru') { band(0, 1, '#ffffff'); ctx.fillStyle = '#2a4aa0'; ctx.fillRect(0, h / 3, w, h / 3 + 8); ctx.fillStyle = '#c8202c'; ctx.fillRect(0, h * 2 / 3 + 4, w, h / 3 + 20); }
  else if (kind === 'red') { band(0, 1, '#c8202c'); }
  // Faltenschatten
  for (let i = 1; i < N; i += 2) { const sh = Math.sin(i / N * 5 - t * 6 * wind + seed + 1.2); ctx.fillStyle = sh > 0 ? 'rgba(40,20,50,0.16)' : 'rgba(255,255,255,0.1)'; ctx.fillRect(pts[i][0], pts[i][1] - 20, w / N, h + 50); }
  ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(shape);
  ctx.restore();
}
export function eagle(ctx, s) { // stilisierter Doppeladler (Heiliges Römisches Reich)
  ctx.save(); ctx.scale(s, s); ctx.fillStyle = '#1b1820';
  for (const sx of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.bezierCurveTo(sx * 40, -60, sx * 120, -70, sx * 150, -30); ctx.lineTo(sx * 128, -22); ctx.lineTo(sx * 140, 0); ctx.lineTo(sx * 112, 2); ctx.lineTo(sx * 120, 26); ctx.lineTo(sx * 88, 22); ctx.bezierCurveTo(sx * 60, 30, sx * 30, 30, 0, 20); ctx.fill();
    ctx.beginPath(); ctx.moveTo(sx * 6, -30); ctx.quadraticCurveTo(sx * 20, -80, sx * 46, -84); ctx.lineTo(sx * 60, -78); ctx.lineTo(sx * 44, -70); ctx.quadraticCurveTo(sx * 28, -56, sx * 22, -26); ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(0, 20, 30, 50, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-26, 60); ctx.lineTo(0, 100); ctx.lineTo(26, 60); ctx.fill();
  ctx.fillStyle = '#c8202c'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 58, -78); ctx.lineTo(sx * 74, -72); ctx.lineTo(sx * 58, -70); ctx.fill(); }
  ctx.restore();
}
export function fleur(ctx, s) {
  ctx.save(); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, -60); ctx.quadraticCurveTo(22, -30, 0, 10); ctx.quadraticCurveTo(-22, -30, 0, -60);
  ctx.moveTo(4, 0); ctx.quadraticCurveTo(50, -40, 46, 0); ctx.quadraticCurveTo(40, 10, 10, 10); ctx.moveTo(-4, 0); ctx.quadraticCurveTo(-50, -40, -46, 0); ctx.quadraticCurveTo(-40, 10, -10, 10);
  ctx.rect(-26, 10, 52, 10); ctx.moveTo(0, 20); ctx.lineTo(10, 46); ctx.lineTo(-10, 46); ctx.fill(); ctx.restore();
}

// ---------- Flammen, Rauch, Kerzen
export function flame(ctx, x, y, s, t, seed = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const f = (k) => 1 + 0.18 * Math.sin(t * 13 + seed * 3 + k) + 0.1 * noise1(t * 6, seed + k);
  const layer = (sc, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-30 * sc, 0); ctx.bezierCurveTo(-40 * sc, -40 * sc * f(1), -10 * sc, -60 * sc * f(2), 4 * sc * Math.sin(t * 7 + seed), -120 * sc * f(3)); ctx.bezierCurveTo(14 * sc, -70 * sc * f(4), 44 * sc, -44 * sc * f(5), 30 * sc, 0); ctx.closePath(); ctx.fill(); };
  layer(1, '#e2452a'); layer(0.72, '#f99a2a'); layer(0.42, '#ffe27a');
  ctx.restore();
}
export function smoke(ctx, x, y, t, { n = 8, color = '#3a3038', a = 0.5, rise = 90, s = 1, seed = 0 } = {}) {
  ctx.save(); for (let i = 0; i < n; i++) { const ph = ((t * 0.25 + i / n + seed * 0.13) % 1); const yy = y - ph * rise * 8 * s, xx = x + Math.sin(ph * 5 + i + seed) * 60 * s + ph * 120 * s, r = (40 + ph * 140) * s; ctx.globalAlpha = a * (1 - ph) * Math.min(1, ph * 5); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(xx, yy, r, 0, TAU); ctx.fill(); } ctx.restore();
}
export function candle(ctx, x, y, s, t, seed = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cel(ctx, rr(-12, -80, 24, 80, 4), '#f4ecd8', { lw: 3.5, off: 3 });
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(0, -100, 0, 0, -100, 110); g.addColorStop(0, 'rgba(255,190,90,0.55)'); g.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = g; ctx.fillRect(-110, -210, 220, 220); ctx.restore();
  ctx.save(); ctx.translate(Math.sin(t * 9 + seed) * 1.5, -84); ctx.scale(0.3, 0.32 * (1 + 0.12 * Math.sin(t * 14 + seed))); flame(ctx, 0, 0, 1, t, seed); ctx.restore();
  ctx.restore();
}

// ---------- Möbel & Requisiten
export function table(ctx, x, y, w, h, { top = '#8a5a36', cloth = null } = {}) {
  ctx.save(); ctx.translate(x, y);
  for (const lx of [-w / 2 + 24, w / 2 - 34]) cel(ctx, rr(lx, -h, 14, h, 3), dark(top, 0.2), { lw: 4, off: 3 });
  cel(ctx, rr(-w / 2, -h - 22, w, 26, 5), top, { lw: 4.5, off: 5 });
  if (cloth) { cel(ctx, P((q) => { q.moveTo(-w / 2 - 6, -h - 20); q.lineTo(w / 2 + 6, -h - 20); q.lineTo(w / 2 + 12, -h + 60); q.quadraticCurveTo(0, -h + 76, -w / 2 - 12, -h + 60); q.closePath(); }), cloth, { lw: 4.5, off: 6 }); }
  ctx.restore();
}
export function book(ctx, x, y, s, { color = '#b0262e', title = 'CODE CIVIL', open = 0, glow = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (glow) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(0, -40, 0, 0, -40, 320); g.addColorStop(0, `rgba(255,220,140,${0.55 * glow})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(-330, -360, 660, 660); ctx.restore(); }
  if (open > 0.01) {
    const o = open;
    cel(ctx, P((q) => { q.moveTo(0, 0); q.quadraticCurveTo(-90 * o - 60, -20, -200 * o - 20, -10); q.lineTo(-200 * o - 20, -150); q.quadraticCurveTo(-90 * o - 50, -160, 0, -140); q.closePath(); }), '#f6eedb', { lw: 4.5, off: 5 });
    cel(ctx, P((q) => { q.moveTo(0, 0); q.quadraticCurveTo(90 * o + 60, -20, 200 * o + 20, -10); q.lineTo(200 * o + 20, -150); q.quadraticCurveTo(90 * o + 50, -160, 0, -140); q.closePath(); }), '#f6eedb', { lw: 4.5, off: 5 });
    ctx.strokeStyle = 'rgba(60,40,50,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-180 * o, -120 + i * 18); ctx.lineTo(-30, -122 + i * 18); ctx.moveTo(30, -122 + i * 18); ctx.lineTo(180 * o, -120 + i * 18); ctx.stroke(); }
  } else {
    cel(ctx, rr(-130, -40, 260, 40, 6), '#f3ead2', { lw: 4.5, off: 4 });
    cel(ctx, P((q) => { q.moveTo(-140, -38); q.lineTo(140, -38); q.lineTo(120, -190); q.lineTo(-120, -190); q.closePath(); }), color, { lw: 5, off: 8, hi: 0.25 });
    ctx.strokeStyle = tc('#e8b94a'); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-112, -52); ctx.lineTo(112, -52); ctx.lineTo(98, -176); ctx.lineTo(-98, -176); ctx.closePath(); ctx.stroke();
    ctx.save(); ctx.transform(1, 0, -0.08, 1, 0, 0); ctx.fillStyle = tc('#f2c64e'); ctx.font = '44px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const parts = title.split(' '); ctx.fillText(parts[0], 0, -136); ctx.fillText(parts.slice(1).join(' '), 0, -92); ctx.restore();
  }
  ctx.restore();
}
export function paper(ctx, x, y, w, h, rot = 0, { lines = 6, title = null, color = '#f6efdc' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); cel(ctx, rr(-w / 2, -h / 2, w, h, 4), color, { lw: 4, off: 4, shade: 0.15 });
  if (title) { ctx.fillStyle = INK; ctx.font = `700 ${Math.round(h * 0.13)}px Oswald`; ctx.textAlign = 'center'; ctx.fillText(title, 0, -h * 0.28); }
  ctx.strokeStyle = 'rgba(60,40,50,0.4)'; ctx.lineWidth = 3; for (let i = 0; i < lines; i++) { const yy = -h * 0.12 + i * h * 0.1; ctx.beginPath(); ctx.moveTo(-w * 0.38, yy); ctx.lineTo(w * (0.38 - (i % 3) * 0.08), yy); ctx.stroke(); }
  ctx.restore();
}
export function quill(ctx, x, y, s, rot = -0.6) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cel(ctx, P((q) => { q.moveTo(0, 0); q.quadraticCurveTo(-30, -90, 6, -220); q.quadraticCurveTo(36, -100, 0, 0); q.closePath(); }), '#f7f4ee', { lw: 3.5, off: 4 });
  line(ctx, [0, 0, 6, -210], { lw: 2.5, color: 'rgba(60,40,50,0.5)' }); line(ctx, [0, 0, -2, 18], { lw: 4 });
  ctx.restore();
}
export function chair(ctx, x, y, s, { color = '#8a3a2e', wood = '#6a4228' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cel(ctx, rr(-70, -330, 140, 220, 30), color, { lw: 5, off: 8 }); cel(ctx, rr(-80, -120, 160, 30, 10), color, { lw: 5, off: 5 });
  for (const lx of [-70, 56]) cel(ctx, rr(lx, -92, 14, 92, 4), wood, { lw: 4, off: 3 });
  ctx.restore();
}
export function windowFrame(ctx, x, y, w, h, t, { outside = ['#9ccfe8', '#e7f3f8'], sea = false, curtains = '#7a2a34', night = false } = {}) {
  ctx.save(); ctx.translate(x, y);
  const r = rr(-w / 2, -h, w, h, [w / 2, w / 2, 4, 4]);
  ctx.save(); ctx.clip(r); sky(ctx, -w / 2, -h, w, h, outside); if (sea) { ctx.fillStyle = '#3f8ab4'; ctx.fillRect(-w / 2, -h * 0.35, w, h); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { const yy = -h * 0.3 + i * 18; ctx.beginPath(); ctx.moveTo(-w / 2 + ((t * 20 + i * 40) % 60), yy); ctx.lineTo(-w / 2 + ((t * 20 + i * 40) % 60) + 40, yy); ctx.stroke(); } } ctx.restore();
  ctx.lineWidth = 14; ctx.strokeStyle = tc('#e9dfc8'); ctx.stroke(r); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(r);
  line(ctx, [0, -h, 0, 0], { lw: 10, color: tc('#e9dfc8') }); line(ctx, [-w / 2, -h * 0.45, w / 2, -h * 0.45], { lw: 10, color: tc('#e9dfc8') });
  if (curtains) for (const s of [-1, 1]) cel(ctx, P((q) => { q.moveTo(s * (w / 2 + 30), -h - 30); q.lineTo(s * (w / 2 - 30), -h - 30); q.quadraticCurveTo(s * (w / 2 - 10), -h * 0.5, s * (w / 2 - 40 + Math.sin(t) * 4), 10); q.lineTo(s * (w / 2 + 34), 10); q.closePath(); }), curtains, { lw: 4.5, off: 8 });
  ctx.restore();
}
// Segelschiff (Seitenansicht)
export function ship(ctx, x, y, s, t, { flagKind = 'uk', hull = '#5a3a2a', seed = 0 } = {}) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.3 + seed) * 4 * s); ctx.rotate(Math.sin(t * 1.1 + seed) * 0.02); ctx.scale(s, s);
  for (const [mx, mh] of [[-60, 260], [20, 300], [100, 220]]) { cel(ctx, rr(mx - 5, -mh, 10, mh, 3), '#4a3020', { lw: 3, off: 2 }); for (let k = 0; k < 2; k++) cel(ctx, P((q) => { const yy = -mh + 30 + k * 100; q.moveTo(mx - 60, yy); q.quadraticCurveTo(mx, yy - 10, mx + 60, yy); q.quadraticCurveTo(mx + 70, yy + 45, mx + 55, yy + 80); q.quadraticCurveTo(mx, yy + 90, mx - 55, yy + 80); q.quadraticCurveTo(mx - 70, yy + 45, mx - 60, yy); q.closePath(); }), '#f3ecd8', { lw: 3.5, off: 6 }); }
  cel(ctx, P((q) => { q.moveTo(-170, -30); q.lineTo(180, -40); q.quadraticCurveTo(170, 30, 120, 40); q.lineTo(-140, 40); q.quadraticCurveTo(-170, 20, -170, -30); q.closePath(); }), hull, { lw: 4.5, off: 7 });
  line(ctx, [-160, -10, 172, -18], { lw: 6, color: tc('#d9b44a') }); for (let i = 0; i < 8; i++) cel(ctx, rr(-130 + i * 36, 0, 14, 12, 2), '#1d1b22', { lw: 2, off: 1, shade: 0 });
  if (flagKind) flag(ctx, 20, -300, 70, 44, flagKind, t, { pole: 0, seed });
  ctx.restore();
}
// Gotische Säule
export function pillar(ctx, x, y, w, h, color = '#d9ccb2') {
  ctx.save(); ctx.translate(x, y); cel(ctx, rr(-w / 2, -h, w, h, 4), color, { lw: 5, off: 12, shade: 0.3 });
  for (const fx of [-0.25, 0, 0.25]) line(ctx, [fx * w, -h + 10, fx * w, -10], { lw: 3, color: rgba(INK, 0.35) });
  cel(ctx, rr(-w / 2 - 14, -26, w + 28, 26, 3), color, { lw: 4.5, off: 4 }); cel(ctx, rr(-w / 2 - 10, -h, w + 20, 24, 3), color, { lw: 4.5, off: 4 });
  ctx.restore();
}
export function roseWindow(ctx, x, y, r, t) {
  ctx.save(); ctx.translate(x, y);
  cel(ctx, ell(0, 0, r + 26, r + 26), '#cdbf9f', { lw: 5, off: 8 });
  const cols = ['#2f63c9', '#c8323c', '#f2c33e', '#3aa26a', '#7a3fc0', '#2f63c9'];
  for (let ring = 3; ring >= 1; ring--) for (let i = 0; i < 12; i++) { const a0 = (i / 12) * TAU + ring * 0.13, a1 = a0 + TAU / 12; ctx.fillStyle = cols[(i + ring) % cols.length]; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * ring / 3, a0, a1); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#2a1c2b'; ctx.stroke(); }
  ctx.fillStyle = '#f2c33e'; ctx.beginPath(); ctx.arc(0, 0, r * 0.18, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.6); g.addColorStop(0, `rgba(255,240,200,${0.35 + 0.05 * Math.sin(t)})`); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.fillRect(-r * 2, -r * 2, r * 4, r * 4); ctx.restore();
  ctx.restore();
}
export function gothicWindow(ctx, x, y, w, h, seed = 0) {
  ctx.save(); ctx.translate(x, y);
  const path = P((q) => { q.moveTo(-w / 2, 0); q.lineTo(-w / 2, -h + w * 0.6); q.quadraticCurveTo(-w / 2, -h, 0, -h - w * 0.2); q.quadraticCurveTo(w / 2, -h, w / 2, -h + w * 0.6); q.lineTo(w / 2, 0); q.closePath(); });
  const cols = ['#2f63c9', '#c8323c', '#f2c33e', '#3aa26a', '#7a3fc0']; const r = rng(seed + 3);
  ctx.save(); ctx.clip(path); for (let yy = -h - 40; yy < 0; yy += 34) for (let xx = -w / 2; xx < w / 2; xx += 30) { ctx.fillStyle = cols[Math.floor(r() * cols.length)]; ctx.fillRect(xx, yy, 30, 34); }
  ctx.strokeStyle = '#2a1c2b'; ctx.lineWidth = 4; for (let yy = -h - 40; yy < 0; yy += 34) { ctx.beginPath(); ctx.moveTo(-w, yy); ctx.lineTo(w, yy); ctx.stroke(); } for (let xx = -w / 2; xx < w / 2; xx += 30) { ctx.beginPath(); ctx.moveTo(xx, -h - 40); ctx.lineTo(xx, 0); ctx.stroke(); }
  ctx.restore(); ctx.lineWidth = 8; ctx.strokeStyle = tc('#bfb093'); ctx.stroke(path); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(path);
  ctx.restore();
}
// Zwiebelturm (Moskau)
export function onionTower(ctx, x, y, w, h, color, t) {
  ctx.save(); ctx.translate(x, y);
  cel(ctx, rr(-w / 2, -h, w, h, 3), '#e9dcc4', { lw: 4.5, off: 8 });
  for (let i = 0; i < 3; i++) cel(ctx, rr(-w * 0.18, -h + 40 + i * (h / 3.5), w * 0.36, 40, [16, 16, 2, 2]), '#2b3046', { lw: 3, off: 2 });
  cel(ctx, P((q) => { q.moveTo(-w * 0.62, -h); q.bezierCurveTo(-w * 0.9, -h - w * 0.6, -w * 0.1, -h - w * 0.8, 0, -h - w * 1.35); q.bezierCurveTo(w * 0.1, -h - w * 0.8, w * 0.9, -h - w * 0.6, w * 0.62, -h); q.closePath(); }), color, { lw: 4.5, off: 10, hi: 0.3 });
  line(ctx, [0, -h - w * 1.35, 0, -h - w * 1.7], { lw: 5, color: tc('#e2b24a') }); line(ctx, [-14, -h - w * 1.58, 14, -h - w * 1.58], { lw: 5, color: tc('#e2b24a') });
  ctx.restore();
}
// Zelt-Innenraum-Plane
export function tentBack(ctx, x0, x1, y0, y1, t) {
  ctx.fillStyle = tc('#d8c9a0'); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.strokeStyle = 'rgba(90,60,40,0.28)'; ctx.lineWidth = 6; for (let x = x0; x < x1; x += 140) { ctx.beginPath(); ctx.moveTo(x + Math.sin(t + x) * 3, y0); ctx.quadraticCurveTo(x + 40, (y0 + y1) / 2, x + Math.sin(t * 0.7 + x) * 4, y1); ctx.stroke(); }
}
// Ferne Menschenmenge (Silhouetten mit Wippen)
export function crowdFar(ctx, x0, x1, y, t, { color = '#5a4a6a', rows = 3, seed = 1, scale = 1, hats = true, flags = 0, flagKind = 'fr', cheer = 0 } = {}) {
  const r = rng(seed);
  for (let row = 0; row < rows; row++) {
    const yy = y + row * 34 * scale, sc = scale * (0.8 + row * 0.12); const c = mix(color, '#1c1424', row * 0.12);
    for (let x = x0 + r() * 40; x < x1; x += (34 + r() * 22) * sc) {
      const ph = r() * 10, b = Math.abs(Math.sin(t * (3 + r() * 2) + ph)) * 8 * (0.4 + cheer); ctx.fillStyle = tc(c);
      ctx.beginPath(); ctx.ellipse(x, yy - 40 * sc - b, 22 * sc, 40 * sc, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(x, yy - 92 * sc - b, 17 * sc, 0, TAU); ctx.fill();
      if (hats && r() < 0.45) { ctx.fillStyle = tc(r() < 0.5 ? '#b8262e' : '#2a2430'); ctx.beginPath(); ctx.ellipse(x, yy - 106 * sc - b, 18 * sc, 9 * sc, 0, 0, TAU); ctx.fill(); }
      if (cheer && r() < 0.35) { ctx.strokeStyle = tc(c); ctx.lineWidth = 9 * sc; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 14 * sc, yy - 66 * sc - b); ctx.lineTo(x + 26 * sc + Math.sin(t * 8 + ph) * 8 * sc, yy - 120 * sc - b); ctx.stroke(); }
    }
  }
  for (let i = 0; i < flags; i++) { const fx = lerp(x0 + 100, x1 - 100, (i + 0.5) / flags); flag(ctx, fx, y + 10, 90 * scale, 60 * scale, flagKind, t, { pole: 230 * scale, seed: i * 1.7 }); }
}
// Partikel: Schnee, Regen, Staub, Funken (Bildschirmraum)
export function snow(ctx, t, { n = 160, w = 1080, h = 1920, wind = 60, a = 0.9, seed = 2, size = 1 } = {}) {
  const r = rng(seed); ctx.save(); ctx.fillStyle = `rgba(255,255,255,${a})`;
  for (let i = 0; i < n; i++) { const sp = 80 + r() * 140, z = 0.4 + r() * 1.2; const x = ((r() * w + t * wind * z + Math.sin(t * 1.5 + i) * 20) % (w + 40) + w + 40) % (w + 40) - 20; const y = (r() * h + t * sp * z) % (h + 40) - 20; ctx.beginPath(); ctx.arc(x, y, 3 * z * size, 0, TAU); ctx.fill(); }
  ctx.restore();
}
export function rain(ctx, t, { n = 220, w = 1080, h = 1920, a = 0.35, seed = 3 } = {}) {
  const r = rng(seed); ctx.save(); ctx.strokeStyle = `rgba(200,215,235,${a})`; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < n; i++) { const sp = 1600 + r() * 900; const x = (r() * (w + 300) + t * 260) % (w + 300) - 150; const y = (r() * h + t * sp) % (h + 120) - 60; ctx.moveTo(x, y); ctx.lineTo(x - 14, y - 60); }
  ctx.stroke(); ctx.restore();
}
export function embers(ctx, t, { n = 60, w = 1080, h = 1920, seed = 5 } = {}) {
  const r = rng(seed); ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) { const sp = 60 + r() * 140; const x = (r() * w + Math.sin(t * 2 + i) * 40) % w; const y = h - ((r() * h + t * sp) % h); ctx.fillStyle = `rgba(255,${150 + Math.floor(r() * 80)},60,${0.5 + 0.5 * Math.sin(t * 6 + i)})`; ctx.beginPath(); ctx.arc(x, y, 2 + r() * 4, 0, TAU); ctx.fill(); }
  ctx.restore();
}
export function dust(ctx, t, { n = 40, w = 1080, h = 1920, seed = 9, color = '255,240,200', a = 0.35 } = {}) {
  const r = rng(seed); ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) { const x = (r() * w + Math.sin(t * 0.3 + i) * 60 + t * 8) % w; const y = (r() * h + Math.cos(t * 0.25 + i) * 50 - t * 6 + h) % h; ctx.fillStyle = `rgba(${color},${a * (0.5 + 0.5 * Math.sin(t + i))})`; ctx.beginPath(); ctx.arc(x, y, 2 + r() * 3, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// Lineal / Messlatte
export function ruler(ctx, x, y, h, max = 2.0) {
  ctx.save(); ctx.translate(x, y);
  cel(ctx, rr(-42, -h - 20, 84, h + 20, 6), '#f0dfb4', { lw: 5, off: 6 });
  ctx.fillStyle = INK; ctx.font = '700 24px Oswald'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (let i = 0; i <= max * 10; i++) { const yy = -i / (max * 10) * h; const big = i % 5 === 0; line(ctx, [42, yy, big ? 10 : 24, yy], { lw: big ? 4 : 2.5 }); if (i % 2 === 0 && i > 0) ctx.fillText((i / 10).toFixed(1).replace('.', ','), 2, yy); }
  ctx.restore();
}
export function spyglass(ctx, s = 1) { ctx.save(); ctx.scale(s, s); cel(ctx, rr(-10, -6, 120, 22, 8), '#3a2a24', { lw: 4, off: 3 }); cel(ctx, rr(60, -10, 70, 30, 8), '#c9a24a', { lw: 4, off: 3, hi: 0.3 }); ctx.restore(); }
export function suitcase(ctx, s = 1) { ctx.save(); ctx.scale(s, s); cel(ctx, rr(-40, 10, 80, 60, 8), '#8a5a32', { lw: 4.5, off: 5 }); cel(ctx, rr(-14, 0, 28, 14, 6), '#5a3a22', { lw: 3.5, off: 2 }); line(ctx, [-40, 34, 40, 34], { lw: 3, color: rgba(INK, 0.5) }); ctx.restore(); }
export function newspaper(ctx, x, y, w, h, rot, title, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); cel(ctx, rr(-w / 2, -h / 2, w, h, 3), '#f1e8d0', { lw: 4.5, off: 5, shade: 0.15 });
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.font = `${Math.round(w * 0.12)}px Anton`; ctx.fillText(title, 0, -h / 2 + w * 0.16);
  line(ctx, [-w * 0.44, -h / 2 + w * 0.21, w * 0.44, -h / 2 + w * 0.21], { lw: 3 });
  ctx.strokeStyle = 'rgba(40,30,40,0.35)'; ctx.lineWidth = 3; for (let c = 0; c < 3; c++) for (let i = 0; i < 12; i++) { const xx = -w * 0.42 + c * w * 0.29, yy = -h / 2 + w * 0.28 + i * h * 0.055; if (yy < h / 2 - 20) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + w * 0.25 - (i % 4) * 6, yy); ctx.stroke(); } }
  ctx.restore();
}
export function hatAlone(ctx, x, y, s, rot = 0) { // Zweispitz einzeln (z. B. im Schlamm)
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const w = 160, h = 90;
  cel(ctx, P((q) => { q.moveTo(-w, 18); q.quadraticCurveTo(-w * 0.75, -18, -w * 0.35, -h * 0.72); q.quadraticCurveTo(0, -h - 10, w * 0.35, -h * 0.72); q.quadraticCurveTo(w * 0.75, -18, w, 18); q.quadraticCurveTo(w * 0.4, 0, 0, 2); q.quadraticCurveTo(-w * 0.4, 0, -w, 18); q.closePath(); }), '#1b1922', { lw: 6, off: 10, shade: 0.4 });
  curve(ctx, -w * 0.82, 10, 0, -14, w * 0.82, 10, { lw: 6, color: tc('#c9a24a') });
  cel(ctx, ell(w * 0.42, -30, 22, 22), '#2448a6', { lw: 4, off: 2, shade: 0 }); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(w * 0.42, -30, 14, 0, 7); ctx.fill(); ctx.fillStyle = '#d12a34'; ctx.beginPath(); ctx.arc(w * 0.42, -30, 7, 0, 7); ctx.fill();
  ctx.restore();
}

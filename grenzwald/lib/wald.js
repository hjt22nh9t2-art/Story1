// GRENZWALD – Kulissen & Requisiten (Wald, LUMEN-Technik, Gegenstände). Flächiger 2D-Cartoon-Stil.
import { LINE, blob, fillStroke, ellipse, tube, glow, rng, noise, hash, lerp, clamp } from './core.js';

export const WC = {
  haze: '#a9cdb8', haze2: '#6f9e84', far: '#86ad98', farSh: '#73998a', mid: '#557d63', midSh: '#43664f',
  bark: '#6e5039', barkSh: '#4f3828', barkHi: '#8a684b', moss: '#6f9a3c', mossSh: '#4e7a2c', ground: '#4d6433', groundSh: '#3a4e26',
  fern: '#3f8a45', fernSh: '#2c6a35', canopy: '#2d6644', canopySh: '#1f4c33', canopyHi: '#3f7f52',
  lumen: '#e0322a', band: '#ff8a1f', metal: '#c9ccc8', metalSh: '#9a9e9a',
};
const BIG = { x0: -2600, y0: -3600, x1: 2600, y1: 2600 };

// ------------------------------------------------------------------ Wald-Hintergrund in Schichten
// gy = Bodenlinie (Welt), o.px = Kamera-x für Parallaxe, o.seed, o.fog (0..1), o.B
export function forest(ctx, t, gy, o = {}) {
  const B = o.B || BIG, px = o.px || 0, seed = o.seed || 1;
  const g = ctx.createLinearGradient(0, gy - 2200, 0, gy);
  g.addColorStop(0, o.top || '#cfe6d6'); g.addColorStop(1, o.haze || WC.haze);
  ctx.fillStyle = g; ctx.fillRect(B.x0, B.y0, B.x1 - B.x0, gy - B.y0 + 4);
  // ferne Tannen-Silhouetten
  const r = rng(seed * 13 + 1);
  ctx.save(); ctx.translate(px * 0.6, 0);
  for (let i = 0; i < 34; i++) {
    const x = lerp(B.x0 - 400, B.x1 + 400, r()), h = 700 + r() * 700;
    pineSil(ctx, x, gy - 60, h, h * 0.28, i % 2 ? WC.far : WC.farSh);
  }
  ctx.restore();
  fogBand(ctx, t, gy - 260, 380, 0.55 * (o.fog ?? 1), B, o.fogCol);
  // mittlere Stämme
  const r2 = rng(seed * 7 + 3);
  ctx.save(); ctx.translate(px * 0.35, 0);
  for (let i = 0; i < 18; i++) {
    const x = lerp(B.x0 - 300, B.x1 + 300, r2()), w = 40 + r2() * 46;
    ctx.fillStyle = WC.mid; ctx.fillRect(x - w / 2, B.y0, w, gy - B.y0 - 20);
    ctx.fillStyle = WC.midSh; ctx.fillRect(x + w * 0.15, B.y0, w * 0.35, gy - B.y0 - 20);
    // Äste
    ctx.strokeStyle = WC.mid; ctx.lineWidth = 10; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { const yy = gy - 900 - r2() * 1400, s = r2() < 0.5 ? -1 : 1; ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + s * 90, yy - 40, x + s * 170, yy - 120); ctx.stroke(); }
  }
  ctx.restore();
  fogBand(ctx, t * 1.3, gy - 120, 260, 0.35 * (o.fog ?? 1), B, o.fogCol);
  ground(ctx, t, gy, o);
}
function pineSil(ctx, x, y, h, w, col) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - h);
  const n = 6;
  for (let i = 1; i <= n; i++) { const yy = y - h + (h * i) / n, ww = (w * i) / n; ctx.lineTo(x + ww, yy); ctx.lineTo(x + ww * 0.55, yy - 4); }
  ctx.lineTo(x + w * 0.1, y); ctx.lineTo(x - w * 0.1, y);
  for (let i = n; i >= 1; i--) { const yy = y - h + (h * i) / n, ww = (w * i) / n; ctx.lineTo(x - ww * 0.55, yy - 4); ctx.lineTo(x - ww, yy); }
  ctx.closePath(); ctx.fill();
}
export function fogBand(ctx, t, y, h, a, B = BIG, col) {
  if (a <= 0) return;
  for (let i = 0; i < 9; i++) {
    const x = ((i * 640 + t * 22) % (B.x1 - B.x0 + 1200)) + B.x0 - 600, yy = y + Math.sin(i * 2.3) * h * 0.25;
    const g = ctx.createRadialGradient(x, yy, 0, x, yy, h * 1.6);
    g.addColorStop(0, col || `rgba(235,242,238,${a})`); g.addColorStop(1, 'rgba(235,242,238,0)');
    if (col) ctx.globalAlpha = a;
    ctx.fillStyle = g; ctx.fillRect(x - h * 1.6, yy - h * 1.6, h * 3.2, h * 3.2); ctx.globalAlpha = 1;
  }
}
export function ground(ctx, t, gy, o = {}) {
  const B = o.B || BIG;
  const g = ctx.createLinearGradient(0, gy, 0, gy + 900); g.addColorStop(0, o.groundTop || '#5d7640'); g.addColorStop(1, WC.groundSh);
  ctx.fillStyle = g; ctx.fillRect(B.x0, gy - 2, B.x1 - B.x0, B.y1 - gy + 2);
  const r = rng((o.seed || 1) * 31 + 5);
  for (let i = 0; i < 90; i++) {
    const x = lerp(B.x0, B.x1, r()), y = gy + 20 + Math.pow(r(), 1.6) * (B.y1 - gy), s = 0.5 + (y - gy) / 700;
    const k = r();
    if (k < 0.45) { ctx.fillStyle = r() < 0.5 ? WC.moss : WC.mossSh; ellipse(ctx, x, y, 40 * s + r() * 40 * s, 10 * s + r() * 6 * s); ctx.fill(); }
    else if (k < 0.8) { ctx.fillStyle = ['#a8642e', '#c9893a', '#7d4a26'][Math.floor(r() * 3)]; ctx.save(); ctx.translate(x, y); ctx.rotate(r() * 6); ellipse(ctx, 0, 0, 12 * s, 6 * s); ctx.fill(); ctx.restore(); }
    else { ctx.fillStyle = '#3a4a2a'; ellipse(ctx, x, y, 18 * s, 6 * s); ctx.fill(); }
  }
}

// großer Baumstamm im Vordergrund (bis zum oberen Bildrand)
export function tree(ctx, x, gy, w, o = {}) {
  const top = o.top ?? -4000, col = o.col || WC.bark;
  ctx.save();
  // Wurzelanlauf
  blob(ctx, [[x - w * 0.5, top], [x - w * 0.52, gy - 200], [x - w * 0.95, gy + 10], [x - w * 0.2, gy - 10], [x, gy + 6], [x + w * 0.25, gy - 8], [x + w * 0.95, gy + 12], [x + w * 0.52, gy - 200], [x + w * 0.5, top]], false);
  ctx.lineTo(x - w * 0.5, top); fillStroke(ctx, col, o.lw ?? 5);
  // Schattenseite + Rinde
  ctx.save(); ctx.beginPath(); ctx.rect(x - w, top, w * 2, gy - top + 20); ctx.clip();
  ctx.fillStyle = WC.barkSh; ctx.globalAlpha = 0.6; ctx.fillRect(x + w * 0.16, top, w * 0.36, gy - top); ctx.globalAlpha = 1;
  const r = rng(o.seed || 3);
  ctx.strokeStyle = 'rgba(30,18,10,0.45)'; ctx.lineWidth = Math.max(3, w * 0.025); ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const xx = x + (r() - 0.5) * w * 0.8, y0 = lerp(top, gy - 60, r()), l = 80 + r() * 260; ctx.beginPath(); ctx.moveTo(xx, y0); ctx.quadraticCurveTo(xx + (r() - 0.5) * 20, y0 + l / 2, xx + (r() - 0.5) * 10, y0 + l); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(200,170,130,0.25)'; for (let i = 0; i < 8; i++) { const xx = x - w * 0.3 + r() * w * 0.3, y0 = lerp(top, gy - 60, r()); ctx.beginPath(); ctx.moveTo(xx, y0); ctx.lineTo(xx, y0 + 120); ctx.stroke(); }
  // Moos unten
  ctx.fillStyle = WC.moss; blob(ctx, [[x - w * 0.6, gy + 10], [x - w * 0.5, gy - 120], [x - w * 0.2, gy - 60], [x - w * 0.05, gy - 150], [x + w * 0.2, gy - 50], [x + w * 0.6, gy + 10]]); ctx.fill();
  if (o.mark) { // Kerbe (Wiedererkennung: „derselbe Baum“)
    ctx.fillStyle = '#e7cf9e'; ctx.beginPath(); ctx.moveTo(x - w * 0.18, gy - 760); ctx.lineTo(x + w * 0.12, gy - 800); ctx.lineTo(x + w * 0.1, gy - 740); ctx.lineTo(x - w * 0.16, gy - 720); ctx.closePath(); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = LINE; ctx.stroke();
  }
  ctx.restore(); ctx.restore();
}

// Farn
export function fern(ctx, x, y, s, t = 0, o = {}) {
  const n = o.n || 7, col = o.col || WC.fern, sh = o.sh || WC.fernSh, lw = o.lw ?? 3.5;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.32 + Math.sin(t * 1.3 + i + x * 0.01) * 0.03 * (o.wind ?? 1);
    frond(ctx, x, y, a, s * (0.75 + 0.25 * Math.cos((i - (n - 1) / 2) * 0.5)), i % 2 ? col : sh, lw);
  }
}
function frond(ctx, x, y, a, L, col, lw) {
  const pts = []; const bend = Math.sign(Math.cos(a)) * 0.9;
  for (let k = 0; k <= 10; k++) { const u = k / 10, aa = a + bend * u * u; pts.push([x + Math.cos(a) * L * u + Math.cos(aa) * L * 0.1 * u, y + Math.sin(a) * L * u + u * u * L * 0.35]); }
  ctx.fillStyle = col; ctx.strokeStyle = LINE; ctx.lineWidth = lw;
  for (let k = 1; k < 10; k++) {
    const [px, py] = pts[k], [qx, qy] = pts[k + 1], dir = Math.atan2(qy - py, qx - px), lf = L * 0.16 * (1 - k / 12);
    for (const sg of [-1, 1]) { ctx.save(); ctx.translate(px, py); ctx.rotate(dir + sg * 1.0); ellipse(ctx, lf * 0.5, 0, lf * 0.55, lf * 0.2); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts) ctx.lineTo(p[0], p[1]); ctx.strokeStyle = LINE; ctx.lineWidth = lw * 1.3; ctx.stroke();
}

// Blätterdach (von unten gesehen) – Lücken zeigen den Himmel
export function canopy(ctx, t, o = {}) {
  const B = o.B || BIG, r = rng(o.seed || 9);
  ctx.fillStyle = o.sky || '#d8ecf0'; ctx.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
  // Stämme laufen zur Mitte zusammen (Froschperspektive)
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.3, x0 = Math.cos(a) * 2400, y0 = Math.sin(a) * 2400;
    ctx.beginPath(); ctx.moveTo(x0 - 90, y0 - 90); ctx.lineTo(Math.cos(a) * 260 - 20, Math.sin(a) * 260); ctx.lineTo(Math.cos(a) * 260 + 20, Math.sin(a) * 260); ctx.lineTo(x0 + 90, y0 + 90); ctx.closePath(); fillStroke(ctx, WC.bark, 5);
  }
  for (let i = 0; i < 70; i++) {
    const a = r() * Math.PI * 2, d = 260 + r() * 1500, x = Math.cos(a) * d, y = Math.sin(a) * d, s = 140 + r() * 220;
    const sw = Math.sin(t * 0.8 + i) * 6;
    ctx.fillStyle = i % 3 === 0 ? WC.canopySh : i % 3 === 1 ? WC.canopy : WC.canopyHi;
    ctx.beginPath(); for (let k = 0; k < 6; k++) { const aa = r() * 6.28, rr = s * (0.4 + r() * 0.4); ctx.moveTo(x + sw + Math.cos(aa) * s * 0.4 + rr, y + Math.sin(aa) * s * 0.4); ctx.arc(x + sw + Math.cos(aa) * s * 0.4, y + Math.sin(aa) * s * 0.4, rr, 0, 7); } ctx.fill();
  }
}

// Bodennebel / Morgennebel über die ganze Szene
export function mist(ctx, t, y, a = 0.6, o = {}) { fogBand(ctx, t, y, o.h || 300, a, o.B || BIG, o.col); }

// ------------------------------------------------------------------ LUMEN
export function lumenLogo(ctx, x, y, r, o = {}) {
  ctx.save(); ctx.translate(x, y);
  ellipse(ctx, 0, 0, r, r); fillStroke(ctx, o.col || WC.lumen, o.lw ?? r * 0.08, o.line || LINE);
  ctx.fillStyle = o.fg || '#ffffff';
  ctx.fillRect(-r * 0.07, -r * 0.05, r * 0.14, r * 0.62);
  ctx.beginPath(); ctx.moveTo(0, -r * 0.66); ctx.lineTo(r * 0.42, -r * 0.02); ctx.lineTo(r * 0.2, -r * 0.02); ctx.lineTo(r * 0.5, r * 0.32); ctx.lineTo(-r * 0.5, r * 0.32); ctx.lineTo(-r * 0.2, -r * 0.02); ctx.lineTo(-r * 0.42, -r * 0.02); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// Drohne: schwarzer Quadrokopter mit EINEM roten Auge. o.eye 0..1 (Leuchtkraft), o.tilt
export function drone(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0); ctx.scale(s, s);
  const lw = o.lw ?? 6;
  for (const sg of [-1, 1]) {
    tube(ctx, [[sg * 40, -10], [sg * 190, -40]], 20, '#22252b', lw);
    ctx.beginPath(); ctx.roundRect(sg * 190 - 18, -66, 36, 40, 8); fillStroke(ctx, '#2c3038', lw);
    // Rotorblätter (Bewegungsunschärfe)
    ctx.save(); ctx.translate(sg * 190, -70);
    ctx.fillStyle = 'rgba(180,190,200,0.35)'; ellipse(ctx, 0, 0, 120, 16); ctx.fill();
    const a = t * 50 + sg; ctx.strokeStyle = 'rgba(30,30,35,0.7)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-Math.cos(a) * 115, -Math.sin(a) * 10); ctx.lineTo(Math.cos(a) * 115, Math.sin(a) * 10); ctx.stroke();
    ctx.restore();
  }
  blob(ctx, [[-110, -20], [-90, -60], [0, -74], [90, -60], [110, -20], [80, 40], [0, 56], [-80, 40]]); fillStroke(ctx, '#1b1d22', lw);
  ctx.fillStyle = '#343842'; blob(ctx, [[-80, -40], [0, -60], [80, -40], [40, -30], [-40, -30]]); ctx.fill();
  lumenLogo(ctx, -66, 4, 18, { lw: 2 });
  // Auge
  ellipse(ctx, 22, 10, 40, 40); fillStroke(ctx, '#0b0b0e', lw);
  const e = o.eye ?? 1;
  ellipse(ctx, 22, 10, 26, 26); ctx.fillStyle = `rgb(${120 + 135 * e},${20 + 30 * e},${20 + 20 * e})`; ctx.fill();
  ellipse(ctx, 14, 2, 8, 8); ctx.fillStyle = `rgba(255,220,210,${0.5 + 0.5 * e})`; ctx.fill();
  // Antenne
  tube(ctx, [[-30, -70], [-40, -110]], 5, '#22252b', 3);
  ctx.restore();
}
// Leuchten der Drohne (nach dem Grading zeichnen!)
export function droneGlow(ctx, x, y, s, a = 1) {
  glow(ctx, x + 22 * s, y + 10 * s, 260 * s, 'rgba(255,40,30,0.75)', a);
  glow(ctx, x + 22 * s, y + 10 * s, 60 * s, 'rgba(255,200,190,0.9)', a);
}
// roter Scan-Kegel von (x,y) nach (tx,ty) mit Breite w
export function scanBeam(ctx, x, y, tx, ty, w, a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(x, y, tx, ty); g.addColorStop(0, `rgba(255,50,40,${0.55 * a})`); g.addColorStop(1, `rgba(255,50,40,${0.18 * a})`);
  const ang = Math.atan2(ty - y, tx - x), nx = -Math.sin(ang), ny = Math.cos(ang);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx + nx * w, ty + ny * w); ctx.lineTo(tx - nx * w, ty - ny * w); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// Warnschild am Pfahl. Text zeigt nach vorne.
export function sign(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const lw = o.lw ?? 6;
  ctx.beginPath(); ctx.rect(-18, -760, 36, 760); fillStroke(ctx, WC.metalSh, lw);
  ctx.save(); ctx.rotate(o.rot || 0);
  ctx.beginPath(); ctx.roundRect(-300, -1180, 600, 440, 16); fillStroke(ctx, '#f4f1e8', lw);
  ctx.beginPath(); ctx.roundRect(-300, -1180, 600, 120, [16, 16, 0, 0]); fillStroke(ctx, WC.lumen, lw);
  // Rost & Schmutz
  ctx.fillStyle = 'rgba(140,80,40,0.25)'; ellipse(ctx, 240, -790, 50, 22); ctx.fill(); ellipse(ctx, -260, -900, 24, 40); ctx.fill();
  for (const [sx, sy] of [[-275, -1155], [275, -1155], [-275, -765], [275, -765]]) { ellipse(ctx, sx, sy, 8, 8); fillStroke(ctx, '#9a9e9a', 2); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff';
  ctx.font = '400 92px Anton'; ctx.fillText('SPERRZONE', 30, -1118);
  lumenLogo(ctx, -230, -1118, 40, { col: '#ffffff', fg: WC.lumen, lw: 0 });
  ctx.fillStyle = '#1c1c1c'; ctx.font = '400 108px Anton'; ctx.fillText('VERLASSEN', 0, -955);
  ctx.font = '400 84px Anton'; ctx.fillText('VERBOTEN', 0, -840);
  ctx.font = '800 22px Montserrat'; ctx.fillStyle = '#555'; ctx.fillText('LUMEN STIFTUNG · AREAL 7', 0, -778);
  if (o.circle) { // rote Markierung um „VERLASSEN“
    const k = clamp(o.circle); ctx.strokeStyle = '#ff3b2f'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(0, -955, 300, 85, -0.04, -1.6, -1.6 + k * Math.PI * 2.1); ctx.stroke();
  }
  ctx.restore(); ctx.restore();
}
// Zaun mit Stacheldraht von x0 bis x1, Boden y, Höhe h
export function fence(ctx, x0, x1, y, h, o = {}) {
  const lw = o.lw ?? 5, step = o.step || 360;
  ctx.save();
  // Maschendraht
  ctx.strokeStyle = o.mesh || 'rgba(70,78,80,0.65)'; ctx.lineWidth = o.meshW || 3;
  const m = o.cell || 46; ctx.beginPath();
  for (let x = x0 - h; x < x1; x += m) { ctx.moveTo(x, y); ctx.lineTo(x + h * 0.9, y - h * 0.9); ctx.moveTo(x + h * 0.9, y); ctx.lineTo(x, y - h * 0.9); }
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y - h * 0.9, x1 - x0, h * 0.9); ctx.clip();
  ctx.beginPath(); for (let x = x0 - h; x < x1; x += m) { ctx.moveTo(x, y); ctx.lineTo(x + h * 0.9, y - h * 0.9); ctx.moveTo(x + h * 0.9, y); ctx.lineTo(x, y - h * 0.9); } ctx.stroke(); ctx.restore();
  // Pfosten
  for (let x = x0; x <= x1; x += step) { ctx.beginPath(); ctx.rect(x - 10, y - h, 20, h); fillStroke(ctx, o.post || '#7d8486', lw); ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x - 40, y - h - 50); ctx.lineWidth = 10; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = o.post || '#7d8486'; ctx.stroke(); }
  // obere Stange + Stacheldraht
  ctx.beginPath(); ctx.moveTo(x0, y - h * 0.9); ctx.lineTo(x1, y - h * 0.9); ctx.lineWidth = 12; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = o.post || '#7d8486'; ctx.stroke();
  for (const dy of [0, 26]) {
    ctx.beginPath(); for (let x = x0; x < x1; x += 20) ctx.lineTo(x - 40 * (dy / 26), y - h - 10 - dy + Math.sin(x * 0.2) * 5); ctx.lineWidth = 3; ctx.strokeStyle = '#3a3f42'; ctx.stroke();
    for (let x = x0; x < x1; x += 60) { const xx = x - 40 * (dy / 26), yy = y - h - 10 - dy; ctx.beginPath(); ctx.moveTo(xx - 8, yy - 8); ctx.lineTo(xx + 8, yy + 8); ctx.moveTo(xx + 8, yy - 8); ctx.lineTo(xx - 8, yy + 8); ctx.stroke(); }
  }
  ctx.restore();
}

// Rindenfläche mit eingeritzter Schrift. lines = [[text, k 0..1 sichtbar], ...]
export function carving(ctx, x, y, w, h, lines, o = {}) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = WC.bark; ctx.fillRect(-w / 2, -h / 2, w, h);
  const r = rng(o.seed || 4); ctx.strokeStyle = 'rgba(30,18,10,0.45)'; ctx.lineCap = 'round';
  for (let i = 0; i < 60; i++) { const xx = (r() - 0.5) * w, y0 = (r() - 0.5) * h, l = 60 + r() * 220; ctx.lineWidth = 3 + r() * 6; ctx.beginPath(); ctx.moveTo(xx, y0); ctx.quadraticCurveTo(xx + (r() - 0.5) * 20, y0 + l / 2, xx + (r() - 0.5) * 10, y0 + l); ctx.stroke(); }
  ctx.fillStyle = 'rgba(40,26,15,0.35)'; ctx.fillRect(w * 0.18, -h / 2, w * 0.32, h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach(([txt, k, size, dy, rot], i) => {
    if (k <= 0) return;
    ctx.save(); ctx.translate(0, dy ?? (i - (lines.length - 1) / 2) * (size || 150) * 1.05); ctx.rotate(rot ?? -0.04);
    ctx.font = `700 ${size || 150}px Caveat`;
    const tw = ctx.measureText(txt).width;
    ctx.save(); ctx.beginPath(); ctx.rect(-tw / 2 - 20, -(size || 150), (tw + 40) * clamp(k), (size || 150) * 2); ctx.clip();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(25,14,6,0.9)'; ctx.strokeText(txt, 4, 6);
    ctx.fillStyle = '#e9cf9c'; ctx.fillText(txt, 0, 0);
    ctx.lineWidth = 3; ctx.strokeStyle = '#b48a55'; ctx.strokeText(txt, 0, 0);
    ctx.restore(); ctx.restore();
  });
  ctx.restore();
}

// ------------------------------------------------------------------ Gegenstände (Nahaufnahmen, Ursprung = Mitte)
export function phone(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-170, -330, 340, 660, 46); fillStroke(ctx, '#23262d', 8);
  ctx.beginPath(); ctx.roundRect(-150, -300, 300, 600, 28); ctx.fillStyle = o.on ? '#0f1830' : '#07080b'; ctx.fill();
  if (o.screen) { ctx.save(); ctx.beginPath(); ctx.roundRect(-150, -300, 300, 600, 28); ctx.clip(); o.screen(ctx); ctx.restore(); }
  // Sprünge
  ctx.strokeStyle = 'rgba(235,245,255,0.85)'; ctx.lineWidth = 3; const cx = 60, cy = -150;
  ctx.beginPath(); for (const [a, l] of [[0.3, 260], [1.4, 300], [2.4, 220], [3.6, 180], [4.6, 280], [5.5, 160]]) { ctx.moveTo(cx, cy); let px = cx, py = cy; for (let k = 1; k <= 4; k++) { px += Math.cos(a + (k % 2 ? 0.2 : -0.2)) * l / 4; py += Math.sin(a + (k % 2 ? 0.2 : -0.2)) * l / 4; ctx.lineTo(px, py); } } ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 26, 0, 7); ctx.arc(cx, cy, 60, 0, 7); ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.moveTo(-150, -300); ctx.lineTo(20, -300); ctx.lineTo(-150, 0); ctx.fill();
  ctx.restore();
}
export function bottle(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  blob(ctx, [[-50, 170], [-54, -40], [-30, -110], [-26, -150], [26, -150], [30, -110], [54, -40], [50, 170]]); fillStroke(ctx, 'rgba(150,210,240,0.95)', 6);
  ctx.fillStyle = '#4aa3d8'; ctx.fillRect(-50, 0, 100, 166);
  ctx.beginPath(); ctx.rect(-52, -20, 104, 70); fillStroke(ctx, '#2f7fc0', 5);
  ctx.beginPath(); ctx.roundRect(-30, -190, 60, 44, 8); fillStroke(ctx, '#2a5fa0', 6);
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-36, -90, 12, 230);
  ctx.restore();
}
export function bar(ctx, x, y, s, rot = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-150, -46); for (let i = 0; i <= 6; i++) ctx.lineTo(-150 - (i % 2) * 14, -46 + i * 15.3); ctx.lineTo(150, 46); for (let i = 0; i <= 6; i++) ctx.lineTo(150 + (i % 2) * 14, 46 - i * 15.3); ctx.closePath();
  fillStroke(ctx, o.col || '#5a3fa8', 6);
  if (o.bite) { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 3; i++) { ellipse(ctx, 150, -30 + i * 30, 40 * o.bite, 26); ctx.fill(); } ctx.restore(); }
  ctx.fillStyle = '#ffd21f'; ctx.fillRect(-100, -20, 120, 40); ctx.fillStyle = '#3a2a70'; ctx.font = '800 28px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NUSS', -40, 2);
  ctx.restore();
}
export function lighter(ctx, x, y, s, rot = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-44, -60, 88, 200, 14); fillStroke(ctx, o.col || '#2f9e57', 6);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-30, -44, 12, 170);
  ctx.beginPath(); ctx.rect(-40, -110, 80, 50); fillStroke(ctx, '#c9ccc8', 6);
  ellipse(ctx, 18, -116, 20, 20); fillStroke(ctx, '#8a8e8a', 5);
  ctx.restore();
}
export function rope(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (let i = 0; i < 4; i++) { ellipse(ctx, i * 10 - 15, i * 4, 130 - i * 8, 90 - i * 6); ctx.lineWidth = 34; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 24; ctx.strokeStyle = i % 2 ? '#d8b77a' : '#c9a265'; ctx.stroke(); }
  ctx.strokeStyle = 'rgba(90,60,30,0.6)'; ctx.lineWidth = 3; for (let a = 0; a < 6.28; a += 0.25) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * 118, Math.sin(a) * 80); ctx.lineTo(Math.cos(a + 0.1) * 136, Math.sin(a + 0.1) * 94); ctx.stroke(); }
  tube(ctx, [[110, 30], [190, 110], [230, 100]], 24, '#d8b77a', 5);
  ctx.restore();
}
// Unterarm mit Armband (Nahaufnahme). Arm kommt von rechts unten. o.band 0..1 sichtbar, o.num
export function wristClose(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  const skin = '#f3c49c', skinSh = '#dd9f77';
  // Ärmel
  ctx.beginPath(); ctx.moveTo(260, -140); ctx.lineTo(900, -200); ctx.lineTo(900, 260); ctx.lineTo(260, 180); ctx.closePath(); fillStroke(ctx, '#f7c325', 8);
  ctx.beginPath(); ctx.roundRect(220, -150, 90, 340, 30); fillStroke(ctx, '#d6981a', 8);
  // Unterarm + Faust (Finger zeigen vom Arm weg)
  blob(ctx, [[240, -120], [40, -112], [-170, -110], [-190, 0], [-170, 112], [40, 122], [240, 150]]); fillStroke(ctx, skin, 8);
  ctx.fillStyle = 'rgba(221,159,119,0.5)'; ctx.fillRect(-150, 50, 390, 70);
  // Daumen (seitlich)
  blob(ctx, [[-170, -100], [-250, -170], [-340, -180], [-370, -150], [-330, -120], [-250, -96]]); fillStroke(ctx, skin, 8);
  ctx.beginPath(); ctx.roundRect(-400, -130, 250, 260, 70); fillStroke(ctx, skin, 8);
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.roundRect(-470, -122 + i * 62, 150, 58, 29); fillStroke(ctx, skin, 7); }
  ctx.strokeStyle = skinSh; ctx.lineWidth = 6; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-345, -106 + i * 62); ctx.lineTo(-345, -78 + i * 62); ctx.stroke(); }
  if (o.dirt) { ctx.fillStyle = 'rgba(110,80,50,0.35)'; ellipse(ctx, -260, 60, 40, 16, 0.3); ctx.fill(); ellipse(ctx, 120, -60, 26, 10); ctx.fill(); }
  // Armband
  const bx = o.bx ?? 60;
  ctx.save(); ctx.translate(bx, 15);
  ctx.beginPath(); ctx.roundRect(-70, -150, 140, 300, 40); fillStroke(ctx, WC.band, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(-52, -140, 18, 280);
  ctx.fillStyle = 'rgba(150,60,0,0.3)'; ctx.fillRect(36, -140, 26, 280);
  const off = o.spin || 0; // Drehung des Bands (Zahl wandert)
  ctx.save(); ctx.beginPath(); ctx.roundRect(-66, -146, 132, 292, 38); ctx.clip();
  ctx.translate(0, Math.sin(off) * 120); ctx.scale(1, Math.cos(off) * 0.8 + 0.2);
  if (Math.cos(off) > -0.2) { ctx.fillStyle = '#5a2600'; ctx.font = '400 118px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.save(); ctx.rotate(-Math.PI / 2); ctx.fillText(o.num || '07', 0, 4); ctx.restore(); }
  ctx.restore();
  if (o.seam) { ctx.strokeStyle = 'rgba(90,40,0,0.5)'; ctx.lineWidth = 4; ctx.setLineDash([2, 18]); ctx.beginPath(); ctx.moveTo(0, -140); ctx.lineTo(0, 140); ctx.stroke(); ctx.setLineDash([]); }
  ctx.restore();
  if (o.pull) { // Finger der anderen Hand ziehen am Band
    ctx.save(); ctx.translate(bx + 30, -170 - o.pull * 24); ctx.rotate(-0.2);
    blob(ctx, [[-60, -260], [60, -260], [80, -60], [50, 40], [-10, 60], [-50, 0], [-80, -80]]); fillStroke(ctx, skin, 8);
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.roundRect(-46 + i * 34, 0, 30, 90 + o.pull * 10, 14); fillStroke(ctx, skin, 6); }
    ctx.restore();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ Fluss (ab Folge 2)
// Seitenblick: Wasserband von yTop bis yBot, fließt nach rechts. o.B, o.speed
export function river(ctx, t, yTop, yBot, o = {}) {
  const B = o.B || BIG, sp = o.speed ?? 260;
  const g = ctx.createLinearGradient(0, yTop, 0, yBot); g.addColorStop(0, o.far || '#5f8f96'); g.addColorStop(1, o.near || '#2f6e7e');
  ctx.fillStyle = g; ctx.fillRect(B.x0, yTop, B.x1 - B.x0, yBot - yTop);
  const r = rng(o.seed || 41), h = yBot - yTop;
  ctx.lineCap = 'round';
  for (let i = 0; i < 70; i++) {
    const yy = yTop + Math.pow(r(), 0.8) * h, depth = (yy - yTop) / h, l = 60 + r() * 200 * (0.4 + depth);
    const x = ((r() * 6000 + t * sp * (0.5 + depth)) % 6000) + B.x0 - 400;
    ctx.strokeStyle = `rgba(230,245,245,${0.25 + 0.35 * r()})`; ctx.lineWidth = 3 + depth * 7;
    ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + l / 2, yy - 6 * Math.sin(t * 3 + i), x + l, yy); ctx.stroke();
  }
  // Uferkanten
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let x = B.x0; x < B.x1; x += 40) { ellipse(ctx, x + Math.sin(t * 2 + x) * 6, yTop + 4, 26, 5); ctx.fill(); }
}
// nahes Ufer: Schlamm, Wurzeln, Steine
export function bank(ctx, t, y, o = {}) {
  const B = o.B || BIG;
  ctx.fillStyle = o.mud || '#5e4a36'; ctx.beginPath(); ctx.moveTo(B.x0, y + 30);
  for (let x = B.x0; x <= B.x1; x += 80) ctx.lineTo(x, y + Math.sin(x * 0.01) * 20);
  ctx.lineTo(B.x1, B.y1); ctx.lineTo(B.x0, B.y1); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = LINE; ctx.beginPath(); for (let x = B.x0; x <= B.x1; x += 80) ctx.lineTo(x, y + Math.sin(x * 0.01) * 20); ctx.stroke();
  const r = rng(o.seed || 43);
  for (let i = 0; i < 40; i++) { ctx.fillStyle = r() < 0.5 ? '#4a3a2a' : '#6e5842'; ellipse(ctx, lerp(B.x0, B.x1, r()), y + 40 + r() * (B.y1 - y), 30 + r() * 60, 8 + r() * 10); ctx.fill(); }
  for (let i = 0; i < 8; i++) { ctx.fillStyle = 'rgba(120,170,180,0.5)'; ellipse(ctx, lerp(B.x0, B.x1, r()), y + 60 + r() * 400, 40 + r() * 50, 8); ctx.fill(); }
}
export function stone(ctx, x, y, w, h, o = {}) {
  blob(ctx, [[x - w / 2, y], [x - w * 0.45, y - h * 0.6], [x - w * 0.1, y - h], [x + w * 0.35, y - h * 0.8], [x + w / 2, y]]); fillStroke(ctx, o.col || '#8a8e88', o.lw ?? 5);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; blob(ctx, [[x + w * 0.1, y], [x + w * 0.3, y - h * 0.7], [x + w / 2, y]]); ctx.fill();
  if (o.moss) { ctx.fillStyle = WC.moss; blob(ctx, [[x - w * 0.4, y - h * 0.55], [x - w * 0.1, y - h], [x + w * 0.2, y - h * 0.85], [x - w * 0.1, y - h * 0.75]]); ctx.fill(); }
}
// Wurzelgeflecht (Bogen über dem Boden)
export function roots(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [a, b, c, w] of [[[-300, 0], [-150, -170], [20, -20], 40], [[-120, 0], [40, -230], [260, 0], 48], [[100, 0], [220, -140], [360, -10], 34], [[-360, 10], [-260, -90], [-180, 10], 30]]) {
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]); ctx.lineCap = 'round';
    ctx.lineWidth = w + 10; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = o.col || WC.bark; ctx.stroke();
  }
  ctx.restore();
}
// Fangeisen (Tellereisen) in Schrägsicht. o.open 0..1, o.mud 0..1 (Logo verdeckt), o.paw (Pfote drin), o.chain
export function trap(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const lw = o.lw ?? 6, open = clamp(o.open || 0);
  const steel = '#9aa0a4', steelSh = '#6b7175', steelDk = '#4a5054';
  // Kette + Pflock
  if (o.chain !== false) { ctx.strokeStyle = steelDk; ctx.lineWidth = 8; for (let i = 0; i < 7; i++) { ellipse(ctx, -260 - i * 34, 20 + i * 6, 20, 12, i % 2 ? 0.2 : 1.4); ctx.stroke(); } tube(ctx, [[-500, 60], [-500, -40]], 24, '#6a4a30', 4); }
  // Federn (Hebel links/rechts) – werden beim Öffnen heruntergedrückt
  const press = open * 26;
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 90, 10); ctx.lineTo(sg * 300, -30 + press); ctx.lineTo(sg * 300, -6 + press); ctx.lineTo(sg * 90, 30); ctx.closePath(); fillStroke(ctx, steel, lw); ellipse(ctx, sg * 300, -18 + press, 24, 20); fillStroke(ctx, steelSh, lw); }
  // Grundplatte
  ellipse(ctx, 0, 20, 150, 46); fillStroke(ctx, steelSh, lw);
  ellipse(ctx, 0, 14, 70, 22); fillStroke(ctx, steel, lw * 0.7);
  // LUMEN-Prägung auf der Platte
  ctx.save(); ctx.translate(0, 14); ctx.scale(1, 0.32);
  ellipse(ctx, 0, 0, 52, 52); ctx.fillStyle = steelDk; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#c8ccce'; ctx.stroke();
  ctx.fillStyle = '#c8ccce'; ctx.beginPath(); ctx.moveTo(0, -36); ctx.lineTo(26, 4); ctx.lineTo(10, 4); ctx.lineTo(30, 22); ctx.lineTo(-30, 22); ctx.lineTo(-10, 4); ctx.lineTo(-26, 4); ctx.closePath(); ctx.fill(); ctx.fillRect(-4, 18, 8, 22);
  if (o.glow) { ctx.globalAlpha = o.glow; ctx.lineWidth = 8; ctx.strokeStyle = '#ff3b2f'; ellipse(ctx, 0, 0, 58, 58); ctx.stroke(); ctx.globalAlpha = 1; }
  ctx.restore();
  if (o.mud) { ctx.globalAlpha = o.mud; ctx.fillStyle = '#5a4532'; blob(ctx, [[-120, 20], [-60, -10], [20, -4], [90, 10], [110, 40], [10, 56], [-90, 50]]); ctx.fill(); ctx.globalAlpha = 1; }
  if (o.paw) o.paw(ctx);
  // Bügel mit Zähnen (zwei Halbkreise, die sich oben treffen)
  for (const sg of [-1, 1]) {
    ctx.save(); ctx.translate(sg * 140, 20); ctx.rotate(sg * open * 1.25);
    ctx.beginPath(); ctx.arc(-sg * 140, 0, 140, sg < 0 ? Math.PI : -Math.PI / 2, sg < 0 ? Math.PI * 1.5 : 0); ctx.lineWidth = 22; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = steel; ctx.stroke();
    ctx.fillStyle = steel; ctx.strokeStyle = LINE; ctx.lineWidth = 3;
    for (let k = 1; k < 7; k++) { const a = (sg < 0 ? Math.PI : -Math.PI / 2) + (k / 7) * Math.PI / 2, cx = -sg * 140 + Math.cos(a) * 140, cy = Math.sin(a) * 140, nx = -Math.cos(a), ny = -Math.sin(a);
      ctx.beginPath(); ctx.moveTo(cx - ny * 9, cy + nx * 9); ctx.lineTo(cx + nx * 24, cy + ny * 24); ctx.lineTo(cx + ny * 9, cy - nx * 9); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
}
// Stiefelabdruck im Schlamm (Sohle zeigt nach -y = vorwärts)
export function bootPrint(ctx, x, y, ang, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s * (o.flip ? -1 : 1), s);
  const dark = o.col || '#3b2c1f';
  blob(ctx, [[-40, -40], [-30, -120], [0, -140], [36, -118], [44, -40], [32, 0], [-30, 0]]); ctx.fillStyle = dark; ctx.fill();
  blob(ctx, [[-34, 20], [34, 20], [36, 90], [0, 104], [-36, 90]]); ctx.fill();
  ctx.strokeStyle = 'rgba(150,120,90,0.55)'; ctx.lineWidth = 7;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-28, -24 - i * 18); ctx.lineTo(0, -34 - i * 18); ctx.lineTo(30, -24 - i * 18); ctx.stroke(); }
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-26, 38 + i * 20); ctx.lineTo(26, 38 + i * 20); ctx.stroke(); }
  if (o.water) { ctx.fillStyle = `rgba(150,195,205,${0.55 * o.water})`; ellipse(ctx, 2, -70, 30, 50); ctx.fill(); ellipse(ctx, 0, 60, 26, 32); ctx.fill();
    ctx.strokeStyle = `rgba(255,255,255,${0.6 * o.water})`; ctx.lineWidth = 3; const rr = ((o.t || 0) * 30) % 30; ellipse(ctx, 6, -78, 6 + rr, 4 + rr * 0.6); ctx.stroke(); }
  ctx.restore();
}
// Bein eines Wächters (grauer Overall, schwarzer Stiefel) – tritt von oben ins Bild
export function guardLeg(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  blob(ctx, [[-90, -1400], [90, -1400], [84, -260], [60, -120], [-60, -120], [-80, -260]]); fillStroke(ctx, '#8d9296', 7);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(30, -1300); ctx.lineTo(24, -200); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-74, -170, 150, 60, 10); fillStroke(ctx, '#72777b', 6);
  blob(ctx, [[-70, -120], [70, -120], [80, -40], [210, -20], [220, 20], [-80, 20]]); fillStroke(ctx, '#1d1f22', 7);
  ctx.fillStyle = '#3a3d42'; ctx.fillRect(-80, 6, 300, 14);
  ctx.restore();
}

// ------------------------------------------------------------------ ab Folge 3
// alter Weidezaun: Holzpfosten + 3 Reihen Stacheldraht (innen im Wald, NICHT der große Sperrzaun)
export function barbed(ctx, x0, x1, y, h, o = {}) {
  const lw = o.lw ?? 5, step = o.step || 420, t = o.t || 0;
  for (let x = x0; x <= x1; x += step) { const lean = (hash(x) - 0.5) * 0.12; ctx.save(); ctx.translate(x, y); ctx.rotate(lean); ctx.beginPath(); ctx.roundRect(-16, -h, 32, h + 20, 6); fillStroke(ctx, '#7a5a3a', lw); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(4, -h, 12, h); ctx.restore(); }
  const rows = o.rows || [0.3, 0.6, 0.9];
  rows.forEach((r, i) => {
    const yy = y - h * r, sag = o.sag ?? 24, lift = i === 0 ? (o.lift || 0) : 0;
    const P = (x) => { const u = ((x - x0) % step) / step; return yy - lift + Math.sin(u * Math.PI) * sag + Math.sin(t * 20 + x * 0.01) * (o.shake || 0); };
    ctx.beginPath(); for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, P(x)); ctx.lineWidth = 5; ctx.strokeStyle = '#2e3236'; ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = '#8a9096'; ctx.stroke();
    ctx.strokeStyle = '#2e3236'; ctx.lineWidth = 4;
    for (let x = x0 + 20; x < x1; x += 70) { const py = P(x); ctx.beginPath(); ctx.moveTo(x - 10, py - 10); ctx.lineTo(x + 10, py + 10); ctx.moveTo(x + 10, py - 10); ctx.lineTo(x - 10, py + 10); ctx.stroke(); }
  });
  if (o.cloth) { const [cx, cy] = o.cloth; blob(ctx, [[cx - 20, cy], [cx + 26, cy - 6], [cx + 18, cy + 40], [cx - 10, cy + 30]]); fillStroke(ctx, '#f7c325', 3); }
}
// Zelt (zerrissen), Ursprung = Bodenmitte
export function tent(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const col = o.col || '#3f6e8c', sh = o.sh || '#2c5068';
  blob(ctx, [[-300, 0], [-40, -320], [0, -330], [300, 0]]); fillStroke(ctx, col, 6);
  ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(0, -330); ctx.lineTo(300, 0); ctx.lineTo(60, 0); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(0, -300); ctx.lineTo(70, 0); ctx.closePath(); fillStroke(ctx, '#1c1812', 5);
  if (o.torn !== false) { // Risse + flatternde Fetzen
    ctx.fillStyle = '#1c1812'; blob(ctx, [[-200, -90], [-150, -160], [-120, -110], [-160, -60]]); ctx.fill();
    const f = Math.sin((o.t || 0) * 5) * 14;
    blob(ctx, [[-150, -160], [-110, -200 + f], [-70, -150 + f], [-120, -110]]); fillStroke(ctx, col, 4);
    ctx.beginPath(); ctx.moveTo(160, -140); ctx.lineTo(190, -90); ctx.lineTo(170, -60); ctx.lineWidth = 5; ctx.strokeStyle = '#1c1812'; ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, -330); ctx.lineTo(-40, -380); ctx.lineWidth = 6; ctx.strokeStyle = LINE; ctx.stroke();
  for (const sx of [-300, 300]) { ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx * 1.25, 12); ctx.lineWidth = 3; ctx.strokeStyle = '#ddd'; ctx.stroke(); }
  ctx.restore();
}
// Feuerstelle aus Steinen mit Glut (o.embers 0..1) und Rauch
export function firepit(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#2a2420'; ellipse(ctx, 0, 0, 150, 50); ctx.fill();
  tube(ctx, [[-90, -10], [70, -30]], 30, '#3a2c22', 4); tube(ctx, [[-60, -34], [90, 4]], 26, '#2e241c', 4);
  const e = o.embers ?? 0.6;
  for (let i = 0; i < 9; i++) { const k = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7); ctx.fillStyle = `rgba(255,${90 + 80 * k},40,${e * (0.4 + 0.6 * k)})`; ellipse(ctx, -70 + i * 18, -14 + Math.sin(i * 2) * 10, 10, 6); ctx.fill(); }
  for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2; stone(ctx, Math.cos(a) * 160, Math.sin(a) * 56 + 16, 70, 46, { col: i % 2 ? '#8a8e88' : '#777b76', lw: 4 }); }
  ctx.restore();
}
// Baumstumpf (Oberseite sichtbar)
export function stump(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  blob(ctx, [[-170, 0], [-160, -160], [-140, -200], [140, -200], [160, -160], [170, 0], [230, 20], [-230, 20]]); fillStroke(ctx, WC.bark, 6);
  ctx.fillStyle = WC.barkSh; ctx.globalAlpha = 0.6; ctx.fillRect(40, -190, 110, 190); ctx.globalAlpha = 1;
  ellipse(ctx, 0, -200, 150, 52); fillStroke(ctx, '#d9b27a', 6);
  ctx.strokeStyle = 'rgba(120,80,40,0.6)'; ctx.lineWidth = 3; for (const r of [0.25, 0.5, 0.75]) { ellipse(ctx, 6, -200, 150 * r, 52 * r); ctx.stroke(); }
  ctx.restore();
}
// aufgeschnittenes Armband mit Nummer (flach liegend), Ursprung = Mitte
export function cutBand(ctx, x, y, s, num, rot = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  blob(ctx, [[-150, 10], [-120, -26], [-40, -40], [40, -40], [120, -26], [150, 6], [150, 40], [120, 16], [40, 4], [-40, 4], [-120, 16], [-150, 46]]); fillStroke(ctx, o.col || '#ff8a1f', 6);
  ctx.fillStyle = '#d96a10'; ctx.fillRect(-150, 36, 6, 10);
  ctx.beginPath(); ctx.moveTo(150, 6); ctx.lineTo(160, 20); ctx.lineTo(150, 40); ctx.lineWidth = 4; ctx.strokeStyle = LINE; ctx.stroke(); // Schnittkante
  ctx.beginPath(); ctx.roundRect(-44, -36, 88, 40, 8); fillStroke(ctx, '#1c1c1f', 4);
  ctx.font = '400 34px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffb36a'; ctx.fillText(num, 0, -15);
  if (o.glow) { ctx.globalAlpha = o.glow; ctx.fillStyle = '#ffe9a0'; ctx.fillText(num, 0, -15); ctx.globalAlpha = 1; }
  ctx.restore();
}
// Pfeil (Spitze bei 0,0, zeigt nach rechts), o.vib = Nachzittern
export function arrow(ctx, x, y, s, rot = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot + (o.vib ? Math.sin((o.t || 0) * 60) * 0.05 * o.vib : 0)); ctx.scale(s, s);
  const L = o.len || 520;
  ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(-20, 0); ctx.lineWidth = 14; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#a5784a'; ctx.stroke();
  if (!o.buried) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-44, -18); ctx.lineTo(-36, 0); ctx.lineTo(-44, 18); ctx.closePath(); fillStroke(ctx, '#7d8488', 4); }
  for (const sg of [-1, 1]) { blob(ctx, [[-L + 10, 0], [-L - 20, sg * 30], [-L + 80, sg * 26], [-L + 100, 0]]); fillStroke(ctx, '#f4f1e8', 4); }
  ctx.beginPath(); ctx.moveTo(-L + 40, -14); ctx.lineTo(-L + 40, 14); ctx.lineWidth = 6; ctx.strokeStyle = '#c8402e'; ctx.stroke();
  ctx.restore();
}
// Bogen (Griff bei 0,0, Sehne links), o.draw 0..1 = Auszug
export function bow(ctx, x, y, s, rot = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const d = o.draw ?? 0, nock = -30 - d * 260;
  ctx.beginPath(); ctx.moveTo(-20, -300); ctx.lineTo(nock, 0); ctx.lineTo(-20, 300); ctx.lineWidth = 3; ctx.strokeStyle = '#eee'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-20, -300); ctx.quadraticCurveTo(80 - d * 30, -150, 30, 0); ctx.quadraticCurveTo(80 - d * 30, 150, -20, 300); ctx.lineWidth = 22; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 13; ctx.strokeStyle = '#5a3a22'; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(18, -34, 30, 68, 8); fillStroke(ctx, '#2a2a2e', 4);
  if (o.arrow) arrow(ctx, 70, 0, 1, 0, { len: 100 - nock });
  ctx.restore();
}
// Leuchtstab der Wächter (summt, weißblaues Licht)
export function glowStick(ctx, x, y, s, rot = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const a = o.on ?? 1;
  if (a > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, -160, 0, 0, -160, 260); g.addColorStop(0, `rgba(120,170,210,${0.45 * a})`); g.addColorStop(1, 'rgba(120,170,210,0)'); ctx.fillStyle = g; ctx.fillRect(-260, -420, 520, 520); ctx.restore(); }
  ctx.beginPath(); ctx.roundRect(-16, -40, 32, 90, 8); fillStroke(ctx, '#2a2c30', 5);
  ctx.beginPath(); ctx.roundRect(-13, -300, 26, 266, 12); fillStroke(ctx, a > 0 ? '#dff4ff' : '#8a9aa2', 5);
  ctx.restore();
}

// ------------------------------------------------------------------ ab Folge 4
// Birke: weißer Stamm mit schwarzen Querstrichen
export function birch(ctx, x, gy, w, o = {}) {
  const top = o.top ?? -4000; ctx.save();
  blob(ctx, [[x - w * 0.5, top], [x - w * 0.52, gy - 120], [x - w * 0.8, gy + 8], [x + w * 0.8, gy + 10], [x + w * 0.52, gy - 120], [x + w * 0.5, top]], false); ctx.lineTo(x - w * 0.5, top); fillStroke(ctx, '#eeeae0', o.lw ?? 5);
  ctx.save(); ctx.beginPath(); ctx.rect(x - w, top, w * 2, gy - top + 20); ctx.clip();
  ctx.fillStyle = 'rgba(120,120,110,0.35)'; ctx.fillRect(x + w * 0.2, top, w * 0.32, gy - top);
  const r = rng(o.seed || 5); ctx.fillStyle = '#2a2622';
  for (let i = 0; i < 40; i++) { const yy = lerp(top, gy - 40, r()), xx = x + (r() - 0.5) * w * 0.9, l = w * (0.15 + r() * 0.35); ctx.beginPath(); ctx.ellipse(xx, yy, l, 5 + r() * 7, (r() - 0.5) * 0.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore(); ctx.restore();
}
// Grab: Erdhügel + Kreuz aus Ästen. o.dig 0..1 = aufgegraben, o.pack = roter Rucksack sichtbar, o.carve = Text auf dem Querbalken
export function grave(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const dig = o.dig || 0;
  if (dig > 0) { // Aushub seitlich
    blob(ctx, [[-520, 20], [-470, -60 - dig * 60], [-360, -90 - dig * 80], [-300, 20]]); fillStroke(ctx, '#5a3f28', 5);
  }
  blob(ctx, [[-320, 20], [-280, -70 * (1 - dig * 0.8)], [0, -110 * (1 - dig * 0.85)], [280, -70 * (1 - dig * 0.8)], [320, 20]]); fillStroke(ctx, '#6b4a30', 6);
  ctx.fillStyle = '#4e3522'; for (let i = 0; i < 14; i++) { ellipse(ctx, -240 + hash(i) * 480, -20 - hash(i + 3) * 70 * (1 - dig), 14, 9); ctx.fill(); }
  if (dig > 0.2) { ctx.fillStyle = '#1c130c'; ellipse(ctx, 0, -10, 220 * Math.min(1, dig * 1.3), 50 * Math.min(1, dig * 1.3)); ctx.fill(); }
  if (o.pack) { ctx.save(); ctx.translate(0, -40); ctx.rotate(-0.15); ctx.scale(0.55, 0.32); ctx.beginPath(); ctx.roundRect(-160, -60, 320, 200, 40); fillStroke(ctx, '#c8402e', 10); ctx.beginPath(); ctx.roundRect(-160, -60, 320, 80, 30); fillStroke(ctx, '#982c20', 10); ctx.restore();
    ctx.fillStyle = 'rgba(70,45,25,0.6)'; ellipse(ctx, 40, -30, 60, 12); ctx.fill(); }
  if (o.cross !== false) {
    ctx.save(); ctx.translate(o.cx ?? 230, -40); ctx.rotate(o.crossRot ?? 0.06);
    tube(ctx, [[0, 20], [6, -360]], 34, '#7a5a3a', 6); tube(ctx, [[-130, -250], [130, -262]], 40, '#86643f', 6);
    ctx.beginPath(); ctx.moveTo(-20, -240); ctx.lineTo(20, -275); ctx.moveTo(20, -240); ctx.lineTo(-20, -275); ctx.lineWidth = 10; ctx.strokeStyle = '#3a2a1c'; ctx.stroke();
    ctx.font = '700 50px Caveat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#e7cf9e'; ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 3;
    ctx.fillText(o.carve ?? '07', -78, -254); ctx.strokeText(o.carve ?? '07', -78, -254);
    ctx.restore();
  }
  ctx.restore();
}
// Foto (Sofortbild), Ursprung = Mitte. o.draw(ctx) zeichnet den Bildinhalt in [-150,-150,300,260]
export function photo(ctx, x, y, s, rot = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-170, -164, 350, 370);
  ctx.beginPath(); ctx.rect(-180, -180, 360, 370); fillStroke(ctx, '#f4f0e6', 5);
  ctx.save(); ctx.beginPath(); ctx.rect(-150, -150, 300, 260); ctx.clip(); ctx.fillStyle = '#9cc0d8'; ctx.fillRect(-150, -150, 300, 260); if (o.draw) o.draw(ctx); ctx.restore();
  ctx.strokeStyle = LINE; ctx.lineWidth = 4; ctx.strokeRect(-150, -150, 300, 260);
  ctx.fillStyle = 'rgba(120,90,50,0.15)'; ctx.fillRect(-180, -180, 360, 370);
  ctx.restore();
}
// Trockenfleisch-Streifen
export function jerky(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  blob(ctx, [[-120, -10], [-60, -26], [20, -20], [110, -30], [124, 0], [60, 20], [-40, 24], [-118, 14]]); fillStroke(ctx, '#7a3a22', 5);
  ctx.strokeStyle = '#a0553a'; ctx.lineWidth = 4; for (const xx of [-80, -20, 40, 90]) { ctx.beginPath(); ctx.moveTo(xx, -14); ctx.lineTo(xx + 14, 12); ctx.stroke(); }
  ctx.restore();
}
// LUMEN-Lautsprecher am Mast mit roter Rundumleuchte
export function speaker(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.rect(-14, -40, 28, 2400); fillStroke(ctx, '#5e6468', 5);
  for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * 20, 0); ctx.scale(sg, 1);
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(170, -90); ctx.lineTo(170, 90); ctx.lineTo(0, 30); ctx.closePath(); fillStroke(ctx, '#d8dad6', 6);
    ellipse(ctx, 170, 0, 26, 90); fillStroke(ctx, '#3a3e42', 6); ctx.restore(); }
  lumenLogo(ctx, 0, 110, 40, { lw: 4 });
  const on = o.lamp ?? 0;
  ctx.beginPath(); ctx.roundRect(-34, -150, 68, 90, 20); fillStroke(ctx, on ? '#ff3a2a' : '#7a2a24', 6);
  if (on) { const a = Math.sin(t * 9) * 0.5 + 0.5; glow(ctx, 0, -105, 320, `rgba(255,40,30,${0.5 * a * on})`); ctx.save(); ctx.globalAlpha = 0.25 * on; ctx.fillStyle = '#ff5a40'; ctx.beginPath(); ctx.moveTo(0, -105); const ang = t * 6; ctx.arc(0, -105, 900, ang - 0.25, ang + 0.25); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.restore();
}

// ------------------------------------------------------------------ ab Folge 5
// Nebelwand: weiße, quellende Wand. y = Unterkante, h = Höhe, a = Deckkraft
export function fogWall(ctx, t, x0, x1, y, h, a = 1, o = {}) {
  if (a <= 0 || h <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, 'rgba(240,244,242,0.0)'); g.addColorStop(0.25, 'rgba(240,244,242,0.92)'); g.addColorStop(1, 'rgba(244,247,245,1)');
  ctx.fillStyle = g; ctx.fillRect(x0, y - h, x1 - x0, h + (o.below ?? 3000));
  const n = Math.ceil((x1 - x0) / 220) + 2;
  for (let i = 0; i < n; i++) { // quellende Oberkante
    const x = x0 + i * 220 + Math.sin(t * 0.7 + i * 1.9) * 40, r = 150 + hash(i + (o.seed || 0)) * 120 + Math.sin(t * 0.9 + i) * 20;
    const yy = y - h * 0.82 + Math.sin(t * 0.5 + i * 2.7) * 30;
    const rg = ctx.createRadialGradient(x, yy, 0, x, yy, r); rg.addColorStop(0, 'rgba(250,252,251,0.95)'); rg.addColorStop(0.7, 'rgba(240,244,242,0.6)'); rg.addColorStop(1, 'rgba(240,244,242,0)');
    ctx.fillStyle = rg; ctx.fillRect(x - r, yy - r, 2 * r, 2 * r);
  }
  ctx.restore();
}
// Vollbild-Nebel (Weißschleier mit Schwaden)
export function whiteout(ctx, t, a = 1, B = BIG) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a * 0.85; ctx.fillStyle = '#eef2f0'; ctx.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0); ctx.restore();
  fogBand(ctx, t * 3, 0, 900, a * 0.6, B); fogBand(ctx, t * -2 + 300, -900, 700, a * 0.5, B); fogBand(ctx, t * 2.5 + 900, 900, 700, a * 0.5, B);
}
// Hochsitz: vier Beine, Leiter vorn, Kanzel mit Dach. gy = Boden, Ursprung Mitte unten
export function hochsitz(ctx, x, gy, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, gy); ctx.scale(s, s);
  const wood = '#8a6440', woodSh = '#6b4a30', wood2 = '#9c7550';
  for (const [x0, x1] of [[-230, -170], [230, 170]]) tube(ctx, [[x0, 0], [x1, -900]], 34, woodSh, 6);
  tube(ctx, [[-200, -300], [200, -520]], 22, woodSh, 5); tube(ctx, [[200, -300], [-200, -520]], 22, woodSh, 5);
  // Kanzel
  ctx.beginPath(); ctx.rect(-230, -1060, 460, 170); fillStroke(ctx, wood, 6);
  ctx.strokeStyle = LINE; ctx.lineWidth = 4; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-230, -1060 + i * 42); ctx.lineTo(230, -1060 + i * 42); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(-200, -1260, 400, 160); ctx.fillStyle = 'rgba(20,16,12,0.85)'; ctx.fill(); // Öffnung
  for (const px of [-230, 220]) { ctx.beginPath(); ctx.rect(px, -1270, 14, 220); fillStroke(ctx, woodSh, 5); }
  ctx.beginPath(); ctx.moveTo(-290, -1250); ctx.lineTo(0, -1380); ctx.lineTo(290, -1250); ctx.lineTo(270, -1230); ctx.lineTo(0, -1340); ctx.lineTo(-270, -1230); ctx.closePath(); fillStroke(ctx, '#5c5a52', 6);
  if (o.inside) o.inside(ctx); // Figuren in der Kanzel (vor der dunklen Öffnung, hinter der Brüstung)
  ctx.beginPath(); ctx.rect(-230, -1060, 460, 170); fillStroke(ctx, wood, 6);
  ctx.strokeStyle = LINE; ctx.lineWidth = 4; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-230, -1060 + i * 42); ctx.lineTo(230, -1060 + i * 42); ctx.stroke(); }
  // Leiter
  if (o.ladder !== false) { for (const lx of [-80, 80]) tube(ctx, [[lx * 1.4, 40], [lx, -900]], 20, wood2, 5);
    for (let i = 0; i < 11; i++) { const yy = -i * 86 - 20, k = i / 11; ctx.beginPath(); ctx.moveTo(-80 * (1.4 - 0.4 * k), yy); ctx.lineTo(80 * (1.4 - 0.4 * k), yy); ctx.lineWidth = 22; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = wood2; ctx.stroke(); } }
  ctx.restore();
}
// Kleiner lila Handschuh mit gelb gesticktem Namen
export function glove(ctx, x, y, s, rot = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const col = '#7b4fa0', sh = '#5e3a7e';
  blob(ctx, [[-90, 120], [-100, 20], [-96, -60], [-70, -150], [-46, -70], [-36, -180], [-10, -190], [4, -80], [16, -200], [44, -196], [50, -76], [70, -170], [96, -160], [94, -50], [130, -60], [150, -30], [100, 50], [92, 120]]); fillStroke(ctx, col, 6);
  ctx.beginPath(); ctx.roundRect(-100, 90, 200, 70, 14); fillStroke(ctx, sh, 6);
  ctx.strokeStyle = 'rgba(40,20,60,0.5)'; ctx.lineWidth = 4; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-90 + i * 22, 96); ctx.lineTo(-90 + i * 22, 154); ctx.stroke(); }
  if (o.name !== false) { ctx.font = '700 86px Caveat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 8; ctx.strokeStyle = '#3a2350'; ctx.strokeText('MIA', 0, 10); ctx.fillStyle = '#ffd21f'; ctx.fillText('MIA', 0, 10); }
  if (o.wet) { ctx.fillStyle = 'rgba(30,10,40,0.25)'; ellipse(ctx, 40, -40, 50, 70, 0.3); ctx.fill(); }
  ctx.restore();
}
// Wassertropfen (t = Fallphase 0..1)
export function drop(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); blob(ctx, [[0, -26], [12, 2], [0, 16], [-12, 2]]); fillStroke(ctx, '#cfe6f2', 3); ctx.restore(); }
// LUMEN-Tor im Zaun (Finale Folge 5). Ursprung Mitte unten. o.open 0..1 (Flügel fährt nach rechts), o.ok = Leser grün
export function gate(ctx, x, gy, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, gy); ctx.scale(s, s);
  const op = o.open || 0, Wg = 640, Hg = 1150;
  if (op > 0) { const g = ctx.createLinearGradient(0, -Hg, 0, 0); g.addColorStop(0, 'rgba(255,240,190,0.9)'); g.addColorStop(1, 'rgba(255,230,160,0.6)'); ctx.fillStyle = g; ctx.fillRect(-Wg / 2, -Hg, Wg * op, Hg); }
  ctx.save(); ctx.translate(Wg * op, 0);
  ctx.beginPath(); ctx.rect(-Wg / 2, -Hg, Wg, Hg); ctx.fillStyle = 'rgba(60,66,70,0.25)'; ctx.fill(); ctx.lineWidth = 22; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = '#7d848a'; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.rect(-Wg / 2, -Hg, Wg, Hg); ctx.clip(); ctx.strokeStyle = 'rgba(40,44,48,0.65)'; ctx.lineWidth = 3;
  for (let i = -20; i < 20; i++) { ctx.beginPath(); ctx.moveTo(-Wg / 2 + i * 60, 0); ctx.lineTo(-Wg / 2 + i * 60 + Hg, -Hg); ctx.moveTo(-Wg / 2 + i * 60, -Hg); ctx.lineTo(-Wg / 2 + i * 60 + Hg, 0); ctx.stroke(); } ctx.restore();
  tube(ctx, [[-Wg / 2, -Hg / 2], [Wg / 2, -Hg / 2]], 18, '#7d848a', 5);
  ctx.beginPath(); ctx.roundRect(-150, -Hg * 0.78, 300, 150, 12); fillStroke(ctx, '#f1f0ea', 6); lumenLogo(ctx, -80, -Hg * 0.78 + 75, 46, { lw: 4 });
  ctx.fillStyle = LINE; ctx.font = '400 54px Anton'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('LUMEN', -20, -Hg * 0.78 + 75);
  ctx.restore();
  for (const px of [-Wg / 2 - 40, Wg / 2 + 40]) { ctx.beginPath(); ctx.rect(px - 34, -Hg - 120, 68, Hg + 120); fillStroke(ctx, '#5e6468', 6); }
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-Wg / 2 - 40, -Hg - 120 + i * 26); ctx.lineTo(Wg / 2 + 40, -Hg - 120 + i * 26); ctx.lineWidth = 3; ctx.strokeStyle = '#3a3e42'; ctx.stroke(); }
  // Kartenleser am linken Pfosten
  ctx.beginPath(); ctx.roundRect(-Wg / 2 - 80, -620, 80, 130, 12); fillStroke(ctx, '#2e3134', 6);
  const lc = o.ok ? '#3ad16a' : '#ff3a2a'; ellipse(ctx, -Wg / 2 - 40, -585, 16, 16); fillStroke(ctx, lc, 4); glow(ctx, -Wg / 2 - 40, -585, 90, o.ok ? 'rgba(60,220,110,0.5)' : 'rgba(255,50,40,0.45)');
  ctx.restore();
}

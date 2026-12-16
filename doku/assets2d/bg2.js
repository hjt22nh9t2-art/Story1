// Kulissen und Requisiten für die Antike (Rom, Gallien, Ägypten)
import { INK, cel, gloss, line, curve, P, ell, rr, poly, blob, mix, rgba, tc, dark, light, clamp, lerp, rng, wob } from './toon.js';
const TAU = Math.PI * 2;

// Tempel: Podium, Säulen, Giebel
export function temple(ctx, x, y, w, h, { cols = 6, color = '#efe6d2', roof = '#b8563a', steps = 4, frieze = null } = {}) {
  ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < steps; i++) cel(ctx, rr(-w / 2 - 40 + i * 12, -i * 22 - 22, w + 80 - i * 24, 22, 2), mix(color, '#9a8a70', 0.15), { lw: 4, off: 3 });
  const base = -steps * 22, ch = h - 90 - steps * 22; const cw = w / cols * 0.42;
  for (let i = 0; i < cols; i++) { const cx = -w / 2 + (i + 0.5) * (w / cols); column(ctx, cx, base, cw, ch, color); }
  cel(ctx, rr(-w / 2 - 20, base - ch - 50, w + 40, 50, 2), color, { lw: 4.5, off: 5 });
  if (frieze) { ctx.fillStyle = INK; ctx.font = `700 ${Math.round(w * 0.06)}px Oswald`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(frieze, 0, base - ch - 24); }
  cel(ctx, poly([-w / 2 - 34, base - ch - 50, 0, base - ch - 50 - w * 0.22, w / 2 + 34, base - ch - 50]), color, { lw: 5, off: 8 });
  cel(ctx, poly([-w / 2 + 10, base - ch - 62, 0, base - ch - 50 - w * 0.22 + 24, w / 2 - 10, base - ch - 62]), mix(color, '#b8a888', 0.35), { lw: 3.5, off: 3 });
  line(ctx, [-w / 2 - 40, base - ch - 52, 0, base - ch - 54 - w * 0.22, w / 2 + 40, base - ch - 52], { lw: 10, color: tc(roof) });
  ctx.restore();
}
export function column(ctx, x, y, w, h, color = '#efe6d2') {
  ctx.save(); ctx.translate(x, y);
  cel(ctx, rr(-w / 2, -h, w, h, 3), color, { lw: 4.5, off: w * 0.18, shade: 0.25 });
  for (const f of [-0.28, 0, 0.28]) line(ctx, [f * w, -h + 22, f * w, -16], { lw: 2.5, color: rgba(INK, 0.3) });
  cel(ctx, rr(-w / 2 - 8, -16, w + 16, 16, 3), color, { lw: 4, off: 3 });
  cel(ctx, rr(-w / 2 - 12, -h - 4, w + 24, 22, 4), color, { lw: 4, off: 3 });
  for (const s of [-1, 1]) cel(ctx, ell(s * (w / 2 + 6), -h + 8, 9, 9), color, { lw: 3.5, off: 2 }); // Voluten
  ctx.restore();
}
// Feldzeichen: Vexillum mit Schrift
export function vexillum(ctx, x, y, s, t, { text = 'SPQR', color = '#b3262c', seed = 0, pole = 420 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cel(ctx, rr(-5, -pole, 10, pole, 3), '#6a4228', { lw: 3.5, off: 2 });
  cel(ctx, rr(-70, -pole + 30, 140, 10, 3), '#6a4228', { lw: 3, off: 2 });
  const sw = Math.sin(t * 2 + seed) * 6;
  const cloth = P((q) => { q.moveTo(-64, -pole + 40); q.lineTo(64, -pole + 40); q.quadraticCurveTo(66 + sw, -pole + 110, 62 + sw * 1.4, -pole + 170); q.lineTo(-62 + sw * 1.4, -pole + 170); q.quadraticCurveTo(-66 + sw, -pole + 110, -64, -pole + 40); q.closePath(); });
  cel(ctx, cloth, color, { lw: 4, off: 6 });
  for (let i = 0; i < 9; i++) line(ctx, [-56 + i * 14 + sw * 1.4, -pole + 170, -56 + i * 14 + sw * 1.5, -pole + 186], { lw: 3, color: tc('#e2b24a') });
  ctx.fillStyle = tc('#f0c450'); ctx.font = '700 36px Oswald'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, sw, -pole + 104);
  // Adler oben
  ctx.translate(0, -pole - 10); cel(ctx, P((q) => { q.moveTo(0, 0); q.quadraticCurveTo(-30, -30, -60, -24); q.quadraticCurveTo(-40, -10, -14, 6); q.lineTo(14, 6); q.quadraticCurveTo(40, -10, 60, -24); q.quadraticCurveTo(30, -30, 0, 0); q.closePath(); }), '#e2b24a', { lw: 3.5, off: 2, hi: 0.4 }); cel(ctx, ell(0, -10, 9, 11), '#e2b24a', { lw: 3, off: 2 });
  ctx.restore();
}
// Schriftrolle (offen)
export function scroll(ctx, x, y, w, h, { text = null, lines = 6, rot = 0, color = '#f2e6c4', size = 34, red = false } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  cel(ctx, rr(-w / 2, -h / 2, w, h, 6), color, { lw: 4.5, off: 5 });
  for (const s of [-1, 1]) { cel(ctx, rr(-w / 2 - 16, s * h / 2 - 14, w + 32, 28, 14), mix(color, '#b89a6a', 0.45), { lw: 4, off: 3 }); for (const e of [-1, 1]) cel(ctx, ell(e * (w / 2 + 22), s * h / 2, 10, 10), '#6a4228', { lw: 3, off: 2 }); }
  let y0 = -h / 2 + 40;
  if (text) { ctx.fillStyle = red ? tc('#a8282e') : INK; ctx.font = `700 ${size}px Oswald`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; text.split('\n').forEach((l, i) => ctx.fillText(l, 0, y0 + i * size * 1.25)); y0 += text.split('\n').length * size * 1.25 + 10; }
  for (let i = 0; i < lines; i++) { const yy = y0 + i * 24; if (yy > h / 2 - 30) break; line(ctx, [-w / 2 + 30, yy, w / 2 - 30 - (i % 3) * 30, yy], { lw: 3, color: rgba(INK, 0.35) }); }
  ctx.restore();
}
export function coin(ctx, x, y, r, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(0.15, Math.abs(Math.cos(rot))), 1); cel(ctx, ell(0, 0, r, r), '#f0c450', { lw: 3.5, off: r * 0.15, hi: 0.4 }); ctx.strokeStyle = rgba(INK, 0.4); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r * 0.7, 0, TAU); ctx.stroke(); ctx.restore(); }
export function coinBag(ctx, x, y, s, { open = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cel(ctx, blob([-60, 0, -70, -60, -30, -96, 30, -96, 70, -60, 60, 0]), '#a8784a', { lw: 4.5, off: 7 });
  cel(ctx, blob([-26, -96, -36, -124, 0, -116, 36, -124, 26, -96]), '#a8784a', { lw: 4, off: 3 }); line(ctx, [-30, -100, 30, -100], { lw: 6, color: tc('#6a4228') });
  if (open) for (let i = 0; i < 5; i++) coin(ctx, -40 + i * 20, -100 - i % 2 * 10, 14);
  ctx.restore();
}
// Würfel (antiker Knochenwürfel als Kubus, schräge Ansicht)
export function die(ctx, x, y, s, rot = 0, face = 6) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const a = 60, d = 34;
  cel(ctx, poly([-a, -a, a, -a, a + d, -a - d, -a + d, -a - d]), '#e9dfc8', { lw: 5, off: 3, shade: 0 });
  cel(ctx, poly([a, -a, a, a, a + d, a - d, a + d, -a - d]), '#c9bca0', { lw: 5, off: 3, shade: 0 });
  cel(ctx, rr(-a, -a, 2 * a, 2 * a, 10), '#f6efdc', { lw: 5, off: 6 });
  const pips = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[face];
  ctx.fillStyle = INK; for (const [px, py] of pips) { ctx.beginPath(); ctx.arc(px * 30, py * 30, 10, 0, TAU); ctx.fill(); }
  for (const [px, py] of [[-0.5, -0.5], [0.5, -0.5]]) { ctx.beginPath(); ctx.ellipse(px * 50 + 17 + d * 0.0, -a - d / 2, 7, 4, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// Galeere mit Rudern und Rahsegel
export function galley(ctx, x, y, s, t, { hull = '#6a4a32', sail = '#e8dcc0', stripe = '#a8282e', seed = 0, row = 1 } = {}) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.3 + seed) * 5 * s); ctx.rotate(Math.sin(t * 1.1 + seed) * 0.02); ctx.scale(s, s);
  cel(ctx, rr(-6, -330, 12, 320, 3), '#4a3020', { lw: 3.5, off: 2 });
  const bil = Math.sin(t * 1.5 + seed) * 8;
  const sl = P((q) => { q.moveTo(-130, -310); q.lineTo(130, -310); q.quadraticCurveTo(140 + bil, -200, 124, -110); q.lineTo(-124, -110); q.quadraticCurveTo(-140 + bil, -200, -130, -310); q.closePath(); });
  cel(ctx, sl, sail, { lw: 4, off: 8 }); ctx.save(); ctx.clip(sl); for (const sx of [-50, 50]) { ctx.fillStyle = tc(stripe); ctx.fillRect(sx - 18, -320, 36, 220); } ctx.restore();
  cel(ctx, rr(-140, -318, 280, 12, 4), '#4a3020', { lw: 3, off: 2 });
  // Ruder
  for (let i = 0; i < 9; i++) { const ox = -170 + i * 40, ph = Math.sin(t * 3 * row + i * 0.2) * 0.35; ctx.save(); ctx.translate(ox, 10); ctx.rotate(0.5 + ph); line(ctx, [0, 0, 0, 110], { lw: 6, color: tc('#8a6a44') }); ctx.restore(); }
  cel(ctx, P((q) => { q.moveTo(-250, -60); q.quadraticCurveTo(-240, 20, -170, 40); q.lineTo(170, 40); q.quadraticCurveTo(250, 10, 270, -70); q.lineTo(230, -40); q.lineTo(-210, -40); q.quadraticCurveTo(-240, -50, -250, -60); q.closePath(); }), hull, { lw: 4.5, off: 8 });
  line(ctx, [-220, -20, 240, -24], { lw: 6, color: tc('#c9a24a') }); for (let i = 0; i < 9; i++) cel(ctx, ell(-170 + i * 40, 0, 8, 6), '#2a1c20', { lw: 2, off: 1, shade: 0 });
  cel(ctx, ell(-240, -40, 18, 18), '#e2b24a', { lw: 3, off: 2 }); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-240, -40, 6, 0, TAU); ctx.fill();
  ctx.restore();
}
export function palm(ctx, x, y, s, t, seed = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bend = Math.sin(t * 0.8 + seed) * 6;
  cel(ctx, P((q) => { q.moveTo(-16, 0); q.quadraticCurveTo(-10 + bend, -200, 10 + bend * 2, -400); q.lineTo(26 + bend * 2, -396); q.quadraticCurveTo(14 + bend, -200, 16, 0); q.closePath(); }), '#9a7048', { lw: 4, off: 5 });
  for (let i = 0; i < 8; i++) line(ctx, [-12 + bend * (i / 8), -i * 48 - 20, 14 + bend * (i / 8) * 1.5, -i * 48 - 30], { lw: 2.5, color: rgba(INK, 0.35) });
  ctx.translate(18 + bend * 2, -398);
  for (let i = 0; i < 7; i++) { const a = -Math.PI + i * (Math.PI / 6) + Math.sin(t * 1.2 + i + seed) * 0.05; ctx.save(); ctx.rotate(a); cel(ctx, P((q) => { q.moveTo(0, -6); q.quadraticCurveTo(90, -40, 170, 10); q.quadraticCurveTo(90, -10, 0, 8); q.closePath(); }), '#4a8a3a', { lw: 3.5, off: 4 }); ctx.restore(); }
  ctx.restore();
}
export function pharos(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cel(ctx, poly([-120, 0, 120, 0, 90, -300, -90, -300]), '#efe6d2', { lw: 4.5, off: 10 });
  cel(ctx, poly([-70, -300, 70, -300, 56, -480, -56, -480]), '#e8dcc0', { lw: 4.5, off: 8 });
  cel(ctx, rr(-40, -560, 80, 80, 4), '#e8dcc0', { lw: 4.5, off: 6 });
  for (let i = 0; i < 4; i++) cel(ctx, rr(-14, -60 - i * 70, 28, 38, [14, 14, 0, 0]), '#3a3040', { lw: 3, off: 2 });
  const f = 1 + Math.sin(t * 8) * 0.1; ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(0, -580, 10, 0, -580, 200 * f); g.addColorStop(0, 'rgba(255,220,140,0.7)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(-220, -800, 440, 440); ctx.restore();
  cel(ctx, ell(0, -575, 26 * f, 30 * f), '#ffb84a', { lw: 3, off: 2, hi: 0.5 });
  ctx.restore();
}
// Amtsstuhl (Sella curulis)
export function sella(ctx, x, y, s, { color = '#f2e8d0', cushion = '#6a2a72' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const sg of [-1, 1]) { line(ctx, [sg * -80, 0, sg * 80, -150], { lw: 20, color: INK }); line(ctx, [sg * -80, 0, sg * 80, -150], { lw: 13, color: tc(color) }); }
  cel(ctx, rr(-110, -170, 220, 30, 8), cushion, { lw: 4, off: 4 }); cel(ctx, rr(-120, -150, 240, 14, 4), '#e2b24a', { lw: 3.5, off: 2 });
  ctx.restore();
}
// Fluss quer durchs Bild (Weltkoordinaten)
export function river(ctx, x0, x1, y0, y1, t, { top = '#5aa0c0', deep = '#2a6a90' } = {}) {
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, tc(top)); g.addColorStop(1, tc(deep)); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.strokeStyle = 'rgba(220,245,255,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const r = rng(5); for (let i = 0; i < 70; i++) { const yy = y0 + 10 + r() * (y1 - y0 - 20), x = x0 + ((r() * (x1 - x0) + t * 90 * (0.7 + r() * 0.6)) % (x1 - x0)), w = 20 + r() * 40; ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + w / 2, yy - 5, x + w, yy); ctx.stroke(); }
  for (const yy of [y0, y1]) { ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, yy); for (let x = x0; x <= x1; x += 60) ctx.lineTo(x, yy + Math.sin(x * 0.01) * 6); ctx.stroke(); }
}
// Holzpalisade (Belagerungswerk)
export function palisade(ctx, x0, x1, y, h, seed = 1) {
  const r = rng(seed); for (let x = x0; x < x1; x += 34) { const hh = h * (0.85 + r() * 0.2); cel(ctx, P((q) => { q.moveTo(x - 15, y); q.lineTo(x - 15, y - hh + 20); q.lineTo(x, y - hh); q.lineTo(x + 15, y - hh + 20); q.lineTo(x + 15, y); q.closePath(); }), '#8a6440', { lw: 4, off: 4 }); }
  line(ctx, [x0, y - h * 0.35, x1, y - h * 0.35], { lw: 8, color: tc('#5a3e24') });
}
export function torch(ctx, x, y, s, t, seed = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); cel(ctx, rr(-8, 0, 16, 140, 4), '#6a4228', { lw: 3.5, off: 2 }); cel(ctx, rr(-14, -6, 28, 24, 6), '#3a2a22', { lw: 3, off: 2 });
  const f = noise1Local(t * 6 + seed); cel(ctx, P((q) => { q.moveTo(-20, 0); q.quadraticCurveTo(-26, -40, 4 * f, -86 - 10 * f); q.quadraticCurveTo(26, -40, 20, 0); q.closePath(); }), '#ff9a2a', { lw: 3.5, off: 3, hi: 0.4, shade: 0.1 });
  cel(ctx, P((q) => { q.moveTo(-10, 0); q.quadraticCurveTo(-12, -24, 2 * f, -50); q.quadraticCurveTo(12, -24, 10, 0); q.closePath(); }), '#ffe07a', { lw: 0, off: 0, shade: 0, ink: null });
  ctx.restore();
}
function noise1Local(x) { return Math.sin(x) * 0.6 + Math.sin(x * 2.3 + 1) * 0.4; }
// Römische Häuserzeile (Insulae)
export function insula(ctx, x, y, w, h, { wall = '#e8c890', roof = '#b8563a', floors = 3, cols = 4, seed = 1 } = {}) {
  ctx.save(); ctx.translate(x, y);
  cel(ctx, rr(-w / 2, -h, w, h, 2), wall, { lw: 4, off: 10, shade: 0.22 });
  cel(ctx, poly([-w / 2 - 16, -h + 4, -w / 2 + 6, -h - 40, w / 2 - 6, -h - 40, w / 2 + 16, -h + 4]), roof, { lw: 4, off: 6 });
  ctx.save(); ctx.strokeStyle = rgba(INK, 0.25); ctx.lineWidth = 2; for (let xx = -w / 2 + 14; xx < w / 2; xx += 22) { ctx.beginPath(); ctx.moveTo(xx, -h - 36); ctx.lineTo(xx - 6, -h); ctx.stroke(); } ctx.restore();
  const fh = h / floors;
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) { const wx = -w / 2 + (c + 0.5) * (w / cols), wy = -h + f * fh + fh * 0.25; const ww = Math.min(40, w / cols * 0.45), wh = fh * 0.5;
    if (f === floors - 1) { cel(ctx, rr(wx - ww * 0.7, -fh * 0.8, ww * 1.4, fh * 0.8, [ww * 0.7, ww * 0.7, 0, 0]), '#5a3a2a', { lw: 3.5, off: 3 }); continue; }
    cel(ctx, rr(wx - ww / 2, wy, ww, wh, [ww / 2, ww / 2, 2, 2]), '#3a3040', { lw: 3.5, off: 2, shade: 0.1 }); }
  ctx.restore();
}

// Gemeinsame Szenen-Bausteine für alle GRENZWALD-Folgen (ab Folge 2).
import { W, H, camera, reset, GRADE, ease, lerp, clamp, hash, ellipse, blob, fillStroke, tube, LINE } from './core.js';
import { HERO, BAND } from './hero.js';
import * as E from './env.js';
import * as Wd from './wald.js';

export const G = {
  day: [['soft-light', '#fff0c8', 0.3], ['multiply', '#e4f0e2', 0.12]],
  noon: [['soft-light', '#ffe2a0', 0.35]],
  late: [['soft-light', '#ffb860', 0.45], ['multiply', '#f0d8c0', 0.2]],
  dusk: GRADE.dusk,
  night: GRADE.night,
  dawn: [['multiply', '#b8b8dc', 0.45], ['soft-light', '#ffb8b0', 0.4]],
  morning: [['multiply', '#d4dce4', 0.3], ['soft-light', '#ffe0c0', 0.35]],
};
let CAM = [0, 0, 1, 0, 0, 1];
export function cam(ctx, x, y, z = 1, r = 0, T = 0, sh = 1) { CAM = [x, y, z, r, T, sh]; camera(ctx, x, y, z, r, T, sh); }
export const recam = (ctx) => camera(ctx, ...CAM);
export function rngS(seed) { let a = seed * 9301 + 49297; return () => { a = (a * 9301 + 49297) % 233280; return a / 233280; }; }

export function woods(ctx, T, o = {}) {
  const gy = o.gy ?? -150;
  Wd.forest(ctx, T, gy, { seed: o.seed || 1, px: o.px || 0, fog: o.fog ?? 1, B: o.B });
  if (o.rays !== false) E.lightRays(ctx, T, o.rx ?? -300, gy - 2400, { n: 5 });
  for (const [x, w, s] of o.trees || [[-760, 230, 3], [820, 280, 7]]) Wd.tree(ctx, x, gy + 120, w, { seed: s });
  for (const [x, y, s] of o.ferns || [[-420, gy + 200, 160], [520, gy + 260, 190]]) Wd.fern(ctx, x, y, s, T);
}
export function floorClose(ctx, seed = 1, B = { x0: -1400, y0: -1800, x1: 1400, y1: 1800 }, o = {}) {
  ctx.fillStyle = o.base || '#566e38'; ctx.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
  const r = rngS(seed);
  for (let i = 0; i < 70; i++) { ctx.fillStyle = r() < 0.5 ? (o.m1 || Wd.WC.moss) : (o.m2 || Wd.WC.mossSh); ellipse(ctx, lerp(B.x0, B.x1, r()), lerp(B.y0, B.y1, r()), 80 + r() * 140, 50 + r() * 80, r() * 3); ctx.fill(); }
  for (let i = 0; i < (o.leaves ?? 90); i++) { ctx.save(); ctx.translate(lerp(B.x0, B.x1, r()), lerp(B.y0, B.y1, r())); ctx.rotate(r() * 6.3); const s = 30 + r() * 30; blob(ctx, [[-s, 0], [0, -s * 0.45], [s, 0], [0, s * 0.45]]); fillStroke(ctx, ['#b8732e', '#d39a42', '#8a5226', '#c4502e'][Math.floor(r() * 4)], 3); ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(s, 0); ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
  for (let i = 0; i < 14; i++) { const x = lerp(B.x0, B.x1, r()), y = lerp(B.y0, B.y1, r()), a = r() * 6; tube(ctx, [[x, y], [x + Math.cos(a) * 160, y + Math.sin(a) * 160]], 10, '#6b4a30', 3); }
  if (o.ferns !== false) for (let i = 0; i < 6; i++) Wd.fern(ctx, lerp(B.x0, B.x1, r()), lerp(B.y0, B.y1, r()), 220, 0, { lw: 3 });
}
// Hand + Ärmel (Nahaufnahme), Arm kommt von unten (rot dreht). o.band: Armband, o.flip, o.open (gespreizte Finger)
export function hand(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s * (o.flip ? -1 : 1), s);
  tube(ctx, [[0, 520], [0, 120]], 150, o.sleeve || HERO.top, 6); tube(ctx, [[0, 140], [0, 95]], 148, o.sleeveSh || HERO.topSh, 6);
  if (o.wound) { ctx.strokeStyle = '#b3262a'; ctx.lineCap = 'round'; for (let k = 0; k < 3; k++) { const L = clamp(o.wound * 3 - k); if (L <= 0) continue; ctx.lineWidth = 12 - k * 2; ctx.beginPath(); ctx.moveTo(-60, 190 + k * 34); ctx.lineTo(-60 + 120 * L, 170 + k * 34); ctx.stroke(); }
    ctx.fillStyle = '#1c1812'; if (o.wound > 0.3) { blob(ctx, [[-70, 200], [-20, 186], [40, 176], [70, 184], [20, 204], [-40, 214]]); ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1; } }
  if (o.bandage) { ctx.beginPath(); ctx.rect(-78, 150, 156, 130); fillStroke(ctx, '#efe2b0', 6);
    if (o.bandageBlood) { ctx.fillStyle = `rgba(165,28,30,${0.85 * clamp(o.bandageBlood)})`; ellipse(ctx, -6, 214, 20 + 30 * o.bandageBlood, 14 + 22 * o.bandageBlood, 0.2); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-82, 200); ctx.lineTo(82, 236); ctx.moveTo(-82, 236); ctx.lineTo(82, 200); ctx.lineWidth = 12; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
  if (o.band) { ctx.beginPath(); ctx.roundRect(-62, 40, 124, 56, 14); fillStroke(ctx, BAND.col, 6); }
  blob(ctx, [[-66, 70], [-74, -10], [-58, -80], [-14, -104], [44, -94], [70, -40], [66, 70]]); fillStroke(ctx, o.skin || HERO.skin, 6);
  ctx.strokeStyle = o.skinSh || HERO.skinSh; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-44 + i * 30, -80); ctx.lineTo(-42 + i * 30, -46); ctx.stroke(); }
  blob(ctx, [[60, 10], [100, -40], [118, -90], [96, -100], [70, -60], [50, -20]]); fillStroke(ctx, o.skin || HERO.skin, 6);
  ctx.restore();
}
export function glitch(ctx, T, a) {
  if (a <= 0) return; reset(ctx);
  for (let i = 0; i < 9; i++) {
    const y = hash(Math.floor(T * 24) + i * 7) * H, h = 10 + hash(i + Math.floor(T * 30)) * 70, dx = (hash(i * 3 + Math.floor(T * 20)) - 0.5) * 160 * a;
    ctx.drawImage(ctx.canvas, 0, y, W, h, dx, y, W, h);
  }
  ctx.fillStyle = `rgba(255,255,255,${0.12 * a})`; ctx.fillRect(0, 0, W, H);
}
// Vorstellungskarte einer neuen Figur („KOMPASS – Hund“)
export function nameCard(ctx, lt, d, name, sub, o = {}) {
  reset(ctx);
  const a = Math.min(ease.out(lt / 0.25), 1 - ease.in((lt - d + 0.25) / 0.25)); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(o.x ?? W / 2, o.y ?? 420); ctx.rotate(-0.04);
  const sc = lt < 0.3 ? lerp(1.5, 1, ease.back(lt / 0.3)) : 1; ctx.scale(sc, sc);
  ctx.fillStyle = o.color || '#ffd21f'; ctx.beginPath(); ctx.moveTo(-330, -80); ctx.lineTo(340, -92); ctx.lineTo(320, 70); ctx.lineTo(-340, 80); ctx.closePath(); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '400 150px Anton'; ctx.lineJoin = 'round';
  ctx.lineWidth = 22; ctx.strokeStyle = '#111'; ctx.strokeText(name, 0, 0); ctx.fillStyle = '#fff'; ctx.fillText(name, 0, 0);
  ctx.font = '800 44px Montserrat'; ctx.lineWidth = 11; ctx.strokeText(sub, 0, 130); ctx.fillStyle = o.subColor || '#ffd21f'; ctx.fillText(sub, 0, 130);
  ctx.restore();
}

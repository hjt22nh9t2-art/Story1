// 2D-Engine: Leinwand 1080×1920, Kamera mit Parallax-Ebenen, Nachbearbeitung im Zeichentrick-Look
import { W, H, clamp, lerp, wob, rgba, setTone, setLight } from './toon.js';
export { loadFonts, buildChunks, drawSubtitles, drawHeader, drawDateCard, drawChip, drawStat, drawStamp, drawNameTitle, drawTimeline, drawEndCard, C, CX } from '../assets/engine.js';

export function createEngine() {
  const out = document.createElement('canvas'); out.width = W; out.height = H;
  const ctx = out.getContext('2d', { alpha: false });
  return { out, ctx, cam: { x: 0, y: 0, z: 1, r: 0 } };
}
// Kamera: Weltpunkt (x,y) in Bildmitte, Zoom z, Drehung r. Ebene mit Parallax-Faktor p (0 = unendlich fern, 1 = Spielebene)
export function layer(ctx, cam, p, fn) {
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.rotate(cam.r * p);
  const z = 1 + (cam.z - 1) * p; ctx.scale(z, z);
  ctx.translate(-cam.x * p, -cam.y * p);
  fn(ctx); ctx.restore();
}
export function setCam(cam, x, y, z = 1, r = 0, t = 0, shake = 0) {
  cam.x = x + wob(t, 0.6, 11) * 10 * shake; cam.y = y + wob(t, 0.5, 12) * 8 * shake; cam.z = z * (1 + wob(t, 0.3, 13) * 0.006 * shake); cam.r = r + wob(t, 0.4, 14) * 0.004 * shake;
}
// Kamerafahrt zwischen zwei Einstellungen (k 0..1)
export function camLerp(cam, a, b, k, t = 0, shake = 1) {
  setCam(cam, lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2] ?? 1, b[2] ?? 1, k), lerp(a[3] ?? 0, b[3] ?? 0, k), t, shake);
}
// Nachbearbeitung: Licht-Overlay, Vignette, Blitz, Abblende
export function post(ctx, { vignette = 0.45, glow = null, flash = 0, fade = 0, tint = null, rays = null } = {}) {
  if (tint) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (glow) { // weiches Licht (z. B. Fenster, Feuer)
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, glow.r);
    g.addColorStop(0, rgba(glow.color, glow.a ?? 0.5)); g.addColorStop(1, rgba(glow.color, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  if (rays) lightRays(ctx, rays);
  if (vignette) { const g = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.25, W / 2, H * 0.5, H * 0.75); g.addColorStop(0, 'rgba(10,6,20,0)'); g.addColorStop(1, `rgba(10,6,20,${vignette})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (flash > 0) { ctx.save(); ctx.globalAlpha = clamp(flash); ctx.fillStyle = '#fff8ea'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (fade > 0) { ctx.save(); ctx.globalAlpha = clamp(fade); ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
// Lichtstrahlen (God Rays) als weiche Keile
export function lightRays(ctx, { x, y, angle = 1.9, spread = 0.5, n = 6, len = 2600, color = '#fff2c8', a = 0.18, t = 0 }) {
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(x, y);
  for (let i = 0; i < n; i++) {
    const an = angle + (i / (n - 1) - 0.5) * spread + Math.sin(t * 0.4 + i * 1.7) * 0.015; const w = 0.025 + (i % 3) * 0.012;
    const g = ctx.createLinearGradient(0, 0, Math.cos(an) * len, Math.sin(an) * len); g.addColorStop(0, rgba(color, a * (0.7 + 0.3 * Math.sin(t + i)))); g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an - w) * len, Math.sin(an - w) * len); ctx.lineTo(Math.cos(an + w) * len, Math.sin(an + w) * len); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
export { setTone, setLight };

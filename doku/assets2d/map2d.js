// 2D-Karte im Zeichentrick-Stil: echte Küstenlinien (Natural Earth über world-atlas), Mercator, keine modernen Grenzen
import { feature } from '/node_modules/topojson-client/src/index.js';
import { INK, cel, P, ell, rr, mix, rgba, clamp, lerp, backOut, easeOut, rng } from './toon.js';
import { flag as flagDraw } from './bg.js';

const K = 100, LON0 = 10, LAT0 = 46; const D2R = Math.PI / 180;
const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * D2R) / 2)) / D2R;
export const xy = (lon, lat) => [(lon - LON0) * K, -(merc(lat) - merc(LAT0)) * K];

// Frankreich und abhängige Staaten um 1810 (stark vereinfacht; Küsten werden durch das Land abgeschnitten)
const EMPIRE = [
  [[-1.5, 44.2], [-1.0, 43.2], [-8.9, 42.4], [-9.6, 43.6], [-7.0, 43.6], [-6.9, 41.9], [-7.0, 39.6], [-7.4, 37.2], [-6.0, 35.8], [-1.5, 36.4], [3.6, 41.2], [6.8, 43.0], [8.3, 43.4], [8.4, 41.2], [9.6, 41.2], [10.6, 41.5], [15.6, 37.9], [17.0, 38.6], [18.7, 40.0], [19.2, 42.2], [18.4, 42.6], [16.6, 45.0], [16.6, 46.4], [13.7, 46.6], [12.9, 47.5], [13.8, 48.8], [12.3, 50.3], [15.1, 50.9], [14.8, 51.7], [12.6, 52.3], [11.6, 53.0], [11.2, 54.3], [8.6, 54.6], [6.5, 53.9], [4.0, 52.6], [2.3, 51.4], [-1.8, 50.4], [-5.6, 48.8], [-3.0, 46.5]],
  [[16.2, 52.6], [17.6, 53.3], [19.6, 53.3], [22.0, 53.3], [23.8, 53.5], [23.6, 52.2], [24.1, 50.8], [23.0, 50.2], [21.2, 49.5], [19.6, 50.0], [18.4, 51.2], [17.0, 51.4]],
];
const SEAS = [['MITTELMEER', 6, 38.6, 1], ['ATLANTIK', -16, 44, 1.1], ['NORDSEE', 3.2, 56, 0.9], ['OSTSEE', 18.6, 56.2, 0.8], ['SÜDATLANTIK', -16, -12, 1.2]];
const LANDS = [['FRANKREICH', 2.4, 46.8, 1], ['RUSSLAND', 40, 57, 1.2], ['AFRIKA', 12, 8, 1.4], ['ITALIEN', 12.6, 43.4, 0.62], ['SPANIEN', -3.8, 40.0, 0.9]];

export async function createMap2d() {
  const topo = await (await fetch('/node_modules/world-atlas/land-10m.json')).json();
  const land = feature(topo, topo.objects.land);
  const path = new Path2D();
  const add = (ring) => {
    let minx = 999, maxx = -999, miny = 999, maxy = -999; for (const [lo, la] of ring) { minx = Math.min(minx, lo); maxx = Math.max(maxx, lo); miny = Math.min(miny, la); maxy = Math.max(maxy, la); }
    if (maxx < -45 || minx > 75 || maxy < -48 || miny > 74) return;
    ring.forEach(([lo, la], i) => { const la2 = clamp(la, -80, 82); const [x, y] = xy(lo, la2); if (i === 0) path.moveTo(x, y); else path.lineTo(x, y); }); path.closePath();
  };
  for (const f of land.features) { const g = f.geometry; const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; for (const poly of polys) for (const ring of poly) add(ring); }
  const empire = new Path2D(); for (const poly of EMPIRE) { poly.forEach(([lo, la], i) => { const [x, y] = xy(lo, la); if (i === 0) empire.moveTo(x, y); else empire.lineTo(x, y); }); empire.closePath(); }
  // Wellen-Markierungen auf dem Meer (fest verteilt)
  const r = rng(77); const waves = []; for (let i = 0; i < 900; i++) waves.push([lerp(-40, 70, r()), lerp(-45, 70, r())]);
  return { path, empire, waves, xy, draw: (ctx, cam, t, o) => drawMap(ctx, cam, t, o, path, empire, waves) };
}

function drawMap(ctx, cam, t, o = {}, path, empire, waves) {
  const { W = 1080, H = 1920 } = {}; const z = cam.z;
  // Meer (Bildschirm)
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5fb3cf'); g.addColorStop(1, '#3b8db7'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(cam.r); ctx.scale(z, z); ctx.translate(-cam.x, -cam.y);
  const px = 1 / z; // 1 Bildschirmpixel in Weltkoordinaten
  // Wellen
  ctx.strokeStyle = 'rgba(225,245,250,0.45)'; ctx.lineWidth = 3 * px; ctx.lineCap = 'round';
  const vx0 = cam.x - W / 2 * px - 200 * px, vx1 = cam.x + W / 2 * px + 200 * px, vy0 = cam.y - H / 2 * px - 200 * px, vy1 = cam.y + H / 2 * px + 200 * px;
  ctx.beginPath(); for (const [lo, la] of waves) { const [x, y] = xy(lo, la); if (x < vx0 || x > vx1 || y < vy0 || y > vy1) continue; const s = 14 * px, ph = Math.sin(t * 2 + lo) * 3 * px; ctx.moveTo(x - s, y + ph); ctx.quadraticCurveTo(x, y - s * 0.6 + ph, x + s, y + ph); } ctx.stroke();
  // Küstenschimmer + Land
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(230,248,252,0.55)'; ctx.lineWidth = 16 * px; ctx.stroke(path);
  ctx.fillStyle = '#f0deb1'; ctx.fill(path);
  ctx.save(); ctx.clip(path);
  ctx.strokeStyle = 'rgba(150,104,60,0.28)'; ctx.lineWidth = 22 * px; ctx.stroke(path); // Innenkante
  if (o.empire > 0) { ctx.globalAlpha = clamp(o.empire); ctx.fillStyle = 'rgba(60,105,225,0.55)'; ctx.fill(empire); ctx.strokeStyle = 'rgba(30,60,150,0.9)'; ctx.lineWidth = 5 * px; ctx.setLineDash([16 * px, 10 * px]); ctx.stroke(empire); ctx.setLineDash([]); ctx.globalAlpha = 1; }
  if (o.highlight) for (const h of o.highlight) { const [x, y] = xy(h.lon, h.lat); const k = clamp(h.k ?? 1); ctx.fillStyle = rgba(h.color || '#e8463a', 0.35 * k); ctx.beginPath(); ctx.arc(x, y, h.r * K * k, 0, 7); ctx.fill(); }
  for (const rg of o.regions || []) { const k = clamp(rg.k ?? 1); if (k <= 0) continue; const pp = new Path2D(); rg.pts.forEach(([lo, la], i) => { const [x, y] = xy(lo, la); if (i === 0) pp.moveTo(x, y); else pp.lineTo(x, y); }); pp.closePath(); ctx.globalAlpha = k; ctx.fillStyle = rgba(rg.color || '#c4202e', rg.alpha ?? 0.45); ctx.fill(pp); ctx.strokeStyle = rgba(rg.color || '#c4202e', 0.95); ctx.lineWidth = 5 * px; ctx.setLineDash([16 * px, 10 * px]); ctx.stroke(pp); ctx.setLineDash([]); ctx.globalAlpha = 1; }
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5 * px; ctx.stroke(path);
  // Namen
  if (o.labels !== false) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lab = (n, lo, la, s, col, a) => { const [x, y] = xy(lo, la); ctx.save(); ctx.translate(x, y); ctx.scale(px, px); ctx.font = `600 ${Math.round(34 * s)}px Oswald`; ctx.fillStyle = rgba(col, a); if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '6px'; ctx.fillText(n, 0, 0); ctx.restore(); };
    for (const [n, lo, la, s] of o.seas || SEAS) lab(n, lo, la, s, '#14405e', 0.55);
    for (const [n, lo, la, s] of o.lands || LANDS) lab(n, lo, la, s, '#7a5432', 0.55);
  }
  // Pfeile
  for (const a of o.arrows || []) arrow(ctx, a, t, px);
  // Fahnen
  for (const f of o.flags || []) { const k = backOut((t - f.a) / 0.35); if (t < f.a) continue; const [x, y] = xy(f.lon, f.lat); ctx.save(); ctx.translate(x, y); ctx.scale(px * k * (f.s || 1), px * k * (f.s || 1)); flagDraw(ctx, 0, 0, 70, 46, f.kind || 'fr', t, { pole: 100, seed: f.lon }); ctx.restore(); }
  // Pins
  for (const p of o.pins || []) pin(ctx, p, t, px);
  ctx.restore();
}

function smoothPts(pts, n = 16) {
  const out = []; const g = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < n; k++) {
    const u = k / n, [p0, p1, p2, p3] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    const f = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
    out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
  }
  out.push(pts[pts.length - 1]); return out;
}
function arrow(ctx, a, t, px) {
  const k = clamp((t - a.a) / (a.b - a.a)); if (k <= 0) return;
  const pts = smoothPts(a.pts.map(([lo, la]) => xy(lo, la)));
  // Länge
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const target = L[L.length - 1] * easeOut(k); const vis = [pts[0]]; let end = pts[0], dir = [1, 0];
  for (let i = 1; i < pts.length; i++) { if (L[i] <= target) { vis.push(pts[i]); end = pts[i]; dir = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]; } else { const u = (target - L[i - 1]) / (L[i] - L[i - 1]); end = [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]; vis.push(end); dir = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]; break; } }
  const w = (a.w || 18) * px; const col = a.color || '#e3392f'; const fade = a.fade ? clamp(1 - (t - a.fade) / 0.4) : 1; if (fade <= 0) return;
  ctx.save(); ctx.globalAlpha *= fade * (a.alpha ?? 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const stroke = (lw, c) => { ctx.beginPath(); ctx.moveTo(vis[0][0], vis[0][1]); for (const p of vis) ctx.lineTo(p[0], p[1]); ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.stroke(); };
  if (a.dash) ctx.setLineDash([w * 1.4, w * 1.1]);
  stroke(w + 8 * px, INK); stroke(w, col); ctx.setLineDash([]);
  // Spitze
  const l = Math.hypot(dir[0], dir[1]) || 1; const ux = dir[0] / l, uy = dir[1] / l; const hs = w * 2.1;
  ctx.beginPath(); ctx.moveTo(end[0] + ux * hs, end[1] + uy * hs); ctx.lineTo(end[0] - uy * hs * 0.8, end[1] + ux * hs * 0.8); ctx.lineTo(end[0] + uy * hs * 0.8, end[1] - ux * hs * 0.8); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 4 * px; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}
function pin(ctx, p, t, px) {
  if (t < p.a) return; const k = backOut((t - p.a) / 0.4); const out = p.b ? clamp(1 - (t - p.b) / 0.3) : 1; if (out <= 0) return;
  const [x, y] = xy(p.lon, p.lat); const s = (p.s || 1) * px;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= out;
  // Ring-Puls
  const pr = ((t - p.a) % 1.6) / 1.6; ctx.strokeStyle = `rgba(227,57,47,${0.6 * (1 - pr)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, 20 + pr * 60, (20 + pr * 60) * 0.5, 0, 0, 7); ctx.stroke();
  ctx.save(); ctx.translate(0, -(1 - k) * 80); ctx.scale(k, k);
  cel(ctx, P((q) => { q.moveTo(0, 0); q.bezierCurveTo(-10, -26, -30, -40, -30, -66); q.arc(0, -66, 30, Math.PI, 0); q.bezierCurveTo(30, -40, 10, -26, 0, 0); q.closePath(); }), p.color || '#e3392f', { lw: 5, off: 6, hi: 0.3 });
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -66, 11, 0, 7); ctx.fill(); ctx.restore();
  if (p.text) {
    const side = p.side === 'l' ? -1 : 1; ctx.font = `700 ${p.size || 46}px Oswald`; const tw = ctx.measureText(p.text).width;
    const bx = side > 0 ? 34 : -34 - tw - 36, by = -112; const kk = easeOut((t - p.a - 0.15) / 0.3);
    if (kk > 0) { ctx.save(); ctx.globalAlpha *= kk; cel(ctx, rr(bx, by, tw + 36, 64, 14), '#14203a', { lw: 4, off: 3, shade: 0.2, ink: '#0a0f1c' }); ctx.lineWidth = 3; ctx.strokeStyle = '#ffc83a'; ctx.beginPath(); ctx.roundRect(bx + 5, by + 5, tw + 26, 54, 10); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(p.text, bx + 18, by + 34); ctx.restore(); }
  }
  ctx.restore();
}

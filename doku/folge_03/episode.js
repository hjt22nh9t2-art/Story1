// MACHT & FALL (2D-Zeichentrick) – Folge 3: Kleopatra VII.
import { createEngine, loadFonts, buildChunks, drawSubtitles, drawHeader, drawDateCard, drawChip, drawStat, drawStamp, drawNameTitle, drawTimeline, drawEndCard, C, CX, layer, setCam, camLerp, post, setTone, setLight } from '/assets2d/engine2d.js';
import { makeCast3, extra3 } from '/assets2d/cast3.js';
import { extra2 } from '/assets2d/cast2.js';
import { createChar, drawChar, resetPose, POSES, idle, walk, talk, drawBaby, hat as drawHat } from '/assets2d/rig.js';
import * as BG from '/assets2d/bg.js';
import { createMap2d } from '/assets2d/map2d.js';
import * as R from '/assets2d/bg2.js';
import { INK, cel, P, ell, rr, poly, blob, line, curve, mix, rgba, tc, clamp, lerp, ease, easeOut, easeIn, backOut, smooth, rng, W, H } from '/assets2d/toon.js';

export const DURATION = 103.2;
const END = 99.7;
let E, ctx, chunks, K, MAP, X = {};
const TAU = Math.PI * 2;

export async function init() {
  await loadFonts();
  const timing = await (await fetch('/folge_03/timing.json')).json();
  chunks = buildChunks(timing.woerter);
  E = createEngine(); ctx = E.ctx; K = makeCast3(); MAP = await createMap2d();
  X.leg = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => extra2('legionary', i));
  X.sen = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => extra2('senator', i));
  X.priest = [0, 1, 2].map((i) => extra3('priest', i));
  X.serv = [0, 1, 2, 3].map((i) => extra3('servant', i));
  X.egs = [0, 1, 2, 3].map((i) => extra3('egSoldier', i));
  X.kids = [
    createChar({ skin: '#dcaa82', hair: '#2a1e1a', hairStyle: 'kid', build: 'child', outfit: 'tunic', coat: '#f6f1e4', clavi: '#c9963d', seed: 31, blush: 0.45 }),
    createChar({ skin: '#dcaa82', hair: '#16121a', hairStyle: 'cleo', build: 'child', outfit: 'gown', coat: '#f6f1e4', seed: 32, blush: 0.45 }),
    createChar({ skin: '#e0b08a', hair: '#3a2618', hairStyle: 'curly', build: 'child', outfit: 'tunic', coat: '#e8dcc0', clavi: '#8e1c2a', seed: 33, blush: 0.5 }),
  ];
}
// ------------------------------------------------------------ Helfer
const cam = () => E.cam;
const L = (p, fn) => layer(ctx, E.cam, p, fn);
function fig(c, x, y, s, dir = 1, turn = 0.35) { const p = resetPose(c); p.x = x; p.y = y; p.s = s; p.dir = dir; p.turn = turn; return p; }
const draw = (c) => drawChar(ctx, c);
const screenSky = (stops) => BG.sky(ctx, 0, 0, W, H, stops);
const YEARS = [-69, -51, -48, -41, -31, -30];
const yfmt = (y) => (y === -69 ? '69 v. Chr.' : String(-y));
function sparkles(t, t0, x, y, n = 26, spread = 420, color = '#ffd76a') {
  const k = t - t0; if (k < 0 || k > 1.6) return; const r = rng(Math.round(t0 * 100));
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) { const a = r() * TAU, d = easeOut(k / 1.2) * spread * (0.4 + r() * 0.6), s = (8 + r() * 10) * (1 - k / 1.6); const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + k * k * 120; ctx.fillStyle = color; ctx.beginPath(); for (let j = 0; j < 8; j++) { const rr2 = j % 2 ? s * 0.35 : s; const aa = j / 8 * TAU + k * 3; ctx.lineTo(px + Math.cos(aa) * rr2, py + Math.sin(aa) * rr2); } ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function sunburst(t, c1 = '#c9963d', c2 = '#a8762a', cx = W / 2, cy = 820) {
  ctx.fillStyle = c2; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.05); ctx.fillStyle = c1;
  for (let i = 0; i < 20; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2600, (i / 20) * TAU, (i / 20 + 0.025) * TAU); ctx.closePath(); ctx.fill(); }
  ctx.restore(); const g = ctx.createRadialGradient(cx, cy, 50, cx, cy, 1100); g.addColorStop(0, 'rgba(255,230,190,0.35)'); g.addColorStop(1, 'rgba(40,8,12,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function ground(y, c1, c2, x0 = -4000, x1 = 4000) { const g = ctx.createLinearGradient(0, y, 0, y + 900); g.addColorStop(0, tc(c1)); g.addColorStop(1, tc(c2)); ctx.fillStyle = g; ctx.fillRect(x0, y, x1 - x0, 3000); }
function tiles(y0, y1, x0, x1, col = '#2a1c2b', a = 0.16) { ctx.save(); ctx.strokeStyle = rgba(col, a); ctx.lineWidth = 3; for (let y = y0, h = 40; y < y1; y += h, h *= 1.18) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); } for (let x = -2400; x <= 2400; x += 160) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x * 1.8, y1); ctx.stroke(); } ctx.restore(); }
function speech(x, y, text, k, { size = 54, tail = 'l', bg = '#ffffff', fg = INK } = {}) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); const s = backOut(k); ctx.scale(s, s); ctx.font = `700 ${size}px Oswald`; const w = ctx.measureText(text).width + 60, h = size + 44;
  cel(ctx, P((q) => { q.roundRect(-w / 2, -h / 2, w, h, 24); const tx = tail === 'l' ? -w * 0.25 : w * 0.25; q.moveTo(tx - 20, h / 2 - 2); q.lineTo(tx + (tail === 'l' ? -40 : 40), h / 2 + 46); q.lineTo(tx + 20, h / 2 - 2); }), bg, { lw: 5, off: 0, shade: 0 });
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}
// Zeichnen in Karten-Koordinaten (gleiche Transformation wie die Karte)
function onMap(fn) { const c = cam(); ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(c.r); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y); fn(1 / c.z); ctx.restore(); }
function nile(k = 1) {
  onMap((px) => { const pts = [[32.9, 24.0], [32.8, 25.7], [32.6, 26.2], [31.8, 26.9], [31.2, 27.9], [30.8, 28.9], [31.2, 30.1]].map(([lo, la]) => MAP.xy(lo, la));
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = k; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    const [dx, dy] = MAP.xy(31.2, 30.1); for (const [lo, la] of [[30.2, 31.35], [31.0, 31.5], [31.9, 31.45]]) { const [x, y] = MAP.xy(lo, la); ctx.moveTo(dx, dy); ctx.lineTo(x, y); }
    ctx.lineWidth = 11 * px; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 6 * px; ctx.strokeStyle = '#4fa3c7'; ctx.stroke(); ctx.restore(); });
}
function sea(t, y = 300) { BG.sea(ctx, -4000, 4000, y, t, { top: '#4f9cc4', deep: '#2a6a9a' }); }

// ---------- Ägyptische Kulissen
function hiero(x, y, w, h, seed = 1, col = '#2a4f9a') {
  // Fries mit stilisierten Bildzeichen (Ornament, keine echte Inschrift)
  const r = rng(seed); ctx.save(); ctx.fillStyle = tc(col); ctx.strokeStyle = tc(col); ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let cx = x + 30; cx < x + w - 20; cx += 60) for (let cy = y + 30; cy < y + h - 20; cy += 70) {
    const k = Math.floor(r() * 6);
    ctx.beginPath();
    if (k === 0) { ctx.arc(cx, cy, 14, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, 4, 0, TAU); ctx.fill(); }
    else if (k === 1) { ctx.moveTo(cx - 16, cy + 16); ctx.quadraticCurveTo(cx - 4, cy - 22, cx + 14, cy - 10); ctx.lineTo(cx + 18, cy + 16); ctx.stroke(); }
    else if (k === 2) { for (let i = 0; i < 3; i++) { ctx.moveTo(cx - 18, cy - 10 + i * 10); ctx.lineTo(cx - 6, cy - 16 + i * 10); ctx.lineTo(cx + 6, cy - 10 + i * 10); ctx.lineTo(cx + 18, cy - 16 + i * 10); } ctx.stroke(); }
    else if (k === 3) { ctx.ellipse(cx, cy - 6, 10, 12, 0, 0, TAU); ctx.moveTo(cx, cy + 6); ctx.lineTo(cx, cy + 22); ctx.moveTo(cx - 12, cy + 12); ctx.lineTo(cx + 12, cy + 12); ctx.stroke(); }
    else if (k === 4) { ctx.moveTo(cx - 18, cy + 14); ctx.lineTo(cx, cy - 18); ctx.lineTo(cx + 18, cy + 14); ctx.closePath(); ctx.stroke(); }
    else { ctx.moveTo(cx - 14, cy - 16); ctx.lineTo(cx - 14, cy + 16); ctx.moveTo(cx + 2, cy - 16); ctx.lineTo(cx + 2, cy + 16); ctx.moveTo(cx + 16, cy - 8); ctx.lineTo(cx + 16, cy + 16); ctx.stroke(); }
  }
  ctx.restore();
}
function lotusColumn(x, y, w, h, color = '#efe0c0', band = '#2a4f9a') {
  cel(ctx, rr(x - w / 2, y - h, w, h, 8), color, { lw: 4.5, off: 8 });
  for (const yy of [y - h * 0.25, y - h * 0.55]) { cel(ctx, rr(x - w / 2 - 4, yy, w + 8, 22, 4), band, { lw: 3.5, off: 2 }); }
  cel(ctx, P((q) => { q.moveTo(x - w * 0.5, y - h); q.quadraticCurveTo(x - w * 1.1, y - h - 70, x - w * 0.9, y - h - 120); q.lineTo(x + w * 0.9, y - h - 120); q.quadraticCurveTo(x + w * 1.1, y - h - 70, x + w * 0.5, y - h); q.closePath(); }), '#e2b24a', { lw: 4.5, off: 6, hi: 0.3 });
  for (let i = -2; i <= 2; i++) line(ctx, [x + i * w * 0.2, y - h - 10, x + i * w * 0.36, y - h - 110], { lw: 3, color: rgba(INK, 0.35) });
  cel(ctx, rr(x - w * 0.8, y - h - 150, w * 1.6, 34, 4), color, { lw: 4, off: 3 });
  cel(ctx, rr(x - w * 0.75, y - 26, w * 1.5, 30, 4), color, { lw: 4, off: 3 });
}
function palace(t, { dark = 0, night = false } = {}) {
  const wall = mix('#e8d4a8', '#2a1c2a', dark);
  screenSky(night ? ['#141a34', '#2a2e52'] : ['#3a2a24', '#5a4434']);
  L(0.45, () => {
    BG.rect(ctx, -2400, -2400, 4800, 3200, tc(wall));
    ctx.fillStyle = tc(mix('#2a4f9a', '#1a1424', dark)); ctx.fillRect(-2400, -560, 4800, 26); ctx.fillStyle = tc(mix('#c9963d', '#2a1c2a', dark)); ctx.fillRect(-2400, -530, 4800, 14);
    ctx.save(); ctx.globalAlpha = 0.55 * (1 - dark * 0.6); hiero(-2400, -500, 4800, 160, 3, mix('#2a4f9a', '#1a1424', dark)); ctx.restore();
    for (let x = -2000; x <= 2000; x += 560) lotusColumn(x, 420, 130, 1000, mix('#efe0c0', '#3a2834', dark), mix('#2a4f9a', '#1a1424', dark));
  });
  L(1, () => { ground(600, mix('#d8c090', '#2a1a22', dark), mix('#a88a5a', '#140c10', dark)); tiles(600, 1900, -2400, 2400); });
}
function throne(x, y, s, { color = '#e2b24a', cushion = '#2a4f9a' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cel(ctx, rr(-110, -420, 220, 330, [40, 40, 6, 6]), color, { lw: 5, off: 8, hi: 0.3 });
  cel(ctx, rr(-80, -390, 160, 270, 26), cushion, { lw: 4, off: 4 });
  for (const sx of [-1, 1]) { cel(ctx, rr(sx * 120 - 22, -200, 44, 200, 8), color, { lw: 4.5, off: 4, hi: 0.3 }); cel(ctx, ell(sx * 120, -210, 30, 30), color, { lw: 4, off: 3, hi: 0.4 }); }
  cel(ctx, rr(-130, -110, 260, 40, 6), color, { lw: 4.5, off: 4 });
  ctx.restore();
}
function pyramid(x, y, w, h, light = '#e8c27a', shade = '#b8884a') {
  cel(ctx, poly([x - w / 2, y, x, y - h, x + w * 0.16, y]), light, { lw: 4.5, off: 0, shade: 0 });
  cel(ctx, poly([x, y - h, x + w / 2, y, x + w * 0.16, y]), shade, { lw: 4.5, off: 0, shade: 0 });
  ctx.save(); ctx.strokeStyle = rgba(INK, 0.15); ctx.lineWidth = 2; for (let i = 1; i < 10; i++) { const yy = y - h * i / 10; const k = i / 10; ctx.beginPath(); ctx.moveTo(x - w / 2 * (1 - k), yy); ctx.lineTo(x + w / 2 * (1 - k), yy); ctx.stroke(); } ctx.restore();
}
function desert(t, { dusk = 0 } = {}) {
  screenSky([mix('#f2b46a', '#3a2040', dusk), mix('#f8d898', '#c0603a', dusk), mix('#fbe8c8', '#f0a050', dusk)]);
  L(0.08, () => BG.sun(ctx, 300, lerp(-300, 300, dusk), 120, t, mix('#fff0b0', '#ff8a4a', dusk)));
  L(0.3, () => { pyramid(-500, 300, 900, 560, mix('#e8c27a', '#a8604a', dusk), mix('#b8884a', '#6a3a3a', dusk)); pyramid(250, 300, 700, 430, mix('#e8c27a', '#a8604a', dusk), mix('#b8884a', '#6a3a3a', dusk)); pyramid(800, 300, 420, 260, mix('#e8c27a', '#a8604a', dusk), mix('#b8884a', '#6a3a3a', dusk)); });
  L(0.55, () => BG.hills(ctx, -3000, 3000, 380, 60, mix('#e0b070', '#8a4a3a', dusk), 7));
  L(1, () => ground(600, mix('#e8c890', '#9a5a40', dusk), mix('#c8a060', '#5a3028', dusk)));
}
function harbor(t, { night = false, dusk = 0 } = {}) {
  screenSky(night ? ['#141a34', '#2a3058', '#4a4a6a'] : [mix('#f0a868', '#3a2a4a', dusk), mix('#f8d8a0', '#a85a4a', dusk), mix('#fbe8c8', '#e89a5a', dusk)]);
  if (!night) L(0.1, () => BG.sun(ctx, 0, lerp(100, 300, dusk), 140, t, '#ffe090'));
  else L(0.05, () => { const r = rng(8); ctx.fillStyle = '#fff6d8'; for (let i = 0; i < 70; i++) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); ctx.beginPath(); ctx.arc(-1500 + r() * 3000, -1600 + r() * 1300, 2 + r() * 2.5, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; ctx.fillStyle = '#f6f0d8'; ctx.beginPath(); ctx.arc(-400, -900, 50, 0, TAU); ctx.fill(); });
  L(0.3, () => { BG.sea(ctx, -4000, 4000, 300, t, night ? { top: '#2a3a6a', deep: '#141a34', lines: '#6a7aa8' } : { top: '#4f9cc4', deep: '#2a6a9a' }); R.pharos(ctx, 700, 330, 0.7, t); });
}

// ------------------------------------------------------------ Einstellungen
const SH = (a, b, place, drawFn, over) => ({ a, b, place, draw: drawFn, over });
const shots = [
  // ===== HOOK
  SH(0, 2.56, 'ÄGYPTEN · 1. JH. v. Chr.', (t, l) => {
    setTone('#ffe0a8', 0.06); camLerp(cam(), [0, 80, 1.0], [0, 30, 1.16], ease(l / 2.56), t, 0.3);
    desert(t);
    L(1, () => {
      for (const [x, i] of [[-420, 0], [420, 1]]) { const pr = X.priest[i]; const p = fig(pr, x, 700, 0.95, x < 0 ? 1 : -1, 0.5); idle(pr, t, 0.5); p.lean = 0.25 * smooth(0.3, 0.9, l); p.headNod = 0.15 * smooth(0.3, 0.9, l); POSES.behind(p); draw(pr); }
      const c = K.cleoNemes; const p = fig(c, 0, 720, 1.15, 1, 0.12); idle(c, t, 0.5); p.armL = [-0.5, -1.6]; p.armR = [0.5, 1.6]; p.handL = p.handR = 'fist'; p.mouth = 'smirk'; p.brow = 0.2; draw(c);
    });
    sparkles(t, 0.25, 540, 560, 30, 500, '#ffe08a');
    post(ctx, { vignette: 0.4, flash: Math.max(0, 1 - l / 0.25) * 0.7, rays: { x: 540, y: -100, angle: 1.57, spread: 0.8, n: 6, a: 0.14, t } });
  }),
  SH(2.56, 5.3, 'ROM & ÄGYPTEN', (t, l) => {
    setTone('#ffffff', 0); setCam(cam(), 0, 0, 1 + l * 0.03, 0, t, 0.3); sunburst(t, '#7a3a8a', '#5a2a6a');
    L(1, () => {
      const k = ease(l / 1.4);
      const a = K.cae; const pa = fig(a, lerp(-760, -320, k), 800, 1.0, 1, 0.5); if (k < 1) walk(a, l * 1.2, 0.5); else idle(a, t, 0.4); pa.mouth = 'smile'; pa.brow = 0.3;
      const b = K.antonius; const pb = fig(b, lerp(760, 320, ease((l - 0.6) / 1.4)), 800, 1.02, -1, 0.5); if (l < 2) walk(b, l * 1.2, 0.5); else idle(b, t, 0.4); pb.mouth = 'grin'; pb.brow = 0.3;
      const c = K.cleo; const p = fig(c, 0, 800, 1.05, 1, 0.12); idle(c, t, 0.5); p.mouth = 'smirk'; p.brow = 0.25;
      const h1 = smooth(1.2, 1.6, l), h2 = smooth(2.0, 2.4, l);
      p.armR = [-1.1 * h1, 0.2]; p.armL = [1.1 * h2, -0.2]; p.handL = p.handR = 'open'; pa.armR = [-1.2 * h1, 0.2]; pa.handR = 'open'; pb.armR = [-1.2 * h2, 0.2]; pb.handR = 'open';
      draw(a); draw(b); draw(c);
    });
    post(ctx, { vignette: 0.4 });
  }, (t) => { drawChip(ctx, t, { a: 3.4, b: 5.25, text: 'Caesar  ·  Marcus Antonius', y: 450 }); }),
  SH(5.3, 6.95, 'ÄGYPTEN · 30 v. Chr.', (t, l) => {
    setTone('#6a5aa0', 0.3, '#100818'); camLerp(cam(), [0, 160, 1.15], [0, 200, 1.3], ease(l / 1.65), t, 0.2);
    palace(t, { dark: 0.8 });
    L(1, () => {
      const c = K.cleoDark; c.hat = null; const p = fig(c, -60, 740, 1.1, 1, 0.3); idle(c, t, 0.3); p.mouth = 'sad'; p.brow = -0.1; p.browIn = -0.8; p.headNod = 0.12; p.look = [0.6, 0.8]; p.armL = [-0.5, -1.6]; p.armR = [0.5, 1.6]; draw(c); c.hat = 'diadem';
      // Diadem fällt zu Boden
      const k = clamp(l / 0.9); ctx.save(); ctx.translate(lerp(-40, 220, easeOut(k)), lerp(420, 740, easeIn(k)) - (k >= 1 ? 0 : 0)); ctx.rotate(k * 2.4); ctx.scale(0.9, 0.9); drawHat(ctx, K.cleo, 'diadem', 0, 0); ctx.restore();
    });
    post(ctx, { vignette: 0.75 });
  }),
  SH(6.95, 8.55, '69 – 30 v. Chr.', (t, l) => {
    setTone('#ffffff', 0); setCam(cam(), 0, 0, 1 + l * 0.03, 0, t, 0.3); sunburst(t, '#2f63c9', '#2453b0');
    L(1, () => { const c = K.cleo; const p = fig(c, 0, 780, 1.3, 1, lerp(0.75, 0.15, ease(l / 0.6))); idle(c, t, 0.5); POSES.hips(p); p.mouth = l > 0.5 ? 'smirk' : 'neutral'; p.brow = 0.3; draw(c); });
    post(ctx, { vignette: 0.35, flash: Math.max(0, 1 - l / 0.25) * 0.7 });
  }, (t) => drawNameTitle(ctx, t, { a: 7.0, b: 8.55, first: 'KÖNIGIN', last: 'KLEOPATRA', sub: '69 – 30 v. Chr.', y: 420 })),

  // ===== HERKUNFT
  SH(8.55, 11.3, 'ALEXANDRIA · 69 v. Chr.', (t, l) => {
    const k = ease((l - 0.1) / 2.5); const [x0, y0] = MAP.xy(22, 36), [x1, y1] = MAP.xy(29.9, 31.1);
    setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(0.7, 2.4, k), 0, t, 0.25);
    MAP.draw(ctx, cam(), t, { seas: [['MARE NOSTRUM', 19, 35, 1]], lands: [['ÄGYPTEN', 29.5, 27.5, 1.1], ['GRIECHENLAND', 22, 40.2, 0.7], ['KLEINASIEN', 33, 39, 0.8]], pins: [{ lon: 29.92, lat: 31.2, text: 'ALEXANDRIA', a: 9.2, s: 1.0, size: 40, side: 'l' }] });
    nile(1);
    post(ctx, { vignette: 0.3 });
  }, (t) => drawDateCard(ctx, t, { a: 8.65, b: 11.25, place: 'Alexandria', date: '69 v. Chr.' })),
  SH(11.3, 16.3, 'ALEXANDRIA · PALAST', (t, l) => {
    setTone('#ffd8a0', 0.08); camLerp(cam(), [-200, 140, 1.15], [200, 140, 1.15], ease(l / 5), t, 0.3);
    palace(t);
    L(1, () => {
      // Ahnengalerie: Büsten der Ptolemäer
      for (let i = 0; i < 6; i++) { const x = -1000 + i * 380; cel(ctx, rr(x - 70, 420, 140, 220, 6), '#e8dcc0', { lw: 4.5, off: 6 }); ctx.save(); ctx.translate(x, 420); ctx.scale(0.62, 0.62); cel(ctx, rr(-70, -40, 140, 60, 20), '#d8cbb0', { lw: 5, off: 4 }); cel(ctx, ell(0, -110, 60, 74), '#d8cbb0', { lw: 5, off: 6 }); ctx.fillStyle = rgba(INK, 0.6); ctx.beginPath(); ctx.arc(-20, -112, 5, 0, TAU); ctx.arc(20, -112, 5, 0, TAU); ctx.fill(); drawHat(ctx, { hat: 'diadem' }, 'diadem', 0, 0); ctx.restore(); ctx.fillStyle = INK; ctx.font = '700 26px Oswald'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(['PTOLEMAIOS I.', 'II.', 'III.', 'IV.', 'V.', '…'][i], x, 520); }
      const c = K.cleoKid; const x = lerp(-500, 400, ease(l / 4.6)); const p = fig(c, x, 720, 1.0, 1, 0.7); walk(c, l * 1.3, 0.5); p.look = [-0.4, -0.6]; p.headTurn = -0.2; p.mouth = 'o'; p.brow = 0.4; draw(c);
    });
    post(ctx, { vignette: 0.45, glow: { x: 540, y: 700, r: 900, color: '#ffd090', a: 0.2 } });
  }, (t) => { drawChip(ctx, t, { a: 11.5, b: 16.25, text: 'Die Ptolemäer herrschen seit 305 v. Chr.', y: 450 }); }),
  SH(16.3, 18.7, 'MAKEDONIEN → ÄGYPTEN', (t, l) => {
    const k = ease(l / 2.4); const [x0, y0] = MAP.xy(24, 37), [x1, y1] = MAP.xy(26, 35.5);
    setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(0.62, 0.68, k), 0, t, 0.25);
    MAP.draw(ctx, cam(), t, { seas: [['MARE NOSTRUM', 20, 34.5, 1]], lands: [['MAKEDONIEN', 22.5, 41.6, 0.7], ['ÄGYPTEN', 29.5, 27.5, 1.1], ['KLEINASIEN', 33, 39, 0.8]],
      regions: [{ pts: MACEDON, k: smooth(0.1, 0.6, l), color: '#7a5aa8', alpha: 0.4 }],
      arrows: [{ pts: [[22.6, 40.6], [24.5, 37.5], [27.5, 33.8], [29.9, 31.3]], a: 16.6, b: 18.0, w: 16, color: '#7a5aa8' }],
      pins: [{ lon: 29.92, lat: 31.2, text: 'ALEXANDRIA', a: 17.9, s: 1.0, size: 40, side: 'l' }] });
    post(ctx, { vignette: 0.3 });
  }, (t) => { drawChip(ctx, t, { a: 16.5, b: 18.65, text: 'Gründer Ptolemaios I. – ein General\nAlexanders des Großen', y: 450, size: 32 }); }),
  SH(18.7, 22.05, 'ALEXANDRIA · UM 55 v. Chr.', (t, l) => {
    setTone('#ffe0b0', 0.06); camLerp(cam(), [0, 160, 1.2], [60, 140, 1.3], ease(l / 3.35), t, 0.3);
    palace(t);
    L(1, () => {
      // Tafel mit Bildzeichen
      cel(ctx, rr(-420, 160, 360, 420, 10), '#efe0c0', { lw: 5, off: 8 }); hiero(-420, 170, 360, 400, 11);
      const pr = X.priest[1]; const pp = fig(pr, -520, 740, 1.0, 1, 0.5); idle(pr, t, 0.5); POSES.pointNear(pp, 0.8); pp.armL = [-2.0, -0.2]; talk(pr, t, l < 1.7 ? 0.8 : 0.2); pp.mouth = 'smile'; draw(pr);
      const c = K.cleoYoung; c.hat = null; const p = fig(c, 300, 740, 1.0, -1, 0.5); idle(c, t, 0.5); p.look = [1, -0.4]; p.mouth = l > 1.7 ? 'open' : 'smile'; if (l > 1.7) talk(c, t, 0.8); p.brow = 0.4; p.armL = [-1.2, -1.2]; p.handL = 'grip'; p.holdL = (cc, a) => { cc.rotate(-a); R.scroll(cc, 40, 40, 140, 170, { lines: 4 }); }; draw(c); c.hat = 'diadem';
      if (l > 2.2) sparkles(t, 18.7 + 2.2, 760, 520, 14, 200);
    });
    post(ctx, { vignette: 0.4 });
  }, (t) => { drawChip(ctx, t, { a: 19.6, b: 22.0, text: 'Erste Ptolemäerin, die Ägyptisch spricht\n(laut Plutarch)', y: 450, size: 32 }); }),
  SH(22.05, 23.55, 'ALEXANDRIA', (t, l) => {
    setTone('#ffffff', 0); setCam(cam(), 0, 0, 1, 0, t, 0.2); sunburst(t, '#2f8a8a', '#23706f');
    L(1, () => {
      const c = K.cleoYoung; const p = fig(c, 0, 900, 1.15, 1, 0.15); idle(c, t, 0.5); talk(c, t, 1); p.brow = 0.4; POSES.shrug(p, 0.6); draw(c);
      const LANGS = [['GRIECHISCH', -260, -380], ['ÄGYPTISCH', 260, -420], ['HEBRÄISCH', -300, -200], ['ARABISCH', 300, -240], ['SYRISCH', -250, -20], ['MEDISCH', 280, -60], ['PARTHISCH', 0, -560]];
      LANGS.forEach(([s, x, y], i) => speech(x, y + 60, s, clamp((l - i * 0.16) / 0.3), { size: 42, tail: x < 0 ? 'r' : 'l' }));
    });
    post(ctx, { vignette: 0.35 });
  }),

  // ===== AUFSTIEG
  SH(23.55, 27.45, 'ALEXANDRIA · 51 v. Chr.', (t, l) => {
    setTone('#ffe0a8', 0.06); camLerp(cam(), [0, 120, 1.0], [0, 80, 1.12], ease(l / 3.9), t, 0.3);
    palace(t);
    L(1, () => {
      throne(-220, 740, 1.0); throne(240, 740, 0.85, { cushion: '#8e1c2a' });
      const c = K.cleoYoung; c.hat = l > 0.9 ? 'diadem' : null; const p = fig(c, -220, 740, 1.05, 1, 0.3); POSES.sit(p); idle(c, t, 0.3); p.mouth = 'smile'; p.brow = 0.3; p.look = [0.8, 0]; draw(c); c.hat = 'diadem';
      if (l < 1.0) { ctx.save(); ctx.translate(-220, lerp(-80, 214, ease(l / 0.9))); drawHat(ctx, K.cleo, 'diadem', 0, 0); ctx.restore(); }
      if (l > 0.9 && l < 1.4) sparkles(t, 23.55 + 0.9, 320, 730, 14, 180);
      const b = K.ptolemy; const pb = fig(b, 240, 740, 1.0, -1, 0.35); POSES.sit(pb); idle(b, t, 0.3); pb.look = [-1, 0]; pb.mouth = l > 2 ? 'frown' : 'neutral'; pb.brow = -0.3; pb.browIn = 0.5 * smooth(2, 2.6, l); draw(b);
      const ph = K.pothinus; const pp = fig(ph, 520, 740, 1.0, -1, 0.5); idle(ph, t, 0.4); POSES.behind(pp); pp.look = [1, 0]; pp.mouth = 'smirk'; pp.brow = -0.4; pp.browIn = 0.6; draw(ph);
    });
    post(ctx, { vignette: 0.4, rays: { x: 540, y: -100, angle: 1.57, spread: 0.6, n: 5, a: 0.1, t } });
  }, (t) => { drawDateCard(ctx, t, { a: 23.65, b: 27.4, place: 'Königin mit 18', date: '51 v. Chr.' }); drawChip(ctx, t, { a: 25.4, b: 27.4, text: 'Mitregent: Ptolemaios XIII., etwa 10 Jahre alt', y: 450, size: 30 }); drawTimeline(ctx, t, { a: 24.0, b: 27.4, years: YEARS, hi: -51, fmt: yfmt }); }),
  SH(27.45, 30.7, 'ALEXANDRIA · 49/48 v. Chr.', (t, l) => {
    setTone('#b07070', 0.15, '#1a0c10'); camLerp(cam(), [0, 120, 1.05], [-120, 120, 1.12], ease(l / 3.25), t, 0.3);
    palace(t, { dark: 0.35 });
    L(1, () => {
      const out = ease((l - 0.9) / 2.2);
      const b = K.ptolemy; const pb = fig(b, 260, 740, 1.0, -1, 0.5); idle(b, t, 0.4); POSES.point(pb, ease(l / 0.4)); pb.mouth = 'frown'; pb.brow = -0.8; pb.browIn = 1; draw(b);
      const ph = K.pothinus; const pp = fig(ph, 460, 740, 1.0, -1, 0.5); idle(ph, t, 0.4); POSES.cross(pp); pp.mouth = 'smirk'; pp.brow = -0.5; pp.browIn = 0.8; draw(ph);
      const ac = K.achillas; const pa = fig(ac, 640, 740, 1.02, -1, 0.5); idle(ac, t, 0.4); POSES.hips(pa); pa.mouth = 'frown'; pa.brow = -0.6; draw(ac);
      const c = K.cleoYoung; const p = fig(c, lerp(-60, -760, out), 740, 1.02, out > 0.05 ? -1 : 1, 0.6); if (out > 0 && out < 1) walk(c, l * 1.2, 0.5); else idle(c, t, 0.4); p.mouth = 'frown'; p.brow = -0.6; p.browIn = 0.9; p.headTurn = out > 0.05 ? -0.5 : 0; p.look = [out > 0.05 ? -1 : 1, 0]; draw(c);
    });
    post(ctx, { vignette: 0.55 });
  }, (t) => { drawDateCard(ctx, t, { a: 27.55, b: 30.65, place: 'Vertrieben', date: '49/48 v. Chr.' }); drawChip(ctx, t, { a: 28.3, b: 30.65, text: 'Berater: Pothinus und Feldherr Achillas', y: 450, size: 30 }); }),
  SH(30.7, 33.5, 'ALEXANDRIA · 48 v. Chr.', (t, l) => {
    setTone('#ffd8a0', 0.08); camLerp(cam(), [0, 100, 0.95], [0, 120, 1.1], ease(l / 2.8), t, 0.4);
    harbor(t);
    L(0.6, () => { R.galley(ctx, lerp(-1400, -500, ease(l / 2.6)), 520, 1.0, t, { seed: 2 }); R.galley(ctx, lerp(-1900, -1000, ease(l / 2.6)), 460, 0.8, t, { seed: 5 }); });
    L(1, () => {
      ground(640, '#e8d0a0', '#c8a878'); for (let x = -1800; x < 1800; x += 120) line(ctx, [x, 650, x + 20, 720], { lw: 3, color: rgba(INK, 0.2) });
      R.vexillum(ctx, -60, 730, 1.0, t, { seed: 2 });
      X.leg.slice(0, 2).forEach((c, i) => { const p = fig(c, -340 - i * 150 + l * 40, 740 + i * 6, 0.95, 1, 0.7); walk(c, l * 1.2 + i * 0.3, 0.5); draw(c); });
      const c = K.cae; const p = fig(c, 120 + l * 60, 750, 1.08, 1, 0.6); walk(c, l * 1.1, 0.5); p.mouth = 'smile'; p.brow = 0.2; p.look = [0.4, -0.3]; draw(c);
      R.palm(ctx, 760, 700, 1.1, t, 2);
    });
    post(ctx, { vignette: 0.35, glow: { x: 540, y: 900, r: 900, color: '#ffcf90', a: 0.22 } });
  }, (t) => { drawDateCard(ctx, t, { a: 30.8, b: 33.45, place: 'Caesar kommt', date: '48 v. Chr.' }); drawTimeline(ctx, t, { a: 31.0, b: 33.45, years: YEARS, hi: -48, fmt: yfmt }); }),
  SH(33.5, 36.0, 'ALEXANDRIA · NACHT', (t, l) => {
    setTone('#6a7ab0', 0.2, '#101028'); setLight(0.6, -0.8); camLerp(cam(), [-100, 120, 1.05], [140, 120, 1.15], ease(l / 2.5), t, 0.3);
    harbor(t, { night: true });
    L(0.65, () => { for (const x of [-700, -200, 300, 800]) lotusColumn(x, 600, 110, 760, '#8a8aa8', '#2a2e52'); });
    L(1, () => {
      ground(620, '#5a5470', '#2a2838');
      R.torch(ctx, 700, 420, 1.3, t, 1);
      const eg = X.egs[0]; const pe = fig(eg, 820, 720, 1.0, -1, 0.5); idle(eg, t, 0.3); POSES.behind(pe); pe.blink = 1; pe.headNod = 0.12; draw(eg);
      const a = K.apollo; const x = lerp(-700, 380, ease(l / 2.4)); const p = fig(a, x, 730, 1.05, 1, 0.75); walk(a, l * 1.3, 0.55); p.lean += 0.1; p.armL = [-2.6, -0.4]; p.armR = [-2.5, 0.4]; p.handL = p.handR = 'grip'; p.look = [-0.6, 0]; p.brow = 0.4; p.mouth = 'wavy';
      draw(a);
      // Bettsack auf der Schulter
      ctx.save(); ctx.translate(x - 10, 360 + Math.sin(l * 8) * 4); ctx.rotate(-0.12); cel(ctx, rr(-170, -60, 340, 110, 50), '#c9a978', { lw: 5, off: 8 }); for (const xx of [-110, 0, 110]) line(ctx, [xx, -58, xx + 6, 48], { lw: 6, color: tc('#7a5232') }); ctx.restore();
    });
    post(ctx, { vignette: 0.65 });
  }, (t) => drawChip(ctx, t, { a: 34.0, b: 35.95, text: 'Der Händler Apollodoros trägt den Sack', y: 450, size: 30 })),
  SH(36.0, 38.45, 'PALAST · 48 v. Chr.', (t, l) => {
    setTone('#ffcf8a', 0.12); setLight(0.6, -0.8); camLerp(cam(), [0, 160, 1.2], [0, 140, 1.28], ease(l / 2.45), t, 0.3);
    palace(t, { dark: 0.45 });
    L(1, () => {
      BG.candle(ctx, -560, 560, 1.0, t, 3); cel(ctx, rr(-700, 580, 300, 30, 6), '#6a4228', { lw: 4, off: 3 });
      const c = K.cae; const pc = fig(c, -330, 740, 1.05, 1, 0.5); idle(c, t, 0.4); const sur = smooth(1.0, 1.3, l); pc.mouth = sur > 0.5 ? 'o' : 'neutral'; pc.brow = sur * 0.9; pc.browIn = -sur; pc.lean = -0.1 * sur; draw(c);
      // Sack rollt auf, Kleopatra steht auf
      const un = ease((l - 0.3) / 0.8), up = ease((l - 1.0) / 0.6);
      cel(ctx, P((q) => { const len = lerp(120, 420, un); q.roundRect(80, 680, len, 60, 30); }), '#c9a978', { lw: 5, off: 6 });
      if (up > 0) { const k = K.cleoYoung; const p = fig(k, 220, lerp(860, 740, up), 1.02, -1, 0.3); idle(k, t, 0.4); POSES.shrug(p, up); p.mouth = 'grin'; p.brow = 0.4; draw(k); }
      if (l > 1.2) sparkles(t, 36.0 + 1.2, 760, 620, 18, 260);
    });
    post(ctx, { vignette: 0.5, glow: { x: 200, y: 900, r: 700, color: '#ffc070', a: 0.3 } });
  }, (t) => { drawChip(ctx, t, { a: 36.6, b: 38.4, text: 'Anekdote nach Plutarch', y: 450, size: 30 }); }),
  SH(38.45, 40.55, 'ALEXANDRIA · 48 v. Chr.', (t, l) => {
    setTone('#ffe0a8', 0.06); camLerp(cam(), [0, 100, 1.05], [0, 90, 1.12], ease(l / 2.1), t, 0.3);
    palace(t);
    L(1, () => {
      const c = K.cae; const pc = fig(c, -120, 740, 1.08, 1, 0.45); idle(c, t, 0.4); pc.mouth = 'grin'; pc.brow = 0.3;
      const k = K.cleoYoung; const pk = fig(k, 140, 740, 1.02, -1, 0.45); idle(k, t, 0.4); pk.mouth = 'smile'; pk.brow = 0.3;
      const h = ease((l - 0.3) / 0.4) + Math.sin(t * 10) * 0.04 * smooth(0.3, 0.7, l); pc.armR = [-1.0 * h, 0.3]; pc.handR = 'grip'; pk.armR = [-1.0 * h, 0.3]; pk.handR = 'grip';
      draw(c); draw(k);
      const b = K.ptolemy; const pb = fig(b, 560, 740, 0.95, -1, 0.5); idle(b, t, 0.4); pb.mouth = 'frown'; pb.brow = -0.8; pb.browIn = 1; POSES.cross(pb); draw(b);
      const ph = K.pothinus; const pp = fig(ph, 740, 740, 0.98, -1, 0.5); idle(ph, t, 0.4); pp.mouth = 'o'; pp.sweat = 0.8; pp.brow = 0.6; pp.browIn = -0.7; draw(ph);
    });
    post(ctx, { vignette: 0.4 });
  }),
  SH(40.55, 42.75, 'NIL-DELTA · 47 v. Chr.', (t, l) => {
    const k = ease(l / 2.2); const [x0, y0] = MAP.xy(30.6, 31.0), [x1, y1] = MAP.xy(30.9, 30.6);
    setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(2.4, 2.8, k), 0, t, 0.25);
    MAP.draw(ctx, cam(), t, { seas: [['MARE NOSTRUM', 30.5, 32.4, 0.7]], lands: [['ÄGYPTEN', 30.2, 29.6, 0.8]], arrows: [{ pts: [[29.95, 31.15], [30.3, 30.9], [30.7, 30.6]], a: 40.7, b: 41.8, w: 12, color: '#c4202e' }], pins: [{ lon: 29.92, lat: 31.2, text: 'ALEXANDRIA', a: 40.6, s: 0.9, size: 36, side: 'l' }] });
    nile(1);
    post(ctx, { vignette: 0.3 });
  }, (t) => { drawDateCard(ctx, t, { a: 40.65, b: 42.7, place: 'Schlacht am Nil', date: '47 v. Chr.' }); drawChip(ctx, t, { a: 41.6, b: 42.7, text: 'Ptolemaios XIII. ertrinkt im Nil', y: 450, size: 30 }); }),
  SH(42.75, 44.45, 'ALEXANDRIA · 47 v. Chr.', (t, l) => {
    setTone('#ffe0a8', 0.06); camLerp(cam(), [0, 140, 1.0], [0, 60, 1.14], ease(l / 1.7), t, 0.4);
    palace(t);
    L(1, () => {
      X.serv.slice(0, 4).forEach((s, i) => { const side = i < 2 ? -1 : 1; const p = fig(s, side * (360 + (i % 2) * 170), 740, 0.92, -side, 0.5); idle(s, t, 0.5); p.lean = 0.35 * smooth(0.2, 0.6, l); p.headNod = 0.15; POSES.behind(p); draw(s); });
      throne(0, 720, 1.05);
      const c = K.cleo; const p = fig(c, 0, 720, 1.1, 1, 0.12); POSES.sit(p); idle(c, t, 0.3); p.armL = [0.5, -0.9]; p.armR = [-0.5, 0.9]; p.mouth = 'smirk'; p.brow = 0.3; draw(c);
    });
    sparkles(t, 42.85, 540, 640, 20, 380);
    post(ctx, { vignette: 0.35, rays: { x: 540, y: -100, angle: 1.57, spread: 0.7, n: 6, a: 0.14, t } });
  }),
  SH(44.45, 47.2, 'ALEXANDRIA · 47 v. Chr.', (t, l) => {
    setTone('#ffe0b0', 0.08); camLerp(cam(), [0, 160, 1.15], [0, 140, 1.25], ease(l / 2.75), t, 0.3);
    palace(t);
    L(1, () => {
      const c = K.cae; const pc = fig(c, 280, 740, 1.08, -1, 0.45); idle(c, t, 0.4); pc.mouth = 'grin'; pc.brow = 0.4; pc.look = [1, 0.5]; draw(c);
      const k = K.cleo; const p = fig(k, -120, 740, 1.05, 1, 0.4); idle(k, t, 0.4); p.armL = [-1.0, -1.4]; p.armR = [-0.6, 1.2]; p.handL = p.handR = 'grip'; p.mouth = 'smile'; p.brow = 0.3; p.look = [0.6, 0.6];
      p.holdL = (cc, a) => { cc.rotate(-a); drawBaby(cc, t, 1.25); }; draw(k);
      if (l > 0.5) sparkles(t, 44.95, 470, 560, 12, 160, '#ff9ab0');
    });
    post(ctx, { vignette: 0.4, glow: { x: 540, y: 800, r: 700, color: '#ffd8a0', a: 0.25 } });
  }, (t) => { drawChip(ctx, t, { a: 45.9, b: 47.15, text: 'Caesarion – „kleiner Caesar“', y: 450 }); }),

  // ===== HERRSCHAFT / ROM
  SH(47.2, 48.75, 'MITTELMEER · 46 v. Chr.', (t, l) => {
    const k = ease(l / 1.5); const [x0, y0] = MAP.xy(24, 35), [x1, y1] = MAP.xy(20, 37);
    setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), 0.55, 0, t, 0.25);
    MAP.draw(ctx, cam(), t, { seas: [['MARE NOSTRUM', 19, 34.5, 1]], lands: [['ITALIEN', 13.6, 42.6, 0.7], ['ÄGYPTEN', 29.5, 27.5, 1.1]],
      arrows: [{ pts: [[29.9, 31.3], [24, 34], [17.5, 37.5], [12.6, 41.6]], a: 47.3, b: 48.5, w: 16, color: '#7a5aa8', dash: true }],
      pins: [{ lon: 12.48, lat: 41.9, text: 'ROM', a: 48.1, s: 1.0, size: 40 }] });
    post(ctx, { vignette: 0.3 });
  }, (t) => drawChip(ctx, t, { a: 47.3, b: 48.7, text: 'In Rom: 46 – 44 v. Chr.', y: 450 })),
  SH(48.75, 50.95, 'ROM · 15. MÄRZ 44 v. Chr.', (t, l) => {
    setTone('#6a2a3a', 0.3, '#100408'); camLerp(cam(), [0, 300, 1.4], [0, 340, 1.6], ease(l / 2.2), t, 0.2);
    screenSky(['#3a2a24', '#5a4434']);
    L(0.45, () => { BG.rect(ctx, -2400, -2400, 4800, 3200, tc('#3a2228')); for (let x = -2000; x <= 2000; x += 520) R.column(ctx, x, 420, 120, 1300, '#4a2a30'); });
    L(1, () => { ground(600, '#2a1a20', '#1a1014'); ctx.save(); ctx.translate(-160, 720); ctx.rotate(-1.35); R.sella(ctx, 0, 0, 0.9, { cushion: '#6a2a72' }); ctx.restore();
      ctx.save(); ctx.translate(140, 730); ctx.scale(1.1, 0.5); for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) { const a = Math.PI * (0.95 - i * 0.1); cel(ctx, ell(Math.cos(a) * 84 * sx, -Math.sin(a) * 60 + 30, 16, 8, sx * (a - Math.PI / 2) + sx * 0.6), '#e6b94a', { lw: 3, off: 2, hi: 0.3 }); } ctx.restore(); });
    post(ctx, { vignette: 0.8, rays: { x: 540, y: 0, angle: 1.57, spread: 0.3, n: 3, a: 0.2, t } });
  }, (t) => { drawDateCard(ctx, t, { a: 48.85, b: 50.9, place: 'Caesar ermordet', date: '15.3.44 v. Chr.' }); }),
  SH(50.95, 52.98, 'MITTELMEER · 44 v. Chr.', (t, l) => {
    setTone('#d89a8a', 0.1); camLerp(cam(), [0, 120, 1.0], [80, 120, 1.08], ease(l / 2), t, 0.4);
    harbor(t, { dusk: 0.8 });
    L(1, () => {
      sea(t, 620);
      R.galley(ctx, lerp(-200, 200, l / 2), 900, 1.45, t, { stripe: '#7a5aa8', sail: '#e8dcc0' });
      const k = K.cleo; const p = fig(k, lerp(-200, 200, l / 2) - 60, 760, 0.72, 1, 0.5); idle(k, t, 0.3); p.mouth = 'sad'; p.brow = -0.1; p.browIn = -0.8; p.look = [-1, 0]; p.headTurn = -0.3; p.armL = [-0.7, -1.0]; p.handL = 'grip'; draw(k);
      const s = K.caesarion; const ps = fig(s, lerp(-200, 200, l / 2) + 60, 760, 0.6, 1, 0.5); idle(s, t, 0.4); ps.look = [-1, -0.5]; ps.mouth = 'sad'; ps.armR = [-0.9, 0.4]; draw(s);
    });
    post(ctx, { vignette: 0.45 });
  }),
  SH(52.98, 56.95, 'ROM · 43 v. Chr.', (t, l) => {
    setTone('#ffd8a0', 0.06); camLerp(cam(), [0, 120, 1.0], [140, 120, 1.18], ease(l / 3.95), t, 0.3);
    screenSky(['#7fb6dc', '#cfe4ee', '#f4ead6']);
    L(0.4, () => { BG.hills(ctx, -3000, 3000, 340, 120, '#a9b98a', 5); R.temple(ctx, 0, 560, 1300, 1100, { cols: 6 }); });
    L(1, () => {
      ground(600, '#d8c8a0', '#a8987a');
      const fwd = ease((l - 2.3) / 0.7);
      const o = K.octavian; const po = fig(o, -360, 740, 1.02, 1, 0.4); idle(o, t, 0.4); po.mouth = 'neutral'; po.brow = -0.1; po.look = [1, 0]; draw(o);
      const le = X.sen[1]; const pl = fig(le, -580, 740, 0.98, 1, 0.4); idle(le, t, 0.4); POSES.behind(pl); pl.mouth = 'neutral'; draw(le);
      const a = K.antonius; const pa = fig(a, lerp(-100, 120, fwd), 740, lerp(1.05, 1.2, fwd), 1, lerp(0.4, 0.15, fwd)); if (fwd > 0 && fwd < 1) walk(a, l * 1.4, 0.5); else idle(a, t, 0.4); pa.mouth = fwd > 0.5 ? 'grin' : 'smile'; pa.brow = 0.3; if (fwd > 0.8) POSES.hips(pa); draw(a);
    });
    post(ctx, { vignette: 0.35 });
  }, (t) => { drawChip(ctx, t, { a: 53.1, b: 55.3, text: 'Octavian · Lepidus · Marcus Antonius', y: 450, size: 32 }); drawNameTitle(ctx, t, { a: 55.45, b: 56.9, first: 'MARCUS', last: 'ANTONIUS', sub: 'Caesars Gefolgsmann', y: 420 }); }),
  SH(56.95, 59.5, 'TARSOS · 41 v. Chr.', (t, l) => {
    const k = ease(l / 2.5); const [x0, y0] = MAP.xy(30.5, 32.5), [x1, y1] = MAP.xy(33, 34.6);
    setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(0.9, 1.15, k), 0, t, 0.25);
    MAP.draw(ctx, cam(), t, { seas: [['MARE NOSTRUM', 29, 33.6, 0.8]], lands: [['KLEINASIEN', 32.5, 38.6, 0.8], ['ÄGYPTEN', 30.5, 28.6, 0.9], ['ZYPERN', 33.2, 35.05, 0.45]],
      arrows: [{ pts: [[29.9, 31.4], [31.5, 33.0], [33.5, 35.4], [34.8, 36.6]], a: 57.2, b: 58.6, w: 14, color: '#e2b24a' }],
      pins: [{ lon: 34.9, lat: 36.92, text: 'TARSOS', a: 58.5, s: 1.0, size: 40, side: 'l' }] });
    post(ctx, { vignette: 0.3 });
  }, (t) => { drawDateCard(ctx, t, { a: 57.05, b: 59.45, place: 'Tarsos', date: '41 v. Chr.' }); drawTimeline(ctx, t, { a: 57.2, b: 59.45, years: YEARS, hi: -41, fmt: yfmt }); }),
  SH(59.5, 61.9, 'TARSOS · 41 v. Chr.', (t, l) => {
    setTone('#ffe0a8', 0.06); camLerp(cam(), [-140, 80, 0.95], [120, 60, 1.05], ease(l / 2.4), t, 0.4);
    screenSky(['#f0a868', '#f8d8a0', '#fbe8c8']); L(0.1, () => BG.sun(ctx, 300, 100, 140, t, '#ffe090'));
    L(0.3, () => { BG.hills(ctx, -3000, 3000, 260, 90, '#b8a070', 3); sea(t, 330); });
    L(1, () => {
      const x = lerp(-120, 100, l / 2.4);
      R.galley(ctx, x, 940, 1.7, t, { hull: '#e2b24a', sail: '#7a2a7a', stripe: '#a84aa8', seed: 3 });
      // Baldachin
      cel(ctx, rr(x - 260, 560, 300, 26, 6), '#e2b24a', { lw: 4, off: 3, hi: 0.4 }); for (const xx of [x - 250, x + 30]) cel(ctx, rr(xx - 6, 580, 12, 280, 3), '#e2b24a', { lw: 3, off: 2 });
      const k = K.cleo; const p = fig(k, x - 110, 870, 0.82, 1, 0.25); idle(k, t, 0.3); POSES.sit(p); p.armL = [0.5, -0.9]; p.armR = [-0.5, 0.9]; p.mouth = 'smirk'; p.brow = 0.3; draw(k);
      const s = X.serv[0]; const ps = fig(s, x - 300, 870, 0.7, 1, 0.5); idle(s, t, 0.4); ps.armR = [-2.4 + Math.sin(t * 4) * 0.25, 0.2]; ps.handR = 'grip'; ps.holdR = (cc, a) => { cc.rotate(-a); cel(cc, rr(-6, -120, 12, 120, 3), '#7a5232', { lw: 3, off: 1 }); cel(cc, ell(0, -150, 46, 34), '#3a8a6a', { lw: 3.5, off: 3 }); }; draw(s);
    });
    sparkles(t, 59.7, 540, 700, 26, 460);
    post(ctx, { vignette: 0.35, glow: { x: 540, y: 800, r: 900, color: '#ffd890', a: 0.25 } });
  }, (t) => { drawChip(ctx, t, { a: 60.1, b: 61.85, text: 'Schilderung nach Plutarch', y: 450, size: 30 }); }),
  SH(61.9, 64.75, 'ALEXANDRIA · 40 – 36 v. Chr.', (t, l) => {
    setTone('#ffe0b0', 0.06); camLerp(cam(), [0, 140, 1.05], [0, 120, 1.12], ease(l / 2.85), t, 0.3);
    palace(t);
    L(1, () => {
      const a = K.antonius; const pa = fig(a, -220, 740, 1.08, 1, 0.45); idle(a, t, 0.4); pa.mouth = 'grin'; pa.brow = 0.3; pa.armR = [-0.9, 0.4]; pa.handR = 'grip'; draw(a);
      const c = K.cleo; const pc = fig(c, 40, 740, 1.02, -1, 0.45); idle(c, t, 0.4); pc.mouth = 'smile'; pc.brow = 0.3; pc.armR = [-0.9, 0.4]; pc.handR = 'grip'; draw(c);
      X.kids.forEach((kd, i) => { const ta = 0.7 + i * 0.45; if (l < ta) return; const pk = fig(kd, 300 + i * 150, 740, 0.85, -1, 0.5); idle(kd, t + i, 0.6); const pop = backOut((l - ta) / 0.35); pk.s = 0.85 * pop; pk.mouth = 'grin'; pk.brow = 0.3; POSES.wave(pk, t + i, 1); draw(kd); });
      if (l > 0.4) sparkles(t, 62.3, 120, 560, 12, 160, '#ff9ab0');
    });
    post(ctx, { vignette: 0.4 });
  }, (t) => { drawChip(ctx, t, { a: 62.8, b: 64.7, text: 'Zwillinge (40 v. Chr.) und ein Sohn (36 v. Chr.)', y: 450, size: 30 }); }),
  SH(64.75, 66.85, 'DER OSTEN · 37 – 34 v. Chr.', (t, l) => {
    const k = ease(l / 2.1); const [x0, y0] = MAP.xy(32, 32.5), [x1, y1] = MAP.xy(33.5, 33.2);
    setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(0.85, 0.95, k), 0, t, 0.25);
    MAP.draw(ctx, cam(), t, { seas: [['MARE NOSTRUM', 27, 33.6, 0.9]], lands: [['ÄGYPTEN', 29.5, 27.5, 1.0], ['KLEINASIEN', 31.5, 38.8, 0.8]],
      regions: [{ pts: EGYPT, k: 1, color: '#d8901a', alpha: 0.55 }, { pts: CYPRUS, k: smooth(0.2, 0.6, l), color: '#d8901a', alpha: 0.65 }, { pts: LEVANT, k: smooth(0.5, 0.9, l), color: '#d8901a', alpha: 0.65 }, { pts: CILICIA, k: smooth(0.8, 1.2, l), color: '#d8901a', alpha: 0.65 }] });
    post(ctx, { vignette: 0.3 });
  }, (t) => { drawChip(ctx, t, { a: 64.9, b: 66.8, text: 'u. a. Zypern, Küsten der Levante – Grenzen ungefähr', y: 450, size: 28 }); }),

  // ===== WENDEPUNKT
  SH(66.85, 68.5, 'ROM · SENAT', (t, l) => {
    setTone('#d8c0a0', 0.06); camLerp(cam(), [0, 60, 1.1], [0, 60, 1.2], ease(l / 1.65), t, 0.3);
    screenSky(['#3a2a24', '#5a4434']);
    L(0.45, () => { BG.rect(ctx, -2400, -2400, 4800, 3200, tc('#c8b898')); for (let x = -2000; x <= 2000; x += 520) R.column(ctx, x, 420, 120, 1300, '#efe6d2'); ctx.fillStyle = rgba('#a8282e', 0.5); ctx.fillRect(-2400, -900, 4800, 40); });
    L(1, () => { ground(600, '#c8b898', '#9a8a6a'); X.sen.slice(0, 5).forEach((c, i) => { const p = fig(c, -520 + i * 260, 700 + (i % 2) * 20, 1.0, i < 2 ? 1 : -1, 0.5); idle(c, t, 0.6); talk(c, t + i, 0.6, i); p.brow = -0.6; p.browIn = 0.9; p.mouth = i % 2 ? 'frown' : 'wavy'; if (i === 1) POSES.cross(p); if (i === 3) POSES.point(p, 0.9); draw(c); }); });
    post(ctx, { vignette: 0.45 });
  }),
  SH(68.5, 72.55, 'ROM · 32 v. Chr.', (t, l) => {
    setTone('#d8a080', 0.12, '#1a0c10'); camLerp(cam(), [0, 120, 1.05], [0, 80, 1.18], ease(l / 4), t, 0.3);
    screenSky(['#3a2a24', '#5a4434']);
    L(0.45, () => { BG.rect(ctx, -2400, -2400, 4800, 3200, tc('#a89878')); for (let x = -2000; x <= 2000; x += 520) R.column(ctx, x, 420, 120, 1300, '#d8ccb2'); });
    L(1, () => {
      ground(600, '#b8a888', '#8a7a5a');
      X.sen.slice(2, 6).forEach((c, i) => { const side = i < 2 ? -1 : 1; const p = fig(c, side * (480 + (i % 2) * 170), 700, 0.92, -side, 0.55); idle(c, t, 0.4); p.mouth = 'frown'; p.brow = -0.4; if (l > 2.6) POSES.cheer(p, t + i, 0.6); draw(c); });
      const o = K.octavian; const p = fig(o, -40, 740, 1.12, 1, 0.3); idle(o, t, 0.4); talk(o, t, l < 2.6 ? 0.8 : 0.2); p.brow = -0.6; p.browIn = 0.9; p.mouth = 'frown'; POSES.point(p, ease((l - 2.6) / 0.3));
      if (l < 2.6) { p.armL = [-1.4, -1.3]; p.handL = 'grip'; p.holdL = (cc, a) => { cc.rotate(-a); R.scroll(cc, 80, 0, 230, 250, { text: 'KRIEG GEGEN\nKLEOPATRA', size: 26, lines: 3, red: true }); }; }
      draw(o);
    });
    post(ctx, { vignette: 0.5 });
  }, (t) => { drawDateCard(ctx, t, { a: 68.6, b: 72.5, place: 'Octavian', date: 'Caesars Erbe' }); drawStamp(ctx, t, { a: 71.2, b: 72.5, text: 'KRIEG', y: 560, size: 120 }); drawChip(ctx, t, { a: 69.4, b: 71.1, text: 'Erklärt 32 v. Chr. – gegen Kleopatra,\nnicht offiziell gegen Antonius', y: 450, size: 30 }); }),
  SH(72.55, 74.8, 'ACTIUM · 31 v. Chr.', (t, l) => {
    const k = ease(l / 2.25); const [x0, y0] = MAP.xy(17, 38), [x1, y1] = MAP.xy(20.7, 38.9);
    setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(0.9, 2.6, k), 0, t, 0.25);
    MAP.draw(ctx, cam(), t, { seas: [['IONISCHES MEER', 19.2, 38.2, 0.5]], lands: [['GRIECHENLAND', 22, 39.6, 0.6]], pins: [{ lon: 20.74, lat: 38.95, text: 'ACTIUM', a: 73.0, s: 1.0, size: 40, side: 'l' }] });
    post(ctx, { vignette: 0.3 });
  }, (t) => { drawDateCard(ctx, t, { a: 72.65, b: 74.75, place: 'Actium', date: '2. September 31 v. Chr.' }); drawTimeline(ctx, t, { a: 72.8, b: 74.75, years: YEARS, hi: -31, fmt: yfmt }); }),
  SH(74.8, 78.0, 'ACTIUM · 31 v. Chr.', (t, l) => {
    setTone('#c8a8a0', 0.1); camLerp(cam(), [0, 80, 0.85], [100, 80, 0.95], ease(l / 3.2), t, 0.6);
    screenSky(['#5a6a8a', '#a8a8b8', '#d8c8b8']);
    L(0.1, () => BG.clouds(ctx, t, [[-700, -1000, 2.0, 8], [700, -1200, 2.4, 6]], { color: '#c8c8d0', shade: '#8a8aa0' }));
    L(0.3, () => { sea(t, 260); for (let i = 0; i < 6; i++) R.galley(ctx, -1200 + i * 420, 380, 0.45, t, { seed: i, stripe: '#a8282e' }); BG.smoke(ctx, -300, 300, t, { n: 7, color: '#5a5060', a: 0.3, s: 1.3 }); });
    L(0.6, () => { R.galley(ctx, -700, 640, 0.95, t, { seed: 7, stripe: '#a8282e' }); R.galley(ctx, -1200, 600, 0.8, t, { seed: 8, stripe: '#a8282e' }); });
    L(1, () => {
      sea(t, 780);
      const away = ease((l - 1.2) / 2.0);
      R.galley(ctx, lerp(300, 1300, away), lerp(860, 760, away), lerp(1.3, 0.95, away), t, { hull: '#e2b24a', sail: '#7a2a7a', stripe: '#a84aa8', seed: 3 });
    });
    post(ctx, { vignette: 0.45 });
  }, (t) => { drawChip(ctx, t, { a: 75.6, b: 77.95, text: 'Kleopatras Schiffe brechen durch und fliehen –\nAntonius folgt ihr', y: 450, size: 30 }); drawStamp(ctx, t, { a: 76.6, b: 77.95, text: 'NIEDERLAGE', y: 1120, size: 96 }); }),

  // ===== ENDE
  SH(78.0, 80.75, 'ALEXANDRIA · AUGUST 30 v. Chr.', (t, l) => {
    setTone('#d8a080', 0.12); camLerp(cam(), [0, 100, 1.0], [0, 100, 1.1], ease(l / 2.75), t, 0.4);
    harbor(t, { dusk: 0.6 });
    L(0.65, () => { for (const x of [-900, -560, 560, 900]) lotusColumn(x, 600, 110, 760); });
    L(1, () => {
      ground(620, '#d8b890', '#a8885a');
      X.leg.slice(0, 6).forEach((c, i) => { const row = i % 2; const p = fig(c, lerp(-900, 400, ease(l / 2.7)) - i * 150 - row * 40, 720 + row * 30, 0.92, 1, 0.75); walk(c, l * 1.3 + i * 0.3, 0.55); draw(c); });
      const o = K.octavian; const p = fig(o, lerp(-560, 700, ease(l / 2.7)), 750, 1.05, 1, 0.75); walk(o, l * 1.2, 0.5); p.mouth = 'neutral'; p.brow = -0.2; draw(o);
      R.vexillum(ctx, lerp(-700, 560, ease(l / 2.7)), 760, 1.0, t, { seed: 4 });
    });
    post(ctx, { vignette: 0.4 });
  }, (t) => { drawDateCard(ctx, t, { a: 78.1, b: 80.7, place: 'Alexandria fällt', date: 'August 30 v. Chr.' }); }),
  SH(80.75, 82.05, 'ALEXANDRIA · 30 v. Chr.', (t, l) => {
    setTone('#6a5a8a', 0.25, '#100818'); camLerp(cam(), [0, 300, 1.4], [0, 330, 1.5], ease(l / 1.3), t, 0.2);
    palace(t, { dark: 0.8 });
    L(1, () => {
      ctx.save(); ctx.translate(-120, 700); cel(ctx, blob([-160, 30, -60, -30, 140, -20, 220, 30, 60, 50]), '#6a2a72', { lw: 4, off: 5 }); ctx.restore();
      ctx.save(); ctx.translate(140, 640); ctx.rotate(0.3); drawHat(ctx, { ...K.antonius, crest: true }, 'galea', 0.3, 0); ctx.restore();
      BG.candle(ctx, 420, 660, 1.0, t, 4);
    });
    post(ctx, { vignette: 0.8 });
  }, (t) => drawChip(ctx, t, { a: 80.85, b: 82.0, text: 'Marcus Antonius stirbt', y: 450 })),
  SH(82.05, 85.1, 'ALEXANDRIA · 30 v. Chr.', (t, l) => {
    setTone('#6a5a8a', 0.25, '#100818'); camLerp(cam(), [0, 160, 1.15], [0, 200, 1.25], ease(l / 3.05), t, 0.2);
    palace(t, { dark: 0.75 });
    L(1, () => {
      BG.windowFrame(ctx, 300, 100, 360, 440, t, { outside: ['#2a2e52', '#6a5a7a'], sea: true, curtains: '#3a2a4a', night: true });
      const c = K.cleoDark; const p = fig(c, -120, 760, 1.1, 1, 0.55); idle(c, t, 0.25); p.mouth = 'sad'; p.brow = -0.1; p.browIn = -0.8; p.look = [1, -0.3]; p.armL = [-0.5, -1.6]; p.armR = [0.5, 1.6]; p.alpha = 1 - smooth(2.0, 3.0, l); draw(c);
      BG.candle(ctx, -520, 640, 1.0, t, 5);
    });
    post(ctx, { vignette: 0.8, fade: smooth(2.2, 3.05, l) * 0.55 });
  }, (t) => { drawChip(ctx, t, { a: 82.6, b: 85.05, text: 'Kleopatra stirbt mit 39 Jahren', y: 450 }); drawTimeline(ctx, t, { a: 82.6, b: 85.05, years: YEARS, hi: -30, fmt: yfmt }); }),
  SH(85.1, 87.25, 'AEGYPTUS · 30 v. Chr.', (t, l) => {
    const k = ease(l / 2.1); const [x0, y0] = MAP.xy(30, 28), [x1, y1] = MAP.xy(30.5, 28.5);
    setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(0.85, 0.95, k), 0, t, 0.25);
    MAP.draw(ctx, cam(), t, { seas: [['MARE NOSTRUM', 27, 33.4, 0.9]], lands: [['AEGYPTUS', 29.0, 26.2, 1.1]], regions: [{ pts: EGYPT, k: smooth(0.2, 0.8, l), color: '#c4202e', alpha: 0.45 }] });
    nile(1);
    post(ctx, { vignette: 0.3 });
  }, (t) => { drawStamp(ctx, t, { a: 85.6, b: 87.2, text: 'RÖMISCHE PROVINZ', y: 700, size: 80 }); }),
  SH(87.25, 90.25, 'GIZEH', (t, l) => {
    setTone('#ffffff', 0); camLerp(cam(), [0, 60, 1.0], [0, 40, 1.06], ease(l / 3), t, 0.2);
    desert(t, { dusk: 0.3 + 0.6 * ease(l / 3) });
    L(1, () => { const s = X.priest[2]; const p = fig(s, -200, 760, 0.95, 1, 0.6); idle(s, t, 0.3); POSES.behind(p); p.headNod = 0.1; p.look = [1, -0.3]; draw(s); });
    post(ctx, { vignette: 0.45 });
  }, (t) => { drawStat(ctx, t, { a: 87.5, b: 90.2, value: '≈ 3000', label: 'Jahre Pharaonen', source: 'ab ca. 3000 v. Chr.', y: 560 }); }),

  // ===== KURIOS: Zeitstrahl
  SH(90.25, END, 'ZEITSTRAHL', (t, l) => {
    setTone('#ffffff', 0); setCam(cam(), 0, 0, 1, 0, t, 0.2);
    ctx.fillStyle = '#1a2746'; ctx.fillRect(0, 0, W, H);
    // vertikaler Zeitstrahl: oben Pyramide, unten Mondlandung
    const y0 = 280, y1 = 1150, yr0 = -2600, yr1 = 2000; const Y = (yr) => lerp(y0, y1, (yr - yr0) / (yr1 - yr0)); const X0 = 330;
    const grow = ease((l - 0.2) / 1.0);
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#0a0f1c'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(X0, y0); ctx.lineTo(X0, lerp(y0, y1, grow)); ctx.stroke(); ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 12; ctx.stroke(); ctx.restore();
    const item = (yr, a, label, sub, icon) => { if (t < a) return; const k = backOut((t - a) / 0.4); const y = Y(yr); ctx.save(); ctx.translate(X0, y); ctx.scale(k, k); cel(ctx, ell(0, 0, 22, 22), '#ffc83a', { lw: 5, off: 3 }); icon && icon(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = '700 50px Oswald'; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0a0f1c'; ctx.strokeText(label, 60, -18); ctx.fillStyle = '#ffffff'; ctx.fillText(label, 60, -18); ctx.font = '600 36px Montserrat'; ctx.fillStyle = '#ffc83a'; ctx.fillText(sub, 60, 30); ctx.restore(); };
    item(-2560, 91.0, 'Große Pyramide', 'um 2560 v. Chr.', () => { ctx.save(); ctx.translate(-130, 20); pyramid(0, 0, 150, 100); ctx.restore(); });
    item(-50, 91.6, 'Kleopatra', '69 – 30 v. Chr.', () => { ctx.save(); ctx.translate(-130, 0); ctx.scale(0.4, 0.4); const c = K.cleo; const p = fig(c, 0, 120, 1, 1, 0.2); idle(c, t, 0.4); p.mouth = 'smile'; draw(c); ctx.restore(); });
    item(1969, 92.4, 'Mondlandung', '1969', () => { ctx.save(); ctx.translate(-130, -10); cel(ctx, ell(0, 0, 46, 46), '#e8e4d8', { lw: 4, off: 6 }); for (const [x, y, r] of [[-14, -10, 9], [12, 14, 7], [16, -16, 5]]) cel(ctx, ell(x, y, r, r), '#c8c0b0', { lw: 2.5, off: 1, shade: 0 }); ctx.restore(); });
    // Klammern mit Abständen
    const brace = (ya, yb, a, txt, col) => { if (t < a) return; const k = ease((t - a) / 0.5); const x = 840; ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 30, ya + 10); ctx.quadraticCurveTo(x, ya + 10, x, ya + 50); ctx.lineTo(x, lerp(ya, yb, 0.5) - 30); ctx.quadraticCurveTo(x, lerp(ya, yb, 0.5), x + 30, lerp(ya, yb, 0.5)); ctx.quadraticCurveTo(x, lerp(ya, yb, 0.5), x, lerp(ya, yb, 0.5) + 30); ctx.lineTo(x, yb - 50); ctx.quadraticCurveTo(x, yb - 10, x - 30, yb - 10); ctx.stroke();
      ctx.translate(x + 60, lerp(ya, yb, 0.5)); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${Math.round(lerp(40, 64, k))}px Anton`; ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
    brace(Y(-2560), Y(-69), 93.4, '≈ 2500 JAHRE', '#e8dcc0');
    brace(Y(-30), Y(1969), 94.6, '≈ 2000 JAHRE', '#ffc83a');
    post(ctx, { vignette: 0.35 });
  }, (t) => { drawStamp(ctx, t, { a: 96.2, b: END, text: 'KURIOS, ABER WAHR', y: 1480, size: 64, rot: -0.06 }); }),
];

// Vereinfachte Regionen (ungefähre Lage, Küsten werden durch das Land abgeschnitten)
const MACEDON = [[20.6, 40.2], [21.6, 39.9], [23.2, 39.9], [24.2, 40.6], [24.4, 41.5], [23.0, 42.1], [21.4, 42.2], [20.5, 41.4]];
const EGYPT = [[25.0, 31.8], [27.5, 31.6], [29.9, 31.4], [32.4, 31.4], [34.2, 31.3], [34.4, 30.2], [33.6, 27.8], [33.4, 24.0], [31.0, 23.8], [30.2, 26.0], [29.0, 28.8], [26.0, 29.4], [25.0, 30.6]];
const CYPRUS = [[32.0, 34.4], [34.8, 34.4], [34.8, 35.9], [32.0, 35.9]];
const LEVANT = [[34.2, 31.3], [35.2, 31.2], [36.2, 33.0], [36.6, 35.0], [36.0, 36.0], [35.4, 35.6], [34.6, 33.4]];
const CILICIA = [[32.8, 36.0], [34.6, 36.5], [36.0, 36.6], [36.4, 37.3], [34.6, 37.4], [33.0, 37.0]];

// ------------------------------------------------------------ Rendern
export function renderFrame(t, type = 'image/jpeg') {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const tt = Math.min(t, END - 0.001);
  const sh = shots.find((s) => tt >= s.a && tt < s.b) || shots[shots.length - 1];
  setTone('#ffffff', 0); setLight(-0.55, -0.83);
  ctx.save(); sh.draw(tt, tt - sh.a); ctx.restore();
  setTone('#ffffff', 0);
  if (t >= END) { drawEndCard(ctx, t, { a: END, next: 'FOLGE 4' }); return E.out.toDataURL(type, 0.92); }
  drawHeader(ctx, t, { name: 'KLEOPATRA', place: sh.place.toUpperCase(), a: sh.a });
  if (sh.over) sh.over(t);
  drawSubtitles(ctx, chunks, t);
  return E.out.toDataURL(type, 0.92);
}
export function renderCover() {
  const t = 7.9; const sh = shots.find((s) => t >= s.a && t < s.b); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save(); sh.draw(t, t - sh.a); ctx.restore(); setTone('#ffffff', 0);
  drawHeader(ctx, t, { name: 'KLEOPATRA', place: 'FOLGE 3' });
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = '170px Anton'; ctx.lineWidth = 22; ctx.strokeStyle = C.stroke; ctx.strokeText('KLEOPATRA', CX, 470); ctx.fillStyle = '#fff'; ctx.fillText('KLEOPATRA', CX, 470);
  ctx.font = '700 66px Oswald'; ctx.lineWidth = 12; ctx.strokeText('DIE LETZTE', CX, 610); ctx.fillStyle = C.gold; ctx.fillText('DIE LETZTE', CX, 610);
  ctx.strokeText('PHARAONIN', CX, 690); ctx.fillText('PHARAONIN', CX, 690); ctx.restore();
  return E.out.toDataURL('image/png');
}
export function renderSheet() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); setTone('#ffffff', 0); ctx.fillStyle = '#f1e8d4'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = INK; ctx.font = '64px Anton'; ctx.textAlign = 'center'; ctx.fillText('MACHT & FALL – FIGUREN FOLGE 3', W / 2, 90);
  const list = [[K.cleoKid, 'Kleopatra, Kind'], [K.cleoYoung, 'Kleopatra, 18'], [K.cleo, 'Kleopatra, Königin'], [K.cleoNemes, 'Kleopatra, Pharaonin'], [K.ptolemy, 'Ptolemaios XIII.'], [K.pothinus, 'Pothinus'], [K.achillas, 'Achillas'], [K.apollo, 'Apollodoros'], [K.cae, 'Caesar'], [K.antonius, 'Marcus Antonius'], [K.octavian, 'Octavian'], [K.caesarion, 'Caesarion'], [X.kids[0], 'Alexander Helios'], [X.kids[1], 'Kleopatra Selene'], [X.priest[0], 'Priester'], [X.egs[1], 'Ägypt. Soldat']];
  list.forEach(([c], i) => { const p = resetPose(c); p.x = 140 + (i % 4) * 265; p.y = 500 + Math.floor(i / 4) * 440; p.s = 0.55; p.turn = 0.35; p.dir = 1; drawChar(ctx, c); });
  list.forEach(([c, name], i) => { const x = 140 + (i % 4) * 265, y = 500 + Math.floor(i / 4) * 440 + 62; ctx.font = '700 28px Oswald'; const w = ctx.measureText(name).width + 24; ctx.fillStyle = 'rgba(244,234,214,0.92)'; ctx.fillRect(x - w / 2, y - 30, w, 40); ctx.fillStyle = INK; ctx.fillText(name, x, y); });
  return E.out.toDataURL('image/png');
}

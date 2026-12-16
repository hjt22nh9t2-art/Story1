// MACHT & FALL (2D-Zeichentrick) – Folge 2: Gaius Julius Caesar
import { createEngine, loadFonts, buildChunks, drawSubtitles, drawHeader, drawDateCard, drawChip, drawStat, drawStamp, drawNameTitle, drawTimeline, drawEndCard, C, CX, layer, setCam, camLerp, post, lightRays, setTone, setLight } from '/assets2d/engine2d.js';
import { makeCast2, extra2 } from '/assets2d/cast2.js';
import { drawChar, resetPose, POSES, idle, walk, talk, blinkAt, hat as drawHat } from '/assets2d/rig.js';
import * as BG from '/assets2d/bg.js';
import { createMap2d } from '/assets2d/map2d.js';
import * as R from '/assets2d/bg2.js';
import { INK, cel, P, ell, rr, poly, blob, line, curve, mix, rgba, tc, clamp, lerp, ease, easeOut, easeIn, backOut, smooth, wob, rng, noise1, W, H } from '/assets2d/toon.js';

export const DURATION = 120.5;
const END = 116.9;
let E, ctx, chunks, K, MAP, X = {};
const TAU = Math.PI * 2;

export async function init() {
  await loadFonts();
  const timing = await (await fetch('/folge_02/timing.json')).json();
  chunks = buildChunks(timing.woerter);
  E = createEngine(); ctx = E.ctx; K = makeCast2(); MAP = await createMap2d();
  X.leg = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => extra2('legionary', i));
  X.sen = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => extra2('senator', i));
  X.pleb = [0, 1, 2, 3, 4, 5].map((i) => extra2('pleb', i));
  X.pir = [0, 1, 2].map((i) => extra2('pirate', i));
  X.gaul = [0, 1, 2].map((i) => extra2('gaul', i));
}
// ------------------------------------------------------------ Helfer
const cam = () => E.cam;
const L = (p, fn) => layer(ctx, E.cam, p, fn);
function fig(c, x, y, s, dir = 1, turn = 0.35) { const p = resetPose(c); p.x = x; p.y = y; p.s = s; p.dir = dir; p.turn = turn; return p; }
const draw = (c) => drawChar(ctx, c);
const screenSky = (stops) => BG.sky(ctx, 0, 0, W, H, stops);
const YEARS = [-100, -63, -59, -49, -44];
const yfmt = (y) => (y === -100 ? '100 v. Chr.' : String(-y));
function sparkles(t, t0, x, y, n = 26, spread = 420, color = '#ffd76a') {
  const k = t - t0; if (k < 0 || k > 1.6) return; const r = rng(Math.round(t0 * 100));
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) { const a = r() * TAU, d = easeOut(k / 1.2) * spread * (0.4 + r() * 0.6), s = (8 + r() * 10) * (1 - k / 1.6); const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + k * k * 120; ctx.fillStyle = color; ctx.beginPath(); for (let j = 0; j < 8; j++) { const rr2 = j % 2 ? s * 0.35 : s; const aa = j / 8 * TAU + k * 3; ctx.lineTo(px + Math.cos(aa) * rr2, py + Math.sin(aa) * rr2); } ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function sunburst(t, c1 = '#b3262c', c2 = '#8e1c24', cx = W / 2, cy = 820) {
  ctx.fillStyle = c2; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.05); ctx.fillStyle = c1;
  for (let i = 0; i < 20; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2600, (i / 20) * TAU, (i / 20 + 0.025) * TAU); ctx.closePath(); ctx.fill(); }
  ctx.restore(); const g = ctx.createRadialGradient(cx, cy, 50, cx, cy, 1100); g.addColorStop(0, 'rgba(255,230,190,0.35)'); g.addColorStop(1, 'rgba(40,8,12,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function ground(y, c1, c2, x0 = -4000, x1 = 4000) { const g = ctx.createLinearGradient(0, y, 0, y + 900); g.addColorStop(0, tc(c1)); g.addColorStop(1, tc(c2)); ctx.fillStyle = g; ctx.fillRect(x0, y, x1 - x0, 3000); }
function paving(y0, y1, x0, x1, seed = 3) { const r = rng(seed); ctx.save(); ctx.strokeStyle = rgba(INK, 0.2); ctx.lineWidth = 3; for (let y = y0; y < y1; y += 40 + (y - y0) * 0.06) { const h = 40 + (y - y0) * 0.06; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); for (let x = x0 + (Math.round(y / 7) % 2) * 50 + r() * 20; x < x1; x += 120 + h) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.stroke(); } } ctx.restore(); }
function grassTufts(y, x0, x1, t, seed = 4, color = '#3f7a3a') { const r = rng(seed); ctx.save(); ctx.strokeStyle = tc(color); ctx.lineWidth = 4; ctx.lineCap = 'round'; for (let i = 0; i < (x1 - x0) / 40; i++) { const x = x0 + r() * (x1 - x0), yy = y + r() * 300, s = 10 + r() * 14, w = Math.sin(t * 2 + x * 0.01) * 4; ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x - 4 + w, yy - s, x - 8 + w * 1.5, yy - s * 1.6); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + 4 + w, yy - s, x + 6 + w * 1.5, yy - s * 1.8); ctx.stroke(); } ctx.restore(); }
function laurelOnFloor(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s * 0.45); for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) { const a = Math.PI * (0.95 - i * 0.1); cel(ctx, ell(Math.cos(a) * 84 * sx, -Math.sin(a) * 60 + 30, 16, 8, sx * (a - Math.PI / 2) + sx * 0.6), '#e6b94a', { lw: 3, off: 2, hi: 0.3 }); } ctx.restore(); }
function speech(x, y, text, k, { size = 54, tail = 'l' } = {}) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); const s = backOut(k); ctx.scale(s, s); ctx.font = `700 ${size}px Oswald`; const w = ctx.measureText(text).width + 60, h = size + 44;
  cel(ctx, P((q) => { q.roundRect(-w / 2, -h / 2, w, h, 24); const tx = tail === 'l' ? -w * 0.25 : w * 0.25; q.moveTo(tx - 20, h / 2 - 2); q.lineTo(tx + (tail === 'l' ? -40 : 40), h / 2 + 46); q.lineTo(tx + 20, h / 2 - 2); }), '#ffffff', { lw: 5, off: 0, shade: 0 });
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}

// ---------- Kulissen
function romeSky(t, night = false) {
  screenSky(night ? ['#141a34', '#2a2e52', '#4a3e5a'] : ['#7fb6dc', '#cfe4ee', '#f4ead6']);
  if (!night) L(0.05, () => { BG.sun(ctx, 420, -700, 80, t, '#fff0b0'); BG.clouds(ctx, t, [[-900, -900, 1.6, 10], [500, -1100, 2.0, 7], [-200, -1300, 1.4, 12]], {}); });
  else L(0.05, () => { const r = rng(8); ctx.fillStyle = '#fff6d8'; for (let i = 0; i < 70; i++) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); ctx.beginPath(); ctx.arc(-1500 + r() * 3000, -1600 + r() * 1300, 2 + r() * 2.5, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; ctx.fillStyle = '#f6f0d8'; ctx.beginPath(); ctx.arc(-400, -900, 50, 0, TAU); ctx.fill(); });
}
function romeCity(t, { night = false, y = 600, far = true } = {}) {
  romeSky(t, night);
  if (far) L(0.3, () => { BG.hills(ctx, -3000, 3000, y - 260, 120, night ? '#2a3050' : '#a9b98a', 5); R.temple(ctx, 300, y - 220, 520, 420, { cols: 6, color: night ? '#8a8aa0' : '#efe6d2' }); for (const [x, w] of [[-700, 300], [-1100, 260], [900, 280], [1300, 320]]) R.insula(ctx, x, y - 230, w, 260, { wall: night ? '#6a6078' : '#e8c890', floors: 2, cols: 3 }); });
  L(0.6, () => { for (const [x, w, h] of [[-900, 420, 520], [-420, 380, 600], [560, 440, 560], [1000, 360, 480]]) R.insula(ctx, x, y - 40, w, h, { wall: night ? '#5a5068' : ['#e8c890', '#e0b07a', '#efd4a4'][Math.abs(x) % 3], roof: night ? '#5a3a40' : '#b8563a', floors: 3, cols: 3 }); });
  L(1, () => { ground(y, night ? '#4a4458' : '#cdb48a', night ? '#2a2638' : '#a8906a'); paving(y, y + 900, -2400, 2400, 7); });
}
function curia(t, { dark = 0 } = {}) {
  screenSky(['#3a2a24', '#5a4434']);
  L(0.45, () => {
    BG.rect(ctx, -2400, -2400, 4800, 3200, tc(mix('#d8c8a8', '#3a2228', dark)));
    for (let x = -2000; x <= 2000; x += 520) R.column(ctx, x, 420, 120, 1300, mix('#efe6d2', '#4a2a30', dark));
    ctx.fillStyle = rgba('#a8282e', 0.5); ctx.fillRect(-2400, -900, 4800, 40);
  });
  L(0.75, () => { for (let i = 0; i < 3; i++) cel(ctx, rr(-1800, 330 + i * 70, 3600, 50, 4), mix('#b8a888', '#3a2228', dark), { lw: 4, off: 4 }); });
  L(1, () => { ground(600, mix('#c8b898', '#2a1a20', dark), mix('#9a8a6a', '#1a1014', dark)); ctx.save(); ctx.strokeStyle = rgba(INK, 0.18); ctx.lineWidth = 3; for (let x = -2400; x < 2400; x += 160) { ctx.beginPath(); ctx.moveTo(x, 600); ctx.lineTo(x * 1.6, 1800); ctx.stroke(); } ctx.restore(); });
}
function gaulLand(t, { dusk = false } = {}) {
  screenSky(dusk ? ['#5a3a5a', '#c87a5a', '#f0c08a'] : ['#8ab4cc', '#d6e2dc']);
  L(0.1, () => BG.clouds(ctx, t, [[-800, -900, 1.8, 6], [700, -1100, 2.2, 5]], { color: dusk ? '#f0c8a8' : '#ffffff', shade: dusk ? '#c08a8a' : '#c9d6ea' }));
  L(0.3, () => { BG.hills(ctx, -3000, 3000, 160, 180, dusk ? '#7a6a6a' : '#8aa070', 13); });
  L(0.55, () => { BG.hills(ctx, -3000, 3000, 360, 120, dusk ? '#6a7a5a' : '#6f9a52', 17); });
  L(1, () => { ground(620, dusk ? '#6a7a4a' : '#7aa050', '#4a6a30'); grassTufts(630, -1600, 1600, t, 5, '#3f6a2a'); });
}
function camp(t, { night = false } = {}) {
  screenSky(night ? ['#1a1a34', '#3a3050'] : ['#9cc4dc', '#e0ead8']);
  L(0.3, () => { BG.hills(ctx, -3000, 3000, 200, 140, night ? '#2a3040' : '#8aa070', 9); for (let i = -4; i <= 4; i++) { const x = i * 380; cel(ctx, poly([x - 140, 300, x, 120, x + 140, 300]), night ? '#5a5048' : '#d8c8a0', { lw: 4, off: 8 }); line(ctx, [x, 120, x, 300], { lw: 3, color: rgba(INK, 0.4) }); } });
  L(1, () => { ground(620, night ? '#3a3a2a' : '#9a8a5a', night ? '#1a1a14' : '#6a5a3a'); });
}

// ------------------------------------------------------------ Einstellungen
const SH = (a, b, place, drawFn, over) => ({ a, b, place, draw: drawFn, over });
const shots = [
  // ===== HOOK
  SH(0, 2.35, 'ROM · 44 v. Chr.', (t, l) => {
    setTone('#ffe0a8', 0.06); camLerp(cam(), [0, 60, 1.0], [0, 20, 1.18], ease(l / 2.35), t, 0.5);
    romeCity(t, { y: 640 });
    L(0.85, () => BG.crowdFar(ctx, -1400, 1400, 640, t, { color: '#6a5070', rows: 3, seed: 3, scale: 0.9, hats: false, cheer: 1 }));
    L(1, () => {
      R.vexillum(ctx, -420, 700, 1.0, t, { seed: 1 }); R.vexillum(ctx, 420, 700, 1.0, t, { seed: 2 });
      const n = K.caeDict; const p = fig(n, 0, 720, 1.12, 1, 0.15); idle(n, t, 0.6); POSES.wave(p, t, ease(l / 0.5)); p.mouth = 'smile'; p.brow = 0.3; p.look = [0.3, -0.3]; draw(n);
    });
    sparkles(t, 0.2, 540, 600, 30, 500, '#ffe08a');
    post(ctx, { vignette: 0.4, flash: Math.max(0, 1 - l / 0.25) * 0.7, rays: { x: 540, y: -100, angle: 1.57, spread: 0.8, n: 6, a: 0.12, t } });
  }),
  SH(2.35, 5.85, 'ROM · 44 v. Chr.', (t, l) => {
    setTone('#8a2a3a', 0.3, '#1a0810'); setLight(0.2, -1); camLerp(cam(), [0, 80, 1.1], [0, 20, 1.35], ease(l / 3.5), t, 0.4);
    curia(t, { dark: 0.75 });
    L(1, () => {
      const close = ease((l - 0.2) / 2.6);
      X.sen.slice(0, 6).forEach((c, i) => { const side = i < 3 ? -1 : 1, j = i % 3; const x0 = side * (700 + j * 150), x1 = side * (230 + j * 105); const p = fig(c, lerp(x0, x1, close), 700 + j * 10, 1.0, -side, 0.7); if (close < 1) walk(c, l * 1.1 + i * 0.3, 0.5); else idle(c, t, 0.4); POSES.behind(p); p.brow = -0.6; p.browIn = 0.9; p.mouth = 'frown'; p.look = [1, 0]; p.alpha = 0.95; draw(c); });
      const n = K.caeDict; const p = fig(n, 0, 720, 1.1, 1, 0.1); idle(n, t, 0.4); p.headTurn = Math.sin(t * 2.2) * 0.25 * smooth(0.8, 1.6, l); p.look = [Math.sin(t * 2.2) * 0.9, 0]; p.mouth = l > 1.6 ? 'o' : 'neutral'; p.brow = 0.5 * smooth(1, 2, l); p.browIn = -0.5; p.sweat = smooth(2.2, 3, l); draw(n);
    });
    post(ctx, { vignette: 0.75, glow: { x: 540, y: 820, r: 600, color: '#ff9a7a', a: 0.18 } });
  }),
  SH(5.85, 8.05, '100 – 44 v. Chr.', (t, l) => {
    setTone('#ffffff', 0); setCam(cam(), 0, 0, 1 + l * 0.03, 0, t, 0.3); sunburst(t);
    L(1, () => { const n = K.caeDict; const p = fig(n, 0, 760, 1.3, 1, lerp(0.75, 0.15, ease(l / 0.6))); idle(n, t, 0.5); POSES.hips(p); p.mouth = l > 0.5 ? 'smirk' : 'neutral'; p.brow = 0.25; draw(n); });
    post(ctx, { vignette: 0.35, flash: Math.max(0, 1 - l / 0.25) * 0.7 });
  }, (t) => drawNameTitle(ctx, t, { a: 5.9, b: 8.05, first: 'GAIUS JULIUS', last: 'CAESAR', sub: '100 – 44 v. Chr.', y: 420 })),

  // ===== HERKUNFT
  SH(8.05, 10.7, 'ROM · 100 v. Chr.', (t, l) => {
    const k = ease((l - 0.1) / 2.4); const [x0, y0] = MAP.xy(14, 44), [x1, y1] = MAP.xy(12.5, 42.2);
    setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(0.7, 2.6, k), 0, t, 0.25);
    MAP.draw(ctx, cam(), t, { seas: [['MARE NOSTRUM', 15, 38.5, 1], ['ADRIA', 15.5, 43.2, 0.7]], lands: [['ITALIEN', 13.6, 42.8, 0.7], ['GALLIEN', 2.4, 46.8, 1]], pins: [{ lon: 12.48, lat: 41.9, text: 'ROM', a: 8.6, s: 1.1 }] });
    post(ctx, { vignette: 0.3 });
  }, (t) => drawDateCard(ctx, t, { a: 8.15, b: 10.65, place: 'Rom', date: '100 v. Chr.' })),
  SH(10.7, 15.5, 'ROM · UM 90 v. Chr.', (t, l) => {
    setTone('#ffd8a0', 0.08); camLerp(cam(), [-60, 140, 1.18], [20, 160, 1.3], ease(l / 4.8), t, 0.3);
    screenSky(['#5a3e2e', '#7a5a40']);
    L(0.5, () => {
      BG.rect(ctx, -2400, -2000, 4800, 2800, tc('#d8b27a')); ctx.fillStyle = rgba('#8a5a3a', 0.18); for (let x = -2400; x < 2400; x += 300) ctx.fillRect(x, -2000, 120, 2800);
      // Risse im Putz – das Haus ist alt
      for (const [x, y] of [[-520, -200], [380, -320], [700, 40]]) line(ctx, [x, y, x + 30, y + 60, x + 10, y + 120, x + 40, y + 180], { lw: 3, color: rgba(INK, 0.45) });
      // Ahnenmasken an der Wand (Adel)
      for (let i = 0; i < 4; i++) { const x = -330 + i * 220, y = -260; cel(ctx, rr(x - 60, y - 80, 120, 160, 10), '#8a5a36', { lw: 4, off: 4 }); cel(ctx, ell(x, y, 38, 50), '#e8dcc0', { lw: 4, off: 4 }); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x - 13, y - 6, 5, 0, TAU); ctx.arc(x + 13, y - 6, 5, 0, TAU); ctx.fill(); line(ctx, [x - 10, y + 22, x + 10, y + 22], { lw: 3 }); }
      R.column(ctx, -900, 560, 110, 1200, '#e8dcc0'); R.column(ctx, 900, 560, 110, 1200, '#e8dcc0');
    });
    L(1, () => {
      ground(600, '#b8885a', '#8a6040'); ctx.save(); ctx.strokeStyle = rgba(INK, 0.15); ctx.lineWidth = 3; for (let x = -2400; x < 2400; x += 90) { ctx.beginPath(); ctx.moveTo(x, 600); ctx.lineTo(x + 40, 1800); ctx.stroke(); } ctx.restore();
      // leere Truhe + leerer Beutel
      cel(ctx, rr(330, 560, 230, 120, 8), '#7a4a2a', { lw: 4.5, off: 6 }); cel(ctx, rr(320, 540, 250, 30, 6), '#8a5a32', { lw: 4, off: 3 });
      const lid = smooth(2.6, 3.2, l); ctx.save(); ctx.translate(320, 540); ctx.rotate(-lid * 1.2); cel(ctx, rr(0, -26, 250, 30, 6), '#8a5a32', { lw: 4, off: 3 }); ctx.restore();
      if (lid > 0.5) { ctx.save(); ctx.globalAlpha = (lid - 0.5) * 2; for (let i = 0; i < 3; i++) { const yy = 520 - (l - 3) * 60 - i * 30; ctx.fillStyle = 'rgba(200,190,170,0.6)'; ctx.beginPath(); ctx.arc(440 + Math.sin(t * 3 + i) * 20, yy, 10 + i * 4, 0, TAU); ctx.fill(); } ctx.restore(); }
      const m = K.aurelia; const pm = fig(m, -280, 700, 1.05, 1, 0.55); idle(m, t, 0.5); talk(m, t, l < 2.6 ? 0.8 : 0.2); POSES.pointNear(pm, 0.6); pm.mouth = 'smile'; pm.brow = 0.2; pm.look = [0.8, 0.4]; draw(m);
      const c = K.caeKid; const pc = fig(c, 40, 700, 1.0, -1, 0.6); idle(c, t, 0.6); pc.look = [l < 2.6 ? -1 : 1, -0.3]; pc.dir = l < 2.6 ? -1 : 1; pc.mouth = l < 2.6 ? 'smile' : 'frown'; pc.brow = l < 2.6 ? 0.3 : -0.2; draw(c);
    });
    post(ctx, { vignette: 0.45, glow: { x: 300, y: 600, r: 900, color: '#ffd090', a: 0.2 } });
  }, (t) => drawChip(ctx, t, { a: 11.0, b: 15.4, text: 'Die Julier: uralter Adel – aber wenig Geld', y: 450 })),
  SH(15.5, 19.45, 'ROM · 82 v. Chr.', (t, l) => {
    setTone('#6a7ab0', 0.18, '#141028'); setLight(0.6, -0.8);
    const k = ease(l / 3.9);
    if (l < 1.5) {
      camLerp(cam(), [80, 120, 1.25], [60, 110, 1.32], ease(l / 1.5), t, 0.3);
      curia(t, { dark: 0.35 });
      L(1, () => { R.scroll(ctx, -260, 420, 220, 300, { text: 'GEGNER', size: 36, lines: 7, red: true, rot: -0.06 }); R.sella(ctx, 120, 700, 1.1); const s = K.sulla; const p = fig(s, 120, 700, 1.15, -1, 0.5); POSES.sit(p); idle(s, t, 0.4); p.armL = [-0.3, -0.6]; POSES.point(p, ease(l / 0.4)); p.brow = -0.8; p.browIn = 1; p.mouth = 'frown'; draw(s); });
    } else {
      camLerp(cam(), [0, 100, 1.1], [180, 100, 1.2], ease((l - 1.5) / 2.4), t, 0.4);
      romeCity(t, { night: true, y: 640 });
      L(1, () => {
        R.torch(ctx, -620, 380, 1.4, t, 1); R.torch(ctx, 900, 380, 1.4, t, 2);
        const c = K.caeYoung; const x = lerp(-360, 420, ease((l - 1.5) / 2.4)); const p = fig(c, x, 720, 1.05, 1, 0.8); walk(c, l * 1.4, 0.55); p.lean += 0.15; p.look = [-1, 0]; p.headTurn = -0.4 * Math.sin(t * 3); p.brow = 0.3; p.browIn = -0.6; p.mouth = 'wavy'; p.sweat = 0.7; draw(c);
        cel(ctx, P((q) => { q.moveTo(x - 160, 140); q.quadraticCurveTo(x, 70, x + 160, 140); q.lineTo(x + 140, 600); q.lineTo(x - 150, 600); q.closePath(); }), '#3a3a52', { lw: 0, off: 0, shade: 0, alpha: 0.25 });
      });
    }
    post(ctx, { vignette: 0.6 });
  }, (t) => { drawDateCard(ctx, t, { a: 15.6, b: 19.4, place: 'Diktator Sulla', date: '82 v. Chr.' }); }),
  SH(19.45, 23.65, 'ÄGÄIS · UM 75 v. Chr.', (t, l) => {
    setTone('#fff0d0', 0.04); camLerp(cam(), [0, 60, 0.9], [60, 140, 1.12], ease(l / 4.2), t, 0.5);
    screenSky(['#6aaed6', '#d4ecf2']);
    L(0.1, () => BG.clouds(ctx, t, [[-700, -1000, 1.8, 12], [600, -1200, 2.2, 9]], {}));
    L(0.3, () => { BG.sea(ctx, -4000, 4000, 200, t, { top: '#4fa3c7', deep: '#2a6a9a' }); cel(ctx, blob([-1400, 210, -1100, 120, -800, 150, -600, 210]), '#b89a6a', { lw: 4, off: 6 }); });
    L(1, () => {
      R.galley(ctx, 0, 760, 1.6, t, { stripe: '#2a2a2a', sail: '#cbbd9a' });
      // Piraten packen Caesar an den Armen
      const grab = ease((l - 0.6) / 0.6);
      const c = K.caeYoung; const pc = fig(c, 40, 600, 0.82, 1, 0.3); idle(c, t, 0.4); pc.armL = [lerp(0.12, 0.9, grab), -0.2]; pc.armR = [lerp(-0.12, -0.9, grab), 0.2]; pc.brow = 0.6 - grab; pc.browIn = -0.6 + grab * 1.3; pc.mouth = grab > 0.5 ? 'frown' : 'o'; pc.look = [-0.6, 0]; draw(c);
      X.pir.forEach((pp, i) => { const side = i === 0 ? -1 : 1; const p = fig(pp, 40 + side * lerp(380, 170, grab) + (i === 2 ? 300 : 0), 600, 0.82, -side, 0.6); if (grab < 1) walk(pp, l * 1.3 + i, 0.6); else idle(pp, t, 0.4); if (i < 2) { p.armL = [-1.4 * grab, -0.4]; p.handL = 'grip'; } else POSES.hips(p); p.mouth = 'grin'; p.brow = -0.3; draw(pp); });
    });
    post(ctx, { vignette: 0.35 });
  }, (t) => { drawDateCard(ctx, t, { a: 19.55, b: 23.6, place: 'Ägäis', date: 'um 75 v. Chr.' }); drawStat(ctx, t, { a: 21.7, b: 23.6, value: '20', label: 'Talente Lösegeld', source: 'nach Plutarch und Sueton', y: 560 }); }),
  SH(23.65, 27.1, 'ÄGÄIS · UM 75 v. Chr.', (t, l) => {
    setTone('#fff0d0', 0.04); camLerp(cam(), [40, 300, 1.45], [40, 280, 1.55], ease(l / 3.4), t, 0.4);
    screenSky(['#6aaed6', '#d4ecf2']);
    L(0.3, () => BG.sea(ctx, -4000, 4000, 300, t, { top: '#4fa3c7', deep: '#2a6a9a' }));
    L(1, () => {
      ground(700, '#8a6a44', '#6a4a2a'); ctx.save(); ctx.strokeStyle = rgba(INK, 0.3); ctx.lineWidth = 3; for (let y = 720; y < 1400; y += 34) { ctx.beginPath(); ctx.moveTo(-2000, y); ctx.lineTo(2000, y); ctx.stroke(); } ctx.restore();
      const laugh = smooth(0.1, 0.4, l) * (1 - smooth(2.0, 2.4, l));
      X.pir.slice(0, 2).forEach((pp, i) => { const p = fig(pp, i === 0 ? -250 : 330, 720, 1.0, i === 0 ? 1 : -1, 0.55); idle(pp, t, 0.5); POSES.hips(p); p.mouth = l > 2.2 ? 'o' : 'frown'; p.open = l > 2.2 ? 0.5 : 0; p.brow = l > 2.2 ? 0.9 : -0.4; p.browIn = l > 2.2 ? -0.6 : 0.6; p.look = [1, -0.2]; draw(pp); });
      const c = K.caeYoung; const p = fig(c, 60, 720, 1.05, 1, 0.25); idle(c, t, 0.6);
      if (laugh > 0) { p.mouth = 'laugh'; p.blink = 1; p.lean = -0.12 * laugh + Math.sin(t * 14) * 0.03 * laugh; p.bob += Math.sin(t * 16) * 4 * laugh; POSES.hips(p); }
      else { POSES.point(p, ease((l - 2.1) / 0.3)); p.armR = [-2.3, -0.6]; p.handR = 'open'; talk(c, t, 0.9); p.mouth = 'smirk'; p.brow = 0.4; }
      draw(c);
    });
    post(ctx, { vignette: 0.35 });
  }, (t) => { drawStat(ctx, t, { a: 25.5, b: 27.05, value: '50', count: { from: 20, to: 50, fmt: (v) => String(Math.round(v)) }, label: 'Talente – fordert Caesar selbst', source: 'Anekdote nach Plutarch', y: 560 }); }),

  // ===== AUFSTIEG
  SH(27.1, 31.2, 'ROM · UM 65 v. Chr.', (t, l) => {
    setTone('#ffe0a8', 0.05); camLerp(cam(), [-80, 80, 1.0], [40, 60, 1.12], ease(l / 4.1), t, 0.5);
    romeSky(t);
    L(0.35, () => { // Holztribünen (Spiele)
      for (let i = 0; i < 6; i++) cel(ctx, rr(-1600, -120 + i * 70, 3200, 60, 2), mix('#a8784a', '#6a4a2a', i * 0.1), { lw: 3.5, off: 3 });
      BG.crowdFar(ctx, -1500, 1500, 0, t, { color: '#7a5a6a', rows: 2, seed: 4, scale: 0.6, hats: false, cheer: 1 });
      BG.crowdFar(ctx, -1500, 1500, 260, t, { color: '#6a4a5a', rows: 3, seed: 5, scale: 0.7, hats: false, cheer: 1 });
    });
    L(1, () => {
      ground(560, '#e0c890', '#b89a6a');
      const c = K.cae; const p = fig(c, -200, 720, 1.1, 1, 0.35); idle(c, t, 0.5); POSES.wave(p, t, 1); p.mouth = 'grin'; p.brow = 0.4; draw(c);
      // Münzen regnen ins Volk
      for (let i = 0; i < 14; i++) { const k = ((l * 0.9 + i * 0.13) % 1); R.coin(ctx, 60 + i * 50 + Math.sin(i) * 40, lerp(200, 760, k), 16, t * 6 + i); }
      // Schuldschein wird länger
      const len = ease((l - 1.8) / 2); if (len > 0) { R.scroll(ctx, 300, lerp(480, 540, len), 260, 120 + len * 380, { text: 'SCHULDEN', size: 40, lines: 14, red: true, rot: 0.08 }); }
    });
    post(ctx, { vignette: 0.35 });
  }, (t) => drawChip(ctx, t, { a: 29.2, b: 31.1, text: 'Geld leiht er u. a. vom reichen Crassus', y: 450 })),
  SH(31.2, 34.6, 'ROM · 63 v. Chr.', (t, l) => {
    setTone('#ffd8a0', 0.08); camLerp(cam(), [0, 120, 1.05], [0, 40, 1.22], ease(l / 3.4), t, 0.4);
    romeSky(t);
    L(0.55, () => { R.temple(ctx, 0, 560, 1300, 1200, { cols: 6 }); });
    L(1, () => {
      ground(600, '#d8c8a0', '#a8987a'); paving(600, 1500, -2000, 2000, 9);
      // Altar mit Rauch
      cel(ctx, rr(220, 520, 180, 160, 6), '#efe6d2', { lw: 4.5, off: 6 }); BG.flame(ctx, 310, 520, 0.7, t, 3); BG.smoke(ctx, 310, 480, t, { n: 6, color: '#c8c0b8', a: 0.35, s: 0.8 });
      const c = K.cae; c.hat = 'veil'; const p = fig(c, -120, 720, 1.1, 1, 0.45); idle(c, t, 0.4); p.armL = [-1.3, -0.4]; p.armR = [-1.0, -0.3]; p.handL = p.handR = 'open'; p.look = [0.8, -0.2]; p.mouth = 'neutral'; p.brow = 0.2; draw(c); c.hat = null;
    });
    post(ctx, { vignette: 0.4, rays: { x: 540, y: 200, angle: 1.6, spread: 0.6, n: 5, a: 0.12, t } });
  }, (t) => { drawDateCard(ctx, t, { a: 31.3, b: 34.55, place: 'Oberster Priester', date: '63 v. Chr.' }); drawChip(ctx, t, { a: 31.8, b: 34.55, text: 'Titel: Pontifex maximus', y: 450 }); drawTimeline(ctx, t, { a: 31.6, b: 34.55, years: YEARS, hi: -63, fmt: yfmt }); }),
  SH(34.6, 37.9, 'ROM · 60 v. Chr.', (t, l) => {
    setTone('#ffd8a0', 0.06); camLerp(cam(), [0, 120, 1.0], [0, 100, 1.1], ease(l / 3.3), t, 0.3);
    curia(t, { dark: 0.15 });
    L(1, () => {
      const meet = ease((l - 0.3) / 1.2);
      const pm = fig(K.pompeius, lerp(-560, -300, meet), 720, 1.05, 1, 0.55); if (meet < 1) walk(K.pompeius, l * 1.2, 0.5); else idle(K.pompeius, t, 0.4); pm.mouth = 'smile'; pm.brow = 0.2;
      const pc = fig(K.crassus, lerp(560, 310, meet), 720, 1.05, -1, 0.55); if (meet < 1) walk(K.crassus, l * 1.2 + 0.5, 0.5); else idle(K.crassus, t, 0.4); pc.mouth = 'smirk'; pc.brow = 0.1; pc.holdR = (cc, a) => { cc.rotate(-a); R.coinBag(cc, 0, 70, 0.6); }; pc.armR = [0.2, 0.3]; pc.handR = 'grip';
      const c = K.cae; const p = fig(c, 0, 720, 1.08, 1, 0.1); idle(c, t, 0.4); p.mouth = 'grin'; p.brow = 0.3;
      if (l > 1.6) { const h = ease((l - 1.6) / 0.4) + Math.sin(t * 10) * 0.05 * smooth(1.6, 2, l); pm.armL = [-1.2 * h, -0.3]; pm.handL = 'grip'; p.armR = [-0.9 * h, 0.4]; p.armL = [0.9 * h, -0.4]; p.handL = p.handR = 'grip'; pc.armL = [-1.2 * h, -0.3]; pc.handL = 'grip'; }
      draw(K.pompeius); draw(K.crassus); draw(c);
    });
    post(ctx, { vignette: 0.4 });
  }, (t) => { drawChip(ctx, t, { a: 35.4, b: 37.85, text: 'Später „Erstes Triumvirat“ genannt', y: 450 }); drawDateCard(ctx, t, { a: 34.7, b: 37.85, place: 'Pompeius · Crassus · Caesar', date: '60 v. Chr.', y: 330 }); }),
  SH(37.9, 39.75, 'ROM · 59 v. Chr.', (t, l) => {
    setTone('#ffe0a8', 0.05); camLerp(cam(), [-60, 80, 1.0], [60, 60, 1.08], ease(l / 1.85), t, 0.4);
    romeCity(t, { y: 640 });
    L(0.85, () => BG.crowdFar(ctx, -1400, 1400, 640, t, { color: '#6a5070', rows: 2, seed: 6, scale: 0.8, hats: false, cheer: 1 }));
    L(1, () => {
      // Liktoren mit Rutenbündeln (Amtszeichen)
      for (let i = 0; i < 3; i++) { const lc = X.pleb[[0, 2, 3][i]]; const p = fig(lc, -620 + i * 170 + l * 60, 720, 0.95, 1, 0.75); walk(lc, l * 1.2 + i * 0.4, 0.55); p.armR = [-0.4, -0.2]; p.handR = 'fist'; p.holdR = (cc, a) => { cc.rotate(-a); cel(cc, rr(-14, -170, 28, 190, 6), '#a8784a', { lw: 3.5, off: 3 }); for (let k = 0; k < 3; k++) line(cc, [-14, -130 + k * 50, 14, -130 + k * 50], { lw: 5, color: tc('#b3262c') }); }; draw(lc); }
      const c = K.cae; const p = fig(c, 140 + l * 60, 720, 1.1, 1, 0.75); walk(c, l * 1.1, 0.5); p.mouth = 'smile'; p.brow = 0.3; p.headTurn = -0.2; draw(c);
    });
    post(ctx, { vignette: 0.35 });
  }, (t) => { drawDateCard(ctx, t, { a: 38.0, b: 39.7, place: 'Konsul', date: '59 v. Chr.' }); }),

  // ===== GALLIEN
  SH(39.75, 43.5, 'GALLIEN · 58 – 50 v. Chr.', (t, l) => {
    const k = ease(l / 3.6); const [x0, y0] = MAP.xy(9, 44), [x1, y1] = MAP.xy(3, 46.6);
    setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(0.85, 0.7, k), 0, t, 0.25);
    const g = smooth(0.5, 1.4, l);
    MAP.draw(ctx, cam(), t, { seas: [['ATLANTIK', -8, 46, 1], ['MARE NOSTRUM', 6, 39.4, 0.9], ['NORDSEE', 3.2, 55, 0.9]], lands: [['GALLIEN', 2.4, 47.3, 1.3], ['ITALIEN', 12.4, 43.0, 0.7], ['GERMANIEN', 11.5, 51.5, 1]],
      regions: [{ pts: GAUL, k: g, color: '#c4202e' }], arrows: [{ pts: [[7.6, 45.2], [5.4, 46.6], [3.6, 47.8], [1.0, 48.6]], a: 41.2, b: 42.6, w: 16, color: '#c4202e' }, { pts: [[6.4, 45.9], [5.4, 48.0], [4.6, 50.0]], a: 41.6, b: 43.0, w: 16, color: '#c4202e' }],
      pins: [{ lon: 4.5, lat: 47.54, text: 'ALESIA', a: 42.2, side: 'l', s: 1.0, size: 40 }] });
    post(ctx, { vignette: 0.3 });
  }, (t) => { drawDateCard(ctx, t, { a: 39.85, b: 43.45, place: 'Gallien', date: '58 – 50 v. Chr.' }); drawChip(ctx, t, { a: 40.7, b: 43.45, text: 'Grenzen ungefähr', y: 440, size: 28 }); }),
  SH(43.5, 47.5, 'ALESIA · 52 v. Chr.', (t, l) => {
    setTone('#ffd0a0', 0.08); setLight(-0.8, -0.6); camLerp(cam(), [80, 120, 1.05], [40, 110, 1.15], ease(l / 4), t, 0.3);
    gaulLand(t, { dusk: true });
    L(0.55, () => { R.palisade(ctx, -1600, 1600, 360, 170, 3); BG.smoke(ctx, -600, 200, t, { n: 6, color: '#5a4a4a', a: 0.3 }); });
    L(1, () => {
      R.vexillum(ctx, 620, 700, 1.0, t, { seed: 4 });
      X.leg.slice(0, 2).forEach((c, i) => { const p = fig(c, 780 + i * 150, 700 + i * 8, 0.95, -1, 0.6); idle(c, t, 0.4); POSES.behind(p); p.brow = -0.2; draw(c); });
      R.sella(ctx, 400, 720, 1.0, { cushion: '#b3262c' });
      const c = K.caeGen; const p = fig(c, 400, 720, 1.1, -1, 0.5); POSES.sit(p); idle(c, t, 0.3); p.armL = [-0.4, -0.8]; p.armR = [0.4, 0.6]; p.mouth = 'neutral'; p.brow = -0.1; p.look = [1, 0.4]; draw(c);
      // Vercingetorix kommt, legt den Helm ab und kniet
      const v = K.verc; const walkK = ease(l / 1.6), kneel = smooth(1.8, 2.6, l);
      const pv = fig(v, lerp(-700, -100, walkK), 720, 1.08, 1, 0.75); if (walkK < 1) walk(v, l * 1.2, 0.5); else idle(v, t, 0.3);
      pv.sitDown = kneel * 0.55; pv.legL = [lerp(0.05, 1.4, kneel), lerp(0, 1.6, kneel)]; pv.legR = [lerp(-0.05, -0.2, kneel), lerp(0, 1.4, kneel)]; pv.lean = 0.25 * kneel; pv.headNod = 0.12 * kneel; pv.mouth = 'sad'; pv.brow = -0.1; pv.browIn = -0.5; pv.look = [1, 0.5];
      draw(v);
      if (l > 2.0) { ctx.save(); ctx.translate(lerp(-30, 60, smooth(2.0, 2.6, l)), lerp(520, 708, easeIn((l - 2.0) / 0.6))); ctx.scale(0.8, 0.8); drawHat(ctx, { ...v, hat: 'gaulHelm' }, 'gaulHelm', 0.4, 0); ctx.restore(); }
    });
    post(ctx, { vignette: 0.45, glow: { x: 900, y: 600, r: 900, color: '#ffb070', a: 0.22 } });
  }, (t) => { drawDateCard(ctx, t, { a: 43.6, b: 47.45, place: 'Alesia', date: '52 v. Chr.' }); drawChip(ctx, t, { a: 44.4, b: 47.45, text: 'Vercingetorix ergibt sich', y: 450 }); }),
  SH(47.5, 49.3, 'GALLIEN', (t, l) => {
    setTone('#a87a6a', 0.15, '#1a0c10'); camLerp(cam(), [0, 0, 1.0], [0, -40, 1.06], ease(l / 1.8), t, 0.2);
    screenSky(['#3a2228', '#7a4a3a', '#c07a4a']);
    L(0.4, () => { BG.hills(ctx, -3000, 3000, 300, 100, '#5a3e34', 4); for (const x of [-700, -200, 400, 900]) { cel(ctx, poly([x - 90, 300, x - 90, 190, x, 120, x + 90, 190, x + 90, 300]), '#6a4a3a', { lw: 4, off: 6 }); BG.smoke(ctx, x, 120, t, { n: 7, color: '#2a2024', a: 0.4, s: 1.2 }); } });
    L(1, () => { ground(560, '#5a4636', '#3a2a20'); });
    BG.embers(ctx, t, { n: 50 }); post(ctx, { vignette: 0.7 });
  }, (t) => drawChip(ctx, t, { a: 47.6, b: 49.25, text: 'Antike Autoren nennen bis zu 1 Mio. Tote –\nheute gilt das als übertrieben', y: 760 })),
  SH(49.3, 52.65, 'GALLIEN · 50 v. Chr.', (t, l) => {
    setTone('#ffe0a8', 0.06); camLerp(cam(), [0, 120, 1.0], [0, 80, 1.1], ease(l / 3.3), t, 0.5);
    camp(t);
    L(1, () => {
      // Truhe mit Gold
      cel(ctx, rr(-560, 600, 260, 140, 8), '#7a4a2a', { lw: 4.5, off: 6 }); for (let i = 0; i < 9; i++) R.coin(ctx, -540 + i * 26, 600 - (i % 3) * 14, 18, i); sparkles(t, 49.6, 1080 * 0.18, 1100, 14, 160);
      X.leg.forEach((c, i) => { if (i > 5) return; const row = i % 2; const p = fig(c, -440 + i * 130 + row * 40, 700 + row * 30, 0.92, i < 3 ? 1 : -1, 0.5); idle(c, t + i, 0.6); POSES.cheer(p, t + i * 0.4, smooth(0.3, 0.8, l)); p.mouth = 'laugh'; p.open = 0.4; p.blink = Math.max(p.blink, 0.6); draw(c); });
      const c = K.caeGen; const p = fig(c, 330, 720, 1.12, -1, 0.3); idle(c, t, 0.5); POSES.armsUp(p, smooth(0.6, 1.2, l)); p.mouth = 'grin'; p.brow = 0.4; draw(c);
      R.vexillum(ctx, 560, 720, 1.1, t, { seed: 6 });
    });
    post(ctx, { vignette: 0.35 });
  }),

  // ===== WENDEPUNKT
  SH(52.65, 54.15, 'ROM · SENAT', (t, l) => {
    setTone('#d8c0a0', 0.06); camLerp(cam(), [0, 60, 1.1], [0, 60, 1.2], ease(l / 1.5), t, 0.3);
    curia(t, { dark: 0.25 });
    L(1, () => X.sen.slice(0, 5).forEach((c, i) => { const p = fig(c, -520 + i * 260, 700 + (i % 2) * 20, 1.0, i < 2 ? 1 : -1, 0.5); idle(c, t, 0.6); talk(c, t + i, 0.6, i); p.brow = 0.6; p.browIn = -0.7; p.mouth = i % 2 ? 'o' : 'wavy'; p.sweat = i === 2 ? 0.8 : 0; if (i === 1) POSES.shrug(p, 0.8); if (i === 3) POSES.point(p, 0.9); draw(c); }));
    post(ctx, { vignette: 0.45 });
  }),
  SH(54.15, 56.1, 'GALLIEN · 50/49 v. Chr.', (t, l) => {
    setTone('#ffcf8a', 0.12); setLight(0.6, -0.8); camLerp(cam(), [100, 200, 1.35], [100, 230, 1.45], ease(l / 1.95), t, 0.3);
    camp(t, { night: true });
    L(1, () => {
      BG.candle(ctx, 460, 560, 1.0, t, 3); cel(ctx, rr(300, 580, 340, 30, 6), '#6a4228', { lw: 4, off: 3 });
      const c = K.caeGen; const p = fig(c, 0, 760, 1.15, 1, 0.4); idle(c, t, 0.4); p.armL = [-1.5, -0.9]; p.armR = [-1.4, 0.6]; p.handL = p.handR = 'grip'; p.look = [0.6, 0.6];
      p.holdL = (cc, a) => { cc.rotate(-a); R.scroll(cc, 70, 10, 230, 260, { text: 'SENAT:\nHEER ABGEBEN', size: 26, lines: 4 }); };
      p.brow = -0.6; p.browIn = 0.9; p.mouth = 'frown'; draw(c);
    });
    post(ctx, { vignette: 0.55, glow: { x: 760, y: 900, r: 700, color: '#ffc070', a: 0.3 } });
  }),
  SH(56.1, 59.35, 'RUBIKON · JAN. 49 v. Chr.', (t, l) => {
    setTone('#c8d8f0', 0.1); setLight(-0.8, -0.6); camLerp(cam(), [-200, 140, 1.0], [180, 120, 1.08], ease(l / 3.25), t, 0.4);
    screenSky(['#4a5a8a', '#c8a8a0', '#f0d0a0']);
    L(0.1, () => BG.sun(ctx, -500, -200, 80, t, '#ffe0a0'));
    L(0.35, () => BG.hills(ctx, -3000, 3000, 240, 120, '#7a8a6a', 12));
    L(1, () => {
      ground(560, '#7a9a5a', '#5a7a3a'); R.river(ctx, -3000, 3000, 700, 860, t); ground(860, '#7a9a5a', '#4a6a30', -3000, 3000);
      const k = ease((l - 0.3) / 2.8);
      X.leg.slice(0, 5).forEach((c, i) => { const x = lerp(-900, 300, k) - 180 - i * 160; const yy = x > -120 && x < 120 ? 820 : (x >= 120 ? 960 : 690); const p = fig(c, x, yy, 0.85, 1, 0.8); walk(c, l * 1.3 + i * 0.3, 0.6); p.brow = -0.2; if (i === 1) { p.armR = [-0.5, -0.4]; p.holdR = (cc, a) => { cc.rotate(-a); R.vexillum(cc, 0, 120, 0.6, t, { seed: 9 }); }; } draw(c); });
      const c = K.caeGen; const x = lerp(-600, 520, k); const yy = x < -120 ? 690 : x < 120 ? lerp(690, 960, (x + 120) / 240) : 960; const p = fig(c, x, yy, 1.0, 1, 0.8); if (k < 1) walk(c, l * 1.2, 0.6); else idle(c, t, 0.4); p.brow = -0.3; p.mouth = 'neutral'; draw(c);
    });
    post(ctx, { vignette: 0.4 });
  }, (t) => drawDateCard(ctx, t, { a: 56.2, b: 59.3, place: 'Rubikon', date: 'Januar 49 v. Chr.' })),
  SH(59.35, 61.05, 'ITALIEN · 49 v. Chr.', (t, l) => {
    const k = ease(l / 1.6); const [x0, y0] = MAP.xy(12.0, 44.0), [x1, y1] = MAP.xy(12.4, 43.0);
    setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(2.2, 1.2, k), 0, t, 0.25);
    MAP.draw(ctx, cam(), t, { seas: [['ADRIA', 15.5, 43.2, 0.7], ['MARE NOSTRUM', 11, 39.6, 0.8]], lands: [['ITALIEN', 13.2, 42.0, 0.8], ['GALLIEN', 6.5, 46.6, 0.9]], regions: [{ pts: ITALY, k: smooth(0.2, 0.8, l), color: '#2f63c9', alpha: 0.3 }],
      arrows: [{ pts: [[11.6, 44.5], [12.3, 44.1], [12.6, 43.4], [12.5, 42.3]], a: 59.6, b: 60.9, w: 16, color: '#c4202e' }], pins: [{ lon: 12.4, lat: 44.12, text: 'RUBIKON', a: 59.45, s: 1.0, size: 40 }, { lon: 12.48, lat: 41.9, text: 'ROM', a: 60.4, s: 0.9, size: 38 }] });
    post(ctx, { vignette: 0.3 });
  }),
  SH(61.05, 64.9, 'RUBIKON · 49 v. Chr.', (t, l) => {
    setTone('#ffffff', 0); setCam(cam(), 0, 0, 1 + l * 0.02, 0, t, 0.2);
    sunburst(t, '#2a2a3a', '#1a1a26');
    L(1, () => {
      const c = K.caeGen; const p = fig(c, -230, 860, 1.05, 1, 0.45); idle(c, t, 0.4); POSES.pointNear(p, ease(l / 0.4) * 0.6); p.armL = [-1.0, -0.6]; p.handL = 'open'; p.mouth = 'smirk'; p.brow = -0.2; p.look = [1, 0.4]; draw(c);
      // Würfel fällt, springt, rollt aus
      const k = clamp(l / 1.4); const bounce = Math.abs(Math.sin(k * Math.PI * 2.5)) * (1 - k) * 400; const x = lerp(520, 260, easeOut(k)); const y = 700 - bounce - (1 - k) * 200;
      R.die(ctx, x + 40, y, 1.25, (1 - easeOut(k)) * 5, k < 1 ? 1 + Math.floor(t * 12) % 6 : 6);
      if (l > 1.35 && l < 1.6) { ctx.save(); ctx.globalAlpha = 1 - (l - 1.35) / 0.25; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ctx.beginPath(); ctx.moveTo(300 + Math.cos(a) * 110, 720 + Math.sin(a) * 60); ctx.lineTo(300 + Math.cos(a) * 160, 720 + Math.sin(a) * 90); ctx.stroke(); } ctx.restore(); }
    });
    post(ctx, { vignette: 0.5, flash: Math.max(0, 1 - l / 0.2) * 0.4 });
  }, (t) => { drawStamp(ctx, t, { a: 61.4, b: 64.85, text: 'BÜRGERKRIEG', y: 520, size: 100 }); drawChip(ctx, t, { a: 62.5, b: 64.85, text: '„Alea iacta est“ – überliefert von Sueton,\nüber 150 Jahre später', y: 1110, size: 30 }); }),

  // ===== HERRSCHAFT
  SH(64.9, 68.25, 'MITTELMEER · 48 v. Chr.', (t, l) => {
    const k = ease(l / 3.3); const [x0, y0] = MAP.xy(23, 36.0), [x1, y1] = MAP.xy(25.5, 35.0);
    setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(0.66, 0.72, k), 0, t, 0.25);
    MAP.draw(ctx, cam(), t, { seas: [['MARE NOSTRUM', 19, 34.5, 1]], lands: [['ÄGYPTEN', 29, 27.5, 1.1], ['GRIECHENLAND', 22, 40.2, 0.7], ['ITALIEN', 15.8, 40.8, 0.7]],
      arrows: [{ pts: [[22.4, 39.3], [24.5, 36.5], [27.5, 33.6], [29.9, 31.4]], a: 65.6, b: 67.6, w: 16, color: '#7a5aa8', dash: true }],
      pins: [{ lon: 22.4, lat: 39.3, text: 'PHARSALOS', a: 65.0, side: 'l', s: 1.0, size: 40 }, { lon: 29.92, lat: 31.2, text: 'ALEXANDRIA', a: 67.0, s: 1.0, size: 40, side: 'l' }] });
    post(ctx, { vignette: 0.3 });
  }, (t) => { drawDateCard(ctx, t, { a: 65.0, b: 68.2, place: 'Pompeius flieht', date: '48 v. Chr.' }); }),
  SH(68.25, 71.1, 'ALEXANDRIA · 48 v. Chr.', (t, l) => {
    setTone('#ffd8a0', 0.1); setLight(-0.7, -0.7); camLerp(cam(), [0, 120, 1.0], [0, 100, 1.14], ease(l / 2.85), t, 0.4);
    screenSky(['#f0a868', '#f8d8a0', '#fbe8c8']);
    L(0.1, () => BG.sun(ctx, 0, 100, 140, t, '#ffe090'));
    L(0.3, () => { BG.sea(ctx, -4000, 4000, 300, t, { top: '#4f9cc4', deep: '#2a6a9a' }); R.pharos(ctx, 700, 330, 0.7, t); });
    L(0.65, () => { for (const x of [-900, -560, 560, 900]) R.column(ctx, x, 600, 110, 900, '#efe0c0'); cel(ctx, rr(-1100, -340, 2200, 60, 2), '#efe0c0', { lw: 4.5, off: 4 }); R.palm(ctx, -720, 620, 1.2, t, 1); R.palm(ctx, 760, 620, 1.1, t, 2); });
    L(1, () => {
      ground(600, '#e8d0a0', '#c8a878');
      const meet = ease(l / 1.4);
      const cl = K.cleo; const pc = fig(cl, lerp(520, 220, meet), 720, 1.0, -1, 0.55); if (meet < 1) walk(cl, l * 1.1, 0.4); else idle(cl, t, 0.5); pc.mouth = 'smile'; pc.brow = 0.3; pc.look = [1, -0.2]; if (l > 1.6) { POSES.pointNear(pc, 0.5); pc.handL = 'open'; } draw(cl);
      const c = K.caeGen; const p = fig(c, lerp(-520, -200, meet), 720, 1.08, 1, 0.55); if (meet < 1) walk(c, l * 1.1, 0.4); else idle(c, t, 0.5); p.mouth = l > 1.5 ? 'grin' : 'smile'; p.brow = 0.6 * smooth(1.4, 1.8, l); p.look = [1, 0]; draw(c);
      if (l > 1.6) sparkles(t, 69.85, 540, 760, 12, 160, '#ff8aa8');
    });
    post(ctx, { vignette: 0.35, glow: { x: 540, y: 900, r: 900, color: '#ffcf90', a: 0.25 } });
  }, (t) => drawDateCard(ctx, t, { a: 68.35, b: 71.05, place: 'Alexandria', date: 'Kleopatra VII.' })),
  SH(71.1, 76.45, 'ROM · 46 v. Chr.', (t, l) => {
    setTone('#ffe0b0', 0.05); camLerp(cam(), [0, 60, 1.0], [0, 40, 1.06], ease(l / 5.3), t, 0.2);
    sunburst(t, '#2f63c9', '#2453b0');
    L(1, () => {
      // Kalenderrad: 12 Monate
      ctx.save(); ctx.translate(0, -60); const spin = ease(l / 1.4) * TAU * 0.5;
      cel(ctx, ell(0, 0, 330, 330), '#f2e6c4', { lw: 6, off: 10 }); cel(ctx, ell(0, 0, 120, 120), '#e2b24a', { lw: 5, off: 5, hi: 0.3 });
      const M = ['IAN', 'FEB', 'MAR', 'APR', 'MAI', 'IUN', 'QUI', 'SEX', 'SEP', 'OCT', 'NOV', 'DEC'];
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + spin - Math.PI / 2; line(ctx, [Math.cos(a + Math.PI / 12) * 125, Math.sin(a + Math.PI / 12) * 125, Math.cos(a + Math.PI / 12) * 330, Math.sin(a + Math.PI / 12) * 330], { lw: 3, color: rgba(INK, 0.5) }); ctx.save(); ctx.translate(Math.cos(a) * 230, Math.sin(a) * 230); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = INK; ctx.font = '700 40px Oswald'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(M[i], 0, 0); ctx.restore(); }
      ctx.fillStyle = INK; ctx.font = '120px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(l > 1.2 ? '365' : String(Math.round(lerp(355, 365, clamp(l / 1.2)))), 0, 6);
      // Schalttag-Plakette ab ~75 s
      const sk = backOut((t - 75.1) / 0.4); if (t > 75.1) { ctx.save(); ctx.translate(250, 270); ctx.scale(sk, sk); cel(ctx, ell(0, 0, 90, 90), '#c4202e', { lw: 5, off: 6 }); ctx.fillStyle = '#fff'; ctx.font = '72px Anton'; ctx.fillText('+1', 0, 4); ctx.restore(); }
      ctx.restore();
      const c = K.caeDict; c.hat = null; const p = fig(c, -330, 900, 0.95, 1, 0.4); idle(c, t, 0.5); POSES.point(p, 1); p.armR = [-2.4, -0.2]; p.mouth = 'smile'; p.brow = 0.3; p.look = [0.6, -0.8]; draw(c); c.hat = 'laurel';
    });
    post(ctx, { vignette: 0.35 });
  }, (t) => { drawChip(ctx, t, { a: 73.3, b: 76.4, text: 'Julianischer Kalender – gilt ab 45 v. Chr.', y: 450 }); drawChip(ctx, t, { a: 75.2, b: 76.4, text: 'alle 4 Jahre ein Schalttag', y: 1120, size: 30 }); }),
  SH(76.45, 78.75, 'ROM · 44 v. Chr.', (t, l) => {
    setTone('#ffffff', 0); setCam(cam(), 0, 0, 1, 0, t, 0.2);
    sunburst(t, '#c9963d', '#a8762a');
    L(1, () => {
      const f = smooth(0.6, 1.2, l);
      ctx.save(); ctx.translate(0, -40); cel(ctx, rr(-360, -300, 720, 560, 20), '#f6efdc', { lw: 6, off: 10 }); cel(ctx, rr(-360, -300, 720, 110, [20, 20, 0, 0]), '#c4202e', { lw: 6, off: 4 });
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.font = '700 56px Oswald'; ctx.fillText('MONAT', 0, -245);
      ctx.save(); ctx.scale(1, Math.abs(Math.cos(f * Math.PI))); ctx.fillStyle = INK; ctx.font = '150px Anton'; ctx.fillText(f < 0.5 ? 'QUINTILIS' : 'IULIUS', 0, 40); ctx.restore();
      ctx.fillStyle = '#9a8a6a'; ctx.font = '700 44px Oswald'; ctx.fillText(f < 0.5 ? '(„der Fünfte“)' : '→ JULI', 0, 190);
      ctx.restore();
      if (l > 1.2) sparkles(t, 77.65, 540, 900, 24, 420);
    });
    post(ctx, { vignette: 0.35 });
  }, (t) => drawChip(ctx, t, { a: 77.0, b: 78.7, text: 'Umbenannt 44 v. Chr. – zu Caesars Ehren', y: 450, size: 30 })),
  SH(78.75, 84.1, 'ROM · FEB. 44 v. Chr.', (t, l) => {
    setTone('#ffd8a0', 0.08); camLerp(cam(), [0, 100, 1.0], [0, 60, 1.12], ease(l / 3), t, 0.3);
    curia(t, { dark: 0.15 + 0.3 * smooth(3.0, 4.0, l) });
    L(1, () => {
      const grumble = smooth(3.1, 3.6, l);
      X.sen.slice(0, 6).forEach((c, i) => { const side = i < 3 ? -1 : 1, j = i % 3; const p = fig(c, side * (380 + j * 170), 690 - j * 6, 0.92, -side, 0.55); idle(c, t, 0.4);
        if (grumble > 0) { p.brow = -0.6; p.browIn = 0.9; p.mouth = 'frown'; talk(c, t + i, 0.5 * grumble, i); p.headTurn = (j % 2 ? 0.3 : -0.3) * grumble; p.look = [j % 2 ? 1 : -1, 0]; if (i === 4) POSES.cross(p); }
        else { POSES.cheer(p, t + i, 0.35); p.mouth = 'smile'; } draw(c); });
      R.sella(ctx, 0, 720, 1.1, { cushion: '#6a2a72' });
      const c = K.caeDict; c.hat = 'laurel'; const p = fig(c, 0, 720, 1.15, 1, 0.12); POSES.sit(p); idle(c, t, 0.3); p.armL = [0.5, -0.9]; p.armR = [-0.5, 0.9]; p.mouth = 'smirk'; p.brow = 0.3; draw(c);
    });
    post(ctx, { vignette: 0.4 + 0.2 * smooth(3, 4, l), rays: { x: 540, y: 0, angle: 1.57, spread: 0.6, n: 5, a: 0.12 * (1 - smooth(3, 4, l)), t } });
  }, (t) => { drawStamp(ctx, t, { a: 79.6, b: 82.0, text: 'DIKTATOR AUF LEBENSZEIT', y: 470, size: 66, rot: -0.08 }); drawDateCard(ctx, t, { a: 82.1, b: 84.05, place: 'Senat', date: 'Unmut wächst', y: 330 }); }),

  // ===== ENDE
  SH(84.1, 88.5, 'ROM · 15. MÄRZ 44 v. Chr.', (t, l) => {
    setTone('#b04050', 0.18, '#1a0810'); setLight(0.6, -0.8); camLerp(cam(), [0, 40, 0.95], [60, 100, 1.12], ease(l / 4.4), t, 0.3);
    screenSky(['#2a1020', '#6a2a3a', '#b85a4a']);
    L(0.3, () => { BG.clouds(ctx, t, [[-800, -900, 2.0, 6], [600, -1100, 2.4, 4]], { color: '#8a4a5a', shade: '#5a2a3a' }); });
    L(0.6, () => { R.temple(ctx, 120, 560, 1200, 1150, { cols: 6, color: '#c8a898', roof: '#6a2a2a' }); });
    L(1, () => {
      ground(600, '#8a6a6a', '#5a3a40'); paving(600, 1600, -2000, 2000, 4);
      const c = K.caeDict; const x = lerp(-500, 140, ease(l / 4)); const p = fig(c, x, 740, 1.05, 1, 0.8); walk(c, l * 0.9, 0.45); p.brow = 0.1; p.mouth = 'neutral'; draw(c);
      // Herabfallendes Kalenderblatt
      ctx.save(); ctx.translate(-380 + Math.sin(t * 2) * 60, lerp(-200, 560, clamp(l / 4))); ctx.rotate(Math.sin(t * 3) * 0.4); cel(ctx, rr(-80, -90, 160, 180, 8), '#f2e6c4', { lw: 4, off: 3 }); ctx.fillStyle = '#a8282e'; ctx.font = '80px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('15', 0, -10); ctx.font = '700 30px Oswald'; ctx.fillText('MÄRZ', 0, 58); ctx.restore();
    });
    post(ctx, { vignette: 0.65 });
  }, (t) => { drawDateCard(ctx, t, { a: 84.2, b: 88.45, place: 'Iden des März', date: '15.3.44 v. Chr.' }); drawTimeline(ctx, t, { a: 84.6, b: 88.45, years: YEARS, hi: -44, fmt: yfmt }); }),
  SH(88.5, 92.1, 'CURIA POMPEIA · 44 v. Chr.', (t, l) => {
    setTone('#8a2a3a', 0.3, '#1a0810'); setLight(0.2, -1); camLerp(cam(), [0, 120, 1.0], [0, 60, 1.25], ease(l / 3.6), t, 0.6);
    curia(t, { dark: 0.7 });
    L(1, () => {
      const close = ease((l - 0.1) / 2.6);
      X.sen.forEach((c, i) => { const side = i % 2 ? 1 : -1, j = Math.floor(i / 2); const x0 = side * (640 + j * 110), x1 = side * (220 + j * 100); const p = fig(c, lerp(x0, x1, close), 690 + j * 14, 0.95, -side, 0.6); if (close < 1) walk(c, l * 1.2 + i * 0.3, 0.5); else idle(c, t, 0.4); POSES.behind(p); p.brow = -0.7; p.browIn = 1; p.mouth = 'frown'; p.look = [1, 0]; draw(c); });
      const c = K.caeDict; const p = fig(c, 0, 730, 1.1, 1, 0.1); idle(c, t, 0.4); p.headTurn = Math.sin(t * 2.5) * 0.3; p.look = [Math.sin(t * 2.5), 0]; p.mouth = 'o'; p.brow = 0.8; p.browIn = -0.8; p.sweat = 1; POSES.shrug(p, 0.6); draw(c);
    });
    post(ctx, { vignette: 0.8 });
  }, (t) => drawChip(ctx, t, { a: 89.2, b: 92.05, text: 'Laut Sueton über 60 Verschwörer', y: 450 })),
  SH(92.1, 94.7, 'CURIA POMPEIA · 44 v. Chr.', (t, l) => {
    setTone('#8a2a3a', 0.25, '#1a0810'); setLight(0.2, -1); camLerp(cam(), [0, 260, 1.55], [0, 240, 1.7], ease(l / 2.6), t, 0.3);
    curia(t, { dark: 0.7 });
    L(1, () => {
      const b = K.brutus; const pb = fig(b, 300, 760, 1.05, -1, 0.5); idle(b, t, 0.3); POSES.behind(pb); pb.mouth = 'sad'; pb.brow = -0.2; pb.browIn = -0.8; pb.look = [1, 0.3]; pb.headNod = 0.06; draw(b);
      const c = K.caeDict; const p = fig(c, -260, 760, 1.08, 1, 0.5); idle(c, t, 0.3); p.mouth = 'o'; p.open = 0.2; p.brow = 0.9; p.browIn = -1; p.look = [1, 0]; p.armL = [-0.8, -1.2]; p.handL = 'open'; p.tears = smooth(1.2, 2.2, l) * 0.8; draw(c);
    });
    post(ctx, { vignette: 0.75 });
  }, (t) => drawChip(ctx, t, { a: 92.3, b: 94.65, text: 'Marcus Junius Brutus', y: 450 })),
  SH(94.7, 96.95, 'CURIA POMPEIA · 44 v. Chr.', (t, l) => {
    setTone('#6a2a3a', 0.3, '#100408'); camLerp(cam(), [0, 300, 1.4], [0, 340, 1.6], ease(l / 2.25), t, 0.2);
    curia(t, { dark: 0.85 });
    L(1, () => {
      // umgestürzter Amtsstuhl, Lorbeerkranz am Boden
      ctx.save(); ctx.translate(-160, 720); ctx.rotate(-1.35); R.sella(ctx, 0, 0, 0.9, { cushion: '#6a2a72' }); ctx.restore();
      laurelOnFloor(140, 730, 1.1);
      cel(ctx, blob([-60, 760, 40, 720, 220, 730, 320, 760, 200, 790, 0, 790]), '#6a2a72', { lw: 4, off: 5 });
    });
    post(ctx, { vignette: 0.8, fade: smooth(1.6, 2.25, l) * 0.6, rays: { x: 540, y: 0, angle: 1.57, spread: 0.3, n: 3, a: 0.2, t } });
  }, (t) => drawChip(ctx, t, { a: 94.9, b: 96.9, text: 'Caesar wird 55 Jahre alt', y: 450 })),
  SH(96.95, 100.7, 'RÖMISCHES REICH · 44 – 31 v. Chr.', (t, l) => {
    const k = ease(l / 3.7); const [x0, y0] = MAP.xy(14, 42), [x1, y1] = MAP.xy(20, 40);
    setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(0.75, 0.82, k), 0, t, 0.25);
    MAP.draw(ctx, cam(), t, { seas: [['MARE NOSTRUM', 17, 35.5, 1], ['ADRIA', 15.5, 43.2, 0.7]], lands: [['ITALIEN', 13.6, 42.6, 0.7], ['GRIECHENLAND', 22, 40.2, 0.7]],
      arrows: [{ pts: [[12.5, 41.9], [16, 41.3], [20, 41.0], [24.3, 41.0]], a: 98.0, b: 99.2, w: 14, color: '#c4202e' }, { pts: [[12.5, 41.9], [15.5, 40.0], [18.5, 39.2], [20.7, 38.95]], a: 99.0, b: 100.2, w: 14, color: '#c4202e' }],
      pins: [{ lon: 24.28, lat: 41.01, text: 'PHILIPPI 42', a: 98.6, s: 0.95, size: 38 }, { lon: 20.74, lat: 38.95, text: 'ACTIUM 31', a: 99.6, s: 0.95, size: 38, side: 'l' }] });
    post(ctx, { vignette: 0.3 });
  }, (t) => drawDateCard(ctx, t, { a: 97.05, b: 100.65, place: 'Neuer Bürgerkrieg', date: '44 – 31 v. Chr.' })),
  SH(100.7, 104.4, 'ROM · 27 v. Chr.', (t, l) => {
    setTone('#ffe0a8', 0.06); camLerp(cam(), [0, 120, 1.0], [0, 40, 1.15], ease(l / 3.7), t, 0.4);
    romeCity(t, { y: 640 });
    L(0.85, () => BG.crowdFar(ctx, -1400, 1400, 640, t, { color: '#6a5070', rows: 3, seed: 8, scale: 0.9, hats: false, cheer: 1 }));
    L(1, () => {
      R.vexillum(ctx, -420, 720, 1.0, t, { seed: 3 }); R.vexillum(ctx, 420, 720, 1.0, t, { seed: 5 });
      const o = K.octavian; o.hat = l > 1.4 ? 'laurel' : null; const p = fig(o, 0, 730, 1.12, 1, 0.15); idle(o, t, 0.5); if (l > 1.4) { POSES.wave(p, t, 1); p.mouth = 'smile'; } else { p.mouth = 'neutral'; } p.brow = 0.2; draw(o);
      if (l > 1.4) sparkles(t, 102.1, 540, 420, 20, 260);
    });
    post(ctx, { vignette: 0.35, rays: { x: 540, y: -100, angle: 1.57, spread: 0.8, n: 6, a: 0.12, t } });
  }, (t) => { drawDateCard(ctx, t, { a: 100.8, b: 104.35, place: 'Augustus', date: '27 v. Chr.' }); drawChip(ctx, t, { a: 101.4, b: 104.35, text: 'Octavian – Großneffe, per Testament adoptiert', y: 450, size: 30 }); }),
  SH(104.4, 108.25, 'VERMÄCHTNIS', (t, l) => {
    setTone('#ffffff', 0); setCam(cam(), 0, 0, 1, 0, t, 0.2);
    ctx.fillStyle = '#1a2746'; ctx.fillRect(0, 0, W, H);
    L(1, () => {
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const word = (txt, y, a, col, size = 170) => { const k = backOut((t - a) / 0.45); if (t < a) return; ctx.save(); ctx.translate(0, y); ctx.scale(k, k); ctx.font = `${size}px Anton`; ctx.lineWidth = 18; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0a0f1c'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
      word('CAESAR', -520, 104.5, '#ffffff', 190);
      if (t > 105.6) { ctx.save(); ctx.globalAlpha = clamp((t - 105.6) / 0.3); ctx.fillStyle = C.gold; for (const [x, y] of [[-230, -350], [230, -350]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(x < 0 ? 0.5 : -0.5); ctx.fillRect(-8, -50, 16, 80); ctx.beginPath(); ctx.moveTo(-30, 30); ctx.lineTo(30, 30); ctx.lineTo(0, 70); ctx.closePath(); ctx.fill(); ctx.restore(); } ctx.restore(); }
      ctx.save(); ctx.translate(-250, 0); word('KAISER', -140, 106.3, C.gold, 140); ctx.restore();
      ctx.save(); ctx.translate(250, 0); word('ZAR', -140, 107.3, C.gold, 140); ctx.restore();
      if (t > 106.4) { ctx.save(); ctx.globalAlpha = clamp((t - 106.4) / 0.3); ctx.font = '600 40px Montserrat'; ctx.fillStyle = '#b8c4de'; ctx.fillText('deutsch', -250, -10); if (t > 107.3) ctx.fillText('russisch', 250, -10); ctx.restore(); }
    });
    post(ctx, { vignette: 0.4 });
  }),
  SH(108.25, 113.35, 'LONDON · 1599', (t, l) => {
    setTone('#ffd8a0', 0.08); camLerp(cam(), [0, 160, 1.0], [0, 120, 1.12], ease(l / 5), t, 0.3);
    screenSky(['#1a1218', '#2a1a20']);
    L(0.5, () => { BG.rect(ctx, -2400, -2000, 4800, 2800, tc('#3a2a24')); for (let x = -2200; x < 2400; x += 300) cel(ctx, rr(x, -2000, 40, 2800, 2), '#5a3e2a', { lw: 4, off: 4 }); });
    L(1, () => {
      // Bühne mit Vorhang
      cel(ctx, rr(-900, 620, 1800, 120, 4), '#7a5232', { lw: 5, off: 5 });
      const open = ease(l / 1.2); for (const s of [-1, 1]) { cel(ctx, P((q) => { const x0 = s * 900, x1 = s * lerp(40, 520, open); q.moveTo(x0, -700); q.lineTo(x1, -700); q.quadraticCurveTo(x1 + s * 60, 0, x1 + s * 20, 620); q.lineTo(x0, 620); q.closePath(); }), '#8e1c2a', { lw: 5, off: 10 }); }
      cel(ctx, rr(-940, -560, 1880, 110, 8), '#8e1c2a', { lw: 5, off: 6 }); ctx.fillStyle = tc('#e2b24a'); ctx.font = '700 52px Oswald'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('THE TRAGEDY OF JULIUS CAESAR', 0, -505);
      if (open > 0.3) { const a = K.cae; const p = fig(a, 0, 640, 1.0, 1, 0.2); idle(a, t, 0.6); p.armL = [-1.5, -0.6]; p.armR = [-1.9, 0.2]; p.handL = p.handR = 'open'; p.mouth = 'open'; p.open = 0.3 + 0.3 * Math.abs(Math.sin(t * 6)); p.brow = 0.8; p.browIn = -0.8; p.lean = -0.1; draw(a); }
      speech(300, -260, 'Et tu, Brute?', clamp((t - 109.4) / 0.4), { size: 60, tail: 'l' });
      BG.crowdFar(ctx, -1100, 1100, 1000, t, { color: '#1a1014', rows: 2, seed: 9, scale: 1.4, hats: false });
    });
    post(ctx, { vignette: 0.55, glow: { x: 540, y: 800, r: 700, color: '#ffe0a0', a: 0.3 } });
  }, (t) => { drawStamp(ctx, t, { a: 111.3, b: 113.3, text: 'MYTHOS', y: 1530, size: 100 }); drawChip(ctx, t, { a: 109.0, b: 113.3, text: 'William Shakespeare: „Julius Caesar“ (1599)', y: 450, size: 30 }); }),
  SH(113.35, 116.9, 'QUELLEN', (t, l) => {
    setTone('#ffd8a0', 0.06); camLerp(cam(), [0, 200, 1.2], [0, 220, 1.3], ease(l / 3.5), t, 0.2);
    screenSky(['#2a1e1a', '#3a2a22']);
    L(1, () => {
      ground(560, '#5a3e2a', '#3a2818');
      R.scroll(ctx, -200, 380, 420, 520, { text: 'SUETON\nCaesar 82', size: 44, lines: 8, rot: -0.08 });
      R.scroll(ctx, 230, 420, 380, 480, { text: 'PLUTARCH\nCaesar 66', size: 44, lines: 8, rot: 0.07 });
      BG.candle(ctx, 470, 560, 1.0, t, 2);
    });
    BG.dust(ctx, t, { n: 40 }); post(ctx, { vignette: 0.55, glow: { x: 900, y: 900, r: 800, color: '#ffd090', a: 0.25 } });
  }, (t) => drawChip(ctx, t, { a: 113.5, b: 116.85, text: 'Sueton erwähnt auch das Gerücht, er habe gesagt:\n„Auch du, mein Kind?“ (griechisch)', y: 460, size: 28 })),
];

// Gallien (Gallia comata, ohne die römische Provinz im Süden) und Italien – stark vereinfacht
const GAUL = [[-6, 43.4], [-1.6, 43.3], [1.4, 43.6], [2.5, 44.3], [4.0, 45.0], [5.5, 45.8], [6.1, 46.2], [7.6, 47.6], [8.3, 49.0], [7.6, 50.4], [6.8, 51.5], [4.4, 52.4], [2, 52.5], [-6, 49]];
const ITALY = [[7.6, 44.2], [12.4, 44.12], [14, 44], [19, 40.6], [19, 37], [15, 36], [12, 37], [8, 38.5], [7.2, 43.8]];

// ------------------------------------------------------------ Rendern
export function renderFrame(t, type = 'image/jpeg') {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const tt = Math.min(t, END - 0.001);
  const sh = shots.find((s) => tt >= s.a && tt < s.b) || shots[shots.length - 1];
  setTone('#ffffff', 0); setLight(-0.55, -0.83);
  ctx.save(); sh.draw(tt, tt - sh.a); ctx.restore();
  setTone('#ffffff', 0);
  if (t >= END) { drawEndCard(ctx, t, { a: END, next: 'FOLGE 3' }); return E.out.toDataURL(type, 0.92); }
  drawHeader(ctx, t, { name: 'CAESAR', place: sh.place.toUpperCase(), a: sh.a });
  if (sh.over) sh.over(t);
  drawSubtitles(ctx, chunks, t);
  return E.out.toDataURL(type, 0.92);
}
export function renderCover() {
  const t = 7.4; const sh = shots.find((s) => t >= s.a && t < s.b); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save(); sh.draw(t, t - sh.a); ctx.restore(); setTone('#ffffff', 0);
  drawHeader(ctx, t, { name: 'CAESAR', place: 'FOLGE 2' });
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = '190px Anton'; ctx.lineWidth = 22; ctx.strokeStyle = C.stroke; ctx.strokeText('CAESAR', CX, 520); ctx.fillStyle = '#fff'; ctx.fillText('CAESAR', CX, 520);
  ctx.font = '700 70px Oswald'; ctx.lineWidth = 12; ctx.strokeText('VERRATEN VON', CX, 665); ctx.fillStyle = C.gold; ctx.fillText('VERRATEN VON', CX, 665);
  ctx.strokeText('SEINEN FREUNDEN', CX, 750); ctx.fillText('SEINEN FREUNDEN', CX, 750); ctx.restore();
  return E.out.toDataURL('image/png');
}
export function renderSheet() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); setTone('#ffffff', 0); ctx.fillStyle = '#f1e8d4'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = INK; ctx.font = '64px Anton'; ctx.textAlign = 'center'; ctx.fillText('MACHT & FALL – FIGUREN FOLGE 2', W / 2, 90);
  const list = [[K.caeKid, 'Caesar, Kind'], [K.caeYoung, 'Caesar, 25'], [K.cae, 'Caesar, Konsul'], [K.caeGen, 'Caesar, Feldherr'], [K.caeDict, 'Caesar, Diktator'], [K.aurelia, 'Aurelia (Mutter)'], [K.sulla, 'Sulla'], [K.pompeius, 'Pompeius'], [K.crassus, 'Crassus'], [K.verc, 'Vercingetorix'], [K.cleo, 'Kleopatra'], [K.brutus, 'Brutus'], [K.octavian, 'Octavian'], [X.leg[0], 'Legionär'], [X.sen[1], 'Senator'], [X.pir[1], 'Pirat']];
  K.caeDict.hat = 'laurel'; K.octavian.hat = null;
  list.forEach(([c], i) => { const p = resetPose(c); p.x = 140 + (i % 4) * 265; p.y = 500 + Math.floor(i / 4) * 440; p.s = 0.55; p.turn = 0.35; p.dir = 1; drawChar(ctx, c); });
  list.forEach(([c, name], i) => { const x = 140 + (i % 4) * 265, y = 500 + Math.floor(i / 4) * 440 + 62; ctx.font = '700 28px Oswald'; const w = ctx.measureText(name).width + 24; ctx.fillStyle = 'rgba(244,234,214,0.92)'; ctx.fillRect(x - w / 2, y - 30, w, 40); ctx.fillStyle = INK; ctx.fillText(name, x, y); });
  return E.out.toDataURL('image/png');
}

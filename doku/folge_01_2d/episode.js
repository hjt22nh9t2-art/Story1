// MACHT & FALL (2D-Zeichentrick) – Folge 1: Napoleon Bonaparte
import { createEngine, loadFonts, buildChunks, drawSubtitles, drawHeader, drawDateCard, drawChip, drawStat, drawStamp, drawNameTitle, drawTimeline, drawEndCard, C, CX, layer, setCam, camLerp, post, lightRays, setTone, setLight } from '/assets2d/engine2d.js';
import { makeCast, extra } from '/assets2d/cast.js';
import { drawChar, resetPose, POSES, idle, walk, talk, drawCrown, drawBaby, blinkAt, hat as drawHat } from '/assets2d/rig.js';
import * as BG from '/assets2d/bg.js';
import { createMap2d } from '/assets2d/map2d.js';
import { INK, cel, P, ell, rr, poly, blob, line, curve, mix, rgba, tc, clamp, lerp, ease, easeOut, easeIn, backOut, smooth, wob, rng, noise1, W, H } from '/assets2d/toon.js';

export const DURATION = 123.5;
const END = 119.65;
const YEARS = [1769, 1789, 1799, 1804, 1812, 1815, 1821];
let E, ctx, chunks, K, MAP, X = {};
const TAU = Math.PI * 2;

export async function init() {
  await loadFonts();
  const timing = await (await fetch('/folge_01_2d/timing.json')).json();
  chunks = buildChunks(timing.woerter);
  E = createEngine(); ctx = E.ctx; K = makeCast(); MAP = await createMap2d();
  X.cadets = [1, 2, 4].map((i) => extra('cadet', i));
  X.cadetsFar = [5, 6, 7, 8, 9].map((i) => extra('cadet', i));
  X.crowd = [0, 1, 2, 3, 4, 5, 6].map((i) => extra('crowd', i));
  X.dep = [0, 1, 2, 3, 4, 5].map((i) => extra('deputy', i));
  X.gren = [1, 2, 3].map((i) => extra('grenadier', i));
  X.sold = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => extra('soldier', i));
  X.brit = [0, 1, 2, 3, 4, 5].map((i) => extra('british', i));
}

// ------------------------------------------------------------ Helfer
const cam = () => E.cam;
const L = (p, fn) => layer(ctx, E.cam, p, fn);
function fig(c, x, y, s, dir = 1, turn = 0.35) { const p = resetPose(c); p.x = x; p.y = y; p.s = s; p.dir = dir; p.turn = turn; return p; }
const draw = (c) => drawChar(ctx, c);
const screenSky = (stops) => BG.sky(ctx, 0, 0, W, H, stops);
function gulls(t, n = 4, seed = 1) { const r = rng(seed); ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = ((r() * W + t * (60 + r() * 50)) % (W + 200)) - 100, y = 300 + r() * 500 + Math.sin(t * 1.5 + i) * 30, s = 14 + r() * 10, f = Math.sin(t * 8 + i * 2) * 0.5; ctx.beginPath(); ctx.moveTo(x - s, y - s * f); ctx.quadraticCurveTo(x - s * 0.5, y - s * 0.6, x, y); ctx.quadraticCurveTo(x + s * 0.5, y - s * 0.6, x + s, y - s * f); ctx.stroke(); } ctx.restore(); }
function sparkles(t, t0, x, y, n = 26, spread = 420, color = '#ffd76a') {
  const k = t - t0; if (k < 0 || k > 1.6) return; const r = rng(Math.round(t0 * 100));
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) { const a = r() * TAU, d = easeOut(k / 1.2) * spread * (0.4 + r() * 0.6), s = (8 + r() * 10) * (1 - k / 1.6); const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + k * k * 120; ctx.fillStyle = color; ctx.beginPath(); for (let j = 0; j < 8; j++) { const rr2 = j % 2 ? s * 0.35 : s; const aa = j / 8 * TAU + k * 3; ctx.lineTo(px + Math.cos(aa) * rr2, py + Math.sin(aa) * rr2); } ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function sunburst(t, c1 = '#2f63c9', c2 = '#2453b0', cx = W / 2, cy = 820) {
  ctx.fillStyle = c2; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.05); ctx.fillStyle = c1;
  for (let i = 0; i < 20; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2600, (i / 20) * TAU, (i / 20 + 0.025) * TAU); ctx.closePath(); ctx.fill(); }
  ctx.restore(); const g = ctx.createRadialGradient(cx, cy, 50, cx, cy, 1100); g.addColorStop(0, 'rgba(255,240,200,0.35)'); g.addColorStop(1, 'rgba(10,20,60,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function ground(y, c1, c2, x0 = -4000, x1 = 4000) { const g = ctx.createLinearGradient(0, y, 0, y + 900); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(x0, y, x1 - x0, 3000); }
function cobbles(y0, y1, x0, x1, c = '#7a6a5e', seed = 3) { const r = rng(seed); ctx.save(); ctx.strokeStyle = rgba(INK, 0.22); ctx.lineWidth = 3; for (let y = y0; y < y1; y += 26 + (y - y0) * 0.05) { const h = 26 + (y - y0) * 0.05; for (let x = x0 + (Math.round(y) % 2) * 20; x < x1; x += 44 + h) { ctx.beginPath(); ctx.ellipse(x + r() * 6, y + h / 2, (40 + h) / 2 - 3, h / 2 - 3, 0, 0, TAU); ctx.stroke(); } } ctx.restore(); }
function grassTufts(y, x0, x1, t, seed = 4, color = '#3f7a3a') { const r = rng(seed); ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (let i = 0; i < (x1 - x0) / 40; i++) { const x = x0 + r() * (x1 - x0), yy = y + r() * 300, s = 10 + r() * 14, w = Math.sin(t * 2 + x * 0.01) * 4; ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x - 4 + w, yy - s, x - 8 + w * 1.5, yy - s * 1.6); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + 4 + w, yy - s, x + 6 + w * 1.5, yy - s * 1.8); ctx.stroke(); } ctx.restore(); }
function throne(x, y, s, col = '#9c1628') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); cel(ctx, rr(-120, -560, 240, 470, [90, 90, 10, 10]), '#d9a434', { lw: 5, off: 8, hi: 0.3 }); cel(ctx, rr(-92, -520, 184, 420, [70, 70, 8, 8]), col, { lw: 4.5, off: 8 }); cel(ctx, rr(-140, -150, 280, 60, 12), '#d9a434', { lw: 5, off: 5 }); cel(ctx, rr(-120, -110, 240, 40, 10), col, { lw: 4, off: 4 }); for (const lx of [-120, 100]) cel(ctx, rr(lx, -90, 20, 90, 4), '#b98a2a', { lw: 4, off: 3 }); ctx.restore(); }
function cushion(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); cel(ctx, rr(-60, -200, 120, 200, 6), '#e2d8c4', { lw: 4.5, off: 6 }); cel(ctx, blob([-90, -200, 0, -228, 90, -200, 70, -186, 0, -176, -70, -186]), '#9c1628', { lw: 4.5, off: 5 }); for (const sx of [-1, 1]) cel(ctx, ell(sx * 90, -196, 10, 12), '#e2b24a', { lw: 3, off: 2 }); ctx.restore(); }
// Kathedrale (Notre-Dame), mehrere Ebenen
function cathedral(t, { wide = false } = {}) {
  screenSky(['#3a2a3a', '#5a4448']);
  L(0.35, () => {
    BG.sky(ctx, -2400, -2600, 4800, 3400, ['#5a4a52', '#b8a48a', '#cdb894']);
    for (let i = -3; i <= 3; i++) { ctx.strokeStyle = rgba('#6a5a50', 0.5); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(i * 300, -1900); ctx.quadraticCurveTo(i * 300 + 150, -1300, i * 300 + 300, -1900); ctx.stroke(); }
    BG.roseWindow(ctx, 0, -760, 230, t);
    for (const x of [-560, 560]) BG.gothicWindow(ctx, x, -150, 150, 520, x);
    for (const x of [-1100, 1100]) BG.gothicWindow(ctx, x, -150, 150, 520, x + 7);
  });
  L(0.6, () => {
    // Altar mit Stufen
    for (let i = 0; i < 3; i++) cel(ctx, rr(-560 + i * 50, 380 + i * 50 - 150, 1120 - i * 100, 60, 4), '#cbbd9f', { lw: 4.5, off: 5 });
    cel(ctx, rr(-260, -10, 520, 230, 6), '#efe6d2', { lw: 5, off: 8 }); cel(ctx, rr(-270, -20, 540, 40, 6), '#e2b24a', { lw: 4.5, off: 4, hi: 0.3 });
    cel(ctx, rr(-14, -300, 28, 280, 4), '#e2b24a', { lw: 4, off: 3, hi: 0.3 }); cel(ctx, rr(-80, -240, 160, 26, 4), '#e2b24a', { lw: 4, off: 3, hi: 0.3 });
    for (const x of [-210, -130, 130, 210]) BG.candle(ctx, x, -20, 0.8, t, x);
    for (const x of [-480, 480]) { cel(ctx, rr(x - 10, -120, 20, 500, 4), '#c9a24a', { lw: 4, off: 3 }); BG.candle(ctx, x, -120, 1.1, t, x); }
  });
  L(0.85, () => {
    BG.crowdFar(ctx, -1500, -420, 520, t, { color: '#4a3a52', rows: 3, seed: 3, scale: 0.9, hats: false });
    BG.crowdFar(ctx, 420, 1500, 520, t, { color: '#4a3a52', rows: 3, seed: 4, scale: 0.9, hats: false });
    for (const x of [-860, -520, 520, 860]) BG.pillar(ctx, x, 640, 150, 2600, '#d4c6aa');
    for (const x of [-860, 520]) { ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillStyle = tc('#d4c6aa'); }
  });
  L(1, () => {
    ground(560, '#7a6a5c', '#4e4440'); cobbles(560, 1500, -2000, 2000, '#000', 5);
    cel(ctx, poly([-170, 560, 170, 560, 520, 2200, -520, 2200]), '#a3202c', { lw: 5, off: 0, shade: 0 }); line(ctx, [-150, 560, -470, 2200], { lw: 8, color: tc('#e2b24a') }); line(ctx, [150, 560, 470, 2200], { lw: 8, color: tc('#e2b24a') });
  });
}

// ------------------------------------------------------------ Einstellungen
const shots = [
  // ===== HOOK
  { a: 0, b: 3.0, place: 'NOTRE-DAME · 1804', draw(t, l) {
      setTone('#ffcf8a', 0.08); camLerp(cam(), [0, 120, 1.0], [0, 20, 1.28], ease(l / 3), t, 0.6);
      cathedral(t);
      L(1, () => {
        throne(-360, 600, 0.85); const pp = fig(K.pope, -360, 560, 0.82, 1, 0.55); POSES.sit(pp); pp.armL = [-0.6, -1.2]; pp.armR = [0.2, 0.6]; pp.mouth = l > 0.9 ? 'o' : 'neutral'; pp.brow = l > 0.9 ? 0.9 : 0; pp.look = [0.6, -0.6]; idle(K.pope, t, 0.5); draw(K.pope);
        const n = K.napEmp; const p = fig(n, 30, 660, 1.16, 1, 0.12); idle(n, t, 0.6);
        const up = ease((l - 0.15) / 1.0), down = ease((l - 2.05) / 0.6);
        POSES.crown(p, up); p.reach = 1 + 0.42 * up - 0.3 * down; p.mouth = l > 2.4 ? 'smirk' : 'neutral'; p.brow = 0.2 - down * 0.3; p.look = [0, -0.8 + down * 0.8]; p.headTilt = -0.04;
        p.hatOn = true; n.hat = 'laurel'; draw(n);
        crownInHands(n, 1.0);
        const headTop = 660 - 586 * 1.16;
        if (l > 2.65) sparkles(t, 2.65, 40, headTop - 20, 18, 260);
      });
      post(ctx, { vignette: 0.5, rays: { x: 540, y: 380, angle: 1.55, spread: 0.9, n: 7, a: 0.16, t }, flash: Math.max(0, 1 - l / 0.25) * 0.8 });
    } },
  { a: 3.0, b: 7.05, place: 'ST. HELENA · 1821', draw(t, l) {
      setTone('#cfe0f0', 0.06); const k = ease((l - 0.25) / 3.6);
      setCam(cam(), lerp(300, 40, k), lerp(-100, -260, k), lerp(3.2, 0.42, Math.pow(k, 0.8)), 0, t, 0.5);
      screenSky(['#7fa9cf', '#cfe1ea']);
      L(0.08, () => BG.clouds(ctx, t, [[-700, -1300, 2.2, 10], [600, -1500, 2.8, 8], [-100, -1800, 2.0, 12], [1400, -1150, 2.4, 9]], {}));
      L(1, () => {
        BG.sea(ctx, -7000, 7000, -300, t, { top: '#4f9cc4', deep: '#1d4f7c' });
        // Insel mit Klippen
        const isl = blob([-680, 40, -520, -120, -200, -170, 120, -150, 420, -70, 700, 10, 640, 140, 300, 220, -200, 230, -600, 160]);
        BG.foam(ctx, [-700, 60, -560, 180, -200, 250, 300, 240, 660, 150, 720, 10], t);
        cel(ctx, isl, '#7a5a42', { lw: 5, off: 16 });
        const top = blob([-640, 10, -500, -150, -200, -200, 120, -180, 420, -100, 660, -10, 560, 40, 200, 70, -200, 80, -560, 60]);
        cel(ctx, top, '#5f9a48', { lw: 5, off: 12 }); grassTufts(-150, -500, 500, t, 9, '#3f7a34');
        BG.house(ctx, -260, -120, 170, 60, { wall: '#efe3c8', roof: '#8a8a8a', roofH: 28, floors: 1, cols: 3, shutters: '#5a7a5a', chimney: false, door: true, lw: 3 });
        for (const [x, y] of [[-420, -120], [-80, -150], [80, -120]]) { cel(ctx, ell(x, y - 40, 34, 40), '#3f7a34', { lw: 3, off: 5 }); cel(ctx, rr(x - 5, y - 10, 10, 20, 2), '#5a3a2a', { lw: 2.5, off: 1 }); }
        const n = K.napOld; const p = fig(n, 330, -70, 0.22, -1, 0.75); idle(n, t, 0.6); POSES.behind(p); p.mouth = 'sad'; p.brow = 0.2; p.browIn = -0.4; p.look = [0.6, 0]; p.sway = Math.sin(t * 2.2) * 4; draw(n);
      });
      gulls(t, 3, 4);
      post(ctx, { vignette: 0.42 });
    } },
  { a: 7.05, b: 9.15, place: '1769 – 1821', draw(t, l) {
      setTone('#ffffff', 0); setCam(cam(), 0, 0, 1 + l * 0.03, 0, t, 0.3);
      sunburst(t);
      L(1, () => { const n = K.nap; const p = fig(n, 0, 760, 1.3, 1, lerp(0.75, 0.12, ease(l / 0.6))); idle(n, t, 0.5); POSES.vest(p); p.mouth = l > 0.5 ? 'smirk' : 'neutral'; p.brow = 0.25; p.look = [-0.2 + ease(l / 0.6) * 0.2, 0]; draw(n); });
      post(ctx, { vignette: 0.35, flash: Math.max(0, 1 - l / 0.25) * 0.7 });
    }, over(t) { drawNameTitle(ctx, t, { a: 7.1, b: 9.15, first: 'NAPOLEON', last: 'BONAPARTE', sub: '1769 – 1821', y: 420 }); } },

  // ===== HERKUNFT
  { a: 9.15, b: 12.3, place: 'MITTELMEER · 1769', map: true, draw(t, l) {
      const k = ease((l - 0.2) / 2.6); const [x0, y0] = MAP.xy(6, 43.5), [x1, y1] = MAP.xy(9.05, 42.1);
      setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(0.9, 4.2, k), 0, t, 0.25);
      MAP.draw(ctx, cam(), t, { pins: [{ lon: 9.0, lat: 42.15, text: 'KORSIKA', a: 10.1, s: 1.1, side: 'l' }] });
      post(ctx, { vignette: 0.3 });
    }, over(t) { drawDateCard(ctx, t, { a: 9.3, b: 12.3, place: 'Korsika', date: '1769' }); } },
  { a: 12.3, b: 14.65, place: 'KORSIKA · 1768/69', map: true, draw(t, l) {
      const [x0, y0] = MAP.xy(8.9, 43.5), [x1, y1] = MAP.xy(8.9, 43.2); const k = ease(l / 2.3);
      setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(2.4, 2.15, k), 0, t, 0.25);
      MAP.draw(ctx, cam(), t, { pins: [{ lon: 8.93, lat: 44.41, text: 'GENUA', a: 12.4 }, { lon: 8.74, lat: 41.92, text: 'AJACCIO', a: 13.9, side: 'r' }], arrows: [{ pts: [[8.93, 44.3], [9.2, 43.6], [9.1, 42.9]], a: 12.6, b: 13.8, color: '#e3392f', w: 16 }] });
      post(ctx, { vignette: 0.3 });
    }, over(t) { drawChip(ctx, t, { a: 12.5, b: 14.65, text: '1768: Genua tritt Korsika\nan Frankreich ab', y: 440 }); } },
  { a: 14.65, b: 17.65, place: 'AJACCIO · 1769', draw(t, l) {
      setTone('#ffd9a0', 0.07); setLight(-0.4, -0.9); camLerp(cam(), [0, 40, 1.0], [-40, 60, 1.12], ease(l / 3), t, 0.5);
      screenSky(['#6fb0dc', '#d9eef5']);
      L(0.12, () => { BG.clouds(ctx, t, [[-500, -700, 1.2, 6], [420, -820, 1.5, 5]], {}); BG.hills(ctx, -1400, 1400, -80, 300, '#8aa4b8', 3, { freq: 0.003 }); BG.hills(ctx, -1400, 1400, -30, 160, '#7a9a8a', 5, { freq: 0.005 }); });
      L(0.3, () => { BG.sea(ctx, -1500, 1500, 20, t, { top: '#4fb0d0', deep: '#2a7aa8' }); BG.ship(ctx, 220, 70, 0.32, t, { flagKind: 'fr', seed: 2 }); });
      L(0.6, () => {
        BG.house(ctx, -640, 560, 420, 760, { wall: '#efcf9a', roof: '#c4583a', floors: 4, cols: 2, shutters: '#3d7a6a', balcony: true });
        BG.house(ctx, 640, 560, 420, 820, { wall: '#e9b98a', roof: '#b84a32', floors: 4, cols: 2, shutters: '#4a6a9a', balcony: true });
        // Wäscheleine
        ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-430, -60); ctx.quadraticCurveTo(0, 20, 430, -60); ctx.stroke();
        [['#f4f1e8', -260], ['#c84a4a', -120], ['#4a7ac8', 40], ['#f4f1e8', 190]].forEach(([c, x], i) => { const y = -40 + Math.abs(x) * -0.07 + 34; const sw = Math.sin(t * 3 + i) * 0.08; ctx.save(); ctx.translate(x, y); ctx.rotate(sw); cel(ctx, rr(-34, 0, 68, 80 + (i % 2) * 20, 6), c, { lw: 3.5, off: 4 }); ctx.restore(); });
      });
      L(1, () => {
        ground(560, '#c9b08a', '#a08664'); cobbles(560, 1400, -1600, 1600, '#000', 7);
        const lt = K.letizia; const p = fig(lt, -150, 640, 1.02, 1, 0.45); idle(lt, t, 0.6); p.armL = [0.35, -1.75]; p.armR = [-0.2, 1.6]; p.handR = 'open'; p.mouth = 'smile'; p.look = [0.7, 0.6]; p.headTilt = 0.1;
        p.holdL = (c, ang) => { c.rotate(-ang); c.translate(46, -30); drawBaby(c, t, 1.05); }; draw(lt);
        const ca = K.carlo; const q = fig(ca, 230, 650, 1.02, -1, 0.5); idle(ca, t, 0.7); talk(ca, t, l > 0.6 && l < 2.4 ? 0.8 : 0); q.mouth = 'smile'; q.armL = [-1.2, -0.8]; q.handL = 'open'; q.look = [0.6, 0.3]; q.headTilt = -0.06; draw(ca);
      });
      gulls(t, 2, 7); post(ctx, { vignette: 0.38, glow: { x: 300, y: 300, r: 900, color: '#ffe2a8', a: 0.25 } });
    }, over(t) { drawDateCard(ctx, t, { a: 14.75, b: 17.6, place: 'Ajaccio', date: '15.08.1769' }); } },
  { a: 17.65, b: 21.15, place: 'BRIENNE · 1779', draw(t, l) {
      setTone('#e8eef5', 0.04); setLight(-0.55, -0.83); camLerp(cam(), [-160, 40, 1.0], [40, 40, 1.06], ease(l / 3.5), t, 0.5);
      screenSky(['#8db8dc', '#e3eef3']);
      L(0.1, () => BG.clouds(ctx, t, [[-400, -760, 1.4, 6], [500, -900, 1.8, 4]], {}));
      L(0.45, () => {
        BG.hills(ctx, -1800, 1800, 220, 120, '#8fb07a', 8);
        BG.house(ctx, 0, 440, 1500, 640, { wall: '#efe2c4', roof: '#5a6474', roofH: 150, floors: 3, cols: 9, shutters: '#3a4a6a', sign: { text: 'ÉCOLE MILITAIRE DE BRIENNE', size: 30 }, chimney: true });
        BG.flag(ctx, 560, 100, 120, 80, 'royal', t, { pole: 330 });
      });
      L(0.7, () => { X.cadetsFar.forEach((c, i) => { const p = fig(c, -260 + i * 150, 520, 0.5, i % 2 ? -1 : 1, 0.3); idle(c, t, 0.5); POSES.behind(p); draw(c); }); });
      L(1, () => {
        ground(560, '#d8c49a', '#b49a74'); const r = rng(5); ctx.fillStyle = rgba('#8a7458', 0.5); for (let i = 0; i < 200; i++) { ctx.beginPath(); ctx.arc(-2000 + r() * 4000, 570 + r() * 900, 3 + r() * 4, 0, TAU); ctx.fill(); }
        const ca = K.carlo; const q = fig(ca, -470, 640, 1.0, 1, 0.45); idle(ca, t, 0.6); POSES.wave(q, t, l > 0.8 ? 1 : 0); q.mouth = 'smile'; q.look = [0.7, 0.4]; draw(ca);
        const k = K.napKid; const p = fig(k, -330 + l * 125, 650, 1.05, 1, 0.75); walk(k, l / 0.54, 0.8); p.mouth = l > 1.6 ? 'wavy' : 'neutral'; p.brow = 0.35; p.browIn = -0.3; p.look = [0.5, -0.5]; p.armR = [p.armR[0] * 0.3, 0.1]; p.handR = 'fist'; p.holdR = (c, ang) => { c.rotate(-ang); BG.suitcase(c, 0.9); }; draw(k);
      });
      post(ctx, { vignette: 0.36 });
    }, over(t) { drawDateCard(ctx, t, { a: 17.75, b: 21.1, place: 'Brienne', date: '1779' }); drawChip(ctx, t, { a: 18.4, b: 21.1, text: 'Napoleon ist 9 Jahre alt', y: 440 }); } },
  { a: 21.15, b: 24.75, place: 'BRIENNE · 1780', draw(t, l) {
      setTone('#e8eef5', 0.04); camLerp(cam(), [-80, 140, 1.25], [-40, 140, 1.32], ease(l / 3.6), t, 0.5);
      screenSky(['#8db8dc', '#e3eef3']);
      L(0.45, () => { BG.house(ctx, -200, 440, 1700, 640, { wall: '#efe2c4', roof: '#5a6474', roofH: 150, floors: 3, cols: 10, shutters: '#3a4a6a', chimney: false }); BG.tree?.(ctx); });
      L(1, () => {
        ground(560, '#d8c49a', '#b49a74');
        // Bank
        cel(ctx, rr(-470, 500, 380, 30, 6), '#8a5a36', { lw: 4.5, off: 4 }); for (const x of [-450, -130]) cel(ctx, rr(x, 528, 18, 80, 3), '#6a4228', { lw: 4, off: 2 });
        const away = smooth(2.1, 2.5, l);
        const k = K.napKid; const p = fig(k, -290, 640, 1.05, away > 0.5 ? -1 : 1, 0.5); POSES.sit(p); POSES.cross(p); idle(k, t, 0.4); p.mouth = away > 0.5 ? 'sad' : 'frown'; p.brow = away > 0.5 ? 0.3 : -0.5; p.browIn = away > 0.5 ? -0.6 : 0.8; p.look = away > 0.5 ? [0.2, 0.4] : [0.8, 0]; p.headNod = away * 0.08; draw(k);
        X.cadets.forEach((c, i) => { const q = fig(c, 140 + i * 165, 650 + (i % 2) * 12, 1.0, -1, 0.5); idle(c, t, 0.7); talk(c, t + i, 0.9, i); q.mouth = 'laugh'; q.squint = 0.3; q.bob += Math.abs(Math.sin(t * 9 + i)) * 6; if (i === 0) POSES.pointNear(q, 0.85); if (i === 1) { q.armL = [0.6, -2.0]; q.armR = [-0.6, 2.0]; q.handL = q.handR = 'fist'; } if (i === 2) { q.armR = [-0.2, 2.3]; } draw(c); });
      });
      post(ctx, { vignette: 0.4 });
    } },

  // ===== AUFSTIEG
  { a: 24.75, b: 27.85, place: 'PARIS · 1789', draw(t, l) {
      setTone('#ffcf9a', 0.05); camLerp(cam(), [160, 0, 1.0], [-140, 0, 1.05], ease(l / 3.1), t, 0.7);
      screenSky(['#8a9cb8', '#e9c9a0']);
      L(0.15, () => { BG.smoke(ctx, 300, -200, t, { n: 7, color: '#6a5a5a', a: 0.35, s: 1.5 }); });
      L(0.3, () => {
        const bc = '#7a7478';
        cel(ctx, rr(-420, -320, 840, 760, 4), bc, { lw: 5, off: 14 }); for (const x of [-420, -140, 140, 420]) { cel(ctx, rr(x - 90, -420, 180, 860, [10, 10, 0, 0]), mix(bc, '#000', 0.05), { lw: 5, off: 14 }); for (let i = 0; i < 6; i++) cel(ctx, rr(x - 90 + i * 30, -450, 20, 34, 2), bc, { lw: 3.5, off: 3 }); cel(ctx, rr(x - 14, -300, 28, 60, [14, 14, 2, 2]), '#1d1b22', { lw: 3, off: 2, shade: 0 }); }
        ctx.fillStyle = 'rgba(40,30,40,0.18)'; for (let y = -300; y < 440; y += 40) for (let x = -500; x < 500; x += 80) ctx.fillRect(x + (y % 80 ? 40 : 0), y, 70, 3);
        BG.flag(ctx, 140, -420, 110, 70, 'fr', t, { pole: 180 });
      });
      L(0.55, () => {
        BG.house(ctx, -780, 520, 460, 900, { wall: '#e9dcc0', roof: '#5a6878', floors: 4, cols: 2, shutters: '#5a6878', balcony: true });
        BG.house(ctx, 780, 520, 460, 960, { wall: '#efe3cc', roof: '#4e5a6a', floors: 4, cols: 2, shutters: '#6a5a4a', balcony: true });
        BG.crowdFar(ctx, -700, 700, 480, t, { color: '#5a4a62', rows: 4, seed: 11, scale: 0.85, flags: 3, cheer: 1 });
      });
      L(1, () => {
        ground(560, '#9a8a78', '#6a5a50'); cobbles(560, 1500, -2000, 2000, '#000', 9);
        [[X.crowd[0], -420, 1], [X.crowd[1], 430, -1], [X.crowd[3], -200, 1]].forEach(([c, x, d], i) => { const p = fig(c, x, 700 + i * 30, 1.12, d, 0.45); idle(c, t, 0.7); POSES.cheer(p, t + i, 1); p.mouth = 'grin'; p.open = 0.5 + 0.3 * Math.sin(t * 7 + i); draw(c); });
      });
      post(ctx, { vignette: 0.4 });
    }, over(t) { drawDateCard(ctx, t, { a: 24.9, b: 27.8, place: 'Paris', date: '1789' }); drawTimeline(ctx, t, { a: 25.1, b: 27.8, years: YEARS, hi: 1789 }); } },
  { a: 27.85, b: 29.65, place: 'PARIS · 1789', draw(t, l) {
      setTone('#ffcf9a', 0.06); camLerp(cam(), [0, 100, 1.15], [0, 60, 1.25], ease(l / 1.8), t, 0.8);
      screenSky(['#9aa6bc', '#f0c898']);
      L(0.4, () => { BG.smoke(ctx, -200, -100, t, { n: 6, color: '#7a6a6a', a: 0.3, s: 1.2 }); BG.crowdFar(ctx, -900, 900, 380, t, { color: '#6a5672', rows: 4, seed: 12, scale: 1.0, flags: 2, cheer: 1 }); });
      L(1, () => {
        ground(620, '#9a8a78', '#6a5a50');
        const fl = X.crowd[2]; const p = fig(fl, 0, 720, 1.25, 1, 0.2); idle(fl, t, 0.6); p.armR = [-2.9, -0.2]; p.armL = [-1.0 + Math.sin(t * 5) * 0.3, -0.6]; p.handL = 'fist'; p.mouth = 'grin'; p.open = 0.6 + 0.3 * Math.sin(t * 6); p.brow = 0.5;
        p.holdR = (c, ang) => { c.rotate(-ang); BG.flag(c, 0, 60, 300, 190, 'fr', t, { pole: 420, wind: 1.4 }); }; draw(fl);
        [[X.crowd[4], -380, 1], [X.crowd[5], 390, -1]].forEach(([c, x, d], i) => { const q = fig(c, x, 760, 1.2, d, 0.5); idle(c, t, 0.7); POSES.cheer(q, t * 1.1 + i, 1); q.mouth = 'grin'; q.open = 0.6; draw(c); });
      });
      post(ctx, { vignette: 0.42 });
    }, over(t) { drawChip(ctx, t, { a: 28.0, b: 29.6, text: 'Französische Revolution', y: 440 }); } },
  { a: 29.65, b: 31.55, place: 'PARIS · 1792', draw(t, l) {
      setTone('#ffb070', 0.06); camLerp(cam(), [0, 160, 1.1], [60, 260, 1.3], ease(l / 1.9), t, 0.5);
      screenSky(['#2a1a24', '#4a2a30']);
      L(0.5, () => {
        BG.rect(ctx, -1400, -1800, 2800, 2400, tc('#5a1c26')); ctx.fillStyle = rgba('#d9a434', 0.35); for (let y = -1600; y < 600; y += 140) for (let x = -1300; x < 1300; x += 140) { ctx.save(); ctx.translate(x + (y / 140 % 2) * 70, y); BG.fleur(ctx, 0.5); ctx.restore(); }
        for (const x of [-560, 560]) { BG.flag(ctx, x, 280, 140, 220, 'royal', t * 0.3, { pole: 640, wind: 0.3, seed: x }); }
        throne(0, 300, 1.0);
      });
      L(1, () => {
        ground(560, '#6a3a2a', '#3a2020'); cobbles(560, 1500, -1500, 1500, '#000', 2);
        cushion(-40, 560, 1.15);
        const f = t - 30.5; let cx = -40, cy = 560 - 1.15 * 228 - 30, rot = 0;
        if (f > -0.35 && f < 0) rot = Math.sin(f * 40) * 0.06 * (1 + f / 0.35);
        if (f >= 0) { const tt = Math.min(f, 0.45); cy = lerp(cy, 640, (tt / 0.45) ** 2); rot = f * 5; cx += f * 220; if (f > 0.45) { const b = f - 0.45; cy = 640 - Math.abs(Math.sin(b * 9)) * 40 * Math.exp(-b * 5); rot = 2.25 + b * 3; cx = -40 + 0.45 * 220 + b * 160; } }
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); drawCrown(ctx, 0.95); ctx.restore();
      });
      post(ctx, { vignette: 0.55, glow: { x: 540, y: 900, r: 700, color: '#ffb050', a: 0.2 } });
    }, over(t) { drawChip(ctx, t, { a: 29.8, b: 31.5, text: '1792: Frankreich wird Republik', y: 440 }); } },
  { a: 31.55, b: 34.0, place: 'TOULON · 1793', draw(t, l) {
      setTone('#ffe0b0', 0.05); camLerp(cam(), [120, 0, 1.0], [-40, 40, 1.08], ease(l / 2.45), t, 0.6);
      screenSky(['#7aa8d0', '#eadcc0']);
      L(0.1, () => BG.clouds(ctx, t, [[-600, -700, 1.4, 5], [400, -820, 1.7, 4]], {}));
      L(0.3, () => {
        BG.sea(ctx, -1600, 1600, 0, t, { top: '#4f9ec4', deep: '#2a6a98' });
        cel(ctx, P((q) => { q.moveTo(380, 70); q.quadraticCurveTo(480, -30, 620, -50); q.quadraticCurveTo(820, -70, 1000, -20); q.lineTo(1700, -10); q.lineTo(1700, 140); q.quadraticCurveTo(900, 120, 380, 70); q.closePath(); }), '#9a8a5a', { lw: 4, off: 6 });
        cel(ctx, poly([520, -40, 880, -40, 860, 80, 540, 80]), '#b8a888', { lw: 4, off: 6 }); for (let i = 0; i < 8; i++) cel(ctx, rr(520 + i * 46, -70, 26, 34, 2), '#b8a888', { lw: 3, off: 2 });
        BG.flag(ctx, 700, -60, 80, 52, 'uk', t, { pole: 140 });
        for (const [x, s, sd] of [[-500, 0.36, 1], [-200, 0.3, 2], [120, 0.33, 3]]) BG.ship(ctx, x, 90, s, t, { flagKind: 'uk', seed: sd });
        BG.smoke(ctx, 640, -40, t, { n: 5, color: '#e9e2d8', a: 0.45, s: 0.6, seed: 3 });
        BG.house(ctx, -900, 40, 200, 120, { wall: '#efd9b0', roof: '#c45a3a', roofH: 40, floors: 1, cols: 2, chimney: false, lw: 3 });
      });
      L(1, () => {
        cel(ctx, P((q) => { q.moveTo(-2000, 500); q.quadraticCurveTo(-300, 470, 400, 640); q.lineTo(2000, 900); q.lineTo(2000, 3000); q.lineTo(-2000, 3000); q.closePath(); }), '#7a9a4a', { lw: 5, off: 0, shade: 0 }); grassTufts(520, -1200, 600, t, 3, '#4a7a34');
        const n = K.napYoung; const p = fig(n, -200, 600, 1.08, 1, 0.75); idle(n, t, 0.5); POSES.scope(p); p.look = [1, 0]; p.squint = 0.4; p.brow = -0.2; p.mouth = 'neutral'; p.sway = Math.sin(t * 2) * 3;
        p.holdL = (c, ang) => { c.rotate(-ang); c.translate(-20, -10); BG.spyglass(c, 1.0); }; draw(n);
      });
      post(ctx, { vignette: 0.38 });
    }, over(t) { drawDateCard(ctx, t, { a: 31.65, b: 33.95, place: 'Toulon', date: 'Dez. 1793' }); } },
  { a: 34.0, b: 37.35, place: 'TOULON · 1793', draw(t, l) {
      setTone('#ffb868', 0.1); setLight(0.3, -0.95); camLerp(cam(), [0, 120, 1.1], [0, 160, 1.25], ease(l / 3.3), t, 0.5);
      screenSky(['#3a2a24', '#5a4030']);
      L(0.6, () => { BG.tentBack(ctx, -1400, 1400, -1600, 700, t); for (const x of [-700, 700]) cel(ctx, rr(x - 14, -1600, 28, 2200, 4), '#6a4a32', { lw: 4, off: 3 }); const sw = Math.sin(t * 1.3) * 0.04; ctx.save(); ctx.translate(0, -700); ctx.rotate(sw); line(ctx, [0, 0, 0, 260], { lw: 4 }); BG.candle(ctx, 0, 330, 0.9, t, 4); cel(ctx, rr(-40, 330, 80, 20, 4), '#3a3036', { lw: 3, off: 2 }); ctx.restore(); });
      L(1, () => {
        ground(620, '#6a5444', '#4a3a30');
        const n = K.napYoung; const p = fig(n, -300, 660, 1.08, 1, 0.6); idle(n, t, 0.5); p.lean = 0.12; p.armL = [-1.1 + Math.sin(t * 3) * 0.08, -0.45]; p.handL = 'point'; talk(n, t, 0.8); p.brow = -0.3; p.browIn = 0.5; p.look = [0.8, 0.8]; p.hatOn = true; draw(n);
        const o = K.officer; const q = fig(o, 330, 660, 1.08, -1, 0.6); idle(o, t, 0.6); q.headNod = Math.max(0, Math.sin(t * 4)) * 0.06 * smooth(1.2, 1.6, l); q.mouth = l > 1.8 ? 'smile' : 'neutral'; q.brow = 0.4; q.look = [0.7, 0.7]; POSES.behind(q); draw(o);
        BG.table(ctx, 0, 760, 560, 230, { top: '#7a5232' });
        ctx.save(); ctx.translate(0, 520); ctx.transform(1, 0, 0, 0.55, 0, 0); cel(ctx, rr(-230, -150, 460, 300, 6), '#efe2c2', { lw: 5, off: 4, shade: 0.12 });
        ctx.fillStyle = tc('#9cc8de'); ctx.fillRect(-224, -144, 220, 288); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-4, -144); ctx.bezierCurveTo(-60, -40, 60, 20, -20, 144); ctx.stroke();
        const k = clamp((l - 0.6) / 2); ctx.strokeStyle = '#d12a34'; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(140, 100); ctx.quadraticCurveTo(60, -100 * k, 140 - 200 * k, -60 * k); ctx.stroke(); ctx.setLineDash([]);
        for (const [x, y] of [[-120, -40], [-60, 60]]) { ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14); ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14); ctx.stroke(); }
        ctx.restore();
      });
      post(ctx, { vignette: 0.55, glow: { x: 540, y: 700, r: 900, color: '#ffb050', a: 0.25 } });
    }, over(t) { drawChip(ctx, t, { a: 34.2, b: 37.3, text: 'Belagerung: Sept. – Dez. 1793', y: 440 }); } },
  { a: 37.35, b: 39.25, place: 'TOULON · 22.12.1793', draw(t, l) {
      setTone('#ffe6b8', 0.05); setLight(-0.55, -0.83); camLerp(cam(), [0, 280, 1.3], [0, 250, 1.42], ease(l / 1.9), t, 0.4);
      sunburst(t, '#c9902a', '#b07a20', 540, 900);
      L(1, () => { const n = K.napYoung; const p = fig(n, 0, 980, 1.35, 1, 0.2); idle(n, t, 0.5); p.lean = -0.04; p.mouth = l > 0.5 ? 'grin' : 'smile'; p.open = l > 0.5 ? 0.2 : 0; p.brow = 0.5; p.look = [0, -0.4]; POSES.hips(p); draw(n); });
      sparkles(t, 37.85, 540, 900, 30, 520); post(ctx, { vignette: 0.4, flash: Math.max(0, 1 - Math.abs(t - 37.9) / 0.2) * 0.5 });
    }, over(t) { drawStat(ctx, t, { a: 37.9, b: 39.25, value: '24', label: 'Jahre alt: Brigadegeneral', y: 560 }); } },
  { a: 39.25, b: 41.4, place: 'ITALIEN · 1796', map: true, draw(t, l) {
      const [x0, y0] = MAP.xy(9.2, 44.4), [x1, y1] = MAP.xy(9.5, 44.6); const k = ease(l / 2.1);
      setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(1.7, 1.85, k), 0, t, 0.25);
      MAP.draw(ctx, cam(), t, { pins: [{ lon: 7.26, lat: 43.7, text: 'NIZZA', a: 39.3, size: 40 }, { lon: 9.19, lat: 45.46, text: 'MAILAND', a: 40.0, side: 'l', size: 40 }, { lon: 10.8, lat: 45.16, text: 'MANTUA', a: 40.5, size: 40 }], arrows: [{ pts: [[7.3, 43.8], [8.2, 44.3], [9.1, 45.35]], a: 39.4, b: 40.1, w: 15 }, { pts: [[9.3, 45.4], [10.0, 45.3], [10.7, 45.18]], a: 40.1, b: 40.8, w: 15 }], flags: [{ lon: 9.19, lat: 45.46, a: 40.9, kind: 'fr', s: 0.9 }] });
      post(ctx, { vignette: 0.3 });
    }, over(t) { drawDateCard(ctx, t, { a: 39.35, b: 41.35, place: 'Italien', date: '1796 – 97' }); } },
  { a: 41.4, b: 43.4, place: 'SAINT-CLOUD · 1799', draw(t, l) { hallScene(t, l, false); }, over(t) { drawDateCard(ctx, t, { a: 41.5, b: 43.35, place: 'Saint-Cloud', date: '9.11.1799' }); } },
  { a: 43.4, b: 45.25, place: 'SAINT-CLOUD · 1799', draw(t, l) { hallScene(t, l, true); }, over(t) { drawStamp(ctx, t, { a: 44.0, b: 45.25, text: 'ERSTER KONSUL', y: 560, color: C.gold, size: 92, rot: -0.1 }); drawChip(ctx, t, { a: 43.5, b: 45.2, text: 'Staatsstreich des 18. Brumaire', y: 430 }); } },

  // ===== HERRSCHAFT
  { a: 45.25, b: 49.0, place: 'PARIS · 1804', draw(t, l) {
      setTone('#ffcf8a', 0.08); const x = -260 + l * 95; camLerp(cam(), [x - 40, 60, 1.05], [x + 40, 80, 1.1], ease(l / 3.75), t, 0.5);
      cathedral(t);
      L(1, () => { const n = K.napEmp; const p = fig(n, x, 680, 1.0, 1, 0.75); walk(n, l / 1.3, 0.35); p.armL = [-0.2, -0.3]; p.armR = [0.1, 0.2]; p.mouth = 'smirk'; p.brow = 0.2; p.look = [0.7, -0.1]; p.lean = -0.02; draw(n); });
      L(1.35, () => { for (const px of [-700, 260, 1100]) BG.pillar(ctx, px, 1500, 190, 3200, '#b9ab90'); });
      post(ctx, { vignette: 0.5, rays: { x: 540, y: 250, angle: 1.55, spread: 0.9, n: 7, a: 0.15, t }, flash: Math.max(0, 1 - l / 0.25) * 0.6 });
    }, over(t) { drawDateCard(ctx, t, { a: 45.35, b: 48.95, place: 'Notre-Dame', date: '2.12.1804' }); drawTimeline(ctx, t, { a: 45.6, b: 48.9, years: YEARS, hi: 1804 }); } },
  { a: 49.0, b: 52.75, place: 'NOTRE-DAME · 1804', draw(t, l) {
      setTone('#ffcf8a', 0.08); camLerp(cam(), [-60, 100, 1.08], [20, 40, 1.22], ease(l / 3.75), t, 0.5);
      cathedral(t);
      L(1, () => {
        throne(-330, 610, 0.95); const pp = fig(K.pope, -330, 570, 0.9, 1, 0.6); POSES.sit(pp); idle(K.pope, t, 0.5); pp.armL = [-0.7, -1.0]; pp.armR = [0.1, 0.5]; const surprise = smooth(2.6, 3.0, l); pp.mouth = surprise > 0.5 ? 'o' : 'neutral'; pp.brow = surprise * 0.9; pp.look = [0.8, -0.4 * surprise]; draw(K.pope);
        cushion(360, 640, 0.9);
        const n = K.napEmp; const p = fig(n, 80, 680, 1.12, 1, lerp(0.6, 0.15, smooth(0.9, 1.6, l))); idle(n, t, 0.5);
        const grab = smooth(0.2, 0.9, l), lift = ease((l - 1.2) / 1.3), put = ease((l - 2.7) / 0.5);
        if (l < 1.2) { p.armL = [lerp(0.12, -1.3, grab), lerp(-0.15, -0.3, grab)]; p.handL = 'grip'; }
        else { const rel = smooth(3.45, 3.72, l); POSES.crown(p, lift * (1 - rel)); p.reach = 1 + (0.42 * lift - 0.3 * put) * (1 - rel); n.hat = rel > 0.02 ? 'crownImp' : 'laurel'; }
        p.mouth = l > 3.2 ? 'smirk' : 'neutral'; p.brow = 0.25; p.look = l < 1.2 ? [0.9, 0.5] : [0, -0.7 + put * 0.7]; if (l < 1.2) n.hat = 'laurel'; draw(n);
        const headTop = 680 - 586 * 1.12;
        if (l < 1.2) { const [hx, hy] = n.hands.L; const m = ctx.getTransform(); const inv = m.inverse(); const pt = inv.transformPoint(new DOMPoint(hx, hy)); const cxx = lerp(360, pt.x, grab), cyy = lerp(640 - 0.9 * 228 - 22, pt.y - 20, grab); ctx.save(); ctx.translate(cxx, cyy); drawCrown(ctx, 1.0); ctx.restore(); }
        else if (n.hat !== 'crownImp') crownInHands(n, 1.0);
        sparkles(t, 52.2, 84, headTop - 10, 30, 380);
      });
      post(ctx, { vignette: 0.5, rays: { x: 540, y: 300, angle: 1.55, spread: 0.9, n: 7, a: 0.16 + smooth(3.1, 3.3, l) * 0.12, t }, flash: Math.max(0, 1 - Math.abs(t - 52.25) / 0.18) * 0.55 });
    } },
  { a: 52.75, b: 56.6, place: 'PARIS · 1804', draw(t, l) {
      setTone('#ffb868', 0.08); setLight(0.4, -0.9); camLerp(cam(), [0, 160, 1.12], [0, 200, 1.28], ease(l / 3.85), t, 0.4);
      studyRoom(t, { night: true });
      L(1, () => {
        BG.chair(ctx, 0, 780, 1.25, { color: '#2a4a8a' });
        const n = K.nap; const p = fig(n, 0, 780, 1.25, 1, 0.25); POSES.sit(p); POSES.write(p, t); idle(n, t, 0.4); p.hatOn = false; p.look = [0.4, 0.9]; p.brow = -0.2; p.browIn = 0.4; p.mouth = 'neutral'; p.headNod = 0.06;
        p.holdL = (c, ang) => { c.rotate(-ang); BG.quill(c, 0, -10, 0.45, 0.4); }; draw(n);
        deskFront(t, 0, 920);
        BG.book(ctx, -270, 712, 0.7, { glow: smooth(1.4, 2.4, l), t });
        BG.paper(ctx, 170, 716, 220, 120, 0.08, { lines: 5 }); BG.candle(ctx, 360, 712, 0.9, t, 2);
      });
      post(ctx, { vignette: 0.6, glow: { x: 700, y: 900, r: 900, color: '#ffb050', a: 0.25 } });
    }, over(t) { drawDateCard(ctx, t, { a: 52.85, b: 56.55, place: 'Code civil', date: '21.03.1804' }); drawChip(ctx, t, { a: 54.4, b: 56.55, text: 'Gleichheit vor dem Gesetz – für Männer.\nFrauen blieben rechtlich benachteiligt.', y: 450, size: 30 }); } },
  { a: 56.6, b: 58.8, place: 'EUROPA · HEUTE', map: true, draw(t, l) {
      const [x0, y0] = MAP.xy(8, 48); setCam(cam(), x0, y0, lerp(0.62, 0.7, l / 2.2), 0, t, 0.2);
      const hl = [[2.3, 46.8], [4.5, 50.7], [6.1, 49.7], [12.5, 42.8], [-3.7, 40.4], [9.0, 51.0], [5.3, 52.2], [7.4, 46.9], [-8.2, 39.5], [21, 52.2]].map(([lo, la], i) => ({ lon: lo, lat: la, r: 1.6, k: smooth(0.1 + i * 0.12, 0.4 + i * 0.12, l), color: '#ffc83a' }));
      MAP.draw(ctx, cam(), t, { highlight: hl });
      ctx.save(); ctx.fillStyle = 'rgba(10,14,30,0.35)'; ctx.fillRect(0, 0, W, H); ctx.restore();
      ctx.save(); ctx.translate(540, 1180); BG.book(ctx, 0, 0, 1.25, { open: smooth(0.1, 0.8, l), glow: 1, t }); ctx.restore();
      post(ctx, { vignette: 0.4 });
    }, over(t) { drawChip(ctx, t, { a: 56.7, b: 58.75, text: 'In Frankreich bis heute gültig\n(vielfach geändert)', y: 450 }); } },
  { a: 58.8, b: 61.85, place: 'PARIS · 1800', draw(t, l) {
      setTone('#9ab0d8', 0.1); camLerp(cam(), [0, 200, 1.15], [0, 230, 1.3], ease(l / 3), t, 0.4);
      screenSky(['#141a2e', '#2a3352']);
      L(0.5, () => {
        BG.house(ctx, -480, 560, 600, 1000, { wall: '#5a5f78', roof: '#2e3346', floors: 4, cols: 2, shutters: '#3a3f58' }); BG.house(ctx, 500, 560, 560, 1100, { wall: '#646a84', roof: '#2e3346', floors: 4, cols: 2, shutters: '#3a3f58' });
        const posts = [['LA GAZETTE', -560, -120, -0.08], ['JOURNAL DE PARIS', 480, -60, 0.06], ['LE PUBLICISTE', -360, 120, 0.05]]; posts.forEach(([n, x, y, r], i) => { BG.newspaper(ctx, x, y, 230, 300, r, n, t); if (t > 59.9 + i * 0.25) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.strokeStyle = '#d12a34'; ctx.lineWidth = 14; ctx.lineCap = 'round'; const k = clamp((t - 59.9 - i * 0.25) / 0.25); ctx.beginPath(); ctx.moveTo(-90, -120); ctx.lineTo(-90 + 180 * k, -120 + 240 * k); ctx.stroke(); ctx.restore(); } });
        // Laterne
        cel(ctx, rr(-8, -300, 16, 860, 3), '#2a2a32', { lw: 4, off: 2 }); cel(ctx, rr(-34, -360, 68, 80, 8), '#ffd27a', { lw: 4, off: 3 }); ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(0, -320, 0, 0, -320, 500); g.addColorStop(0, 'rgba(255,200,110,0.5)'); g.addColorStop(1, 'rgba(255,200,110,0)'); ctx.fillStyle = g; ctx.fillRect(-500, -820, 1000, 1000); ctx.restore();
      });
      L(1, () => {
        ground(560, '#3a3f52', '#22263a'); cobbles(560, 1500, -1500, 1500, '#000', 4);
        const s = K.spy; const p = fig(s, 40, 680, 1.12, 1, 0.15); idle(s, t, 0.4); const down = smooth(1.5, 1.9, l) - smooth(2.6, 2.9, l);
        p.armL = [-0.9, -1.55]; p.armR = [0.9, 1.55]; p.handL = p.handR = 'fist'; p.look = [Math.sin(t * 2.2) > 0 ? 0.9 : -0.9, 0]; p.squint = 0.35; p.brow = -0.4; p.browIn = 0.6;
        draw(s);
        const hy = 680 - (586 * 1.12) + 200 + down * 70; ctx.save(); ctx.translate(40, hy); BG.newspaper(ctx, 0, 120, 330, 300, 0.02, 'LE MONITEUR', t); ctx.restore();
      });
      post(ctx, { vignette: 0.6, glow: { x: 540, y: 600, r: 700, color: '#ffc070', a: 0.18 } });
    }, over(t) { drawStamp(ctx, t, { a: 59.9, b: 61.85, text: 'ZENSIERT', y: 1060, size: 130 }); drawChip(ctx, t, { a: 59.0, b: 61.8, text: '1800: 60 von 73 Pariser\nZeitungen verboten', y: 450 }); } },
  { a: 61.85, b: 63.1, place: 'AUSTERLITZ · 1805', draw(t, l) { austerlitz(t, l, false); } },
  { a: 63.1, b: 65.45, place: 'AUSTERLITZ · 1805', draw(t, l) { austerlitz(t, l, true); }, over(t) { drawDateCard(ctx, t, { a: 63.15, b: 65.4, place: 'Austerlitz', date: '2.12.1805' }); } },
  { a: 65.45, b: 68.13, place: 'WIEN · 1806', draw(t, l) {
      setTone('#c8d0dc', 0.1); camLerp(cam(), [0, 0, 1.0], [0, 60, 1.08], ease(l / 2.7), t, 0.4);
      screenSky(['#7a8494', '#c9ccd2']);
      L(0.1, () => BG.clouds(ctx, t, [[-500, -700, 1.6, 7], [400, -900, 2.0, 5], [0, -500, 1.3, 9]], { color: '#e3e5ea', shade: '#a9afbb' }));
      L(0.4, () => {
        BG.house(ctx, 0, 480, 1800, 700, { wall: '#efd27a', roof: '#6a7a6a', roofH: 120, floors: 3, cols: 11, shutters: '#5a6a5a', chimney: false, flat: false });
        cel(ctx, poly([-260, -220, 0, -400, 260, -220]), '#efd27a', { lw: 5, off: 8 });
      });
      L(1, () => {
        ground(560, '#a8a29a', '#7a746c');
        cel(ctx, rr(-8, -500, 16, 1060, 4), '#6a4a32', { lw: 4, off: 2 }); cel(ctx, ell(0, -510, 12, 12), '#e2b24a', { lw: 3, off: 2 });
        const k = ease((l - 0.3) / 2.0); const fy = lerp(-490, 330, k);
        BG.flag(ctx, 4, fy + 0, 300, 200, 'hrr', t, { pole: 0, wind: lerp(0.9, 0.25, k) });
        const s = K.officer; // ein österreichischer Offizier senkt die Fahne
      });
      post(ctx, { vignette: 0.45, tint: 'rgba(210,215,225,1)' });
    }, over(t) { drawChip(ctx, t, { a: 65.6, b: 68.1, text: '6.8.1806: Ende des Heiligen\nRömischen Reiches Deutscher Nation', y: 450 }); } },
  { a: 68.13, b: 71.34, place: 'EUROPA · 1810', map: true, draw(t, l) {
      const [x0, y0] = MAP.xy(10, 48), [x1, y1] = MAP.xy(9, 47); const k = ease(l / 3.2);
      setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(0.62, 0.7, k), 0, t, 0.2);
      const caps = [[2.35, 48.86], [12.5, 41.9], [4.9, 52.4], [9.2, 45.5], [-3.7, 40.4], [14.3, 51.0], [21.0, 52.2], [11.6, 48.1], [14.5, 46.0]];
      MAP.draw(ctx, cam(), t, { empire: smooth(0.1, 0.9, l), flags: caps.map(([lo, la], i) => ({ lon: lo, lat: la, a: 68.3 + i * 0.22, kind: 'fr', s: 1.5 })) });
      post(ctx, { vignette: 0.3 });
    }, over(t) { drawDateCard(ctx, t, { a: 68.25, b: 71.3, place: 'Europa', date: 'um 1810' }); drawChip(ctx, t, { a: 69.0, b: 71.3, text: 'Frankreich und abhängige Staaten\n(vereinfacht)', y: 450, size: 30 }); } },

  // ===== WENDEPUNKT
  { a: 71.34, b: 74.3, place: 'RUSSLAND · 1812', map: true, draw(t, l) {
      const [x0, y0] = MAP.xy(16, 51), [x1, y1] = MAP.xy(29, 54.5); const k = ease(l / 2.9);
      setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(0.5, 0.7, k), 0, t, 0.25);
      MAP.draw(ctx, cam(), t, { empire: 1 - smooth(0, 1, l), pins: [{ lon: 23.9, lat: 54.9, text: 'NJEMEN', a: 72.0, side: 'l' }, { lon: 37.6, lat: 55.75, text: 'MOSKAU', a: 72.4 }], arrows: [{ pts: [[23.9, 54.9], [27, 55.2], [30.2, 55.2], [32, 54.8], [35.2, 55.5], [37.4, 55.75]], a: 72.6, b: 76.6, w: 20 }] });
      post(ctx, { vignette: 0.3, flash: Math.max(0, 1 - l / 0.2) * 0.4 });
    }, over(t) { drawDateCard(ctx, t, { a: 71.45, b: 74.25, place: 'Russland', date: 'Juni 1812' }); drawTimeline(ctx, t, { a: 71.7, b: 74.25, years: YEARS, hi: 1812 }); } },
  { a: 74.3, b: 76.95, place: 'RUSSLAND · 1812', map: true, draw(t, l) {
      const [x0, y0] = MAP.xy(29, 54.5), [x1, y1] = MAP.xy(30.8, 55.2); const k = ease(l / 2.6);
      setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(0.7, 0.5, k), 0, t, 0.25);
      MAP.draw(ctx, cam(), t, { pins: [{ lon: 23.9, lat: 54.9, text: 'NJEMEN', a: 72.0, side: 'l' }, { lon: 37.6, lat: 55.75, text: 'MOSKAU', a: 72.4 }], arrows: [{ pts: [[23.9, 54.9], [27, 55.2], [30.2, 55.2], [32, 54.8], [35.2, 55.5], [37.4, 55.75]], a: 72.6, b: 76.6, w: 20 }] });
      post(ctx, { vignette: 0.3 });
    }, over(t) { drawStat(ctx, t, { a: 74.4, b: 76.9, value: '600.000', count: { from: 0, to: 600000, fmt: (v) => Math.round(v / 1000) * 1000 > 0 ? (Math.round(v / 1000) * 1000).toLocaleString('de-DE') : '0' }, label: 'Soldaten ziehen nach Osten', source: 'Schätzungen schwanken (ca. 450.000 – 690.000)', y: 560 }); } },
  { a: 76.95, b: 80.9, place: 'MOSKAU · 1812', draw(t, l) {
      const fl = 0.16 + 0.04 * Math.sin(t * 9) + 0.03 * noise1(t * 5, 3); setTone('#ff8a3a', fl); setLight(0.5, -0.85);
      camLerp(cam(), [-60, 60, 1.0], [60, 100, 1.12], ease(l / 3.9), t, 0.6);
      screenSky(['#1a0c14', '#6a2a1c', '#c8562a']);
      L(0.15, () => { BG.smoke(ctx, -300, 100, t, { n: 9, color: '#2a1a1a', a: 0.55, s: 2.2 }); BG.smoke(ctx, 400, 160, t, { n: 9, color: '#2a1a1a', a: 0.5, s: 2.0, seed: 4 }); });
      L(0.35, () => {
        cel(ctx, rr(-1600, 260, 3200, 400, 2), '#8a3a2a', { lw: 5, off: 8 }); for (let x = -1600; x < 1600; x += 60) cel(ctx, poly([x, 260, x + 20, 230, x + 40, 260]), '#8a3a2a', { lw: 3.5, off: 2 });
        const towers = [[-620, 120, 340, '#3a9a5a'], [-380, 150, 420, '#e2b24a'], [-120, 170, 520, '#3a6ac8'], [140, 140, 460, '#e2b24a'], [420, 120, 380, '#c8323c'], [680, 110, 330, '#3a9a5a']];
        for (const [x, w, h, c] of towers) BG.onionTower(ctx, x, 280, w, h, c, t);
        for (const [x, y, s] of [[-700, 250, 1.6], [-260, 230, 2.0], [60, 240, 1.7], [330, 250, 2.2], [760, 240, 1.6], [-480, 260, 1.4]]) BG.flame(ctx, x, y, s, t, x);
      });
      L(0.8, () => { for (const [x, y, s] of [[-900, 520, 2.4], [900, 540, 2.6]]) BG.flame(ctx, x, y, s, t, x * 0.3); BG.house(ctx, -1000, 580, 400, 520, { wall: '#7a4a3a', roof: '#3a2420', floors: 2, cols: 2, shutters: '#3a2a24' }); });
      L(1, () => { ground(600, '#4a2a20', '#2a1814'); const n = K.nap; const p = fig(n, 260, 720, 1.15, -1, 0.65); idle(n, t, 0.5); POSES.behind(p); p.mouth = 'frown'; p.brow = 0.3; p.browIn = -0.6; p.look = [0.8, -0.3]; draw(n); });
      BG.embers(ctx, t, { n: 70 });
      post(ctx, { vignette: 0.55, glow: { x: 540, y: 900, r: 1100, color: '#ff8a3a', a: 0.3 } });
    }, over(t) { drawDateCard(ctx, t, { a: 77.05, b: 80.85, place: 'Moskau', date: 'Sept. 1812' }); } },
  { a: 80.9, b: 85.3, place: 'RÜCKZUG · WINTER 1812', draw(t, l) {
      setTone('#c8d8f0', 0.16); setLight(-0.3, -0.95); camLerp(cam(), [-120, 40, 1.05], [60, 40, 1.12], ease(l / 4.4), t, 0.8);
      screenSky(['#9aa8ba', '#e8eef4']);
      L(0.15, () => { BG.hills(ctx, -2000, 2000, 160, 180, '#dfe6ee', 6); });
      L(0.45, () => { BG.hills(ctx, -2000, 2000, 360, 120, '#eef2f6', 8); for (const x of [-900, -500, 700]) { ctx.save(); ctx.translate(x, 360); cel(ctx, poly([0, -260, 60, -40, -60, -40]), '#5a6a72', { lw: 4, off: 4 }); ctx.restore(); }
        X.sold.slice(4, 8).forEach((c, i) => { const p = fig(c, -800 + i * 260 + ((l * 40) % 260), 470, 0.55, 1, 0.75); walk(c, (l + i * 0.3) / 1.3, 0.5); p.headNod = 0.12; p.mouth = 'sad'; p.blink = 0.4; draw(c); }); });
      L(1, () => {
        ground(560, '#f4f7fa', '#d8e2ec'); ctx.fillStyle = 'rgba(150,170,200,0.35)'; for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.ellipse(-1500 + i * 110, 640 + (i % 3) * 40, 26, 9, 0, 0, TAU); ctx.fill(); }
        const sold = X.sold.slice(0, 3);
        sold.forEach((c, i) => { const p = fig(c, -520 + i * 280 + l * 60, 680 + (i % 2) * 30, 1.0, 1, 0.75); walk(c, (l + i * 0.37) / 0.66 * 0.5, 0.55); p.headNod = 0.14; p.mouth = 'sad'; p.brow = 0.2; p.browIn = -0.5; p.blink = 0.35; p.lean = 0.12; draw(c); });
        const n = K.napOld; const p = fig(n, 40 + l * 60, 720, 1.05, 1, 0.75); walk(n, l / 0.66 * 0.5, 0.5); p.headNod = 0.1; p.mouth = 'frown'; p.brow = 0.1; p.browIn = -0.4; p.lean = 0.1; p.blink = 0.3; draw(n);
      });
      BG.snow(ctx, t, { n: 220, wind: 160, size: 1.3 }); post(ctx, { vignette: 0.45, tint: 'rgba(225,232,245,1)' });
    }, over(t) { drawDateCard(ctx, t, { a: 81.0, b: 85.25, place: 'Rückzug', date: 'Winter 1812' }); drawChip(ctx, t, { a: 83.2, b: 85.25, text: 'Kälte, Hunger, Krankheit, Kämpfe', y: 450 }); } },
  { a: 85.3, b: 88.6, place: 'LEIPZIG · 1813', map: true, draw(t, l) {
      const [x0, y0] = MAP.xy(14, 51.5), [x1, y1] = MAP.xy(12.6, 51.3); const k = ease(l / 3.3);
      setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(0.95, 1.5, k), 0, t, 0.25);
      MAP.draw(ctx, cam(), t, { pins: [{ lon: 12.37, lat: 51.34, text: 'LEIPZIG', a: 85.4 }], arrows: [{ pts: [[13.4, 55.2], [13.0, 53.5], [12.5, 51.8]], a: 85.8, b: 87.0, color: '#3a6ad8', w: 18 }, { pts: [[20.5, 52.5], [16.5, 51.8], [13.0, 51.4]], a: 86.0, b: 87.3, color: '#3a6ad8', w: 18 }, { pts: [[14.8, 48.4], [13.6, 49.9], [12.6, 50.9]], a: 86.3, b: 87.6, color: '#3a6ad8', w: 18 }] });
      post(ctx, { vignette: 0.3, flash: Math.max(0, 1 - l / 0.2) * 0.3 });
    }, over(t) { drawDateCard(ctx, t, { a: 85.4, b: 88.55, place: 'Leipzig', date: 'Okt. 1813' }); drawChip(ctx, t, { a: 86.2, b: 88.55, text: 'Russland, Preußen, Österreich, Schweden\ngegen Napoleon', y: 450, size: 30 }); } },
  { a: 88.6, b: 90.6, place: 'FONTAINEBLEAU · 1814', draw(t, l) {
      setTone('#ffb868', 0.1); setLight(0.4, -0.9); camLerp(cam(), [0, 220, 1.25], [0, 260, 1.38], ease(l / 2), t, 0.4);
      studyRoom(t, { night: true, wall: '#2f4a3a' });
      L(1, () => {
        BG.chair(ctx, 0, 780, 1.25, { color: '#2a5a3a' });
        const n = K.nap; const p = fig(n, 0, 780, 1.25, 1, 0.25); POSES.sit(p); idle(n, t, 0.3); p.hatOn = false; const sl = smooth(1.0, 1.5, l);
        if (l < 1.0) { POSES.write(p, t); p.holdL = (c, ang) => { c.rotate(-ang); BG.quill(c, 0, -10, 0.45, 0.4); }; } else { p.armL = [-0.6, -0.8]; p.armR = [0.4, 0.8]; p.handL = p.handR = 'open'; }
        p.look = [0.3, 0.9]; p.brow = 0.2; p.browIn = -0.6; p.mouth = 'sad'; p.headNod = 0.06 + sl * 0.1; p.lean = sl * 0.06; p.blink = sl * 0.5; draw(n);
        deskFront(t, 0, 920); BG.paper(ctx, -60, 716, 260, 130, -0.05, { lines: 4, title: 'ABDANKUNG' }); BG.candle(ctx, 360, 712, 0.9, t, 5);
        if (l > 1.0) BG.quill(ctx, 170, 712, 0.45, 1.2);
      });
      post(ctx, { vignette: 0.62, glow: { x: 700, y: 900, r: 900, color: '#ffb050', a: 0.22 } });
    }, over(t) { drawDateCard(ctx, t, { a: 88.7, b: 90.55, place: 'Abdankung', date: 'April 1814' }); } },
  { a: 90.6, b: 92.52, place: 'ELBA · 1814', map: true, draw(t, l) {
      const [x0, y0] = MAP.xy(9.5, 43.6), [x1, y1] = MAP.xy(10.3, 42.85); const k = ease(l / 1.9);
      setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(2.2, 5.2, k), 0, t, 0.25);
      MAP.draw(ctx, cam(), t, { pins: [{ lon: 10.25, lat: 42.78, text: 'ELBA', a: 90.7 }] });
      post(ctx, { vignette: 0.3 });
    }, over(t) { drawDateCard(ctx, t, { a: 90.7, b: 92.5, place: 'Exil auf Elba', date: '1814' }); } },

  // ===== ENDE
  { a: 92.52, b: 96.44, place: 'FRANKREICH · 1815', map: true, draw(t, l) {
      const [x0, y0] = MAP.xy(9, 43.2), [x1, y1] = MAP.xy(4.6, 46.6); const k = ease(l / 3.9);
      setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(3.0, 1.25, k), 0, t, 0.25);
      MAP.draw(ctx, cam(), t, { pins: [{ lon: 10.25, lat: 42.78, text: 'ELBA', a: 90.7 }, { lon: 7.07, lat: 43.57, text: 'GOLFE-JUAN', a: 93.3, side: 'l', s: 0.9 }, { lon: 2.35, lat: 48.86, text: 'PARIS', a: 95.0 }], arrows: [{ pts: [[10.2, 42.85], [8.6, 43.2], [7.1, 43.55], [6.2, 44.6], [5.7, 45.2], [4.8, 46.8], [3.2, 48.0], [2.45, 48.75]], a: 92.7, b: 95.2, w: 16 }] });
      post(ctx, { vignette: 0.3 });
    }, over(t) { drawDateCard(ctx, t, { a: 92.6, b: 96.4, place: 'Rückkehr', date: 'März 1815' }); drawChip(ctx, t, { a: 94.9, b: 96.4, text: 'Die „Herrschaft der Hundert Tage“', y: 450 }); } },
  { a: 96.44, b: 101.15, place: 'WATERLOO · 1815', draw(t, l) {
      setTone('#8a98a8', 0.18); setLight(-0.3, -0.95); const k = ease((l - 0.9) / 3.2);
      setCam(cam(), lerp(0, 120, k), lerp(0, 700, k), lerp(1.0, 2.1, k), 0, t, 0.5);
      screenSky(['#3a4250', '#7a8490']);
      L(0.1, () => BG.clouds(ctx, t, [[-500, -800, 2.2, 4], [500, -900, 2.6, 3], [0, -600, 1.8, 6]], { color: '#5a6270', shade: '#3a404c' }));
      L(0.35, () => { BG.hills(ctx, -2000, 2000, 200, 140, '#4a5a3a', 12); BG.smoke(ctx, -400, 120, t, { n: 6, color: '#8a8a8a', a: 0.35, s: 1.4 }); X.brit.forEach((c, i) => { const p = fig(c, -700 + i * 110, 300, 0.32, 1, 0.3); idle(c, t, 0.3); POSES.behind(p); draw(c); }); BG.flag(ctx, -620, 300, 90, 60, 'uk', t, { pole: 230 }); BG.flag(ctx, 420, 300, 90, 60, 'red', t, { pole: 230, seed: 2 }); });
      L(1, () => {
        ground(560, '#6a5a44', '#3a3024'); ctx.fillStyle = 'rgba(120,140,160,0.45)'; for (const [x, y, w] of [[-300, 760, 260], [260, 900, 320], [-120, 1100, 200], [400, 700, 180]]) { ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.18, 0, 0, TAU); ctx.fill(); }
        // Regentropfen-Ringe in Pfützen
        ctx.strokeStyle = 'rgba(220,230,240,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { const ph = (t * 1.6 + i * 0.37) % 1; const x = [-300, 260, -120, 400][i % 4] + ((i * 53) % 160) - 80, y = [760, 900, 1100, 700][i % 4] + ((i * 31) % 30) - 15; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.ellipse(x, y, 6 + ph * 40, (6 + ph * 40) * 0.25, 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1;
        BG.hatAlone(ctx, 120, 1000, 1.0, 0.12); ctx.fillStyle = 'rgba(60,45,30,0.6)'; ctx.beginPath(); ctx.ellipse(120, 1012, 200, 22, 0, 0, TAU); ctx.fill();
      });
      BG.rain(ctx, t, { n: 260, a: 0.4 }); post(ctx, { vignette: 0.55, flash: Math.max(0, 1 - Math.abs(t - 96.75) / 0.12) * 0.7 + Math.max(0, 1 - Math.abs(t - 97.05) / 0.08) * 0.4 });
    }, over(t) { drawDateCard(ctx, t, { a: 96.55, b: 101.1, place: 'Waterloo', date: '18.06.1815' }); drawTimeline(ctx, t, { a: 97.0, b: 101.1, years: YEARS, hi: 1815 }); } },
  { a: 101.15, b: 104.55, place: 'SÜDATLANTIK · 1815', map: true, draw(t, l) {
      const [x0, y0] = MAP.xy(-6, 44), [x1, y1] = MAP.xy(-6, 8); const k = ease(l / 3.4);
      setCam(cam(), lerp(x0, x1, k), lerp(y0, y1, k), lerp(0.42, 0.3, k), 0, t, 0.2);
      MAP.draw(ctx, cam(), t, { labels: true, pins: [{ lon: -4.14, lat: 50.37, text: 'PLYMOUTH', a: 101.2, s: 1.4, size: 34 }, { lon: -5.72, lat: -15.94, text: 'ST. HELENA', a: 103.2, s: 1.5, size: 36, side: 'l' }], arrows: [{ pts: [[-4.4, 49.9], [-10, 44], [-17, 30], [-20, 15], [-14, 0], [-8, -10], [-5.9, -15.4]], a: 101.3, b: 103.5, w: 16, dash: true }] });
      post(ctx, { vignette: 0.3 });
    }, over(t) { drawChip(ctx, t, { a: 103.3, b: 104.5, text: '≈ 1.900 km vor der Küste Afrikas', y: 450 }); } },
  { a: 104.55, b: 108.37, place: 'ST. HELENA · 1821', draw(t, l) {
      setTone('#ffd6a0', 0.08); setLight(0.6, -0.8); camLerp(cam(), [80, 200, 1.15], [120, 240, 1.3], ease(l / 3.8), t, 0.3);
      screenSky(['#2a3030', '#3a4040']);
      L(0.6, () => {
        BG.rect(ctx, -1400, -1600, 2800, 2200, tc('#6a7a6a')); ctx.fillStyle = 'rgba(60,70,60,0.25)'; for (let x = -1400; x < 1400; x += 90) ctx.fillRect(x, -1600, 40, 2200);
        BG.windowFrame(ctx, 420, 300, 360, 640, t, { outside: ['#8ab4d0', '#dce9ef'], sea: true, curtains: '#7a6a4a' });
        // Wanduhr mit Pendel
        ctx.save(); ctx.translate(-420, -380); cel(ctx, rr(-80, -80, 160, 420, 20), '#6a4228', { lw: 5, off: 6 }); cel(ctx, ell(0, 0, 62, 62), '#f2ead6', { lw: 4.5, off: 3 }); const sec = Math.floor(t - 104.55); line(ctx, [0, 0, Math.sin(sec * 0.4) * 40, -Math.cos(sec * 0.4) * 40], { lw: 5 }); line(ctx, [0, 0, 26, -20], { lw: 6 }); const sw = Math.sin((t - 104.55) * Math.PI) * 0.35; ctx.translate(0, 90); ctx.rotate(sw); line(ctx, [0, 0, 0, 200], { lw: 4, color: tc('#c9a24a') }); cel(ctx, ell(0, 210, 24, 24), '#e2b24a', { lw: 4, off: 3, hi: 0.3 }); ctx.restore();
      });
      L(1, () => {
        ground(560, '#5a4a3a', '#3a3028');
        BG.chair(ctx, -60, 760, 1.3, { color: '#6a5a3a' });
        const n = K.napOld; const p = fig(n, -60, 760, 1.3, 1, 0.7); POSES.sit(p); idle(n, t, 0.3); p.hatOn = false; p.armL = [-0.9, -0.9]; p.armR = [0.6, 0.8]; p.handL = p.handR = 'open'; p.look = [1, -0.2]; p.mouth = 'sad'; p.brow = 0.3; p.browIn = -0.6; p.blink = Math.max(blinkAt(t * 0.6, 3), smooth(2.6, 3.0, l) * 0.55); draw(n);
        BG.table(ctx, 200, 740, 180, 220, { top: '#5a3a24' }); BG.candle(ctx, 200, 500, 0.85, t, 6);
      });
      BG.dust(ctx, t, { n: 40 }); post(ctx, { vignette: 0.6, glow: { x: 900, y: 700, r: 900, color: '#ffe0b0', a: 0.22 } });
    }, over(t) { drawDateCard(ctx, t, { a: 104.65, b: 108.3, place: 'St. Helena', date: '5.5.1821' }); drawTimeline(ctx, t, { a: 105.0, b: 108.3, years: YEARS, hi: 1821 }); } },
  { a: 108.37, b: 110.3, place: 'VERMÄCHTNIS', draw(t, l) {
      setTone('#ffcf8a', 0.06); setLight(-0.5, -0.86); camLerp(cam(), [0, 520, 1.4], [0, 500, 1.55], ease(l / 1.9), t, 0.3);
      screenSky(['#1a1220', '#3a2430']);
      L(0.5, () => { BG.rect(ctx, -1400, -1600, 2800, 2200, tc('#3a2430')); });
      L(1, () => { BG.table(ctx, 0, 900, 900, 300, { top: '#6a4228', cloth: '#7a1e2a' }); BG.book(ctx, 0, 580, 1.05, { glow: 0.6 + 0.4 * smooth(0, 1, l), t }); ctx.save(); ctx.translate(260, 560); for (let i = 0; i < 9; i++) { const a = Math.PI * (0.15 + i * 0.09); cel(ctx, ell(Math.cos(a) * 70, -Math.sin(a) * 34, 16, 7, -a + 1.2), '#e6b94a', { lw: 3, off: 2, hi: 0.3 }); } ctx.restore(); });
      BG.dust(ctx, t, { n: 50 }); post(ctx, { vignette: 0.55, rays: { x: 540, y: 200, angle: 1.57, spread: 0.6, n: 5, a: 0.14, t } });
    } },
  { a: 110.3, b: 113.1, place: 'NAPOLEONISCHE KRIEGE', draw(t, l) {
      setTone('#ffffff', 0); camLerp(cam(), [0, 300, 1.0], [0, 150, 1.06], ease(l / 2.8), t, 0.2);
      ctx.fillStyle = '#07060c'; ctx.fillRect(0, 0, W, H);
      L(1, () => { const r = rng(21); for (let row = 0; row < 9; row++) { const y = 200 + row * 110, sc = 0.45 + row * 0.1; for (let i = 0; i < 9 - Math.floor(row / 3); i++) { const x = (i - (8 - Math.floor(row / 3)) / 2) * (190 * sc) + (r() - 0.5) * 40; BG.candle(ctx, x, y, sc, t, row * 10 + i); } } });
      post(ctx, { vignette: 0.6 });
    }, over(t) { drawStat(ctx, t, { a: 110.45, b: 113.05, value: '3 – 6 MIO.', label: 'Tote in den Napoleonischen Kriegen', source: 'Schätzungen für 1803 – 1815', y: 600, color: '#f2f2f2' }); } },
  { a: 113.1, b: END, place: 'MYTHOS · GRÖSSE', draw(t, l) {
      setTone('#ffffff', 0); setLight(-0.55, -0.83); camLerp(cam(), [0, 160, 1.05], [0, 140, 1.12], ease(l / 6.5), t, 0.3);
      sunburst(t);
      const S = 1.1, U = 586 / 1.69; // Einheiten pro Meter (Napoleon = 1,69 m ohne Hut)
      L(1, () => {
        ground(760, '#1f3a7a', '#162a5a');
        // Karikatur im Rahmen
        ctx.save(); ctx.translate(300, -180); ctx.rotate(0.04); cel(ctx, rr(-150, -190, 300, 330, 10), '#c9a24a', { lw: 5, off: 6, hi: 0.3 }); cel(ctx, rr(-124, -164, 248, 278, 4), '#f1e6c8', { lw: 4, off: 3, shade: 0.1 });
        ctx.fillStyle = INK; ctx.font = '700 26px Oswald'; ctx.textAlign = 'center'; ctx.fillText('„LITTLE BONEY“', 0, -130);
        const mini = K.nap; const mp = fig(mini, 0, 100, 0.33, 1, 0.1); mp.mouth = 'open'; mp.open = 0.6; mp.brow = -0.9; mp.browIn = 1; POSES.armsUp(mp, 1); mp.bob = Math.abs(Math.sin(t * 10)) * -10; mini.hat = 'bicorne'; ctx.save(); ctx.translate(0, 0); ctx.scale(1, 0.92); drawChar(ctx, mini); ctx.restore(); ctx.restore();
        BG.ruler(ctx, -250, 760, 2.0 * U * S, 2.0);
        const n = K.nap; const p = fig(n, 30, 760, S, -1, 0.3); idle(n, t, 0.4); p.hatOn = false; const happy = l > 2.9;
        p.mouth = happy ? 'grin' : 'frown'; p.brow = happy ? 0.4 : -0.6; p.browIn = happy ? 0 : 0.8; p.look = happy ? [0.2, -0.2] : [-0.9, -0.5]; if (happy) POSES.hips(p); else POSES.cross(p);
        if (l < 1.1) p.look = [-0.6, -0.6];
        draw(n);
        const hy = 760 - 1.69 * U * S, k = smooth(2.9, 3.4, l);
        if (k > 0) { ctx.save(); ctx.setLineDash([22, 14]); line(ctx, [-210, hy, -210 + 420 * k, hy], { lw: 6, color: C.gold }); ctx.restore(); }
      });
      post(ctx, { vignette: 0.35, flash: Math.max(0, 1 - l / 0.2) * 0.4 });
    },
    over(t) { drawStamp(ctx, t, { a: 114.25, b: 116.0, text: 'MYTHOS: KLEIN', y: 520, size: 110 }); drawStat(ctx, t, { a: 116.0, b: END, value: '1,69 m', label: 'Napoleons Größe (ca.)', source: 'für seine Zeit durchschnittlich', y: 520, color: C.gold });
      drawChip(ctx, t, { a: 117.3, b: END, text: 'Der Mythos stammt u. a. aus britischen Karikaturen', y: 1560, size: 28 }); } },
];

// Krone zwischen beiden Händen (Handpositionen kommen aus dem Rig, Bildschirmkoordinaten)
function crownInHands(n, sc) {
  const [ax, ay, s] = n.hands.L, [bx, by] = n.hands.R; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate((ax + bx) / 2, (ay + by) / 2 - 26 * s); ctx.scale(s * sc, s * sc); drawCrown(ctx, 1); ctx.restore();
}
// ------------------------------------------------------------ Wiederverwendete Szenen
function hallScene(t, l, napIn) {
  setTone('#ffe6c0', 0.05); setLight(-0.5, -0.86); camLerp(cam(), napIn ? [0, 140, 1.12] : [-120, 100, 1.0], napIn ? [0, 160, 1.2] : [-40, 110, 1.06], ease(l / 2), t, 0.6);
  screenSky(['#d8cdb8', '#efe6d4']);
  L(0.5, () => {
    BG.rect(ctx, -1600, -1800, 3200, 2400, tc('#ece2cc'));
    for (const x of [-900, -450, 0, 450, 900]) { BG.windowFrame(ctx, x, 200, 260, 760, t, { outside: ['#a8c8e0', '#e8f0f4'], curtains: '#9c2a34' }); }
    for (let y = -1000; y < -700; y += 60) line(ctx, [-1600, y, 1600, y], { lw: 3, color: rgba('#a08a6a', 0.4) });
    BG.flag(ctx, -1180, 400, 120, 80, 'fr', t, { pole: 420 }); BG.flag(ctx, 1180, 400, 120, 80, 'fr', t, { pole: 420, seed: 3 });
  });
  L(0.8, () => { for (let i = 0; i < 2; i++) { cel(ctx, rr(-1400, 430 + i * 70, 2800, 40, 6), '#8a5a36', { lw: 4.5, off: 4 }); } });
  L(1, () => {
    ground(560, '#c9b08a', '#9a8264'); ctx.strokeStyle = rgba(INK, 0.18); ctx.lineWidth = 3; for (let x = -2000; x < 2000; x += 120) { ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x * 1.6, 1600); ctx.stroke(); }
    const flee = napIn ? smooth(0.45, 1.3, l) : 0;
    X.dep.forEach((c, i) => {
      const side = i % 2 ? 1 : -1; const bx = [-520, 460, -280, 260, -700, 640][i]; const x = bx + side * flee * 700;
      const p = fig(c, x, 640 + (i % 3) * 20, 0.95, napIn ? side : (i % 2 ? -1 : 1), napIn ? 0.75 : 0.5);
      if (napIn && flee > 0.05) { walk(c, (t * 2.2 + i * 0.3), 0.9); POSES.armsUp(p, 0.7); p.mouth = 'o'; p.open = 0.6; p.brow = 0.9; }
      else { idle(c, t, 0.8); talk(c, t + i * 1.3, 0.9, i); p.brow = -0.4; p.browIn = 0.7; p.mouth = 'frown'; if (i % 3 === 0) POSES.shrug(p, 0.8 + 0.2 * Math.sin(t * 4 + i)); if (i % 3 === 1) POSES.point(p, 0.8); }
      draw(c);
    });
    if (!napIn) X.gren.forEach((c, i) => { const p = fig(c, -900 + l * 230 + i * 150, 700 + i * 14, 1.0, 1, 0.75); walk(c, l / 0.84 + i * 0.5, 0.7); p.mouth = 'neutral'; p.brow = -0.3; draw(c); });
    if (napIn) {
      X.gren.forEach((c, i) => { const p = fig(c, -560 + i * 120, 700 + i * 14, 1.0, 1, 0.6); idle(c, t, 0.4); POSES.behind(p); p.brow = -0.3; draw(c); });
      const n = K.nap; const p = fig(n, lerp(-160, 40, ease(l / 0.8)), 720, 1.12, 1, lerp(0.75, 0.2, smooth(0.5, 1.0, l))); if (l < 0.8) walk(n, l / 0.8, 0.6); else idle(n, t, 0.5);
      if (l > 0.55) POSES.point(p, 1); p.mouth = l > 0.6 ? 'open' : 'neutral'; p.open = l > 0.6 ? 0.4 + 0.2 * Math.sin(t * 10) : 0; p.brow = -0.6; p.browIn = 0.9; draw(n);
    }
  });
  post(ctx, { vignette: 0.42 });
}
function studyRoom(t, { night = true, wall = '#3a2a3a' } = {}) {
  screenSky(['#1a1220', '#2a1c28']);
  L(0.55, () => {
    BG.rect(ctx, -1500, -1800, 3000, 2600, tc(wall)); ctx.fillStyle = rgba('#000000', 0.12); for (let x = -1500; x < 1500; x += 120) ctx.fillRect(x, -1800, 50, 2600);
    // Bücherregal
    ctx.save(); ctx.translate(-560, 200); cel(ctx, rr(-260, -900, 520, 900, 6), '#5a3a24', { lw: 5, off: 8 }); const r = rng(4); for (let s = 0; s < 4; s++) { const y = -860 + s * 220; let x = -230; while (x < 220) { const w = 26 + r() * 22, h = 150 + r() * 40; cel(ctx, rr(x, y + 200 - h, w, h, 3), ['#8a2a2a', '#2a4a6a', '#3a6a3a', '#8a6a2a', '#5a2a5a'][Math.floor(r() * 5)], { lw: 3, off: 3 }); x += w + 4; } cel(ctx, rr(-250, y + 200, 500, 18, 2), '#4a2a18', { lw: 3.5, off: 2 }); } ctx.restore();
    BG.windowFrame(ctx, 520, 160, 320, 600, t, { outside: night ? ['#0e1430', '#2a3460'] : ['#9ccfe8', '#e7f3f8'], curtains: '#7a2a34' });
    if (night) { ctx.fillStyle = '#f2eed8'; ctx.beginPath(); ctx.arc(600, -280, 30, 0, TAU); ctx.fill(); }
  });
}
function deskFront(t, x, y) {
  ctx.save(); ctx.translate(x, y);
  cel(ctx, rr(-470, -190, 940, 400, 8), '#6a4228', { lw: 5, off: 10 }); cel(ctx, rr(-500, -214, 1000, 40, 8), '#7a5232', { lw: 5, off: 5, hi: 0.2 });
  for (const dx of [-300, 0, 300]) { cel(ctx, rr(dx - 110, -140, 220, 120, 6), '#5a3820', { lw: 4, off: 4 }); cel(ctx, ell(dx, -80, 12, 12), '#e2b24a', { lw: 3, off: 2 }); }
  ctx.restore();
}
function austerlitz(t, l, march) {
  setTone('#ffd0a0', 0.08); setLight(-0.8, -0.6);
  if (!march) camLerp(cam(), [-80, 60, 1.1], [0, 40, 1.18], ease(l / 1.25), t, 0.4); else camLerp(cam(), [0, 40, 1.0], [60, 40, 1.05], ease(l / 2.35), t, 0.6);
  screenSky(['#f0a070', '#f8d8a8', '#fbeacc']);
  L(0.05, () => BG.sun(ctx, -260, -200, 90, t, '#ffe9a8'));
  L(0.15, () => { BG.hills(ctx, -2200, 2200, 120, 200, '#c9a0a0', 21); for (let i = 0; i < 3; i++) { ctx.fillStyle = `rgba(255,240,230,${0.45 - i * 0.1})`; ctx.fillRect(-2400, 80 + i * 50 + Math.sin(t * 0.3 + i) * 10, 4800, 40); } });
  L(0.4, () => {
    BG.hills(ctx, -2200, 2200, 300, 140, '#9ab07a', 23);
    if (march) X.sold.forEach((c, i) => { const row = i % 2; const p = fig(c, -1100 + ((l * 160 + i * 240) % 2200), 380 + row * 30, 0.45, 1, 0.75); walk(c, l / 0.6 + i * 0.25, 0.7); p.mouth = 'neutral'; p.brow = -0.2; if (i === 2) p.holdR = (cc, ang) => { cc.rotate(-ang); BG.flag(cc, 0, 30, 140, 90, 'fr', t, { pole: 260, seed: i }); }; if (i === 2) p.armR = [-0.6, -0.6]; draw(c); });
    else BG.crowdFar(ctx, -900, 900, 380, t, { color: '#3a4a7a', rows: 2, seed: 31, scale: 0.35, hats: true, flags: 4 });
  });
  L(1, () => {
    cel(ctx, P((q) => { q.moveTo(-2000, 640); q.quadraticCurveTo(-200, 520, 500, 600); q.quadraticCurveTo(1200, 680, 2000, 760); q.lineTo(2000, 3000); q.lineTo(-2000, 3000); q.closePath(); }), '#6a8a3a', { lw: 5, off: 0, shade: 0 }); grassTufts(600, -1400, 1400, t, 6, '#4a6a2a');
    const n = K.nap; const p = fig(n, march ? 330 : -160, 690, 1.1, march ? -1 : 1, 0.75); idle(n, t, 0.5); if (march) { POSES.pointNear(p, 1); p.mouth = 'open'; p.open = 0.3 + 0.2 * Math.sin(t * 8); p.brow = -0.3; p.look = [1, 0]; } else { POSES.vest(p); p.look = [1, -0.1]; p.mouth = 'neutral'; p.brow = -0.2; } draw(n);
  });
  post(ctx, { vignette: 0.38, glow: { x: 300, y: 500, r: 900, color: '#ffd090', a: 0.3 } });
}

// ------------------------------------------------------------ Rendern
export function renderFrame(t, type = 'image/jpeg') {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const tt = Math.min(t, END - 0.001);
  const sh = shots.find((s) => tt >= s.a && tt < s.b) || shots[shots.length - 1];
  setTone('#ffffff', 0); setLight(-0.55, -0.83);
  ctx.save(); sh.draw(tt, tt - sh.a); ctx.restore();
  setTone('#ffffff', 0);
  if (t >= END) { drawEndCard(ctx, t, { a: END }); return E.out.toDataURL(type, 0.92); }
  drawHeader(ctx, t, { place: sh.place, a: sh.a });
  if (sh.over) sh.over(t);
  drawSubtitles(ctx, chunks, t);
  return E.out.toDataURL(type, 0.92);
}
export function renderCover() {
  const t = 51.9; const sh = shots.find((s) => t >= s.a && t < s.b); ctx.save(); sh.draw(t, t - sh.a); ctx.restore(); setTone('#ffffff', 0);
  drawHeader(ctx, t, { place: 'FOLGE 1' });
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = '170px Anton'; ctx.lineWidth = 22; ctx.strokeStyle = C.stroke; ctx.strokeText('NAPOLEON', CX, 1240); ctx.fillStyle = '#fff'; ctx.fillText('NAPOLEON', CX, 1240);
  ctx.font = '700 70px Oswald'; ctx.lineWidth = 12; ctx.strokeText('VOM AUSSENSEITER', CX, 1385); ctx.fillStyle = C.gold; ctx.fillText('VOM AUSSENSEITER', CX, 1385);
  ctx.strokeText('ZUM KAISER', CX, 1470); ctx.fillText('ZUM KAISER', CX, 1470); ctx.restore();
  return E.out.toDataURL('image/png');
}
// Character-Sheet (Model Sheet) für die Serie
export function renderSheet() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); setTone('#ffffff', 0); ctx.fillStyle = '#f1e8d4'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = INK; ctx.font = '64px Anton'; ctx.textAlign = 'center'; ctx.fillText('MACHT & FALL – FIGUREN FOLGE 1', W / 2, 90);
  const list = [[K.napKid, 'Napoleon, 9'], [K.napYoung, 'Napoleon, 24'], [K.nap, 'Napoleon, General'], [K.napEmp, 'Napoleon, Kaiser'], [K.napOld, 'Napoleon, Exil'], [K.carlo, 'Carlo (Vater)'], [K.letizia, 'Letizia (Mutter)'], [K.pope, 'Papst Pius VII.'], [K.officer, 'Offizier'], [K.spy, 'Polizeispitzel'], [X.cadets[0], 'Kadett'], [X.crowd[0], 'Revolutionär'], [X.crowd[3], 'Pariserin'], [X.sold[1], 'Soldat'], [X.gren[0], 'Grenadier'], [X.dep[1], 'Abgeordneter']];
  list.forEach(([c, name], i) => { const p = resetPose(c); p.x = 140 + (i % 4) * 265; p.y = 500 + Math.floor(i / 4) * 440; p.s = 0.55; p.turn = 0.35; p.dir = 1; if (c === K.nap) { c.hat = 'bicorne'; POSES.vest(p); } if (c === K.napEmp) c.hat = 'laurel'; drawChar(ctx, c); });
  list.forEach(([c, name], i) => { const x = 140 + (i % 4) * 265, y = 500 + Math.floor(i / 4) * 440 + 62; ctx.font = '700 28px Oswald'; const w = ctx.measureText(name).width + 24; ctx.fillStyle = 'rgba(244,234,214,0.92)'; ctx.fillRect(x - w / 2, y - 30, w, 40); ctx.fillStyle = INK; ctx.fillText(name, x, y); });
  return E.out.toDataURL('image/png');
}

// GRENZWALD – Folge 3 „Nummer 3“. Direkt nach Folge 2 (Tag 2, ~07:32, Flussufer, ein Ast knackt hinter dir).
import { W, H, camera, reset, post, ease, lerp, clamp, smooth, hash, glow, ellipse, blob, fillStroke, tube, LINE,
  buildChunks, drawSubs, infoBadge, seriesHeader, addKeys } from '../lib/core.js';
import { drawFigure, drawHead, HERO, LENA, GUARD, walkPose, blinkAt, packBody, PACK, BAND, quiver } from '../lib/hero.js';
import { drawDog, DOG } from '../lib/kompass.js';
import * as E from '../lib/env.js';
import * as Wd from '../lib/wald.js';
import { G, cam, recam, woods, floorClose, hand, glitch, nameCard } from '../lib/helfer.js';

const EP = 'folge_03';
let TIM, CHUNKS;
export let duration = 91.96;
export async function init() {
  TIM = await (await fetch(`./${EP}/timing.json`)).json();
  duration = TIM.dauer;
  addKeys(['gesicht', 'overall', 'maske', 'stab', 'summt', 'falle', 'kopf', 'kompass', 'bellt', 'rennst', 'humpelt', 'langsam', 'schwer', 'schritte', 'gleichmäßig', 'rennen',
    'zaun', 'stacheldraht', 'drumherum', 'arm', 'tief', 'verstummen', 'wunde', 'stoff', 'kordel', 'blutet', 'magen', 'gegessen', 'nase', 'rauch', 'lager', 'warm', 'zerrissen', 'niemand',
    'armbänder', 'orange', '04', '05', '06', 'aufgeschnitten', 'einzige', 'verschwunden', 'erstarrt', 'ohr', 'pfeil', 'handbreit', 'sieben', 'tot', 'begraben']);
  const LENA_W = TIM.neben.flatMap((n) => n.woerter);
  CHUNKS = buildChunks([...TIM.woerter, ...LENA_W].sort((a, b) => a.s - b.s));
}

// Kontinuität Folge 3: Rucksack, Armband links, Schmutz 0,5, Bart 0,22. Ab der Wunde: Verband links, eine Kordel fehlt, Saum eingerissen.
const HL = { pack: true, band: true, dirt: 0.5, stubble: 0.22 };
const HB = { ...HL, bandage: true, bandageBlood: 0.7, cord: false, torn: true, dirt: 0.6 };
const GU = { char: GUARD };
const LE = { char: LENA, band: true };
const talk = (T, a, b) => (T > a && T < b ? Math.abs(Math.sin(T * 11)) * 0.45 : 0);
const stick = (on = 1) => (c) => { c.rotate(-0.15); Wd.glowStick(c, 0, 20, 0.55, 0, { on }); };

// Flussufer (wie Ende Folge 2)
function riverWorld(ctx, T, o = {}) {
  const top = o.top ?? -500, bot = o.bot ?? 150;
  Wd.forest(ctx, T, top + 40, { seed: o.seed || 28, fog: o.fog ?? 1 });
  Wd.river(ctx, T, top, bot, {});
  for (const [x, y, w] of o.stones || []) Wd.stone(ctx, x, y, w, w * 0.6, { moss: true });
  Wd.bank(ctx, T, bot, { seed: o.seed || 28 });
}
// Hang mit Bäumen (Flucht), Parallaxe über px
function slope(ctx, T, px, o = {}) {
  Wd.forest(ctx, T, o.gy ?? -150, { seed: o.seed || 41, px, fog: o.fog ?? 1.2 });
  Wd.ground(ctx, T, o.gy ?? -150, { seed: o.seed || 41 });
  for (let i = -3; i < 6; i++) { const x = i * 620 - ((px * 1.0) % 620); Wd.tree(ctx, x, (o.gy ?? -150) + 160, 170 + hash(i + 9) * 90, { seed: i + 30 }); }
}
function camp(ctx, T, o = {}) { // Lichtung mit Lager
  Wd.forest(ctx, T, -260, { seed: 51, fog: o.fog ?? 1.1 });
  Wd.ground(ctx, T, -260, { seed: 51 });
  Wd.tent(ctx, -430, -40, 0.85, { t: T, col: '#3f6e8c', sh: '#2c5068' });
  Wd.tent(ctx, 520, -120, 0.7, { t: T + 1, flip: true, col: '#8c6a3f', sh: '#6a4e2c' });
  Wd.firepit(ctx, 60, 160, 0.9, T, { embers: 0.5 });
  E.smoke(ctx, 60, 120, T, 90, { n: 9, h: 9, a: 0.8, drift: 0.2 });
  Wd.stump(ctx, 420, 330, 0.55);
  tube(ctx, [[-700, 360], [-380, 330]], 22, '#6b4a30', 4);
}
function waves(ctx, x, y, k, T, col = '255,255,255') { for (let i = 0; i < 3; i++) { const ph = (T * 0.9 + i / 3) % 1; ctx.strokeStyle = `rgba(${col},${(1 - ph) * k})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y, 40 + ph * 160, -0.6, 0.6); ctx.stroke(); } }
const big = (c, txt, x, y, col = '#ffd21f', s = 120) => { c.save(); c.font = `400 ${s}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = s * 0.14; c.strokeStyle = '#111'; c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); c.restore(); };

// ------------------------------------------------------------------ Einstellungen
const SHOTS = [];
const S = (s, e, draw) => SHOTS.push({ s, e, draw });

// 1 – HOOK: „Hinter dir steht jemand.“ Dein Gesicht vorn, hinten die Gestalt im Nebel
S(0, 1.85, (ctx, lt, d, u, T) => {
  cam(ctx, 60, -560, lerp(1.55, 1.7, u), 0, T, 0.5);
  riverWorld(ctx, T, { top: -1300, bot: -500 });
  ctx.save(); ctx.translate(-150, -330); ctx.scale(0.55, 0.55); drawFigure(ctx, { ...GU, x: 0, y: 0, head: { look: [0, 0.6] }, armR: [-0.3, -0.4], holding: { R: stick(1) } }); ctx.restore();
  Wd.mist(ctx, T, -520, 0.45, { h: 260 });
  const tr = smooth(0.5, 1.2, lt);
  drawFigure(ctx, { x: 250, y: 120, ...HL, sit: true, pack: false, head: { expr: tr > 0.5 ? 'shock' : 'scared', turn: -tr * 0.8, look: [-tr, -0.1], blink: 0 } });
  return { grade: G.morning.concat([['multiply', '#a8b4c4', 0.3]]), black: 1 - smooth(0, 0.25, lt), vignette: 0.7 };
});
// 2 – „Und er hat kein Gesicht.“ – Push auf die leere Maske
S(1.85, 3.6, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, lerp(2.4, 3.2, ease.in(u)), 0, T, 0.4);
  Wd.forest(ctx, T, -100, { seed: 29, fog: 1.6 });
  drawFigure(ctx, { ...GU, x: 0, y: 40, armR: [-0.3, -0.4], holding: { R: stick(1) } });
  return { grade: G.morning.concat([['multiply', '#a0acbc', 0.35]]), vignette: 0.75, flash: lt < 0.08 ? 0.25 : 0 };
});
// 3 – „Grauer Overall.“ Untersicht, ganzer Körper an der Falle
S(3.6, 5.2, (ctx, lt, d, u, T) => {
  cam(ctx, 0, lerp(-200, -380, ease.inOut(u)), 0.9, 0, T, 0.4);
  riverWorld(ctx, T, { top: -1100, bot: -150 });
  drawFigure(ctx, { ...GU, x: -40, y: 300, scale: 1.15, armR: [-0.3, -0.4], holding: { R: stick(1) } });
  Wd.trap(ctx, 330, 330, 0.4, { chain: false });
  return { grade: G.morning.concat([['multiply', '#b0b8c8', 0.25]]), vignette: 0.65 };
});
// 4 – „Eine glatte, weiße Maske.“ Lichtreflex wandert über die Maske
S(5.2, 7.5, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.3);
  ctx.fillStyle = '#3c4a44'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.forest(ctx, T, 600, { seed: 31, fog: 2 });
  ctx.save(); ctx.translate(0, -60); ctx.scale(4.4, 4.4); drawHead(ctx, { char: GUARD, turn: lerp(0.25, -0.1, u) }); ctx.restore();
  // Reflex
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rx = lerp(-500, 500, ease.inOut(smooth(0.4, 1.9, lt)));
  const g = ctx.createLinearGradient(rx - 120, 0, rx + 120, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -40, 340, 440, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  return { grade: G.morning.concat([['multiply', '#a8b4c4', 0.3]]), vignette: 0.7 };
});
// 5 – „In seiner Hand ein Stab, der leise summt.“
S(7.5, 10.0, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, lerp(1, 1.12, u), 0, T, 0.3);
  ctx.fillStyle = '#56605a'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.forest(ctx, T, 900, { seed: 32, fog: 2 });
  const pulse = 0.75 + 0.25 * Math.sin(T * 9);
  // Ärmel + Handschuh
  tube(ctx, [[700, 900], [140, 260]], 280, GUARD.top, 7); tube(ctx, [[220, 340], [150, 270]], 276, GUARD.topSh, 7);
  Wd.glowStick(ctx, 40, 240, 1.6, -0.3, { on: pulse });
  blob(ctx, [[-20, 120], [120, 60], [210, 150], [200, 300], [60, 330], [-30, 250]]); fillStroke(ctx, GUARD.skin, 7);
  ctx.strokeStyle = '#444a4e'; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(10 + i * 50, 150 + i * 4); ctx.lineTo(0 + i * 50, 250); ctx.stroke(); }
  return { grade: G.morning.concat([['multiply', '#a8b4c4', 0.3]]), vignette: 0.7, after: (c) => { recam(c); waves(c, -280, -500, 0.5, T, '200,235,255'); } };
});
// 6 – „Er sieht dich nicht an. Er sieht die Falle an.“
S(10.0, 12.6, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -320, lerp(1.0, 1.08, u), 0, T, 0.4);
  riverWorld(ctx, T, { top: -1000, bot: -250 });
  drawFigure(ctx, { ...GU, x: -280, y: 180, scale: 0.95, lean: 0.06, armR: [-0.3, -0.4], holding: { R: stick(1) }, head: { look: [0, 1] } });
  Wd.trap(ctx, -20, 260, 0.38, { chain: false });
  drawFigure(ctx, { x: 360, y: 200, scale: 0.85, ...HL, sit: true, pack: false, armL: [0.55, -1.5], armR: [-0.55, 1.5], head: { expr: 'scared', turn: -0.7, look: [-1, 0.3], blink: blinkAt(lt + 1) } });
  drawDog(ctx, { x: 120, y: 230, scale: 0.6, pose: 'stand', flip: true, mouth: 'growl', angry: true, ear: 1, head: { dy: 20 }, tail: -0.2 });
  packBody(ctx, 560, 120, 0.6);
  return { grade: G.morning.concat([['multiply', '#b0b8c8', 0.25]]), vignette: 0.6 };
});
// 7 – „Dann hebt er langsam den Kopf.“
S(12.6, 14.8, (ctx, lt, d, u, T) => {
  const up = ease.inOut(smooth(0.3, 1.8, lt));
  cam(ctx, 0, -620, lerp(2.0, 2.4, u), 0, T, 0.3);
  Wd.forest(ctx, T, -150, { seed: 29, fog: 1.6 });
  drawFigure(ctx, { ...GU, x: 0, y: 40, armR: [-0.3, -0.4], holding: { R: stick(1) }, head: { look: [0, 1 - up * 1.2], tilt: (1 - up) * 0.08 } });
  return { grade: G.morning.concat([['multiply', '#98a4b4', 0.35]]), vignette: 0.75, red: lt > 1.9 ? 0.12 : 0 };
});
// 8 – „Kompass bellt.“
S(14.8, 16.3, (ctx, lt, d, u, T) => {
  cam(ctx, -180, -120, lerp(2.0, 2.2, u), 0, T, 1.2);
  Wd.bank(ctx, T, -1400, { seed: 25 });
  const bark = Math.sin(lt * 14) > 0;
  drawDog(ctx, { x: 0, y: 150, pose: 'stand', flip: true, mouth: lt > 0.15 && bark ? 'open' : 'growl', angry: true, ear: 1, head: { dy: 0, rot: -0.1 }, tail: -0.3 });
  return { grade: G.morning, vignette: 0.65 };
});
// 9 – „Und du rennst den Hang hinauf zwischen die Bäume.“
S(16.3, 19.7, (ctx, lt, d, u, T) => {
  const px = lt * 900;
  cam(ctx, 0, -380, 0.95, -0.06, T, 1.2);
  slope(ctx, T, px, { seed: 41 });
  drawFigure(ctx, { x: 120, y: 200, view: 'side', ...HL, ...walkPose(lt * 13, 1.1), lean: 0.12, head: { expr: 'scared', blink: 0 } });
  drawDog(ctx, { x: -260, y: 230, scale: 0.6, pose: 'stand', walk: lt * 11, limp: 1, ear: 0.6, mouth: 'pant', tail: -0.2 });
  Wd.fern(ctx, 520 - (px * 1.6 % 1500), 360, 260, T); Wd.fern(ctx, 1300 - (px * 1.6 % 1500), 380, 280, T);
  return { grade: G.morning, vignette: 0.6 };
});
// 10 – „Kompass humpelt. Er ist zu langsam.“
S(19.7, 22.2, (ctx, lt, d, u, T) => {
  const px = 3000 + lt * 500;
  cam(ctx, 0, -330, 1.1, -0.05, T, 0.8);
  slope(ctx, T, px, { seed: 42 });
  drawDog(ctx, { x: lerp(-120, -260, u), y: 230, scale: 0.75, pose: 'stand', walk: lt * 7, limp: 1, ear: 0.4, eye: 'sad', mouth: 'pant', head: { dy: 20 }, tail: -0.3 });
  const stop = smooth(1.0, 1.5, lt);
  drawFigure(ctx, { x: lerp(260, 380, stop), y: 200, scale: 0.9, view: 'side', ...HL, ...walkPose(lt * 12 * (1 - stop), 1 - stop), head: { expr: 'worried', blink: 0, turn: 0 }, flip: stop > 0.5 });
  return { grade: G.morning, vignette: 0.6 };
});
// 11 – „Du hebst ihn hoch. Er ist schwer.“
S(22.2, 24.6, (ctx, lt, d, u, T) => {
  const lift = ease.out(smooth(0.1, 0.9, lt)), wob = Math.sin(T * 7) * 6 * lift;
  cam(ctx, 0, -470, lerp(1.45, 1.55, u), 0, T, 0.6);
  woods(ctx, T, { gy: -150, seed: 43, rays: false, trees: [[-650, 260, 3], [700, 300, 7]], ferns: [] });
  const y = 120 + (1 - lift) * 60;
  drawFigure(ctx, { x: 0, y, ...HL, armL: [0.3, -1.7], armR: [-0.3, 1.7], head: { expr: lt > 1.2 ? 'effort' : 'determined', blink: blinkAt(lt) } });
  ctx.save(); ctx.translate(wob, y - 440 + 150 + (1 - lift) * 200); drawDog(ctx, { x: -40, y: 0, scale: 0.62, pose: 'lie', head: { dy: -10, rot: -0.2 }, ear: 0.6, eye: 'open', tail: 0, shadow: false }); ctx.restore();
  for (const sx of [-110, 110]) { ellipse(ctx, sx + wob, y - 440 + 150 + (1 - lift) * 200 - 40, 24, 22); fillStroke(ctx, HERO.skin, 5); }
  return { grade: G.morning, vignette: 0.6, after: (c) => { recam(c); if (lt > 1.4) { c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 6; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 160, -820); c.lineTo(s * 200, -860); c.stroke(); } } } };
});
// 12 – „Hinter dir: Schritte. Ruhig. Gleichmäßig.“
S(24.6, 28.3, (ctx, lt, d, u, T) => {
  cam(ctx, lerp(-80, 80, u), -420, 1.0, 0, T, 0.3);
  woods(ctx, T, { gy: -120, seed: 44, rays: false, fog: 1.8, trees: [[-650, 280, 3], [640, 300, 7]], ferns: [] });
  const w = walkPose(lt * 3.2, 0.45);
  drawFigure(ctx, { ...GU, x: lerp(-200, 140, u), y: 220, scale: 0.75, view: 'side', ...w, armR: [-0.7, -0.6], holding: { R: stick(1) } });
  Wd.mist(ctx, T, 100, 0.6, { h: 300 });
  Wd.fern(ctx, -420, 420, 320, T); Wd.fern(ctx, 480, 460, 340, T);
  return { grade: G.morning.concat([['multiply', '#9aa6b6', 0.35]]), vignette: 0.75 };
});
// 13 – „Er rennt nicht. Er muss nicht rennen.“
S(28.3, 30.6, (ctx, lt, d, u, T) => {
  cam(ctx, 40, -620, lerp(1.9, 2.15, u), 0, T, 0.3);
  woods(ctx, T, { gy: -120, seed: 44, rays: false, fog: 2, trees: [[-560, 240, 3]], ferns: [] });
  drawFigure(ctx, { ...GU, x: 80, y: 40, armR: [-0.3, -0.4], holding: { R: stick(1) }, head: { tilt: smooth(1.0, 1.8, lt) * 0.22 } });
  Wd.tree(ctx, 560, 200, 300, { seed: 9 });
  return { grade: G.morning.concat([['multiply', '#98a4b4', 0.4]]), vignette: 0.8 };
});
// 14 – „Vor dir: ein Zaun aus Stacheldraht.“
S(30.6, 33.4, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -360, lerp(0.95, 1.05, u), 0, T, 0.5);
  woods(ctx, T, { gy: -260, seed: 45, rays: false, fog: 1.4, trees: [[-700, 220, 3], [740, 240, 7]], ferns: [] });
  Wd.barbed(ctx, -1200, 1200, 120, 330, { t: T, step: 460 });
  const stop = smooth(0, 0.35, lt);
  drawFigure(ctx, { x: 20, y: lerp(520, 470, stop), scale: 1.0, ...HL, view: 'back', armL: [0.3, 0], armR: [-0.3, 0] });
  return { grade: G.morning, vignette: 0.6 };
});
// 15 – „Kein Weg drumherum.“
S(33.4, 34.8, (ctx, lt, d, u, T) => {
  cam(ctx, lerp(-500, 500, ease.inOut(u)), -260, 1.1, 0, T, 0.4);
  woods(ctx, T, { gy: -260, seed: 46, rays: false, fog: 1.6, trees: [[-900, 220, 3], [900, 240, 7]], ferns: [] });
  Wd.barbed(ctx, -2200, 2200, 160, 340, { t: T, step: 460 });
  Wd.mist(ctx, T, -100, 0.5);
  return { grade: G.morning, vignette: 0.65 };
});
// 16 – „Du schiebst Kompass unten durch.“
S(34.8, 36.5, (ctx, lt, d, u, T) => {
  cam(ctx, lerp(-150, 100, u), 80, 1.7, 0, T, 0.5);
  woods(ctx, T, { gy: -360, seed: 47, rays: false, trees: [], ferns: [] });
  Wd.ground(ctx, T, 60, { seed: 47 });
  const k = ease.inOut(smooth(0.1, 1.5, lt));
  drawDog(ctx, { x: lerp(-380, 260, k), y: 260, scale: 0.7, pose: 'lie', head: { dy: 10, rot: 0 }, ear: 0.3, eye: 'open', tail: 0 });
  hand(ctx, lerp(-620, -100, k), 300, 0.55, { rot: Math.PI / 2 + 0.2, band: true, flip: true });
  Wd.barbed(ctx, -1100, 1100, 300, 400, { t: T, rows: [0.42, 0.75], sag: 30, shake: 2 });
  return { grade: G.morning, vignette: 0.6 };
});
// 17 – „Dann kriechst du hinterher.“
S(36.5, 38.1, (ctx, lt, d, u, T) => {
  const x = lerp(-600, -180, u);
  cam(ctx, x + 330, 80, 1.5, 0, T, 0.5);
  woods(ctx, T, { gy: -360, seed: 47, rays: false, trees: [], ferns: [] });
  Wd.ground(ctx, T, 60, { seed: 47 });
  ctx.save(); ctx.translate(x, 300 - 64); ctx.rotate(Math.PI / 2); drawFigure(ctx, { x: 0, y: 0, view: 'side', ...HL, shadow: false, armL: [-2.7 + Math.sin(lt * 8) * 0.25, 0.2], armR: [-2.9 - Math.sin(lt * 8) * 0.25, 0.1], legL: [Math.sin(lt * 8) * 0.2, 0], legR: [-Math.sin(lt * 8) * 0.2, 0], head: { expr: 'effort', tilt: -0.5 } }); ctx.restore();
  Wd.barbed(ctx, -1100, 1100, 300, 400, { t: T, rows: [0.42, 0.75], sag: 30, shake: 2 });
  return { grade: G.morning, vignette: 0.6 };
});
// 18 – „Der Draht reißt dir den linken Arm auf.“
S(38.1, 40.2, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.6);
  floorClose(ctx, 48, undefined, { leaves: 60 });
  const x = lerp(-420, 120, ease.out(smooth(0, 0.9, lt)));
  const cut = smooth(0.45, 0.75, lt);
  hand(ctx, x, 120, 1.25, { rot: Math.PI / 2 + 0.05, band: true, flip: true, wound: cut });
  // Draht im Vordergrund
  reset(ctx); ctx.save(); ctx.translate(0, 0);
  const sh = lt > 0.45 && lt < 0.9 ? Math.sin(T * 70) * 10 : 0;
  ctx.beginPath(); for (let xx = -40; xx < W + 40; xx += 20) ctx.lineTo(xx, 820 + Math.sin(xx * 0.004) * 30 + sh); ctx.lineWidth = 16; ctx.strokeStyle = '#2e3236'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#8a9096'; ctx.stroke();
  for (let xx = 60; xx < W; xx += 200) { const yy = 820 + Math.sin(xx * 0.004) * 30 + sh; ctx.beginPath(); ctx.moveTo(xx - 30, yy - 30); ctx.lineTo(xx + 30, yy + 30); ctx.moveTo(xx + 30, yy - 30); ctx.lineTo(xx - 30, yy + 30); ctx.lineWidth = 12; ctx.strokeStyle = '#2e3236'; ctx.stroke(); }
  ctx.restore();
  return { grade: G.morning, vignette: 0.6, red: lt > 0.5 && lt < 0.8 ? 0.35 : 0, flash: lt > 0.5 && lt < 0.6 ? 0.2 : 0 };
});
// 19 – „Tief.“ – Schmerz
S(40.2, 41.4, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, lerp(2.4, 2.6, u), 0.05, T, 1.4);
  woods(ctx, T, { gy: -130, seed: 47, rays: false, trees: [], ferns: [] });
  drawFigure(ctx, { x: 0, y: 40, ...HL, wound: true, head: { expr: 'effort', tilt: 0.1 } });
  return { grade: G.morning.concat([['multiply', '#e0a0a0', 0.2]]), vignette: 0.75 };
});
// 20 – „Du rennst weiter … bis die Schritte verstummen.“
S(41.4, 43.9, (ctx, lt, d, u, T) => {
  const stop = smooth(1.3, 1.8, lt), px = 8000 + lt * 700 * (1 - stop * 0.9);
  cam(ctx, 0, -380, 1.0, -0.03, T, 1 - stop * 0.8);
  slope(ctx, T, px, { seed: 48, fog: 1.4 });
  const w = walkPose(lt * 13, 1.1 * (1 - stop));
  drawFigure(ctx, { x: 60, y: 200, view: 'side', ...HL, wound: true, ...w, lean: 0.12 * (1 - stop) + 0.25 * stop, armR: stop > 0.5 ? [-0.2, 0.3] : w.armR,
    holding: stop > 0.5 ? null : null, head: { expr: stop > 0.5 ? 'tired' : 'scared', blink: 0, e: stop > 0.5 ? { mouth: 'open', open: 0.5 } : {} } });
  drawDog(ctx, { x: -300, y: 230, scale: 0.6, pose: stop > 0.7 ? 'sit' : 'stand', walk: stop > 0.7 ? null : lt * 10, limp: 1, mouth: 'pant', ear: 0.5 });
  return { grade: G.morning, vignette: 0.6 };
});
// 21 – „Dann bindest du die Wunde ab.“
S(43.9, 45.4, (ctx, lt, d, u, T) => {
  cam(ctx, 40, -380, lerp(1.35, 1.45, u), 0, T, 0.4);
  woods(ctx, T, { gy: -260, seed: 49, rays: true, trees: [[-80, 520, 5]], ferns: [[-500, 0, 200]] });
  drawFigure(ctx, { x: 60, y: 150, ...HL, sit: true, wound: true, armL: [0.9, -1.4], armR: [-0.5, 1.3], head: { expr: 'worried', look: [0.6, 0.7], blink: blinkAt(lt) } });
  drawDog(ctx, { x: -380, y: 170, scale: 0.6, pose: 'lie', eye: 'open', ear: 0.6, head: { dy: 20 } });
  return { grade: G.morning, vignette: 0.6 };
});
// 22 – „Mit einem Streifen Stoff vom Hoodie.“
S(45.4, 47.4, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 320, 1.15, 0, T, 0.4);
  ctx.fillStyle = HERO.top; ctx.fillRect(-1400, -1800, 2800, 2300);
  ctx.fillStyle = HERO.topSh; ctx.fillRect(-1400, 500, 2800, 140); ctx.strokeStyle = LINE; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-1400, 500); ctx.lineTo(1400, 500); ctx.stroke();
  ctx.fillStyle = HERO.pants; ctx.fillRect(-1400, 640, 2800, 1400);
  ctx.beginPath(); ctx.moveTo(-1400, 640); ctx.lineTo(1400, 640); ctx.stroke();
  const rip = ease.inOut(smooth(0.3, 1.4, lt));
  // abgerissener Streifen
  ctx.save(); ctx.translate(lerp(0, 120, rip), lerp(0, -260, rip)); ctx.rotate(-rip * 0.2);
  ctx.beginPath(); ctx.moveTo(-420, 500); ctx.lineTo(-420 + 520 * Math.max(rip, 0.05), 500); ctx.lineTo(-420 + 520 * Math.max(rip, 0.05), 640); ctx.lineTo(-420, 640); ctx.closePath(); fillStroke(ctx, HERO.topSh, 7);
  ctx.restore();
  if (rip > 0) { ctx.fillStyle = HERO.pants; ctx.beginPath(); ctx.moveTo(-420, 640); ctx.lineTo(-420, 520); for (let i = 0; i <= 10; i++) ctx.lineTo(-420 + i * 52 * rip, 520 + (i % 2) * 20); ctx.lineTo(-420 + 520 * rip, 640); ctx.closePath(); ctx.fill(); }
  hand(ctx, -480, 560, 1.0, { rot: Math.PI / 2 - 0.2, flip: true, band: true, wound: 1 });
  hand(ctx, lerp(140, 260, rip), lerp(560, 300, rip), 1.0, { rot: -Math.PI / 2 + 0.3 });
  return { grade: G.morning, vignette: 0.6, flash: lt > 0.8 && lt < 0.9 ? 0.12 : 0 };
});
// 23 – „Und der Kordel.“
S(47.4, 48.4, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.4);
  ctx.fillStyle = HERO.top; ctx.fillRect(-1400, -1800, 2800, 3600);
  blob(ctx, [[-700, -900], [-500, -1100], [0, -980], [500, -1100], [700, -900], [0, -620]]); fillStroke(ctx, HERO.topSh, 8);
  const pull = ease.inOut(smooth(0.25, 0.95, lt));
  // linke Kordel bleibt, rechte wird herausgezogen
  for (const [x, k] of [[-160, 0], [160, pull]]) { ctx.beginPath(); ctx.moveTo(x, -760 - k * 300); ctx.lineTo(x + 20, 200 - k * 1100); ctx.lineWidth = 34; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 24; ctx.strokeStyle = '#fff'; ctx.stroke(); }
  hand(ctx, 200, 300 - pull * 1100, 0.9, { rot: Math.PI });
  return { grade: G.morning, vignette: 0.6 };
});
// 24 – „Es blutet durch.“
S(48.4, 49.6, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, lerp(1, 1.12, u), 0, T, 0.4);
  floorClose(ctx, 50, undefined, { leaves: 50 });
  hand(ctx, 0, 60, 1.6, { rot: Math.PI / 2 + 0.1, band: true, flip: true, bandage: true, bandageBlood: lerp(0.1, 0.8, ease.out(u)) });
  return { grade: G.morning, vignette: 0.65 };
});
// 25 – „Dein Magen knurrt. Seit gestern hast du nichts gegessen.“
S(49.6, 52.9, (ctx, lt, d, u, T) => {
  cam(ctx, 40, -380, lerp(1.35, 1.45, u), 0, T, 0.4);
  woods(ctx, T, { gy: -260, seed: 49, rays: true, trees: [[-80, 520, 5]], ferns: [[-500, 0, 200]] });
  drawFigure(ctx, { x: 60, y: 150, ...HB, sit: true, armL: [0.2, -1.2], armR: [-0.2, 1.2], head: { expr: 'tired', look: [0, 0.6], blink: blinkAt(lt) } });
  drawDog(ctx, { x: -290, y: 170, scale: 0.6, pose: 'sit', eye: 'open', ear: 0.8, head: { rot: lt > 1.2 ? 0.3 : 0 } });
  return { grade: G.morning, vignette: 0.6, after: (c) => { recam(c); const k = smooth(0.1, 0.3, lt) * (1 - smooth(1.2, 1.5, lt)); c.strokeStyle = `rgba(255,255,255,${k})`; c.lineWidth = 6; for (let i = 0; i < 3; i++) { c.beginPath(); for (let x = 0; x < 120; x += 10) c.lineTo(180 + x, -150 + i * 30 + Math.sin(x * 0.15 + T * 20) * 8); c.stroke(); } } };
});
// 26 – „Dann hebt Kompass die Nase. Rauch.“
S(52.9, 55.6, (ctx, lt, d, u, T) => {
  cam(ctx, 180, -180, lerp(2.0, 2.15, u), 0, T, 0.4);
  woods(ctx, T, { gy: -900, seed: 50, rays: true, trees: [], ferns: [] });
  Wd.ground(ctx, T, 200, { seed: 50 });
  const up = ease.inOut(smooth(0.2, 0.9, lt));
  drawDog(ctx, { x: 0, y: 160, pose: 'sit', ear: lerp(0.6, 1, up), head: { rot: -0.45 * up, dy: -10 * up }, eye: 'open' });
  const sm = smooth(1.8, 2.4, lt);
  if (sm > 0) E.smoke(ctx, 520, -500, T, 70, { n: 8, h: 6, a: sm, drift: -0.6 });
  return { grade: G.morning, vignette: 0.6 };
});
// 27 – „Zwischen den Bäumen: ein Lager.“
S(55.6, 57.9, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -220, lerp(0.8, 0.9, ease.inOut(u)), 0, T, 0.4);
  camp(ctx, T);
  Wd.fern(ctx, -420, 760, 420, T); Wd.fern(ctx, 380, 800, 460, T);
  drawFigure(ctx, { x: -120, y: 820, scale: 1.1, ...HB, view: 'back', armL: [0.2, 0], armR: [-0.2, 0] });
  drawDog(ctx, { x: 250, y: 840, scale: 0.75, pose: 'sit', ear: 1, flip: false });
  return { grade: G.day, vignette: 0.6 };
});
// 28 – „Die Feuerstelle ist noch warm.“
S(57.9, 59.8, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.3);
  floorClose(ctx, 52, undefined, { base: '#4e5a34', leaves: 40, ferns: false });
  Wd.firepit(ctx, 0, 300, 2.6, T, { embers: 0.9 });
  E.smoke(ctx, 0, 200, T, 160, { n: 10, h: 7, a: 0.8 });
  const k = ease.out(smooth(0.2, 1.0, lt));
  hand(ctx, lerp(-200, 40, k), lerp(-500, -260, k), 1.05, { rot: Math.PI - 0.3, flip: true, band: true });
  return { grade: G.day, vignette: 0.6, after: (c) => { recam(c); glow(c, 0, 280, 500, 'rgba(255,120,40,0.25)'); } };
});
// 29 – „Die Zelte sind zerrissen.“
S(59.8, 61.4, (ctx, lt, d, u, T) => {
  cam(ctx, -430, -260, lerp(1.6, 1.75, u), 0, T, 0.4);
  Wd.forest(ctx, T, -500, { seed: 53, fog: 1 });
  Wd.ground(ctx, T, -60, { seed: 53 });
  Wd.tent(ctx, -430, 0, 1.0, { t: T * 2, col: '#3f6e8c', sh: '#2c5068' });
  return { grade: G.day, vignette: 0.6 };
});
// 30 – „Niemand ist da.“
S(61.4, 62.6, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -300, lerp(0.75, 0.7, u), 0, T, 0.3);
  camp(ctx, T);
  const tr = Math.sin(lt * 2.4) * 0.8;
  drawFigure(ctx, { x: -60, y: 380, scale: 0.7, ...HB, armL: [0.3, 0], armR: [-0.3, 0], head: { expr: 'worried', turn: tr, look: [tr, 0], blink: blinkAt(lt) } });
  drawDog(ctx, { x: 260, y: 400, scale: 0.45, pose: 'stand', head: { dy: 40, rot: 0.3 }, ear: 0.6 });
  return { grade: G.day, vignette: 0.6 };
});
// 31 – „Auf einem Baumstumpf liegen drei Armbänder.“
S(62.6, 65.4, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -280, lerp(1.4, 1.9, ease.inOut(u)), 0, T, 0.3);
  Wd.forest(ctx, T, -700, { seed: 54, fog: 1.2 });
  Wd.ground(ctx, T, -300, { seed: 54 });
  Wd.stump(ctx, 0, 100, 1.2);
  for (const [x, n, r] of [[-110, '04', -0.15], [10, '05', 0.08], [120, '06', -0.05]]) Wd.cutBand(ctx, x, -150 + Math.abs(x) * 0.05, 0.38, n, r);
  return { grade: G.day, vignette: 0.6 };
});
// 32 – „Orange. Wie deins.“
S(65.4, 67.6, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.3);
  ctx.fillStyle = '#d9b27a'; ctx.fillRect(-1400, -1800, 2800, 3600);
  ctx.strokeStyle = 'rgba(120,80,40,0.5)'; ctx.lineWidth = 6; for (const r of [300, 600, 900, 1200]) { ellipse(ctx, 40, -200, r, r * 0.7); ctx.stroke(); }
  for (const [x, y, n, r] of [[-280, -360, '04', -0.25], [120, -420, '05', 0.12], [-80, -80, '06', -0.06]]) Wd.cutBand(ctx, x, y, 1.15, n, r);
  const k = ease.out(smooth(0.2, 0.8, lt));
  hand(ctx, lerp(700, 330, k), lerp(1000, 520, k), 1.1, { rot: -0.5, flip: true, band: true });
  return { grade: G.day, vignette: 0.55 };
});
// 33 – „04. 05. 06. Alle aufgeschnitten.“
S(67.6, 72.6, (ctx, lt, d, u, T) => {
  const tx = T < 69.0 ? -330 : T < 70.2 ? 0 : 330, prog = T < 71.3 ? 0 : ease.inOut(smooth(71.3, 72.0, T));
  const p = ease.inOut(smooth(0, 0.3, (T - (T < 69.0 ? 67.6 : T < 70.2 ? 69.0 : 70.2))));
  cam(ctx, lerp(tx, 450, prog), lerp(0, -10, prog), lerp(2.3, 3.6, prog), 0, T, 0.3);
  ctx.fillStyle = '#d9b27a'; ctx.fillRect(-1400, -1800, 2800, 3600);
  ctx.strokeStyle = 'rgba(120,80,40,0.5)'; ctx.lineWidth = 4; for (const r of [300, 600, 900]) { ellipse(ctx, 0, 0, r, r * 0.7); ctx.stroke(); }
  [['04', -330, -0.08], ['05', 0, 0.06], ['06', 330, -0.04]].forEach(([n, x, r], i) => {
    const on = (i === 0 && T >= 67.6) || (i === 1 && T >= 69.0) || (i === 2 && T >= 70.2);
    Wd.cutBand(ctx, x, 0, 0.62, n, r, { glow: on ? 0.6 * (1 - p * 0.3) : 0 });
  });
  return { grade: G.day, vignette: 0.6, red: prog > 0.9 ? 0.08 : 0 };
});
// 34 – „Du bist nicht der Einzige hier.“
S(72.6, 74.4, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, lerp(2.2, 2.4, u), 0, T, 0.4);
  Wd.forest(ctx, T, -150, { seed: 55, fog: 1.4 });
  drawFigure(ctx, { x: 0, y: 40, ...HB, head: { expr: 'scared', look: [0.3, 0.2], blink: blinkAt(lt + 1) } });
  return { grade: G.day, vignette: 0.65 };
});
// 35 – „Und die anderen … sind verschwunden.“
S(74.4, 76.9, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -300, lerp(0.8, 0.66, ease.inOut(u)), 0, T, 0.3);
  camp(ctx, T, { fog: 1.6 });
  drawFigure(ctx, { x: -60, y: 380, scale: 0.6, ...HB, armL: [0.2, 0], armR: [-0.2, 0], head: { expr: 'sad', look: [0, 0.5] } });
  drawDog(ctx, { x: 160, y: 400, scale: 0.4, pose: 'sit', ear: 0.6 });
  Wd.mist(ctx, T, 200, 0.5);
  return { grade: G.day.concat([['multiply', '#b0b8c0', 0.3]]), vignette: 0.7 };
});
// 36 – „Kompass erstarrt.“
S(76.9, 78.5, (ctx, lt, d, u, T) => {
  cam(ctx, -180, -150, lerp(2.0, 2.3, ease.in(u)), 0, T, 0.3);
  Wd.forest(ctx, T, -700, { seed: 56, fog: 1.6 });
  Wd.ground(ctx, T, -200, { seed: 56 });
  drawDog(ctx, { x: 0, y: 150, pose: 'stand', flip: true, ear: 1, eye: 'wide', head: { rot: -0.05 }, tail: -0.1 });
  return { grade: G.day.concat([['multiply', '#a8b0c0', 0.35]]), vignette: 0.75 };
});
// 37 – „Dann zischt etwas an deinem Ohr vorbei.“ (Zeitlupe)
S(78.5, 80.95, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, 2.6, 0, T, 0.2);
  Wd.forest(ctx, T, -150, { seed: 57, fog: 1.4 });
  drawFigure(ctx, { x: 0, y: 40, view: 'side', ...HB, flip: true, head: { expr: lt > 1.3 ? 'shock' : 'scared', blink: 0 } });
  const k = smooth(1.1, 1.6, lt);
  if (k > 0 && k < 1) {
    const ax = lerp(-900, 900, k), ay = -680;
    Wd.arrow(ctx, ax, ay, 0.7, 0);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 4; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(ax - 400 - i * 60, ay - 30 + i * 15); ctx.lineTo(ax - 900, ay - 30 + i * 15); ctx.stroke(); }
  }
  return { grade: G.day.concat([['multiply', '#a8b0c0', 0.3]]), vignette: 0.7, flash: lt > 1.3 && lt < 1.4 ? 0.15 : 0 };
});
// 38 – „Ein Pfeil.“ – Einschlag im Stamm
S(80.95, 82.15, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, lt < 0.25 ? 3 : 0.3);
  Wd.tree(ctx, 0, 1800, 900, { seed: 12, top: -2400 });
  Wd.arrow(ctx, -300, -40, 2.6, Math.PI + 0.12, { vib: 1 - smooth(0, 1.0, lt), t: T, buried: true, len: 280 });
  return { grade: G.day, vignette: 0.65, flash: lt < 0.06 ? 0.3 : 0 };
});
// 39 – „Eine Handbreit neben deinem Kopf.“
S(82.15, 84.05, (ctx, lt, d, u, T) => {
  cam(ctx, 90, -520, lerp(1.9, 2.0, u), 0, T, 0.3);
  Wd.forest(ctx, T, -150, { seed: 57, fog: 1.2 });
  Wd.tree(ctx, 0, 200, 420, { seed: 12 });
  drawFigure(ctx, { x: 0, y: 140, ...HB, armL: [0.25, 0.1], armR: [-0.25, -0.1], head: { expr: 'shock', look: [0.9, -0.3], turn: 0.3, blink: 0 } });
  Wd.arrow(ctx, 150, -470, 1.0, Math.PI + 0.06, { buried: true, len: 380 });
  return { grade: G.day.concat([['multiply', '#a8b0c0', 0.3]]), vignette: 0.7 };
});
// 40 – Lena: Auge hinter der Sehne („Beweg dich nicht, Sieben.“)
S(84.05, 86.0, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, lerp(1, 1.06, u), 0, T, 0.3);
  ctx.fillStyle = '#2f4436'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.forest(ctx, T, 700, { seed: 58, fog: 1.2 });
  ctx.save(); ctx.translate(-60, -120); ctx.scale(4.2, 4.2);
  drawHead(ctx, { char: LENA, expr: 'determined', turn: 0.35, look: [0.9, 0], talk: talk(T, 84.2, 85.9), e: { brows: -0.7 } }); ctx.restore();
  // Sehne + Pfeil im Vordergrund
  ctx.beginPath(); ctx.moveTo(250, -1800); ctx.lineTo(80, 160); ctx.lineTo(250, 1800); ctx.lineWidth = 6; ctx.strokeStyle = '#eee'; ctx.stroke();
  Wd.arrow(ctx, 1500, 160, 1.4, 0, { len: 1440 });
  // Blätter vorn
  for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(-600 + i * 260, 1100 + (i % 2) * 200); ctx.rotate(-0.6 + i * 0.3); blob(ctx, [[0, 0], [120, -60], [300, 0], [120, 60]]); fillStroke(ctx, '#2c5a36', 6); ctx.restore(); }
  return { grade: G.day.concat([['multiply', '#90a090', 0.35]]), vignette: 0.75 };
});
// 41 – Lena mit gespanntem Bogen („Du bist tot. Ich hab dich begraben.“)
S(86.0, 88.45, (ctx, lt, d, u, T) => {
  cam(ctx, -60, -520, lerp(1.55, 1.7, u), 0, T, 0.3);
  woods(ctx, T, { gy: -150, seed: 59, rays: true, rx: 300, trees: [[620, 280, 7]], ferns: [] });
  drawFigure(ctx, { ...LE, x: 40, y: 60, view: 'side', flip: true, armL: [-1.57, 0], armR: [1.75, -3.25],
    holding: { L: (c) => { Wd.bow(c, 0, 0, 0.62, 0, { draw: 0.85, arrow: true }); } },
    head: { expr: 'determined', talk: talk(T, 86.0, 88.3), e: { brows: -0.7 }, blink: blinkAt(lt + 2) } });
  Wd.fern(ctx, -300, 360, 380, T); Wd.fern(ctx, 300, 400, 360, T);
  return { grade: G.day.concat([['multiply', '#98a898', 0.3]]), vignette: 0.65 };
});
// 42 – Abspann
S(88.45, 200, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -500, lerp(0.95, 1.02, clamp(lt / 3.5)), 0, T, 0.3);
  Wd.forest(ctx, T, -100, { seed: 60, fog: 1.6 });
  ctx.save(); ctx.translate(260, -100); ctx.scale(0.8, 0.8); ctx.globalAlpha = 0.85;
  drawFigure(ctx, { ...LE, x: 0, y: 0, view: 'side', flip: true, armL: [-1.57, 0], armR: [1.75, -3.25], holding: { L: (c) => Wd.bow(c, 0, 0, 0.62, 0, { draw: 0.85, arrow: true }) }, head: { expr: 'determined' } }); ctx.restore();
  Wd.tree(ctx, -300, 200, 300, { seed: 4 });
  Wd.mist(ctx, T, -150, 0.6);
  return { grade: G.day.concat([['multiply', '#708090', 0.5]]), vignette: 0.8, black: smooth(3.2, 3.5, lt), after: (c) => {
    reset(c);
    const k = clamp((lt - 0.2) / 0.4);
    c.save(); c.globalAlpha = k; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.translate(W / 2, 470); c.scale(lerp(1.3, 1, ease.back(k)), lerp(1.3, 1, ease.back(k)));
    c.font = '400 150px Anton'; c.lineWidth = 22; c.strokeStyle = '#111';
    c.strokeText('BIST DU', 0, -80); c.fillStyle = '#fff'; c.fillText('BIST DU', 0, -80);
    c.strokeText('WIRKLICH TOT?', 0, 90); c.fillStyle = '#ffd21f'; c.fillText('WIRKLICH TOT?', 0, 90);
    c.restore();
    const k2 = clamp((lt - 0.9) / 0.4);
    c.save(); c.globalAlpha = k2; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '400 92px Anton'; c.lineWidth = 16; c.strokeStyle = '#111'; c.strokeText('FOLGE 4 KOMMT', W / 2, 1180); c.fillStyle = '#ff8a1f'; c.fillText('FOLGE 4 KOMMT', W / 2, 1180);
    c.font = '800 46px Montserrat'; c.lineWidth = 11;
    for (const [i, s] of ['WER IST SIE?', 'SCHREIB DEINE THEORIE'].entries()) { c.strokeText(s, W / 2, 1330 + i * 64); c.fillStyle = '#fff'; c.fillText(s, W / 2, 1330 + i * 64); }
    c.restore();
  } };
});

// ------------------------------------------------------------------ Bild zusammensetzen
function badgeText(t) {
  if (t < 2.0 || t >= 88.45) return null;
  if (t < 41.4) return 'TAG 2 · 07:33';
  if (t < 55.6) return 'TAG 2 · 08:40';
  return 'TAG 2 · 09:15';
}
export function render(ctx, t) {
  reset(ctx); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.s, d = Math.min(sh.e, duration) - sh.s;
  ctx.save(); const o = sh.draw(ctx, lt, d, clamp(lt / d), t) || {}; ctx.restore();
  post(ctx, t, o);
  if (t > 1.85 && t < 2.15) glitch(ctx, t, 1 - (t - 1.85) / 0.3);
  if (t > 80.95 && t < 81.2) glitch(ctx, t, 0.6);
  seriesHeader(ctx, 3, Math.min(smooth(0.2, 0.6, t), 1 - smooth(1.6, 1.85, t)));
  const bt = badgeText(t); if (bt) infoBadge(ctx, bt, 1);
  if (t > 86.0 && t < 88.45) nameCard(ctx, t - 86.0, 2.45, '???', 'SIE KENNT DEINE NUMMER', { color: '#7fc8f0', subColor: '#bfe9ff' });
  drawSubs(ctx, t, CHUNKS);
}

// ------------------------------------------------------------------ Sonderbilder
const lab = (ctx, s, x, y) => { ctx.fillStyle = '#22170f'; ctx.font = '800 32px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(s, x, y); ctx.textAlign = 'left'; };
function sheet(ctx, title, C, views, note, swatches) {
  reset(ctx); ctx.fillStyle = '#efe8d6'; ctx.fillRect(0, 0, 2600, 1500);
  ctx.fillStyle = '#22170f'; ctx.font = '400 84px Anton'; ctx.textAlign = 'left'; ctx.fillText(title, 60, 110);
  views(); ctx.font = '700 30px Montserrat';
  swatches.forEach(([n, c], i) => { const x = 1700 + (i % 4) * 220, y = 920 + Math.floor(i / 4) * 230; ctx.fillStyle = c; ctx.fillRect(x, y, 90, 90); ctx.strokeStyle = '#22170f'; ctx.lineWidth = 4; ctx.strokeRect(x, y, 90, 90); ctx.fillStyle = '#22170f'; ctx.fillText(n, x, y + 130); ctx.fillText(c, x, y + 170); });
  ctx.font = '600 30px Montserrat'; ctx.fillStyle = '#22170f'; ctx.fillText(note, 60, 1450);
}
export const special = {
  lena: { w: 2600, h: 1500, draw(ctx) {
    sheet(ctx, 'GRENZWALD – FIGURENBLATT: LENA („NUMMER 03“)', LENA, () => {
      drawFigure(ctx, { ...LE, x: 250, y: 1150, scale: 1.05, head: { expr: 'neutral' } }); lab(ctx, 'vorne', 250, 1230);
      drawFigure(ctx, { ...LE, x: 650, y: 1150, scale: 1.05, view: 'side' }); lab(ctx, 'Seite', 650, 1230);
      drawFigure(ctx, { ...LE, x: 1030, y: 1150, scale: 1.05, view: 'back' }); lab(ctx, 'hinten', 1030, 1230);
      drawFigure(ctx, { ...LE, x: 1440, y: 1150, scale: 1.05, view: 'side', armL: [-1.57, 0], armR: [1.75, -3.25], holding: { L: (c) => Wd.bow(c, 0, 0, 0.62, 0, { draw: 0.85, arrow: true }) }, head: { expr: 'determined', e: { brows: -0.7 } } }); lab(ctx, 'mit Bogen', 1440, 1230);
      [['neutral', 'neutral'], ['determined', 'entschlossen'], ['smallsmile', 'trocken'], ['scared', 'erschrocken']].forEach(([ex, n], i) => {
        ctx.save(); ctx.translate(1820 + i * 200, 330); ctx.scale(0.75, 0.75); drawHead(ctx, { char: LENA, expr: ex === 'smallsmile' ? 'calm' : ex, e: ex === 'determined' ? { brows: -0.7 } : {} }); ctx.restore(); lab(ctx, n, 1820 + i * 200, 460);
      });
      ctx.save(); ctx.translate(2120, 690); ctx.scale(1.6, 1.6); ctx.beginPath(); ctx.roundRect(-70, -26, 140, 52, 12); fillStroke(ctx, LENA.tape, 6); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 24, -26); ctx.lineTo(i * 24 + 10, 26); ctx.stroke(); } ctx.restore();
      lab(ctx, 'Armband 03 links, mit Klebeband umwickelt', 2120, 800);
    }, 'Mitte 20 · schwarzer Bob, seitlicher Pony · Narbe durch die RECHTE Augenbraue · olivgrüne Feldjacke · Köcher rechts hinten · Bogen in der linken Hand', [['Haut', LENA.skin], ['Haare', LENA.hair], ['Jacke', LENA.top], ['Hose', LENA.pants], ['Stiefel', LENA.shoe], ['Augen', LENA.iris], ['Klebeband', LENA.tape], ['Köcher', '#7a4a2a']]);
  } },
  waechter: { w: 2600, h: 1500, draw(ctx) {
    sheet(ctx, 'GRENZWALD – FIGURENBLATT: WÄCHTER (LUMEN)', GUARD, () => {
      drawFigure(ctx, { ...GU, x: 300, y: 1150, scale: 1.05, armR: [-0.3, -0.4], holding: { R: stick(1) } }); lab(ctx, 'vorne, Leuchtstab', 300, 1230);
      drawFigure(ctx, { ...GU, x: 720, y: 1150, scale: 1.05, view: 'side', armR: [-0.7, -0.6], holding: { R: stick(1) } }); lab(ctx, 'Seite', 720, 1230);
      drawFigure(ctx, { ...GU, x: 1110, y: 1150, scale: 1.05, view: 'back' }); lab(ctx, 'hinten', 1110, 1230);
      ctx.save(); ctx.translate(1500, 520); ctx.scale(1.8, 1.8); drawHead(ctx, { char: GUARD }); ctx.restore(); lab(ctx, 'Maske: glatt, KEIN Gesicht', 1500, 780);
      ctx.save(); ctx.translate(2050, 520); ctx.scale(1.8, 1.8); drawHead(ctx, { char: GUARD, view: 'side' }); ctx.restore(); lab(ctx, 'Profil', 2050, 780);
    }, 'Grauer Overall mit LUMEN-Abzeichen · Kapuze · weiße Maske ohne Gesicht · dunkle Handschuhe · schwarze Stiefel · Leuchtstab · rennen nie', [['Overall', GUARD.top], ['Schatten', GUARD.topSh], ['Maske', GUARD.mask], ['Handschuh', GUARD.skin], ['Stiefel', GUARD.shoe], ['Leuchtstab', '#dff4ff']]);
  } },
  cover: { draw(ctx) {
    reset(ctx); ctx.save();
    cam(ctx, 0, -560, 1.25, 0, 3, 0);
    woods(ctx, 3, { gy: -150, seed: 59, rays: true, rx: 300, trees: [], ferns: [] });
    Wd.tree(ctx, -230, 200, 380, { seed: 12 });
    drawFigure(ctx, { x: -230, y: 140, scale: 0.95, ...HB, armL: [0.25, 0.1], armR: [-0.25, -0.1], head: { expr: 'shock', look: [0.9, -0.3], turn: 0.3 } });
    Wd.arrow(ctx, -110, -430, 0.75, Math.PI + 0.06, { buried: true, len: 380 });
    drawFigure(ctx, { ...LE, x: 330, y: 160, scale: 0.95, view: 'side', flip: true, armL: [-1.57, 0], armR: [1.75, -3.25], holding: { L: (c) => Wd.bow(c, 0, 0, 0.62, 0, { draw: 0.85, arrow: true }) }, head: { expr: 'determined', e: { brows: -0.7 } } });
    ctx.restore();
    post(ctx, 3, { grade: G.day.concat([['multiply', '#a8b0a8', 0.25]]), vignette: 0.6 });
    reset(ctx); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '400 200px Anton'; ctx.lineWidth = 30; ctx.strokeStyle = '#111';
    ctx.save(); ctx.translate(W / 2, 300); ctx.rotate(-0.03);
    ctx.strokeText('GRENZWALD', 0, 0); ctx.fillStyle = '#fff'; ctx.fillText('GRENZWALD', 0, 0);
    ctx.font = '900 64px Montserrat'; ctx.lineWidth = 16; ctx.strokeText('FOLGE 3', 0, 150); ctx.fillStyle = '#ff8a1f'; ctx.fillText('FOLGE 3', 0, 150);
    ctx.restore();
    ctx.font = '400 120px Anton'; ctx.lineWidth = 24; ctx.strokeText('„ICH HAB DICH', W / 2, 1600); ctx.strokeText('BEGRABEN.“', W / 2, 1740);
    ctx.fillStyle = '#fff'; ctx.fillText('„ICH HAB DICH', W / 2, 1600); ctx.fillStyle = '#ffd21f'; ctx.fillText('BEGRABEN.“', W / 2, 1740);
  } },
};

// GRENZWALD – Folge 2 „Der Fluss“. Direkt nach Folge 1 (Tag 2, Morgengrauen am Inschrift-Baum).
import { W, H, camera, reset, post, ease, lerp, clamp, smooth, hash, glow, ellipse, blob, fillStroke, tube, LINE,
  buildChunks, drawSubs, infoBadge, seriesHeader, addKeys } from '../lib/core.js';
import { drawFigure, drawHead, HERO, walkPose, blinkAt, packBody, PACK, BAND } from '../lib/hero.js';
import { drawDog, DOG } from '../lib/kompass.js';
import * as E from '../lib/env.js';
import * as Wd from '../lib/wald.js';
import { G, cam, recam, woods, floorClose, hand, glitch, nameCard } from '../lib/helfer.js';

const EP = 'folge_02';
let TIM, CHUNKS;
export let duration = 92.16;
export async function init() {
  TIM = await (await fetch(`./${EP}/timing.json`)).json();
  duration = TIM.dauer;
  addKeys(['warnung', 'fluss', 'nebel', 'rauschen', 'ufer', 'eiskalt', 'winseln', 'nah', 'hund', 'geknickt', 'falle', 'fangeisen', 'stahl', 'knurrt', 'angst',
    'kraft', 'zentimeter', 'frei', 'humpelt', 'letzten', 'trotzdem', 'knie', 'tuch', 'name', 'kompass', 'kalt', 'zeichen', 'lumen', 'stiefelabdrücke', 'frisch', 'ast', 'wasser', 'riegel']);
  CHUNKS = buildChunks([...TIM.woerter].sort((a, b) => a.s - b.s));
}

// Kontinuität Folge 2: Rucksack, Armband links, etwas schmutziger als in Folge 1, Bartschatten 0,2
const HL = { pack: true, band: true, dirt: 0.45, stubble: 0.2 };
const MUD = { base: '#5e4a36', m1: '#6e5842', m2: '#4a3a2a', leaves: 30, ferns: false };
const CARVE = (k = [1, 1, 1, 1, 1]) => [['TRAU', k[0], 190, -640], ['NIEMANDEM.', k[1], 150, -480], ['FOLGE DEM', k[2], 150, -260], ['FLUSS.', k[3], 190, -100], ['– 7', k[4], 280, 160]];
const talk = (T, a, b) => (T > a && T < b ? Math.abs(Math.sin(T * 11)) * 0.45 : 0);

// Flussufer-Totale: Wald hinten, Fluss, nahes Ufer
function riverWorld(ctx, T, o = {}) {
  const top = o.top ?? -500, bot = o.bot ?? 150;
  Wd.forest(ctx, T, top + 40, { seed: o.seed || 21, fog: o.fog ?? 1, px: o.px || 0, B: o.B });
  Wd.river(ctx, T, top, bot, { B: o.B, speed: o.speed });
  for (const [x, y, w] of o.stones || [[-420, bot - 160, 160], [300, top + 220, 120], [620, bot - 60, 200]]) {
    Wd.stone(ctx, x, y, w, w * 0.6, { moss: true });
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let k = 0; k < 4; k++) { ellipse(ctx, x - w * 0.55 - k * 18 + Math.sin(T * 9 + k) * 6, y - 6 - k * 4, 24 - k * 4, 8); ctx.fill(); }
  }
  Wd.bank(ctx, T, bot, { B: o.B, seed: o.seed || 21 });
}
// Pfote im Eisen (Ursprung = Mitte der Falle)
const pawIn = (slide = 0) => (c) => {
  tube(c, [[460 + slide, -120], [60 + slide, -24]], 86, DOG.fur, 6);
  tube(c, [[200 + slide, -60], [60 + slide, -24]], 70, DOG.white, 0);
  ellipse(c, 30 + slide, -14, 62, 38); fillStroke(c, DOG.white, 6);
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-8 + slide, -30 + i * 16); c.lineTo(-30 + slide, -28 + i * 16); c.lineWidth = 4; c.strokeStyle = LINE; c.stroke(); }
};
function waves(ctx, x, y, k, T) { // Schallwellen (Lauschen)
  for (let i = 0; i < 3; i++) { const ph = (T * 0.9 + i / 3) % 1; ctx.strokeStyle = `rgba(255,255,255,${(1 - ph) * k})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y, 40 + ph * 160, -0.6, 0.6); ctx.stroke(); }
}

// ------------------------------------------------------------------ Einstellungen
const SHOTS = [];
const S = (s, e, draw) => SHOTS.push({ s, e, draw });

// 1 – HOOK: die Inschrift (Fortsetzung von Folge 1)
S(0, 2.55, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -200, lerp(0.85, 0.93, ease.out(u)), 0, T, 0.4);
  Wd.carving(ctx, 0, 0, 1300, 2600, CARVE(), { seed: 30 });
  Wd.mist(ctx, T, -200, 0.25);
  return { grade: G.dawn, black: 1 - smooth(0, 0.35, lt), vignette: 0.6 };
});
// 2 – „Und du weißt nicht mehr, warum.“
S(2.55, 4.75, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, lerp(2.0, 2.2, u), 0, T, 0.5);
  woods(ctx, T, { gy: -130, seed: 16, rays: false, fog: 1.8, trees: [[700, 300, 30]] });
  drawFigure(ctx, { x: 0, y: 40, ...HL, head: { expr: lt < 1.1 ? 'confused' : 'worried', turn: 0.4, look: [0.8, -0.3], blink: blinkAt(lt + 1) } });
  return { grade: G.dawn };
});
// 3 – „Folge dem Fluss.“
S(4.75, 6.25, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -180, lerp(1.25, 1.45, ease.inOut(u)), 0, T, 0.4);
  Wd.carving(ctx, 0, 0, 1300, 2600, CARVE(), { seed: 30 });
  ctx.fillStyle = 'rgba(25,15,8,0.55)'; ctx.fillRect(-700, -900, 1400, 520); ctx.fillRect(-700, 10, 1400, 600);
  return { grade: G.dawn, vignette: 0.6 };
});
// 4 – im Nebel: „Das ist alles, was du hast.“
S(6.25, 8.5, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -380, lerp(0.95, 1.05, u), 0, T, 0.5);
  woods(ctx, T, { gy: -150, seed: 18, rays: false, fog: 2.2, trees: [[-700, 260, 3], [640, 330, 30]] });
  const tr = Math.sin(lt * 1.6) * 0.8;
  drawFigure(ctx, { x: 0, y: 200, scale: 0.85, ...HL, armL: [0.2, 0], armR: [-0.2, 0], head: { expr: 'worried', turn: tr, look: [tr, 0], blink: blinkAt(lt) } });
  Wd.mist(ctx, T, 200, 0.7, { h: 380 });
  return { grade: G.dawn };
});
// 5 – packen: volle Flasche, ein letzter Riegel
S(8.5, 12.7, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 60, lerp(1.0, 1.06, u), 0.02, T, 0.4);
  floorClose(ctx, 33);
  const pk = (t0) => ease.back(clamp((T - t0) / 0.3)), inn = ease.in(clamp((T - 12.15) / 0.45));
  ctx.save(); ctx.translate(0, -440); ctx.rotate(-0.05); packBody(ctx, 0, -140, 2.0, 6); ctx.restore();
  ctx.fillStyle = '#5a2016'; ellipse(ctx, 0, -160, 120, 20); ctx.fill();
  let k;
  if ((k = pk(9.85)) > 0) Wd.bottle(ctx, lerp(-230, -40, inn), lerp(150, -200, inn), 0.95 * k * (1 - inn * 0.6), -0.25);
  if ((k = pk(11.45)) > 0) { Wd.bar(ctx, lerp(220, 40, inn), lerp(140, -200, inn), 0.95 * k * (1 - inn * 0.6), 0.25);
    if (inn < 0.2) { ctx.font = '400 120px Anton'; ctx.textAlign = 'center'; ctx.lineWidth = 16; ctx.strokeStyle = '#111'; ctx.strokeText('×1', 260, 360); ctx.fillStyle = '#ff6b5b'; ctx.fillText('×1', 260, 360); } }
  Wd.lighter(ctx, -330, 520, 0.8, 0.5); Wd.rope(ctx, 300, 600, 0.75, -0.2);
  return { grade: G.dawn.map(([m, c, a]) => [m, c, a * 0.7]), vignette: 0.5 };
});
// 6 – du lauschst
S(12.7, 14.8, (ctx, lt, d, u, T) => {
  cam(ctx, 40, -560, lerp(2.1, 2.3, u), 0, T, 0.4);
  woods(ctx, T, { gy: -130, seed: 18, rays: false, fog: 2.2, trees: [] });
  drawFigure(ctx, { x: 0, y: 40, ...HL, head: { expr: 'relief', e: { mouth: 'neutral' }, tilt: -0.08 } });
  return { grade: G.dawn, after: (c) => { recam(c); waves(c, 130, -520, smooth(13.8, 14.2, T), T); } };
});
// 7 – hinter dem Nebel: ein Rauschen … Wasser.
S(14.8, 17.7, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -520, lerp(0.9, 1.35, ease.inOut(u)), 0, T, 0.5);
  Wd.forest(ctx, T, -300, { seed: 19, fog: 2 });
  const w = smooth(16.6, 17.2, T);
  ctx.globalAlpha = 0.35 + 0.5 * w; Wd.river(ctx, T, -300, -200, {}); ctx.globalAlpha = 1;
  Wd.ground(ctx, T, -200, { seed: 19 });
  Wd.tree(ctx, -420, 200, 300, { seed: 4 }); Wd.tree(ctx, 460, 240, 320, { seed: 7 });
  Wd.mist(ctx, T, -300, 0.9 - 0.4 * w, { h: 420 });
  return { grade: G.dawn };
});
// 8 – eine Stunde später: am Ufer
S(17.7, 19.95, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -300, lerp(0.92, 0.85, u), 0, T, 0.4);
  riverWorld(ctx, T, { top: -520, bot: 140, seed: 22 });
  drawFigure(ctx, { x: -60, y: 470, scale: 0.95, ...HL, view: 'back', armL: [0.15, 0], armR: [-0.15, 0] });
  E.lightRays(ctx, T, -200, -2600, { n: 4 });
  return { grade: G.morning };
});
// 9 – breit, schnell, eiskalt
S(19.95, 22.6, (ctx, lt, d, u, T) => {
  cam(ctx, lerp(-200, 200, u), -150, 1.15, 0, T, 0.5);
  riverWorld(ctx, T, { top: -800, bot: 450, seed: 23, speed: 520, stones: [[-500, 200, 220], [120, -300, 160], [520, 360, 240], [900, -100, 180]] });
  drawFigure(ctx, { x: lerp(-200, 200, u) + 260, y: 780, scale: 0.8, ...HL, view: 'side', flip: true, armL: [0.2, 0], armR: [-0.2, 0], head: { expr: 'worried' } });
  return { grade: G.morning.concat([['multiply', '#c8e0f0', 0.2]]) };
});
// 10 – Flasche füllen
S(22.6, 23.95, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1.0, 0, T, 0.4);
  Wd.river(ctx, T, -1400, 1400, { speed: 320, far: '#3f7f8c', near: '#2a6676' });
  const bx = 0, by = 120;
  Wd.bottle(ctx, bx, by, 1.4, -1.25);
  for (let i = 0; i < 12; i++) { const ph = (T * 1.6 + i / 12) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - ph)})`; ctx.lineWidth = 4; ellipse(ctx, bx - 240 + hash(i) * 40 - ph * 120, by - 40 - ph * 260 + hash(i + 3) * 40, 10 + hash(i) * 12, 10 + hash(i) * 12); ctx.stroke(); }
  hand(ctx, 330, 360, 1.3, { rot: -1.2 });
  ctx.fillStyle = 'rgba(60,130,150,0.35)'; ctx.fillRect(-1400, 180, 2800, 1400);
  return { grade: G.morning.concat([['multiply', '#c8e0f0', 0.25]]), vignette: 0.55 };
});
// 11 – trinken
S(23.95, 24.75, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, 1.7, 0, T, 0.4);
  riverWorld(ctx, T, { top: -900, bot: -200, seed: 22, stones: [] });
  const dr = smooth(0, 0.25, lt);
  drawFigure(ctx, { x: 0, y: 0, ...HL, armL: [0.15, 0], armR: [lerp(-0.15, -0.55, dr), lerp(0, 3.0, dr)],
    head: { expr: 'relief', dy: -dr * 6 }, over: (c, { shY }) => { c.save(); c.translate(0, shY + 10); c.rotate(-0.5 - dr * 0.6); Wd.bottle(c, 0, 0, 0.32, 0); c.restore(); } });
  return { grade: G.morning };
});
// 12 – ein Winseln. Leise. Ganz nah.
S(24.75, 28.9, (ctx, lt, d, u, T) => {
  const push = ease.inOut(smooth(27.9, 28.6, T));
  cam(ctx, lerp(0, 60, push), -560, lerp(1.5, 2.2, push) + u * 0.1, 0, T, 0.5);
  riverWorld(ctx, T, { top: -900, bot: -200, seed: 22, stones: [] });
  const turn = smooth(26.0, 26.6, T);
  drawFigure(ctx, { x: 0, y: 0, ...HL, armL: [0.15, 0], armR: [-0.4, 0.4], holding: { R: (c) => { c.rotate(-0.3); Wd.bottle(c, 0, 20, 0.28); } },
    head: { expr: turn > 0.5 ? 'scared' : 'neutral', turn: -turn * 0.85, look: [-turn, 0.3], blink: blinkAt(lt) } });
  return { grade: G.morning, vignette: 0.55 + push * 0.15 };
});
// 13 – zwischen den Wurzeln liegt ein Hund
S(28.9, 31.3, (ctx, lt, d, u, T) => {
  cam(ctx, 60, 60, lerp(1.3, 1.65, ease.inOut(u)), 0, T, 0.5);
  woods(ctx, T, { gy: -350, seed: 24, rays: false, trees: [[-650, 320, 31]], ferns: [] });
  Wd.bank(ctx, T, -30, { seed: 24 });
  ctx.fillStyle = '#2a2018'; ellipse(ctx, 40, 60, 420, 150); ctx.fill();
  drawDog(ctx, { x: 40, y: 140, scale: 0.9, pose: 'lie', trapped: true, head: { dy: 70, rot: 0.25 }, eye: lt < 1.2 ? 'closed' : 'sad', ear: 0.3, t: T });
  Wd.trap(ctx, 365, 120, 0.42, { chain: false, paw: null });
  Wd.roots(ctx, 40, 110, 1.15, {});
  Wd.fern(ctx, -380, 300, 260, T); Wd.fern(ctx, 480, 320, 240, T);
  return { grade: G.morning, vignette: 0.6 };
});
// 14 – grau und weiß, ein Ohr geknickt
S(31.3, 34.2, (ctx, lt, d, u, T) => {
  const ear = ease.inOut(smooth(32.5, 33.1, T));
  cam(ctx, lerp(230, 195, ear), lerp(30, -20, ear), lerp(2.6, 3.3, ear), 0, T, 0.5);
  Wd.bank(ctx, T, -1400, { seed: 25 });
  ctx.fillStyle = '#2a2018'; ellipse(ctx, 100, 0, 700, 300); ctx.fill();
  Wd.roots(ctx, -300, 130, 1.4, {});
  drawDog(ctx, { x: 0, y: 120, pose: 'lie', trapped: true, head: { dy: 40, rot: 0.15 }, eye: 'sad', ear: 0.4, tail: 0, t: T });
  return { grade: G.morning, vignette: 0.65 };
});
// 15 – die Pfote steckt in einem Fangeisen
S(34.2, 38.6, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1.0, 0, T, 0.4);
  floorClose(ctx, 36, undefined, MUD);
  const z = lerp(1.6, 1.85, ease.inOut(u)) + (T > 36.8 ? 0.06 * (1 - ease.out((T - 36.8) / 0.4)) : 0);
  reset(ctx); ctx.translate(W / 2, 1040); ctx.scale(z, z);
  Wd.trap(ctx, 0, 0, 1, { paw: pawIn(0) });
  return { grade: G.morning, vignette: 0.6 };
});
// 16 – er knurrt
S(38.6, 40.8, (ctx, lt, d, u, T) => {
  cam(ctx, 260, -40, lerp(2.4, 2.6, u), 0, T, 0.8);
  Wd.bank(ctx, T, -1400, { seed: 25 });
  ctx.fillStyle = '#2a2018'; ellipse(ctx, 100, 0, 700, 300); ctx.fill();
  drawDog(ctx, { x: 0, y: 120, pose: 'lie', trapped: true, head: { dy: -10, rot: -0.1 }, mouth: 'growl', angry: lt < 1.2, eye: lt < 1.2 ? 'open' : 'sad', ear: 0.2, t: T });
  return { grade: G.morning, vignette: 0.65 };
});
// 17 – genau wie du
S(40.8, 42.0, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, lerp(2.2, 2.35, u), 0, T, 0.5);
  riverWorld(ctx, T, { top: -900, bot: -200, seed: 22, stones: [] });
  drawFigure(ctx, { x: 0, y: 40, ...HL, head: { expr: 'scared', turn: -0.5, look: [-0.7, 0.5], blink: blinkAt(lt + 2) } });
  return { grade: G.morning, vignette: 0.6 };
});
// 18 – du redest leise mit ihm
S(42.0, 43.55, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -260, 1.15, 0, T, 0.4);
  woods(ctx, T, { gy: -420, seed: 24, rays: false, trees: [], ferns: [] });
  Wd.bank(ctx, T, -120, { seed: 26 });
  drawDog(ctx, { x: -260, y: 170, scale: 0.75, pose: 'lie', trapped: true, head: { dy: 20, rot: 0.05 }, eye: 'open', ear: 0.6, t: T });
  Wd.trap(ctx, -30, 150, 0.32, { chain: false });
  drawFigure(ctx, { x: 300, y: 120, ...HL, sit: true, lean: -0.12, armL: [1.3, -0.3], armR: [-0.4, 0.8], head: { expr: 'calm', turn: -0.6, look: [-0.8, 0.5], talk: talk(T, 42.1, 43.5) } });
  return { grade: G.morning };
});
// 19 – Bügel auseinander drücken: ein Zentimeter, noch einer
S(43.55, 48.85, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1.0, 0, T, 0.4);
  floorClose(ctx, 36, undefined, MUD);
  const open = lerp(0, 0.12, smooth(44.0, 45.4, T)) + 0.16 * smooth(46.6, 46.9, T) + 0.22 * smooth(47.9, 48.2, T) + 0.18 * smooth(48.4, 48.8, T);
  const shake = Math.sin(T * 40) * 3 * smooth(44.0, 44.4, T);
  reset(ctx); ctx.translate(W / 2 + shake, 1060); ctx.scale(1.3, 1.3);
  Wd.trap(ctx, 0, 0, 1, { paw: pawIn(0), open, chain: false });
  const press = open * 26;
  hand(ctx, -320, -150 + press, 0.95, { rot: Math.PI + 0.25, flip: true, band: true });
  hand(ctx, 320, -150 + press, 0.95, { rot: Math.PI - 0.25 });
  return { grade: G.morning, vignette: 0.6, flash: T > 46.6 && T < 46.72 ? 0.15 : T > 47.9 && T < 48.02 ? 0.15 : 0 };
});
// 20 – die Pfote ist frei
S(48.85, 50.55, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1.0, 0, T, 0.4);
  floorClose(ctx, 36, undefined, MUD);
  const slide = ease.inOut(smooth(48.95, 49.5, T)) * 520, snap = smooth(49.85, 49.95, T);
  reset(ctx); ctx.translate(W / 2 + (snap > 0 && snap < 1 ? 8 : 0), 1060); ctx.scale(1.3, 1.3);
  Wd.trap(ctx, 0, 0, 1, { paw: slide < 500 ? pawIn(slide) : null, open: 0.68 * (1 - snap), chain: false });
  return { grade: G.morning, vignette: 0.55, flash: T > 49.9 && T < 50.05 ? 0.35 : 0 };
});
// 21 – er humpelt, läuft aber nicht weg
S(50.55, 52.85, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -300, 0.95, 0, T, 0.4);
  riverWorld(ctx, T, { top: -760, bot: -260, seed: 27, stones: [[400, -380, 140]] });
  const k = clamp(lt / 1.6), x = lerp(-120, -560, k);
  drawDog(ctx, { x, y: 240, scale: 0.8, pose: 'stand', flip: true, walk: k < 1 ? lt * 8 : null, limp: 1, ear: 0.6, head: k >= 1 ? { rot: 0.0 } : { dy: 15, rot: 0.15 }, tail: -0.3 });
  if (k >= 1) { ctx.save(); ctx.translate(x - 180 * 0.8 - 40, 0); ctx.restore(); }
  drawFigure(ctx, { x: 330, y: 300, scale: 0.9, ...HL, sit: true, armL: [0.5, -1.6], armR: [-0.5, 1.6], head: { expr: 'worried', turn: -0.6, look: [-1, 0.2], blink: blinkAt(lt) } });
  Wd.trap(ctx, 60, 330, 0.3, { chain: false });
  return { grade: G.morning };
});
// 22 – dein letzter Riegel
S(52.85, 56.9, (ctx, lt, d, u, T) => {
  cam(ctx, 60, -330, lerp(1.25, 1.4, u), 0, T, 0.4);
  riverWorld(ctx, T, { top: -900, bot: -330, seed: 27, stones: [] });
  drawDog(ctx, { x: -230, y: 120, scale: 0.65, pose: 'sit', flip: false, ear: 0.7, head: { rot: lt > 2 ? 0.25 : 0 }, eye: 'sad' });
  const hold = smooth(53.0, 53.5, T);
  drawFigure(ctx, { x: 180, y: 120, ...HL, sit: true, pack: false, armL: [0.4, -0.6], armR: [lerp(-0.4, -0.7, hold), lerp(1.0, 2.2, hold)],
    holding: { R: hold > 0.3 ? (c) => { c.rotate(-0.4); Wd.bar(c, 0, -10, 0.32, 0); } : null },
    head: { expr: T > 55.1 ? 'sad' : 'tired', look: T > 55.1 ? [0.5, 0.4] : [-0.6, 0.3], blink: blinkAt(lt) } });
  packBody(ctx, 470, -20, 0.8);
  return { grade: G.morning };
});
// 23 – du gibst ihn trotzdem ihm – zwei Bissen
S(56.9, 60.45, (ctx, lt, d, u, T) => {
  cam(ctx, -60, -320, lerp(1.3, 1.4, u), 0, T, 0.4);
  riverWorld(ctx, T, { top: -900, bot: -330, seed: 27, stones: [] });
  const ap = ease.inOut(smooth(57.0, 58.4, T)), took = T > 58.55;
  const dx = lerp(-520, -230, ap);
  const bites = took ? (T > 59.5 ? 2 : T > 59.0 ? 1 : 0) : -1;
  drawFigure(ctx, { x: 180, y: 120, ...HL, sit: true, pack: false, armL: took ? [0.4, -0.6] : [1.35, 0.1], armR: [-0.4, 1.0],
    holding: { L: !took ? (c) => { c.rotate(0.3); Wd.bar(c, 0, 0, 0.3, 0); } : null },
    head: { expr: took ? 'calm' : 'worried', turn: -0.4, look: [-0.8, 0.3], blink: blinkAt(lt) } });
  drawDog(ctx, { x: dx, y: 150, scale: 0.7, pose: 'stand', walk: ap > 0 && ap < 1 ? T * 7 : null, limp: 1, mouth: took && bites < 2 ? 'eat' : 'closed', t: T, ear: 0.7, head: { dy: took ? 30 : 10, rot: took ? 0.25 : 0.05 }, tail: took ? Math.sin(T * 12) * 0.3 : 0 });
  if (took && bites < 2) { ctx.save(); const hx = dx + 225 * 0.7 + 90, hy = 150 - 270 * 0.7 + 60; ctx.translate(hx, hy); ctx.rotate(0.2); Wd.bar(ctx, 0, 0, 0.3, 0, { bite: bites + 0.5 }); ctx.restore(); }
  return { grade: G.morning };
});
// 24 – er legt seinen Kopf auf dein Knie
S(60.45, 62.95, (ctx, lt, d, u, T) => {
  cam(ctx, 40, -280, lerp(1.45, 1.6, u), 0, T, 0.4);
  riverWorld(ctx, T, { top: -900, bot: -330, seed: 27, stones: [] });
  E.lightRays(ctx, T, -300, -2600, { n: 4 });
  drawFigure(ctx, { x: 150, y: 60, ...HL, sit: true, pack: false, armL: [0.7, -1.3], armR: [-0.4, 1.0], head: { expr: T > 61.3 ? 'happy' : 'calm', turn: -0.3, look: [-0.6, 0.6], blink: blinkAt(lt) } });
  const k = ease.inOut(clamp(lt / 1.1));
  drawDog(ctx, { x: -95, y: 50, scale: 0.9, pose: 'sit', ear: 0.6, eye: k > 0.8 ? 'closed' : 'open', head: { dy: lerp(40, 125, k), dx: lerp(-10, 10, k), rot: lerp(0.1, 0.35, k) }, tail: Math.sin(T * 6) * 0.15 });
  return { grade: G.morning, after: (c) => { recam(c); glow(c, 60, -300, 600, 'rgba(255,210,150,0.25)'); } };
});
// 25 – blaues Tuch, kein Name
S(62.95, 66.6, (ctx, lt, d, u, T) => {
  cam(ctx, 165, -330, lerp(2.6, 2.9, u), 0, T, 0.4);
  Wd.bank(ctx, T, -800, { seed: 25 });
  drawDog(ctx, { x: 0, y: 0, pose: 'sit', ear: 0.6, eye: 'open', head: { dy: 20 } });
  // Metallring ohne Marke
  ctx.save(); ctx.translate(150, -250); ctx.lineWidth = 9; ctx.strokeStyle = LINE; ellipse(ctx, 0, 0, 18, 22); ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = '#c9ccc8'; ctx.stroke(); ctx.restore();
  const fk = smooth(63.5, 64.2, T);
  hand(ctx, lerp(420, 260, fk), lerp(60, -80, fk), 0.55, { rot: -0.9 });
  return { grade: G.morning, vignette: 0.6, after: (c) => { reset(c); if (T > 65.5) { const k = ease.back(clamp((T - 65.5) / 0.3)); c.save(); c.translate(W / 2 + 150, 620); c.scale(k, k); c.font = '400 180px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 22; c.strokeStyle = '#111'; c.strokeText('?', 0, 0); c.fillStyle = '#ffd21f'; c.fillText('?', 0, 0); c.restore(); } } };
});
// 26 – du nennst ihn Kompass
S(66.6, 70.6, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -330, lerp(1.15, 1.25, u), 0, T, 0.4);
  riverWorld(ctx, T, { top: -900, bot: -250, seed: 28, stones: [[-500, -360, 180]] });
  E.lightRays(ctx, T, -300, -2600, { n: 5 });
  drawFigure(ctx, { x: 220, y: 150, ...HL, sit: true, pack: false, armL: [0.9, -0.9], armR: [-0.4, 1.0], head: { expr: 'happy', turn: -0.4, look: [-0.7, 0.3], talk: talk(T, 66.7, 68.2), blink: blinkAt(lt) } });
  drawDog(ctx, { x: -150, y: 160, scale: 0.8, pose: 'sit', ear: 1, mouth: 'pant', tail: Math.sin(T * 10) * 0.35, head: { rot: -0.05 } });
  packBody(ctx, 520, 40, 0.75);
  return { grade: G.morning };
});
// 27 – die Falle genauer ansehen … wird dir kalt
S(70.6, 74.05, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -470, lerp(1.6, 1.85, ease.inOut(u)), 0, T, 0.5);
  riverWorld(ctx, T, { top: -1000, bot: -300, seed: 28, stones: [] });
  const cold = smooth(72.9, 73.4, T);
  drawFigure(ctx, { x: 0, y: 60, ...HL, sit: true, pack: false, armL: [0.55, -1.5], armR: [-0.55, 1.5],
    over: (c, { shY }) => { Wd.trap(c, 0, shY + 230, 0.32, { chain: false }); },
    head: { expr: cold > 0.5 ? 'scared' : 'confused', look: [0, 0.9], blink: blinkAt(lt) } });
  drawDog(ctx, { x: -470, y: 120, scale: 0.6, pose: 'sit', ear: 1, head: { rot: 0.25 } });
  return { grade: G.morning.concat([['multiply', '#a8c0e0', cold * 0.35]]), vignette: 0.55 + cold * 0.2 };
});
// 28 – das Zeichen im Stahl: LUMEN
S(74.05, 78.55, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1.0, 0, T, 0.4);
  floorClose(ctx, 38, undefined, MUD);
  reset(ctx); const z = lerp(4.2, 4.6, u); ctx.translate(W / 2, 1100); ctx.scale(z, z);
  const clean = smooth(74.4, 75.6, T);
  Wd.trap(ctx, 0, -14, 1, { chain: false, mud: 1 - clean, glow: smooth(77.8, 78.0, T) });
  const rub = Math.sin(T * 14) * 30 * (1 - clean);
  if (clean < 0.98) hand(ctx, 40 + rub, -10, 0.3, { rot: -2.3 });
  return { grade: G.morning, vignette: 0.6, red: T > 77.8 && T < 78.2 ? 0.2 : 0 };
});
// 29 – Stiefelabdrücke im Schlamm, frisch, voller Wasser
S(78.55, 83.0, (ctx, lt, d, u, T) => {
  const y = lerp(300, -700, ease.inOut(u));
  cam(ctx, 0, y, 1.0, -0.05, T, 0.4);
  floorClose(ctx, 39, { x0: -1400, y0: -2600, x1: 1400, y1: 1800 }, MUD);
  for (let i = 0; i < 7; i++) Wd.bootPrint(ctx, (i % 2 ? 140 : -100) + i * 20, 700 - i * 330, -0.12, 1.5, { flip: i % 2 === 1, water: smooth(81.2, 81.6, T) * 0.6 + 0.4, t: T + i * 0.3 });
  Wd.trap(ctx, -480, 760, 0.5, { chain: false });
  return { grade: G.morning, vignette: 0.6 };
});
// 30 – Kompass knurrt. Nicht dich.
S(83.0, 85.0, (ctx, lt, d, u, T) => {
  cam(ctx, -60, -300, lerp(1.15, 1.3, u), 0, T, 0.6);
  riverWorld(ctx, T, { top: -900, bot: -250, seed: 28, stones: [] });
  drawFigure(ctx, { x: 300, y: 160, ...HL, sit: true, pack: false, armL: [0.55, -1.5], armR: [-0.55, 1.5], head: { expr: T > 84.2 ? 'scared' : 'confused', turn: -0.5, look: [-0.9, 0.3] } });
  drawDog(ctx, { x: -150, y: 180, scale: 0.85, pose: 'stand', flip: true, mouth: 'growl', angry: true, ear: 1, head: { dy: 25, rot: 0.1 }, tail: -0.2 });
  return { grade: G.morning, vignette: 0.6 };
});
// 31 – etwas hinter dir
S(85.0, 86.85, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, lerp(2.2, 2.7, ease.in(u)), 0, T, 0.9);
  woods(ctx, T, { gy: -150, seed: 29, rays: false, trees: [[600, 280, 3]], ferns: [] });
  const tr = smooth(85.3, 86.3, T);
  drawFigure(ctx, { x: 0, y: 40, ...HL, head: { expr: 'shock', turn: -tr * 0.9, look: [-tr, 0], blink: 0 } });
  return { grade: G.morning.concat([['multiply', '#b0b8c8', 0.25]]), vignette: 0.75 };
});
// 32 – und dann knackt ein Ast
S(86.85, 88.45, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -300, 1.0, 0, T, 0.6);
  riverWorld(ctx, T, { top: -900, bot: -250, seed: 28, stones: [] });
  drawFigure(ctx, { x: 360, y: 60, scale: 0.6, ...HL, sit: true, pack: false, armL: [0.5, -1.5], armR: [-0.5, 1.5], head: { expr: 'shock', turn: -0.9, look: [-1, 0] } });
  drawDog(ctx, { x: 80, y: 70, scale: 0.5, pose: 'stand', flip: true, mouth: 'growl', angry: true });
  reset(ctx); ctx.fillStyle = 'rgba(20,25,20,0.25)'; ctx.fillRect(0, 0, W, H);
  const step = ease.out(clamp(lt / 0.45)), snapped = T > 87.3;
  const sy = 1620;
  if (!snapped) tube(ctx, [[80, sy + 10], [760, sy - 20]], 26, '#6b4a30', 5);
  else { tube(ctx, [[60, sy + 30], [400, sy + 2]], 26, '#6b4a30', 5); tube(ctx, [[440, sy + 4], [780, sy - 40]], 26, '#6b4a30', 5); }
  Wd.guardLeg(ctx, 400, lerp(900, sy - 10, step), 1.2);
  return { grade: G.morning.concat([['multiply', '#9aa4b4', 0.3]]), vignette: 0.75, flash: T > 87.3 && T < 87.42 ? 0.3 : 0, black: smooth(88.1, 88.45, T) };
});
// 33 – Abspann
S(88.45, 200, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -500, lerp(0.95, 1.02, clamp(lt / 3.7)), 0, T, 0.4);
  Wd.forest(ctx, T, -100, { seed: 30, fog: 1.8 });
  // Gestalt zwischen den Bäumen (nur Umriss, weiße Maske angedeutet)
  ctx.fillStyle = 'rgba(70,76,80,0.9)'; ellipse(ctx, 260, -760, 52, 64); ctx.fill(); blob(ctx, [[200, -700], [320, -700], [360, -420], [340, -120], [180, -120], [160, -420]]); ctx.fill();
  ctx.fillStyle = 'rgba(235,235,230,0.55)'; ellipse(ctx, 266, -760, 34, 44); ctx.fill();
  Wd.tree(ctx, -300, 200, 300, { seed: 4 }); Wd.tree(ctx, 560, 240, 260, { seed: 7 });
  Wd.mist(ctx, T, -150, 0.6);
  return { grade: G.morning.concat([['multiply', '#8090a8', 0.45]]), vignette: 0.8, black: smooth(3.4, 3.7, lt), after: (c) => {
    reset(c);
    const k = clamp((lt - 0.2) / 0.4);
    c.save(); c.globalAlpha = k; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.translate(W / 2, 470); c.scale(lerp(1.3, 1, ease.back(k)), lerp(1.3, 1, ease.back(k)));
    c.font = '400 150px Anton'; c.lineWidth = 22; c.strokeStyle = '#111';
    c.strokeText('WER STEHT', 0, -80); c.fillStyle = '#fff'; c.fillText('WER STEHT', 0, -80);
    c.strokeText('HINTER DIR?', 0, 90); c.fillStyle = '#ffd21f'; c.fillText('HINTER DIR?', 0, 90);
    c.restore();
    const k2 = clamp((lt - 0.9) / 0.4);
    c.save(); c.globalAlpha = k2; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '400 92px Anton'; c.lineWidth = 16; c.strokeStyle = '#111'; c.strokeText('FOLGE 3 KOMMT', W / 2, 1180); c.fillStyle = '#ff8a1f'; c.fillText('FOLGE 3 KOMMT', W / 2, 1180);
    c.font = '800 46px Montserrat'; c.lineWidth = 11;
    for (const [i, s] of ['SCHREIB DEINE THEORIE', 'IN DIE KOMMENTARE'].entries()) { c.strokeText(s, W / 2, 1330 + i * 64); c.fillStyle = '#fff'; c.fillText(s, W / 2, 1330 + i * 64); }
    c.restore();
  } };
});

// ------------------------------------------------------------------ Bild zusammensetzen
function badgeText(t) {
  if (t < 2.55 || t >= 88.45) return null;
  if (t < 17.7) return 'TAG 2 · 05:52';
  if (t < 70.6) return 'TAG 2 · 07:05';
  return 'TAG 2 · 07:31';
}
export function render(ctx, t) {
  reset(ctx); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.s, d = Math.min(sh.e, duration) - sh.s;
  ctx.save(); const o = sh.draw(ctx, lt, d, clamp(lt / d), t) || {}; ctx.restore();
  post(ctx, t, o);
  if (t > 87.3 && t < 87.7) glitch(ctx, t, 1 - (t - 87.3) / 0.4);
  seriesHeader(ctx, 2, Math.min(smooth(0.2, 0.6, t), 1 - smooth(2.2, 2.55, t)));
  const bt = badgeText(t); if (bt) infoBadge(ctx, bt, 1);
  if (t > 66.9 && t < 69.9) nameCard(ctx, t - 66.9, 3.0, 'KOMPASS', 'DEIN BEGLEITER');
  drawSubs(ctx, t, CHUNKS);
}

// ------------------------------------------------------------------ Sonderbilder
export const special = {
  kompass: { w: 2600, h: 1500, draw(ctx) {
    reset(ctx); ctx.fillStyle = '#efe8d6'; ctx.fillRect(0, 0, 2600, 1500);
    ctx.fillStyle = '#22170f'; ctx.font = '400 84px Anton'; ctx.fillText('GRENZWALD – FIGURENBLATT: KOMPASS (HUND)', 60, 110);
    ctx.font = '800 32px Montserrat';
    const lab = (s, x, y) => { ctx.fillStyle = '#22170f'; ctx.textAlign = 'center'; ctx.fillText(s, x, y); ctx.textAlign = 'left'; };
    drawDog(ctx, { x: 330, y: 650, pose: 'stand' }); lab('stehend', 330, 720);
    drawDog(ctx, { x: 900, y: 650, pose: 'stand', walk: 1.2, limp: 1, mouth: 'pant' }); lab('humpelt (vorne links)', 900, 720);
    drawDog(ctx, { x: 1450, y: 650, pose: 'sit', tail: 0.2 }); lab('sitzend', 1450, 720);
    drawDog(ctx, { x: 2050, y: 650, pose: 'lie', eye: 'sad', head: { dy: 40 } }); lab('liegend', 2050, 720);
    drawDog(ctx, { x: 330, y: 1200, pose: 'stand', mouth: 'growl', angry: true }); lab('knurrt', 330, 1270);
    ctx.save(); ctx.beginPath(); ctx.roundRect(700, 780, 820, 460, 20); ctx.fillStyle = '#e2d8c0'; ctx.fill(); ctx.clip(); ctx.translate(1110 - 495, 1040 + 660); ctx.scale(2.2, 2.2); drawDog(ctx, { x: 0, y: 0, pose: 'stand', shadow: false, ear: 1 }); ctx.restore();
    lab('Kopf: LINKES Ohr geknickt · blaues Tuch, keine Marke', 1110, 1290);
    const sw = [['Fell', DOG.fur], ['Fell dunkel', DOG.furSh], ['Weiß', DOG.white], ['Augen', DOG.eye], ['Halstuch', DOG.scarf]];
    ctx.font = '700 30px Montserrat';
    sw.forEach(([n, c], i) => { const x = 1600 + (i % 3) * 320, y = 880 + Math.floor(i / 3) * 220; ctx.fillStyle = c; ctx.fillRect(x, y, 90, 90); ctx.strokeStyle = '#22170f'; ctx.lineWidth = 4; ctx.strokeRect(x, y, 90, 90); ctx.fillStyle = '#22170f'; ctx.fillText(n, x, y + 130); ctx.fillText(c, x, y + 170); });
    ctx.font = '600 30px Montserrat';
    ctx.fillText('Grau-weißer Wolfsmischling · humpelt vorne links (Falle, Folge 2) bis Folge 5 · treu, warnt durch Knurren', 60, 1440);
  } },
  cover: { draw(ctx) {
    reset(ctx); ctx.save();
    cam(ctx, 0, -200, 1.0, 0, 3, 0);
    riverWorld(ctx, 3, { top: -900, bot: -250, seed: 28, stones: [[-500, -360, 180]] });
    E.lightRays(ctx, 3, -300, -2600, { n: 5 });
    drawFigure(ctx, { x: 260, y: 230, scale: 1.1, ...HL, sit: true, armL: [0.9, -0.9], armR: [-0.4, 1.0], head: { expr: 'scared', turn: -0.5, look: [-1, 0] } });
    drawDog(ctx, { x: -120, y: 260, scale: 0.95, pose: 'stand', flip: true, mouth: 'growl', angry: true });
    Wd.trap(ctx, 60, 520, 0.4, { chain: false });
    ctx.restore();
    post(ctx, 3, { grade: G.morning, vignette: 0.6 });
    reset(ctx); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '400 200px Anton'; ctx.lineWidth = 30; ctx.strokeStyle = '#111';
    ctx.save(); ctx.translate(W / 2, 330); ctx.rotate(-0.03);
    ctx.strokeText('GRENZWALD', 0, 0); ctx.fillStyle = '#fff'; ctx.fillText('GRENZWALD', 0, 0);
    ctx.font = '900 64px Montserrat'; ctx.lineWidth = 16; ctx.strokeText('FOLGE 2', 0, 150); ctx.fillStyle = '#ff8a1f'; ctx.fillText('FOLGE 2', 0, 150);
    ctx.restore();
    ctx.font = '400 130px Anton'; ctx.lineWidth = 24; ctx.strokeText('DER HUND', W / 2, 1600); ctx.strokeText('IN DER FALLE', W / 2, 1740);
    ctx.fillStyle = '#fff'; ctx.fillText('DER HUND', W / 2, 1600); ctx.fillStyle = '#ffd21f'; ctx.fillText('IN DER FALLE', W / 2, 1740);
  } },
};

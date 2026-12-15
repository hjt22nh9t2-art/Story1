// GRENZWALD – Folge 5 „Der Nebel“. Direkt nach Folge 4 (Tag 2, ~10:06, am aufgegrabenen Grab zwischen den Birken, Sirene, „Phase zwei in zehn Minuten“).
import { W, H, camera, reset, post, ease, lerp, clamp, smooth, hash, glow, ellipse, blob, fillStroke, tube, LINE,
  buildChunks, drawSubs, infoBadge, seriesHeader, addKeys } from '../lib/core.js';
import { drawFigure, drawHead, HERO, LENA, MIA, walkPose, blinkAt, packBody } from '../lib/hero.js';
import { drawDog, dogHeadOffset } from '../lib/kompass.js';
import * as E from '../lib/env.js';
import * as Wd from '../lib/wald.js';
import { G, cam, recam, woods, floorClose, hand, glitch, nameCard } from '../lib/helfer.js';

const EP = 'folge_05';
let TIM, CHUNKS, NEB;
export let duration = 88.29;
export async function init() {
  TIM = await (await fetch(`./${EP}/timing.json`)).json();
  duration = TIM.dauer;
  addKeys(['10', 'minuten', 'alles', 'selbst', 'foto', 'lena', 'westen', 'weiße', 'wand', 'nebel', 'lautlos', 'vergisst', 'atmet', 'drei', 'tage', 'warum', 'lauf', 'hochsitz',
    'rennt', 'kompass', 'humpelt', 'klettert', 'sprossen', 'knarren', 'jault', 'klettern', 'zurück', 'arm', 'hund', 'weg', 'tuch', 'mund', 'feuchtes', 'verschluckt', 'bäume', 'boden',
    'namen', 'antwort', 'steigt', 'füße', 'luft', 'bellen', 'nichts', '20', 'tropft', 'wedelt', 'maul', 'lila', 'handschuh', 'mia', 'lachen', 'zöpfe', 'schwester', 'hier', 'wald']);
  NEB = TIM.neben.map((n) => ({ s: n.start, e: n.woerter[n.woerter.length - 1].e }));
  CHUNKS = buildChunks([...TIM.woerter, ...TIM.neben.flatMap((n) => n.woerter)].sort((a, b) => a.s - b.s));
}
const lenaTalk = (T) => { for (const n of NEB || []) if (T > n.s && T < n.e) return Math.abs(Math.sin(T * 11)) * 0.45; return 0; };

// Kontinuität Folge 5: Verband links (stark durchgeblutet, erdig), Saum eingerissen, eine Kordel fehlt, Schmutz 0,65, Bart 0,25
const HB = { pack: true, band: true, bandage: true, bandageBlood: 0.8, cord: false, torn: true, dirt: 0.65, stubble: 0.25 };
const LE = { char: LENA, band: true };
const bowHeld = (c) => { c.rotate(0.1); Wd.bow(c, 0, 0, 0.55, 0, { draw: 0 }); };
const MEM = [['multiply', '#f0c890', 0.35], ['screen', '#40301a', 0.15]]; // Erinnerung: warm, golden

function graveSite(ctx, T, o = {}) { // Grab zwischen den Birken (Ende Folge 4)
  Wd.forest(ctx, T, -300, { seed: 61, fog: o.fog ?? 1.3 });
  Wd.ground(ctx, T, -300, { seed: 61 });
  Wd.birch(ctx, -420, -60, 120, { seed: 3 }); Wd.birch(ctx, 430, -40, 110, { seed: 8 });
  Wd.grave(ctx, 0, 200, 1, { dig: 0.8, pack: true });
}
// Lichtung mit Hochsitz. fog = Höhe der Nebelwand über dem Boden (0 = kein Nebel)
function hideSite(ctx, T, o = {}) {
  Wd.forest(ctx, T, 300, { seed: 81, fog: o.haze ?? 1.2 });
  Wd.ground(ctx, T, 300, { seed: 81 });
  for (const [x, w, s] of [[-900, 200, 3], [950, 240, 9], [-1500, 260, 5], [1500, 230, 6]]) Wd.tree(ctx, x, 380, w, { seed: s });
  Wd.hochsitz(ctx, o.hx ?? 120, 420, o.hs ?? 1, { inside: o.inside });
  if (o.front) o.front(ctx);
  if (o.fog) Wd.fogWall(ctx, T, -3000, 3000, 520, o.fog, o.fa ?? 1, { seed: 4 });
}
function photoScene(c, smear = 1) {
  const g = c.createLinearGradient(0, -150, 0, 110); g.addColorStop(0, '#9cc8e8'); g.addColorStop(1, '#f2e2b0'); c.fillStyle = g; c.fillRect(-150, -150, 300, 260);
  c.fillStyle = '#6aa04a'; c.fillRect(-150, 60, 300, 50);
  c.save(); c.translate(-62, 40); c.scale(0.38, 0.38); drawFigure(c, { x: 0, y: 260, head: { expr: 'joy' }, shadow: false, armR: [-0.5, 1.2] }); c.restore();
  c.save(); c.translate(62, 40); c.scale(0.36, 0.36); drawFigure(c, { char: MIA, x: 0, y: 280, head: { expr: 'happy' }, shadow: false, armL: [0.5, -1.2] }); c.restore();
  if (smear > 0) {
    c.save(); c.globalAlpha = smear; c.filter = 'blur(6px)';
    c.fillStyle = MIA.skin; ellipse(c, 62, -36, 30, 30); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 5; i++) { ellipse(c, 50 + i * 6, -40 + (i % 2) * 8, 26, 8, 0.4); c.fill(); }
    c.filter = 'none'; c.restore();
  }
}
// Hund mit Handschuh im Maul
function dogGlove(ctx, o, gs = 0.22) {
  drawDog(ctx, o);
  const hp = dogHeadOffset(o.pose || 'stand', o), s = o.scale || 1, f = o.flip ? -1 : 1;
  Wd.glove(ctx, (o.x || 0) + f * s * (hp[0] + 62), (o.y || 0) + s * (hp[1] + 52), gs * s, f * 1.25, { wet: true });
}

// ------------------------------------------------------------------ Einstellungen
const SHOTS = [];
const S = (s, e, draw) => SHOTS.push({ s, e, draw });

// 1 – HOOK: Countdown am Lautsprechermast
S(0, 2.6, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -60, lerp(1.5, 1.7, u), 0, T, 0.5);
  Wd.forest(ctx, T, 1200, { seed: 70, fog: 1.6 });
  Wd.speaker(ctx, 0, 0, 1.6, T, { lamp: 1 });
  return { grade: G.day.concat([['multiply', '#b8a0a0', 0.35]]), vignette: 0.75, red: 0.12 + 0.08 * Math.sin(T * 9), black: 1 - smooth(0, 0.2, lt), after: (c) => {
    reset(c); const sec = Math.max(0, 600 - Math.floor(T * 1.2)); const txt = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '400 190px Anton'; c.lineWidth = 26; c.strokeStyle = '#111'; c.strokeText(txt, W / 2, 1060); c.fillStyle = '#ff5b4d'; c.fillText(txt, W / 2, 1060); c.restore();
  } };
});
// 2 – „Sogar dich selbst.“ Nebelschwaden kriechen ins Bild
S(2.6, 5.35, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -600, lerp(2.4, 2.65, u), 0, T, 0.3);
  graveSite(ctx, T, { fog: 1.2 });
  drawFigure(ctx, { x: 0, y: 40, ...HB, head: { expr: 'scared', look: [0.5, -0.2], blink: blinkAt(lt) } });
  recam(ctx); for (const sg of [-1, 1]) Wd.fogBand(ctx, T * 4, -560, 200, 0.3 * u, { x0: sg < 0 ? -900 : 300, y0: -1200, x1: sg < 0 ? -300 : 900, y1: 200 });
  return { grade: G.day.concat([['multiply', '#b0b8c0', 0.3]]), vignette: 0.75 };
});
// 3 – „Du steckst das Foto ein.“
S(5.35, 7.25, (ctx, lt, d, u, T) => {
  const k = ease.inOut(smooth(0.2, 1.4, lt));
  cam(ctx, 0, -380, 1.9, 0, T, 0.3);
  graveSite(ctx, T);
  drawFigure(ctx, { x: 0, y: 140, ...HB, armL: [lerp(0.6, 0.35, k), lerp(-1.6, -1.2, k)], armR: [lerp(-0.6, -0.35, k), lerp(1.6, 1.2, k)],
    over: (c, { shY }) => { if (k < 0.95) Wd.photo(c, 0, lerp(shY + 200, shY + 330, k), lerp(0.3, 0.22, k), 0.05, { draw: (cc) => photoScene(cc, 1) }); },
    head: { expr: 'sad', look: [0, 0.8], blink: blinkAt(lt) } });
  return { grade: G.day.concat([['multiply', '#b0b8c0', 0.3]]), vignette: 0.65 };
});
// 4 – „Lena starrt nach Westen.“
S(7.25, 9.05, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, lerp(2.0, 2.15, u), 0, T, 0.3);
  graveSite(ctx, T);
  drawFigure(ctx, { ...LE, x: 0, y: 40, view: 'side', flip: true, armL: [0.2, 0], armR: [-0.2, 0], holding: { R: bowHeld }, head: { expr: 'scared', e: { brows: 0.4 }, blink: 0 } });
  return { grade: G.day.concat([['multiply', '#b0b8c0', 0.3]]), vignette: 0.65 };
});
// 5 – „Zwischen den Bäumen wächst eine weiße Wand: Nebel.“
S(9.05, 12.45, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -500, lerp(1.0, 1.08, u), 0, T, 0.3);
  Wd.forest(ctx, T, -200, { seed: 82, fog: 0.8 });
  Wd.fogWall(ctx, T, -2600, 2600, -150, lerp(150, 650, ease.inOut(smooth(0, 3.2, lt))), 0.95, { seed: 2 });
  for (const [x, w, s] of [[-400, 150, 4], [420, 170, 6]]) Wd.tree(ctx, x, 120, w, { seed: s });
  Wd.ground(ctx, T, 120, { seed: 82 });
  drawFigure(ctx, { ...LE, x: 280, y: 760, scale: 1.2, view: 'back', armL: [0.2, 0], armR: [-0.3, 0], holding: { R: bowHeld } });
  drawFigure(ctx, { x: -300, y: 780, scale: 1.25, ...HB, view: 'back' });
  return { grade: G.day.concat([['multiply', '#b8c0c4', 0.3]]), vignette: 0.6 };
});
// 6 – „Er rollt auf euch zu. Lautlos.“
S(12.45, 15.5, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -300, lerp(1.05, 1.2, u), 0, T, 0.3);
  Wd.forest(ctx, T, -100, { seed: 83, fog: 0.9 });
  Wd.ground(ctx, T, -100, { seed: 83 });
  const front = lerp(-250, 500, ease.in(u));
  for (const [x, w, s, y] of [[-560, 180, 2, 0], [520, 200, 7, 40], [-150, 160, 9, -60]]) { Wd.tree(ctx, x, y, w, { seed: s }); }
  Wd.fogWall(ctx, T * 2, -2600, 2600, front, lerp(500, 900, u), 1, { seed: 6 });
  Wd.fern(ctx, -380, 700, 260, T); Wd.fern(ctx, 420, 760, 280, T);
  return { grade: G.day.concat([['multiply', '#b8c0c4', 0.3]]), vignette: 0.6 };
});
// 7 – Lena: „Der Nebel. Wer ihn atmet, vergisst.“
S(15.5, 19.0, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.3);
  ctx.fillStyle = '#3a5040'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.forest(ctx, T, 900, { seed: 62, fog: 1.8 });
  Wd.fogWall(ctx, T, -1400, 1400, 1800, 900, 0.7, { seed: 1 });
  ctx.save(); ctx.translate(30, -60); const z = lerp(4.0, 4.4, u); ctx.scale(z, z); drawHead(ctx, { char: LENA, expr: 'worried', look: [-0.6, 0], turn: -0.2, talk: lenaTalk(T), blink: blinkAt(lt + 1) }); ctx.restore();
  return { grade: G.day.concat([['multiply', '#a8b4b8', 0.35]]), vignette: 0.75 };
});
// 8 – „Vergisst. Drei Tage fehlen dir.“
S(19.0, 21.6, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, lerp(2.4, 2.6, u), 0, T, 0.3);
  Wd.forest(ctx, T, -150, { seed: 61, fog: 1.7 });
  drawFigure(ctx, { x: 0, y: 40, ...HB, head: { expr: 'worried', look: [0, 0.3], blink: blinkAt(lt + 0.4) } });
  return { grade: G.day.concat([['multiply', '#a8b0bc', 0.35]]), vignette: 0.75, flash: T > 20.2 && T < 20.35 ? 0.35 : 0, after: (c) => { if (T > 20.2 && T < 21.0) glitch(c, T, 0.4); } };
});
// 9 – „Plötzlich weißt du, warum.“
S(21.6, 23.75, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.4);
  ctx.fillStyle = '#3a5040'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.forest(ctx, T, 900, { seed: 64, fog: 1.8 });
  ctx.save(); ctx.translate(0, 20); const z = lerp(3.6, 4.3, ease.inOut(u)); ctx.scale(z, z); drawHead(ctx, { expr: 'shock', look: [0, 0], stubble: 0.25, dirt: 0.65, blink: 0 }); ctx.restore();
  return { grade: G.day.concat([['multiply', '#a8b0bc', 0.35]]), vignette: 0.8 };
});
// 10 – Lena: „Lauf! Zum Hochsitz!“
S(23.75, 25.55, (ctx, lt, d, u, T) => {
  cam(ctx, -40, -540, 1.9, 0, T, 0.7);
  Wd.forest(ctx, T, -150, { seed: 84, fog: 1.4 });
  Wd.fogWall(ctx, T * 2, -2000, -200, 400, 1400, 0.9, { seed: 3 });
  drawFigure(ctx, { ...LE, x: 0, y: 60, armL: [0.3, 0], armR: [-1.6, 0], holding: { L: bowHeld }, head: { expr: 'scared', turn: 0.4, look: [0.9, 0], talk: lenaTalk(T), e: { brows: -0.4 } } });
  return { grade: G.day.concat([['multiply', '#b0b8c0', 0.3]]), vignette: 0.65 };
});
// 11 – „Ihr rennt. Kompass humpelt hinterher.“
S(25.55, 27.95, (ctx, lt, d, u, T) => {
  const px = lt * 700;
  cam(ctx, 0, -320, 1.1, 0, T, 0.8);
  Wd.forest(ctx, T, -150, { seed: 85, px, fog: 1.3 }); Wd.ground(ctx, T, -150, { seed: 85 });
  for (let i = -2; i < 5; i++) { const x = i * 700 - (px * 1.3 % 700); Wd.tree(ctx, x, 10, 150 + hash(i + 3) * 80, { seed: i + 40 }); }
  Wd.fogWall(ctx, T * 3, -2600, -700 + lt * 60, 600, 1500, 1, { seed: 5 });
  drawFigure(ctx, { ...LE, x: 360, y: 270, scale: 0.85, view: 'side', ...walkPose(lt * 11, 1.2), holding: { R: bowHeld }, head: { expr: 'effort' } });
  drawFigure(ctx, { x: 20, y: 280, scale: 0.85, view: 'side', ...HB, ...walkPose(lt * 11 + 1.5, 1.2), head: { expr: 'scared' } });
  drawDog(ctx, { x: -330, y: 300, scale: 0.5, pose: 'stand', walk: lt * 10, limp: 1, mouth: 'pant', ear: 0.4 });
  return { grade: G.day, vignette: 0.6 };
});
// 12 – „Lena klettert zuerst.“
S(27.95, 29.35, (ctx, lt, d, u, T) => {
  cam(ctx, 120, -350, 0.82, 0, T, 0.4);
  const cl = smooth(0, 1.4, lt);
  hideSite(ctx, T, { front: (c) => {
    drawFigure(c, { ...LE, x: 120, y: lerp(380, -300, cl), scale: 0.7, view: 'back', armL: [2.7 + Math.sin(lt * 9) * 0.2, 0.2], armR: [-2.7 - Math.cos(lt * 9) * 0.2, -0.2] });
    drawFigure(c, { x: -280, y: 430, scale: 0.7, ...HB, view: 'back' });
    drawDog(c, { x: -520, y: 450, scale: 0.4, pose: 'stand', limp: 1, ear: 0.6, mouth: 'pant' });
  }, fog: 0 });
  Wd.fogWall(ctx, T, -3200, -1100, 600, 1500, 1, { seed: 7 });
  return { grade: G.day, vignette: 0.6 };
});
// 13 – „Du folgst ihr. Die Sprossen knarren.“
S(29.35, 31.75, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -150, 1.25, 0.03, T, 0.5);
  ctx.fillStyle = '#4a6a52'; ctx.fillRect(-1600, -2000, 3200, 4000);
  Wd.forest(ctx, T, 900, { seed: 86, fog: 1.5 });
  for (const lx of [-260, 260]) tube(ctx, [[lx, 1400], [lx * 0.95, -1400]], 46, '#9c7550', 6);
  const off = (lt * 240) % 300;
  for (let i = -6; i < 8; i++) { const yy = i * 300 + off; ctx.beginPath(); ctx.moveTo(-262, yy); ctx.lineTo(262, yy); ctx.lineWidth = 40; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 28; ctx.strokeStyle = '#9c7550'; ctx.stroke(); }
  const ph = lt * 4;
  hand(ctx, -120, -200 + off - 300 * (Math.floor(ph) % 2) * 0 + Math.sin(ph * Math.PI) * 40, 1.0, { rot: 0.15, band: true, bandage: true, bandageBlood: 0.8 });
  hand(ctx, 140, -60 + off + Math.cos(ph * Math.PI) * 40, 1.0, { rot: -0.15, flip: true });
  return { grade: G.day, vignette: 0.65 };
});
// 14 – „Unten jault Kompass. Er kann nicht klettern.“
S(31.75, 34.65, (ctx, lt, d, u, T) => {
  cam(ctx, 40, 0, lerp(1.5, 1.6, u), 0, T, 0.4);
  Wd.forest(ctx, T, -700, { seed: 87, fog: 1.5 }); Wd.ground(ctx, T, -500, { seed: 87 });
  for (const lx of [-170, 170]) tube(ctx, [[lx * 1.2, 300], [lx, -2600]], 30, '#9c7550', 6);
  for (let i = 0; i < 7; i++) { const yy = 200 - i * 380; ctx.beginPath(); ctx.moveTo(-200, yy); ctx.lineTo(200, yy); ctx.lineWidth = 34; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 22; ctx.strokeStyle = '#9c7550'; ctx.stroke(); }
  const jump = Math.max(0, Math.sin(lt * 4.2)) * 60 * (lt > 1.3 ? 1 : 0);
  drawDog(ctx, { x: 120, y: 330 - jump, scale: 0.9, pose: lt > 1.3 ? 'stand' : 'sit', flip: true, mouth: lt < 1.3 ? 'open' : 'closed', eye: 'sad', ear: 0.3, head: { rot: -0.5, dy: -20 }, tail: -0.3 });
  return { grade: G.day, vignette: 0.65 };
});
// 15 – „Du willst zurück.“
S(34.65, 36.05, (ctx, lt, d, u, T) => {
  cam(ctx, 10, -830, 2.2, 0, T, 0.4);
  hideSite(ctx, T, { inside: (c) => {
    drawFigure(c, { x: -60, y: -900, shadow: false, scale: 0.85, ...HB, armL: [0.5, 0], armR: [-2.2, 0.6], head: { expr: 'worried', look: [0.2, 1], turn: 0.2 } });
  } });
  return { grade: G.day, vignette: 0.65 };
});
// 16 – „Aber Lena packt deinen Arm.“
S(36.05, 37.85, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.6);
  ctx.fillStyle = '#5a4a38'; ctx.fillRect(-1400, -1800, 2800, 3600);
  ctx.strokeStyle = 'rgba(30,20,12,0.4)'; ctx.lineWidth = 6; for (let i = -6; i < 7; i++) { ctx.beginPath(); ctx.moveTo(-1400, i * 260); ctx.lineTo(1400, i * 260); ctx.stroke(); }
  const k = ease.out(smooth(0.05, 0.35, lt));
  tube(ctx, [[-1100, 100], [-60, -60]], 170, HERO.top, 6);
  hand(ctx, -60, -60, 1.2, { rot: 1.75 });
  ctx.save(); ctx.translate(lerp(900, -330, k), lerp(700, 40, k)); ctx.rotate(-2.4); ctx.scale(1.15, 1.15);
  tube(ctx, [[0, 900], [0, 120]], 150, LENA.top, 6); ctx.beginPath(); ctx.roundRect(-75, 60, 150, 70, 14); fillStroke(ctx, LENA.tape || '#bdb7a4', 6);
  blob(ctx, [[-66, 70], [-74, -10], [-58, -80], [-14, -104], [44, -94], [70, -40], [66, 70]]); fillStroke(ctx, LENA.skin, 6); ctx.restore();
  return { grade: G.day, vignette: 0.7 };
});
// 17 – Lena: „Er ist ein Hund. Er riecht den Weg raus. Tuch vor den Mund!“
S(37.85, 42.15, (ctx, lt, d, u, T) => {
  cam(ctx, 130, -820, lerp(1.9, 2.0, u), 0, T, 0.3);
  const cl = smooth(3.2, 3.8, lt);
  hideSite(ctx, T, { inside: (c) => {
    drawFigure(c, { x: -110, y: -900, shadow: false, scale: 0.85, ...HB, head: { expr: 'worried', turn: 0.4, look: [0.8, 0], blink: blinkAt(lt) } });
    drawFigure(c, { ...LE, x: 125, y: -900, shadow: false, scale: 0.85, armL: [lerp(0.3, 0.9, cl), lerp(0, 2.2, cl)], armR: [-0.3, -0.2], holding: { R: bowHeld },
      head: { expr: 'determined', turn: -0.4, look: [-0.8, 0], talk: lenaTalk(T), cloth: cl > 0.9, blink: blinkAt(lt + 1) } });
  }, fog: lerp(0, 120, u), fa: 0.8 });
  return { grade: G.day.concat([['multiply', '#b8c0c4', 0.25]]), vignette: 0.65 };
});
// 18 – „Sie drückt dir ein feuchtes Tuch in die Hand.“
S(42.15, 44.7, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.4);
  ctx.fillStyle = '#5a4a38'; ctx.fillRect(-1400, -1800, 2800, 3600);
  ctx.strokeStyle = 'rgba(30,20,12,0.4)'; ctx.lineWidth = 6; for (let i = -6; i < 7; i++) { ctx.beginPath(); ctx.moveTo(-1400, i * 260); ctx.lineTo(1400, i * 260); ctx.stroke(); }
  const k = ease.out(smooth(0.1, 0.8, lt));
  hand(ctx, -80, 420, 1.4, { rot: 0.2, band: true, bandage: true, bandageBlood: 0.8 });
  ctx.save(); ctx.translate(lerp(500, 0, k), lerp(-300, 200, k)); ctx.rotate(0.3);
  blob(ctx, [[-220, -60], [-80, -110], [120, -90], [240, -40], [200, 70], [40, 110], [-160, 90], [-240, 20]]); fillStroke(ctx, '#9fb4c4', 6);
  ctx.strokeStyle = '#7d93a5'; ctx.lineWidth = 6; for (const x of [-120, 0, 110]) { ctx.beginPath(); ctx.moveTo(x, -80); ctx.quadraticCurveTo(x + 30, 0, x - 10, 90); ctx.stroke(); }
  for (let i = 0; i < 3; i++) { const p = (lt * 0.9 + i / 3) % 1; Wd.drop(ctx, -60 + i * 70, 100 + p * 500, 1.4); }
  ctx.restore();
  ctx.save(); ctx.translate(lerp(900, 420, k), lerp(-700, -200, k)); ctx.rotate(-2.6); ctx.scale(1.2, 1.2); tube(ctx, [[0, 900], [0, 120]], 150, LENA.top, 6);
  blob(ctx, [[-66, 70], [-74, -10], [-58, -80], [-14, -104], [44, -94], [70, -40], [66, 70]]); fillStroke(ctx, LENA.skin, 6); ctx.restore();
  return { grade: G.day, vignette: 0.7 };
});
// 19 – „Dann ist der Nebel da.“
S(44.7, 46.2, (ctx, lt, d, u, T) => {
  cam(ctx, 120, -700, 0.75, 0, T, 0.6);
  hideSite(ctx, T, { fog: lerp(500, 1200, ease.out(u)), inside: (c) => {
    drawFigure(c, { x: -110, y: -900, shadow: false, scale: 0.85, ...HB, head: { expr: 'scared', cloth: true } });
    drawFigure(c, { ...LE, x: 125, y: -900, shadow: false, scale: 0.85, holding: { R: bowHeld }, head: { expr: 'scared', cloth: true } });
  } });
  return { grade: G.day.concat([['multiply', '#c0c8cc', 0.3]]), vignette: 0.6 };
});
// 20 – „Er verschluckt die Bäume. Den Boden. Und Kompass.“ (Blick von oben)
S(46.2, 50.3, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.3);
  floorClose(ctx, 88, undefined, { leaves: 50 });
  for (const [x, y, r] of [[-560, -820, 200], [600, -500, 240], [-640, 640, 220], [560, 820, 200]]) { ellipse(ctx, x, y, r, r); fillStroke(ctx, '#2f5a32', 6); ellipse(ctx, x - r * 0.2, y - r * 0.2, r * 0.6, r * 0.6); ctx.fillStyle = '#3f7040'; ctx.fill(); }
  for (const lx of [-120, 120]) tube(ctx, [[lx, 1400], [lx * 0.6, 200]], 30, '#9c7550', 5);
  ctx.save(); ctx.translate(-40, 260); ctx.rotate(-0.3); drawDog(ctx, { x: 0, y: 0, scale: 0.45, pose: 'sit', ear: 0.6, eye: 'sad', head: { rot: -0.6 } }); ctx.restore();
  const k = ease.inOut(smooth(0.6, 3.9, lt));
  Wd.whiteout(ctx, T, lerp(0.0, 0.95, k));
  return { grade: G.day.concat([['multiply', '#c0c8cc', 0.25]]), vignette: 0.6 };
});
// 21 – „Du rufst seinen Namen. Keine Antwort.“
S(50.3, 53.1, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -840, 2.3, 0, T, 0.4);
  hideSite(ctx, T, { hx: 0, fog: 1500, fa: 0.85, inside: (c) => {
    const call = T > 50.3 && T < 51.6;
    drawFigure(c, { x: 0, y: -900, shadow: false, scale: 0.85, ...HB, armL: [0.4, 0], armR: [-1.0, -2.0], head: { expr: call ? 'scared' : 'worried', cloth: !call, look: [0.2, 0.9], blink: blinkAt(lt), e: call ? { mouth: 'open', open: 0.8 } : {} } });
  } });
  recam(ctx); Wd.fogBand(ctx, T * 4, -600, 300, 0.45);
  return { grade: G.day.concat([['multiply', '#c0c8cc', 0.3]]), vignette: 0.65 };
});
// 22 – „Der Nebel steigt. Bis an eure Füße.“
S(53.1, 55.8, (ctx, lt, d, u, T) => {
  cam(ctx, 130, -780, 1.5, 0, T, 0.3);
  hideSite(ctx, T, { fog: lerp(1300, 1560, ease.inOut(u)), inside: (c) => {
    drawFigure(c, { x: -110, y: -900, shadow: false, scale: 0.85, ...HB, head: { expr: 'scared', cloth: true, look: [0, 0.9], blink: blinkAt(lt) } });
    drawFigure(c, { ...LE, x: 125, y: -900, shadow: false, scale: 0.85, holding: { R: bowHeld }, head: { expr: 'scared', cloth: true, look: [-0.2, 0.9] } });
  } });
  recam(ctx); Wd.fogBand(ctx, T * 5, lerp(-480, -620, u), 200, 0.6);
  return { grade: G.day.concat([['multiply', '#c8d0d4', 0.3]]), vignette: 0.6 };
});
// 23 – „Du hältst die Luft an.“
S(55.8, 57.0, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.2);
  ctx.fillStyle = '#d8e0dc'; ctx.fillRect(-1400, -1800, 2800, 3600);
  ctx.save(); ctx.translate(0, -40); ctx.scale(4.6, 4.6); drawHead(ctx, { expr: 'scared', cloth: true, stubble: 0.25, dirt: 0.65, look: [0.5, 0], e: { brows: 1 }, blink: 0 }); ctx.restore();
  Wd.whiteout(ctx, T, 0.35);
  return { grade: G.day.concat([['multiply', '#c8d0d4', 0.3]]), vignette: 0.7 };
});
// 24 – „Ein Bellen. Weit weg.“
S(57.0, 59.0, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.2);
  ctx.fillStyle = '#dde4e1'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.whiteout(ctx, T, 0.7);
  ctx.save(); ctx.globalAlpha = 0.22 * (1 - smooth(1.2, 2.0, lt)); ctx.filter = 'blur(10px) brightness(0.2)'; drawDog(ctx, { x: 260, y: 200, scale: 0.35, pose: 'stand', flip: true, mouth: lt > 0.25 && lt < 0.6 ? 'open' : 'closed' }); ctx.filter = 'none'; ctx.restore();
  return { grade: G.day.concat([['multiply', '#c8d0d4', 0.3]]), vignette: 0.75 };
});
// 25 – „Dann nichts mehr.“
S(59.0, 61.3, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0);
  ctx.fillStyle = '#e4eae7'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.whiteout(ctx, T, 1);
  return { grade: G.day.concat([['multiply', '#c8d0d4', 0.3]]), vignette: 0.85 };
});
// 26 – „20 Minuten später zieht er weiter.“
S(61.3, 63.45, (ctx, lt, d, u, T) => {
  cam(ctx, 120, -700, lerp(0.78, 0.82, u), 0, T, 0.2);
  hideSite(ctx, T, { fog: lerp(1600, 200, ease.inOut(u)), fa: lerp(1, 0.6, u), inside: (c) => {
    drawFigure(c, { x: -110, y: -900, shadow: false, scale: 0.85, ...HB, head: { expr: 'tired', cloth: true } });
    drawFigure(c, { ...LE, x: 125, y: -900, shadow: false, scale: 0.85, holding: { R: bowHeld }, head: { expr: 'tired', cloth: true } });
  } });
  return { grade: G.day.concat([['multiply', '#b8c4c8', 0.3]]), vignette: 0.6 };
});
// 27 – „Der Wald tropft.“
S(63.45, 64.55, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1.2, 0, T, 0.2);
  ctx.fillStyle = '#4f7656'; ctx.fillRect(-1400, -1800, 2800, 3600);
  for (let i = 0; i < 7; i++) E.leaf(ctx, -500 + i * 160, -700 + (i % 2) * 120, 320, 1.3 + (i % 3) * 0.3, i % 2 ? '#3f7a48' : '#4f8a52');
  for (let i = 0; i < 5; i++) { const p = (lt * 0.9 + i * 0.27) % 1; Wd.drop(ctx, -320 + i * 160, -420 + p * 1500, 2); }
  return { grade: G.day, vignette: 0.6 };
});
// 28 – „Und unten am Hochsitz sitzt Kompass.“
S(64.55, 66.45, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.2);
  floorClose(ctx, 88, undefined, { leaves: 50 });
  for (const lx of [-120, 120]) tube(ctx, [[lx, 1400], [lx * 0.6, 200]], 30, '#9c7550', 5);
  Wd.fogBand(ctx, T * 2, 600, 400, 0.35);
  const z = lerp(1, 1.4, ease.inOut(u)); ctx.save(); ctx.translate(-40, 260); ctx.scale(z, z); ctx.rotate(-0.3);
  dogGlove(ctx, { x: 0, y: 0, scale: 0.45, pose: 'sit', ear: 1, head: { rot: -0.6 }, tail: Math.sin(T * 14) * 0.5 }); ctx.restore();
  return { grade: G.day, vignette: 0.6 };
});
// 29 – „Er wedelt.“
S(66.45, 67.4, (ctx, lt, d, u, T) => {
  cam(ctx, -60, -150, 1.8, 0, T, 0.3);
  Wd.forest(ctx, T, -700, { seed: 89, fog: 1.4 }); Wd.ground(ctx, T, -200, { seed: 89 });
  dogGlove(ctx, { x: 0, y: 160, pose: 'sit', ear: 1, tail: Math.sin(T * 16) * 0.6, head: { rot: -0.25 } });
  return { grade: G.day, vignette: 0.55 };
});
// 30 – „Im Maul: ein kleiner lila Handschuh.“
S(67.4, 70.5, (ctx, lt, d, u, T) => {
  const hp = dogHeadOffset('sit', { head: { rot: -0.1 } });
  cam(ctx, hp[0] * 1.0, 160 + hp[1], lerp(2.6, 3.1, ease.inOut(u)), 0, T, 0.3);
  Wd.forest(ctx, T, -900, { seed: 89, fog: 1.6 }); Wd.ground(ctx, T, -400, { seed: 89 });
  dogGlove(ctx, { x: 0, y: 160, pose: 'sit', ear: 1, eye: 'open', tail: Math.sin(T * 10) * 0.4, head: { rot: -0.1 } });
  return { grade: G.day, vignette: 0.6 };
});
// 31 – „Darauf, mit gelbem Faden: MIA.“
S(70.5, 73.95, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, lerp(1, 1.12, u), 0, T, 0.2);
  ctx.fillStyle = '#5a4a38'; ctx.fillRect(-1400, -1800, 2800, 3600);
  ctx.strokeStyle = 'rgba(30,20,12,0.4)'; ctx.lineWidth = 6; for (let i = -6; i < 7; i++) { ctx.beginPath(); ctx.moveTo(-1400, i * 260); ctx.lineTo(1400, i * 260); ctx.stroke(); }
  hand(ctx, -40, 380, 2.2, { rot: 0.1, band: true, bandage: true, bandageBlood: 0.8 });
  Wd.glove(ctx, 0, -40, 2.4, -0.08, { wet: true });
  const hl = smooth(72.3, 72.6, T);
  return { grade: G.day, vignette: 0.7, after: (c) => { if (hl > 0) { recam(c); glow(c, 0, -20, 420, `rgba(255,220,80,${0.25 * hl})`); } } };
});
// 32 – „Und plötzlich ist alles wieder da.“
S(73.95, 76.0, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.3);
  ctx.fillStyle = '#4a6a52'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.forest(ctx, T, 900, { seed: 64, fog: 1.4 });
  ctx.save(); ctx.translate(0, -20); const z = lerp(4.2, 4.8, ease.inOut(u)); ctx.scale(z, z); drawHead(ctx, { expr: 'shock', stubble: 0.25, dirt: 0.65, tears: lt > 1.0, t: T, look: [0, 0.2], blink: 0 }); ctx.restore();
  return { grade: G.day, vignette: 0.75, flash: lt > 1.5 ? smooth(1.5, 2.05, lt) * 0.9 : 0 };
});
// 33 – Erinnerung: „Ihr Lachen. Ihre Zöpfe.“
S(76.0, 78.3, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -520, lerp(2.0, 2.2, u), 0, T, 0.2);
  E.sky(ctx, 'day', T); E.sun(ctx, 300, -1300, 160);
  ctx.fillStyle = '#7ab05a'; ctx.fillRect(-1600, -200, 3200, 2000);
  E.grass(ctx, -1600, 1600, -190, T);
  const tw = Math.sin(lt * 3) * 0.15;
  drawFigure(ctx, { char: MIA, x: 0, y: 40, armL: [0.6 + tw, -0.6], armR: [-0.6 - tw, 0.6], head: { expr: 'joy', turn: Math.sin(lt * 2) * 0.3, tilt: tw } });
  return { grade: MEM, vignette: 0.85, flash: (1 - smooth(0, 0.4, lt)) * 0.9 };
});
// 34 – „Mia. Deine kleine Schwester.“ (das Foto, jetzt mit Gesicht)
S(78.3, 80.75, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -10 * 4.4, lerp(1.0, 1.08, u), 0, T, 0.2);
  ctx.fillStyle = '#3a2a1c'; ctx.fillRect(-3000, -3000, 6000, 6000);
  const sm = 1 - smooth(0.2, 1.3, lt);
  Wd.photo(ctx, 0, 0, 4.4, 0, { draw: (c) => photoScene(c, sm) });
  return { grade: MEM, vignette: 0.8 };
});
// 35 – „Sie ist hier. In diesem Wald.“
S(80.75, 82.95, (ctx, lt, d, u, T) => {
  cam(ctx, 130, -820, lerp(1.85, 1.7, u), 0, T, 0.2);
  hideSite(ctx, T, { fog: 150, fa: 0.5, inside: (c) => {
    drawFigure(c, { x: -110, y: -900, shadow: false, scale: 0.85, ...HB, armL: [0.5, -1.5], armR: [-0.3, 0], over: (cc, { shY }) => Wd.glove(cc, 30, shY + 160, 0.35, 0.3, { wet: true }),
      head: { expr: 'determined', look: [-0.6, -0.2], turn: -0.3, blink: blinkAt(lt) } });
    drawFigure(c, { ...LE, x: 125, y: -900, shadow: false, scale: 0.85, holding: { R: bowHeld }, head: { expr: 'worried', turn: -0.4, look: [-0.8, 0], blink: blinkAt(lt + 1) } });
  } });
  return { grade: G.day, vignette: 0.6 };
});
// 36 – Abspann: Rauch über den Bäumen in der Ferne (Hütte, Folge 6)
S(82.95, 200, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -500, lerp(0.95, 1.02, clamp(lt / 5.3)), 0, T, 0.2);
  Wd.forest(ctx, T, -100, { seed: 90, fog: 1.4 });
  E.smoke(ctx, 300, -500, T, 1.2);
  Wd.mist(ctx, T, 200, 0.5, { h: 400 });
  return { grade: G.day.concat([['multiply', '#8a98a4', 0.4]]), vignette: 0.8, black: smooth(5.0, 5.34, lt), after: (c) => {
    reset(c);
    const k = clamp((lt - 0.2) / 0.4);
    c.save(); c.globalAlpha = k; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.translate(W / 2, 470); c.scale(lerp(1.3, 1, ease.back(k)), lerp(1.3, 1, ease.back(k)));
    c.font = '400 170px Anton'; c.lineWidth = 24; c.strokeStyle = '#111';
    c.strokeText('WO IST', 0, -80); c.fillStyle = '#fff'; c.fillText('WO IST', 0, -80);
    c.strokeText('MIA?', 0, 100); c.fillStyle = '#ffd21f'; c.fillText('MIA?', 0, 100);
    c.restore();
    const k2 = clamp((lt - 0.9) / 0.4);
    c.save(); c.globalAlpha = k2; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '400 92px Anton'; c.lineWidth = 16; c.strokeStyle = '#111'; c.strokeText('FOLGE 6 KOMMT', W / 2, 1180); c.fillStyle = '#ff8a1f'; c.fillText('FOLGE 6 KOMMT', W / 2, 1180);
    c.font = '800 46px Montserrat'; c.lineWidth = 11;
    for (const [i, s] of ['HAT KOMPASS AUCH VERGESSEN?', 'SCHREIB DEINE THEORIE'].entries()) { c.strokeText(s, W / 2, 1330 + i * 64); c.fillStyle = '#fff'; c.fillText(s, W / 2, 1330 + i * 64); }
    c.restore();
  } };
});

// ------------------------------------------------------------------ Bild zusammensetzen
function badgeText(t) {
  if (t < 2.6 || t >= 82.95 || (t >= 76.0 && t < 80.75)) return null;
  if (t < 44.7) return 'TAG 2 · 10:07';
  if (t < 61.3) return 'TAG 2 · 10:16';
  return 'TAG 2 · 10:38';
}
export function render(ctx, t) {
  reset(ctx); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.s, d = Math.min(sh.e, duration) - sh.s;
  ctx.save(); const o = sh.draw(ctx, lt, d, clamp(lt / d), t) || {}; ctx.restore();
  post(ctx, t, o);
  seriesHeader(ctx, 5, Math.min(smooth(0.2, 0.6, t), 1 - smooth(2.2, 2.6, t)));
  const bt = badgeText(t); if (bt) infoBadge(ctx, bt, 1);
  drawSubs(ctx, t, CHUNKS);
}

// ------------------------------------------------------------------ Sonderbilder
export const special = {
  cover: { draw(ctx) {
    reset(ctx); ctx.save();
    cam(ctx, 130, -760, 1.35, 0, 3, 0);
    hideSite(ctx, 3, { fog: 1330, inside: (c) => {
      drawFigure(c, { x: -110, y: -900, shadow: false, scale: 0.85, ...HB, head: { expr: 'scared', cloth: true, look: [0.3, 0.9] } });
      drawFigure(c, { ...LE, x: 125, y: -900, shadow: false, scale: 0.85, holding: { R: bowHeld }, head: { expr: 'scared', cloth: true, look: [-0.3, 0.9] } });
    } });
    ctx.restore();
    post(ctx, 3, { grade: G.day.concat([['multiply', '#c0c8cc', 0.3]]), vignette: 0.6 });
    reset(ctx); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '400 200px Anton'; ctx.lineWidth = 30; ctx.strokeStyle = '#111';
    ctx.save(); ctx.translate(W / 2, 300); ctx.rotate(-0.03);
    ctx.strokeText('GRENZWALD', 0, 0); ctx.fillStyle = '#fff'; ctx.fillText('GRENZWALD', 0, 0);
    ctx.font = '900 64px Montserrat'; ctx.lineWidth = 16; ctx.strokeText('FOLGE 5', 0, 150); ctx.fillStyle = '#ff8a1f'; ctx.fillText('FOLGE 5', 0, 150);
    ctx.restore();
    ctx.font = '400 130px Anton'; ctx.lineWidth = 24; ctx.strokeText('WER IHN ATMET,', W / 2, 1600); ctx.strokeText('VERGISST', W / 2, 1740);
    ctx.fillStyle = '#fff'; ctx.fillText('WER IHN ATMET,', W / 2, 1600); ctx.fillStyle = '#ffd21f'; ctx.fillText('VERGISST', W / 2, 1740);
  } },
};

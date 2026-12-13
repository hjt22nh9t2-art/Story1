// „30 Tage allein auf einer Insel“ – Video 1. Alle Einstellungen, synchron zu timing.json.
import { W, H, camera, reset, post, GRADE, ease, lerp, clamp, smooth, hash, noise, fbm, glow, ellipse, blob, fillStroke, tube, LINE,
  buildChunks, drawSubs, dayBadge, dayCard } from '../lib/core.js';
import { drawFigure, drawHead, HERO, OLD, walkPose, blinkAt } from '../lib/hero.js';
import * as E from '../lib/env.js';

let TIM, CHUNKS;
export let duration = 109.42;
export async function init() {
  TIM = await (await fetch('./video_01/timing.json')).json();
  duration = TIM.dauer;
  const words = [...TIM.woerter, ...TIM.woerter_alter].sort((a, b) => a.s - b.s);
  CHUNKS = buildChunks(words);
}

// Tageskarten (Overlay) und Tagesstand
const CARDS = [[8.55, 1.25, 1], [25.15, 1.3, 3], [36.15, 1.2, 7], [42.45, 1.2, 12], [48.5, 1.35, 18, 'DU BIST NICHT ALLEIN', '#ff5a3c'], [69.75, 1.3, 25], [84.6, 1.3, 29], [96.6, 1.25, 30, 'RETTUNG?', '#ffd21f']];
const dayAt = (t) => { let d = 0; for (const c of CARDS) if (t >= c[0] + 0.3) d = c[2]; return d; };
const look = (t) => ({ stubble: clamp(dayAt(t) / 22), dirt: clamp(dayAt(t) / 14) });

// gesprochene Silben des alten Mannes -> Mundbewegung
function talkAmt(t, words) {
  for (const w of words) if (t >= w.s && t <= w.e) return 0.35 + 0.45 * Math.abs(Math.sin((t - w.s) * 22));
  return 0;
}

// ------------------------------------------------------------------ Bausteine
function beachWorld(ctx, t, o = {}) {
  const hy = o.hy ?? -700, sy = o.sy ?? -250;
  E.sky(ctx, o.sky || 'day', t, { horizon: hy });
  if (o.sun) E.sun(ctx, o.sun[0], o.sun[1], o.sun[2] || 90, o.sunCol);
  if (o.moon) E.moon(ctx, o.moon[0], o.moon[1], o.moon[2] || 70);
  if (o.clouds !== false) E.clouds(ctx, t, hy - 1400, { n: 7, seed: o.cseed || 3, color: o.sky === 'night' ? 'rgba(60,70,110,0.8)' : undefined, shade: o.sky === 'night' ? 'rgba(30,40,80,0.8)' : undefined });
  if (o.island) { // ferne Inseln
    ctx.fillStyle = '#3f8a7a'; blob(ctx, [[o.island - 300, hy + 2], [o.island - 200, hy - 60], [o.island - 40, hy - 90], [o.island + 140, hy - 50], [o.island + 260, hy + 2]]); ctx.fill();
  }
  E.sea(ctx, t, hy, sy, { glint: o.glint, seed: o.seed });
  if (o.beforeBeach) o.beforeBeach(ctx);
  E.beach(ctx, t, sy, { shells: true, seed: o.seed });
}

function hutSetDayWorld(ctx, t) { beachWorld(ctx, t, { hy: -760, sy: -380, sun: [600, -1500, 80] }); }

// Icon-Badge mit rotem X (Handy, Essen, Wasser)
function iconBadge(ctx, x, y, kind, k) {
  if (k <= 0) return;
  const s = ease.back(k);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 0, 82, 82); fillStroke(ctx, '#ffffff', 7);
  ctx.lineWidth = 6; ctx.strokeStyle = LINE;
  if (kind === 'phone') { ctx.beginPath(); ctx.roundRect(-28, -48, 56, 96, 10); fillStroke(ctx, '#3b4252', 6); ctx.fillStyle = '#9fd3ff'; ctx.fillRect(-20, -36, 40, 64); }
  if (kind === 'food') { ellipse(ctx, 0, 6, 40, 36); fillStroke(ctx, '#e04b3a', 6); tube(ctx, [[0, -28], [6, -50]], 8, '#6b4422', 3); E.leaf(ctx, 8, -40, 34, 1.1, '#4caf50', { lw: 3 }); }
  if (kind === 'water') { blob(ctx, [[0, -54], [32, -2], [30, 30], [0, 48], [-30, 30], [-32, -2]]); fillStroke(ctx, '#46a6f0', 6); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ellipse(ctx, -12, 8, 8, 14); ctx.fill(); }
  const xk = clamp((k - 0.35) / 0.3);
  if (xk > 0) { ctx.strokeStyle = '#e0242a'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-58, -58); ctx.lineTo(-58 + 116 * xk, -58 + 116 * xk); if (xk > 0.5) { const k2 = (xk - 0.5) * 2; ctx.moveTo(58, -58); ctx.lineTo(58 - 116 * k2, -58 + 116 * k2); } ctx.stroke(); }
  ctx.restore();
}
function hands(ctx, x, y, s, o = {}) { // Hand mit Ärmelbündchen (Nahaufnahme)
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  tube(ctx, [[0, 260], [0, 80]], 120, HERO.top, 6); tube(ctx, [[0, 90], [0, 60]], 118, HERO.topSh, 6);
  blob(ctx, [[-58, 60], [-66, -10], [-50, -70], [-10, -90], [40, -80], [62, -30], [58, 60]]); fillStroke(ctx, HERO.skin, 6);
  ctx.strokeStyle = HERO.skinSh; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-40 + i * 26, -70); ctx.lineTo(-38 + i * 26, -40); ctx.stroke(); }
  if (o.red) { ctx.fillStyle = `rgba(230,80,70,${o.red})`; ellipse(ctx, 0, -10, 40, 30); ctx.fill(); }
  ctx.restore();
}

// ------------------------------------------------------------------ Einstellungen
// d: Dauer, lt: lokale Zeit, u: 0..1, T: globale Zeit -> gibt Post-Optionen zurück
const SHOTS = [];
const S = (s, e, draw) => SHOTS.push({ s, e, draw });

// 1 – Nahaufnahme: Augen öffnen sich am Strand
S(0, 2.5, (ctx, lt, d, u, T) => {
  camera(ctx, 0, 40, lerp(3.4, 2.7, ease.out(u)), -0.32, T, 0.6);
  E.beach(ctx, T, -2600, { B: { x0: -900, y0: -900, x1: 900, y1: 900 }, seed: 4 });
  // Sand-Schatten, Schaum, der ans Gesicht leckt
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.moveTo(-900, -700);
  const wv = Math.sin(lt * 1.8) * 40; for (let x = -900; x <= 900; x += 30) ctx.lineTo(x, -330 + wv + Math.sin(x * 0.02 + lt * 3) * 12); ctx.lineTo(900, -700); ctx.fill();
  ctx.fillStyle = 'rgba(87,200,207,0.7)'; ctx.fillRect(-900, -800, 1800, 420 + wv);
  E.shell(ctx, -180, 210, 22, 0.4); E.shell(ctx, 220, -150, 16, 2);
  ellipse(ctx, 10, 30, 150, 110); ctx.fillStyle = 'rgba(120,90,50,0.25)'; ctx.fill();
  ctx.save(); ctx.rotate(1.25);
  const open = smooth(0.5, 1.1, lt);
  drawHead(ctx, { lw: 2.6, expr: open < 0.5 ? 'sleep' : lt < 1.6 ? 'confused' : 'worried', e: open < 0.5 ? {} : { eyes: open < 0.85 ? 'tired' : 'open' }, look: [0.6, -0.2], blink: lt > 1.9 && lt < 2.02 ? 1 : 0, dirt: 0.4 });
  ctx.restore();
  // Sandkörner auf der Wange
  ctx.fillStyle = '#e8c98a'; for (let i = 0; i < 18; i++) ellipse(ctx, -40 + hash(i) * 90, 40 + hash(i + 3) * 80, 3, 3), ctx.fill();
  return { grade: GRADE.day, black: 1 - smooth(0, 0.45, lt), vignette: 0.6 };
});
// 2 – Totale: er sitzt auf, schaut sich um
S(2.5, 5.0, (ctx, lt, d, u, T) => {
  camera(ctx, lerp(-60, 60, u), -330, lerp(0.74, 0.8, u), 0, T);
  beachWorld(ctx, T, { hy: -1150, sy: -620, sun: [700, -1750, 70], glint: 700 });
  E.palm(ctx, -720, 300, 1100, 0.2, T, { seed: 2 }); E.rock(ctx, 540, 40, 300, 160);
  E.palm(ctx, 760, 520, 1300, -0.25, T, { seed: 5 });
  const tr = Math.sin(lt * 2.2) * 0.9;
  drawFigure(ctx, { x: 0, y: 120, scale: 0.9, sit: true, armL: [0.5, -1.6], armR: [-0.5, 1.6], head: { expr: 'confused', turn: tr, look: [tr, 0], blink: blinkAt(lt) }, ...look(T) });
  return { grade: GRADE.day };
});
// 3 – Dschungelrand: etwas beobachtet ihn
S(5.0, 6.8, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -500, lerp(0.85, 1.0, ease.inOut(u)), 0, T, 0.5);
  E.jungle(ctx, T, 200, { seed: 8 });
  // Gestalt zwischen den Bäumen (nur Umriss)
  ctx.fillStyle = 'rgba(6,16,10,0.85)'; ctx.save(); ctx.translate(170, -230);
  ellipse(ctx, 0, -330, 52, 62); ctx.fill(); blob(ctx, [[-40, -268], [40, -268], [96, -220], [104, -40], [60, 40], [-60, 40], [-104, -40], [-96, -220]]); ctx.fill(); ctx.restore();
  E.bush(ctx, 170, -150, 190, '#1f6141', T, { seed: 3, hi: '#6fbf6a44' });
  E.eyesInDark(ctx, 170, -560, 0.35, T, lt > 0.9 && lt < 1.6 ? 1 : 0);
  E.leaf(ctx, -380, 600, 900, 0.5 + Math.sin(T) * 0.03, '#1a5a34', { lw: 5 }); E.leaf(ctx, 450, 640, 950, -0.45 + Math.sin(T * 1.1) * 0.03, '#164c2e', { lw: 5 });
    return { grade: GRADE.jungle, vignette: 0.75 };
});
// 4 – von hinten: allein vor dem Meer
S(6.8, 8.55, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -420, lerp(0.9, 1.08, ease.inOut(u)), 0, T);
  beachWorld(ctx, T, { hy: -900, sy: -560, sun: [-500, -1500, 80], glint: -500, island: 520 });
  drawFigure(ctx, { x: 0, y: 140, scale: 1.05, view: 'back', armL: [0.12, 0], armR: [-0.12, 0], head: {}, ...look(T) });
  E.palm(ctx, -700, 900, 1700, 0.25, T, { seed: 7 });
  return { grade: GRADE.day, black: smooth(1.5, 1.75, lt) * 0 };
});
// 5 – Totale unter Tageskarte
S(8.55, 9.75, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -500, lerp(0.62, 0.66, u), 0, T);
  beachWorld(ctx, T, { hy: -1300, sy: -800, sun: [500, -1700, 80], glint: 500 });
  E.palm(ctx, -600, -300, 900, 0.2, T, { seed: 3 }); E.palm(ctx, 620, -200, 1000, -0.2, T, { seed: 9 });
  drawFigure(ctx, { x: 0, y: -100, scale: 0.7, head: { expr: 'worried', blink: blinkAt(lt) }, ...look(T) });
  return { grade: GRADE.day };
});
// 6 – leere Taschen: kein Handy, kein Essen, kein Wasser
S(9.75, 12.95, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -470, lerp(1.25, 1.33, u), 0, T);
  beachWorld(ctx, T, { hy: -1100, sy: -700, sun: [600, -1600, 80], clouds: true });
  E.palm(ctx, -650, 200, 1400, 0.22, T, { seed: 4 });
  const shrug = smooth(0.0, 0.3, lt);
  drawFigure(ctx, { x: 0, y: 0, armL: [lerp(0.15, 0.9, shrug), lerp(0, -1.9, shrug)], armR: [lerp(-0.15, -0.9, shrug), lerp(0, 1.9, shrug)], head: { expr: lt < 2 ? 'worried' : 'sad', tilt: Math.sin(lt * 2) * 0.03, blink: blinkAt(lt + 1) }, ...look(T) });
  reset(ctx);
  const ts = [9.8, 10.9, 11.9];
  ['phone', 'food', 'water'].forEach((k, i) => iconBadge(ctx, 220 + i * 320, 470, k, clamp((T - ts[i] + 0.05) / 0.5)));
  return { grade: GRADE.day };
});
// 7 – Rückansicht auf Felsen, Meer bis zum Horizont, Kamera fährt zurück
S(12.95, 15.3, (ctx, lt, d, u, T) => {
  camera(ctx, 0, lerp(-520, -760, ease.inOut(u)), lerp(1.0, 0.5, ease.inOut(u)), 0, T);
  E.sky(ctx, 'day', T, { horizon: -900 }); E.sun(ctx, 300, -1650, 90); E.clouds(ctx, T, -2400, { n: 8, seed: 6 });
  E.sea(ctx, T, -900, 2600, { glint: 300, lines: 140, near: '#2a9bc0' });
  for (let i = 0; i < 3; i++) { const x = -1600 + i * 1600; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x + Math.sin(T + i) * 40, 220, 200, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  E.rock(ctx, 0, 420, 700, 380, {}); E.rock(ctx, -330, 520, 420, 200, {}); E.rock(ctx, 360, 560, 360, 180, {});
  for (let k = 0; k < 2; k++) E.splash(ctx, (k ? 380 : -420), 400, (lt * 1.1 + k * 0.45) % 1.1, 1.2);
  drawFigure(ctx, { x: 0, y: 60, view: 'back', armL: [0.15, 0], armR: [-0.15, 0], ...look(T) });
  return { grade: GRADE.day };
});
// 8 – Durst: Gesicht in praller Sonne
S(15.3, 17.4, (ctx, lt, d, u, T) => {
  camera(ctx, 0, 0, lerp(2.3, 2.6, u), 0, T, 0.7);
  E.sky(ctx, 'hot', T, { horizon: 600, B: { x0: -600, y0: -1000, x1: 600, y1: 1000 } }); E.sun(ctx, 230, -280, 90, '#fffbe0');
  ctx.save(); const wob = Math.sin(lt * 4) * 0.01; ctx.scale(1 + wob, 1 - wob);
  drawFigure(ctx, { x: 0, y: 640, scale: 1, armL: [0.1, 0], armR: [-0.1, 0], head: { expr: 'thirsty', sweat: true, t: lt, blink: blinkAt(lt, 2) }, ...look(T), dirt: 0.6 });
  ctx.restore();
  // Hitzeflimmern
  ctx.strokeStyle = 'rgba(255,240,200,0.25)'; ctx.lineWidth = 3; for (let i = 0; i < 8; i++) { ctx.beginPath(); for (let y = -400; y < 400; y += 20) ctx.lineTo(-300 + i * 90 + Math.sin(y * 0.03 + T * 6 + i) * 8, y); ctx.stroke(); }
  return { grade: GRADE.hot, vignette: 0.55 };
});
// 9 – Meerwasser: Hände schöpfen, rote Warnung
S(17.4, 19.35, (ctx, lt, d, u, T) => {
  camera(ctx, 0, 0, lerp(1.0, 1.1, u), 0, T, 0.8);
  E.sea(ctx, T, -2000, 2000, { B: { x0: -800, y0: -1100, x1: 800, y1: 1100 }, lines: 60, far: '#2aa0c4', mid: '#3ab7cc', near: '#5fd0d0' });
  const lift = ease.out(clamp(lt / 0.6)) * 160, drop = smooth(1.2, 1.8, lt);
  hands(ctx, -110, 420 - lift, 1.1, { rot: 0.7 }); hands(ctx, 110, 420 - lift, 1.1, { rot: -0.7 });
  // Wasser in den Händen
  ctx.fillStyle = 'rgba(120,210,230,0.85)'; ellipse(ctx, 0, 270 - lift + drop * 30, 120 * (1 - drop * 0.6), 34 * (1 - drop * 0.5)); ctx.fill();
  for (let i = 0; i < 6; i++) { const ph = (lt * 1.6 + i / 6) % 1; ctx.fillStyle = 'rgba(150,220,240,0.9)'; ellipse(ctx, -90 + i * 36, 300 - lift + ph * 400, 8, 12); ctx.fill(); }
  // Warn-Symbol
  const w = clamp((T - 18.35) / 0.25);
  if (w > 0) { reset(ctx); ctx.save(); ctx.translate(W / 2, 560); ctx.scale(ease.back(w), ease.back(w)); ctx.beginPath(); ctx.moveTo(0, -140); ctx.lineTo(150, 120); ctx.lineTo(-150, 120); ctx.closePath(); fillStroke(ctx, '#ffd21f', 14, '#111'); ctx.font = '400 190px Anton'; ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', 0, 40); ctx.restore(); }
  return { grade: GRADE.day, red: w > 0 ? 0.22 * (0.6 + 0.4 * Math.sin(lt * 20)) : 0 };
});
// 10 – klettert die Palme hoch (Untersicht)
S(19.35, 21.1, (ctx, lt, d, u, T) => {
  const climb = ease.inOut(u);
  camera(ctx, 0, lerp(-700, -1300, climb), 0.78, 0.05, T);
  E.sky(ctx, 'day', T, { horizon: 900 }); E.sun(ctx, -380, -1800, 120); E.clouds(ctx, T, -2600, { n: 8, seed: 11 });
  E.palm(ctx, -40, 900, 2300, 0.05, T, { seed: 12, wind: 0.6 });
  const y = lerp(-500, -1250, climb), ph = lt * 9;
  drawFigure(ctx, { x: 40, y: y + 300, scale: 0.85, view: 'back', armL: [2.6 + Math.sin(ph) * 0.25, 0.6], armR: [-2.6 + Math.sin(ph + 2) * 0.25, -0.6], legL: [0.9 + Math.sin(ph) * 0.3, -1.6], legR: [-0.9 - Math.sin(ph) * 0.3, 1.6], ...look(T) });
  return { grade: GRADE.day };
});
// 11 – Kokosnuss auf Stein aufschlagen (Detail)
S(21.1, 22.95, (ctx, lt, d, u, T) => {
  camera(ctx, 0, 0, 1.3, 0, T, lt > 0.8 && lt < 1.0 ? 4 : 0.6);
  E.beach(ctx, T, -2000, { B: { x0: -700, y0: -900, x1: 700, y1: 900 }, seed: 13 });
  E.rock(ctx, 0, 330, 620, 300, {});
  const hit = 0.85, k = lt < hit ? ease.in(lt / hit) : 1;
  const crack = smooth(1.05, 1.35, lt);
  if (lt < 1.05) { // Hände heben die Nuss und schlagen zu
    const y = lerp(-420, -10, k);
    E.coconut(ctx, 0, y, 110);
    hands(ctx, -150, y + 60, 0.95, { rot: 0.9 }); hands(ctx, 150, y + 60, 0.95, { rot: -0.9 });
  } else {
    E.coconut(ctx, 0, -10, 110, { cracked: 0.2 + crack * 1.1 });
    // Kokoswasser spritzt
    for (let i = 0; i < 14; i++) { const ph = clamp((lt - 1.05) / 0.7); const a = -Math.PI / 2 + (hash(i) - 0.5) * 2.2; ctx.fillStyle = `rgba(235,245,250,${1 - ph})`; ellipse(ctx, Math.cos(a) * ph * (200 + hash(i + 2) * 200), -10 + Math.sin(a) * ph * (220 + hash(i + 5) * 200) + ph * ph * 300, 12, 16); ctx.fill(); }
  }
  if (lt > hit && lt < hit + 0.12) { reset(ctx); ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * 200, 960 + Math.sin(a) * 200); ctx.lineTo(W / 2 + Math.cos(a) * 330, 960 + Math.sin(a) * 330); ctx.stroke(); } }
  return { grade: GRADE.day, flash: lt > hit && lt < hit + 0.06 ? 0.5 : 0 };
});
// 12 – trinkt, Erleichterung
S(22.95, 25.15, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -560, lerp(1.6, 1.75, u), 0, T);
  beachWorld(ctx, T, { hy: -900, sy: -620, sun: [260, -1100, 110], glint: 260 });
  glow(ctx, 200, -1000, 900, 'rgba(255,220,150,0.35)');
  const drink = smooth(0, 0.4, lt) * (1 - smooth(1.4, 1.8, lt));
  drawFigure(ctx, { x: 0, y: 0, armL: [lerp(0.15, 0.55, drink), lerp(0, -3.0, drink)], armR: [lerp(-0.15, -0.55, drink), lerp(0, 3.0, drink)],
    head: { expr: drink > 0.5 ? 'relief' : lt > 1.6 ? 'happy' : 'calm', tilt: 0, dy: -drink * 6 },
    over: (c, { shY }) => { if (drink > 0.05) { c.save(); c.translate(0, shY + 10 - drink * 10); c.rotate(-drink * 0.5); E.coconut(c, 0, 0, 46); c.restore(); } }, ...look(T) });
  return { grade: GRADE.day };
});
// 13 – Nacht: eiskalt, zittert
S(25.15, 27.9, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -360, lerp(1.05, 1.2, u), 0, T);
  beachWorld(ctx, T, { sky: 'night', hy: -900, sy: -600, moon: [-420, -1500, 80], cseed: 9 });
  E.palm(ctx, 620, 300, 1500, -0.2, T, { seed: 14, wind: 1.6 });
  const sh = Math.sin(T * 50) * 3;
  drawFigure(ctx, { x: sh, y: 80, sit: true, armL: [0.5, -1.7], armR: [-0.5, 1.7], head: { expr: 'scared', e: { mouth: 'grit' }, blink: blinkAt(lt), look: [0, 0.3] }, ...look(T) });
  // Atemwolken
  for (let i = 0; i < 3; i++) { const ph = (lt * 0.7 + i / 3) % 1; ctx.fillStyle = `rgba(220,235,255,${0.5 * (1 - ph)})`; ellipse(ctx, 70 + ph * 140, -380 - ph * 70, 30 + ph * 50, 20 + ph * 30); ctx.fill(); }
  // Wind-Streifen
  ctx.strokeStyle = 'rgba(200,220,255,0.35)'; ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { const x = ((T * 900 + i * 400) % 2400) - 1200, y = -900 + i * 180; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 120, y - 30, x + 260, y); ctx.stroke(); }
  return { grade: GRADE.night, vignette: 0.6 };
});
// 14 – Feuerbohren: Hände drehen den Stock
S(27.9, 30.75, (ctx, lt, d, u, T) => {
  camera(ctx, 0, 40, lerp(1.0, 1.15, u), 0, T, 1.2);
  ctx.fillStyle = '#2a2016'; ctx.fillRect(-900, -1200, 1800, 2400);
  glow(ctx, 0, 300, 900, 'rgba(120,140,220,0.25)');
  ctx.fillStyle = '#3d3020'; ctx.fillRect(-900, 260, 1800, 900);
  // Brett
  ctx.beginPath(); ctx.roundRect(-480, 260, 960, 110, 14); fillStroke(ctx, '#9b6a3a', 6); ctx.fillStyle = '#7a4f28'; ctx.fillRect(-470, 330, 940, 30);
  ellipse(ctx, 0, 268, 50, 16); ctx.fillStyle = '#2a1a0a'; ctx.fill();
  // Stock (rotiert: Streifen wandern)
  const sp = lt * 30;
  ctx.save(); ctx.beginPath(); ctx.rect(-26, -700, 52, 970); ctx.clip(); ctx.fillStyle = '#b98a52'; ctx.fillRect(-26, -700, 52, 970);
  ctx.fillStyle = '#8a5f32'; for (let i = 0; i < 4; i++) { const x = ((sp * 20 + i * 26) % 104) - 52; ctx.fillRect(x, -700, 10, 970); } ctx.restore();
  ctx.strokeStyle = LINE; ctx.lineWidth = 6; ctx.strokeRect(-26, -700, 52, 970);
  const m = Math.sin(lt * 26) * 60;
  hands(ctx, -60 + m, -230, 1.0, { rot: Math.PI / 2 + 0.1, red: smooth(1, 2.4, lt) * 0.7 });
  hands(ctx, 60 - m, -110, 1.0, { rot: -Math.PI / 2 - 0.1, red: smooth(1, 2.4, lt) * 0.7 });
  // Bewegungslinien
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 6; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 300, -260); ctx.lineTo(s * 380, -260); ctx.moveTo(s * 300, -140); ctx.lineTo(s * 400, -140); ctx.stroke(); }
  return { grade: GRADE.dusk, vignette: 0.6 };
});
// 15 – Gesicht: Anstrengung
S(30.75, 31.95, (ctx, lt, d, u, T) => {
  camera(ctx, Math.sin(T * 40) * 4, -20, lerp(3.0, 3.3, u), 0, T, 1.5);
  ctx.fillStyle = '#1b2240'; ctx.fillRect(-500, -700, 1000, 1400); glow(ctx, 0, 300, 400, 'rgba(255,150,60,0.25)');
  drawHead(ctx, { lw: 2.4, expr: 'effort', sweat: true, t: lt, ...look(T) });
  return { grade: GRADE.dusk, vignette: 0.7 };
});
// 16 – Rauch, Funke, Glut
S(31.95, 34.85, (ctx, lt, d, u, T) => {
  camera(ctx, 0, 120, lerp(1.4, 1.9, ease.inOut(u)), 0, T, 0.6);
  ctx.fillStyle = '#1a140c'; ctx.fillRect(-900, -1200, 1800, 2400);
  ctx.beginPath(); ctx.roundRect(-480, 260, 960, 110, 14); fillStroke(ctx, '#9b6a3a', 6);
  // Zunder
  ctx.fillStyle = '#c9a46a'; for (let i = 0; i < 40; i++) { ctx.fillRect(-90 + hash(i) * 180, 220 + hash(i + 1) * 40, 30, 4); }
  const smokeA = smooth(0.5, 0.9, lt), ember = smooth(1.4, 1.7, lt), flame = smooth(2.5, 2.9, lt);
  E.smoke(ctx, 0, 230, T, 60, { n: 12, h: 9, a: smokeA, speed: 0.35 });
  if (ember > 0) { glow(ctx, 0, 240, 200 + ember * 120, 'rgba(255,120,30,0.8)', ember); ellipse(ctx, 0, 240, 30 * ember, 14 * ember); ctx.fillStyle = '#ffcf5a'; ctx.fill(); }
  if (lt > 1.45 && lt < 1.6) { glow(ctx, 0, 230, 500, 'rgba(255,230,150,0.9)'); }
  if (flame > 0) E.fire(ctx, 0, 250, 90 * flame, T, { logs: false, glow: 6 });
  return { grade: [['soft-light', '#ff9a4a', 0.3]], vignette: 0.7, flash: lt > 1.45 && lt < 1.52 ? 0.25 : 0 };
});
// 17 – FEUER! Jubel
S(34.85, 36.15, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -400, lerp(1.15, 1.08, ease.out(u)), 0, T, 1.2);
  beachWorld(ctx, T, { sky: 'night', hy: -900, sy: -620, moon: [480, -1500, 70], cseed: 4 });
  drawFigure(ctx, { x: -60, y: 60, armL: [2.5, 0.3], armR: [-2.5, -0.3], bob: -Math.abs(Math.sin(lt * 9)) * 26, head: { expr: 'joy' }, ...look(T) });
  const z = lerp(1.15, 1.08, ease.out(u));
  return { grade: GRADE.night.map(([m, c, a]) => [m, c, a * 0.75]), flash: lt < 0.08 ? 0.4 : 0, after: (c) => { camera(c, 0, -400, z, 0, T, 1.2); glow(c, 100, 0, 900, 'rgba(255,140,50,0.35)'); E.fire(c, 300, 120, 120, T, { glow: 8 }); } };
});
// 18 – Tag 7: stolz neben der Hütte
S(36.15, 38.9, (ctx, lt, d, u, T) => {
  camera(ctx, lerp(-60, 40, u), -460, lerp(0.95, 1.02, u), 0, T);
  hutSetDayWorld(ctx, T);
  E.palm(ctx, -720, 160, 1400, 0.2, T, { seed: 15 });
  E.hut(ctx, -170, 40, 1.35, T);
  drawFigure(ctx, { x: 310, y: 120, armL: [0.6, -1.9], armR: [-0.6, 1.9], head: { expr: 'happy', turn: -0.4, blink: blinkAt(lt) }, ...look(T) });
  return { grade: GRADE.day };
});
// 19 – Sturm in der Nacht, Hütte fliegt weg
S(38.9, 41.0, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -460, 1.0, Math.sin(T * 3) * 0.01, T, 2.2);
  const flashT = [0.45, 1.15, 1.3], fl = flashT.reduce((a, f) => Math.max(a, lt > f && lt < f + 0.12 ? 1 - (lt - f) / 0.12 : 0), 0);
  beachWorld(ctx, T, { sky: 'storm', hy: -900, sy: -560, clouds: false });
  E.clouds(ctx, T, -2400, { n: 12, seed: 5, color: 'rgba(40,46,58,0.95)', shade: 'rgba(20,24,32,0.95)', speed: 120, spread: 700 });
  if (fl > 0.5) E.lightning(ctx, 300, -2100, T, Math.floor(lt * 3) + 3);
  E.palm(ctx, -720, 160, 1400, 0.45, T, { seed: 15, wind: 4, gust: 0.4 });
  E.hut(ctx, -170, 40, 1.35, T, { damage: smooth(0.2, 1.8, lt), flutter: true });
  drawFigure(ctx, { x: 330, y: 120, lean: -0.12, armL: [1.2, -2.2], armR: [-1.2, 2.2], head: { expr: 'scared', e: { eyes: 'wide' }, look: [-0.8, 0] }, ...look(T) });
  E.rain(ctx, T, 1.5, { B: { x0: -1200, y0: -1600, x1: 1200, y1: 900 }, slant: 0.7 });
  return { grade: GRADE.storm, flash: fl * 0.6, vignette: 0.7 };
});
// 20 – Morgen: alles weg
S(41.0, 42.45, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -460, lerp(1.0, 0.92, u), 0, T);
  E.sky(ctx, 'morning', T, { horizon: -760 }); E.sun(ctx, 0, -900, 120, '#fff0d0');
  E.sea(ctx, T, -760, -380, {}); E.beach(ctx, T, -380, { shells: true });
  E.palm(ctx, -720, 160, 1400, 0.3, T, { seed: 15, wind: 0.5 });
  E.hut(ctx, -170, 40, 1.35, T, { damage: 1 });
  drawFigure(ctx, { x: 260, y: 200, view: 'back', armL: [0.05, 0], armR: [-0.05, 0], head: { tilt: 0.15 }, ...look(T) });
  return { grade: GRADE.morning };
});
// 21 – Speerfischen
S(42.45, 46.05, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -320, lerp(1.05, 1.15, u), 0, T);
  E.sky(ctx, 'day', T, { horizon: -1000 }); E.sun(ctx, -500, -1700, 80); E.clouds(ctx, T, -2300, { n: 6, seed: 8 });
  E.sea(ctx, T, -1000, 1400, { near: '#7fdcd6', mid: '#3fb4c8', glint: -500, lines: 110 });
  const stab = T - 45.25, sk = stab < 0 ? 0 : ease.out(stab / 0.18);
  // Fische im Wasser
  for (let i = 0; i < 3; i++) { const fx = ((T * 90 + i * 380) % 1300) - 650, caught = i === 1 && stab > 0; if (!caught) { ctx.globalAlpha = 0.7; E.fish(ctx, fx, 420 + i * 60, 0.8, 0, T + i, { col: '#e9a04a' }); ctx.globalAlpha = 1; } }
  // Beine im Wasser: Figur bis zur Hüfte
  ctx.save(); ctx.beginPath(); ctx.rect(-1000, -2000, 2000, 2240); ctx.clip();
  const spear = (c, a) => { c.save(); c.rotate(a - Math.PI / 2); tube(c, [[-260, 0], [420, 0]], 14, '#a8783e', 4); c.beginPath(); c.moveTo(420, -14); c.lineTo(480, 0); c.lineTo(420, 14); c.closePath(); fillStroke(c, '#d9d4c8', 4);
    if (stab > 0.15) { c.save(); c.translate(390, 0); c.rotate(Math.PI / 2); E.fish(c, 0, 0, 0.7, -Math.PI / 2, T, { wiggle: 2 }); c.restore(); } c.restore(); };
  const lift = smooth(0.4, 0.7, stab);
  drawFigure(ctx, { x: 0, y: 420, view: 'front', armL: [0.35, -0.5], armR: [lerp(lerp(-2.9, -0.7, sk), -2.7, lift), lerp(-0.2, -0.1, sk)], head: { expr: stab > 0.3 ? 'happy' : 'determined', look: [0.4, 1], blink: blinkAt(lt) },
    holding: { R: (c) => spear(c, lerp(Math.PI + 0.1, 0.15, lift)) }, ...look(T) });
  ctx.restore();
  ctx.fillStyle = 'rgba(95,208,208,0.55)'; ctx.fillRect(-1200, 240, 2400, 800);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 6; ellipse(ctx, 0, 242, 160 + Math.sin(T * 3) * 10, 22); ctx.stroke();
  E.splash(ctx, 120, 250, stab, 1.3);
  return { grade: GRADE.day };
});
// 22 – Sonnenuntergang: Insel von oben, er ist ein winziger Punkt
S(46.05, 48.5, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -300, lerp(0.55, 0.62, u), 0, T, 0.6);
  E.sky(ctx, 'sunset', T, { horizon: -1300 }); E.sun(ctx, 0, -1380, 160, '#ffe3a0');
  E.clouds(ctx, T, -2900, { n: 8, seed: 21, color: 'rgba(255,170,140,0.85)', shade: 'rgba(160,90,120,0.8)' });
  E.sea(ctx, T, -1300, 1800, { far: '#9a5a78', mid: '#3a6a9a', near: '#2a7aa0', glint: 0, lines: 120 });
  // Insel
  ctx.fillStyle = '#efd39a'; blob(ctx, [[-1100, 400], [-900, -60], [-300, -260], [400, -240], [1000, -40], [1200, 380], [600, 700], [-500, 700]]); ctx.fill();
  ctx.fillStyle = '#1f6440'; blob(ctx, [[-700, 160], [-500, -120], [0, -200], [500, -120], [800, 140], [300, 380], [-300, 380]]); ctx.fill();
  for (let i = 0; i < 18; i++) E.bush(ctx, -600 + i * 70, 40 + Math.sin(i) * 90, 70, i % 2 ? '#2f8248' : '#1f6440', T, { seed: i });
  for (let i = 0; i < 6; i++) E.palm(ctx, -800 + i * 330, 260 + (i % 2) * 80, 380, (i - 3) * 0.08, T, { seed: i + 30, lw: 2.5, coconuts: false });
  E.fire(ctx, 520, 470, 22, T, { glow: 10, sparks: 4 });
  drawFigure(ctx, { x: 450, y: 480, scale: 0.16, lw: 9, head: {}, ...look(T) });
  // Vögel
  ctx.strokeStyle = '#2a1a2a'; ctx.lineWidth = 6; for (let i = 0; i < 5; i++) { const x = -600 + i * 140 + T * 40, y = -1700 + Math.sin(i * 2) * 80, f = Math.sin(T * 8 + i) * 16; ctx.beginPath(); ctx.moveTo(x - 30, y + f); ctx.quadraticCurveTo(x - 12, y - 10, x, y); ctx.quadraticCurveTo(x + 12, y - 10, x + 30, y + f); ctx.stroke(); }
  return { grade: GRADE.sunset };
});
// 23 – geht am Strand, bleibt stehen, schaut nach unten
S(48.5, 50.55, (ctx, lt, d, u, T) => {
  const walk = 1 - smooth(1.3, 1.6, lt), x = lerp(-300, 60, ease.out(clamp(lt / 1.6)));
  camera(ctx, x * 0.6, -440, 1.05, 0, T);
  beachWorld(ctx, T, { hy: -950, sy: -560, sun: [-500, -1600, 80] });
  E.palm(ctx, 700, 220, 1500, -0.2, T, { seed: 31 });
  const wp = walkPose(lt * 8, walk);
  drawFigure(ctx, { x, y: 140, view: 'side', ...wp, head: { expr: lt > 1.4 ? 'confused' : 'neutral', look: [0, lt > 1.4 ? 1 : 0], tilt: lt > 1.4 ? 0.25 : 0 }, ...look(T) });
  for (let i = 0; i < 4; i++) E.footprint(ctx, 340 + i * 120, 190 + (i % 2) * 40, Math.PI / 2, 1.1, i % 2 ? 1 : -1, { col: 'rgba(140,100,55,0.55)' });
  return { grade: GRADE.day };
});
// 24 – Fußspuren von oben, Kamera folgt ihnen
S(50.55, 52.95, (ctx, lt, d, u, T) => {
  camera(ctx, 0, lerp(400, -500, ease.inOut(u)), 0.9, 0.12, T, 0.7);
  E.beach(ctx, T, -3000, { B: { x0: -900, y0: -1600, x1: 900, y1: 1400 }, seed: 40 });
  for (let i = 0; i < 12; i++) E.footprint(ctx, (i % 2 ? 90 : -90) + Math.sin(i * 0.5) * 60, 900 - i * 220, 0.05 * Math.sin(i), 2.7, i % 2 ? 1 : -1, { col: 'rgba(120,80,40,0.6)' });
  // seine Schuhe am unteren Rand zum Größenvergleich
  const pulse = smooth(0.6, 0.9, lt);
  ctx.strokeStyle = `rgba(255,60,40,${pulse * (0.6 + 0.4 * Math.sin(T * 10))})`; ctx.lineWidth = 12; ellipse(ctx, -90 + Math.sin(2 * 0.5) * 60, 900 - 2 * 220, 150, 200); ctx.stroke();
  return { grade: GRADE.day, vignette: 0.6 };
});
// 25 – Schock-Gesicht, Zoom-Ruck
S(52.95, 54.85, (ctx, lt, d, u, T) => {
  const punch = lt < 0.15 ? ease.out(lt / 0.15) : 1;
  camera(ctx, 0, 0, lerp(2.2, 3.2, punch) + lt * 0.08, 0, T, 1.2);
  ctx.fillStyle = '#e9cfa0'; ctx.fillRect(-600, -900, 1200, 1800);
  // Speed-Lines
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 5; for (let i = 0; i < 40; i++) { const a = hash(i) * Math.PI * 2, r = 260 + hash(i + 1) * 60; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(Math.cos(a) * 700, Math.sin(a) * 700); ctx.stroke(); } ctx.restore();
  drawHead(ctx, { lw: 2.4, expr: 'shock', sweat: true, t: lt, ...look(T) });
  return { grade: [['soft-light', '#ff7050', 0.25]], vignette: 0.7, flash: lt < 0.06 ? 0.35 : 0 };
});
// 26 – von hinten in den Dschungel
S(54.85, 56.75, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -500, lerp(0.85, 1.05, ease.inOut(u)), 0, T);
  E.jungle(ctx, T, 250, { seed: 22 });
  E.lightRays(ctx, T, -300, -1500, { n: 4 });
  for (let i = 0; i < 6; i++) E.footprint(ctx, (i % 2 ? 30 : -30), 560 - i * 70, 0, 0.9 - i * 0.08, i % 2 ? 1 : -1, { col: 'rgba(30,20,10,0.5)' });
  const wp = walkPose(lt * 6, 0.6);
  drawFigure(ctx, { x: 0, y: lerp(300, 200, u), scale: lerp(0.95, 0.8, u), view: 'back', ...wp, ...look(T) });
  E.leaf(ctx, -680, 1000, 1100, 0.65, '#15462b', { lw: 6 }); E.leaf(ctx, 700, 1000, 1150, -0.6, '#123d26', { lw: 6 });
  return { grade: GRADE.jungle, vignette: 0.7 };
});
// 27 – das alte Lager
S(56.75, 58.45, (ctx, lt, d, u, T) => {
  camera(ctx, lerp(80, -40, u), -420, lerp(0.8, 0.86, u), 0, T);
  E.jungle(ctx, T, 160, { seed: 31 });
  E.lightRays(ctx, T, 100, -1500, { n: 3 });
  // zerfetzte Plane zwischen Stöcken
  tube(ctx, [[-520, 260], [-420, -280]], 20, '#6a4a2a', 4); tube(ctx, [[120, 260], [40, -300]], 20, '#6a4a2a', 4);
  blob(ctx, [[-430, -280], [40, -300], [130, -40], [60, 60 + Math.sin(T * 2) * 10], [-40, 10], [-200, 80], [-300, 20], [-470, 60]]); fillStroke(ctx, '#7f8f86', 5);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-300, -200); ctx.lineTo(-250, 0); ctx.moveTo(-100, -220); ctx.lineTo(-60, -20); ctx.stroke();
  // kalte Feuerstelle, Topf, Gräten
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; E.rock(ctx, 420 + Math.cos(a) * 110, 300 + Math.sin(a) * 40, 70, 50); }
  ctx.fillStyle = '#222'; ellipse(ctx, 420, 290, 80, 24); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-180, 300); ctx.lineTo(-60, 300); ctx.strokeStyle = '#e8e2d0'; ctx.lineWidth = 6; ctx.stroke(); for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-170 + i * 20, 280); ctx.lineTo(-165 + i * 20, 320); ctx.stroke(); }
  drawFigure(ctx, { x: -330, y: 640, scale: 0.85, view: 'back', ...look(T) });
  return { grade: GRADE.jungle, vignette: 0.65 };
});
// 28 – Baum mit hunderten Strichen (Fahrt nach oben)
S(58.45, 61.15, (ctx, lt, d, u, T) => {
  camera(ctx, 0, lerp(500, -900, ease.inOut(u)), 1.05, 0, T, 0.5);
  ctx.fillStyle = '#0d2219'; ctx.fillRect(-900, -2400, 1800, 4000);
  ctx.beginPath(); ctx.moveTo(-380, -2400); ctx.lineTo(380, -2400); ctx.lineTo(420, 1600); ctx.lineTo(-420, 1600); ctx.closePath(); fillStroke(ctx, '#7a5a3c', 6);
  ctx.strokeStyle = 'rgba(40,25,10,0.35)'; ctx.lineWidth = 5; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(-350 + i * 52, -2400); ctx.bezierCurveTo(-330 + i * 52, -800, -370 + i * 52, 200, -340 + i * 52, 1600); ctx.stroke(); }
  E.tallyMarks(ctx, -300, -1300, 600, 2600, 1100, { lw: 7, col: '#2a170a', s: 1.5 });
  glow(ctx, 0, lerp(500, -900, u), 600, 'rgba(255,230,170,0.18)');
  return { grade: GRADE.jungle, vignette: 0.75 };
});
// 29 – er steht davor, Kamera fährt zurück: über 1000 Tage
S(61.15, 64.45, (ctx, lt, d, u, T) => {
  camera(ctx, 0, lerp(-500, -800, ease.inOut(u)), lerp(1.1, 0.62, ease.inOut(u)), 0, T);
  E.jungle(ctx, T, 300, { seed: 41 });
  ctx.beginPath(); ctx.moveTo(-260, -2600); ctx.lineTo(260, -2600); ctx.lineTo(300, 320); ctx.lineTo(-300, 320); ctx.closePath(); fillStroke(ctx, '#7a5a3c', 6);
  E.tallyMarks(ctx, -220, -1500, 440, 1800, 1100, { lw: 5, col: '#2a170a' });
  drawFigure(ctx, { x: 120, y: 520, scale: 1.05, view: 'front', armL: [0.2, -0.3], armR: [-0.4, 2.3], head: { expr: 'worried', turn: -0.6, look: [-0.8, -0.8], blink: blinkAt(lt) }, ...look(T) });
  const k = clamp((T - 63.0) / 0.4);
  if (k > 0) { reset(ctx); ctx.save(); ctx.translate(W / 2, 520); ctx.scale(ease.back(k), ease.back(k)); ctx.rotate(-0.06); ctx.font = '400 230px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 24; ctx.strokeStyle = '#111'; ctx.strokeText('1000+', 0, 0); ctx.fillStyle = '#ffd21f'; ctx.fillText('1000+', 0, 0); ctx.restore(); }
  return { grade: GRADE.jungle, vignette: 0.7 };
});
// 30 – Nacht: Fisch verschwindet
S(64.45, 66.55, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -380, 1.1, 0, T);
  E.jungle(ctx, T, 200, { seed: 51, back: '#06130e' });
  tube(ctx, [[260, 330], [220, -40]], 12, '#8a5a30', 4);
  const gone = T > 65.55;
  if (!gone) E.fish(ctx, 218, -80, 0.8, -Math.PI / 2, T, { wiggle: 0 }); else { ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 8; const k = clamp((T - 65.55) / 0.3); ctx.beginPath(); ctx.moveTo(230, -80); ctx.lineTo(230 + 600 * k, -160 * k); ctx.stroke(); }
  drawFigure(ctx, { x: -250, y: 420, sit: true, armL: [0.5, -1.7], armR: [-0.5, 1.7], head: { expr: gone ? 'shock' : 'tired', turn: gone ? 0.7 : 0.2, look: [gone ? 1 : 0.3, 0], blink: gone ? 0 : blinkAt(lt) }, ...look(T) });
  return { grade: GRADE.night.map(([m, c, a]) => [m, c, a * 0.7]), vignette: 0.75, after: (c) => { camera(c, 0, -380, 1.1, 0, T); glow(c, 0, 200, 800, 'rgba(255,130,50,0.3)'); E.fire(c, 20, 300, 90, T, { glow: 9 }); } };
});
// 31 – zwei leuchtende Augen zwischen den Bäumen
S(66.55, 69.75, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -500, lerp(0.9, 1.35, ease.inOut(u)), 0, T, 0.6);
  E.jungle(ctx, T, 300, { seed: 61, back: '#020806' });
  const open = smooth(67.85, 68.15, T) * (T > 69.1 && T < 69.22 ? 0 : 1);
  drawFigure(ctx, { x: -320, y: 360, scale: 1.15, view: 'back', sit: true, head: { tilt: -0.1 }, ...look(T) });
  const z = lerp(0.9, 1.35, ease.inOut(u));
  return { grade: GRADE.dark, vignette: 0.85, after: (c) => { camera(c, 0, -500, z, 0, T, 0.6); glow(c, -320, 300, 700, 'rgba(255,130,40,0.35)'); E.eyesInDark(c, 40, -560, 1.1, T, open); } };
});
// 32 – Tag 25: er baut eine Falle
S(69.75, 72.65, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -440, lerp(0.95, 1.05, u), 0, T);
  E.jungle(ctx, T, 220, { seed: 71 });
  E.lightRays(ctx, T, -200, -1600, { n: 4 });
  // gebogener Ast + Seil + Netz am Boden
  const pull = smooth(0.4, 2.2, lt);
  ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-520, 260); ctx.quadraticCurveTo(-560, -400, lerp(-460, -120, pull), lerp(-900, -300, pull)); ctx.stroke();
  ctx.strokeStyle = '#d2b27a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(lerp(-460, -120, pull), lerp(-900, -300, pull)); ctx.lineTo(160, -120); ctx.stroke();
  ctx.strokeStyle = '#c9a66a'; ctx.lineWidth = 5; ellipse(ctx, -120, 330, 260, 40); ctx.stroke(); for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(-120 + i * 55, 300); ctx.lineTo(-120 + i * 50, 360); ctx.stroke(); }
  drawFigure(ctx, { x: 250, y: 300, lean: -0.15, armL: [2.0, 0.6], armR: [1.6, 0.6], head: { expr: 'effort', turn: -0.5 }, ...look(T) });
  return { grade: GRADE.jungle };
});
// 33 – Morgennebel: jemand hängt im Netz
S(72.65, 74.7, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -560, lerp(0.8, 0.95, ease.inOut(u)), 0, T);
  E.jungle(ctx, T, 260, { seed: 81 });
  E.net(ctx, 120, -620, 230, T, { inside: (c) => { c.fillStyle = '#0c1a12'; ellipse(c, 0, 20, 170, 190); c.fill(); ellipse(c, -30, -110, 70, 70); c.fill(); } });
  // Nebel
  for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(220,235,230,0.18)'; ellipse(ctx, -900 + ((T * 30 + i * 400) % 2200), -100 + i * 60, 600, 120); ctx.fill(); }
  drawFigure(ctx, { x: -420, y: 460, scale: 1.1, view: 'back', walk: 1, ...walkPose(lt * 5, 0.3), ...look(T) });
  return { grade: GRADE.morning.concat([['multiply', '#9fc8b8', 0.35]]), vignette: 0.65 };
});
// 34 – Enthüllung: ein alter Mann
S(74.7, 76.0, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -520, lerp(1.15, 1.25, u), 0, T, 0.8);
  E.jungle(ctx, T, 400, { seed: 91 });
  E.net(ctx, 0, -420, 330, T, { inside: (c) => { c.save(); c.translate(0, 230); c.scale(0.78, 0.78); drawFigure(c, { char: OLD, sit: true, shadow: false, armL: [0.9, -1.5], armR: [-0.9, 1.5], head: { expr: 'scared', e: { eyes: 'wide' }, blink: blinkAt(lt, 4) } }); c.restore(); } });
  return { grade: GRADE.morning.concat([['multiply', '#b8d8c8', 0.25]]), vignette: 0.6, flash: lt < 0.06 ? 0.3 : 0 };
});
// 35 – Nahaufnahme alter Mann: „Bist du … echt?“
S(76.0, 80.2, (ctx, lt, d, u, T) => {
  camera(ctx, 0, 30, lerp(2.5, 2.9, ease.inOut(u)), 0, T, 0.6);
  ctx.fillStyle = '#0f2a1d'; ctx.fillRect(-600, -900, 1200, 1800);
  for (let i = 0; i < 8; i++) { ctx.strokeStyle = 'rgba(200,170,110,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-600, -400 + i * 120); ctx.lineTo(600, -300 + i * 110); ctx.stroke(); }
  const talk = talkAmt(T, TIM.woerter_alter);
  drawHead(ctx, { char: OLD, lw: 2.4, expr: 'scared', e: { eyes: 'wide', pupil: 0.7 }, talk, tilt: Math.sin(T * 1.3) * 0.03, look: [0.05, 0], blink: T > 79.9 ? blinkAt(lt) : 0, tears: T > 78.6, t: lt });
  // Netzschnüre im Vordergrund
  ctx.strokeStyle = 'rgba(210,180,120,0.85)'; ctx.lineWidth = 5; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 110 - 60, -500); ctx.lineTo(i * 110 + 80, 500); ctx.stroke(); }
  return { grade: [['soft-light', '#ffe0b0', 0.25]], vignette: 0.7 };
});
// 36 – am Feuer: seit drei Jahren hier
S(80.2, 82.0, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -380, lerp(1.0, 1.06, u), 0, T);
  beachWorld(ctx, T, { sky: 'night', hy: -950, sy: -640, moon: [460, -1600, 70], cseed: 12 });
  drawFigure(ctx, { x: -360, y: 330, sit: true, armL: [0.5, -1.7], armR: [-0.5, 1.7], head: { expr: 'worried', turn: 0.6, look: [1, 0], blink: blinkAt(lt) }, ...look(T) });
  drawFigure(ctx, { char: OLD, x: 380, y: 330, sit: true, armL: [0.2, -0.4], armR: [-1.1 + Math.sin(T * 3) * 0.2, 1.4], head: { expr: 'sad', turn: -0.6, talk: 0.2 + 0.3 * Math.abs(Math.sin(T * 8)) } });
  const z = lerp(1.0, 1.06, u);
  return { grade: GRADE.night.map(([m, c, a]) => [m, c, a * 0.7]), after: (c) => { camera(c, 0, -380, z, 0, T); glow(c, 0, 200, 900, 'rgba(255,140,50,0.3)'); E.fire(c, 0, 300, 100, T, { glow: 9 }); } };
});
// 37 – er dachte, du wärst ein Traum
S(82.0, 84.6, (ctx, lt, d, u, T) => {
  camera(ctx, 0, 0, lerp(2.4, 2.6, u), 0, T, 0.5);
  ctx.fillStyle = '#20224a'; ctx.fillRect(-600, -900, 1200, 1800); glow(ctx, -300, 400, 600, 'rgba(255,140,60,0.45)');
  drawHead(ctx, { char: OLD, lw: 2.4, expr: 'calm', e: { brows: 0.7, eyes: 'tired' }, tears: true, t: lt, turn: -0.3, tilt: -0.05, blink: blinkAt(lt) });
  // Hand des Helden auf der Schulter (gelber Ärmel)
  hands(ctx, 380, 400, 0.9, { rot: -2.3 });
  return { grade: [['soft-light', '#ff9a5a', 0.3]], vignette: 0.7 };
});
// 38 – Tag 29: Holz auf den Hügel schleppen
S(84.6, 89.05, (ctx, lt, d, u, T) => {
  camera(ctx, lerp(-160, 120, u), -520, 0.95, -0.03, T);
  E.sky(ctx, 'sunset', T, { horizon: -400 }); E.sun(ctx, 520, -700, 120, '#ffe3a0');
  E.clouds(ctx, T, -1900, { n: 6, seed: 25, color: 'rgba(255,170,140,0.85)', shade: 'rgba(160,90,120,0.8)' });
  E.sea(ctx, T, -400, 200, { far: '#9a5a78', mid: '#3a6a9a', near: '#2a7aa0' });
  // Hügel
  ctx.beginPath(); ctx.moveTo(-1600, 1400); ctx.lineTo(-1600, 460); ctx.quadraticCurveTo(0, 300, 1600, -160); ctx.lineTo(1600, 1400); ctx.closePath(); fillStroke(ctx, '#4f8a3c', 0);
  E.grass(ctx, -1500, 1500, 0, T, { h: 0 });
  const slope = -0.2;
  const walker = (x, char, ph) => {
    const tt = (x / 1600 + 1) / 2, gy = (1 - tt) * (1 - tt) * 460 + 2 * (1 - tt) * tt * 300 + tt * tt * -160;
    drawFigure(ctx, { char, x, y: gy + 10, view: 'side', lean: 0.12, ...walkPose(T * 5 + ph, 0.6), armR: [2.6, 0.9], armL: [2.4, 0.9], head: { expr: char === OLD ? 'tired' : 'effort' },
      over: (c, { shY }) => tube(c, [[-200, shY - 30], [220, shY - 60]], 46, '#8a5a30', 5), ...(char === HERO ? look(T) : {}) });
  };
  walker(-480 + lt * 70, OLD, 1.2); walker(-80 + lt * 70, HERO, 0);
  E.grass(ctx, -1500, 1500, 700, T, { h: 70, col: '#3a6e2e' });
  return { grade: GRADE.sunset };
});
// 39 – vom Hügel: ein Schiff am Horizont
S(89.05, 91.05, (ctx, lt, d, u, T) => {
  const z = lerp(0.85, 1.25, ease.inOut(clamp((lt - 0.8) / 1.0)));
  camera(ctx, lerp(0, 250, ease.inOut(clamp((lt - 0.8) / 1.0))), lerp(-420, -560, ease.inOut(clamp((lt - 0.8) / 1.0))), z, 0, T);
  E.sky(ctx, 'sunset', T, { horizon: -700 }); E.sun(ctx, -480, -900, 110, '#ffe3a0');
  E.sea(ctx, T, -700, 900, { far: '#8a5a78', mid: '#3a6a9a', near: '#2a7aa0', glint: -480 });
  E.ship(ctx, 340, -715, 0.18, T, { lw: 10 });
  ctx.beginPath(); ctx.moveTo(-1400, 1400); ctx.lineTo(-1400, 300); ctx.quadraticCurveTo(-200, 200, 1400, 500); ctx.lineTo(1400, 1400); ctx.closePath(); ctx.fillStyle = '#2f5a2a'; ctx.fill();
  drawFigure(ctx, { x: -330, y: 520, view: 'back', armR: [-2.2, -0.1], armL: [0.2, 0], ...look(T) });
  drawFigure(ctx, { char: OLD, x: -40, y: 540, view: 'back', scale: 0.95, armL: [0.1, 0], armR: [-0.1, 0] });
  return { grade: GRADE.sunset };
});
// 40 – Signalfeuer zünden
S(91.05, 92.85, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -560, lerp(0.75, 0.68, u), 0, T, 1.4);
  E.sky(ctx, 'dusk', T, { horizon: -300 });
  E.sea(ctx, T, -300, 600, { far: '#4a4a78', mid: '#2a4a7a', near: '#24507a' });
  ctx.beginPath(); ctx.moveTo(-1600, 1600); ctx.lineTo(-1600, 240); ctx.quadraticCurveTo(0, 60, 1600, 240); ctx.lineTo(1600, 1600); ctx.closePath(); ctx.fillStyle = '#2b4a26'; ctx.fill();
  const ign = smooth(0.4, 0.75, lt);
  for (let i = 0; i < 12; i++) tube(ctx, [[-180 + hash(i) * 360, 300 - i * 18], [-140 + hash(i + 5) * 300, 180 - i * 22]], 34, i % 2 ? '#7a5030' : '#5a3a22', 4);
  if (ign > 0) E.smoke(ctx, 0, -300, T, 160, { n: 12, h: 9, a: ign, col: '#55565c', speed: 0.15, drift: 0.4 });
  drawFigure(ctx, { x: -520, y: 420, armL: [1.0, -0.3], armR: [-0.8, -0.6], head: { expr: ign > 0.3 ? 'determined' : 'scared', turn: 0.5 }, ...look(T) });
  drawFigure(ctx, { char: OLD, x: 520, y: 440, scale: 0.95, armL: [1.6, 0.3], armR: [-0.4, 0.3], head: { expr: 'scared', turn: -0.5 } });
  const z = lerp(0.75, 0.68, u);
  return { grade: GRADE.dusk.map(([m, c, a]) => [m, c, a * 0.85]), flash: lt > 0.4 && lt < 0.48 ? 0.4 : 0, after: (c) => { if (ign > 0) { camera(c, 0, -560, z, 0, T, 1.4); E.fire(c, 0, 300, 240 * ign, T, { logs: false, glow: 7, sparks: 20 }); } } };
});
// 41 – das Schiff dreht bei
S(92.85, 94.95, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -300, lerp(0.95, 1.05, u), 0, T, 0.6);
  E.sky(ctx, 'dusk', T, { horizon: -200 }); E.clouds(ctx, T, -1800, { n: 6, seed: 33, color: 'rgba(220,140,140,0.7)', shade: 'rgba(110,80,120,0.7)' });
  E.sea(ctx, T, -200, 1500, { far: '#5a5a88', mid: '#2a4a7a', near: '#24507a', lines: 100 });
  const turn = ease.inOut(clamp((lt - 0.5) / 1.2)); // dreht von links->rechts zu frontal
  ctx.save(); ctx.translate(lerp(-150, 0, turn), 0); ctx.scale(lerp(1, 0.25, Math.sin(turn * Math.PI)) * (turn > 0.5 ? -1 : 1), 1); E.ship(ctx, 0, -190, 1.1, T); ctx.restore();
  // Bugwelle
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ellipse(ctx, 0, -130, 300 + turn * 100, 26); ctx.fill();
  // Horn-Ringe
  if (lt > 1.2) for (let i = 0; i < 3; i++) { const ph = ((lt - 1.2) * 1.2 + i / 3) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - ph)})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, -500, 80 + ph * 300, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
  return { grade: GRADE.dusk.map(([m, c, a]) => [m, c, a * 0.8]) };
});
// 42 – Jubel
S(94.95, 96.6, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -420, 0.9, 0, T, 1.2);
  E.sky(ctx, 'dusk', T, { horizon: 100 }); E.fire(ctx, 0, 300, 260, T, { logs: false, glow: 6, sparks: 20 });
  ctx.beginPath(); ctx.moveTo(-1600, 1600); ctx.lineTo(-1600, 280); ctx.quadraticCurveTo(0, 160, 1600, 280); ctx.lineTo(1600, 1600); ctx.closePath(); ctx.fillStyle = '#2b4a26'; ctx.fill();
  const j = (o) => -Math.abs(Math.sin(T * 7 + o)) * 60;
  drawFigure(ctx, { x: -300, y: 480, armL: [2.6, 0.2], armR: [-2.6, -0.2], bob: j(0), head: { expr: 'joy' }, ...look(T) });
  drawFigure(ctx, { char: OLD, x: 320, y: 500, scale: 0.95, armL: [2.4, 0.4], armR: [-2.5, -0.3], bob: j(1.3), head: { expr: 'joy' } });
  return { grade: GRADE.dusk.map(([m, c, a]) => [m, c, a * 0.7]) };
});
// 43 – Tag 30: im Rettungsboot
S(96.6, 99.05, (ctx, lt, d, u, T) => {
  camera(ctx, lerp(-100, 100, u), -300, 0.9, 0, T);
  beachWorld(ctx, T, { sky: 'morning', hy: -900, sy: 2000, sun: [-300, -1100, 110], glint: -300 });
  E.boat(ctx, 0, 200 + 0, 1.25, T, { inside: (c) => {
    drawFigure(c, { x: -110, y: 40, scale: 0.55, lw: 9, shadow: false, armL: [2.4, 0.3], armR: [-0.3, 0], head: { expr: 'happy' }, ...look(T) });
    drawFigure(c, { char: OLD, x: 120, y: 40, scale: 0.52, lw: 9, shadow: false, armL: [0.3, 0], armR: [-2.4, -0.3], head: { expr: 'happy' } });
  } });
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ellipse(ctx, -420, 320, 160, 22); ctx.fill();
  return { grade: GRADE.morning };
});
// 44 – letzter Blick zurück (Gesicht, Insel dahinter)
S(99.05, 101.45, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -300, lerp(1.6, 1.75, u), 0, T, 0.6);
  E.sky(ctx, 'morning', T, { horizon: -260 });
  E.sea(ctx, T, -260, 800, {});
  ctx.fillStyle = '#efd39a'; blob(ctx, [[-700, -250], [-560, -300], [-200, -330], [100, -300], [300, -255]]); ctx.fill();
  ctx.fillStyle = '#1f6440'; blob(ctx, [[-640, -290], [-520, -420], [-300, -470], [-60, -430], [150, -300]]); ctx.fill();
  for (let i = 0; i < 4; i++) E.palm(ctx, -580 + i * 170, -290, 240, (i - 1.5) * 0.1, T, { seed: i + 40, lw: 2, coconuts: false });
  drawFigure(ctx, { x: 200, y: 260, scale: 1.0, view: 'back', head: { tilt: -0.08 }, ...look(T) });
  return { grade: GRADE.morning };
});
// 45 – frische Fußspuren am Strand (aus dem Wasser in den Dschungel)
S(101.45, 103.75, (ctx, lt, d, u, T) => {
  camera(ctx, 0, lerp(-200, -420, ease.inOut(u)), lerp(0.95, 1.2, ease.inOut(u)), 0, T, 0.6);
  E.jungle(ctx, T, -700, { seed: 101, B: { x0: -1400, y0: -2600, x1: 1400, y1: -700 } });
  E.beach(ctx, T, 700, { B: { x0: -1400, y0: -700, x1: 1400, y1: 1600 }, seed: 9 });
  ctx.fillStyle = '#f0d59a'; ctx.fillRect(-1400, -700, 2800, 1400);
  for (let i = 0; i < 9; i++) { const y = 640 - i * 150, k = clamp((lt * 6 - i) / 1); ctx.globalAlpha = 1; E.footprint(ctx, (i % 2 ? 50 : -50) + Math.sin(i * 0.7) * 80, y, 0.1 * Math.sin(i), 1.3 - i * 0.05, i % 2 ? 1 : -1, { col: 'rgba(110,70,35,0.7)' }); }
  // nasse Ränder: frisch!
  ctx.fillStyle = 'rgba(120,200,220,0.35)'; for (let i = 0; i < 3; i++) { ellipse(ctx, (i % 2 ? 50 : -50), 640 - i * 150, 50, 70); ctx.fill(); }
  return { grade: GRADE.morning.concat([['multiply', '#d8c8b8', 0.3]]), vignette: 0.6 };
});
// 46 – „Aber der alte Mann … sitzt neben dir.“
S(103.75, 106.0, (ctx, lt, d, u, T) => {
  const push = ease.inOut(clamp((T - 104.8) / 1.0));
  camera(ctx, lerp(0, 40, push), lerp(-60, -90, push), lerp(1.0, 1.45, push), 0, T, 0.5);
  E.sky(ctx, 'morning', T, { horizon: -400 }); E.sea(ctx, T, -400, 1600, {});
  E.boat(ctx, 0, 200, 1.6, T, { inside: (c) => {
    drawFigure(c, { x: -130, y: 40, scale: 0.5, lw: 10, shadow: false, armL: [0.2, 0], armR: [-0.2, 0], head: { expr: T > 104.8 ? 'shock' : 'worried', turn: lerp(-0.8, 0.8, smooth(104.5, 104.9, T)), look: [lerp(-1, 1, smooth(104.5, 104.9, T)), 0] }, ...look(T) });
    drawFigure(c, { char: OLD, x: 120, y: 40, scale: 0.48, lw: 10, shadow: false, armL: [0.2, 0], armR: [-0.2, 0], head: { expr: 'creepy', turn: -0.9, look: [-1, 0] } });
  } });
  return { grade: GRADE.morning.concat([['multiply', '#c0b8c8', smooth(104.8, 105.8, T) * 0.4]]), vignette: 0.6 + smooth(104.8, 105.8, T) * 0.25 };
});
// 47 – Ende: Insel in der Ferne, eine Gestalt am Strand + Frage an die Zuschauer
S(106.0, 200, (ctx, lt, d, u, T) => {
  camera(ctx, 0, -300, lerp(0.9, 1.0, clamp(lt / 3.4)), 0, T, 0.4);
  E.sky(ctx, 'dusk', T, { horizon: 60 }); E.moon(ctx, 380, -1100, 60);
  E.sea(ctx, T, 60, 1600, { far: '#3a3a68', mid: '#22406a', near: '#1f3a60' });
  ctx.fillStyle = '#d8b878'; blob(ctx, [[-700, 70], [-500, -10], [-100, -40], [300, -10], [600, 70]]); ctx.fill();
  ctx.fillStyle = '#0f2a1d'; blob(ctx, [[-600, 10], [-450, -260], [-100, -360], [250, -260], [480, 10]]); ctx.fill();
  for (let i = 0; i < 5; i++) E.palm(ctx, -500 + i * 230, 0, 360, (i - 2) * 0.1, T, { seed: i + 50, lw: 2, coconuts: false, leaf: '#0f2a1d', leafSh: '#0b2016', trunk: '#2a1f18', trunkSh: '#201812' });
  ctx.fillStyle = '#05080a'; ellipse(ctx, 80, -78, 12, 14); ctx.fill(); blob(ctx, [[66, -64], [94, -64], [98, -10], [62, -10]]); ctx.fill();
  const z = lerp(0.9, 1.0, clamp(lt / 3.4));
  return { grade: GRADE.night.map(([m, c, a]) => [m, c, a * 0.6]), vignette: 0.75, black: smooth(3.1, 3.4, lt), after: (ctx) => { camera(ctx, 0, -300, z, 0, T, 0.4); E.eyesInDark(ctx, 80, -80, 0.12, T, smooth(107.0, 107.4, T)); reset(ctx);
  const k = clamp((lt - 0.3) / 0.4);
  ctx.save(); ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.translate(W / 2, 470); ctx.scale(lerp(1.3, 1, ease.back(k)), lerp(1.3, 1, ease.back(k)));
  ctx.font = '400 150px Anton'; ctx.lineWidth = 22; ctx.strokeStyle = '#111'; ctx.strokeText('WER IST', 0, -90); ctx.fillStyle = '#fff'; ctx.fillText('WER IST', 0, -90);
  ctx.strokeText('NOCH DA?', 0, 80); ctx.fillStyle = '#ffd21f'; ctx.fillText('NOCH DA?', 0, 80);
  ctx.restore();
  const k2 = clamp((lt - 1.1) / 0.4);
  ctx.save(); ctx.globalAlpha = k2; ctx.textAlign = 'center'; ctx.font = '800 50px Montserrat'; ctx.lineWidth = 12; ctx.strokeStyle = '#111';
  for (const [i, s] of ['SCHREIB DEINE THEORIE', 'IN DIE KOMMENTARE 👇'].entries()) { ctx.strokeText(s, W / 2, 1290 + i * 70); ctx.fillStyle = '#fff'; ctx.fillText(s, W / 2, 1290 + i * 70); }
  ctx.restore();
  } };
});

// ------------------------------------------------------------------ Bild zusammensetzen
export function render(ctx, t) {
  reset(ctx); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.s, d = Math.min(sh.e, duration) - sh.s;
  ctx.save(); const o = sh.draw(ctx, lt, d, clamp(lt / d), t) || {}; ctx.restore();
  // weicher Übergang: kurzer Weißblitz/Schwarz bei Tageswechseln
  post(ctx, t, o);
  const card = CARDS.find((c) => t >= c[0] && t < c[0] + c[1]);
  if (card) dayCard(ctx, t - card[0], card[1], card[2], { sub: card[3], subColor: card[4] });
  else if (t < 106) dayBadge(ctx, dayAt(t), 1);
  drawSubs(ctx, t, CHUNKS);
}

// ------------------------------------------------------------------ Sonderbilder: Charakterblatt & Cover
export const special = {
  sheet: { w: 2400, h: 1500, draw(ctx) {
    reset(ctx); ctx.fillStyle = '#f4ecd8'; ctx.fillRect(0, 0, 2400, 1500);
    ctx.fillStyle = '#22170f'; ctx.font = '400 80px Anton'; ctx.fillText('CHARAKTERBLATT – „30 TAGE INSEL“', 60, 110);
    ctx.font = '800 34px Montserrat';
    const lab = (s, x, y) => { ctx.fillStyle = '#22170f'; ctx.textAlign = 'center'; ctx.fillText(s, x, y); ctx.textAlign = 'left'; };
    const fig = (x, o) => { ctx.save(); ctx.setTransform(0.95, 0, 0, 0.95, x, 900); drawFigure(ctx, o); ctx.restore(); };
    fig(230, { head: { expr: 'neutral' } }); lab('DU – vorne', 230, 980);
    fig(560, { view: 'back' }); lab('hinten', 560, 980);
    fig(860, { view: 'side', ...walkPose(0.8) }); lab('Seite/Laufen', 860, 980);
    fig(1160, { sit: true, armL: [0.5, -1.7], armR: [-0.5, 1.7], head: { expr: 'scared' } }); lab('sitzend', 1160, 980);
    const heads = ['neutral', 'worried', 'shock', 'joy', 'effort', 'thirsty'];
    heads.forEach((h, i) => { ctx.save(); ctx.setTransform(0.75, 0, 0, 0.75, 1430 + (i % 3) * 210, 330 + Math.floor(i / 3) * 300); drawHead(ctx, { expr: h }); ctx.restore(); lab(h, 1430 + (i % 3) * 210, 480 + Math.floor(i / 3) * 300); });
    fig(2180, { char: OLD, head: { expr: 'scared', e: { eyes: 'wide' } } }); lab('Der alte Mann', 2180, 980);
    ctx.font = '700 30px Montserrat'; ctx.fillStyle = '#22170f';
    const sw = [['Hoodie', HERO.top], ['Schatten', HERO.topSh], ['Haare', HERO.hair], ['Haut', HERO.skin], ['Hose', HERO.pants], ['Schuhe', HERO.shoe], ['Hemd (alt)', OLD.top], ['Bart/Haar', OLD.hair]];
    sw.forEach(([n, c], i) => { ctx.fillStyle = c; ctx.fillRect(80 + i * 285, 1110, 90, 90); ctx.strokeStyle = '#22170f'; ctx.lineWidth = 4; ctx.strokeRect(80 + i * 285, 1110, 90, 90); ctx.fillStyle = '#22170f'; ctx.fillText(n, 80 + i * 285, 1245); ctx.fillText(c, 80 + i * 285, 1285); });
    ctx.font = '600 30px Montserrat'; ctx.fillText('Regeln: braune, abstehende Haare (17 feste Spitzen) · gelber Hoodie mit Kordeln & Bauchtasche · blaue Hose · weiße Sneaker', 80, 1380);
    ctx.fillText('Bartschatten & Schmutz wachsen mit den Tagen (Tag 22 = voll). Alter Mann: weißer Bart, Flicken-Hemd, barfuß.', 80, 1425);
  } },
  cover: { draw(ctx) {
    reset(ctx); ctx.save();
    camera(ctx, 0, -420, 1.0, 0, 3, 0);
    beachWorld(ctx, 3, { hy: -1000, sy: -560, sun: [-420, -1500, 90], glint: -420 });
    E.palm(ctx, 720, 400, 1700, -0.25, 3, { seed: 7 });
    for (let i = 0; i < 6; i++) E.footprint(ctx, -420 + i * 110, 300 - i * 50 + (i % 2) * 30, 1.1, 1.3, i % 2 ? 1 : -1, { col: 'rgba(120,80,40,0.6)' });
    drawFigure(ctx, { x: 150, y: 260, scale: 1.2, armL: [0.3, -0.4], armR: [-0.3, 0.4], head: { expr: 'shock', look: [-1, 0.6] } });
    ctx.restore();
    post(ctx, 3, { grade: GRADE.day, vignette: 0.5 });
    reset(ctx); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '400 190px Anton'; ctx.lineWidth = 28; ctx.strokeStyle = '#111';
    ctx.save(); ctx.translate(W / 2, 330); ctx.rotate(-0.04);
    ctx.strokeText('30 TAGE', 0, 0); ctx.fillStyle = '#ffd21f'; ctx.fillText('30 TAGE', 0, 0);
    ctx.font = '400 120px Anton'; ctx.lineWidth = 22; ctx.strokeText('ALLEIN AUF', 0, 170); ctx.strokeText('EINER INSEL', 0, 300); ctx.fillStyle = '#fff'; ctx.fillText('ALLEIN AUF', 0, 170); ctx.fillText('EINER INSEL', 0, 300);
    ctx.restore();
    ctx.font = '900 70px Montserrat'; ctx.lineWidth = 16; ctx.strokeText('…DACHTEST DU.', W / 2, 1450); ctx.fillStyle = '#ff5a3c'; ctx.fillText('…DACHTEST DU.', W / 2, 1450);
  } },
};

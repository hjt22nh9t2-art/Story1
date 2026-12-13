// GRENZWALD – Folge 1 „Nummer 7“. Alle Einstellungen synchron zu timing.json.
import { W, H, camera, reset, post, GRADE, ease, lerp, clamp, smooth, hash, noise, fbm, glow, ellipse, blob, fillStroke, tube, LINE,
  buildChunks, drawSubs, infoBadge, seriesHeader } from '../lib/core.js';
import { drawFigure, drawHead, HERO, walkPose, blinkAt, packBody, PACK, BAND } from '../lib/hero.js';
import * as E from '../lib/env.js';
import * as Wd from '../lib/wald.js';

const EP = 'folge_01';
let TIM, CHUNKS, DRONE = [];
export let duration = 90.55;
export async function init() {
  TIM = await (await fetch(`./${EP}/timing.json`)).json();
  duration = TIM.dauer;
  for (const w of TIM.woerter) if (Math.abs(w.s - 69.15) < 0.05) w.text = 'Und';
  DRONE = TIM.neben.flatMap((n) => n.woerter);
  CHUNKS = buildChunks([...TIM.woerter, ...DRONE].sort((a, b) => a.s - b.s));
}

// ------------------------------------------------------------------ Look & Hilfen
const G = {
  day: [['soft-light', '#fff0c8', 0.3], ['multiply', '#e4f0e2', 0.12]],
  noon: [['soft-light', '#ffe2a0', 0.35]],
  late: [['soft-light', '#ffb860', 0.45], ['multiply', '#f0d8c0', 0.2]],
  dusk: GRADE.dusk,
  night: GRADE.night,
  dawn: [['multiply', '#b8b8dc', 0.45], ['soft-light', '#ffb8b0', 0.4]],
};
const HL = { pack: true, band: true, dirt: 0.35, stubble: 0.18 }; // Kontinuität Folge 1: Rucksack, Armband links, leicht schmutzig
let CAM = [0, 0, 1, 0, 0, 1];
function cam(ctx, x, y, z = 1, r = 0, T = 0, sh = 1) { CAM = [x, y, z, r, T, sh]; camera(ctx, x, y, z, r, T, sh); }
const recam = (ctx) => camera(ctx, ...CAM);
const droneTalk = (t) => { for (const w of DRONE) if (t >= w.s && t <= w.e + 0.05) return 0.55 + 0.45 * Math.abs(Math.sin((t - w.s) * 18)); return 0; };

// Waldkulisse (Hintergrund + Bodenpflanzen)
function woods(ctx, T, o = {}) {
  const gy = o.gy ?? -150;
  Wd.forest(ctx, T, gy, { seed: o.seed || 1, px: o.px || 0, fog: o.fog ?? 1 });
  if (o.rays !== false) E.lightRays(ctx, T, o.rx ?? -300, gy - 2400, { n: 5 });
  for (const [x, w, s] of o.trees || [[-760, 230, 3], [820, 280, 7]]) Wd.tree(ctx, x, gy + 120, w, { seed: s });
  for (const [x, y, s] of o.ferns || [[-420, gy + 200, 160], [520, gy + 260, 190]]) Wd.fern(ctx, x, y, s, T);
}
// Waldboden in Nahaufnahme (Draufsicht)
function floorClose(ctx, seed = 1, B = { x0: -1400, y0: -1800, x1: 1400, y1: 1800 }) {
  ctx.fillStyle = '#566e38'; ctx.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
  const r = rngS(seed);
  for (let i = 0; i < 70; i++) { ctx.fillStyle = r() < 0.5 ? Wd.WC.moss : Wd.WC.mossSh; ellipse(ctx, lerp(B.x0, B.x1, r()), lerp(B.y0, B.y1, r()), 80 + r() * 140, 50 + r() * 80, r() * 3); ctx.fill(); }
  for (let i = 0; i < 90; i++) { ctx.save(); ctx.translate(lerp(B.x0, B.x1, r()), lerp(B.y0, B.y1, r())); ctx.rotate(r() * 6.3); const s = 30 + r() * 30; blob(ctx, [[-s, 0], [0, -s * 0.45], [s, 0], [0, s * 0.45]]); fillStroke(ctx, ['#b8732e', '#d39a42', '#8a5226', '#c4502e'][Math.floor(r() * 4)], 3); ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(s, 0); ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
  for (let i = 0; i < 14; i++) { const x = lerp(B.x0, B.x1, r()), y = lerp(B.y0, B.y1, r()), a = r() * 6; tube(ctx, [[x, y], [x + Math.cos(a) * 160, y + Math.sin(a) * 160]], 10, '#6b4a30', 3); }
  for (let i = 0; i < 6; i++) Wd.fern(ctx, lerp(B.x0, B.x1, r()), lerp(B.y0, B.y1, r()), 220, 0, { lw: 3 });
}
function rngS(seed) { let a = seed * 9301 + 49297; return () => { a = (a * 9301 + 49297) % 233280; return a / 233280; }; }
// Hand + Ärmel (Nahaufnahme), Arm kommt von unten. o.band: Armband am Bündchen
function hand(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s * (o.flip ? -1 : 1), s);
  tube(ctx, [[0, 520], [0, 120]], 150, HERO.top, 6); tube(ctx, [[0, 140], [0, 95]], 148, HERO.topSh, 6);
  if (o.band) { ctx.beginPath(); ctx.roundRect(-62, 40, 124, 56, 14); fillStroke(ctx, BAND.col, 6); }
  blob(ctx, [[-66, 70], [-74, -10], [-58, -80], [-14, -104], [44, -94], [70, -40], [66, 70]]); fillStroke(ctx, HERO.skin, 6);
  ctx.strokeStyle = HERO.skinSh; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-44 + i * 30, -80); ctx.lineTo(-42 + i * 30, -46); ctx.stroke(); }
  // Daumen
  blob(ctx, [[60, 10], [100, -40], [118, -90], [96, -100], [70, -60], [50, -20]]); fillStroke(ctx, HERO.skin, 6);
  ctx.restore();
}
// kleine Info-Plakette mit rotem X
function xBadge(ctx, x, y, txt, k) {
  if (k <= 0) return; const s = ease.back(clamp(k));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.font = '900 54px Montserrat'; const w = ctx.measureText(txt).width + 150;
  ctx.beginPath(); ctx.roundRect(-w / 2, -50, w, 100, 50); fillStroke(ctx, '#ffffff', 7);
  ctx.fillStyle = '#1b1b1b'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, -w / 2 + 40, 3);
  const xk = clamp((k - 0.3) / 0.4), cx = w / 2 - 55;
  ctx.strokeStyle = '#e0242a'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - 22, -22); ctx.lineTo(cx - 22 + 44 * xk, -22 + 44 * xk);
  if (xk > 0.5) { const k2 = (xk - 0.5) * 2; ctx.moveTo(cx + 22, -22); ctx.lineTo(cx + 22 - 44 * k2, -22 + 44 * k2); } ctx.stroke();
  ctx.restore();
}
function glitch(ctx, T, a) { // Bildstörung (Erinnerungslücke)
  if (a <= 0) return; reset(ctx);
  for (let i = 0; i < 9; i++) {
    const y = hash(Math.floor(T * 24) + i * 7) * H, h = 10 + hash(i + Math.floor(T * 30)) * 70, dx = (hash(i * 3 + Math.floor(T * 20)) - 0.5) * 160 * a;
    ctx.drawImage(ctx.canvas, 0, y, W, h, dx, y, W, h);
  }
  ctx.fillStyle = `rgba(255,255,255,${0.12 * a})`; ctx.fillRect(0, 0, W, H);
}

// ------------------------------------------------------------------ Einstellungen
const SHOTS = [];
const S = (s, e, draw) => SHOTS.push({ s, e, draw });

// 1 – HOOK: Augen öffnen sich auf dem Waldboden
S(0, 2.65, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 30, lerp(2.9, 2.3, ease.out(u)), -0.25, T, 0.6);
  floorClose(ctx, 3);
  ellipse(ctx, 20, 30, 170, 120); ctx.fillStyle = 'rgba(30,40,20,0.3)'; ctx.fill();
  ctx.save(); ctx.rotate(1.3);
  const open = smooth(0.45, 1.0, lt);
  drawHead(ctx, { lw: 2.8, expr: open < 0.5 ? 'sleep' : lt < 1.7 ? 'confused' : 'scared', e: open < 0.5 ? {} : { eyes: open < 0.85 ? 'tired' : 'open' }, look: [0.5, -0.3], blink: lt > 2.0 && lt < 2.12 ? 1 : 0, dirt: 0.6, stubble: 0.18 });
  ctx.restore();
  // Laub auf den Haaren
  ctx.save(); ctx.translate(-150, -40); ctx.rotate(0.6); blob(ctx, [[-30, 0], [0, -14], [30, 0], [0, 14]]); fillStroke(ctx, '#c4702e', 2.5); ctx.restore();
  E.lightRays(ctx, T, -400, -1200, { n: 3 });
  return { grade: G.day, black: 1 - smooth(0, 0.4, lt), vignette: 0.6 };
});
// 2 – Handgelenk hebt sich ins Bild: oranges Armband
S(2.65, 6.0, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -300, 1.1, 0, T, 0.5);
  woods(ctx, T, { gy: 200, seed: 2, trees: [[-700, 260, 2], [760, 300, 5]] });
  reset(ctx); ctx.fillStyle = 'rgba(200,225,210,0.35)'; ctx.fillRect(0, 0, W, H); // Tiefenunschärfe
  const rise = ease.out(clamp(lt / 0.9)), push = ease.inOut(smooth(1.4, 3.2, lt));
  Wd.wristClose(ctx, lerp(560, 520, push), lerp(1700, 900, rise) - push * 40, lerp(1.0, 1.25, push), { rot: Math.PI / 2 - 0.35 + Math.sin(lt * 1.5) * 0.03, dirt: 1 });
  return { grade: G.day };
});
// 3 – Nahaufnahme „07“
S(6.0, 8.9, (ctx, lt, d, u, T) => {
  reset(ctx); ctx.fillStyle = '#4c6a50'; ctx.fillRect(0, 0, W, H);
  const slam = T >= 7.85 ? lerp(1.2, 0, ease.out((T - 7.85) / 0.35)) : 0;
  cam(ctx, 0, -300, 1.1, 0, T, 0.3);
  woods(ctx, T, { gy: 200, seed: 2, trees: [[-700, 260, 2], [760, 300, 5]] });
  reset(ctx); ctx.fillStyle = 'rgba(70,100,80,0.55)'; ctx.fillRect(0, 0, W, H);
  const z = lerp(1.05, 1.3, ease.inOut(u)) + slam * 0.12;
  Wd.wristClose(ctx, W / 2 - 15 * z, 960 - 60 * z, z, { rot: Math.PI / 2, dirt: 1, bx: 60 });
  return { grade: G.day, flash: slam * 0.25, vignette: 0.65 };
});
// 4 – Sitzt auf, schaut sich um
S(8.9, 11.45, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -330, lerp(1.2, 1.3, u), 0, T);
  woods(ctx, T, { gy: -140, seed: 4, trees: [[-680, 240, 4], [700, 260, 9]] });
  packBody(ctx, 330, -60, 0.9);
  const tr = Math.sin(lt * 2.0) * 0.9;
  drawFigure(ctx, { x: -40, y: 60, sit: true, armL: [0.5, -1.6], armR: [-0.5, 1.6], ...HL, pack: false, head: { expr: 'confused', turn: tr, look: [tr, -0.1], blink: blinkAt(lt) } });
  return { grade: G.day };
});
// 5 – Handy: kaputt, Datum, drei Tage
S(11.45, 17.1, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.5);
  floorClose(ctx, 8);
  reset(ctx); ctx.fillStyle = 'rgba(20,30,20,0.35)'; ctx.fillRect(0, 0, W, H);
  const z = lerp(1.0, 1.12, ease.inOut(u));
  const on = T > 12.85 ? 1 : (T > 12.1 && hash(Math.floor(T * 14)) > 0.5 ? 0.5 : 0);
  hand(ctx, 290, 1230, 1.2, { rot: -0.18, band: true });
  hand(ctx, 790, 1230, 1.2, { rot: 0.18, flip: true });
  Wd.phone(ctx, W / 2, 900, 1.25 * z, { rot: -0.03, on, screen: (c) => {
    if (!on) return;
    c.fillStyle = '#152448'; c.fillRect(-150, -300, 300, 600);
    c.globalAlpha = on; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
    c.font = '800 96px Montserrat'; c.fillText('06:12', 0, -170);
    c.font = '800 23px Montserrat'; c.fillText('FREITAG, 17. OKTOBER', 0, -100);
    if (T > 14.6) { // Kalender: 14 zuletzt, 15/16 fehlen, 17 heute
      const days = ['14', '15', '16', '17'];
      days.forEach((dd, i) => {
        const x = -105 + i * 70, y = 40, k = clamp((T - 14.65 - i * 0.18) / 0.25);
        c.globalAlpha = k; c.beginPath(); c.roundRect(x - 30, y - 34, 60, 68, 10); c.fillStyle = i === 0 ? '#2f6b4a' : i === 3 ? '#ffd21f' : '#2a3558'; c.fill();
        c.fillStyle = i === 3 ? '#111' : '#fff'; c.font = '800 34px Montserrat'; c.fillText(dd, x, y + 2);
        if ((i === 1 || i === 2) && T > 15.2 + i * 0.25) { c.strokeStyle = '#ff3b2f'; c.lineWidth = 7; c.beginPath(); c.moveTo(x - 24, y - 26); c.lineTo(x + 24, y + 26); c.moveTo(x + 24, y - 26); c.lineTo(x - 24, y + 26); c.stroke(); }
      });
      c.globalAlpha = clamp((T - 15.6) / 0.3); c.font = '800 22px Montserrat'; c.fillStyle = '#9fe0b8'; c.fillText('ZULETZT', -105, 98); c.fillStyle = '#ffd21f'; c.fillText('HEUTE', 105, 98);
      c.globalAlpha = clamp((T - 16.05) / 0.3); c.font = '900 34px Montserrat'; c.fillStyle = '#ff6b5b'; c.fillText('3 TAGE FEHLEN', 0, 170);
    }
    c.globalAlpha = 1;
    if (hash(Math.floor(T * 18)) > 0.8) { c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(-150, -300 + hash(Math.floor(T * 18) + 3) * 600, 300, 18); }
  } });
  return { grade: G.day, vignette: 0.6 };
});
// 6 – Gesicht: drei Tage einfach weg
S(17.1, 19.6, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, lerp(1.9, 2.4, ease.inOut(u)), 0, T, 0.6);
  woods(ctx, T, { gy: -150, seed: 5, trees: [[-600, 260, 1]], ferns: [] });
  drawFigure(ctx, { x: 0, y: 40, ...HL, armL: [0.15, 0], armR: [-0.15, 0], head: { expr: T > 18.3 ? 'scared' : 'worried', look: [T > 18.3 ? 0 : -0.5, 0.3], blink: blinkAt(lt + 1) } });
  return { grade: G.day, vignette: 0.7, flash: T > 18.33 && T < 18.5 ? 0.35 : 0 };
});
// 7 – Draufsicht: Rucksack-Inhalt
S(19.6, 24.9, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 60, lerp(1.0, 1.08, u), 0.02, T, 0.4);
  floorClose(ctx, 12);
  ctx.save(); ctx.translate(0, -440); ctx.rotate(-0.05); packBody(ctx, 0, -140, 2.0, 6); ctx.restore();
  ctx.fillStyle = '#5a2016'; ellipse(ctx, 0, -160, 120, 20); ctx.fill(); // offene Öffnung
  const pop = (t0) => ease.back(clamp((T - t0) / 0.3));
  let k;
  if ((k = pop(21.0)) > 0) Wd.bottle(ctx, -260, 60, 0.95 * k, -0.25);
  if ((k = pop(21.9)) > 0) Wd.bar(ctx, 220, -40, 0.9 * k, 0.3);
  if ((k = pop(22.2)) > 0) Wd.bar(ctx, 250, 110, 0.9 * k, 0.15);
  if ((k = pop(22.95)) > 0) Wd.lighter(ctx, -60, 360, 0.9 * k, 0.5);
  if ((k = pop(24.0)) > 0) Wd.rope(ctx, 230, 430, 0.9 * k, -0.2);
  return { grade: G.day, vignette: 0.5 };
});
// 8 – „Genug für einen Tag. Vielleicht.“
S(24.9, 27.95, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -360, lerp(1.35, 1.5, u), 0, T);
  woods(ctx, T, { gy: -120, seed: 6, trees: [[-650, 250, 6], [700, 230, 2]] });
  packBody(ctx, -330, -40, 0.85);
  const v = T > 26.3;
  drawFigure(ctx, { x: 30, y: 60, sit: true, ...HL, pack: false, armL: [0.4, -0.6], armR: [-0.7, 2.2],
    holding: { R: (c) => { c.rotate(-0.4); Wd.bar(c, 0, -10, 0.32, 0); } },
    head: { expr: v ? 'worried' : 'neutral', look: v ? [0.3, -0.4] : [0.7, 0.5], tilt: v ? 0.08 : 0, blink: blinkAt(lt + 2) } });
  return { grade: G.day };
});
// 9 – am Armband ziehen
S(27.95, 29.75, (ctx, lt, d, u, T) => {
  reset(ctx); ctx.fillStyle = '#47664a'; ctx.fillRect(0, 0, W, H);
  const pull = Math.abs(Math.sin(lt * 9)) * smooth(0.2, 0.5, lt);
  Wd.wristClose(ctx, W / 2 + 40 + pull * 8, 1020, 1.3, { rot: Math.PI / 2 + 0.15, dirt: 1, pull, bx: 60 });
  return { grade: G.day, vignette: 0.65 };
});
// 10 – kein Verschluss, keine Naht
S(29.75, 32.25, (ctx, lt, d, u, T) => {
  reset(ctx); ctx.fillStyle = '#47664a'; ctx.fillRect(0, 0, W, H);
  Wd.wristClose(ctx, W / 2 - 30, 1180, 1.5, { rot: Math.PI / 2, dirt: 1, spin: lt * 2.4, bx: 60 });
  reset(ctx);
  xBadge(ctx, W / 2, 330, 'VERSCHLUSS', clamp((T - 30.0) / 0.5));
  xBadge(ctx, W / 2, 455, 'NAHT', clamp((T - 31.2) / 0.5));
  return { grade: G.day, vignette: 0.6 };
});
// 11 – „Also gehst du los.“ (von hinten, in den Wald)
S(32.25, 33.4, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -420, 1.0, 0, T);
  woods(ctx, T, { gy: -300, seed: 7, trees: [[-720, 300, 7], [760, 280, 3], [-260, 120, 11]], ferns: [[-500, 250, 200], [560, 300, 220]] });
  const ph = lt * 8, w = walkPose(ph, 0.35), s = lerp(1.15, 0.95, u);
  drawFigure(ctx, { x: 40, y: lerp(320, 160, u), scale: s, view: 'back', ...HL, ...w, legL: [w.legL[0] * 0.3, 0], legR: [w.legR[0] * 0.3, 0] });
  return { grade: G.day };
});
// 12 – Stundenlang: Seitenansicht, jeder Baum gleich
S(33.4, 36.7, (ctx, lt, d, u, T) => {
  const hx = lerp(0, 1700, u);
  cam(ctx, hx, -380, 1.0, 0, T, 0.4);
  Wd.forest(ctx, T, -200, { seed: 8, px: hx, B: { x0: hx - 1400, y0: -3000, x1: hx + 1400, y1: 2000 } });
  E.lightRays(ctx, T, hx - 600 + u * 400, -2600, { n: 5 });
  for (const x of [-300, 450, 1200, 1950]) Wd.tree(ctx, x, 0, 230, { seed: 21, mark: true });
  drawFigure(ctx, { x: hx, y: 260, view: 'side', ...HL, ...walkPose(lt * 9, 0.9), head: { expr: lt > 1.3 ? 'confused' : 'tired', blink: blinkAt(lt) } });
  for (const x of [-500, 300, 1100, 1900, 2700]) Wd.fern(ctx, x, 560, 260, T);
  return { grade: lt < 1.6 ? G.noon : G.late };
});
// 13 – er bleibt stehen, entdeckt etwas
S(36.7, 38.6, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -500, lerp(1.4, 1.6, u), 0, T);
  woods(ctx, T, { gy: -160, seed: 9, trees: [[-640, 250, 9], [690, 260, 4]] });
  drawFigure(ctx, { x: 0, y: 60, ...HL, lean: -0.04, armL: [0.2, 0], armR: [-0.4, 0.3], head: { expr: lt > 0.6 ? 'scared' : 'tired', turn: 0.7, look: [1, -0.1], blink: blinkAt(lt) } });
  return { grade: G.late };
});
// 14 – Blick zwischen die Bäume: etwas Rot-Weißes
S(38.6, 40.0, (ctx, lt, d, u, T) => {
  cam(ctx, 60, -600, lerp(0.9, 1.35, ease.inOut(u)), 0, T, 0.6);
  Wd.forest(ctx, T, -100, { seed: 10 });
  Wd.sign(ctx, 60, -60, 0.45);
  Wd.tree(ctx, -330, 200, 300, { seed: 4 }); Wd.tree(ctx, 470, 240, 330, { seed: 6 });
  Wd.fern(ctx, -100, 420, 280, T); Wd.fern(ctx, 260, 470, 240, T);
  return { grade: G.late, vignette: 0.7 };
});
// 15 – Schild: SPERRZONE … VERLASSEN VERBOTEN
S(40.0, 43.8, (ctx, lt, d, u, T) => {
  const k = ease.inOut(smooth(42.2, 42.75, T));
  cam(ctx, lerp(-20, 0, k), lerp(-1000, -830, k), lerp(1.55, 1.45, k) + u * 0.1, -0.02, T, 0.5);
  Wd.forest(ctx, T, -100, { seed: 11 });
  Wd.sign(ctx, 0, 0, 1);
  return { grade: G.late, vignette: 0.55 };
});
// 16 – Gesicht: „Nicht betreten verboten.“
S(43.8, 45.3, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, lerp(2.0, 2.2, u), 0, T, 0.6);
  woods(ctx, T, { gy: -150, seed: 12, trees: [[620, 240, 2]] });
  drawFigure(ctx, { x: 0, y: 40, ...HL, head: { expr: 'confused', turn: -0.3, look: [-0.4, -0.5], blink: blinkAt(lt + 0.5) } });
  return { grade: G.late, vignette: 0.6 };
});
// 17 – „Verlassen.“ – roter Kreis
S(45.3, 46.6, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -955, lerp(1.6, 1.85, ease.out(u)), 0, T, 0.6);
  Wd.forest(ctx, T, -100, { seed: 11 });
  Wd.sign(ctx, 0, 0, 1, { circle: clamp(lt / 0.5) });
  return { grade: G.late, vignette: 0.6 };
});
// 18 – Totale: das Schild steht INNEN, dahinter der Zaun
S(46.6, 50.7, (ctx, lt, d, u, T) => {
  const k = ease.inOut(u);
  cam(ctx, 0, lerp(-250, -420, k), lerp(1.0, 0.52, k), 0, T, 0.4);
  Wd.forest(ctx, T, -260, { seed: 13, B: { x0: -2600, y0: -3600, x1: 2600, y1: 2600 } });
  Wd.fence(ctx, -2600, 2600, -220, 760);
  Wd.ground(ctx, T, -200, { seed: 14, groundTop: '#5d7640' });
  Wd.sign(ctx, 0, -40, 0.78);
  for (const x of [-1500, 1500]) Wd.tree(ctx, x, 300, 260, { seed: 2 });
  drawFigure(ctx, { x: -60, y: 640, ...HL, view: 'back', armL: [0.15, 0], armR: [-0.15, 0] });
  Wd.fern(ctx, -900, 900, 300, T); Wd.fern(ctx, 950, 950, 320, T);
  return { grade: G.late };
});
// 19 – Es wird dunkel (Zeitraffer im Blätterdach)
S(50.7, 51.6, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, lerp(1.0, 1.15, u), lt * 0.25, T, 0.3);
  Wd.canopy(ctx, T, { sky: u < 0.5 ? '#f0a070' : '#5a5f9a', seed: 3 });
  return { grade: u < 0.5 ? G.late : G.dusk, black: u * 0.25 };
});
// 20 – Feuer, erster Riegel
S(51.6, 54.7, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -170, lerp(1.15, 1.22, u), 0, T, 0.5);
  woods(ctx, T, { gy: -120, seed: 15, rays: false, trees: [[-700, 260, 5], [720, 260, 8]] });
  const fs = lerp(6, 46, smooth(52.0, 52.9, T));
  const eat = smooth(53.1, 53.5, T) * (1 - smooth(54.3, 54.6, T));
  drawFigure(ctx, { x: 150, y: 70, sit: true, ...HL, pack: false, armL: T < 52.4 ? [1.0, -0.8] : [0.4, -0.5], armR: [lerp(-0.4, -0.55, eat), lerp(1.0, 3.0, eat)],
    holding: { L: T < 52.4 ? (c) => { c.rotate(0.6); Wd.lighter(c, 0, -20, 0.22); } : null },
    over: (c, { shY }) => { if (T > 52.6) { c.save(); c.translate(lerp(70, 10, eat), lerp(shY + 170, shY + 20, eat)); c.rotate(lerp(0.8, -0.3, eat)); Wd.bar(c, 0, 0, 0.3, 0, { bite: T > 53.6 ? 1 : 0 }); c.restore(); } },
    head: { expr: eat > 0.5 ? 'effort' : 'tired', turn: -0.3, look: [-0.6, 0.5], talk: eat > 0.5 ? Math.abs(Math.sin(T * 10)) * 0.4 : 0, blink: blinkAt(lt) } });
  packBody(ctx, 420, -10, 0.8);
  return { grade: G.night, after: (c) => { recam(c); Wd.fogBand(c, T, -100, 200, 0); E.fire(c, -200, 130, fs, T, { glow: 9, sparks: fs > 20 ? 10 : 0 }); glow(c, 80, -300, 650, 'rgba(255,150,70,0.55)', smooth(52.0, 52.9, T)); if (T < 52.4 && T > 51.85) glow(c, 30, -150, 60, 'rgba(255,200,120,0.9)'); } };
});
// 21 – Plötzlich: er erstarrt, schaut nach oben
S(54.7, 56.3, (ctx, lt, d, u, T) => {
  cam(ctx, 60, -560, lerp(1.9, 2.3, ease.inOut(u)), 0, T, 0.5);
  woods(ctx, T, { gy: -120, seed: 15, rays: false, trees: [[720, 260, 8]] });
  drawFigure(ctx, { x: 150, y: 70, sit: true, ...HL, pack: false, armL: [0.4, -0.5], armR: [-0.4, 1.0], head: { expr: 'scared', look: [0.1, -1], tilt: -0.1 } });
  return { grade: G.night, after: (c) => { recam(c); glow(c, -200, 0, 700, 'rgba(255,140,40,0.35)'); } };
});
// 22 – Blätterdach bei Nacht, ein rotes Licht
S(56.3, 59.1, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, lerp(1.0, 1.2, u), -lt * 0.04, T, 0.5);
  Wd.canopy(ctx, T, { sky: '#3b4a7a', seed: 3 });
  const dx = Math.sin(T * 0.8) * 120 - 60, dy = lerp(-500, -260, u);
  return { grade: G.night, after: (c) => { recam(c); const a = smooth(57.75, 58.0, T); if (a > 0) { Wd.droneGlow(c, dx, dy, 0.6, a); } } };
});
// 23 – „Eine Drohne.“
S(59.1, 60.85, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -100, lerp(1.25, 1.35, u), 0, T, 0.6);
  Wd.canopy(ctx, T, { sky: '#3b4a7a', seed: 5 });
  const y = lerp(-500, -60, ease.out(lt / 0.8)), tilt = Math.sin(T * 2) * 0.05;
  Wd.drone(ctx, 0, y, 1.3, T, { tilt });
  return { grade: G.night, after: (c) => { recam(c); Wd.droneGlow(c, 0, y, 1.3, 0.9); } };
});
// 24 – Totale: Drohne bleibt direkt über dir stehen
S(60.85, 62.85, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -620, lerp(0.85, 0.92, u), 0, T, 0.5);
  woods(ctx, T, { gy: -120, seed: 15, rays: false, trees: [[-720, 260, 5], [720, 260, 8]] });
  drawFigure(ctx, { x: 150, y: 70, sit: true, ...HL, pack: false, armL: [0.4, -0.5], armR: [-0.4, 1.0], head: { expr: 'scared', look: [0, -1] } });
  packBody(ctx, 420, -10, 0.8);
  const dy = lerp(-1500, -1250, ease.out(lt / 1.2)) + Math.sin(T * 2.2) * 14;
  Wd.drone(ctx, 150, dy, 0.8, T, { tilt: Math.sin(T * 2) * 0.04 });
  return { grade: G.night, after: (c) => { recam(c); E.fire(c, -200, 130, 46, T, { glow: 9 }); glow(c, 80, -300, 650, 'rgba(255,150,70,0.45)'); Wd.droneGlow(c, 150, dy, 0.8); } };
});
// 25 – Scan-Strahl tastet das Gesicht ab
S(62.85, 65.25, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, lerp(2.2, 2.4, u), 0, T, 0.6);
  woods(ctx, T, { gy: -120, seed: 15, rays: false, trees: [] });
  drawFigure(ctx, { x: 0, y: 0, sit: false, ...HL, head: { expr: 'scared', e: { eyes: lt > 0.4 ? 'squint' : 'wide' }, look: [0, -0.6] } });
  const sy = -548 + Math.sin(lt * 3.2) * 120;
  return { grade: G.night, red: 0.1, after: (c) => { recam(c); glow(c, -500, 0, 900, 'rgba(255,140,40,0.25)'); Wd.scanBeam(c, 60, -1400, 0, sy, 260, 0.8);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,60,40,0.55)'; c.fillRect(-260, sy - 5, 520, 10); c.restore(); } };
});
// 26 – Drohne spricht: „Nummer sieben. Aktiv.“
S(65.25, 69.1, (ctx, lt, d, u, T) => {
  cam(ctx, 20, -10, lerp(2.0, 2.25, u), 0, T, 0.6);
  Wd.canopy(ctx, T, { sky: '#2e3a66', seed: 7 });
  Wd.drone(ctx, 0, 0, 1.0, T, { tilt: Math.sin(T * 2) * 0.03, eye: 0.6 + droneTalk(T) * 0.4 });
  const tk = droneTalk(T);
  return { grade: G.night, red: T > 68.3 && T < 68.6 ? 0.25 : 0, after: (c) => { recam(c); Wd.droneGlow(c, 0, 0, 1.0, 0.5 + tk * 0.8); } };
});
// 27 – sie fliegt weiter
S(69.1, 71.35, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -620, 0.85, 0, T, 0.5);
  woods(ctx, T, { gy: -120, seed: 15, rays: false, trees: [[-720, 260, 5], [720, 260, 8]] });
  drawFigure(ctx, { x: 150, y: 70, sit: true, ...HL, pack: false, armL: [0.4, -0.5], armR: [-0.4, 1.0], head: { expr: 'scared', look: [0.6, -1], blink: blinkAt(lt) } });
  packBody(ctx, 420, -10, 0.8);
  const k = ease.in(clamp(lt / 1.8)), dx = lerp(150, 900, k), dy = lerp(-1250, -1900, k), s = lerp(0.8, 0.3, k);
  Wd.drone(ctx, dx, dy, s, T, { tilt: 0.2 * k });
  return { grade: G.night, after: (c) => { recam(c); E.fire(c, -200, 130, 44, T, { glow: 9 }); glow(c, 80, -300, 650, 'rgba(255,150,70,0.45)'); Wd.droneGlow(c, dx, dy, s, 1 - k * 0.5); } };
});
// 28 – „Du schläfst kaum.“
S(71.35, 73.05, (ctx, lt, d, u, T) => {
  cam(ctx, 40, 30, lerp(2.0, 2.2, u), -0.15, T, 0.4);
  floorClose(ctx, 21);
  ctx.save(); ctx.rotate(1.35);
  drawHead(ctx, { lw: 3, expr: 'tired', e: { eyes: 'open' }, look: [0.6, 0.2], blink: lt > 0.9 && lt < 1.05 ? 1 : 0, dirt: 0.6, stubble: 0.2 });
  ctx.restore();
  return { grade: G.night, after: (c) => { recam(c); glow(c, 520, 200, 520, 'rgba(255,110,30,0.4)', 0.8 + 0.2 * Math.sin(T * 7)); } };
});
// 29 – Morgengrauen: er sitzt auf und sieht es
S(73.05, 74.65, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -360, lerp(1.25, 1.35, u), 0, T);
  woods(ctx, T, { gy: -130, seed: 16, rays: false, fog: 1.8, trees: [[-700, 260, 3]] });
  Wd.tree(ctx, 640, 120, 330, { seed: 30 });
  E.smoke(ctx, -260, 120, T, 40, { n: 8, a: 0.6 });
  tube(ctx, [[-330, 140], [-190, 120]], 18, '#3a2a20', 4); tube(ctx, [[-320, 120], [-200, 145]], 18, '#2a2018', 4);
  drawFigure(ctx, { x: 40, y: 60, sit: true, ...HL, pack: false, armL: [0.5, -1.6], armR: [-0.5, 1.6], head: { expr: lt > 0.7 ? 'shock' : 'tired', turn: lt > 0.7 ? 0.8 : 0, look: [lt > 0.7 ? 1 : 0, -0.2] } });
  Wd.mist(ctx, T, 40, 0.5);
  return { grade: G.dawn };
});
// 30 – Kamera fährt zum Baum: etwas ist eingeritzt
S(74.65, 77.6, (ctx, lt, d, u, T) => {
  const k = ease.inOut(u);
  cam(ctx, lerp(200, 640, k), lerp(-420, -640, k), lerp(1.2, 1.9, k), 0, T, 0.5);
  woods(ctx, T, { gy: -130, seed: 16, rays: false, fog: 1.8, trees: [[-700, 260, 3]] });
  Wd.tree(ctx, 640, 120, 330, { seed: 30 });
  ctx.save(); ctx.beginPath(); ctx.rect(495, -900, 290, 600); ctx.clip();
  Wd.carving(ctx, 640, -620, 290, 560, [['TRAU', 1, 64, -170], ['NIEMANDEM.', 1, 52, -110], ['FOLGE DEM', 1, 52, -20], ['FLUSS.', 1, 64, 40], ['– 7', 1, 90, 160]], { seed: 30 });
  ctx.restore();
  drawFigure(ctx, { x: 40, y: 60, sit: true, ...HL, pack: false, armL: [0.5, -1.6], armR: [-0.5, 1.6], head: { expr: 'shock', turn: 0.8, look: [1, -0.4] } });
  Wd.mist(ctx, T, 40, 0.45);
  return { grade: G.dawn };
});
// 31 – die Schrift: TRAU NIEMANDEM. FOLGE DEM FLUSS. – 7
S(77.6, 83.2, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -30, lerp(1.0, 1.08, u), 0, T, 0.4);
  const r = (t0, dur = 0.5) => clamp((T - t0) / dur);
  Wd.carving(ctx, 0, 0, 1300, 2200, [['TRAU', 1, 190, -640], ['NIEMANDEM.', 1, 150, -480], ['FOLGE DEM', 1, 150, -260], ['FLUSS.', 1, 190, -100], ['– 7', 1, 280, 160]], { seed: 30 });
  // Hervorhebung der Zeilen nach Stimme
  ctx.save(); ctx.globalCompositeOperation = 'source-over';
  const dim = (y0, y1, a) => { if (a > 0) { ctx.fillStyle = `rgba(25,15,8,${a * 0.55})`; ctx.fillRect(-700, y0, 1400, y1 - y0); } };
  dim(-800, -380, 1 - r(77.6, 0.3));
  dim(-380, 10, 1 - r(78.8, 0.3));
  dim(10, 400, 1 - r(80.5, 0.3));
  ctx.restore();
  return { grade: G.dawn.map(([m, c, a]) => [m, c, a * 0.8]), vignette: 0.6 };
});
// 32 – „Und das Schlimmste?“
S(83.2, 85.1, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, lerp(2.0, 2.6, ease.in(u)), 0, T, 0.9);
  woods(ctx, T, { gy: -130, seed: 16, rays: false, fog: 1.8, trees: [] });
  drawFigure(ctx, { x: 0, y: 40, ...HL, head: { expr: 'shock', look: [0.2, 0.2], blink: 0 } });
  return { grade: G.dawn, vignette: 0.75 };
});
// 33 – deine Handschrift: du ritzt eine 7 – sie ist identisch
S(85.1, 86.55, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, lerp(1.0, 1.06, u), 0, T, 0.4);
  Wd.carving(ctx, 0, 0, 1300, 2200, [['– 7', 1, 280, -380], ['– 7', clamp(lt / 0.6), 280, 120, -0.02]], { seed: 31 });
  const hk = clamp(lt / 0.6), sx = lerp(-120, 130, hk) + Math.sin(lt * 30) * 5 * (1 - hk), sy = lerp(60, 200, hk);
  hand(ctx, sx + 110, sy + 210, 1.3, { rot: -0.45, band: true });
  ctx.save(); ctx.translate(sx, sy); E.rock(ctx, 0, 0, 80, 54); ctx.restore();
  return { grade: G.dawn.map(([m, c, a]) => [m, c, a * 0.8]), vignette: 0.65, flash: lt > 0.95 && lt < 1.1 ? 0.3 : 0 };
});
// 34 – Abspann
S(86.55, 200, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -500, lerp(0.9, 1.0, clamp(lt / 4)), 0, T, 0.4);
  Wd.forest(ctx, T, -100, { seed: 17, fog: 1.5 });
  Wd.fence(ctx, -2600, 2600, -80, 520);
  drawFigure(ctx, { x: 0, y: 260, scale: 0.55, ...HL, view: 'back', armL: [0.15, 0], armR: [-0.15, 0] });
  const z = lerp(0.9, 1.0, clamp(lt / 4));
  return { grade: G.night.map(([m, c, a]) => [m, c, a * 0.85]), vignette: 0.75, black: smooth(3.6, 4.0, lt), after: (c) => {
    camera(c, 0, -500, z, 0, T, 0.4); Wd.droneGlow(c, 420 + Math.sin(T) * 60, -1300, 0.35, 0.9);
    reset(c);
    const k = clamp((lt - 0.2) / 0.4);
    c.save(); c.globalAlpha = k; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.translate(W / 2, 520); c.scale(lerp(1.3, 1, ease.back(k)), lerp(1.3, 1, ease.back(k)));
    c.font = '400 120px Anton'; c.lineJoin = 'round'; c.lineWidth = 20; c.strokeStyle = '#111';
    c.strokeText('WARUM KENNST DU', 0, -80); c.fillStyle = '#fff'; c.fillText('WARUM KENNST DU', 0, -80);
    c.strokeText('DEINE NACHRICHT', 0, 50); c.fillText('DEINE NACHRICHT', 0, 50);
    c.strokeText('NICHT?', 0, 180); c.fillStyle = '#ffd21f'; c.fillText('NICHT?', 0, 180);
    c.restore();
    const k2 = clamp((lt - 1.0) / 0.4);
    c.save(); c.globalAlpha = k2; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '400 92px Anton'; c.lineWidth = 16; c.strokeStyle = '#111'; c.strokeText('FOLGE 2 KOMMT', W / 2, 1180); c.fillStyle = '#ff8a1f'; c.fillText('FOLGE 2 KOMMT', W / 2, 1180);
    c.font = '800 46px Montserrat'; c.lineWidth = 11;
    for (const [i, s] of ['SCHREIB DEINE THEORIE', 'IN DIE KOMMENTARE'].entries()) { c.strokeText(s, W / 2, 1330 + i * 64); c.fillStyle = '#fff'; c.fillText(s, W / 2, 1330 + i * 64); }
    c.restore();
  } };
});

// ------------------------------------------------------------------ Bild zusammensetzen
function badgeText(t) {
  if (t < 2.65 || t >= 86.55) return null;
  if (t >= 33.4 && t < 36.7) { const m = Math.round(lerp(9 * 60 + 10, 16 * 60 + 50, (t - 33.4) / 3.3)); return `TAG 1 · ${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }
  if (t < 33.4) return 'TAG 1 · 06:12';
  if (t < 50.7) return 'TAG 1 · 17:05';
  if (t < 73.05) return 'TAG 1 · 22:40';
  return 'TAG 2 · 05:48';
}
export function render(ctx, t) {
  reset(ctx); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.s, d = Math.min(sh.e, duration) - sh.s;
  ctx.save(); const o = sh.draw(ctx, lt, d, clamp(lt / d), t) || {}; ctx.restore();
  post(ctx, t, o);
  if (t > 18.3 && t < 18.75) glitch(ctx, t, 1 - (t - 18.3) / 0.45);
  if (t > 85.95 && t < 86.55) glitch(ctx, t, (t - 85.95) / 0.6);
  seriesHeader(ctx, 1, Math.min(smooth(0.2, 0.6, t), 1 - smooth(2.3, 2.65, t)));
  const bt = badgeText(t); if (bt) infoBadge(ctx, bt, 1);
  drawSubs(ctx, t, CHUNKS);
}

// ------------------------------------------------------------------ Sonderbilder: Figurenblatt & Cover
export const special = {
  sheet: { w: 2600, h: 1600, draw(ctx) {
    reset(ctx); ctx.fillStyle = '#efe8d6'; ctx.fillRect(0, 0, 2600, 1600);
    ctx.fillStyle = '#22170f'; ctx.font = '400 84px Anton'; ctx.fillText('GRENZWALD – FIGURENBLATT: DU (NUMMER 07)', 60, 110);
    ctx.font = '800 32px Montserrat';
    const lab = (s, x, y) => { ctx.fillStyle = '#22170f'; ctx.textAlign = 'center'; ctx.fillText(s, x, y); ctx.textAlign = 'left'; };
    const fig = (x, o) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, x, 960); drawFigure(ctx, Object.assign({}, HL, o)); ctx.restore(); };
    fig(240, { head: { expr: 'neutral' } }); lab('vorne', 240, 1040);
    fig(580, { view: 'back' }); lab('hinten (Rucksack)', 580, 1040);
    fig(910, { view: 'side', ...walkPose(0.8) }); lab('Seite / Laufen', 910, 1040);
    fig(1230, { sit: true, pack: false, armL: [0.5, -1.7], armR: [-0.5, 1.7], head: { expr: 'scared' } }); lab('sitzend', 1230, 1040);
    const heads = ['neutral', 'confused', 'worried', 'scared', 'shock', 'determined'];
    heads.forEach((h, i) => { ctx.save(); ctx.setTransform(0.72, 0, 0, 0.72, 1540 + (i % 3) * 215, 300 + Math.floor(i / 3) * 290); drawHead(ctx, { expr: h, stubble: 0.18 }); ctx.restore(); lab(h, 1540 + (i % 3) * 215, 450 + Math.floor(i / 3) * 290); });
    ctx.save(); ctx.translate(2340, 420); Wd.wristClose(ctx, 0, 0, 0.32, { rot: Math.PI / 2 }); ctx.restore(); lab('Armband „07“ links', 2340, 620);
    ctx.save(); packBody(ctx, 2340, 720, 0.9); ctx.restore(); lab('roter Rucksack', 2340, 960);
    const sw = [['Hoodie', HERO.top], ['Schatten', HERO.topSh], ['Haare', HERO.hair], ['Haut', HERO.skin], ['Jeans', HERO.pants], ['Sneaker', HERO.shoe], ['Rucksack', PACK.col], ['Armband', BAND.col]];
    ctx.font = '700 30px Montserrat';
    sw.forEach(([n, c], i) => { ctx.fillStyle = c; ctx.fillRect(80 + i * 310, 1150, 90, 90); ctx.strokeStyle = '#22170f'; ctx.lineWidth = 4; ctx.strokeRect(80 + i * 310, 1150, 90, 90); ctx.fillStyle = '#22170f'; ctx.fillText(n, 80 + i * 310, 1285); ctx.fillText(c, 80 + i * 310, 1325); });
    ctx.font = '600 30px Montserrat';
    ctx.fillText('Regeln: braune, abstehende Haare (17 feste Spitzen) · gelber Hoodie mit Kordeln & Bauchtasche · dunkelblaue Jeans · weiße Sneaker', 80, 1430);
    ctx.fillText('Armband „07“ immer am LINKEN Handgelenk · roter Rucksack · ab Folge 3 Verband am linken Unterarm · Bartschatten wächst langsam', 80, 1478);
  } },
  welt: { w: 2600, h: 1900, draw(ctx) {
    reset(ctx); ctx.fillStyle = '#efe8d6'; ctx.fillRect(0, 0, 2600, 1600);
    ctx.fillStyle = '#22170f'; ctx.font = '400 84px Anton'; ctx.fillText('GRENZWALD – WELT & LUMEN', 60, 110);
    ctx.font = '800 32px Montserrat';
    const lab = (s, x, y) => { ctx.fillStyle = '#22170f'; ctx.textAlign = 'center'; ctx.fillText(s, x, y); ctx.textAlign = 'left'; };
    ctx.save(); ctx.beginPath(); ctx.rect(60, 160, 760, 1000); ctx.clip(); ctx.translate(440, 1000); ctx.scale(0.42, 0.42); Wd.forest(ctx, 2, -200, { seed: 3 }); Wd.tree(ctx, -650, 0, 260, { seed: 3 }); Wd.fern(ctx, 300, 200, 300, 0); ctx.restore(); lab('Wald (Tag)', 440, 1210);
    ctx.save(); ctx.translate(1180, 520); Wd.drone(ctx, 0, 0, 1.1, 0.3); ctx.restore(); lab('LUMEN-Drohne (ein rotes Auge)', 1180, 760);
    ctx.save(); ctx.translate(1180, 1000); Wd.lumenLogo(ctx, 0, 0, 120); ctx.restore(); lab('LUMEN-Logo', 1180, 1180);
    ctx.save(); ctx.translate(1850, 1150); ctx.scale(0.75, 0.75); Wd.sign(ctx, 0, 0, 1); ctx.restore(); lab('Schild (steht INNEN)', 1850, 1210);
    ctx.save(); ctx.beginPath(); ctx.rect(2200, 160, 360, 1000); ctx.clip(); ctx.translate(2380, 660); Wd.carving(ctx, 0, 0, 360, 1000, [['TRAU', 1, 70, -260], ['NIEMANDEM.', 1, 54, -190], ['FOLGE DEM', 1, 54, -90], ['FLUSS.', 1, 70, -20], ['– 7', 1, 110, 140]]); ctx.restore(); lab('Botschaft (deine Schrift)', 2380, 1210);
    ctx.save(); ctx.translate(0, 0); Wd.fence(ctx, 80, 2520, 1800, 220, { step: 300 }); ctx.restore(); lab('Grenzzaun mit Stacheldraht', 1300, 1860);
    ctx.save(); [[200, 1360, 0.5, (c) => Wd.bottle(c, 0, 0, 0.5)], [420, 1360, 0.5, (c) => Wd.bar(c, 0, 0, 0.5)], [620, 1360, 0, (c) => Wd.lighter(c, 0, 0, 0.5)], [840, 1360, 0, (c) => Wd.rope(c, 0, 0, 0.45)], [1080, 1360, 0, (c) => Wd.phone(c, 0, 0, 0.3)]].forEach(([x, y, r, f]) => { ctx.save(); ctx.translate(x, y); f(ctx); ctx.restore(); }); ctx.restore(); lab('Startausrüstung: Wasser · 2 Riegel · Feuerzeug · Seil · kaputtes Handy', 640, 1495);
  } },
  cover: { draw(ctx) {
    reset(ctx); ctx.save();
    cam(ctx, 0, -560, 1.05, 0, 3, 0);
    Wd.forest(ctx, 3, -160, { seed: 13, fog: 1.4 });
    Wd.fence(ctx, -2600, 2600, -150, 600);
    Wd.sign(ctx, 330, -60, 0.62);
    Wd.tree(ctx, -720, 200, 300, { seed: 4 });
    drawFigure(ctx, { x: -150, y: 260, scale: 1.15, ...HL, armL: [0.5, -0.4], armR: [-0.3, 0.3], head: { expr: 'scared', turn: 0.5, look: [1, -0.2] } });
    Wd.drone(ctx, -380, -880, 0.55, 3);
    Wd.fern(ctx, 420, 520, 320, 0); Wd.fern(ctx, -520, 560, 300, 0);
    ctx.restore();
    post(ctx, 3, { grade: G.late, vignette: 0.6, after: (c) => { recam(c); Wd.droneGlow(c, -380, -880, 0.55); } });
    reset(ctx); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '400 200px Anton'; ctx.lineWidth = 30; ctx.strokeStyle = '#111';
    ctx.save(); ctx.translate(W / 2, 330); ctx.rotate(-0.03);
    ctx.strokeText('GRENZWALD', 0, 0); ctx.fillStyle = '#fff'; ctx.fillText('GRENZWALD', 0, 0);
    ctx.font = '900 64px Montserrat'; ctx.lineWidth = 16; ctx.strokeText('FOLGE 1', 0, 150); ctx.fillStyle = '#ff8a1f'; ctx.fillText('FOLGE 1', 0, 150);
    ctx.restore();
    ctx.font = '400 130px Anton'; ctx.lineWidth = 24; ctx.strokeText('DU BIST', W / 2, 1420); ctx.strokeText('NUMMER 7', W / 2, 1560);
    ctx.fillStyle = '#fff'; ctx.fillText('DU BIST', W / 2, 1420); ctx.fillStyle = '#ffd21f'; ctx.fillText('NUMMER 7', W / 2, 1560);
  } },
};

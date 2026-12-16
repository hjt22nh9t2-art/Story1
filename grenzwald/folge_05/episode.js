// GRENZWALD – Folge 5 „Der Nebel“ (FINALE). Direkt nach Folge 4 (Tag 2, ~10:06, am aufgegrabenen Grab, Sirene, „Phase zwei in zehn Minuten“).
// Der Nebel, der Handschuh „MIA“, Mia als Wächterin am Tor, Flucht aus dem Grenzwald.
import { W, H, camera, reset, post, ease, lerp, clamp, smooth, hash, glow, ellipse, blob, fillStroke, tube, LINE,
  buildChunks, drawSubs, infoBadge, seriesHeader, addKeys } from '../lib/core.js';
import { drawFigure, drawHead, HERO, LENA, MIA, GUARD, walkPose, blinkAt } from '../lib/hero.js';
import { drawDog, dogHeadOffset } from '../lib/kompass.js';
import * as E from '../lib/env.js';
import * as Wd from '../lib/wald.js';
import { G, cam, recam, floorClose, hand, glitch } from '../lib/helfer.js';

const EP = 'folge_05';
let TIM, CHUNKS, NEB;
export let duration = 90.33;
export async function init() {
  TIM = await (await fetch(`./${EP}/timing.json`)).json();
  duration = TIM.dauer;
  addKeys(['10', 'minuten', 'vergisst', 'wald', 'alles', 'dich', 'westen', 'weiße', 'wand', 'nebel', 'atmet', 'drei', 'tage', 'warum', 'hochsitz', 'kompass', 'unten', 'hund', 'weg',
    'tuch', 'mund', 'verschluckt', '20', 'maul', 'lila', 'handschuh', 'mia', 'schwester', 'ihretwegen', 'freiwillig', 'zaun', 'tor', 'wächter', 'klein', 'foto', 'zögert', 'maske',
    'rote', 'zöpfe', 'leere', 'augen', 'nicht', 'bruder', 'weint', 'lacht', 'abzeichen', 'öffnet', 'armbänder', 'hinaus', 'sonne', 'straße', 'freiheit', 'sieben']);
  NEB = TIM.neben.map((n) => ({ s: n.start, e: n.woerter[n.woerter.length - 1].e, f: n.datei }));
  CHUNKS = buildChunks([...TIM.woerter, ...TIM.neben.flatMap((n) => n.woerter)].sort((a, b) => a.s - b.s));
}
const talkOf = (key) => (T) => { for (const n of NEB || []) if (n.f.includes(key) && T > n.s && T < n.e) return Math.abs(Math.sin(T * 11)) * 0.45; return 0; };
const lenaTalk = talkOf('lena'), miaTalk = talkOf('mia');

// Kontinuität: Verband links (stark durchgeblutet), Saum eingerissen, eine Kordel fehlt, Schmutz 0,65, Bart 0,25
const HB = { pack: true, band: true, bandage: true, bandageBlood: 0.8, cord: false, torn: true, dirt: 0.65, stubble: 0.25 };
const FREE = { ...HB, band: false }; // nach dem Aufschneiden des Armbands
const LE = { char: LENA, band: true };
const LEFREE = { char: LENA, band: false };
const PURPLE = '#7b4fa0';
const MG = { char: GUARD, gloveL: PURPLE, scale: 0.86 };                 // Mia als Wächterin (maskiert, ein lila Handschuh)
const MU = { char: GUARD, headChar: MIA, gloveL: PURPLE, scale: 0.86 };  // Mia ohne Maske
const EMPTY = { pupil: 0.3, brows: 0, mouth: 'neutral' };                // leere Augen
const bowHeld = (c) => { c.rotate(0.1); Wd.bow(c, 0, 0, 0.55, 0, { draw: 0 }); };
const stick = (c) => { c.rotate(-0.15); Wd.glowStick(c, 0, 20, 0.55, 0, { on: 1 }); };
const maskHeld = (c) => { c.rotate(0.4); ellipse(c, 0, -60, 70, 92); fillStroke(c, '#f1f0ea', 6); };
const photoHeld = (c) => { c.rotate(-0.1); Wd.photo(c, 0, -110, 0.34, 0, { draw: (cc) => photoScene(cc, 1) }); };
const MEM = [['multiply', '#f0c890', 0.35], ['screen', '#40301a', 0.15]]; // Erinnerung: warm, golden
const SUN = [['multiply', '#ffe2a8', 0.25], ['screen', '#3a2a10', 0.12]];  // draußen: Sonne

function graveSite(ctx, T, o = {}) {
  Wd.forest(ctx, T, -300, { seed: 61, fog: o.fog ?? 1.3 });
  Wd.ground(ctx, T, -300, { seed: 61 });
  Wd.birch(ctx, -420, -60, 120, { seed: 3 }); Wd.birch(ctx, 430, -40, 110, { seed: 8 });
  Wd.grave(ctx, 0, 200, 1, { dig: 0.8, pack: true });
}
function hideSite(ctx, T, o = {}) {
  Wd.forest(ctx, T, 300, { seed: 81, fog: o.haze ?? 1.2 });
  Wd.ground(ctx, T, 300, { seed: 81 });
  for (const [x, w, s] of [[-900, 200, 3], [950, 240, 9], [-1500, 260, 5], [1500, 230, 6]]) Wd.tree(ctx, x, 380, w, { seed: s });
  Wd.hochsitz(ctx, o.hx ?? 120, 420, 1, { inside: o.inside });
  if (o.fog) Wd.fogWall(ctx, T, -3000, 3000, 520, o.fog, o.fa ?? 1, { seed: 4 });
}
const inHide = (exprU, exprL, extra = {}) => (c) => {
  drawFigure(c, { x: -110, y: -900, shadow: false, scale: 0.85, ...HB, head: { expr: exprU, cloth: extra.cloth, look: extra.lookU || [0, 0] } });
  drawFigure(c, { ...LE, x: 125, y: -900, shadow: false, scale: 0.85, holding: { R: bowHeld }, head: { expr: exprL, cloth: extra.cloth, look: extra.lookL || [0, 0], talk: extra.talk || 0 } });
};
// Zaun mit Tor; hinter dem Zaun: draußen (hell)
function fenceSite(ctx, T, o = {}) {
  Wd.forest(ctx, T, -200, { seed: 91, fog: 1.0 });
  Wd.ground(ctx, T, -200, { seed: 91 });
  if (o.fogBehind) Wd.fogWall(ctx, T, -3000, 3000, -150, o.fogBehind, 0.9, { seed: 8 });
  Wd.fence(ctx, -2600, -390, 120, 1000, {}); Wd.fence(ctx, 390, 2600, 120, 1000, {});
  Wd.gate(ctx, 0, 140, 1, { open: o.open || 0, ok: o.ok });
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
function dogGlove(ctx, o, gs = 0.22) {
  drawDog(ctx, o);
  const hp = dogHeadOffset(o.pose || 'stand', o), s = o.scale || 1, f = o.flip ? -1 : 1;
  Wd.glove(ctx, (o.x || 0) + f * s * (hp[0] + 62), (o.y || 0) + s * (hp[1] + 52), gs * s, f * 1.25, { wet: true });
}
function planks(ctx, col = '#5a4a38') {
  ctx.fillStyle = col; ctx.fillRect(-1400, -1800, 2800, 3600);
  ctx.strokeStyle = 'rgba(30,20,12,0.4)'; ctx.lineWidth = 6; for (let i = -6; i < 7; i++) { ctx.beginPath(); ctx.moveTo(-1400, i * 260); ctx.lineTo(1400, i * 260); ctx.stroke(); }
}
// Draußen: Himmel, Felder, Straße
function outside(ctx, T, o = {}) {
  const hy = o.hy ?? -250;
  E.sky(ctx, 'day', T, { horizon: hy }); E.sun(ctx, o.sx ?? 380, o.sy ?? -1250, 170); E.clouds(ctx, T, hy - 1300, {});
  ctx.fillStyle = '#8cc26a'; ctx.fillRect(-3000, hy, 6000, 4000);
  ctx.fillStyle = '#7ab05a'; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.ellipse(-2400 + i * 700, hy + 10, 520, 90, 0, Math.PI, 0); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-40, hy); ctx.lineTo(40, hy); ctx.lineTo(700, 2600); ctx.lineTo(-700, 2600); ctx.closePath(); fillStroke(ctx, '#6f7276', 5);
  ctx.strokeStyle = '#f4f1e6'; for (let i = 0; i < 12; i++) { const a = i / 12, b = (i + 0.5) / 12; ctx.lineWidth = lerp(3, 26, a); ctx.beginPath(); ctx.moveTo(0, lerp(hy, 2600, a * a)); ctx.lineTo(0, lerp(hy, 2600, b * b)); ctx.stroke(); }
}

// ------------------------------------------------------------------ Einstellungen
const SHOTS = [];
const S = (s, e, draw) => SHOTS.push({ s, e, draw });

// 1 – HOOK: Countdown am Mast
S(0, 1.5, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -60, lerp(1.5, 1.65, u), 0, T, 0.5);
  Wd.forest(ctx, T, 1200, { seed: 70, fog: 1.6 });
  Wd.speaker(ctx, 0, 0, 1.6, T, { lamp: 1 });
  return { grade: G.day.concat([['multiply', '#b8a0a0', 0.35]]), vignette: 0.75, red: 0.12 + 0.08 * Math.sin(T * 9), black: 1 - smooth(0, 0.2, lt), after: (c) => {
    reset(c); const sec = Math.max(0, 600 - Math.floor(T * 1.5)); const txt = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '400 190px Anton'; c.lineWidth = 26; c.strokeStyle = '#111'; c.strokeText(txt, W / 2, 1060); c.fillStyle = '#ff5b4d'; c.fillText(txt, W / 2, 1060); c.restore();
  } };
});
// 2 – „Dann vergisst dieser Wald alles. Auch dich.“
S(1.5, 4.8, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -600, lerp(2.4, 2.65, u), 0, T, 0.3);
  graveSite(ctx, T, { fog: 1.2 });
  drawFigure(ctx, { x: 0, y: 40, ...HB, head: { expr: 'scared', look: [0.5, -0.2], blink: blinkAt(lt) } });
  recam(ctx); for (const sg of [-1, 1]) Wd.fogBand(ctx, T * 4, -560, 200, 0.35 * u, { x0: sg < 0 ? -900 : 300, y0: -1200, x1: sg < 0 ? -300 : 900, y1: 200 });
  return { grade: G.day.concat([['multiply', '#b0b8c0', 0.3]]), vignette: 0.75 };
});
// 3 – „Im Westen wächst eine weiße Wand: Nebel.“
S(4.8, 7.9, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -500, lerp(1.0, 1.08, u), 0, T, 0.3);
  Wd.forest(ctx, T, -200, { seed: 82, fog: 0.8 });
  Wd.fogWall(ctx, T, -2600, 2600, -150, lerp(150, 650, ease.inOut(smooth(0, 3.0, lt))), 0.95, { seed: 2 });
  for (const [x, w, s] of [[-400, 150, 4], [420, 170, 6]]) Wd.tree(ctx, x, 120, w, { seed: s });
  Wd.ground(ctx, T, 120, { seed: 82 });
  drawFigure(ctx, { ...LE, x: 280, y: 760, scale: 1.2, view: 'back', armL: [0.2, 0], armR: [-0.3, 0], holding: { R: bowHeld } });
  drawFigure(ctx, { x: -300, y: 780, scale: 1.25, ...HB, view: 'back' });
  return { grade: G.day.concat([['multiply', '#b8c0c4', 0.3]]), vignette: 0.6 };
});
// 4 – „Er rollt heran.“
S(7.9, 9.15, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -300, lerp(1.05, 1.15, u), 0, T, 0.3);
  Wd.forest(ctx, T, -100, { seed: 83, fog: 0.9 }); Wd.ground(ctx, T, -100, { seed: 83 });
  for (const [x, w, s, y] of [[-560, 180, 2, 0], [520, 200, 7, 40], [-150, 160, 9, -60]]) Wd.tree(ctx, x, y, w, { seed: s });
  Wd.fogWall(ctx, T * 2, -2600, 2600, lerp(-100, 400, ease.in(u)), lerp(550, 850, u), 1, { seed: 6 });
  Wd.fern(ctx, -380, 700, 260, T); Wd.fern(ctx, 420, 760, 280, T);
  return { grade: G.day.concat([['multiply', '#b8c0c4', 0.3]]), vignette: 0.6 };
});
// 5 – Lena: „Der Nebel. Wer ihn atmet, vergisst.“
S(9.15, 12.7, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.3);
  ctx.fillStyle = '#3a5040'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.forest(ctx, T, 900, { seed: 62, fog: 1.8 });
  Wd.fogWall(ctx, T, -1400, 1400, 1800, 900, 0.7, { seed: 1 });
  ctx.save(); ctx.translate(30, -60); const z = lerp(4.0, 4.4, u); ctx.scale(z, z); drawHead(ctx, { char: LENA, expr: 'worried', look: [-0.6, 0], turn: -0.2, talk: lenaTalk(T), blink: blinkAt(lt + 1) }); ctx.restore();
  return { grade: G.day.concat([['multiply', '#a8b4b8', 0.35]]), vignette: 0.75 };
});
// 6 – „Drei Tage fehlen dir.“
S(12.7, 14.2, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, lerp(2.4, 2.6, u), 0, T, 0.3);
  Wd.forest(ctx, T, -150, { seed: 61, fog: 1.5 });
  drawFigure(ctx, { x: 0, y: 40, ...HB, head: { expr: 'worried', look: [0, 0.3], blink: blinkAt(lt + 0.4) } });
  return { grade: G.day.concat([['multiply', '#a8b0bc', 0.35]]), vignette: 0.75, flash: lt > 0.6 && lt < 0.75 ? 0.35 : 0, after: (c) => { if (lt > 0.6 && lt < 1.3) glitch(c, T, 0.4); } };
});
// 7 – „Jetzt weißt du, warum.“
S(14.2, 16.3, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.4);
  ctx.fillStyle = '#3a5040'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.forest(ctx, T, 900, { seed: 64, fog: 1.8 });
  ctx.save(); ctx.translate(0, 20); const z = lerp(3.6, 4.3, ease.inOut(u)); ctx.scale(z, z); drawHead(ctx, { expr: 'shock', stubble: 0.25, dirt: 0.65, blink: 0 }); ctx.restore();
  return { grade: G.day.concat([['multiply', '#a8b0bc', 0.35]]), vignette: 0.8 };
});
// 8 – „Ihr rennt zu einem Hochsitz.“
S(16.3, 18.0, (ctx, lt, d, u, T) => {
  cam(ctx, 120, -350, 0.82, 0, T, 0.6);
  hideSite(ctx, T, {});
  const k = smooth(0, 1.7, lt);
  drawFigure(ctx, { ...LE, x: lerp(-450, 40, k), y: 430, scale: 0.7, view: 'side', ...walkPose(lt * 11, 1.2), holding: { R: bowHeld } });
  drawFigure(ctx, { x: lerp(-650, -160, k), y: 440, scale: 0.7, view: 'side', ...HB, ...walkPose(lt * 11 + 1.5, 1.2), head: { expr: 'scared' } });
  drawDog(ctx, { x: lerp(-850, -360, k), y: 450, scale: 0.4, pose: 'stand', walk: lt * 10, limp: 1, mouth: 'pant', ear: 0.4 });
  Wd.fogWall(ctx, T * 2, -3200, -1100 + lt * 150, 600, 1500, 1, { seed: 7 });
  return { grade: G.day, vignette: 0.6 };
});
// 9 – „Kompass bleibt unten.“
S(18.0, 19.6, (ctx, lt, d, u, T) => {
  cam(ctx, 40, 0, lerp(1.5, 1.6, u), 0, T, 0.4);
  Wd.forest(ctx, T, -700, { seed: 87, fog: 1.5 }); Wd.ground(ctx, T, -500, { seed: 87 });
  for (const lx of [-170, 170]) tube(ctx, [[lx * 1.2, 300], [lx, -2600]], 30, '#9c7550', 6);
  for (let i = 0; i < 7; i++) { const yy = 200 - i * 380; ctx.beginPath(); ctx.moveTo(-200, yy); ctx.lineTo(200, yy); ctx.lineWidth = 34; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 22; ctx.strokeStyle = '#9c7550'; ctx.stroke(); }
  drawDog(ctx, { x: 120, y: 330, scale: 0.9, pose: 'sit', flip: true, mouth: lt > 0.3 && lt < 1.1 ? 'open' : 'closed', eye: 'sad', ear: 0.3, head: { rot: -0.5, dy: -20 }, tail: -0.3 });
  return { grade: G.day, vignette: 0.65 };
});
// 10 – Lena: „Er ist ein Hund. Er riecht den Weg raus. Tuch vor den Mund!“
S(19.6, 23.95, (ctx, lt, d, u, T) => {
  cam(ctx, 130, -820, lerp(1.9, 2.0, u), 0, T, 0.3);
  const cl = smooth(3.2, 3.8, lt);
  hideSite(ctx, T, { fog: lerp(0, 120, u), fa: 0.8, inside: (c) => {
    drawFigure(c, { x: -110, y: -900, shadow: false, scale: 0.85, ...HB, head: { expr: 'worried', turn: 0.4, look: [0.8, 0], cloth: cl > 0.9, blink: blinkAt(lt) } });
    drawFigure(c, { ...LE, x: 125, y: -900, shadow: false, scale: 0.85, armL: [lerp(0.3, 0.9, cl), lerp(0, 2.2, cl)], armR: [-0.3, -0.2], holding: { R: bowHeld },
      head: { expr: 'determined', turn: -0.4, look: [-0.8, 0], talk: lenaTalk(T), cloth: cl > 0.9, blink: blinkAt(lt + 1) } });
  } });
  return { grade: G.day.concat([['multiply', '#b8c0c4', 0.25]]), vignette: 0.65 };
});
// 11 – „Dann verschluckt der Nebel alles.“
S(23.95, 25.8, (ctx, lt, d, u, T) => {
  cam(ctx, 120, -700, 0.75, 0, T, 0.6);
  hideSite(ctx, T, { fog: lerp(500, 1350, ease.out(u)), inside: inHide('scared', 'scared', { cloth: true }) });
  return { grade: G.day.concat([['multiply', '#c0c8cc', 0.3]]), vignette: 0.6 };
});
// 12 – „Auch Kompass.“ (Blick von oben)
S(25.8, 28.2, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.3);
  floorClose(ctx, 88, undefined, { leaves: 50 });
  for (const [x, y, r] of [[-560, -820, 200], [600, -500, 240], [-640, 640, 220], [560, 820, 200]]) { ellipse(ctx, x, y, r, r); fillStroke(ctx, '#2f5a32', 6); ellipse(ctx, x - r * 0.2, y - r * 0.2, r * 0.6, r * 0.6); ctx.fillStyle = '#3f7040'; ctx.fill(); }
  for (const lx of [-120, 120]) tube(ctx, [[lx, 1400], [lx * 0.6, 200]], 30, '#9c7550', 5);
  ctx.save(); ctx.translate(-40, 260); ctx.rotate(-0.3); drawDog(ctx, { x: 0, y: 0, scale: 0.45, pose: 'sit', ear: 0.6, eye: 'sad', head: { rot: -0.6 } }); ctx.restore();
  Wd.whiteout(ctx, T, lerp(0.0, 0.97, ease.inOut(smooth(0.1, 2.0, lt))));
  return { grade: G.day.concat([['multiply', '#c0c8cc', 0.25]]), vignette: 0.6 };
});
// 13 – „20 Minuten später zieht er weiter.“
S(28.2, 30.3, (ctx, lt, d, u, T) => {
  cam(ctx, 120, -700, lerp(0.78, 0.82, u), 0, T, 0.2);
  hideSite(ctx, T, { fog: lerp(1600, 200, ease.inOut(u)), fa: lerp(1, 0.6, u), inside: inHide('tired', 'tired', { cloth: true }) });
  return { grade: G.day.concat([['multiply', '#b8c4c8', 0.3]]), vignette: 0.6, flash: (1 - smooth(0, 0.3, lt)) * 0.6 };
});
// 14 – „Unten sitzt Kompass.“
S(30.3, 31.85, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.2);
  floorClose(ctx, 88, undefined, { leaves: 50 });
  for (const lx of [-120, 120]) tube(ctx, [[lx, 1400], [lx * 0.6, 200]], 30, '#9c7550', 5);
  Wd.fogBand(ctx, T * 2, 600, 400, 0.35);
  const z = lerp(1.1, 1.4, ease.inOut(u)); ctx.save(); ctx.translate(-40, 260); ctx.scale(z, z); ctx.rotate(-0.3);
  dogGlove(ctx, { x: 0, y: 0, scale: 0.45, pose: 'sit', ear: 1, head: { rot: -0.6 }, tail: Math.sin(T * 14) * 0.5 }); ctx.restore();
  return { grade: G.day, vignette: 0.6 };
});
// 15 – „Im Maul: ein kleiner, lila Handschuh.“
S(31.85, 34.95, (ctx, lt, d, u, T) => {
  const hp = dogHeadOffset('sit', { head: { rot: -0.1 } });
  cam(ctx, hp[0], 160 + hp[1], lerp(2.6, 3.1, ease.inOut(u)), 0, T, 0.3);
  Wd.forest(ctx, T, -900, { seed: 89, fog: 1.6 }); Wd.ground(ctx, T, -400, { seed: 89 });
  dogGlove(ctx, { x: 0, y: 160, pose: 'sit', ear: 1, eye: 'open', tail: Math.sin(T * 10) * 0.4, head: { rot: -0.1 } });
  return { grade: G.day, vignette: 0.6 };
});
// 16 – „Darauf, mit gelbem Faden: MIA.“
S(34.95, 37.85, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, lerp(1, 1.12, u), 0, T, 0.2);
  planks(ctx);
  hand(ctx, -40, 380, 2.2, { rot: 0.1, band: true, bandage: true, bandageBlood: 0.8 });
  Wd.glove(ctx, 0, -40, 2.4, -0.08, { wet: true });
  const hl = smooth(37.0, 37.3, T);
  return { grade: G.day, vignette: 0.7, after: (c) => { if (hl > 0) { recam(c); glow(c, 0, -20, 420, `rgba(255,220,80,${0.25 * hl})`); } } };
});
// 17 – „Und plötzlich ist alles wieder da.“
S(37.85, 40.0, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.3);
  ctx.fillStyle = '#4a6a52'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.forest(ctx, T, 900, { seed: 64, fog: 1.4 });
  ctx.save(); ctx.translate(0, -20); const z = lerp(4.2, 4.8, ease.inOut(u)); ctx.scale(z, z); drawHead(ctx, { expr: 'shock', stubble: 0.25, dirt: 0.65, tears: lt > 0.9, t: T, look: [0, 0.2], blink: 0 }); ctx.restore();
  return { grade: G.day, vignette: 0.75, flash: smooth(1.6, 2.15, lt) * 0.9 };
});
// 18 – Erinnerung: „Mia. Deine kleine Schwester.“
S(40.0, 43.1, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -520, lerp(2.0, 2.2, u), 0, T, 0.2);
  E.sky(ctx, 'day', T); E.sun(ctx, 300, -1300, 160);
  ctx.fillStyle = '#7ab05a'; ctx.fillRect(-1600, -200, 3200, 2000);
  E.grass(ctx, -1600, 1600, -190, T);
  const tw = Math.sin(lt * 3) * 0.15;
  drawFigure(ctx, { char: MIA, x: 0, y: 40, armL: [0.6 + tw, -0.6], armR: [-0.6 - tw, 0.6], head: { expr: 'joy', turn: Math.sin(lt * 2) * 0.3, tilt: tw } });
  return { grade: MEM, vignette: 0.85, flash: (1 - smooth(0, 0.4, lt)) * 0.9 };
});
// 19 – „Du bist ihretwegen hier. Freiwillig.“ (das Foto bekommt sein Gesicht zurück)
S(43.1, 45.8, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -44, lerp(1.0, 1.08, u), 0, T, 0.2);
  ctx.fillStyle = '#3a2a1c'; ctx.fillRect(-3000, -3000, 6000, 6000);
  Wd.photo(ctx, 0, 0, 4.4, 0, { draw: (c) => photoScene(c, 1 - smooth(0.2, 1.4, lt)) });
  return { grade: MEM, vignette: 0.8 };
});
// 20 – „Kompass rennt los. Bis zum Zaun.“
S(45.8, 48.8, (ctx, lt, d, u, T) => {
  const px = lt * 800;
  cam(ctx, 0, -320, 1.1, 0, T, 0.8);
  Wd.forest(ctx, T, -150, { seed: 85, px, fog: 1.0 }); Wd.ground(ctx, T, -150, { seed: 85 });
  for (let i = -2; i < 5; i++) { const x = i * 700 - (px * 1.3 % 700); Wd.tree(ctx, x, 10, 150 + hash(i + 3) * 80, { seed: i + 40 }); }
  drawDog(ctx, { x: 420, y: 300, scale: 0.5, pose: 'stand', walk: lt * 14, mouth: 'pant', ear: 1, tail: 0.4 });
  drawFigure(ctx, { x: 90, y: 280, scale: 0.85, view: 'side', ...HB, ...walkPose(lt * 11 + 1.5, 1.2), head: { expr: 'determined' } });
  drawFigure(ctx, { ...LE, x: -260, y: 270, scale: 0.85, view: 'side', ...walkPose(lt * 11, 1.2), holding: { R: bowHeld }, head: { expr: 'effort' } });
  return { grade: G.day, vignette: 0.6 };
});
// 21 – „Vor dem Tor steht ein Wächter. Klein.“
S(48.8, 51.7, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -520, lerp(0.95, 1.05, u), 0, T, 0.3);
  fenceSite(ctx, T);
  drawFigure(ctx, { ...MG, x: 0, y: 260, armL: [0.25, 0], armR: [-0.4, -0.3], holding: { R: stick } });
  drawFigure(ctx, { x: -360, y: 820, scale: 1.2, ...HB, view: 'back' });
  drawFigure(ctx, { ...LE, x: 380, y: 800, scale: 1.15, view: 'back', holding: { R: bowHeld } });
  drawDog(ctx, { x: -60, y: 860, scale: 0.6, pose: 'sit', flip: false, ear: 1, tail: Math.sin(T * 10) * 0.5 });
  return { grade: G.day.concat([['multiply', '#b8c0c4', 0.2]]), vignette: 0.6 };
});
// 22 – „An einer Hand: ein lila Handschuh.“
S(51.7, 54.1, (ctx, lt, d, u, T) => {
  cam(ctx, 90, -60, lerp(2.4, 2.8, ease.inOut(u)), 0, T, 0.3);
  fenceSite(ctx, T);
  drawFigure(ctx, { ...MG, x: 0, y: 260, armL: [0.25, 0], armR: [-0.4, -0.3], holding: { R: stick } });
  return { grade: G.day.concat([['multiply', '#b8c0c4', 0.2]]), vignette: 0.7 };
});
// 23 – „Du hebst das Foto.“
S(54.1, 55.6, (ctx, lt, d, u, T) => {
  const k = ease.out(smooth(0.1, 0.7, lt));
  cam(ctx, 0, -540, 2.0, 0, T, 0.3);
  Wd.forest(ctx, T, -150, { seed: 91, fog: 1.2 });
  drawFigure(ctx, { x: 0, y: 40, ...HB, armL: [0.2, 0], armR: [lerp(-0.3, -2.2, k), lerp(0, 0.9, k)], holding: { R: k > 0.3 ? photoHeld : null }, head: { expr: 'worried', blink: blinkAt(lt) } });
  return { grade: G.day, vignette: 0.65 };
});
// 24 – „Der Wächter zögert.“
S(55.6, 57.1, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -230, lerp(2.3, 2.45, u), 0, T, 0.3);
  fenceSite(ctx, T);
  drawFigure(ctx, { ...MG, x: 0, y: 260, armL: [0.25, 0], armR: [lerp(-0.4, -0.1, u), lerp(-0.3, 0.2, u)], holding: { R: stick }, head: { look: [0, lerp(0, 0.6, u)], tilt: 0.15 * Math.sin(lt * 2) } });
  return { grade: G.day.concat([['multiply', '#b8c0c4', 0.2]]), vignette: 0.7 };
});
// 25 – „Dann nimmt er die Maske ab.“
S(57.1, 58.5, (ctx, lt, d, u, T) => {
  const off = lt > 0.85;
  cam(ctx, 0, -230, 2.45, 0, T, 0.3);
  fenceSite(ctx, T);
  const up = smooth(0.2, 0.8, lt);
  drawFigure(ctx, { ...(off ? MU : MG), x: 0, y: 260, armL: off ? [0.25, 0] : [lerp(0.25, 2.8, up), lerp(0, 0.6, up)], armR: off ? [-0.6, 0.4] : [lerp(-0.4, -2.8, up), lerp(0, -0.6, up)],
    holding: { R: off ? maskHeld : null }, head: off ? { expr: 'neutral', e: EMPTY } : {} });
  return { grade: G.day.concat([['multiply', '#b8c0c4', 0.2]]), vignette: 0.7, flash: lt > 0.85 && lt < 1.0 ? 0.3 : 0 };
});
// 26 – „Rote Zöpfe. Leere Augen.“
S(58.5, 60.85, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.2);
  ctx.fillStyle = '#4a5a52'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.forest(ctx, T, 900, { seed: 92, fog: 1.6 });
  ctx.save(); ctx.translate(0, -20); const z = lerp(3.8, 4.5, ease.inOut(u)); ctx.scale(z, z); drawHead(ctx, { char: MIA, expr: 'neutral', e: EMPTY, blink: 0 }); ctx.restore();
  return { grade: G.day.concat([['multiply', '#a8b0b8', 0.4]]), vignette: 0.8 };
});
// 27 – „Sie erkennt dich nicht.“
S(60.85, 62.15, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -320, 1.7, 0, T, 0.2);
  fenceSite(ctx, T);
  drawFigure(ctx, { x: -230, y: 260, scale: 0.95, ...HB, armR: [-1.6, 0.9], holding: { R: photoHeld }, head: { expr: 'sad', turn: 0.4, look: [0.7, 0.2] } });
  drawFigure(ctx, { ...MU, x: 220, y: 260, armL: [0.25, 0], armR: [-0.4, 0.2], head: { expr: 'neutral', e: EMPTY, turn: -0.3 } });
  return { grade: G.day.concat([['multiply', '#a8b0b8', 0.3]]), vignette: 0.65 };
});
// 28 – „Du legst ihr den Handschuh in die Hand.“
S(62.15, 64.15, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.2);
  ctx.fillStyle = '#5c6a60'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.forest(ctx, T, 1400, { seed: 92, fog: 1.6 });
  hand(ctx, 120, 560, 1.7, { rot: -0.1, flip: true, sleeve: GUARD.top, sleeveSh: GUARD.topSh, skin: GUARD.skin, skinSh: GUARD.skinSh });
  const k = ease.inOut(smooth(0.1, 1.1, lt));
  Wd.glove(ctx, lerp(-420, 120, k), lerp(-500, 120, k), 1.4, lerp(-0.6, 0.1, k), { wet: true });
  hand(ctx, lerp(-560, -120, k), lerp(-260, 340, k), 1.4, { rot: lerp(2.3, 2.6, k), band: true, bandage: true, bandageBlood: 0.8 });
  return { grade: G.day.concat([['multiply', '#a8b0b8', 0.3]]), vignette: 0.7 };
});
// 29 – Mia: „Großer … Bruder?“
S(64.15, 66.6, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.2);
  ctx.fillStyle = '#4a5a52'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.forest(ctx, T, 900, { seed: 92, fog: 1.4 });
  const back = smooth(0.3, 1.6, lt);
  ctx.save(); ctx.translate(0, -20); const z = lerp(4.2, 4.6, u); ctx.scale(z, z);
  drawHead(ctx, { char: MIA, expr: 'neutral', e: { pupil: lerp(0.3, 0.9, back), brows: lerp(0, 0.7, back), mouth: 'neutral' }, talk: miaTalk(T), tears: lt > 1.2, t: T, blink: blinkAt(lt + 0.5) }); ctx.restore();
  return { grade: G.day.concat([['multiply', '#a8b0b8', lerp(0.4, 0.15, back)]]), vignette: 0.75 };
});
// 30 – „Sie weint. Und lacht.“
S(66.6, 68.3, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -330, lerp(1.9, 2.0, u), 0, T, 0.2);
  fenceSite(ctx, T);
  drawFigure(ctx, { x: -150, y: 260, scale: 0.95, ...HB, armL: [0.9, 1.6], armR: [-1.2, -1.7], head: { expr: 'joy', tears: true, t: T, turn: 0.4 } });
  drawFigure(ctx, { ...MU, x: 130, y: 260, armL: [1.3, 1.6], armR: [-0.9, -1.6], head: { expr: 'joy', tears: true, t: T, turn: -0.4 } });
  return { grade: G.day.concat([['multiply', '#d8c8a8', 0.2]]), vignette: 0.6 };
});
// 31 – „Dann hält sie ihr Abzeichen an das Tor.“
S(68.3, 70.4, (ctx, lt, d, u, T) => {
  cam(ctx, -330, -440, 2.3, 0, T, 0.2);
  fenceSite(ctx, T, { ok: lt > 1.3 });
  const k = ease.out(smooth(0.1, 1.0, lt)), hx = lerp(-60, -250, k), hy = lerp(-360, -440, k);
  hand(ctx, hx, hy, 0.55, { rot: -1.57, sleeve: GUARD.top, sleeveSh: GUARD.topSh, skin: PURPLE, skinSh: '#5e3a7e' });
  ctx.save(); ctx.translate(hx - 48, hy + 6); ellipse(ctx, 0, 0, 36, 36); fillStroke(ctx, '#e8e6de', 5); Wd.lumenLogo(ctx, 0, 0, 24, { lw: 3 }); ctx.restore();
  return { grade: G.day, vignette: 0.65 };
});
// 32 – „Es öffnet sich.“
S(70.4, 71.85, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -520, 1.0, 0, T, 0.2);
  fenceSite(ctx, T, { ok: true, open: ease.inOut(smooth(0, 1.3, lt)) });
  drawFigure(ctx, { ...MU, x: -160, y: 560, scale: 1.0, view: 'back' });
  drawFigure(ctx, { x: -420, y: 760, scale: 1.15, ...HB, view: 'back' });
  drawFigure(ctx, { ...LE, x: 360, y: 760, scale: 1.15, view: 'back', holding: { R: bowHeld } });
  drawDog(ctx, { x: 80, y: 820, scale: 0.6, pose: 'sit', ear: 1, tail: Math.sin(T * 12) * 0.5 });
  return { grade: G.day, vignette: 0.55 };
});
// 33 – „Lena schneidet eure Armbänder auf.“
S(71.85, 73.85, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.3);
  ctx.fillStyle = '#6a7a62'; ctx.fillRect(-1400, -1800, 2800, 3600);
  const cut = lt > 1.0, fall = clamp((lt - 1.0) / 0.9);
  hand(ctx, 0, 300, 1.8, { rot: -0.2, band: !cut, bandage: true, bandageBlood: 0.8 });
  if (cut) { Wd.cutBand(ctx, lerp(20, 140, fall), lerp(-60, 700, fall * fall), 0.9, '07', fall * 2); }
  const k = smooth(0.1, 0.9, lt);
  ctx.save(); ctx.translate(lerp(600, 140, k), lerp(-500, -40, k)); Wd.arrow(ctx, 0, 0, 1.4, Math.PI + 0.5, { len: 200 }); ctx.restore();
  return { grade: G.day, vignette: 0.65, flash: lt > 1.0 && lt < 1.1 ? 0.25 : 0 };
});
// 34 – „Ihr geht hinaus.“
S(73.85, 75.15, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -520, lerp(1.0, 1.12, u), 0, T, 0.2);
  fenceSite(ctx, T, { ok: true, open: 1 });
  const k = smooth(0, 1.3, lt);
  drawFigure(ctx, { ...MU, x: -120, y: lerp(400, 250, k), scale: lerp(0.95, 0.8, k), view: 'back', ...walkPose(lt * 7, 0.5) });
  drawFigure(ctx, { x: 120, y: lerp(420, 260, k), scale: lerp(1.05, 0.9, k), ...FREE, view: 'back', ...walkPose(lt * 7 + 1.5, 0.5) });
  drawFigure(ctx, { ...LEFREE, x: 380, y: lerp(560, 360, k), scale: lerp(1.1, 0.95, k), view: 'back', holding: { R: bowHeld }, ...walkPose(lt * 7 + 0.7, 0.5) });
  drawDog(ctx, { x: lerp(-60, 20, k), y: lerp(520, 300, k), scale: 0.5, pose: 'stand', walk: lt * 9, ear: 1, tail: 0.5 });
  return { grade: G.day, vignette: 0.55 };
});
// 35 – „Hinter euch bleibt der Nebel im Wald.“ (von draußen)
S(75.15, 77.15, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -520, lerp(0.9, 0.96, u), 0, T, 0.2);
  fenceSite(ctx, T, { ok: true, open: 1, fogBehind: lerp(300, 900, u) });
  ctx.fillStyle = 'rgba(255,230,170,0.25)'; ctx.fillRect(-2000, 200, 4000, 2000);
  const k = smooth(0, 2, lt);
  drawFigure(ctx, { char: GUARD, headChar: MIA, gloveL: PURPLE, x: -330, y: lerp(560, 700, k), scale: 0.9, ...walkPose(lt * 6, 0.4), head: { expr: 'happy' } });
  drawFigure(ctx, { x: -60, y: lerp(580, 720, k), scale: 1.0, ...FREE, ...walkPose(lt * 6 + 1.5, 0.4), head: { expr: 'calm' } });
  drawFigure(ctx, { ...LEFREE, x: 260, y: lerp(560, 700, k), scale: 0.98, holding: { R: bowHeld }, ...walkPose(lt * 6 + 0.7, 0.4), head: { expr: 'calm' } });
  drawDog(ctx, { x: 500, y: lerp(620, 760, k), scale: 0.5, pose: 'stand', walk: lt * 9, ear: 1, tail: 0.5, flip: true, mouth: 'pant' });
  return { grade: G.day.concat(SUN), vignette: 0.5 };
});
// 36 – „Vor euch: Sonne. Eine Straße.“
S(77.15, 80.25, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -500, lerp(0.9, 0.98, u), 0, T, 0.1);
  outside(ctx, T);
  const k = smooth(0, 3, lt), s = lerp(0.5, 0.42, k);
  drawFigure(ctx, { char: GUARD, headChar: MIA, gloveL: PURPLE, x: -90, y: lerp(560, 380, k), scale: s * 0.92, view: 'back', ...walkPose(lt * 6, 0.4) });
  drawFigure(ctx, { x: 40, y: lerp(570, 390, k), scale: s, ...FREE, view: 'back', ...walkPose(lt * 6 + 1.5, 0.4) });
  drawFigure(ctx, { ...LEFREE, x: 170, y: lerp(560, 380, k), scale: s, view: 'back', holding: { R: bowHeld }, ...walkPose(lt * 6 + 0.7, 0.4) });
  drawDog(ctx, { x: -230, y: lerp(580, 400, k), scale: s * 0.6, pose: 'stand', walk: lt * 9, ear: 1, tail: 0.5 });
  return { grade: SUN, vignette: 0.45 };
});
// 37 – „Freiheit.“
S(80.25, 81.95, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, lerp(1.35, 1.45, u), 0, T, 0.1);
  outside(ctx, T, { hy: 200, sy: -1400 });
  drawFigure(ctx, { char: GUARD, headChar: MIA, gloveL: PURPLE, x: -300, y: 120, scale: 0.86, armL: [2.6, 0.3], armR: [-2.6, -0.3], head: { expr: 'joy', turn: 0.2 } });
  drawFigure(ctx, { x: 20, y: 130, ...FREE, armL: [2.5, 0.4], armR: [-2.5, -0.4], head: { expr: 'joy' } });
  drawFigure(ctx, { ...LEFREE, x: 320, y: 120, scale: 0.95, holding: { R: bowHeld }, head: { expr: 'calm', turn: -0.3 } });
  drawDog(ctx, { x: -60, y: 220, scale: 0.55, pose: 'stand', mouth: 'pant', ear: 1, tail: Math.sin(T * 14) * 0.6 });
  return { grade: SUN, vignette: 0.45 };
});
// 38 – „Du warst Nummer sieben. Jetzt bist du nur noch eins: ihr Bruder.“
S(81.95, 85.3, (ctx, lt, d, u, T) => {
  cam(ctx, -40, -500, lerp(1.6, 1.75, u), 0, T, 0.1);
  outside(ctx, T, { hy: 100, sx: 500, sy: -900 });
  drawFigure(ctx, { x: -160, y: 120, ...FREE, armL: [0.9, 1.4], head: { expr: 'calm', turn: 0.3, tears: lt > 1.6, t: T, blink: blinkAt(lt) } });
  drawFigure(ctx, { char: GUARD, headChar: MIA, gloveL: PURPLE, x: 90, y: 130, scale: 0.86, armR: [-0.9, -1.4], head: { expr: 'happy', turn: -0.35, tilt: -0.15 } });
  return { grade: SUN.concat([['multiply', '#ffc890', 0.15]]), vignette: 0.55 };
});
// 39 – ENDE
S(85.3, 200, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -500, lerp(0.95, 1.02, clamp(lt / 5)), 0, T, 0.1);
  outside(ctx, T, { sy: -900 });
  return { grade: SUN.concat([['multiply', '#e8b080', 0.3]]), vignette: 0.7, black: smooth(4.6, 5.0, lt), after: (c) => {
    reset(c); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, 0, W, H);
    const k = clamp((lt - 0.15) / 0.5);
    c.save(); c.globalAlpha = k; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.translate(W / 2, 640); c.scale(lerp(1.3, 1, ease.back(k)), lerp(1.3, 1, ease.back(k)));
    c.font = '400 120px Anton'; c.lineWidth = 20; c.strokeStyle = '#111'; c.strokeText('GRENZWALD', 0, -170); c.fillStyle = '#fff'; c.fillText('GRENZWALD', 0, -170);
    c.font = '400 260px Anton'; c.lineWidth = 32; c.strokeText('ENDE', 0, 40); c.fillStyle = '#ffd21f'; c.fillText('ENDE', 0, 40);
    c.restore();
    const k2 = clamp((lt - 0.9) / 0.4);
    c.save(); c.globalAlpha = k2; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.font = '800 50px Montserrat'; c.lineWidth = 12; c.strokeStyle = '#111';
    for (const [i, s] of ['DANKE FÜRS MITFIEBERN!', 'WELCHE FOLGE WAR', 'DEINE LIEBLINGSFOLGE?'].entries()) { c.strokeText(s, W / 2, 1180 + i * 80); c.fillStyle = '#fff'; c.fillText(s, W / 2, 1180 + i * 80); }
    c.restore();
  } };
});

// ------------------------------------------------------------------ Bild zusammensetzen
function badgeText(t) {
  if (t < 1.5 || t >= 85.3 || (t >= 40.0 && t < 45.8)) return null;
  if (t < 23.95) return 'TAG 2 · 10:07';
  if (t < 28.2) return 'TAG 2 · 10:16';
  if (t < 45.8) return 'TAG 2 · 10:38';
  if (t < 75.15) return 'TAG 2 · 11:24 · ZAUN';
  return 'TAG 2 · 11:31 · DRAUSSEN';
}
export function render(ctx, t) {
  reset(ctx); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.s, d = Math.min(sh.e, duration) - sh.s;
  ctx.save(); const o = sh.draw(ctx, lt, d, clamp(lt / d), t) || {}; ctx.restore();
  post(ctx, t, o);
  const ha = Math.min(smooth(0.2, 0.6, t), 1 - smooth(2.4, 2.8, t));
  seriesHeader(ctx, 5, ha);
  if (ha > 0) { reset(ctx); ctx.save(); ctx.globalAlpha = ha; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 34px Montserrat'; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.strokeStyle = '#111';
    ctx.strokeText('DAS FINALE', W / 2, 385); ctx.fillStyle = '#ffd21f'; ctx.fillText('DAS FINALE', W / 2, 385); ctx.restore(); }
  const bt = badgeText(t); if (bt) infoBadge(ctx, bt, 1);
  drawSubs(ctx, t, CHUNKS);
}

// ------------------------------------------------------------------ Sonderbilder
export const special = {
  cover: { draw(ctx) {
    reset(ctx); ctx.save();
    cam(ctx, 0, -560, 1.5, 0, 3, 0);
    fenceSite(ctx, 3, { ok: true, open: 0.35 });
    drawFigure(ctx, { x: -200, y: 260, scale: 0.95, ...HB, armR: [-1.6, 0.9], holding: { R: photoHeld }, head: { expr: 'sad', turn: 0.4, look: [0.7, 0.2] } });
    drawFigure(ctx, { ...MU, x: 220, y: 260, armL: [0.25, 0], armR: [-0.6, 0.4], holding: { R: maskHeld }, head: { expr: 'neutral', e: EMPTY, turn: -0.3 } });
    ctx.restore();
    post(ctx, 3, { grade: G.day.concat([['multiply', '#b8c0c4', 0.2]]), vignette: 0.6 });
    reset(ctx); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '400 200px Anton'; ctx.lineWidth = 30; ctx.strokeStyle = '#111';
    ctx.save(); ctx.translate(W / 2, 300); ctx.rotate(-0.03);
    ctx.strokeText('GRENZWALD', 0, 0); ctx.fillStyle = '#fff'; ctx.fillText('GRENZWALD', 0, 0);
    ctx.font = '900 64px Montserrat'; ctx.lineWidth = 16; ctx.strokeText('FOLGE 5 · FINALE', 0, 150); ctx.fillStyle = '#ff8a1f'; ctx.fillText('FOLGE 5 · FINALE', 0, 150);
    ctx.restore();
    ctx.font = '400 130px Anton'; ctx.lineWidth = 24; ctx.strokeText('DER WÄCHTER', W / 2, 1600); ctx.strokeText('IST MEINE SCHWESTER', W / 2, 1740);
    ctx.fillStyle = '#fff'; ctx.fillText('DER WÄCHTER', W / 2, 1600); ctx.fillStyle = '#ffd21f'; ctx.fillText('IST MEINE SCHWESTER', W / 2, 1740);
  } },
};

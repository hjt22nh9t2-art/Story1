// GRENZWALD – Folge 4 „Das Grab“. Direkt nach Folge 3 (Tag 2, ~09:16, Lichtung mit dem verlassenen Lager, Lenas Pfeil im Baum).
import { W, H, camera, reset, post, ease, lerp, clamp, smooth, hash, glow, ellipse, blob, fillStroke, tube, LINE,
  buildChunks, drawSubs, infoBadge, seriesHeader, addKeys } from '../lib/core.js';
import { drawFigure, drawHead, HERO, LENA, MIA, walkPose, blinkAt, packBody, PACK, BAND } from '../lib/hero.js';
import { drawDog, DOG } from '../lib/kompass.js';
import * as E from '../lib/env.js';
import * as Wd from '../lib/wald.js';
import { G, cam, recam, woods, floorClose, hand, glitch, nameCard } from '../lib/helfer.js';

const EP = 'folge_04';
let TIM, CHUNKS, NEB;
export let duration = 85.41;
export async function init() {
  TIM = await (await fetch(`./${EP}/timing.json`)).json();
  duration = TIM.dauer;
  addKeys(['pfeil', 'herz', 'tot', 'hände', 'kompass', 'knurrt', 'armband', 'arm', 'blut', 'bluten', 'bogen', 'lena', 'wald', 'trockenfleisch', 'hälfte', 'birken', 'hügel', 'erde', 'kreuz',
    '07', 'gefunden', 'geatmet', 'rast', 'gräbst', 'händen', 'weich', 'körper', 'rucksack', 'deiner', 'foto', 'lachend', 'mädchen', 'zöpfen', 'verwischt', 'weggerieben', 'antwort', 'halb',
    'wirklich', 'sieben', 'sirene', 'überall', 'winselt', 'stimme', 'phase', 'zwei', 'zehn', 'minuten']);
  NEB = TIM.neben.map((n) => ({ s: n.start, e: n.woerter[n.woerter.length - 1].e }));
  CHUNKS = buildChunks([...TIM.woerter, ...TIM.neben.flatMap((n) => n.woerter)].sort((a, b) => a.s - b.s));
}
const lenaTalk = (T) => { for (const n of (NEB || []).slice(0, 4)) if (T > n.s && T < n.e) return Math.abs(Math.sin(T * 11)) * 0.45; return 0; };

// Kontinuität Folge 4: Verband links (blutet durch), Saum eingerissen, eine Kordel fehlt, Schmutz 0,62, Bart 0,24
const HB = { pack: true, band: true, bandage: true, bandageBlood: 0.7, cord: false, torn: true, dirt: 0.62, stubble: 0.24 };
const LE = { char: LENA, band: true };
const bowHeld = (c) => { c.rotate(0.1); Wd.bow(c, 0, 0, 0.55, 0, { draw: 0 }); };
const bowAim = (d = 0.85) => (c) => Wd.bow(c, 0, 0, 0.62, 0, { draw: d, arrow: true });

function clearing(ctx, T, o = {}) { // Lichtung mit Lager (Ende Folge 3)
  Wd.forest(ctx, T, o.gy ?? -260, { seed: 51, fog: o.fog ?? 1.1 });
  Wd.ground(ctx, T, o.gy ?? -260, { seed: 51 });
}
function graveSite(ctx, T, o = {}) { // zwei Birken, Grab dazwischen
  Wd.forest(ctx, T, -300, { seed: 61, fog: o.fog ?? 1.3 });
  Wd.ground(ctx, T, -300, { seed: 61 });
  Wd.birch(ctx, -420, -60, 120, { seed: 3 }); Wd.birch(ctx, 430, -40, 110, { seed: 8 });
  Wd.grave(ctx, 0, 200, 1, { dig: o.dig || 0, pack: o.pack });
}
// Foto-Inhalt: du (lachend) + Mädchen mit roten Zöpfen, Gesicht verwischt
function photoScene(c, smear = 1) {
  const g = c.createLinearGradient(0, -150, 0, 110); g.addColorStop(0, '#9cc8e8'); g.addColorStop(1, '#f2e2b0'); c.fillStyle = g; c.fillRect(-150, -150, 300, 260);
  c.fillStyle = '#6aa04a'; c.fillRect(-150, 60, 300, 50);
  c.save(); c.translate(-62, 40); c.scale(0.38, 0.38); drawFigure(c, { x: 0, y: 260, head: { expr: 'joy' }, shadow: false, armR: [-0.5, 1.2] }); c.restore();
  c.save(); c.translate(62, 40); c.scale(0.36, 0.36); drawFigure(c, { char: MIA, x: 0, y: 280, head: { expr: 'happy' }, shadow: false, armL: [0.5, -1.2] }); c.restore();
  if (smear > 0) { // weggeriebenes Gesicht
    c.save(); c.globalAlpha = smear; c.filter = 'blur(6px)';
    c.fillStyle = MIA.skin; ellipse(c, 62, -36, 30, 30); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 5; i++) { ellipse(c, 50 + i * 6, -40 + (i % 2) * 8, 26, 8, 0.4); c.fill(); }
    c.filter = 'none'; c.restore();
    c.save(); c.globalAlpha = 0.6 * smear; c.strokeStyle = '#ffffff'; c.lineWidth = 5; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(36 + i * 8, -62); c.lineTo(52 + i * 8, -10); c.stroke(); } c.restore();
  }
}

// ------------------------------------------------------------------ Einstellungen
const SHOTS = [];
const S = (s, e, draw) => SHOTS.push({ s, e, draw });

// 1 – HOOK: Pfeilspitze zielt auf dich, Lena dahinter
S(0, 2.1, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, lerp(1, 1.08, u), 0, T, 0.3);
  ctx.fillStyle = '#2f4436'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.forest(ctx, T, 700, { seed: 58, fog: 1.2 });
  ctx.save(); ctx.translate(-40, -380); ctx.scale(2.6, 2.6); drawHead(ctx, { char: LENA, expr: 'determined', look: [0.1, 0.2], e: { brows: -0.7 } }); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-600, -1400); ctx.lineTo(-20, 60); ctx.lineTo(-600, 1600); ctx.lineWidth = 6; ctx.strokeStyle = '#eee'; ctx.stroke();
  // Pfeil von vorn: Spitze auf die Kamera
  ctx.save(); ctx.translate(0, 120); const z = lerp(1, 1.25, ease.in(u)); ctx.scale(z, z);
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(120, 0); ctx.lineTo(0, 150); ctx.lineTo(-120, 0); ctx.closePath(); fillStroke(ctx, '#8a9196', 7);
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(0, 150); ctx.moveTo(-120, 0); ctx.lineTo(120, 0); ctx.lineWidth = 4; ctx.strokeStyle = '#5a6064'; ctx.stroke();
  ellipse(ctx, 0, 0, 26, 26); fillStroke(ctx, '#a5784a', 5); ctx.restore();
  return { grade: G.day.concat([['multiply', '#90a090', 0.35]]), vignette: 0.8, black: 1 - smooth(0, 0.25, lt) };
});
// 2 – „Und die Frau dahinter sagt, du bist tot.“
S(2.1, 5.2, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -520, lerp(1.25, 1.32, u), 0, T, 0.3);
  woods(ctx, T, { gy: -150, seed: 59, rays: true, rx: 300, trees: [], ferns: [] });
  Wd.tree(ctx, -230, 200, 380, { seed: 12 });
  drawFigure(ctx, { x: -230, y: 140, scale: 0.95, ...HB, armL: [0.25, 0.1], armR: [-0.25, -0.1], head: { expr: 'scared', look: [0.9, -0.1], turn: 0.3, blink: blinkAt(lt) } });
  Wd.arrow(ctx, -110, -430, 0.75, Math.PI + 0.06, { buried: true, len: 380 });
  drawFigure(ctx, { ...LE, x: 330, y: 160, scale: 0.95, view: 'side', flip: true, armL: [-1.57, 0], armR: [1.75, -3.25], holding: { L: bowAim() }, head: { expr: 'determined', e: { brows: -0.7 } } });
  return { grade: G.day.concat([['multiply', '#a8b0a8', 0.25]]), vignette: 0.6 };
});
// 3 – „Du hebst langsam die Hände.“
S(5.2, 7.1, (ctx, lt, d, u, T) => {
  const up = ease.inOut(smooth(0.1, 1.4, lt));
  cam(ctx, 0, -520, lerp(1.6, 1.7, u), 0, T, 0.3);
  woods(ctx, T, { gy: -150, seed: 59, rays: false, trees: [], ferns: [] });
  Wd.tree(ctx, 0, 200, 520, { seed: 12 });
  drawFigure(ctx, { x: 0, y: 140, ...HB, armL: [lerp(0.2, 2.6, up), lerp(0, 0.4, up)], armR: [lerp(-0.2, -2.6, up), lerp(0, -0.4, up)], head: { expr: 'scared', blink: blinkAt(lt + 1) } });
  return { grade: G.day.concat([['multiply', '#a8b0a8', 0.25]]), vignette: 0.6 };
});
// 4 – „Kompass knurrt. Aber er greift nicht an.“
S(7.1, 9.9, (ctx, lt, d, u, T) => {
  const calm = smooth(1.5, 2.1, lt);
  cam(ctx, 40, -120, lerp(1.6, 1.72, u), 0, T, 0.4);
  clearing(ctx, T, { gy: -800 });
  drawDog(ctx, { x: 0, y: 150, pose: calm > 0.5 ? 'sit' : 'stand', mouth: calm > 0.5 ? 'closed' : 'growl', angry: calm < 0.5, ear: lerp(1, 0.4, calm), eye: calm > 0.5 ? 'sad' : 'open', head: { dy: 10 }, tail: -0.3 });
  return { grade: G.day, vignette: 0.6 };
});
// 5 – „Sie mustert dein Armband.“ (Lenas Augen)
S(9.9, 11.6, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.3);
  ctx.fillStyle = '#3a5040'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.forest(ctx, T, 900, { seed: 62, fog: 1.4 });
  ctx.save(); ctx.translate(0, -60); ctx.scale(4.6, 4.6); drawHead(ctx, { char: LENA, expr: 'neutral', look: [lerp(-0.4, -0.8, u), lerp(0.3, 0.9, u)], e: { brows: -0.4 }, turn: -0.1 }); ctx.restore();
  return { grade: G.day.concat([['multiply', '#a0b0a0', 0.3]]), vignette: 0.7 };
});
// 6 – „Dann deinen Arm. Das Blut.“
S(11.6, 13.4, (ctx, lt, d, u, T) => {
  cam(ctx, lerp(0, 120, ease.inOut(u)), 0, lerp(1, 1.25, ease.inOut(u)), 0, T, 0.3);
  floorClose(ctx, 63, undefined, { leaves: 40 });
  hand(ctx, -60, -60, 1.6, { rot: Math.PI - 0.25, band: true, flip: true, bandage: true, bandageBlood: 0.75 });
  return { grade: G.day, vignette: 0.65, red: lt > 1.3 && lt < 1.5 ? 0.12 : 0 };
});
// 7 – Lena: „Tote bluten nicht.“
S(13.4, 15.8, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, lerp(2.0, 2.1, u), 0, T, 0.3);
  woods(ctx, T, { gy: -150, seed: 64, rays: true, rx: 200, trees: [[640, 300, 7]], ferns: [] });
  drawFigure(ctx, { ...LE, x: 0, y: 40, view: 'side', flip: true, armL: [-1.4, 0], armR: [1.6, -3.0], holding: { L: bowAim(0.6) }, head: { expr: 'determined', talk: lenaTalk(T), e: { brows: -0.5 }, blink: blinkAt(lt + 2) } });
  return { grade: G.day.concat([['multiply', '#a8b4a8', 0.2]]), vignette: 0.6 };
});
// 8 – „Sie senkt den Bogen. Nur ein bisschen.“
S(15.8, 18.4, (ctx, lt, d, u, T) => {
  const k = ease.inOut(smooth(0.2, 1.4, lt));
  cam(ctx, -60, -480, lerp(1.4, 1.45, u), 0, T, 0.3);
  woods(ctx, T, { gy: -150, seed: 64, rays: true, rx: 200, trees: [[640, 300, 7]], ferns: [] });
  drawFigure(ctx, { ...LE, x: 0, y: 140, view: 'side', flip: true, armL: [lerp(-1.4, -0.9, k), 0], armR: [lerp(1.6, 1.0, k), lerp(-3.0, -2.2, k)], holding: { L: (c) => { c.rotate(0.3 * k); bowAim(lerp(0.6, 0.15, k))(c); } }, head: { expr: 'neutral', e: { brows: -0.3 }, blink: blinkAt(lt) } });
  return { grade: G.day.concat([['multiply', '#a8b4a8', 0.2]]), vignette: 0.6 };
});
// 9 – Lena: „Ich bin Lena. Komm mit. Ich zeig dir was.“
S(18.4, 21.9, (ctx, lt, d, u, T) => {
  const turn = smooth(2.6, 3.1, lt);
  cam(ctx, 0, -540, lerp(1.8, 1.9, u), 0, T, 0.3);
  woods(ctx, T, { gy: -150, seed: 65, rays: true, rx: -200, trees: [[-620, 280, 3]], ferns: [] });
  drawFigure(ctx, { ...LE, x: 0, y: 40, view: turn > 0.5 ? 'side' : 'front', armL: [0.2, 0], armR: [-0.3, -0.3], holding: { R: bowHeld }, head: { expr: lt > 1.6 ? 'calm' : 'neutral', talk: lenaTalk(T), turn: -0.2, look: [-0.4, 0], blink: blinkAt(lt + 1) } });
  return { grade: G.day, vignette: 0.6 };
});
// 10 – „Ihr geht schweigend durch den Wald.“
S(21.9, 23.6, (ctx, lt, d, u, T) => {
  const px = lt * 300;
  cam(ctx, 0, -300, 1.15, 0, T, 0.3);
  Wd.forest(ctx, T, -150, { seed: 66, px, fog: 1.2 }); Wd.ground(ctx, T, -150, { seed: 66 });
  for (let i = -2; i < 5; i++) { const x = i * 700 - (px * 1.3 % 700); Wd.tree(ctx, x, 10, 150 + hash(i + 3) * 80, { seed: i + 40 }); }
  drawFigure(ctx, { ...LE, x: 300, y: 260, scale: 0.85, view: 'side', ...walkPose(lt * 6, 0.6), holding: { R: bowHeld } });
  drawFigure(ctx, { x: -80, y: 280, scale: 0.85, view: 'side', ...HB, ...walkPose(lt * 6 + 1.5, 0.6), head: { expr: 'tired' } });
  drawDog(ctx, { x: -420, y: 300, scale: 0.5, pose: 'stand', walk: lt * 6, limp: 1, ear: 0.5 });
  return { grade: G.day, vignette: 0.55 };
});
// 11 – „Sie wirft dir einen Streifen Trockenfleisch zu.“
S(23.6, 25.9, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -420, 1.15, 0, T, 0.3);
  woods(ctx, T, { gy: -150, seed: 67, rays: true, trees: [], ferns: [[-560, 260, 200]] });
  const th = smooth(0.4, 0.7, lt), fly = clamp((lt - 0.7) / 0.7);
  drawFigure(ctx, { ...LE, x: 330, y: 200, scale: 0.9, view: 'side', flip: true, armL: [lerp(-0.2, -1.8, th), 0], armR: [0.2, -0.2], holding: { R: bowHeld, L: th < 0.9 ? (c) => Wd.jerky(c, 0, 0, 0.4, 0.4) : null }, head: { expr: 'calm' } });
  const caught = fly >= 1;
  drawFigure(ctx, { x: -280, y: 220, scale: 0.9, ...HB, armL: [0.2, 0], armR: caught ? [-1.2, 1.6] : [lerp(-0.2, -1.4, fly), 0.2], holding: { R: caught ? (c) => Wd.jerky(c, 0, 0, 0.4, 0.6) : null }, head: { expr: caught ? 'relief' : 'confused', look: [0.6, -0.3] } });
  if (fly > 0 && fly < 1) { const x = lerp(150, -180, fly), y = lerp(-420, -380, fly) - Math.sin(fly * Math.PI) * 260; Wd.jerky(ctx, x, y, 0.4, fly * 8); }
  drawDog(ctx, { x: -20, y: 240, scale: 0.5, pose: 'sit', ear: 1, head: { rot: fly > 0 && fly < 1 ? -0.3 : 0 } });
  return { grade: G.day, vignette: 0.55 };
});
// 12 – „Du schlingst ihn herunter.“
S(25.9, 27.3, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, 2.2, 0, T, 0.3);
  woods(ctx, T, { gy: -150, seed: 67, rays: true, trees: [], ferns: [] });
  const chew = Math.abs(Math.sin(lt * 12));
  drawFigure(ctx, { x: 0, y: 40, ...HB, armL: [0.2, 0], armR: [-0.4, 2.4], holding: { R: (c) => { c.rotate(-1.2); Wd.jerky(c, 30, 0, 0.35, 0); } }, head: { expr: 'happy', e: { mouth: 'open', open: 0.3 + chew * 0.5, eyes: 'closed' } } });
  return { grade: G.day, vignette: 0.6 };
});
// 13 – „Kompass bekommt die Hälfte.“
S(27.3, 29.1, (ctx, lt, d, u, T) => {
  cam(ctx, 200, -150, 1.9, 0, T, 0.3);
  Wd.forest(ctx, T, -700, { seed: 68 }); Wd.ground(ctx, T, -200, { seed: 68 });
  drawDog(ctx, { x: 0, y: 160, pose: 'sit', mouth: Math.sin(lt * 10) > 0 ? 'eat' : 'closed', ear: 0.8, tail: Math.sin(T * 12) * 0.4, head: { dy: 10 } });
  if (lt < 0.8) Wd.jerky(ctx, 250, -150, 0.3, 0.3);
  return { grade: G.day, vignette: 0.55 };
});
// 14 – „Dann bleibt sie stehen.“
S(29.1, 30.4, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -420, 1.25, 0, T, 0.3);
  graveSite(ctx, T, { fog: 1.8 });
  drawFigure(ctx, { ...LE, x: -120, y: 480, scale: 1.05, view: 'back', armL: [0.2, 0], armR: [-1.0, 0.2], holding: { R: bowHeld } });
  return { grade: G.day.concat([['multiply', '#b0b8b8', 0.3]]), vignette: 0.65 };
});
// 15 – „Zwischen zwei Birken: ein Hügel aus frischer Erde.“
S(30.4, 33.7, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -60, lerp(1.25, 1.4, ease.inOut(u)), 0, T, 0.3);
  graveSite(ctx, T, { fog: 1.6 });
  Wd.mist(ctx, T, 100, 0.4);
  return { grade: G.day.concat([['multiply', '#b0b8b8', 0.3]]), vignette: 0.65 };
});
// 16 – „Ein Kreuz aus Ästen.“
S(33.7, 35.5, (ctx, lt, d, u, T) => {
  cam(ctx, 230, -150, lerp(2.0, 2.15, u), 0, T, 0.3);
  graveSite(ctx, T);
  return { grade: G.day.concat([['multiply', '#b0b8b8', 0.3]]), vignette: 0.7 };
});
// 17 – „Darauf, eingeritzt: 07.“
S(35.5, 38.9, (ctx, lt, d, u, T) => {
  const z = lerp(4.5, 6.0, ease.inOut(smooth(0, 2.2, lt)));
  cam(ctx, 158, -50, z, 0, T, 0.2);
  graveSite(ctx, T);
  return { grade: G.day.concat([['multiply', '#b0b8b8', 0.3]]), vignette: 0.7, red: T > 37.45 && T < 37.7 ? 0.15 : 0, flash: T > 37.45 && T < 37.55 ? 0.15 : 0 };
});
// 18 – Lena: „Vor drei Tagen hab ich dich hier gefunden.“
S(38.9, 41.3, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.3);
  ctx.fillStyle = '#3a5040'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.forest(ctx, T, 900, { seed: 62, fog: 1.6 });
  ctx.save(); ctx.translate(40, -40); ctx.scale(4.2, 4.2); drawHead(ctx, { char: LENA, expr: 'sad', e: { brows: 0.3 }, look: [-0.3, 0.4], turn: 0.25, talk: lenaTalk(T), blink: blinkAt(lt + 0.5) }); ctx.restore();
  return { grade: G.day.concat([['multiply', '#98a8a0', 0.35]]), vignette: 0.75 };
});
// 19 – „Du hast nicht mehr geatmet.“
S(41.3, 42.9, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, lerp(2.2, 2.5, u), 0, T, 0.3);
  Wd.forest(ctx, T, -150, { seed: 61, fog: 1.6 });
  drawFigure(ctx, { x: 0, y: 40, ...HB, head: { expr: 'shock', look: [0.4, 0], blink: 0 } });
  return { grade: G.day.concat([['multiply', '#a0a8b8', 0.35]]), vignette: 0.75 };
});
// 20 – „Dein Herz rast.“
S(42.9, 44.3, (ctx, lt, d, u, T) => {
  const beat = Math.pow(Math.abs(Math.sin(lt * Math.PI * 2.2)), 8);
  cam(ctx, 0, -560, 2.5 + beat * 0.08, 0, T, 0.6);
  Wd.forest(ctx, T, -150, { seed: 61, fog: 1.6 });
  drawFigure(ctx, { x: 0, y: 40, ...HB, head: { expr: 'scared', blink: 0, sweat: true, t: T } });
  return { grade: G.day.concat([['multiply', '#d0a0a0', 0.2 + beat * 0.2]]), vignette: 0.7 + beat * 0.15 };
});
// 21 – „Du gräbst. Mit bloßen Händen.“
S(44.3, 46.8, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.6);
  floorClose(ctx, 70, undefined, { base: '#5a3f28', m1: '#6b4a30', m2: '#4e3522', leaves: 10, ferns: false });
  const ph = lt * 7;
  hand(ctx, -220 + Math.sin(ph) * 60, -80 + Math.cos(ph) * 120, 1.1, { rot: Math.PI - 0.3, flip: true, band: true, bandage: true, bandageBlood: 0.8 });
  hand(ctx, 240 + Math.sin(ph + 2) * 60, -60 + Math.cos(ph + 2) * 120, 1.1, { rot: Math.PI + 0.3 });
  for (let i = 0; i < 8; i++) { const p = (lt * 1.6 + i / 8) % 1; ctx.fillStyle = '#4e3522'; ellipse(ctx, (hash(i) - 0.5) * 600 + p * 300 * (i % 2 ? 1 : -1), 300 - Math.sin(p * Math.PI) * 500, 26, 18); ctx.fill(); }
  return { grade: G.day, vignette: 0.65 };
});
// 22 – „Die Erde ist weich. Zu weich.“
S(46.8, 49.2, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -200, lerp(1.3, 1.45, u), 0, T, 0.4);
  graveSite(ctx, T, { dig: lerp(0.3, 0.75, u) });
  drawFigure(ctx, { x: 0, y: 250, scale: 0.85, ...HB, view: 'back', sit: true, armL: [0.8, 0.6], armR: [-0.8, -0.6] });
  return { grade: G.day.concat([['multiply', '#b0b8b8', 0.3]]), vignette: 0.65 };
});
// 23 – „Kein Körper.“
S(49.2, 50.4, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.3);
  ctx.fillStyle = '#5a3f28'; ctx.fillRect(-1400, -1800, 2800, 3600);
  ctx.fillStyle = '#1c130c'; ellipse(ctx, 0, 0, 480, 820); ctx.fill();
  ctx.fillStyle = '#2a1c12'; ellipse(ctx, 0, 100, 380, 600); ctx.fill();
  return { grade: G.day, vignette: 0.8 };
});
// 24 – „Nur ein roter Rucksack. Genau wie deiner.“
S(50.4, 53.1, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, lerp(1, 1.08, u), 0, T, 0.3);
  ctx.fillStyle = '#5a3f28'; ctx.fillRect(-1400, -1800, 2800, 3600);
  ctx.fillStyle = '#1c130c'; ellipse(ctx, 0, 0, 480, 820); ctx.fill();
  ctx.fillStyle = '#2a1c12'; ellipse(ctx, 0, 100, 380, 600); ctx.fill();
  ctx.save(); ctx.translate(0, -60); ctx.rotate(-0.12); packBody(ctx, 0, -300, 2.6, 7); ctx.restore();
  ctx.fillStyle = 'rgba(60,40,25,0.5)'; for (let i = 0; i < 10; i++) { ellipse(ctx, -200 + hash(i) * 400, -300 + hash(i + 1) * 600, 30, 16); ctx.fill(); }
  if (lt > 1.4) { const k = ease.out(smooth(1.4, 1.8, lt)); packBody(ctx, lerp(900, 330, k), 480, 1.2, 6); }
  return { grade: G.day, vignette: 0.75 };
});
// 25 – „Darin: ein Foto.“
S(53.1, 55.3, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.3);
  ctx.fillStyle = '#5a3f28'; ctx.fillRect(-1400, -1800, 2800, 3600);
  ctx.save(); ctx.translate(0, 200); packBody(ctx, 0, -500, 4.2, 8); ctx.restore();
  ctx.fillStyle = '#3a1a12'; ellipse(ctx, 0, -60, 260, 70); ctx.fill();
  const k = ease.out(smooth(0.3, 1.5, lt));
  Wd.photo(ctx, lerp(0, 40, k), lerp(-20, -620, k), 1.25, lerp(0.1, -0.08, k), { draw: (c) => photoScene(c, 1) });
  hand(ctx, lerp(60, 120, k), lerp(140, -360, k), 0.9, { rot: Math.PI + 0.2 });
  return { grade: G.day, vignette: 0.7 };
});
// 26 – „Du, lachend.“
const PS = 4.6;
function photoBg(ctx, T) { ctx.fillStyle = '#4e3522'; ctx.fillRect(-3000, -3000, 6000, 6000); ctx.fillStyle = '#5a3f28'; for (let i = 0; i < 30; i++) { ellipse(ctx, (hash(i) - 0.5) * 3000, (hash(i + 7) - 0.5) * 3000, 120, 70, hash(i)); ctx.fill(); } }
function photoHeld(ctx, T) { photoBg(ctx, T); Wd.photo(ctx, 0, 0, PS, 0, { draw: (c) => photoScene(c, 1) });
  hand(ctx, -170 * PS, 175 * PS, 2.2, { rot: 0.5, band: true, bandage: true, bandageBlood: 0.8 }); hand(ctx, 170 * PS, 175 * PS, 2.2, { rot: -0.5, flip: true }); }
S(55.3, 56.9, (ctx, lt, d, u, T) => {
  cam(ctx, -62 * PS, -10 * PS, lerp(1.0, 1.05, u), 0, T, 0.2);
  photoHeld(ctx, T);
  return { grade: G.day, vignette: 0.6 };
});
// 27 – „Und neben dir ein Mädchen mit roten Zöpfen.“
S(56.9, 59.2, (ctx, lt, d, u, T) => {
  const k = ease.inOut(smooth(0, 0.9, lt));
  cam(ctx, lerp(-62, 62, k) * PS, -10 * PS, 1.05, 0, T, 0.2);
  photoHeld(ctx, T);
  return { grade: G.day, vignette: 0.6 };
});
// 28 – „Ihr Gesicht ist verwischt. Als hätte jemand es weggerieben.“
S(59.2, 62.3, (ctx, lt, d, u, T) => {
  const z = lerp(1.05, 1.7, ease.inOut(smooth(0, 1.5, lt)));
  cam(ctx, 62 * PS, -36 * PS, z, 0, T, 0.2);
  photoHeld(ctx, T);
  return { grade: G.day.concat([['multiply', '#c0b0c0', 0.2]]), vignette: 0.7 };
});
// 29 – „Du weißt nicht, wer sie ist. Aber dein Herz weiß es.“
S(62.3, 65.7, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -470, lerp(1.6, 1.75, u), 0, T, 0.3);
  graveSite(ctx, T, { dig: 0.8, pack: true });
  drawFigure(ctx, { x: 0, y: 150, ...HB, sit: true, armL: [0.6, -1.6], armR: [-0.6, 1.6], over: (c, { shY }) => Wd.photo(c, 0, shY + 200, 0.3, 0.05, { draw: (cc) => photoScene(cc, 1) }),
    head: { expr: 'sad', look: [0, 0.8], tears: lt > 1.6, t: T, blink: blinkAt(lt) } });
  return { grade: G.day.concat([['multiply', '#b8b0c0', 0.25]]), vignette: 0.65, after: (c) => { recam(c); glow(c, 0, -300, 500, 'rgba(255,220,160,0.18)'); } };
});
// 30 – Lena: „Wer bist du wirklich, Sieben?“
S(65.7, 68.1, (ctx, lt, d, u, T) => {
  cam(ctx, 0, 0, 1, 0, T, 0.3);
  ctx.fillStyle = '#3a5040'; ctx.fillRect(-1400, -1800, 2800, 3600);
  Wd.forest(ctx, T, 900, { seed: 62, fog: 1.4 });
  ctx.save(); ctx.translate(-30, -60); ctx.scale(4.3, 4.3); drawHead(ctx, { char: LENA, expr: 'neutral', e: { brows: 'confused' }, look: [0.3, 0.2], turn: -0.2, talk: lenaTalk(T), blink: blinkAt(lt + 1) }); ctx.restore();
  return { grade: G.day.concat([['multiply', '#a0b0a0', 0.3]]), vignette: 0.7 };
});
// 31 – „Du hast keine Antwort.“
S(68.1, 69.7, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -560, 2.2, 0, T, 0.3);
  Wd.forest(ctx, T, -150, { seed: 61, fog: 1.4 });
  const sh = Math.sin(lt * 7) * 0.5 * (1 - smooth(1.0, 1.4, lt));
  drawFigure(ctx, { x: 0, y: 40, ...HB, head: { expr: 'sad', turn: sh, look: [sh, 0.3], blink: blinkAt(lt) } });
  return { grade: G.day.concat([['multiply', '#b8b0c0', 0.25]]), vignette: 0.65 };
});
// 32 – „Lena glaubt dir. Halb.“
S(69.7, 72.35, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -430, lerp(1.25, 1.3, u), 0, T, 0.3);
  graveSite(ctx, T, { dig: 0.8, pack: true, fog: 1.4 });
  drawFigure(ctx, { x: -260, y: 250, scale: 0.9, ...HB, sit: true, armL: [0.4, -0.6], armR: [-0.4, 0.6], head: { expr: 'sad', turn: 0.4, look: [0.8, -0.2] } });
  drawFigure(ctx, { ...LE, x: 280, y: 240, scale: 0.9, view: 'front', armL: [0.2, 0], armR: [-0.3, -0.3], holding: { R: bowHeld }, head: { expr: T > 71.2 ? 'calm' : 'neutral', turn: -0.4, look: [-0.8, 0.3], e: { brows: 'confused' }, blink: blinkAt(lt) } });
  drawDog(ctx, { x: 0, y: 300, scale: 0.5, pose: 'lie', ear: 0.6, eye: 'open', head: { dy: 20 } });
  return { grade: G.day.concat([['multiply', '#b0b8b8', 0.3]]), vignette: 0.6 };
});
// 33 – „Dann heult eine Sirene. Überall.“
S(72.35, 75.3, (ctx, lt, d, u, T) => {
  const on = smooth(0.4, 0.6, lt);
  cam(ctx, 0, -750, lerp(0.95, 1.02, u), 0, T, 0.6);
  Wd.forest(ctx, T, -150, { seed: 69, fog: 1.3 }); Wd.ground(ctx, T, -150, { seed: 69 });
  Wd.speaker(ctx, 230, -1250, 1.25, T, { lamp: on });
  for (let i = 0; i < 9; i++) { const p = clamp((lt - 0.5 - i * 0.08) / 2); if (p <= 0) continue; const bx = -600 + hash(i) * 1200 + p * 400 * (hash(i + 2) - 0.5), by = -1200 - p * 1600; ctx.strokeStyle = '#1c1812'; ctx.lineWidth = 8; ctx.beginPath(); const f = Math.sin(T * 20 + i) * 20; ctx.moveTo(bx - 30, by - f); ctx.lineTo(bx, by); ctx.lineTo(bx + 30, by - f); ctx.stroke(); }
  return { grade: G.day.concat([['multiply', '#c0a0a0', 0.3 * on]]), vignette: 0.7, red: on * (0.12 + 0.1 * Math.sin(T * 9)) };
});
// 34 – „Kompass winselt.“
S(75.3, 76.6, (ctx, lt, d, u, T) => {
  cam(ctx, 60, -100, 1.6, 0, T, 0.4);
  Wd.forest(ctx, T, -700, { seed: 68 }); Wd.ground(ctx, T, -200, { seed: 68 });
  drawDog(ctx, { x: 0, y: 160, pose: 'lie', ear: 0, eye: 'sad', head: { dy: 50, rot: 0.2 }, tail: -0.4 });
  return { grade: G.day.concat([['multiply', '#c0a0a0', 0.3]]), vignette: 0.7, red: 0.12 + 0.1 * Math.sin(T * 9) };
});
// 35 – „Und aus dem Wald dröhnt eine Stimme:“ + Lautsprecher „Phase zwei beginnt in zehn Minuten.“
S(76.6, 78.8, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -40, lerp(1.6, 1.9, ease.inOut(u)), 0, T, 0.5);
  Wd.forest(ctx, T, 1200, { seed: 70, fog: 1.6 });
  Wd.speaker(ctx, 0, 0, 1.6, T, { lamp: 1 });
  return { grade: G.day.concat([['multiply', '#b8a0a0', 0.35]]), vignette: 0.75, red: 0.1 + 0.08 * Math.sin(T * 9) };
});
S(78.8, 81.5, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -470, lerp(1.45, 1.6, u), 0, T, 0.6);
  graveSite(ctx, T, { dig: 0.8, pack: true, fog: 1.4 });
  drawFigure(ctx, { x: -230, y: 250, scale: 0.95, ...HB, armL: [0.3, 0], armR: [-0.3, 0], head: { expr: 'shock', turn: 0.3, look: [0.6, -0.6], blink: 0 } });
  drawFigure(ctx, { ...LE, x: 260, y: 240, scale: 0.95, armL: [0.2, 0], armR: [-0.3, -0.3], holding: { R: bowHeld }, head: { expr: 'scared', look: [-0.2, -0.8], blink: 0 } });
  return { grade: G.day.concat([['multiply', '#c0a0a0', 0.3]]), vignette: 0.7, red: 0.12 + 0.1 * Math.sin(T * 9), black: smooth(2.4, 2.7, lt) };
});
// 37 – Abspann: Nebel rollt heran
S(81.5, 200, (ctx, lt, d, u, T) => {
  cam(ctx, 0, -500, lerp(0.95, 1.02, clamp(lt / 3.9)), 0, T, 0.3);
  Wd.forest(ctx, T, -100, { seed: 71, fog: 1.6 });
  for (let i = 0; i < 4; i++) Wd.mist(ctx, T * (1 + i * 0.3), lerp(400, -300 - i * 200, clamp(lt / 3.5)), 0.6, { h: 420 });
  return { grade: G.day.concat([['multiply', '#8090a0', 0.45]]), vignette: 0.8, black: smooth(3.6, 3.9, lt), after: (c) => {
    reset(c);
    const k = clamp((lt - 0.2) / 0.4);
    c.save(); c.globalAlpha = k; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.translate(W / 2, 470); c.scale(lerp(1.3, 1, ease.back(k)), lerp(1.3, 1, ease.back(k)));
    c.font = '400 150px Anton'; c.lineWidth = 22; c.strokeStyle = '#111';
    c.strokeText('WAS IST', 0, -80); c.fillStyle = '#fff'; c.fillText('WAS IST', 0, -80);
    c.strokeText('PHASE ZWEI?', 0, 90); c.fillStyle = '#ff5b4d'; c.fillText('PHASE ZWEI?', 0, 90);
    c.restore();
    const k2 = clamp((lt - 0.9) / 0.4);
    c.save(); c.globalAlpha = k2; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '400 92px Anton'; c.lineWidth = 16; c.strokeStyle = '#111'; c.strokeText('FOLGE 5 KOMMT', W / 2, 1180); c.fillStyle = '#ff8a1f'; c.fillText('FOLGE 5 KOMMT', W / 2, 1180);
    c.font = '800 46px Montserrat'; c.lineWidth = 11;
    for (const [i, s] of ['WER IST DAS MÄDCHEN?', 'SCHREIB DEINE THEORIE'].entries()) { c.strokeText(s, W / 2, 1330 + i * 64); c.fillStyle = '#fff'; c.fillText(s, W / 2, 1330 + i * 64); }
    c.restore();
  } };
});

// ------------------------------------------------------------------ Bild zusammensetzen
function badgeText(t) {
  if (t < 2.1 || t >= 81.5) return null;
  if (t < 21.9) return 'TAG 2 · 09:16';
  return 'TAG 2 · 10:05';
}
export function render(ctx, t) {
  reset(ctx); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.s, d = Math.min(sh.e, duration) - sh.s;
  ctx.save(); const o = sh.draw(ctx, lt, d, clamp(lt / d), t) || {}; ctx.restore();
  post(ctx, t, o);
  if (t > 78.8 && t < 81.3) glitch(ctx, t, 0.25 + 0.25 * Math.abs(Math.sin(t * 13)));
  seriesHeader(ctx, 4, Math.min(smooth(0.2, 0.6, t), 1 - smooth(1.8, 2.1, t)));
  const bt = badgeText(t); if (bt) infoBadge(ctx, bt, 1);
  if (t > 18.9 && t < 21.6) nameCard(ctx, t - 18.9, 2.7, 'LENA', 'TRAUST DU IHR?', { color: '#7fc8f0', subColor: '#bfe9ff' });
  drawSubs(ctx, t, CHUNKS);
}

// ------------------------------------------------------------------ Sonderbilder
export const special = {
  mia: { w: 2600, h: 1500, draw(ctx) {
    reset(ctx); ctx.fillStyle = '#efe8d6'; ctx.fillRect(0, 0, 2600, 1500);
    ctx.fillStyle = '#22170f'; ctx.font = '400 84px Anton'; ctx.fillText('GRENZWALD – FIGURENBLATT: MIA („NUMMER 01“)', 60, 110);
    const lab = (s, x, y) => { ctx.fillStyle = '#22170f'; ctx.font = '800 32px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(s, x, y); ctx.textAlign = 'left'; };
    drawFigure(ctx, { char: MIA, x: 300, y: 1150, scale: 1.0, head: { expr: 'happy' } }); lab('vorne (17 Jahre)', 300, 1230);
    [['happy', 'fröhlich'], ['neutral', 'neutral'], ['sad', 'traurig'], ['scared', 'Angst']].forEach(([ex, n], i) => {
      ctx.save(); ctx.translate(720 + i * 260, 420); ctx.scale(0.9, 0.9); drawHead(ctx, { char: MIA, expr: ex }); ctx.restore(); lab(n, 720 + i * 260, 600);
    });
    Wd.photo(ctx, 940, 1000, 1.0, -0.04, { draw: (c) => photoScene(c, 0) }); lab('Foto (Original)', 940, 1240);
    Wd.photo(ctx, 1440, 1000, 1.0, 0.04, { draw: (c) => photoScene(c, 1) }); lab('Foto aus dem Grab', 1440, 1240); lab('(Gesicht verwischt)', 1440, 1280);
    ctx.font = '700 30px Montserrat';
    [['Haut', MIA.skin], ['Haare', MIA.hair], ['Haarband', MIA.band], ['Jacke', MIA.top], ['Augen', MIA.iris]].forEach(([n, c], i) => { const x = 1850 + (i % 3) * 230, y = 760 + Math.floor(i / 3) * 230; ctx.fillStyle = c; ctx.fillRect(x, y, 90, 90); ctx.strokeStyle = '#22170f'; ctx.lineWidth = 4; ctx.strokeRect(x, y, 90, 90); ctx.fillStyle = '#22170f'; ctx.fillText(n, x, y + 130); ctx.fillText(c, x, y + 170); });
    ctx.font = '600 30px Montserrat'; ctx.fillStyle = '#22170f';
    ctx.fillText('Deine Schwester, 17 · rotbraune Zöpfe mit gelben Bändern + gelbes Haarband · lila Jacke · ab Folge 4 nur auf Fotos, live ab Folge 19', 60, 1450);
  } },
  cover: { draw(ctx) {
    reset(ctx); ctx.save();
    cam(ctx, 0, -430, 1.2, 0, 3, 0);
    graveSite(ctx, 3, { dig: 0.8, pack: true, fog: 1.4 });
    drawFigure(ctx, { x: -150, y: 260, scale: 0.95, ...HB, sit: true, armL: [0.6, -1.6], armR: [-0.6, 1.6], over: (c, { shY }) => Wd.photo(c, 0, shY + 200, 0.3, 0.05, { draw: (cc) => photoScene(cc, 1) }), head: { expr: 'shock', look: [0, 0.8] } });
    drawFigure(ctx, { ...LE, x: 300, y: 250, scale: 0.9, armL: [0.2, 0], armR: [-0.3, -0.3], holding: { R: bowHeld }, head: { expr: 'neutral', turn: -0.4, look: [-0.8, 0.3], e: { brows: 'confused' } } });
    ctx.restore();
    post(ctx, 3, { grade: G.day.concat([['multiply', '#b0b8b8', 0.3]]), vignette: 0.6 });
    reset(ctx); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '400 200px Anton'; ctx.lineWidth = 30; ctx.strokeStyle = '#111';
    ctx.save(); ctx.translate(W / 2, 300); ctx.rotate(-0.03);
    ctx.strokeText('GRENZWALD', 0, 0); ctx.fillStyle = '#fff'; ctx.fillText('GRENZWALD', 0, 0);
    ctx.font = '900 64px Montserrat'; ctx.lineWidth = 16; ctx.strokeText('FOLGE 4', 0, 150); ctx.fillStyle = '#ff8a1f'; ctx.fillText('FOLGE 4', 0, 150);
    ctx.restore();
    ctx.font = '400 130px Anton'; ctx.lineWidth = 24; ctx.strokeText('MEIN EIGENES', W / 2, 1600); ctx.strokeText('GRAB', W / 2, 1740);
    ctx.fillStyle = '#fff'; ctx.fillText('MEIN EIGENES', W / 2, 1600); ctx.fillStyle = '#ffd21f'; ctx.fillText('GRAB', W / 2, 1740);
  } },
};

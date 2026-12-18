// 2D-Zeichentrickfiguren mit Skelett (Ausschnitt-Animation / Cut-out-Rig)
// Lokale Koordinaten: Ursprung zwischen den Füßen am Boden, y nach unten, Figur schaut nach rechts (+x).
// dir = -1 spiegelt die Figur. turn 0 = frontal, 1 = Dreiviertelansicht.
import { INK, cel, gloss, line, curve, P, ell, rr, poly, blob, limb, mix, tc, dark, light, rgba, clamp, lerp, wob, noise1, smooth } from './toon.js';

const PROPS = {
  adult: { thigh: 108, shin: 104, torso: 176, head: 1, hipX: 27, shX: 56, upper: 90, fore: 80, hand: 19, body: 1, neck: 14 },
  child: { thigh: 70, shin: 68, torso: 120, head: 0.9, hipX: 21, shX: 41, upper: 62, fore: 56, hand: 15, body: 0.76, neck: 10 },
  stout: { thigh: 104, shin: 100, torso: 176, head: 1, hipX: 32, shX: 64, upper: 90, fore: 80, hand: 20, body: 1.18, neck: 12 },
};

export function createChar(o = {}) {
  const c = {
    skin: '#f3c9a2', hair: '#3a2418', hairStyle: 'short', eye: '#3b2a1e', build: 'adult', outfit: 'general', hat: null,
    coat: '#28479a', coat2: '#c4202e', vest: '#f4f1e8', pants: '#f4f1e8', boots: '#1f1b22', gloves: null,
    nose: 'small', mustache: false, age: 0, blush: 0.35, brows: null, sideburns: false, seed: 1, ...o,
  };
  c.B = PROPS[c.build];
  c.pose = defaultPose();
  return c;
}
export function defaultPose() {
  return {
    x: 0, y: 0, s: 1, dir: 1, turn: 0.35, lean: 0, bob: 0, squash: 0,
    headTilt: 0, headNod: 0, headTurn: 0,
    armL: [0.12, -0.15], armR: [-0.12, 0.15], legL: [0.05, 0], legR: [-0.05, 0],
    handL: 'open', handR: 'open', holdL: null, holdR: null,
    mouth: 'neutral', open: 0, brow: 0, browIn: 0, blink: 0, squint: 0, look: [0, 0], tears: 0, sweat: 0,
    sway: 0, hatOn: true, alpha: 1, sitDown: 0, reach: 1,
  };
}
export function resetPose(c) { const p = c.pose; Object.assign(p, defaultPose(), { x: p.x, y: p.y, s: p.s, dir: p.dir }); return p; }

// ------------------------------------------------------------------ Animation
export function blinkAt(t, seed = 0) {
  const period = 3.1 + (seed % 5) * 0.37; const ph = ((t + seed * 0.71) % period) / period;
  const d = 0.13 / period; return ph < d ? Math.sin((ph / d) * Math.PI) : 0;
}
export function idle(c, t, k = 1) {
  const p = c.pose, s = c.seed;
  p.bob += Math.sin(t * 2.1 + s) * 2.2 * k; p.lean += wob(t, 0.35, s) * 0.025 * k;
  p.headTilt += wob(t, 0.5, s + 3) * 0.05 * k; p.armL[0] += Math.sin(t * 2.1 + s) * 0.025 * k; p.armR[0] -= Math.sin(t * 2.1 + s + 0.4) * 0.025 * k;
  p.blink = Math.max(p.blink, blinkAt(t, s)); p.sway += Math.sin(t * 1.7 + s) * 0.5;
  p.look[0] += wob(t, 0.3, s + 9) * 0.2 * k;
}
// Gehen: phase in Schritten (1 = ein Doppelschritt)
export function walk(c, phase, k = 1) {
  const p = c.pose, a = phase * Math.PI * 2;
  const sw = Math.sin(a) * 0.42 * k;
  p.legL = [sw, Math.max(0, -Math.cos(a)) * 0.75 * k + 0.05]; p.legR = [-sw, Math.max(0, Math.cos(a)) * 0.75 * k + 0.05];
  p.armL = [-sw * 0.8 + 0.05, -0.25 * k]; p.armR = [sw * 0.8 - 0.05, -0.25 * k];
  p.bob += -Math.abs(Math.cos(a)) * 9 * k + 4; p.lean += 0.05 * k; p.sway += Math.sin(a) * 2;
  p.turn = Math.max(p.turn, 0.75);
}
export function talk(c, t, k = 1, seed = 0) {
  const p = c.pose; const v = clamp(0.5 + 0.5 * noise1(t * 9, seed + c.seed) + 0.3 * Math.sin(t * 17 + seed));
  p.open = Math.max(p.open, v * k * 0.85); p.headNod += Math.sin(t * 6 + seed) * 0.02 * k; p.brow += Math.sin(t * 3) * 0.15 * k;
}
export const POSES = {
  sit: (p) => { p.sitDown = 1; p.legL = [1.5, 1.45]; p.legR = [1.4, 1.35]; },
  cross: (p) => { p.armL = [0.3, -2.25]; p.armR = [-0.3, 2.25]; p.handL = p.handR = 'fist'; },
  wave: (p, t, k = 1) => { p.armR = [-2.5 * k, (-0.4 + Math.sin(t * 10) * 0.45) * k]; p.handR = 'open'; },
  waveNear: (p, t, k = 1) => { p.armL = [-2.3 * k, (-0.5 + Math.sin(t * 10) * 0.45) * k]; p.handL = 'open'; },
  scope: (p) => { p.armL = [-1.95, -1.55]; p.handL = 'fist'; },
  write: (p, t) => { p.armL = [-1.1 + Math.sin(t * 7) * 0.05, -1.0 + Math.sin(t * 11) * 0.08]; p.handL = 'fist'; },
  rest: (p) => { p.armL = [0.12, -0.15]; p.armR = [-0.12, 0.15]; },
  vest: (p) => { p.armL = [0.12, -2.15]; p.handL = 'flat'; }, // Hand in der Weste (nahe Hand)
  behind: (p) => { p.armL = [-0.35, -0.6]; p.armR = [0.35, 0.6]; p.handL = p.handR = 'hidden'; },
  point: (p, k = 1) => { p.armR = [-2.0 * k, -0.15 * k]; p.handR = 'point'; },
  pointNear: (p, k = 1) => { p.armL = [-1.75 * k, -0.2 * k]; p.handL = 'point'; },
  armsUp: (p, k = 1) => { p.armL = [2.6 * k, 0.3 * k]; p.armR = [-2.6 * k, -0.3 * k]; p.handL = p.handR = 'fist'; },
  cheer: (p, t, k = 1) => { const w = Math.sin(t * 9) * 0.25; p.armL = [(2.5 + w) * k, 0.4 * k]; p.armR = [(-2.4 + w) * k, -0.5 * k]; p.handL = p.handR = 'fist'; },
  hips: (p) => { p.armL = [0.75, -1.9]; p.armR = [-0.75, 1.9]; p.handL = p.handR = 'fist'; },
  shrug: (p, k = 1) => { p.armL = [0.6 * k, -1.5 * k]; p.armR = [-0.6 * k, 1.5 * k]; p.handL = p.handR = 'open'; },
  crown: (p, k = 1) => { p.armL = [lerp(0.12, 2.85, k), lerp(-0.15, 0.95, k)]; p.armR = [lerp(-0.12, -2.85, k), lerp(0.15, -0.95, k)]; p.reach = 1 + 0.42 * k; p.handL = p.handR = 'grip'; },
};

// ------------------------------------------------------------------ Zeichnen
export function drawChar(ctx, c) {
  const p = c.pose, B = c.B;
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.s * p.dir, p.s); if (p.alpha < 1) ctx.globalAlpha *= p.alpha;
  const turn = clamp(p.turn, 0, 1);
  const hipY = -(B.thigh * (1 - (p.sitDown || 0)) + B.shin + 12) + p.bob * 0.6;
  // Schatten am Boden
  ctx.save(); ctx.globalAlpha *= 0.22; ctx.fillStyle = '#1a1020'; ctx.beginPath(); ctx.ellipse(6, 4, 70 * B.body, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  const longRobe = c.outfit === 'robe' || c.outfit === 'cassock' || c.outfit === 'dress' || c.outfit === 'toga' || c.outfit === 'romanToga' || c.outfit === 'gown';
  const hipL = [-B.hipX * (1 - turn * 0.3), hipY], hipR = [B.hipX * (1 - turn * 0.3), hipY];
  const side = turn > 0.3;
  // Beine
  const drawLegs = (which) => { if (!longRobe) for (const w of which) leg(ctx, c, w === 'L' ? hipL : hipR, w === 'L' ? p.legL : p.legR, w, turn); };
  if (c.outfit === 'robe') robeBack(ctx, c, hipY, turn);
  if (c.cloak) cloakBack(ctx, c, hipY, turn);
  if (side) { drawLegs(['R']); tails(ctx, c, hipY, turn); drawLegs(['L']); }
  else { tails(ctx, c, hipY, turn); drawLegs(['L', 'R']); }
  // Rumpf (mit Neigung um die Hüfte)
  ctx.save(); ctx.translate(0, hipY); ctx.rotate(p.lean); ctx.translate(0, -hipY);
  if (side) arm(ctx, c, 'R', hipY, turn, true);
  torso(ctx, c, hipY, turn);
  const neckY = hipY - B.torso;
  ctx.save(); ctx.translate(turn * 6, neckY + 6); ctx.rotate(p.headTilt + p.lean * 0.4); ctx.translate(0, p.headNod * 40);
  head(ctx, c, turn);
  ctx.restore();
  if (side) arm(ctx, c, 'L', hipY, turn, false);
  else { arm(ctx, c, 'R', hipY, turn, false); arm(ctx, c, 'L', hipY, turn, false); }
  ctx.restore();
  ctx.restore();
}

// ---- Bein
function leg(ctx, c, hip, [a, k], w, turn) {
  const B = c.B; ctx.save(); ctx.translate(hip[0], hip[1]); ctx.rotate(-a + (w === 'L' ? 0.02 : -0.02));
  const bootTop = c.outfit === 'general' || c.outfit === 'greycoat' || c.outfit === 'officer' ? 0.25 : 1.0;
  const bare = ['tunic', 'legionary', 'pirate'].includes(c.outfit); const pantsC = bare ? c.skin : c.pants, bootC = c.boots;
  // Oberschenkel
  cel(ctx, limb(B.thigh, 21 * B.body, 17 * B.body), pantsC, { lw: 5, off: 7 });
  ctx.translate(0, B.thigh); ctx.rotate(k);
  // Unterschenkel: Stiefel oder Strumpf
  if (bootTop < 1) {
    cel(ctx, limb(B.shin, 17 * B.body, 14 * B.body), bootC, { lw: 5, off: 6 });
    // Stiefelstulpe
    cel(ctx, rr(-19 * B.body, -6, 38 * B.body, 22, 8), mix(bootC, '#4a3a3a', 0.25), { lw: 4, off: 4 });
  } else {
    cel(ctx, limb(B.shin, 16 * B.body, 12 * B.body), bare ? c.skin : c.stockings || pantsC, { lw: 5, off: 6 });
    if (bare && c.sandals !== false) for (const yy of [B.shin - 8, B.shin - 30, B.shin - 52]) line(ctx, [-15 * B.body, yy, 13 * B.body, yy - 6], { lw: 4, color: tc('#6a4228') });
  }
  ctx.translate(0, B.shin); ctx.rotate(-k * 0.5 + a * 0.4);
  // Fuß zeigt nach vorn (+x) – frontal leicht nach außen
  const fl = (turn > 0.3 ? 40 : 30) * B.body, out = turn > 0.3 ? 1 : (w === 'L' ? -0.6 : 0.6);
  ctx.scale(out, 1);
  cel(ctx, P((q) => { q.moveTo(-14, -8); q.quadraticCurveTo(-16, 10, -6, 12); q.lineTo(fl + 6, 12); q.quadraticCurveTo(fl + 14, 0, fl - 4, -8); q.closePath(); }), c.shoes || bootC, { lw: 5, off: 4 });
  gloss(ctx, fl - 6, -2, 7, 3, 0.1, 0.25);
  ctx.restore();
}

// ---- Rockschöße hinter den Beinen
function tails(ctx, c, hipY, turn) {
  if (!['general', 'officer', 'grenadier', 'soldier', 'civil', 'greycoat', 'cadet', 'spy'].includes(c.outfit)) return;
  const B = c.B, p = c.pose; const len = c.outfit === 'greycoat' ? B.thigh + B.shin * 0.55 : c.outfit === 'cadet' ? B.thigh * 0.7 : B.thigh * 0.95;
  const sw = p.sway * 1.5;
  ctx.save(); ctx.translate(-turn * 18, hipY - 20);
  const wv = 46 * B.body * (c.outfit === 'greycoat' ? 1.35 : 1);
  const path = P((q) => { q.moveTo(-wv, 0); q.quadraticCurveTo(-wv - 8 + sw, len * 0.6, -wv * 0.8 + sw * 2, len); q.lineTo(wv * 0.8 + sw * 2, len); q.quadraticCurveTo(wv + 8 + sw, len * 0.6, wv, 0); q.closePath(); });
  cel(ctx, path, dark(c.coat, 0.18), { lw: 5, off: 8 });
  if (c.outfit !== 'greycoat' && c.outfit !== 'spy' && c.outfit !== 'civil') { line(ctx, [sw * 2, 10, sw * 2 + 2, len - 4], { lw: 3, color: rgba(INK, 0.5) }); cel(ctx, rr(-wv * 0.8 + sw * 2, len - 14, wv * 1.6, 14, 4), c.coat2, { lw: 3, off: 3 }); }
  ctx.restore();
}

function robeBack(ctx, c, hipY, turn) {
  // Schleppe / Mantel des Krönungsornats hinter der Figur
  const B = c.B, p = c.pose, sw = p.sway * 2;
  ctx.save();
  const top = hipY - B.torso + 20;
  const path = P((q) => { q.moveTo(-70, top); q.quadraticCurveTo(-190 + sw, -40, -230 + sw * 2, 4); q.lineTo(160 + sw * 2, 4); q.quadraticCurveTo(150 + sw, -60, 70, top); q.closePath(); });
  cel(ctx, path, '#9c1628', { lw: 5, off: 14 });
  // goldene Bienen/Sterne
  ctx.save(); ctx.clip(path); ctx.fillStyle = tc('#e8b84a');
  for (let i = 0; i < 26; i++) { const x = -200 + ((i * 53) % 340), y = top + 70 + ((i * 97) % Math.max(40, -top - 60)); if (y < -10) { ctx.beginPath(); ctx.arc(x + sw * (y - top) / -top, y, 4, 0, 7); ctx.fill(); } }
  ctx.restore();
  // Hermelinsaum
  cel(ctx, P((q) => { q.moveTo(-232 + sw * 2, 4); q.lineTo(162 + sw * 2, 4); q.lineTo(158 + sw * 2, -22); q.lineTo(-226 + sw * 2, -22); q.closePath(); }), '#f6f2ea', { lw: 4, off: 4 });
  ermineDots(ctx, -220 + sw * 2, -14, 370, 1);
  ctx.restore();
}
function ermineDots(ctx, x0, y0, w, rows) {
  ctx.fillStyle = tc('#1c1820');
  for (let r = 0; r < rows; r++) for (let x = x0 + (r % 2) * 18; x < x0 + w; x += 36) { ctx.beginPath(); ctx.moveTo(x, y0 + r * 22 - 5); ctx.lineTo(x + 4, y0 + r * 22 + 6); ctx.lineTo(x - 4, y0 + r * 22 + 6); ctx.closePath(); ctx.fill(); }
}

// ---- Rumpf mit Kleidung
function torso(ctx, c, hipY, turn) {
  const B = c.B, p = c.pose; const top = hipY - B.torso, bw = B.body;
  const sx = B.shX * bw * (1 - turn * 0.22) + 8, wx = 40 * bw * (1 - turn * 0.2), cx = turn * 10;
  const o = c.outfit;
  ctx.save();
  if (o === 'robe' || o === 'cassock' || o === 'dress' || o === 'toga' || o === 'romanToga' || o === 'gown') {
    // langes Gewand bis zum Boden
    const col = o === 'robe' ? '#f2ecdc' : o === 'cassock' ? '#f3f1ea' : o === 'toga' ? '#b92a2f' : o === 'romanToga' ? (c.coat || '#f3eee2') : c.coat;
    const hem = 4, bot = o === 'robe' ? 105 : o === 'dress' || o === 'gown' ? 95 : o === 'romanToga' ? 92 : 80;
    const path = P((q) => { q.moveTo(cx - sx + 6, top + 6); q.quadraticCurveTo(cx - sx - 6, top + 40, cx - wx - 4, hipY - 30); q.quadraticCurveTo(cx - bot - 6, -60 + p.sway, cx - bot + p.sway, hem); q.lineTo(cx + bot + p.sway, hem); q.quadraticCurveTo(cx + bot + 6, -60 + p.sway, cx + wx + 4, hipY - 30); q.quadraticCurveTo(cx + sx + 6, top + 40, cx + sx - 6, top + 6); q.quadraticCurveTo(cx, top - 6, cx - sx + 6, top + 6); q.closePath(); });
    cel(ctx, path, col, { lw: 5, off: 12 });
    // Falten
    for (const fx of [-0.5, 0, 0.45]) curve(ctx, cx + fx * bot * 0.6, hipY + 10, cx + fx * bot * 0.8 + p.sway, -80, cx + fx * bot + p.sway, -6, { lw: 3, color: rgba(INK, 0.35) });
    if (o === 'robe') {
      // Goldbordüre vorn + Hermelinkragen
      line(ctx, [cx - 6, top + 40, cx - 10 + p.sway, -4], { lw: 10, color: tc('#e2b24a') });
      const cape = P((q) => { q.moveTo(cx - sx - 18, top + 18); q.quadraticCurveTo(cx, top + 95, cx + sx + 18, top + 18); q.quadraticCurveTo(cx + sx * 0.6, top - 12, cx, top - 6); q.quadraticCurveTo(cx - sx * 0.6, top - 12, cx - sx - 18, top + 18); q.closePath(); });
      cel(ctx, cape, '#f7f3ec', { lw: 5, off: 6 }); ctx.save(); ctx.clip(cape); ermineDots(ctx, cx - sx - 20, top + 6, sx * 2 + 40, 4); ctx.restore();
      // Halstuch (Jabot)
      cel(ctx, blob([cx - 12, top + 4, cx + 12, top + 4, cx + 8, top + 34, cx, top + 44, cx - 8, top + 34]), '#ffffff', { lw: 3, off: 3 });
    }
    if (o === 'cassock') {
      // rote Mozzetta (Schulterumhang) + Brustkreuz
      const cape = P((q) => { q.moveTo(cx - sx - 10, top + 20); q.quadraticCurveTo(cx - sx - 6, top + 80, cx, top + 86); q.quadraticCurveTo(cx + sx + 6, top + 80, cx + sx + 10, top + 20); q.quadraticCurveTo(cx, top - 10, cx - sx - 10, top + 20); q.closePath(); });
      cel(ctx, cape, '#b51f2b', { lw: 5, off: 6 });
      line(ctx, [cx, top + 50, cx, top + 120], { lw: 6, color: tc('#e2b24a') }); line(ctx, [cx - 14, top + 72, cx + 14, top + 72], { lw: 6, color: tc('#e2b24a') });
      for (let y = top + 100; y < -30; y += 34) { ctx.fillStyle = tc('#c9c3b5'); ctx.beginPath(); ctx.arc(cx, y + 30, 3.5, 0, 7); ctx.fill(); }
    }
    if (o === 'romanToga') {
      // Saum (Purpurstreifen bei Amtsträgern) + Faltenbausch (Umbo) über die Brust zur Schulter
      if (c.stripe) { ctx.save(); ctx.clip(path); line(ctx, [cx - bot - 20, -10, cx + bot + 20, -10], { lw: 14, color: tc(c.stripe) }); ctx.restore(); }
      const drape = P((q) => { q.moveTo(cx - sx - 4, top + 4); q.quadraticCurveTo(cx - sx + 30, top - 8, cx - sx + 46, top + 6); q.quadraticCurveTo(cx + 10, hipY - 60, cx + wx + 14, hipY + 10); q.quadraticCurveTo(cx + wx + 10, hipY + 40, cx + wx - 10, hipY + 44); q.quadraticCurveTo(cx - 20, hipY - 20, cx - sx - 4, top + 34); q.closePath(); });
      cel(ctx, drape, light(c.coat || '#f3eee2', 0.15), { lw: 4.5, off: 7 });
      for (const k of [0.3, 0.55, 0.8]) curve(ctx, cx - sx + 10 + k * 20, top + 20 + k * 30, cx - 10 + k * 60, hipY - 80 + k * 60, cx + wx * k, hipY + k * 30, { lw: 2.6, color: rgba(INK, 0.35) });
      if (c.stripe) line(ctx, [cx - sx + 40, top + 8, cx + wx + 8, hipY + 30], { lw: 6, color: tc(c.stripe) });
    }
    if (o === 'gown') {
      // ägyptisches Kleid mit breitem Schmuckkragen
      cel(ctx, rr(cx - wx - 2, hipY - 40, (wx + 2) * 2, 14, 5), '#e2b24a', { lw: 3, off: 2 });
      const col2 = P((q) => { q.moveTo(cx - sx - 2, top + 8); q.quadraticCurveTo(cx, top + 92, cx + sx + 2, top + 8); q.quadraticCurveTo(cx, top + 30, cx - sx - 2, top + 8); q.closePath(); });
      cel(ctx, col2, '#e2b24a', { lw: 4, off: 4, hi: 0.3 });
      ctx.save(); ctx.clip(col2); for (let i = 0; i < 3; i++) { ctx.strokeStyle = tc(['#2f6fb0', '#c4202e', '#2a9a7a'][i]); ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(cx, top - 10, Math.max(4, sx - 10 - i * 14), Math.max(4, 70 - i * 16), 0, 0.15, Math.PI - 0.15); ctx.stroke(); } ctx.restore();
    }
    if (o === 'toga') { line(ctx, [cx - sx + 4, top + 16, cx + wx, hipY + 20], { lw: 16, color: tc('#f1ebde') }); }
    if (o === 'dress') { cel(ctx, rr(cx - wx - 2, hipY - 40, (wx + 2) * 2, 18, 6), c.coat2 || '#f1e6d0', { lw: 3, off: 3 }); cel(ctx, P((q) => { q.moveTo(cx - sx * 0.7, top + 4); q.quadraticCurveTo(cx, top + 52, cx + sx * 0.7, top + 4); q.closePath(); }), '#f4ead8', { lw: 3, off: 3 }); }
    ctx.restore(); return;
  }
  if (o === 'tunic' || o === 'legionary' || o === 'gaul' || o === 'pirate') { shortGarment(ctx, c, top, hipY, sx, wx, cx, bw); ctx.restore(); return; }
  const coatLen = o === 'greycoat' ? 40 : o === 'cadet' ? 18 : 26;
  // Grundform Rock
  const coat = P((q) => {
    q.moveTo(cx - sx + 8, top + 4);
    q.quadraticCurveTo(cx - sx - 8, top + 30, cx - sx + 2, top + 60);
    q.quadraticCurveTo(cx - wx - 6, hipY - 40, cx - wx - 10 - (o === 'greycoat' ? 14 : 0), hipY + coatLen);
    q.lineTo(cx + wx + 10 + (o === 'greycoat' ? 14 : 0), hipY + coatLen);
    q.quadraticCurveTo(cx + wx + 6, hipY - 40, cx + sx - 2, top + 60);
    q.quadraticCurveTo(cx + sx + 8, top + 30, cx + sx - 8, top + 4);
    q.quadraticCurveTo(cx, top - 8, cx - sx + 8, top + 4); q.closePath();
  });
  cel(ctx, coat, c.coat, { lw: 5, off: 11 });
  ctx.save(); ctx.clip(coat);
  if (o === 'general' || o === 'officer' || o === 'grenadier' || o === 'soldier' || o === 'cadet') {
    // Weste (V-Ausschnitt) + rote Paspel + Knöpfe
    const vx = cx + turn * 8, vw = 30 * bw;
    const vest = poly([vx - vw, top - 2, vx + vw, top - 2, vx + vw * 0.75, hipY + 10, vx, hipY + 30, vx - vw * 0.75, hipY + 10]);
    cel(ctx, vest, o === 'soldier' ? '#f1ece0' : c.vest, { lw: 4, off: 6 });
    if (o !== 'cadet') { // weiße Revers (Grenadier) bzw. rote Kanten
      const lapC = o === 'general' ? c.coat : '#f4f1e8';
      for (const sgn of [-1, 1]) cel(ctx, poly([vx + sgn * vw, top, vx + sgn * (vw + 22), top + 10, vx + sgn * (vw + 14), hipY - 30, vx + sgn * (vw * 0.8), hipY - 20]), lapC, { lw: 4, off: 4 });
      line(ctx, [vx - vw - 2, top + 4, vx - vw * 0.78, hipY - 12], { lw: 5, color: tc(c.coat2) }); line(ctx, [vx + vw + 2, top + 4, vx + vw * 0.78, hipY - 12], { lw: 5, color: tc(c.coat2) });
    }
    for (let i = 0; i < 5; i++) { const y = top + 30 + i * (B.torso - 60) / 4; ctx.fillStyle = tc('#e7b94c'); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(vx + turn * 2, y, 4.5 * bw, 0, 7); ctx.fill(); ctx.stroke(); }
    // Gürtel/Schärpe
    if (o === 'general') { cel(ctx, rr(cx - wx - 12, hipY - 30, (wx + 12) * 2, 20, 5), '#e2b24a', { lw: 3, off: 3 }); }
    if (o === 'grenadier' || o === 'soldier') { line(ctx, [cx - sx, top + 10, cx + wx + 6, hipY - 6], { lw: 12, color: tc('#f6f3ea') }); line(ctx, [cx - sx, top + 10, cx + wx + 6, hipY - 6], { lw: 2, color: rgba(INK, 0.4) }); }
  } else if (o === 'greycoat') {
    line(ctx, [cx + turn * 6, top + 10, cx + turn * 6, hipY + 40], { lw: 3, color: rgba(INK, 0.55) });
    for (let i = 0; i < 4; i++) { ctx.fillStyle = tc('#3b3e46'); ctx.beginPath(); ctx.arc(cx + turn * 6 + 12, top + 40 + i * 34, 4.5, 0, 7); ctx.fill(); }
    // grüner Uniformkragen darunter
    cel(ctx, poly([cx - 22, top - 2, cx + 22, top - 2, cx + 12, top + 26, cx - 12, top + 26]), '#2f6a43', { lw: 3, off: 3 });
  } else if (o === 'civil' || o === 'spy') {
    const vx = cx + turn * 8, vw = 24 * bw;
    cel(ctx, poly([vx - vw, top - 2, vx + vw, top - 2, vx + vw * 0.7, hipY - 4, vx - vw * 0.7, hipY - 4]), c.vest, { lw: 4, off: 5 });
    for (let i = 0; i < 4; i++) { ctx.fillStyle = tc('#d6b25a'); ctx.beginPath(); ctx.arc(vx, top + 30 + i * 30, 3.5, 0, 7); ctx.fill(); }
    cel(ctx, blob([vx - 10, top, vx + 10, top, vx + 6, top + 26, vx, top + 34, vx - 6, top + 26]), '#ffffff', { lw: 3, off: 2 });
  } else if (o === 'sansculotte') {
    // kurze Jacke (Carmagnole) über gestreiftem Hemd
    ctx.fillStyle = tc('#efe6d4'); ctx.fillRect(cx - 22, top, 44, B.torso);
    for (let x = cx - 22; x < cx + 22; x += 12) { ctx.fillStyle = tc('#c33a3a'); ctx.fillRect(x, top, 5, B.torso); }
    line(ctx, [cx - 22, top, cx - 22, hipY + 20], { lw: 3 }); line(ctx, [cx + 22, top, cx + 22, hipY + 20], { lw: 3 });
    cel(ctx, rr(cx - wx - 12, hipY - 24, (wx + 12) * 2, 18, 5), '#2c5bb0', { lw: 3, off: 3 });
  }
  ctx.restore();
  // Kragen
  if (o === 'general' || o === 'officer' || o === 'grenadier' || o === 'soldier' || o === 'cadet') {
    cel(ctx, P((q) => { q.moveTo(cx - 30 * bw, top + 2); q.lineTo(cx - 24 * bw, top - 18); q.quadraticCurveTo(cx, top - 10, cx + 24 * bw, top - 18); q.lineTo(cx + 30 * bw, top + 2); q.quadraticCurveTo(cx, top + 14, cx - 30 * bw, top + 2); q.closePath(); }), c.coat2, { lw: 4, off: 4 });
    // Halsbinde
    cel(ctx, rr(cx - 14 * bw, top - 12, 28 * bw, 12, 4), '#1d1b22', { lw: 3, off: 2, shade: 0 });
  }
  if (o === 'greycoat') cel(ctx, P((q) => { q.moveTo(cx - sx - 4, top + 14); q.quadraticCurveTo(cx, top + 48, cx + sx + 4, top + 14); q.quadraticCurveTo(cx, top - 14, cx - sx - 4, top + 14); q.closePath(); }), mix(c.coat, '#000000', 0.06), { lw: 4, off: 5 });
  // Epauletten
  if (c.epaulettes) for (const sgn of turn > 0.3 ? [-1] : [-1, 1]) {
    ctx.save(); ctx.translate(cx + sgn * (sx - 14), top + 8);
    cel(ctx, ell(0, 0, 24 * bw, 11 * bw, sgn * 0.15), '#e8b94a', { lw: 4, off: 3, hi: 0.4 });
    for (let i = -3; i <= 3; i++) line(ctx, [i * 6 * bw, 8, i * 6.6 * bw + sgn * 2, 26], { lw: 4, color: tc('#d9a43a') });
    ctx.restore();
  }
  ctx.restore();
}

function shortGarment(ctx, c, top, hipY, sx, wx, cx, bw) {
  const o = c.outfit, p = c.pose; const hem = hipY + (o === 'gaul' ? 34 : 46);
  const body = P((q) => { q.moveTo(cx - sx + 8, top + 4); q.quadraticCurveTo(cx - sx - 8, top + 30, cx - sx + 2, top + 60); q.quadraticCurveTo(cx - wx - 6, hipY - 40, cx - wx - 18 + p.sway, hem); q.lineTo(cx + wx + 18 + p.sway, hem); q.quadraticCurveTo(cx + wx + 6, hipY - 40, cx + sx - 2, top + 60); q.quadraticCurveTo(cx + sx + 8, top + 30, cx + sx - 8, top + 4); q.quadraticCurveTo(cx, top - 8, cx - sx + 8, top + 4); q.closePath(); });
  cel(ctx, body, c.coat, { lw: 5, off: 10 });
  ctx.save(); ctx.clip(body);
  if (o === 'gaul') { ctx.strokeStyle = rgba(c.coat2 || '#2a5a3a', 0.55); ctx.lineWidth = 6; for (let x = cx - 120; x < cx + 120; x += 26) { ctx.beginPath(); ctx.moveTo(x, top - 20); ctx.lineTo(x, hem + 10); ctx.stroke(); } for (let y = top; y < hem; y += 26) { ctx.beginPath(); ctx.moveTo(cx - 120, y); ctx.lineTo(cx + 120, y); ctx.stroke(); } }
  for (const f of [-0.5, 0.1, 0.6]) curve(ctx, cx + f * wx, hipY - 10, cx + f * wx * 1.1 + p.sway, hipY + 20, cx + f * wx * 1.2 + p.sway, hem, { lw: 2.6, color: rgba(INK, 0.3) });
  if (o === 'legionary') {
    // Schienenpanzer (Lorica): Bänder um den Rumpf
    const mc = '#a9afb8';
    for (let i = 0; i < 6; i++) { const y = top + 26 + i * 22; cel(ctx, rr(cx - sx - 10, y, (sx + 10) * 2, 24, 4), mc, { lw: 3.5, off: 3, hi: 0.25 }); }
    cel(ctx, rr(cx - sx - 10, top - 4, (sx + 10) * 2, 34, 8), mc, { lw: 4, off: 4, hi: 0.3 });
    // Pteryges (Lederstreifen)
    for (let i = -3; i <= 3; i++) cel(ctx, rr(cx + i * 15 - 6, hipY - 4, 12, 44, 3), '#7a4a2a', { lw: 3, off: 2 });
  }
  ctx.restore();
  // Gürtel
  cel(ctx, rr(cx - wx - 10, hipY - 30, (wx + 10) * 2, 16, 5), o === 'legionary' ? '#6a4228' : c.belt || '#6a4a2e', { lw: 3.5, off: 2 });
  if (o === 'legionary') { cel(ctx, ell(cx, hipY - 22, 9, 8), '#e2b24a', { lw: 3, off: 2 }); cel(ctx, P((q) => { q.moveTo(cx - 32, top - 6); q.quadraticCurveTo(cx, top + 18, cx + 32, top - 6); q.quadraticCurveTo(cx, top + 2, cx - 32, top - 6); q.closePath(); }), '#c4202e', { lw: 3.5, off: 2 }); }
  else { // Halsausschnitt
    cel(ctx, P((q) => { q.moveTo(cx - 26, top - 4); q.quadraticCurveTo(cx, top + 24, cx + 26, top - 4); q.quadraticCurveTo(cx, top + 4, cx - 26, top - 4); q.closePath(); }), c.skin, { lw: 3.5, off: 2 });
  }
  if (c.clavi) for (const sg of [-1, 1]) line(ctx, [cx + sg * 22, top + 4, cx + sg * 26, hem - 6], { lw: 7, color: tc(c.clavi) });
}
function cloakBack(ctx, c, hipY, turn) {
  const B = c.B, p = c.pose, sw = p.sway * 2; const top = hipY - B.torso + 10; const len = c.cloakLen || 0.75;
  const yb = lerp(top, 0, len);
  const path = P((q) => { q.moveTo(-60, top); q.quadraticCurveTo(-120 + sw, (top + yb) / 2, -130 + sw * 2, yb); q.lineTo(110 + sw * 2, yb); q.quadraticCurveTo(110 + sw, (top + yb) / 2, 60, top); q.closePath(); });
  cel(ctx, path, c.cloak, { lw: 5, off: 12 });
}

// ---- Arm (side: 'L' nahe/links, 'R' fern/rechts)
function arm(ctx, c, side, hipY, turn, far) {
  const B = c.B, p = c.pose, bw = B.body; const top = hipY - B.torso; const sgn = side === 'L' ? -1 : 1;
  const sx = (B.shX * bw * (1 - turn * 0.22)) * sgn + turn * 10 - (far ? turn * 26 : 0);
  const [a, e] = side === 'L' ? p.armL : p.armR; const hand = side === 'L' ? p.handL : p.handR; const hold = side === 'L' ? p.holdL : p.holdR;
  const shortSl = ['tunic','legionary','romanToga','gaul','pirate'].includes(c.outfit) || c.outfit === 'gown';
  const sleeve = c.outfit === 'robe' ? '#f2ecdc' : c.outfit === 'cassock' ? '#f3f1ea' : c.outfit === 'sansculotte' ? '#efe6d4' : c.outfit === 'toga' ? '#b92a2f' : c.outfit === 'romanToga' ? (c.tunic || '#efe8da') : c.outfit === 'gown' ? c.skin : c.coat;
  const cuff = c.outfit === 'robe' ? '#e2b24a' : c.outfit === 'cassock' ? '#f3f1ea' : c.outfit === 'sansculotte' ? '#efe6d4' : c.outfit === 'greycoat' ? c.coat : c.outfit === 'dress' ? '#f4ead8' : c.coat2;
  ctx.save(); ctx.translate(sx, top + 22); ctx.rotate(a);
  if (far) ctx.globalAlpha *= 1;
  const ru = B.upper * (p.reach || 1), rf = B.fore * (p.reach || 1);
  if (shortSl) { cel(ctx, limb(ru, 16 * bw, 14 * bw), c.skin, { lw: 5, off: 7 }); if (c.outfit !== 'gown') cel(ctx, limb(ru * 0.42, 21 * bw, 19 * bw), c.outfit === 'legionary' ? '#9aa3ad' : c.coat, { lw: 4.5, off: 5 }); }
  else cel(ctx, limb(ru, 17 * bw, 14 * bw), sleeve, { lw: 5, off: 7 });
  ctx.translate(0, ru); ctx.rotate(e);
  cel(ctx, limb(rf, 14 * bw, 12.5 * bw), shortSl ? c.skin : sleeve, { lw: 5, off: 6 });
  if (hand !== 'hidden' && !shortSl) cel(ctx, rr(-15 * bw, rf - 16, 30 * bw, 18, 6), cuff, { lw: 4, off: 3 });
  if (c.bracelet && hand !== 'hidden') cel(ctx, rr(-14 * bw, rf - 14, 28 * bw, 9, 4), '#e2b24a', { lw: 3, off: 2 });
  ctx.translate(0, rf + 6);
  { const m = ctx.getTransform(); (c.hands || (c.hands = {}))[side] = [m.e, m.f, Math.hypot(m.a, m.b)]; }
  if (hand !== 'hidden' && hand !== 'flat') drawHand(ctx, c, hand, B.hand, sgn);
  if (hand === 'flat') { ctx.save(); ctx.globalAlpha *= 0.0; ctx.restore(); }
  if (hold) { ctx.save(); ctx.translate(0, B.hand * 0.6); hold(ctx, a + e + p.lean); ctx.restore(); if (hand !== 'hidden' && hand !== 'flat') drawThumb(ctx, c, B.hand); }
  ctx.restore();
}
function drawHand(ctx, c, kind, r, sgn) {
  const col = c.gloves || c.skin;
  if (kind === 'point') {
    cel(ctx, rr(-4, r * 0.3, 10, r * 2.2, 5), col, { lw: 4, off: 2 });
    cel(ctx, ell(0, r * 0.2, r * 0.95, r * 0.85), col, { lw: 4, off: 4 });
    return;
  }
  if (kind === 'fist' || kind === 'grip') { cel(ctx, ell(0, r * 0.35, r * 0.95, r * 0.9), col, { lw: 4, off: 4 }); line(ctx, [-r * 0.5, r * 0.5, r * 0.4, r * 0.5], { lw: 2.5, color: rgba(INK, 0.5) }); return; }
  // offene Hand mit Fingern
  const hp = P((q) => { q.moveTo(-r, -r * 0.2); q.quadraticCurveTo(-r * 1.2, r * 0.9, -r * 0.6, r * 1.6); q.lineTo(-r * 0.2, r * 1.9); q.lineTo(r * 0.2, r * 1.95); q.lineTo(r * 0.6, r * 1.75); q.quadraticCurveTo(r * 1.15, r * 0.9, r, -r * 0.2); q.closePath(); });
  cel(ctx, hp, col, { lw: 4, off: 4 });
  cel(ctx, ell(r * 0.95, r * 0.4, r * 0.35, r * 0.6, -0.5), col, { lw: 3.5, off: 2 });
  for (const fx of [-0.3, 0.1]) line(ctx, [fx * r, r * 1.2, fx * r, r * 1.75], { lw: 2.2, color: rgba(INK, 0.45) });
}
function drawThumb(ctx, c, r) { cel(ctx, ell(r * 0.55, r * 0.1, r * 0.42, r * 0.5, -0.4), c.gloves || c.skin, { lw: 3.5, off: 2 }); }

// ---- Kopf
function head(ctx, c, turnBody) {
  const p = c.pose, B = c.B; const k = B.head; const turn = clamp(turnBody * 0.8 + p.headTurn, -1, 1);
  ctx.save(); ctx.scale(k, k);
  const cy = -92; // Kopfmitte über dem Hals
  // Hals
  cel(ctx, rr(-15, -30, 30, 40, 10), c.skin, { lw: 5, off: 5 });
  ctx.translate(0, cy);
  const fx = turn * 34;
  hairBack(ctx, c, turn);
  // Ohr (nahe Seite)
  const earX = turn > 0.25 ? -70 + turn * 26 : -74;
  cel(ctx, ell(earX, 8, 14, 20), c.skin, { lw: 4.5, off: 4 }); curve(ctx, earX + 2, -2, earX - 6, 8, earX + 2, 18, { lw: 2.5, color: rgba(INK, 0.5) });
  if (turn < 0.3) { cel(ctx, ell(74, 8, 14, 20), c.skin, { lw: 4.5, off: 4 }); }
  // Kopfform
  const hw = 76 - turn * 6, jaw = c.jaw || 1;
  const shape = blob([0, -92, hw * 0.78 + fx * 0.25, -78, hw + fx * 0.15, -20, hw * 0.92 + fx * 0.4, 34, hw * 0.55 * jaw + fx * 0.7, 74, fx * 0.9, 90, -hw * 0.55 * jaw + fx * 0.5, 76, -hw * 0.94 + fx * 0.2, 34, -hw - fx * 0.05, -20, -hw * 0.78, -78], 0.55);
  cel(ctx, shape, c.skin, { lw: 5, off: 10 });
  // Wangen
  if (c.blush) { ctx.save(); ctx.globalAlpha *= c.blush; ctx.fillStyle = tc('#f0857a'); ctx.beginPath(); ctx.ellipse(fx - 44 + turn * 10, 34, 15, 9, 0, 0, 7); ctx.ellipse(fx + 44 - turn * 6, 34, 15 * (1 - turn * 0.4), 9, 0, 0, 7); ctx.fill(); ctx.restore(); }
  // Alter: Falten
  if (c.age > 0) { ctx.save(); ctx.globalAlpha *= c.age; curve(ctx, fx - 40, 44, fx - 30, 58, fx - 22, 66, { lw: 3, color: rgba(INK, 0.5) }); curve(ctx, fx + 40, 44, fx + 30, 58, fx + 22, 66, { lw: 3, color: rgba(INK, 0.5) }); line(ctx, [fx - 20, -44, fx + 20, -44], { lw: 2.5, color: rgba(INK, 0.35) }); ctx.restore(); }
  eyes(ctx, c, fx, turn);
  nose(ctx, c, fx, turn);
  if (c.beard) { const bw = hw * 0.93; cel(ctx, P((q) => { q.moveTo(-bw + fx * 0.2, 6); q.quadraticCurveTo(-bw * 0.9 + fx * 0.3, 100, fx * 0.9, 108); q.quadraticCurveTo(bw * 0.9 + fx * 0.5, 100, bw + fx * 0.4, 6); q.quadraticCurveTo(bw * 0.7 + fx * 0.5, 58, fx + 30, 46); q.quadraticCurveTo(fx, 40, fx - 30, 46); q.quadraticCurveTo(-bw * 0.7 + fx * 0.3, 58, -bw + fx * 0.2, 6); q.closePath(); }), c.beardCol || c.hair, { lw: 3.5, off: 4 }); }
  if (c.mustache === 'big') { cel(ctx, P((q) => { q.moveTo(fx, 40); q.quadraticCurveTo(fx - 40, 30, fx - 56, 80); q.quadraticCurveTo(fx - 30, 58, fx, 50); q.quadraticCurveTo(fx + 30, 58, fx + 56, 80); q.quadraticCurveTo(fx + 40, 30, fx, 40); q.closePath(); }), c.hair, { lw: 3.5, off: 3 }); }
  else if (c.mustache) { cel(ctx, P((q) => { q.moveTo(fx - 4, 42); q.quadraticCurveTo(fx - 30, 34, fx - 38, 50); q.quadraticCurveTo(fx - 20, 48, fx, 48); q.quadraticCurveTo(fx + 20, 48, fx + 36, 50); q.quadraticCurveTo(fx + 28, 34, fx + 4, 42); q.closePath(); }), c.hair, { lw: 3, off: 3 }); }
  mouth(ctx, c, fx + turn * 4, turn);
  hairFront(ctx, c, turn, fx);
  if (p.tears > 0) { ctx.save(); ctx.globalAlpha *= p.tears; ctx.fillStyle = '#9fd3ff'; ctx.beginPath(); ctx.ellipse(fx - 30, 30 + (p.tears * 30), 5, 8, 0, 0, 7); ctx.fill(); ctx.restore(); }
  if (p.sweat > 0) { ctx.save(); ctx.globalAlpha *= p.sweat; cel(ctx, P((q) => { q.moveTo(fx + 66, -40); q.quadraticCurveTo(fx + 80, -18, fx + 70, -12); q.quadraticCurveTo(fx + 58, -18, fx + 66, -40); }), '#bfe6ff', { lw: 3, off: 2 }); ctx.restore(); }
  if (c.hat && p.hatOn) hat(ctx, c, c.hat, turn, fx);
  ctx.restore();
}

function eyes(ctx, c, fx, turn) {
  const p = c.pose; const gap = 33 - turn * 6;
  for (const sgn of [-1, 1]) {
    const far = sgn > 0 && turn > 0.2; const sc = far ? 1 - turn * 0.22 : 1;
    const ex = fx + sgn * gap * (sgn > 0 ? 1 - turn * 0.15 : 1), ey = 2;
    ctx.save(); ctx.translate(ex, ey); ctx.scale(sc, 1);
    const open = clamp(1 - p.blink) * (1 - p.squint * 0.45);
    const rx = c.build === 'child' ? 21 : 19, ry = c.build === 'child' ? 26 : 23;
    const white = ell(0, 0, rx, ry);
    if (open > 0.06) {
      cel(ctx, white, '#ffffff', { lw: 4, off: 3, shade: 0.12 });
      ctx.save(); ctx.clip(white);
      const lx = clamp(p.look[0], -1, 1) * 6 + turn * 4, ly = clamp(p.look[1], -1, 1) * 6;
      ctx.fillStyle = tc(c.eye); ctx.beginPath(); ctx.ellipse(lx, ly + 2, rx * 0.68, ry * 0.68, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#120c12'; ctx.beginPath(); ctx.ellipse(lx, ly + 2, rx * 0.38, ry * 0.4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(lx - 5, ly - 4, 4.6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(lx + 3.5, ly + 6, 1.6, 0, 7); ctx.fill();
      // Oberlid
      const lidY = -ry + (1 - open) * ry * 2;
      ctx.fillStyle = tc(c.skin); ctx.beginPath(); ctx.moveTo(-rx - 4, -ry - 4); ctx.lineTo(rx + 4, -ry - 4); ctx.lineTo(rx + 4, lidY + sgn * p.browIn * 3); ctx.quadraticCurveTo(0, lidY + 6, -rx - 4, lidY - sgn * p.browIn * 3); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); // Wimpernlinie
      if (lidY > -ry + 3) { ctx.beginPath(); ctx.moveTo(-rx + 2, lidY + 1); ctx.quadraticCurveTo(0, lidY + 6, rx - 2, lidY + 1); ctx.stroke(); }
    } else {
      // geschlossen: Lidlinie (bei Lachen nach oben gebogen)
      const happy = p.mouth === 'grin' || p.mouth === 'laugh';
      curve(ctx, -rx, 2, 0, happy ? -14 : 10, rx, 2, { lw: 5 });
    }
    // Augenbrauen
    const by = -ry - 12 - p.brow * 10; const tilt = (p.browIn * 0.35 + (p.brow < 0 ? -p.brow * 0.25 : 0)) * -sgn;
    ctx.save(); ctx.translate(0, by); ctx.rotate(tilt);
    cel(ctx, P((q) => { q.moveTo(-rx - 3, 5); q.quadraticCurveTo(0, -11 - p.brow * 2, rx + 3, 3); q.quadraticCurveTo(0, -1 - p.brow * 2, -rx - 3, 5); q.closePath(); }), c.brows || c.hair, { lw: 4.5, off: 2, shade: 0 });
    ctx.restore();
    ctx.restore();
  }
}
function nose(ctx, c, fx, turn) {
  const nx = fx + turn * 14, ny = 26;
  if (c.nose === 'long') { cel(ctx, P((q) => { q.moveTo(nx - 4, ny - 26); q.quadraticCurveTo(nx + 16 + turn * 8, ny + 4, nx + 8, ny + 10); q.quadraticCurveTo(nx - 6, ny + 14, nx - 10, ny + 6); q.closePath(); }), c.skin, { lw: 4, off: 3 }); return; }
  if (c.nose === 'round') { cel(ctx, ell(nx, ny, 13, 11), c.skin, { lw: 4, off: 4 }); return; }
  // klein: Bogen mit Schattenpunkt
  ctx.save(); ctx.fillStyle = dark(c.skin, 0.25); ctx.beginPath(); ctx.ellipse(nx + 2, ny + 4, 9, 5, 0, 0, 7); ctx.fill(); ctx.restore();
  curve(ctx, nx - 9 + turn * 4, ny + 2, nx + 2 + turn * 10, ny + 12, nx + 10 + turn * 4, ny - 2, { lw: 4 });
}
function mouth(ctx, c, mx, turn) {
  const p = c.pose; const my = 54; const w = 21 * (1 - turn * 0.2); const op = clamp(p.open);
  const m = p.mouth;
  ctx.save(); ctx.translate(mx, my);
  if (m === 'grin' || m === 'laugh' || op > 0.08) {
    const h = m === 'grin' || m === 'laugh' ? 10 + op * 12 : 4 + op * 16; const up = m === 'frown' || m === 'sad' ? -1 : m === 'open' || m === 'o' ? 0 : 1;
    const path = P((q) => {
      if (m === 'o' || m === 'open') { q.ellipse(0, 4, w * 0.55, h * 0.75 + 2, 0, 0, 7); return; }
      q.moveTo(-w, -up * 3); q.quadraticCurveTo(0, up * 6 - 2, w, -up * 3); q.quadraticCurveTo(w * 0.6, h + 4, 0, h + 4); q.quadraticCurveTo(-w * 0.6, h + 4, -w, -up * 3); q.closePath();
    });
    ctx.fillStyle = '#5a1a24'; ctx.fill(path);
    ctx.save(); ctx.clip(path);
    ctx.fillStyle = '#e8737c'; ctx.beginPath(); ctx.ellipse(0, h + 6, w * 0.6, h * 0.45 + 2, 0, 0, 7); ctx.fill();
    if (m === 'grin' || m === 'laugh' || op > 0.4) { ctx.fillStyle = '#ffffff'; ctx.fillRect(-w, -8, w * 2, 8 + Math.min(5, h * 0.25)); }
    ctx.restore();
    ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(path);
  } else {
    const curveAmt = m === 'smile' ? 9 : m === 'frown' ? -8 : m === 'sad' ? -6 : m === 'smirk' ? 4 : 1;
    ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.beginPath();
    if (m === 'smirk') { ctx.moveTo(-w * 0.7, 2); ctx.quadraticCurveTo(0, 4, w * 0.8, -6); }
    else if (m === 'wavy') { ctx.moveTo(-w * 0.7, 0); ctx.bezierCurveTo(-w * 0.3, -6, w * 0.1, 6, w * 0.6, -1); }
    else { ctx.moveTo(-w * 0.8, -curveAmt * 0.3); ctx.quadraticCurveTo(0, curveAmt, w * 0.8, -curveAmt * 0.3); }
    ctx.stroke();
    if (m === 'smile') { line(ctx, [-w * 0.86, -5, -w * 0.78, 1], { lw: 3 }); }
  }
  ctx.restore();
}

// ---- Haare
function hairBack(ctx, c, turn) {
  const s = c.hairStyle, col = c.hair;
  if (s === 'long') cel(ctx, blob([-84, -40, -60, -96, 0, -104, 60, -96, 84, -40, 88, 40, 70, 96, 30, 70, -30, 70, -74, 100, -92, 40]), col, { lw: 5, off: 8 });
  if (s === 'napLong') cel(ctx, blob([-84, -40, -60, -96, 0, -104, 60, -96, 84, -40, 86, 30, 66, 62, -66, 62, -88, 30]), col, { lw: 5, off: 8 });
  if (s === 'bun') { cel(ctx, ell(-58 + turn * 20, -70, 34, 30), col, { lw: 5, off: 5 }); cel(ctx, blob([-82, -20, -70, -84, 0, -100, 70, -84, 82, -20, 60, 10, -60, 10]), col, { lw: 5, off: 7 }); }
  if (s === 'wig') { for (const sx of [-1, 1]) { cel(ctx, ell(sx * 78, 8, 18, 14), col, { lw: 4, off: 3 }); cel(ctx, ell(sx * 80, 32, 17, 13), col, { lw: 4, off: 3 }); } cel(ctx, rr(-14, 60, 28, 40, 10), col, { lw: 4, off: 3 }); cel(ctx, ell(0, 70, 16, 10), '#1d1b22', { lw: 3, off: 2 }); }
  if (s === 'grey') cel(ctx, blob([-80, -10, -76, -60, 76, -60, 80, -10, 70, 40, -70, 40]), col, { lw: 5, off: 5 });
  if (s === 'cleo') cel(ctx, P((q) => { q.moveTo(-92, 70); q.lineTo(-96, -30); q.quadraticCurveTo(-90, -104, 0, -110); q.quadraticCurveTo(90, -104, 96, -30); q.lineTo(92, 70); q.closePath(); }), col, { lw: 5, off: 8 });
  if (s === 'gaul') cel(ctx, blob([-88, -40, -60, -100, 0, -108, 60, -100, 88, -40, 98, 40, 84, 110, 40, 80, -40, 80, -84, 110, -98, 40]), col, { lw: 5, off: 8 });
}
function hairFront(ctx, c, turn, fx) {
  const s = c.hairStyle, col = c.hair;
  if (s === 'bald' || s === 'none') return;
  if (s === 'napoleon' || s === 'napLong' || s === 'kid' || s === 'short' || s === 'curly' || s === 'long') {
    // Haarkappe
    const cap = P((q) => {
      q.moveTo(-82, 0); q.quadraticCurveTo(-88, -86, 0, -100); q.quadraticCurveTo(88, -86, 82, 0);
      if (s === 'napoleon' || s === 'napLong') { // Stirnlocke Napoleons
        q.quadraticCurveTo(70, -42, 46 + fx * 0.6, -52); q.quadraticCurveTo(30 + fx, -30, 10 + fx, -26); q.quadraticCurveTo(14 + fx, -44, -4 + fx, -50); q.quadraticCurveTo(-26 + fx, -36, -40 + fx * 0.4, -46); q.quadraticCurveTo(-66, -40, -72, -10);
      } else if (s === 'kid') { q.lineTo(64, -36); q.lineTo(46 + fx * 0.5, -46); q.lineTo(34 + fx, -30); q.lineTo(16 + fx, -46); q.lineTo(-2 + fx, -28); q.lineTo(-18 + fx, -46); q.lineTo(-38 + fx * 0.5, -32); q.lineTo(-56, -46); q.lineTo(-72, -8); }
      else if (s === 'curly') { for (let i = 0; i <= 8; i++) { const x = 70 - i * 18 + fx * 0.4; q.quadraticCurveTo(x + 6, -66, x - 9, -50); } q.lineTo(-82, 0); }
      else { q.quadraticCurveTo(62, -54, 20 + fx, -58); q.quadraticCurveTo(-30 + fx, -60, -64, -40); q.lineTo(-82, 0); }
      q.closePath();
    });
    cel(ctx, cap, col, { lw: 5, off: 7, hi: 0.18 });
    if (c.sideburns || s === 'napoleon') for (const sx of turn > 0.3 ? [-1] : [-1, 1]) { const o = sx < 0 ? turn * 16 : 0; cel(ctx, poly([sx * 79 + o, -16, sx * 69 + o, -12, sx * 71 + o, 12, sx * 76 + o, 14]), col, { lw: 3.5, off: 2 }); }
    if (s === 'napLong') for (const sx of turn > 0.3 ? [-1] : [-1, 1]) cel(ctx, blob([sx * 84 + (sx < 0 ? turn * 12 : 0), -20, sx * 90 + (sx < 0 ? turn * 12 : 0), 26, sx * 80 + (sx < 0 ? turn * 12 : 0), 56, sx * 70 + (sx < 0 ? turn * 12 : 0), 40, sx * 72 + (sx < 0 ? turn * 12 : 0), 0]), col, { lw: 4.5, off: 4 });
    return;
  }
  if (s === 'wig') { cel(ctx, blob([-80, -10, -84, -70, 0, -98, 84, -70, 80, -10, 50, -50, -50, -50]), col, { lw: 5, off: 6 }); return; }
  if (s === 'caesar' || s === 'roman') {
    // kurz, nach vorn gekämmt (Caesar: hohe Stirn, dünne Strähnen)
    const hl = s === 'caesar' ? -62 : -46;
    const cap = P((q) => { q.moveTo(-82, -4); q.quadraticCurveTo(-90, -90, 0, -100); q.quadraticCurveTo(90, -90, 82, -4); q.quadraticCurveTo(76, -40, 58, hl + 6); for (let i = 0; i <= 6; i++) { const x = 50 - i * 18 + fx * 0.5; q.lineTo(x - 4, hl + (i % 2 ? 8 : 0)); } q.quadraticCurveTo(-74, -40, -82, -4); q.closePath(); });
    cel(ctx, cap, col, { lw: 5, off: 6, hi: 0.15 });
    for (let i = 0; i < 5; i++) line(ctx, [-40 + i * 20 + fx * 0.3, -88, -44 + i * 20 + fx * 0.5, hl + 4], { lw: 2.2, color: rgba(INK, 0.3) });
    return;
  }
  if (s === 'cleo') { cel(ctx, P((q) => { q.moveTo(-86, 0); q.quadraticCurveTo(-90, -96, 0, -104); q.quadraticCurveTo(90, -96, 86, 0); q.lineTo(70, -30); q.lineTo(70 + fx * 0.2, -40); q.lineTo(-70 + fx * 0.2, -40); q.lineTo(-70, -30); q.closePath(); }), col, { lw: 5, off: 6, hi: 0.2 }); return; }
  if (s === 'gaul') { cel(ctx, P((q) => { q.moveTo(-86, 0); q.quadraticCurveTo(-92, -96, 0, -106); q.quadraticCurveTo(92, -96, 86, 0); q.quadraticCurveTo(60, -50, 20 + fx, -56); q.quadraticCurveTo(-30 + fx, -56, -70, -36); q.closePath(); }), col, { lw: 5, off: 7, hi: 0.15 }); return; }
  if (s === 'bun') { cel(ctx, P((q) => { q.moveTo(-82, -6); q.quadraticCurveTo(-86, -90, 0, -98); q.quadraticCurveTo(86, -90, 82, -6); q.quadraticCurveTo(60, -66, 0 + fx, -64); q.quadraticCurveTo(-60, -66, -82, -6); q.closePath(); }), col, { lw: 5, off: 6, hi: 0.15 }); return; }
  if (s === 'grey') return;
}

// ---- Hüte
export function hat(ctx, c, kind, turn, fx = 0) {
  ctx.save();
  if (kind === 'bicorne') {
    ctx.translate(fx * 0.3, -74); ctx.rotate(-0.04 + turn * 0.04);
    const w = 138 - turn * 26, h = 80;
    const path = P((q) => { q.moveTo(-w, 18); q.quadraticCurveTo(-w * 0.75, -18, -w * 0.35, -h * 0.72); q.quadraticCurveTo(0, -h - 10, w * 0.35, -h * 0.72); q.quadraticCurveTo(w * 0.75, -18, w, 18); q.quadraticCurveTo(w * 0.4, 0, 0, 2); q.quadraticCurveTo(-w * 0.4, 0, -w, 18); q.closePath(); });
    cel(ctx, path, '#1b1922', { lw: 5, off: 8, shade: 0.4 });
    curve(ctx, -w * 0.82, 10, 0, -14, w * 0.82, 10, { lw: 5, color: tc('#c9a24a') });
    gloss(ctx, -w * 0.3, -h * 0.55, w * 0.22, 6, -0.25, 0.18);
    // Kokarde
    const kx = w * 0.42 + turn * 10, ky = -30;
    cel(ctx, ell(kx, ky, 20, 20), '#2448a6', { lw: 4, off: 2, shade: 0 }); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(kx, ky, 13, 0, 7); ctx.fill(); ctx.fillStyle = '#d12a34'; ctx.beginPath(); ctx.arc(kx, ky, 6.5, 0, 7); ctx.fill();
    line(ctx, [kx, ky + 18, kx, -2], { lw: 4, color: tc('#c9a24a') });
  } else if (kind === 'laurel') {
    ctx.translate(fx * 0.3, -60);
    for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) { const a = Math.PI * (0.95 - i * 0.1); const x = Math.cos(a) * 84 * sx, y = -Math.sin(a) * 40 + 8; cel(ctx, ell(x, y, 15, 7, sx * (a - Math.PI / 2) + sx * 0.6), '#e6b94a', { lw: 3, off: 2, hi: 0.3 }); }
  } else if (kind === 'crownImp') {
    ctx.translate(fx * 0.3, -106); drawCrown(ctx, 0.95);
  } else if (kind === 'shako') {
    ctx.translate(fx * 0.3, -88);
    cel(ctx, poly([-62, 10, 62, 10, 56, -96, -56, -96]), '#1d1b22', { lw: 5, off: 6 });
    cel(ctx, rr(-66, -2, 132, 18, 6), '#1d1b22', { lw: 4, off: 3 }); ctx.fillStyle = tc('#e2b24a'); ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(18, -30); ctx.lineTo(0, -10); ctx.lineTo(-18, -30); ctx.closePath(); ctx.fill();
    cel(ctx, ell(0, -104, 12, 26), c.plume || '#d12a34', { lw: 4, off: 3 });
  } else if (kind === 'bearskin') {
    ctx.translate(fx * 0.3, -86);
    cel(ctx, blob([-70, 14, -80, -60, -50, -150, 0, -172, 50, -150, 80, -60, 70, 14]), '#1a1716', { lw: 5, off: 10 });
    for (let i = 0; i < 14; i++) line(ctx, [-60 + i * 9, -20 - (i % 3) * 30, -56 + i * 9, -60 - (i % 4) * 22], { lw: 2, color: 'rgba(255,255,255,0.08)' });
    cel(ctx, ell(58, -120, 10, 26, 0.2), '#d12a34', { lw: 4, off: 2 });
  } else if (kind === 'phrygian') {
    ctx.translate(fx * 0.3, -70);
    cel(ctx, P((q) => { q.moveTo(-80, 16); q.quadraticCurveTo(-90, -70, -10, -86); q.quadraticCurveTo(70, -100, 96, -30); q.quadraticCurveTo(100, 10, 76, 6); q.quadraticCurveTo(70, -36, 40, -40); q.quadraticCurveTo(74, -10, 80, 16); q.closePath(); }), '#c8282f', { lw: 5, off: 7 });
    cel(ctx, ell(-46, -10, 12, 12), '#2448a6', { lw: 3, off: 2, shade: 0 }); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-46, -10, 7, 0, 7); ctx.fill(); ctx.fillStyle = '#d12a34'; ctx.beginPath(); ctx.arc(-46, -10, 3.5, 0, 7); ctx.fill();
  } else if (kind === 'tricorne') {
    ctx.translate(fx * 0.3, -82);
    cel(ctx, P((q) => { q.moveTo(-104, 4); q.quadraticCurveTo(-70, -60, 0, -66); q.quadraticCurveTo(70, -60, 104, 4); q.quadraticCurveTo(50, 22, 0, 4); q.quadraticCurveTo(-50, 22, -104, 4); q.closePath(); }), '#1d1b22', { lw: 5, off: 6 });
    curve(ctx, -96, 2, 0, -14, 96, 2, { lw: 3, color: tc('#c9a24a') });
  } else if (kind === 'zucchetto') {
    ctx.translate(0, -84); cel(ctx, P((q) => { q.ellipse(0, 10, 58, 30, 0, Math.PI, 0); q.closePath(); }), '#f7f5ef', { lw: 4, off: 3 });
  } else if (kind === 'bonnet') {
    ctx.translate(fx * 0.3, -60); cel(ctx, blob([-84, 20, -90, -50, -40, -100, 40, -100, 90, -50, 84, 20, 50, -20, -50, -20]), '#f3ede0', { lw: 5, off: 5 });
    line(ctx, [-80, 14, -60, 60], { lw: 4, color: tc('#c84a4a') });
  } else if (kind === 'toque') {
    ctx.translate(fx * 0.3, -88); cel(ctx, rr(-56, -50, 112, 58, 14), '#b92a2f', { lw: 5, off: 5 }); cel(ctx, rr(-60, -4, 120, 14, 5), '#1d1b22', { lw: 3, off: 2 });
  } else if (kind === 'tophat') {
    ctx.translate(fx * 0.3, -86); cel(ctx, poly([-50, 6, 50, 6, 56, -110, -56, -110]), '#1d1b22', { lw: 5, off: 6 }); cel(ctx, rr(-90, 0, 180, 16, 8), '#1d1b22', { lw: 4, off: 2 });
  } else if (kind === 'galea') {
    // Legionärshelm mit Wangenklappen und rotem Busch
    ctx.translate(fx * 0.3, -60);
    cel(ctx, P((q) => { q.moveTo(-88, 20); q.quadraticCurveTo(-96, -96, 0, -104); q.quadraticCurveTo(96, -96, 88, 20); q.quadraticCurveTo(0, -6, -88, 20); q.closePath(); }), c.helm || '#b9bcc4', { lw: 5, off: 8, hi: 0.35 });
    cel(ctx, rr(-100, 8, 200, 16, 6), dark(c.helm || '#b9bcc4', 0.15), { lw: 4, off: 2 });
    for (const sx of turn > 0.3 ? [-1] : [-1, 1]) cel(ctx, P((q) => { const x0 = sx * 80 + (sx < 0 ? turn * 18 : 0); q.moveTo(x0, 10); q.lineTo(x0 + sx * 10, 80); q.quadraticCurveTo(x0 - sx * 10, 104, x0 - sx * 22, 80); q.lineTo(x0 - sx * 24, 14); q.closePath(); }), c.helm || '#b9bcc4', { lw: 4, off: 3, hi: 0.3 });
    if (c.crest !== false) { cel(ctx, P((q) => { q.moveTo(-66, -92); q.quadraticCurveTo(-40, -200, 0, -196); q.quadraticCurveTo(40, -200, 66, -92); q.quadraticCurveTo(0, -128, -66, -92); q.closePath(); }), c.crestCol || '#c4202e', { lw: 4.5, off: 5 }); for (let i = -4; i <= 4; i++) line(ctx, [i * 12, -120, i * 14, -180 + Math.abs(i) * 8], { lw: 2.2, color: rgba(INK, 0.3) }); }
  } else if (kind === 'bandana') {
    ctx.translate(fx * 0.3, -70); cel(ctx, P((q) => { q.moveTo(-86, 20); q.quadraticCurveTo(-90, -70, 0, -78); q.quadraticCurveTo(90, -70, 86, 20); q.quadraticCurveTo(0, -4, -86, 20); q.closePath(); }), c.band || '#b8302e', { lw: 5, off: 6 });
    cel(ctx, P((q) => { q.moveTo(-84, 0); q.lineTo(-130, 30); q.lineTo(-112, 52); q.lineTo(-80, 16); q.closePath(); }), c.band || '#b8302e', { lw: 4, off: 3 });
    for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(-60 + i * 24, -30 - (i % 2) * 14, 5, 0, 7); ctx.fill(); }
  } else if (kind === 'diadem') {
    // Goldreif mit Uräusschlange (Kleopatra)
    ctx.translate(fx * 0.3, -44); cel(ctx, P((q) => { q.ellipse(0, 0, 92, 22, 0, Math.PI * 1.02, Math.PI * 1.98); q.ellipse(0, -10, 92, 22, 0, Math.PI * 1.98, Math.PI * 1.02, true); q.closePath(); }), '#e8b84a', { lw: 4, off: 3, hi: 0.4 });
    ctx.translate(fx * 0.35, -26); cel(ctx, P((q) => { q.moveTo(-8, 10); q.quadraticCurveTo(-16, -20, 0, -34); q.quadraticCurveTo(16, -20, 8, 10); q.closePath(); }), '#e8b84a', { lw: 3.5, off: 2, hi: 0.4 }); cel(ctx, ell(0, -10, 6, 6), '#2f6fb0', { lw: 2.5, off: 1 });
  } else if (kind === 'nemes') {
    // Pharaonen-Kopftuch, gestreift, mit Uräus
    ctx.translate(fx * 0.25, -60); const A = c.nemesA || '#e2b24a', Bc = c.nemesB || '#2a4f9a';
    for (const sx of turn > 0.3 ? [-1] : [-1, 1]) cel(ctx, P((q) => { q.moveTo(sx * 70, 10); q.lineTo(sx * 112, 190); q.lineTo(sx * 70, 196); q.lineTo(sx * 58, 40); q.closePath(); }), A, { lw: 4.5, off: 4 });
    const cap = P((q) => { q.moveTo(-96, 60); q.quadraticCurveTo(-104, -70, 0, -84); q.quadraticCurveTo(104, -70, 96, 60); q.lineTo(80, 64); q.quadraticCurveTo(74, 6, 0, 4); q.quadraticCurveTo(-74, 6, -80, 64); q.closePath(); });
    cel(ctx, cap, A, { lw: 5, off: 7, hi: 0.3 });
    ctx.save(); ctx.clip(cap); ctx.strokeStyle = tc(Bc); ctx.lineWidth = 9; for (let y = -80; y < 70; y += 22) { ctx.beginPath(); ctx.moveTo(-120, y); ctx.quadraticCurveTo(0, y - 30, 120, y); ctx.stroke(); } ctx.restore();
    cel(ctx, rr(-82, -4, 164, 16, 6), A, { lw: 4, off: 2 });
    ctx.translate(fx * 0.3, -6); cel(ctx, P((q) => { q.moveTo(-8, 10); q.quadraticCurveTo(-16, -20, 0, -34); q.quadraticCurveTo(16, -20, 8, 10); q.closePath(); }), '#e8b84a', { lw: 3.5, off: 2, hi: 0.4 });
  } else if (kind === 'veil') {
    // Toga über den Kopf gezogen (Opfer-/Priesterhaltung)
    ctx.translate(fx * 0.2, -40); cel(ctx, P((q) => { q.moveTo(-104, 150); q.quadraticCurveTo(-120, -80, 0, -78); q.quadraticCurveTo(120, -80, 104, 150); q.quadraticCurveTo(90, 40, 80, -10); q.quadraticCurveTo(0, -60, -80, -10); q.quadraticCurveTo(-90, 40, -104, 150); q.closePath(); }), c.coat || '#f3eee2', { lw: 5, off: 6 });
  } else if (kind === 'gaulHelm') {
    ctx.translate(fx * 0.3, -70); cel(ctx, P((q) => { q.moveTo(-84, 14); q.quadraticCurveTo(-88, -86, 0, -94); q.quadraticCurveTo(88, -86, 84, 14); q.quadraticCurveTo(0, -4, -84, 14); q.closePath(); }), '#c9923a', { lw: 5, off: 7, hi: 0.35 });
    cel(ctx, rr(-90, 2, 180, 16, 6), '#a8762a', { lw: 4, off: 2 }); cel(ctx, ell(0, -96, 14, 14), '#c9923a', { lw: 4, off: 2, hi: 0.4 });
  } else if (kind === 'cap') {
    ctx.translate(fx * 0.3, -80); cel(ctx, P((q) => { q.ellipse(0, 10, 82, 50, 0, Math.PI, 0); q.closePath(); }), '#5a4a3a', { lw: 5, off: 4 }); cel(ctx, ell(fx * 0.5 + 30, 10, 60, 12), '#4a3a2c', { lw: 4, off: 2 });
  }
  ctx.restore();
}

// ---- Krone (auch als Requisit)
export function drawCrown(ctx, s = 1) {
  ctx.save(); ctx.scale(s, s);
  cel(ctx, P((q) => { q.moveTo(-62, 20); q.lineTo(-70, -40); q.lineTo(-36, -10); q.lineTo(-18, -58); q.lineTo(0, -18); q.lineTo(18, -58); q.lineTo(36, -10); q.lineTo(70, -40); q.lineTo(62, 20); q.closePath(); }), '#f0bf45', { lw: 5, off: 6, hi: 0.45 });
  cel(ctx, rr(-64, 6, 128, 22, 8), '#d9a434', { lw: 4, off: 3 });
  for (const [x, col] of [[-36, '#d12a34'], [0, '#2448a6'], [36, '#2a9a5a']]) { cel(ctx, ell(x, 17, 8, 7), col, { lw: 3, off: 2 }); }
  for (const x of [-70, -18, 18, 70]) { cel(ctx, ell(x, x === -70 || x === 70 ? -40 : -58, 7, 7), '#ffffff', { lw: 3, off: 2 }); }
  gloss(ctx, -30, -6, 18, 5, -0.4, 0.4);
  ctx.restore();
}

// ---- Baby im Tuch (für Arm-Requisit)
export function drawBaby(ctx, t, s = 1) {
  ctx.save(); ctx.scale(s, s);
  cel(ctx, blob([-60, -10, -40, -40, 30, -36, 64, -6, 50, 26, -20, 30]), '#f4efe4', { lw: 4.5, off: 5 });
  ctx.save(); ctx.translate(-32, -22 + Math.sin(t * 3) * 2);
  cel(ctx, ell(0, 0, 24, 22), '#f3c9a2', { lw: 4.5, off: 4 });
  const bl = ((t % 2.7) < 0.15); ctx.lineWidth = 3.5; ctx.strokeStyle = INK;
  if (bl) { line(ctx, [-12, -2, -4, -2], { lw: 3 }); line(ctx, [4, -2, 12, -2], { lw: 3 }); } else { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-8, -2, 3.2, 0, 7); ctx.arc(8, -2, 3.2, 0, 7); ctx.fill(); }
  curve(ctx, -6, 9, 0, 14, 6, 9, { lw: 3 });
  ctx.fillStyle = 'rgba(240,120,110,0.35)'; ctx.beginPath(); ctx.ellipse(-14, 6, 5, 3, 0, 0, 7); ctx.ellipse(14, 6, 5, 3, 0, 0, 7); ctx.fill();
  curve(ctx, -4, -20, 2, -30, 8, -20, { lw: 3, color: '#3a2418' });
  ctx.restore(); ctx.restore();
}

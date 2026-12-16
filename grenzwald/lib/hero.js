// Figuren: EIN Skelett, EIN Kopf-Generator -> in jeder Szene identisches Aussehen.
// Koordinaten: Ursprung = Mitte zwischen den Füßen am Boden, y nach oben negativ. Ganzkörper ≈ 600 Einheiten hoch.
import { LINE, blob, fillStroke, ellipse, tube, clamp, lerp, noise } from './core.js';

export const HERO = {
  skin: '#f3c49c', skinSh: '#dd9f77', hair: '#7a4a26', hairSh: '#56321a', hairHi: '#9a6538',
  top: '#f7c325', topSh: '#d6981a', topHi: '#ffe070', pants: '#3d4c66', pantsSh: '#2c384d', shoe: '#f1ece2', shoeSh: '#b8b0a2',
  iris: '#5b3a1e', old: false,
};
export const OLD = {
  skin: '#cf9466', skinSh: '#a9714a', hair: '#ecebe4', hairSh: '#bdbcb3', hairHi: '#ffffff',
  top: '#c8ae80', topSh: '#9f865c', topHi: '#dcc79e', pants: '#6a5538', pantsSh: '#4f3e27', shoe: '#cf9466', shoeSh: '#a9714a',
  iris: '#4a6a7a', old: true,
};

// LENA – „Nummer 03“ (ab Folge 3): schwarzer Bob, Narbe durch die rechte Augenbraue, olivgrüne Feldjacke, schwarze Hose, braune Stiefel
export const LENA = {
  skin: '#e9b892', skinSh: '#c9926b', hair: '#1f1d24', hairSh: '#0e0d11', hairHi: '#45424f',
  top: '#66703f', topSh: '#4b5330', topHi: '#828c58', pants: '#27272d', pantsSh: '#18181c', shoe: '#6e4527', shoeSh: '#4a2d18',
  iris: '#4f6b48', kind: 'lena', boot: true, tape: '#bdb7a4',
};
// WÄCHTER: grauer Overall, glatte weiße Maske ohne Gesicht, graue Kapuze, schwarze Stiefel, dunkle Handschuhe
export const GUARD = {
  skin: '#2e3134', skinSh: '#1f2123', hair: '#6f757a', hairSh: '#585d61', hairHi: '#9aa0a4',
  top: '#8d9398', topSh: '#6e7479', topHi: '#a9aeb2', pants: '#8d9398', pantsSh: '#6e7479', shoe: '#1d1f22', shoeSh: '#3a3d42',
  iris: '#000', kind: 'guard', boot: true, mask: '#f1f0ea', maskSh: '#cfcec6',
};

// MIA – „Nummer 01“, deine Schwester (Fotos ab Folge 4): rotbraune Zöpfe, gelbes Haarband, lila Jacke, 17
export const MIA = {
  skin: '#f1c7a2', skinSh: '#d9a07a', hair: '#a4482a', hairSh: '#7a3018', hairHi: '#c8673e',
  top: '#7b4fa0', topSh: '#5c3a7a', topHi: '#9a6fc0', pants: '#3d4c66', pantsSh: '#2c384d', shoe: '#f1ece2', shoeSh: '#b8b0a2',
  iris: '#5a7a3a', kind: 'mia', band: '#ffd21f',
};

// Ausdruck-Voreinstellungen
export const EXPR = {
  neutral: { eyes: 'open', brows: 0, mouth: 'neutral' },
  calm: { eyes: 'open', brows: 0.1, mouth: 'smallsmile' },
  confused: { eyes: 'open', brows: 'confused', mouth: 'wavy' },
  worried: { eyes: 'open', brows: 0.6, mouth: 'frown' },
  scared: { eyes: 'wide', brows: 0.9, mouth: 'open', open: 0.6 },
  shock: { eyes: 'wide', brows: 1, mouth: 'open', open: 1, pupil: 0.55 },
  happy: { eyes: 'happy', brows: -0.2, mouth: 'grin' },
  joy: { eyes: 'happy', brows: -0.4, mouth: 'open', open: 0.9 },
  effort: { eyes: 'squint', brows: -0.8, mouth: 'grit' },
  tired: { eyes: 'tired', brows: 0.4, mouth: 'frown' },
  thirsty: { eyes: 'tired', brows: 0.5, mouth: 'open', open: 0.35 },
  sleep: { eyes: 'closed', brows: 0, mouth: 'neutral' },
  determined: { eyes: 'open', brows: -0.6, mouth: 'neutral' },
  relief: { eyes: 'closed', brows: 0.3, mouth: 'smallsmile' },
  sad: { eyes: 'tired', brows: 0.8, mouth: 'frown' },
  creepy: { eyes: 'open', brows: -0.3, mouth: 'smallsmile', pupil: 0.6 },
};

const P = (a) => a;

// ------------------------------------------------------------------ Kopf
// Kopf-Mittelpunkt (0,0), Radius ≈ 100. view: front|back|side (side = Blick nach rechts). turn -1..1 verschiebt Gesicht (3/4)
export function drawHead(ctx, o = {}) {
  const C = o.char || HERO, lw = o.lw ?? 5, view = o.view || 'front', turn = o.turn || 0;
  const e = Object.assign({}, EXPR[o.expr || 'neutral'] || EXPR.neutral, o.e || {});
  ctx.save();
  if (o.tilt) ctx.rotate(o.tilt);
  if (C.kind === 'guard') { guardHead(ctx, C, view, turn, lw, o); ctx.restore(); return; }
  if (view === 'side') { sideHead(ctx, C, e, o, lw); if (o.cloth) clothSide(ctx, lw); ctx.restore(); return; }
  const tx = turn * 26;
  if (C.kind === 'mia' && view !== 'back') { // Zöpfe seitlich hinter dem Kopf
    for (const sg of [-1, 1]) { blob(ctx, [[sg * 92, 10], [sg * 138, 60], [sg * 150, 140], [sg * 132, 200], [sg * 112, 150], [sg * 100, 80]]); fillStroke(ctx, C.hair, lw);
      ctx.beginPath(); ctx.roundRect(sg * 118 - 18, 40, 36, 22, 6); fillStroke(ctx, C.band, lw * 0.8); }
  }
  if (C.kind === 'lena' && view !== 'back') { // Bob hinten (rahmt das Gesicht)
    blob(ctx, [[-112, -40], [-124, 30], [-118, 88], [-84, 98], [-60, 60], [0, 40], [60, 60], [84, 98], [118, 88], [124, 30], [112, -40], [0, -120]]); fillStroke(ctx, C.hairSh, lw);
  }
  // Haare hinten (bei der alten Figur lang und wild)
  if (C.old) { blob(ctx, [[-118, -20], [-128, 60], [-100, 120], [-60, 105], [0, 70], [60, 105], [100, 120], [128, 60], [118, -20]]); fillStroke(ctx, C.hairSh, lw); }
  // Ohren
  for (const s of [-1, 1]) { ellipse(ctx, s * 96 + tx * 0.2, 8, 20, 27); fillStroke(ctx, C.skin, lw); ellipse(ctx, s * 98 + tx * 0.2, 8, 8, 13); ctx.fillStyle = C.skinSh; ctx.fill(); }
  // Gesichtsform
  blob(ctx, [[-92, -70], [-98, 10], [-82, 70], [-40, 104], [0 + tx * 0.3, 112], [40, 104], [82, 70], [98, 10], [92, -70], [0, -112]]);
  fillStroke(ctx, C.skin, lw);
  if (view === 'back') { if (C.kind === 'lena') lenaBack(ctx, C, lw); else backHair(ctx, C, lw); ctx.restore(); return; }
  // Schattenseite
  ctx.save(); blob(ctx, [[-92, -70], [-98, 10], [-82, 70], [-40, 104], [0, 112], [40, 104], [82, 70], [98, 10], [92, -70], [0, -112]]); ctx.clip();
  ctx.fillStyle = C.skinSh; ctx.globalAlpha = 0.55; blob(ctx, [[40 + tx, 120], [70, 60], [86, -10], [70, -80], [120, -80], [130, 120]]); ctx.fill(); ctx.globalAlpha = 1;
  // Bartschatten (Tage auf der Insel)
  if (o.stubble) { ctx.globalAlpha = o.stubble * 0.35; ctx.fillStyle = '#6a4a35'; blob(ctx, [[-80, 40], [-40, 70], [0, 62], [40, 70], [80, 40], [60, 100], [0, 120], [-60, 100]]); ctx.fill(); ctx.globalAlpha = 1; }
  if (o.dirt) { ctx.globalAlpha = o.dirt * 0.25; ctx.fillStyle = '#7b5a3a'; ellipse(ctx, -55, 45, 16, 9, 0.3); ctx.fill(); ellipse(ctx, 62, -40, 10, 6, -0.4); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
  // Wangen
  if (e.blush || o.blush) { ctx.fillStyle = 'rgba(240,120,110,0.35)'; ellipse(ctx, -58 + tx, 38, 20, 11); ctx.fill(); ellipse(ctx, 58 + tx, 38, 20, 11); ctx.fill(); }
  face(ctx, C, e, o, tx, lw);
  if (C.kind === 'lena') lenaHair(ctx, C, lw, tx); else if (C.kind === 'mia') miaHair(ctx, C, lw, tx); else frontHair(ctx, C, lw, o);
  // Schweiß / Tränen
  if (o.sweat) { const sy = -30 + ((o.t || 0) * 60 % 50); ctx.save(); ctx.translate(86, sy); blob(ctx, [[0, -22], [11, 4], [0, 14], [-11, 4]]); fillStroke(ctx, '#bfe8ff', 3.5); ctx.restore(); }
  if (o.tears) { ctx.fillStyle = 'rgba(160,220,255,0.85)'; for (const s of [-1, 1]) { const ty = 30 + ((o.t || 0) * 40 % 40); ellipse(ctx, s * 44 + tx, ty, 7, 11); ctx.fill(); } }
  if (o.cloth) clothFront(ctx, tx, lw);
  ctx.restore();
}

function face(ctx, C, e, o, tx, lw) {
  const blink = o.blink || 0;
  const look = o.look || [0, 0];
  // Augen
  for (const s of [-1, 1]) {
    const x = s * 40 + tx, y = -8;
    let type = e.eyes; if (blink > 0.5 && (type === 'open' || type === 'wide' || type === 'tired' || type === 'squint')) type = 'closed';
    const wide = type === 'wide' ? 1.22 : 1;
    if (type === 'closed') { ctx.beginPath(); ctx.moveTo(x - 20, y + 2); ctx.quadraticCurveTo(x, y + 14, x + 20, y + 2); ctx.lineWidth = lw * 1.1; ctx.strokeStyle = LINE; ctx.stroke(); continue; }
    if (type === 'happy') { ctx.beginPath(); ctx.moveTo(x - 20, y + 8); ctx.quadraticCurveTo(x, y - 16, x + 20, y + 8); ctx.lineWidth = lw * 1.2; ctx.strokeStyle = LINE; ctx.stroke(); continue; }
    const rx = 20 * wide * (C.old ? 0.85 : 1), ry = 26 * wide * (C.old ? 0.8 : 1);
    ellipse(ctx, x, y, rx, ry); fillStroke(ctx, '#ffffff', lw * 0.9);
    ctx.save(); ellipse(ctx, x, y, rx, ry); ctx.clip();
    const pr = 13 * (e.pupil || 1) * (type === 'wide' ? 0.8 : 1);
    const px = x + look[0] * 8 + s * 1.5, py = y + 3 + look[1] * 8;
    ellipse(ctx, px, py, pr, pr * 1.08); ctx.fillStyle = C.iris; ctx.fill();
    ellipse(ctx, px, py, pr * 0.62, pr * 0.66); ctx.fillStyle = '#1a120c'; ctx.fill();
    ellipse(ctx, px - 4, py - 5, pr * 0.3, pr * 0.3); ctx.fillStyle = '#fff'; ctx.fill();
    // Lider
    const lid = type === 'tired' ? 0.45 : type === 'squint' ? 0.55 : 0;
    if (lid) { ctx.fillStyle = C.skinSh; ctx.fillRect(x - rx - 2, y - ry - 2, rx * 2 + 4, ry * 2 * lid); ctx.beginPath(); ctx.moveTo(x - rx, y - ry + ry * 2 * lid); ctx.lineTo(x + rx, y - ry + ry * 2 * lid); ctx.lineWidth = lw; ctx.strokeStyle = LINE; ctx.stroke(); }
    ctx.restore();
    if (C.old) { ctx.beginPath(); ctx.moveTo(x - 16, y + 30); ctx.quadraticCurveTo(x, y + 38, x + 16, y + 30); ctx.lineWidth = lw * 0.5; ctx.strokeStyle = C.skinSh; ctx.stroke(); }
  }
  if (C.kind === 'lena') for (const s of [-1, 1]) { // Wimpern außen
    const x = s * 40 + tx; if (blink > 0.5 || e.eyes === 'closed' || e.eyes === 'happy') continue;
    ctx.beginPath(); ctx.moveTo(x + s * 16, -26); ctx.lineTo(x + s * 27, -34); ctx.moveTo(x + s * 19, -20); ctx.lineTo(x + s * 30, -24); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = LINE; ctx.lineCap = 'round'; ctx.stroke();
  }
  // Brauen
  let b = e.brows;
  for (const s of [-1, 1]) {
    const x = s * 42 + tx; let inner = 0, outer = 0;
    if (b === 'confused') { inner = s < 0 ? -10 : 8; outer = s < 0 ? -4 : 10; }
    else { inner = -b * 14; outer = b * 4; }
    const y0 = -48 - (e.eyes === 'wide' ? 10 : 0);
    ctx.beginPath(); ctx.moveTo(x + s * 24, y0 + outer); ctx.quadraticCurveTo(x, y0 - 8 + (inner + outer) / 2, x - s * 22, y0 + inner);
    ctx.lineCap = 'round'; ctx.strokeStyle = C.old ? '#ffffff' : C.hairSh; ctx.lineWidth = C.old ? 13 : (C.kind === 'lena' ? 8 : 10); ctx.stroke();
    if (C.old) { ctx.strokeStyle = LINE; ctx.lineWidth = 2; ctx.stroke(); }
    if (C.kind === 'lena' && s < 0) { // Narbe durch die RECHTE Augenbraue (vom Betrachter aus links)
      ctx.beginPath(); ctx.moveTo(x - 4, y0 - 26); ctx.lineTo(x + 8, y0 + 12); ctx.lineWidth = 8; ctx.strokeStyle = '#f7dcc6'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#b86a5a'; ctx.stroke();
    }
  }
  // Nase
  ctx.beginPath(); ctx.moveTo(4 + tx * 1.1, 14); ctx.quadraticCurveTo(14 + tx * 1.1, 34, 0 + tx * 1.1, 38); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = LINE; ctx.stroke();
  if (C.old) { ctx.beginPath(); ctx.moveTo(-70, -60); ctx.quadraticCurveTo(-60, -66, -50, -62); ctx.moveTo(50, -62); ctx.quadraticCurveTo(60, -66, 70, -60); ctx.lineWidth = 2.5; ctx.strokeStyle = C.skinSh; ctx.stroke(); }
  // Mund
  const mx = tx * 1.05, my = 66; const talk = o.talk ?? 0;
  let m = e.mouth, open = e.open ?? 0.5; if (talk > 0.05) { m = 'open'; open = talk; }
  if (C.old) { // Bart über Kinn und Mund
    blob(ctx, [[-78, 30], [-60, 70], [-62, 120], [-40, 170], [-10, 205], [10, 200], [36, 172], [60, 120], [62, 70], [78, 30], [40, 48], [0, 44], [-40, 48]]);
    fillStroke(ctx, C.hair, ctx.lineWidth = 4);
    ctx.strokeStyle = C.hairSh; ctx.lineWidth = 3; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 14, 90); ctx.quadraticCurveTo(i * 16, 140, i * 10, 180); ctx.stroke(); }
  }
  ctx.lineWidth = lw; ctx.strokeStyle = LINE; ctx.lineCap = 'round';
  if (m === 'neutral') { ctx.beginPath(); ctx.moveTo(mx - 16, my); ctx.lineTo(mx + 16, my); ctx.stroke(); }
  else if (m === 'smallsmile') { ctx.beginPath(); ctx.moveTo(mx - 20, my - 3); ctx.quadraticCurveTo(mx, my + 10, mx + 20, my - 3); ctx.stroke(); }
  else if (m === 'frown') { ctx.beginPath(); ctx.moveTo(mx - 20, my + 6); ctx.quadraticCurveTo(mx, my - 8, mx + 20, my + 6); ctx.stroke(); }
  else if (m === 'wavy') { ctx.beginPath(); ctx.moveTo(mx - 20, my); ctx.bezierCurveTo(mx - 8, my - 8, mx + 6, my + 8, mx + 20, my - 2); ctx.stroke(); }
  else if (m === 'grin') {
    ctx.beginPath(); ctx.moveTo(mx - 34, my - 8); ctx.quadraticCurveTo(mx, my - 2, mx + 34, my - 8); ctx.quadraticCurveTo(mx, my + 40, mx - 34, my - 8); fillStroke(ctx, '#7a2a22', lw);
    ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - 34, my - 12, 68, 13); ctx.restore();
  } else if (m === 'open') {
    const h = 8 + open * 30, w = 16 + open * 8;
    ellipse(ctx, mx, my + h * 0.3, w, h * 0.6 + 2); fillStroke(ctx, '#5a1d18', lw);
    ctx.save(); ellipse(ctx, mx, my + h * 0.3, w, h * 0.6 + 2); ctx.clip(); ellipse(ctx, mx, my + h * 0.75, w * 0.7, h * 0.35); ctx.fillStyle = '#d9686a'; ctx.fill(); ctx.restore();
  } else if (m === 'grit') {
    ctx.beginPath(); ctx.roundRect(mx - 30, my - 10, 60, 24, 8); fillStroke(ctx, '#ffffff', lw);
    ctx.beginPath(); ctx.moveTo(mx - 30, my + 2); ctx.lineTo(mx + 30, my + 2); for (let i = -2; i <= 2; i++) { ctx.moveTo(mx + i * 11, my - 10); ctx.lineTo(mx + i * 11, my + 14); } ctx.lineWidth = lw * 0.55; ctx.stroke();
  }
}

// Frisur: braun, kurze, abstehende Spitzen (fest definiert -> immer gleich)
const SPIKES = [[-104, -10], [-122, -40], [-100, -72], [-118, -100], [-78, -112], [-82, -148], [-40, -134], [-30, -170], [6, -140], [28, -176], [46, -136], [84, -158], [86, -116], [122, -112], [102, -76], [126, -50], [104, -12]];
function frontHair(ctx, C, lw, o) {
  if (C.old) {
    blob(ctx, [[-104, -20], [-130, -70], [-100, -120], [-120, -150], [-60, -140], [-40, -175], [0, -140], [40, -178], [60, -140], [118, -150], [100, -118], [132, -70], [104, -20], [80, -70], [20, -92], [-40, -80], [-84, -66]]);
    fillStroke(ctx, C.hair, lw); ctx.strokeStyle = C.hairSh; ctx.lineWidth = 3;
    for (const [x, y] of [[-80, -100], [-30, -120], [30, -120], [80, -100]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 10, y + 20, x - 4, y + 40); ctx.stroke(); }
    return;
  }
  ctx.beginPath(); ctx.moveTo(-100, 0);
  for (const [x, y] of SPIKES) ctx.lineTo(x, y);
  ctx.lineTo(104, -12); ctx.quadraticCurveTo(96, -52, 76, -62);
  // Stirnfransen
  ctx.lineTo(70, -40); ctx.lineTo(50, -70); ctx.lineTo(30, -44); ctx.lineTo(10, -76); ctx.lineTo(-14, -48); ctx.lineTo(-30, -78); ctx.lineTo(-54, -50); ctx.lineTo(-66, -70); ctx.lineTo(-84, -44);
  ctx.quadraticCurveTo(-96, -24, -100, 0); ctx.closePath();
  fillStroke(ctx, C.hair, lw);
  ctx.strokeStyle = C.hairSh; ctx.lineWidth = lw * 0.7;
  for (const [a, b, c, d] of [[-60, -100, -40, -80], [-10, -120, 0, -96], [40, -116, 50, -92], [80, -100, 70, -80]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
  ctx.strokeStyle = C.hairHi; ctx.lineWidth = lw * 0.9; ctx.beginPath(); ctx.moveTo(-50, -126); ctx.quadraticCurveTo(-20, -140, 10, -130); ctx.stroke();
}
function backHair(ctx, C, lw) {
  ctx.beginPath(); ctx.moveTo(-100, 40);
  for (const [x, y] of SPIKES) ctx.lineTo(x, y);
  ctx.lineTo(104, -12); ctx.lineTo(100, 40); ctx.quadraticCurveTo(70, 80, 30, 70); ctx.lineTo(16, 92); ctx.lineTo(0, 70); ctx.lineTo(-16, 94); ctx.lineTo(-30, 70); ctx.quadraticCurveTo(-70, 80, -100, 40); ctx.closePath();
  fillStroke(ctx, C.old ? C.hair : C.hair, lw);
  ctx.strokeStyle = C.hairSh; ctx.lineWidth = lw * 0.7;
  for (const [a, b, c, d] of [[-60, -80, -50, -30], [-10, -110, -4, -40], [40, -90, 34, -20], [70, -50, 60, 20], [-80, 0, -60, 40]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2 + 10, (b + d) / 2, c, d); ctx.stroke(); }
}
function sideHead(ctx, C, e, o, lw) {
  if (C.old) { blob(ctx, [[-120, 60], [-136, -30], [-110, -110], [-40, -150], [30, -140], [76, -104], [40, -96], [-20, -80], [-60, -20], [-80, 70]]); fillStroke(ctx, C.hair, lw); }
  // Profil nach rechts
  blob(ctx, [[-90, -60], [-96, 20], [-60, 90], [10, 110], [50, 100], [70, 80], [82, 56], [84, 40], [96, 26], [90, 10], [94, -10], [88, -60], [40, -110], [-40, -108]]);
  fillStroke(ctx, C.skin, lw);
  ellipse(ctx, -24, 10, 20, 26); fillStroke(ctx, C.skin, lw); ellipse(ctx, -22, 10, 8, 12); ctx.fillStyle = C.skinSh; ctx.fill();
  // Auge
  const blink = o.blink || 0; const ex = 54, ey = -10;
  if (e.eyes === 'closed' || blink > 0.5) { ctx.beginPath(); ctx.moveTo(ex - 12, ey); ctx.quadraticCurveTo(ex, ey + 9, ex + 12, ey); ctx.lineWidth = lw; ctx.strokeStyle = LINE; ctx.stroke(); }
  else if (e.eyes === 'happy') { ctx.beginPath(); ctx.moveTo(ex - 12, ey + 6); ctx.quadraticCurveTo(ex, ey - 10, ex + 12, ey + 6); ctx.lineWidth = lw; ctx.strokeStyle = LINE; ctx.stroke(); }
  else { const w = e.eyes === 'wide' ? 1.2 : 1; ellipse(ctx, ex, ey, 13 * w, 22 * w); fillStroke(ctx, '#fff', lw * 0.8); ellipse(ctx, ex + 5 + (o.look?.[0] || 0) * 3, ey + 4 + (o.look?.[1] || 0) * 8, 8, 10); ctx.fillStyle = '#1a120c'; ctx.fill(); }
  const b = typeof e.brows === 'number' ? e.brows : 0.3;
  ctx.beginPath(); ctx.moveTo(ex - 18, -44 + b * 4); ctx.lineTo(ex + 14, -46 - b * 10); ctx.lineWidth = C.old ? 12 : 9; ctx.strokeStyle = C.old ? '#fff' : C.hairSh; ctx.stroke();
  // Mund
  ctx.beginPath(); const m = e.mouth;
  if (m === 'open' || (o.talk || 0) > 0.05) { ellipse(ctx, 70, 66, 10, 8 + (e.open || o.talk || 0.5) * 10); fillStroke(ctx, '#5a1d18', lw * 0.8); }
  else if (m === 'grin' || m === 'smallsmile') { ctx.moveTo(56, 62); ctx.quadraticCurveTo(70, 72, 80, 60); ctx.lineWidth = lw; ctx.strokeStyle = LINE; ctx.stroke(); }
  else { ctx.moveTo(56, 66); ctx.lineTo(78, 64); ctx.lineWidth = lw; ctx.strokeStyle = LINE; ctx.stroke(); }
  if (C.old) { blob(ctx, [[30, 40], [70, 48], [92, 70], [80, 120], [50, 190], [20, 170], [-10, 110], [-30, 60]]); fillStroke(ctx, C.hair, 4); }
  // Haare
  if (C.kind === 'lena') {
    blob(ctx, [[-30, 96], [-104, 92], [-120, 20], [-108, -70], [-50, -120], [30, -122], [88, -90], [104, -50], [80, -46], [40, -64], [-10, -40], [-30, 10]]); fillStroke(ctx, C.hair, lw);
    ctx.strokeStyle = C.hairHi; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-60, -96); ctx.quadraticCurveTo(0, -116, 50, -100); ctx.stroke();
  } else if (!C.old) {
    ctx.beginPath(); ctx.moveTo(-60, 40);
    for (const [x, y] of [[-100, 20], [-120, -10], [-106, -40], [-128, -70], [-96, -96], [-104, -136], [-60, -124], [-40, -164], [0, -132], [24, -166], [44, -126], [84, -136], [78, -100], [110, -84], [86, -62], [70, -50], [60, -72], [40, -50], [20, -70], [-10, -46], [-30, -20], [-40, 10]]) ctx.lineTo(x, y);
    ctx.closePath(); fillStroke(ctx, C.hair, lw);
  }
}

function lenaHair(ctx, C, lw, tx) {
  // Bob mit seitlichem Pony (von ihrer linken Seite nach rechts unten gekämmt)
  blob(ctx, [[-104, 70], [-114, -10], [-104, -80], [-50, -124], [20, -128], [84, -100], [112, -40], [110, 30], [104, 72], [88, 74], [86, 10], [76, -40], [50, -58], [10 + tx * 0.3, -60], [-30, -50], [-64, -30], [-84, 10], [-88, 70]]);
  fillStroke(ctx, C.hair, lw);
  ctx.strokeStyle = C.hairHi; ctx.lineWidth = lw * 1.1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-60, -100); ctx.quadraticCurveTo(-10, -120, 40, -108); ctx.stroke();
  ctx.strokeStyle = C.hairSh; ctx.lineWidth = lw * 0.7;
  for (const [a, b, c, d] of [[60, -96, 30, -64], [20, -110, -10, -56], [-30, -100, -60, -40], [-96, -20, -96, 50], [96, -10, 98, 60]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2 - 6, (b + d) / 2, c, d); ctx.stroke(); }
}
function miaHair(ctx, C, lw, tx) { // Mittelscheitel, glatt, gelbes Haarband
  blob(ctx, [[-100, 20], [-108, -50], [-80, -104], [-20, -124], [30, -124], [84, -104], [108, -50], [100, 20], [86, -20], [60, -60], [10 + tx * 0.3, -84], [-50, -64], [-84, -20]]); fillStroke(ctx, C.hair, lw);
  ctx.beginPath(); ctx.moveTo(-92, -64); ctx.quadraticCurveTo(0, -128, 92, -64); ctx.lineWidth = 14 + lw * 2; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = C.band; ctx.stroke();
  ctx.strokeStyle = C.hairSh; ctx.lineWidth = lw * 0.7; ctx.beginPath(); ctx.moveTo(4, -120); ctx.lineTo(8, -84); ctx.stroke();
}
function lenaBack(ctx, C, lw) {
  blob(ctx, [[-118, 80], [-124, 0], [-110, -80], [-50, -124], [50, -124], [110, -80], [124, 0], [118, 80], [60, 96], [0, 92], [-60, 96]]); fillStroke(ctx, C.hair, lw);
  ctx.strokeStyle = C.hairSh; ctx.lineWidth = lw * 0.7;
  for (const x of [-70, -25, 20, 65]) { ctx.beginPath(); ctx.moveTo(x * 0.6, -100); ctx.quadraticCurveTo(x, -10, x * 1.05, 86); ctx.stroke(); }
  ctx.strokeStyle = C.hairHi; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-50, -104); ctx.quadraticCurveTo(0, -122, 50, -104); ctx.stroke();
}
// Wächter-Kopf: Kapuze + glatte weiße Maske, KEIN Gesicht
function guardHead(ctx, C, view, turn, lw, o) {
  const tx = turn * 30;
  blob(ctx, [[-118, 100], [-128, 0], [-110, -90], [-50, -134], [50, -134], [110, -90], [128, 0], [118, 100], [0, 120]]); fillStroke(ctx, C.hair, lw);
  if (view === 'back') { ctx.strokeStyle = C.hairSh; ctx.lineWidth = lw * 0.8; ctx.beginPath(); ctx.moveTo(0, -130); ctx.lineTo(0, 110); ctx.stroke(); return; }
  if (view === 'side') {
    blob(ctx, [[6, -98], [60, -84], [92, -30], [100, 30], [80, 90], [30, 106], [10, 40], [0, -20]]); fillStroke(ctx, C.mask, lw);
    ctx.fillStyle = C.maskSh; blob(ctx, [[12, 60], [60, 96], [30, 104], [8, 40]]); ctx.fill();
    return;
  }
  ctx.save(); ctx.translate(tx, 4 + (o.look?.[1] || 0) * 22);
  blob(ctx, [[-76, -60], [-82, 10], [-64, 76], [0, 104], [64, 76], [82, 10], [76, -60], [0, -100]]); fillStroke(ctx, C.mask, lw);
  ctx.save(); blob(ctx, [[-76, -60], [-82, 10], [-64, 76], [0, 104], [64, 76], [82, 10], [76, -60], [0, -100]]); ctx.clip();
  ctx.fillStyle = C.maskSh; ctx.globalAlpha = 0.8; blob(ctx, [[30 - tx, 120], [64, 40], [70, -40], [50, -100], [120, -100], [120, 120]]); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ellipse(ctx, -36, -46, 16, 26, 0.3); ctx.fill();
  ctx.restore();
  if (o.slits) { ctx.strokeStyle = 'rgba(20,20,24,0.55)'; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 22 - 12, -6); ctx.lineTo(s * 22 + 12, -6); ctx.stroke(); } }
  ctx.restore();
}

// ------------------------------------------------------------------ Körper
// pose: { view, armL:[a1,a2], armR:[a1,a2], legL:[a1,a2], legR:[a1,a2], sit, lean, bob, head:{...} }
// Winkel in Bogenmaß: 0 = gerade nach unten, positiv = im Bild nach rechts gedreht
function limb(base, a1, a2, l1, l2) {
  const k = [base[0] + Math.sin(a1) * l1, base[1] + Math.cos(a1) * l1];
  const h = [k[0] + Math.sin(a1 + a2) * l2, k[1] + Math.cos(a1 + a2) * l2];
  return [base, k, h];
}
export function drawFigure(ctx, o = {}) {
  const C = o.char || HERO, lw = o.lw ?? 5, view = o.view || 'front';
  ctx.save();
  ctx.translate(o.x || 0, o.y || 0); const sc = o.scale || 1; ctx.scale(sc * (o.flip ? -1 : 1), sc);
  if (o.shadow !== false) { ellipse(ctx, 0, 0, 120, 20); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fill(); }
  const bob = o.bob || 0; ctx.translate(0, bob);
  if (o.lean) ctx.rotate(o.lean);
  const sit = !!o.sit;
  const hipY = sit ? -95 : -215, shY = sit ? -345 : -440;
  const armL = o.armL || [0.18, -0.1], armR = o.armR || [-0.18, 0.1];
  const legL = o.legL || [0.04, 0], legR = o.legR || [-0.04, 0];
  const sideV = view === 'side';
  const draws = [];
  // Beine
  const leg = (s, a) => {
    if (sit) {
      const hip = [s * 34, hipY], knee = [s * 46, hipY - 140], foot = [s * 54, -14];
      tube(ctx, [hip, knee], 66, C.pants, lw); tube(ctx, [knee, [foot[0], foot[1] - 20]], 58, C.pants, lw);
      ctx.save(); ctx.globalAlpha = 0.5; tube(ctx, [[knee[0] - s * 6, knee[1] + 20], [foot[0] - s * 6, foot[1] - 30]], 22, C.pantsSh, 0); ctx.restore();
      shoe(ctx, C, foot[0], foot[1], s, lw, view); return;
    }
    const [h, k, f] = limb([s * (sideV ? 6 : 36), hipY], a[0], a[1], 108, 104);
    tube(ctx, [h, k, f], sideV ? 56 : 54, C.pants, lw);
    if (C.old) { ctx.save(); ctx.globalAlpha = 1; tube(ctx, [k, f], 30, C.skin, lw); ctx.restore(); }
    shoe(ctx, C, f[0], f[1] + 4, sideV ? 1 : s, lw, view);
  };
  const arm = (s, a) => {
    const sh = [s * (sideV ? 6 : 82), shY + 26];
    const [p0, e1, hnd] = limb(sh, -a[0], -a[1], 112, 100); // Arm-Winkel: L positiv = nach außen, R negativ = nach außen
    tube(ctx, [p0, e1, hnd], 46, C.top, lw);
    // Ärmelbündchen
    const dx = hnd[0] - e1[0], dy = hnd[1] - e1[1], L = Math.hypot(dx, dy) || 1;
    const cuff = [hnd[0] - dx / L * 18, hnd[1] - dy / L * 18];
    if (!C.old) tube(ctx, [cuff, [hnd[0] - dx / L * 4, hnd[1] - dy / L * 4]], 44, C.topSh, lw);
    // Kontinuität: Armband „07“ und Verband sitzen immer am LINKEN Arm der Figur
    const isLeft = view === 'back' ? s < 0 : sideV ? s < 0 : s > 0;
    if (isLeft && o.bandage) { tube(ctx, [[e1[0] + dx * 0.25, e1[1] + dy * 0.25], [e1[0] + dx * 0.62, e1[1] + dy * 0.62]], 50, '#efe2b0', lw);
      if (o.bandageBlood) { ctx.fillStyle = `rgba(170,30,30,${0.75 * o.bandageBlood})`; ellipse(ctx, e1[0] + dx * 0.45, e1[1] + dy * 0.45, 13, 10); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(e1[0] + dx * 0.44 - 18, e1[1] + dy * 0.44); ctx.lineTo(e1[0] + dx * 0.44 + 18, e1[1] + dy * 0.44); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
    if (isLeft && o.wound && !o.bandage) { ctx.strokeStyle = '#b3262a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(e1[0] + dx * (0.3 + k * 0.1) - 16, e1[1] + dy * (0.3 + k * 0.1) - 6); ctx.lineTo(e1[0] + dx * (0.36 + k * 0.1) + 16, e1[1] + dy * (0.36 + k * 0.1) + 6); ctx.stroke(); } }
    if (isLeft && o.band) { tube(ctx, [[hnd[0] - dx / L * 20, hnd[1] - dy / L * 20], [hnd[0] - dx / L * 4, hnd[1] - dy / L * 4]], 52, o.bandCol || C.tape || BAND.col, lw); if (o.bandGlow) { ctx.save(); ctx.globalAlpha = o.bandGlow; tube(ctx, [[hnd[0] - dx / L * 20, hnd[1] - dy / L * 20], [hnd[0] - dx / L * 4, hnd[1] - dy / L * 4]], 52, '#ffe9a0', 0); ctx.restore(); } }
    ellipse(ctx, hnd[0] + dx / L * 6, hnd[1] + dy / L * 6, 22, 22); fillStroke(ctx, (isLeft && o.gloveL) || C.skin, lw);
    if (o.holding && o.holding[s > 0 ? 'R' : 'L']) { ctx.save(); ctx.translate(hnd[0] + dx / L * 8, hnd[1] + dy / L * 8); o.holding[s > 0 ? 'R' : 'L'](ctx, Math.atan2(dy, dx)); ctx.restore(); }
    return hnd;
  };
  const backArmFirst = view === 'back';
  // Reihenfolge: Rucksack (Seite), hinterer Arm (Seitenansicht), Beine, Körper, Kopf, Arme
  if (o.pack && sideV) packBody(ctx, -88, shY + 30, 0.95, lw);
  if (C.kind === 'lena' && o.quiver !== false && view !== 'back') quiver(ctx, sideV ? -70 : 60, shY + 10, sideV ? -0.5 : 0.35, lw);
  if (sideV) arm(-1, armL);
  if (!sit) { leg(-1, legL); leg(1, legR); }
  // Torso (Hoodie)
  const tw = sideV ? 62 : 86, bw = sideV ? 64 : 80;
  blob(ctx, [[-tw, shY + 8], [-tw - 8, shY + 70], [-bw, hipY + 12], [-bw + 6, hipY + 34], [0, hipY + 40], [bw - 6, hipY + 34], [bw, hipY + 12], [tw + 8, shY + 70], [tw, shY + 8], [0, shY - 10]]);
  fillStroke(ctx, C.top, lw);
  ctx.save(); blob(ctx, [[-tw, shY + 8], [-tw - 8, shY + 70], [-bw, hipY + 12], [-bw + 6, hipY + 34], [0, hipY + 40], [bw - 6, hipY + 34], [bw, hipY + 12], [tw + 8, shY + 70], [tw, shY + 8], [0, shY - 10]]); ctx.clip();
  ctx.fillStyle = C.topSh; ctx.globalAlpha = 0.7; ctx.fillRect(tw * 0.35, shY - 20, 200, 400); ctx.fillRect(-200, hipY + 6, 400, 60); ctx.globalAlpha = 1;
  if (!C.old) { ctx.fillStyle = C.topSh; ctx.fillRect(-200, hipY + 14, 400, 30); ctx.strokeStyle = LINE; ctx.lineWidth = lw * 0.7; ctx.beginPath(); ctx.moveTo(-200, hipY + 14); ctx.lineTo(200, hipY + 14); ctx.stroke(); }
  if (o.dirt) { ctx.globalAlpha = o.dirt * 0.3; ctx.fillStyle = '#8a6a40'; ellipse(ctx, -30, hipY - 30, 30, 14, 0.4); ctx.fill(); ellipse(ctx, 40, shY + 70, 18, 10, -0.3); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
  if (C.old) { // zerrissenes Hemd: Saum mit Zacken, Flicken
    ctx.beginPath(); ctx.moveTo(-bw + 6, hipY + 34); for (let i = 0; i <= 8; i++) ctx.lineTo(-bw + 6 + i * (2 * bw - 12) / 8, hipY + 34 + (i % 2 ? 18 : 0)); ctx.lineTo(bw - 6, hipY + 34); fillStroke(ctx, C.top, lw);
    ctx.beginPath(); ctx.roundRect(-50, shY + 90, 38, 34, 4); fillStroke(ctx, '#8a7a5a', lw * 0.7);
    ctx.setLineDash([6, 6]); ctx.strokeStyle = LINE; ctx.lineWidth = 2; ctx.strokeRect(-46, shY + 94, 30, 26); ctx.setLineDash([]);
  } else if (C.kind && view !== 'back') {
    kindTorso(ctx, C, view, shY, hipY, lw, o);
  } else if (C.kind) {
    if (C.kind === 'guard') { ctx.fillStyle = '#3a3d42'; ctx.fillRect(-bw + 4, hipY - 6, 2 * bw - 8, 24); }
  } else if (view === 'front') {
    // Bauchtasche + Kordeln
    ctx.beginPath(); ctx.moveTo(-50, hipY - 6); ctx.lineTo(-36, hipY - 80); ctx.lineTo(36, hipY - 80); ctx.lineTo(50, hipY - 6); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = LINE; ctx.stroke();
    ctx.lineWidth = lw * 0.9; ctx.beginPath(); ctx.moveTo(-18, shY + 20); ctx.lineTo(-22, shY + 96); if (o.cord !== false) { ctx.moveTo(18, shY + 20); ctx.lineTo(22, shY + 96); } ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = LINE; ctx.stroke();
    if (o.torn) { ctx.beginPath(); ctx.moveTo(-60, hipY + 38); ctx.lineTo(-50, hipY + 14); ctx.lineTo(-36, hipY + 30); ctx.lineTo(-22, hipY + 10); ctx.lineTo(-8, hipY + 28); ctx.lineTo(4, hipY + 39); ctx.closePath(); ctx.fillStyle = C.pants; ctx.fill(); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = LINE; ctx.stroke(); }
  } else if (view === 'back') {
    blob(ctx, [[-62, shY - 4], [-70, shY + 50], [-40, shY + 110], [0, shY + 124], [40, shY + 110], [70, shY + 50], [62, shY - 4]]); fillStroke(ctx, C.topSh, lw);
    ctx.beginPath(); ctx.moveTo(-40, shY + 30); ctx.quadraticCurveTo(0, shY + 70, 40, shY + 30); ctx.strokeStyle = LINE; ctx.lineWidth = lw * 0.6; ctx.stroke();
  }
  if (o.pack && view === 'front') for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 62, shY - 2); ctx.quadraticCurveTo(sg * 74, shY + 90, sg * 66, shY + 190); ctx.lineWidth = 22 + lw * 2; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 22; ctx.strokeStyle = PACK.col; ctx.stroke(); }
  if (o.pack && sideV) { ctx.beginPath(); ctx.moveTo(-10, shY - 4); ctx.quadraticCurveTo(30, shY + 90, 4, shY + 190); ctx.lineWidth = 20 + lw * 2; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 20; ctx.strokeStyle = PACK.col; ctx.stroke(); }
  if (sit) { leg(-1, legL); leg(1, legR); }
  // Kapuze/Kragen + Kopf
  if (!C.old && view !== 'back') { blob(ctx, [[-72, shY + 14], [-60, shY - 22], [0, shY - 6], [60, shY - 22], [72, shY + 14], [0, shY + 34]]); fillStroke(ctx, C.topSh, lw); }
  const hd = o.head || {};
  ctx.save(); ctx.translate((sideV ? 14 : 0) + (hd.dx || 0), shY - 108 + (hd.dy || 0)); ctx.scale(0.98, 0.98);
  drawHead(ctx, Object.assign({ char: o.headChar || C, view, lw: lw / 0.98 }, hd)); // headChar: anderer Kopf auf dem Körper (Mia im Wächter-Overall)
  ctx.restore();
  if (view === 'back' && !C.old) { blob(ctx, [[-66, shY + 10], [-56, shY - 14], [0, shY - 4], [56, shY - 14], [66, shY + 10], [0, shY + 22]]); fillStroke(ctx, C.topSh, lw); }
  if (o.pack && view === 'back') packBody(ctx, 0, shY + 40, 1, lw);
  if (C.kind === 'lena' && o.quiver !== false && view === 'back') quiver(ctx, -30, shY + 10, -0.35, lw, true);
  if (sideV) arm(1, armR); else { arm(-1, armL); arm(1, armR); }
  if (o.over) o.over(ctx, { shY, hipY });
  ctx.restore();
}
// Jacke (Lena) / Overall (Wächter): Vorderseite
function kindTorso(ctx, C, view, shY, hipY, lw, o) {
  const sideV = view === 'side';
  ctx.strokeStyle = LINE; ctx.lineWidth = lw * 0.8;
  if (!sideV) { ctx.beginPath(); ctx.moveTo(0, shY + 20); ctx.lineTo(0, hipY + 36); ctx.stroke(); }
  if (C.kind === 'lena') {
    for (const s of sideV ? [1] : [-1, 1]) { const x = sideV ? 10 : s * 44; ctx.beginPath(); ctx.roundRect(x - 26, shY + 70, 52, 54, 6); fillStroke(ctx, C.topHi, lw * 0.7); ctx.beginPath(); ctx.roundRect(x - 28, shY + 64, 56, 20, 4); fillStroke(ctx, C.topSh, lw * 0.7); }
    ctx.fillStyle = '#3a2a1c'; ctx.fillRect(-90, hipY - 4, 180, 20);
    if (!sideV) { ctx.beginPath(); ctx.moveTo(-70, shY + 4); ctx.lineTo(60, hipY - 10); ctx.lineWidth = 16 + lw * 2; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 16; ctx.strokeStyle = '#7a4a2a'; ctx.stroke(); }
  } else {
    ctx.fillStyle = '#3a3d42'; ctx.fillRect(-90, hipY - 6, 180, 24);
    const px = sideV ? 14 : -40; ellipse(ctx, px, shY + 84, 18, 18); fillStroke(ctx, '#e8e6de', lw * 0.6);
    ctx.fillStyle = '#5a6066'; ctx.beginPath(); ctx.moveTo(px, shY + 72); ctx.lineTo(px + 9, shY + 90); ctx.lineTo(px - 9, shY + 90); ctx.closePath(); ctx.fill();
  }
}
// Köcher (Lena): braunes Leder, Pfeile mit weißen Federn
export function quiver(ctx, x, y, rot, lw = 5, back = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  for (let i = 0; i < 4; i++) { const ax = -24 + i * 16; ctx.beginPath(); ctx.moveTo(ax, -40); ctx.lineTo(ax, -110 - (i % 2) * 14); ctx.lineWidth = 5; ctx.strokeStyle = '#6b4a30'; ctx.stroke();
    blob(ctx, [[ax, -96 - (i % 2) * 14], [ax - 9, -128 - (i % 2) * 14], [ax, -146 - (i % 2) * 14], [ax + 9, -128 - (i % 2) * 14]]); fillStroke(ctx, '#f4f1e8', 3); }
  ctx.beginPath(); ctx.roundRect(-42, -50, 84, back ? 300 : 230, 18); fillStroke(ctx, '#7a4a2a', lw);
  ctx.fillStyle = '#5c361d'; ctx.fillRect(-42, -30, 84, 16);
  ctx.restore();
}
// roter Rucksack (fester Bestandteil von „Nummer 07“)
export const PACK = { col: '#c8402e', sh: '#982c20', hi: '#e8644e' };
export const BAND = { col: '#ff8a1f' };
export function packBody(ctx, x, y, s = 1, lw = 5) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-78, 0, 156, 200, 34); fillStroke(ctx, PACK.col, lw);
  ctx.beginPath(); ctx.roundRect(-78, 0, 156, 70, [34, 34, 12, 12]); fillStroke(ctx, PACK.sh, lw);
  ctx.beginPath(); ctx.roundRect(-52, 100, 104, 74, 16); fillStroke(ctx, PACK.hi, lw);
  ctx.beginPath(); ctx.moveTo(-40, 112); ctx.lineTo(40, 112); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = LINE; ctx.stroke();
  ellipse(ctx, 0, 70, 9, 12); fillStroke(ctx, '#d9d3c4', lw * 0.6);
  ctx.restore();
}
function shoe(ctx, C, x, y, s, lw, view) {
  if (C.old) { ellipse(ctx, x + s * 6, y - 8, 30, 14); fillStroke(ctx, C.skin, lw); return; }
  if (C.boot) { ctx.beginPath(); ctx.roundRect(x - 33, y - 78, 66, 108, 12); fillStroke(ctx, C.shoe, lw); ellipse(ctx, x + 26 * s, y + 12, 34, 20); fillStroke(ctx, C.shoe, lw); ctx.fillStyle = C.shoeSh; ctx.fillRect(x - 31, y + 18, 62, 8); return; }
  blob(ctx, [[x - 30 * (view === 'side' ? 0.6 : 1), y - 6], [x - 24, y - 30], [x + 10 * s, y - 30], [x + 40 * s, y - 14], [x + 40 * s, y + 2], [x - 30, y + 2]]);
  fillStroke(ctx, C.shoe, lw);
  ctx.fillStyle = C.shoeSh; ctx.fillRect(Math.min(x - 30, x + 40 * s), y - 6, 70, 6);
}

// Lauf-Zyklus
export function walkPose(ph, amp = 1) {
  const s = Math.sin(ph), c = Math.cos(ph);
  return {
    legL: [s * 0.45 * amp, Math.max(0, -c) * -0.7 * amp], legR: [-s * 0.45 * amp, Math.max(0, c) * -0.7 * amp],
    armL: [-s * 0.4 * amp + 0.1, 0.3], armR: [s * 0.4 * amp - 0.1, -0.3], bob: -Math.abs(Math.sin(ph)) * 10 * amp,
  };
}
// automatisches Blinzeln: alle ~3 s, 0.12 s lang
export function blinkAt(t, seed = 0) { const p = (t + seed * 1.37) % 3.3; return p < 0.12 ? 1 : 0; }

// Tuch vor Mund und Nase (ab Folge 5, nasses graublaues Tuch gegen den Nebel)
const CLOTH = '#9fb4c4', CLOTHSH = '#7d93a5';
function clothFront(ctx, tx, lw) {
  const d = tx * 0.7;
  ctx.beginPath(); ctx.moveTo(-96, 12); ctx.lineTo(-118, 4); ctx.moveTo(96, 12); ctx.lineTo(118, 4); ctx.lineWidth = lw * 1.6; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = lw * 0.9; ctx.strokeStyle = CLOTH; ctx.stroke();
  blob(ctx, [[-98 + d * 0.3, 16], [-40 + d, 6], [0 + d, 2], [40 + d, 6], [98 + d * 0.3, 16], [90 + d * 0.3, 72], [48 + d, 110], [0 + d, 120], [-48 + d, 110], [-90 + d * 0.3, 72]]); fillStroke(ctx, CLOTH, lw);
  ctx.strokeStyle = CLOTHSH; ctx.lineWidth = lw * 0.8; ctx.lineCap = 'round';
  for (const [x0, y0, x1, y1] of [[-60, 40, -30, 96], [10, 34, 14, 104], [60, 40, 40, 92]]) { ctx.beginPath(); ctx.moveTo(x0 + d, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + d + 8, (y0 + y1) / 2, x1 + d, y1); ctx.stroke(); }
  ctx.fillStyle = 'rgba(70,95,115,0.35)'; ellipse(ctx, 20 + d, 78, 30, 16); ctx.fill();
}
function clothSide(ctx, lw) {
  ctx.beginPath(); ctx.moveTo(4, 24); ctx.lineTo(-92, 14); ctx.lineWidth = lw * 1.6; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = lw * 0.9; ctx.strokeStyle = CLOTH; ctx.stroke();
  blob(ctx, [[0, 24], [60, 18], [102, 22], [104, 64], [78, 104], [30, 116], [-6, 96], [-14, 56]]); fillStroke(ctx, CLOTH, lw);
  ctx.strokeStyle = CLOTHSH; ctx.lineWidth = lw * 0.8; ctx.beginPath(); ctx.moveTo(40, 40); ctx.quadraticCurveTo(52, 70, 44, 100); ctx.stroke();
}

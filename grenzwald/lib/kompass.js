// KOMPASS – grau-weißer Wolfshund (ab Folge 2). Feste Merkmale: linkes Ohr geknickt, blaues Halstuch,
// humpelt vorne links (Folge 2–5). Seitenansicht mit Blick nach rechts; die linke Körperseite ist zur Kamera gewandt.
// Ursprung = Boden unter der Körpermitte, Höhe bis zum Ohr ≈ 420 Einheiten.
import { LINE, blob, fillStroke, ellipse, tube, clamp, lerp } from './core.js';

export const DOG = { fur: '#8f999f', furSh: '#6c767c', furDk: '#4f575c', white: '#f1f2ee', whiteSh: '#cfd3d0', nose: '#1d1d20', eye: '#c98a2c', scarf: '#2f6fc0', scarfSh: '#22528f' };

// o: { x, y, scale, flip, pose: 'stand'|'lie'|'sit', walk (Phase), limp 0..1, head: {dx, dy, rot}, mouth: 'closed'|'open'|'growl'|'eat'|'pant',
//      eye: 'open'|'closed'|'sad'|'wide', ear 0..1 (hinteres Ohr aufgestellt), tail (Wedeln, rad), trapped (Pfote vorne links ausgestreckt), lw, shadow }
export function drawDog(ctx, o = {}) {
  const lw = o.lw ?? 5, pose = o.pose || 'stand', D = DOG;
  ctx.save(); ctx.translate(o.x || 0, o.y || 0); const s = o.scale || 1; ctx.scale(s * (o.flip ? -1 : 1), s);
  if (o.shadow !== false) { ellipse(ctx, 0, 0, 190, 22); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fill(); }
  const ph = o.walk ?? null, limp = o.limp || 0;
  const bob = ph !== null ? -Math.abs(Math.sin(ph)) * 8 + (limp ? Math.max(0, Math.sin(ph)) * 10 * limp : 0) : 0;
  ctx.translate(0, bob);
  const hp = headPos(pose, o);
  // ---- Beine (hintere Seite zuerst, dunkler)
  const leg = (x0, y0, a, len, far, front, lift = 0) => {
    const col = far ? D.furSh : D.fur;
    const kx = x0 + Math.sin(a) * len * 0.5, ky = y0 + Math.cos(a) * len * 0.5;
    const fx = x0 + Math.sin(a) * len + (front ? 0 : -10), fy = Math.min(0, y0 + Math.cos(a) * len) - lift;
    tube(ctx, [[x0, y0], [kx + (front ? 0 : -14), ky], [fx, fy - 8]], front ? 30 : 34, col, lw);
    tube(ctx, [[lerp(kx, fx, 0.4), lerp(ky, fy, 0.4)], [fx, fy - 10]], 24, far ? D.whiteSh : D.white, 0);
    ellipse(ctx, fx + 10, fy - 8, 22, 12); fillStroke(ctx, far ? D.whiteSh : D.white, lw);
  };
  const swing = (k) => (ph !== null ? Math.sin(ph + k) * 0.45 : 0);
  if (pose === 'stand') {
    leg(-82, -175, swing(Math.PI), 175, true, false); leg(72, -180, swing(0), 180, true, true);
  } else if (pose === 'sit') {
    leg(70, -200, -0.08, 200, true, true);
  }
  // ---- Schwanz
  const wag = o.tail || 0;
  ctx.save(); const tb = pose === 'lie' ? [-150, -70] : pose === 'sit' ? [-110, -40] : [-150, -200]; ctx.translate(tb[0], tb[1]);
  ctx.rotate((pose === 'lie' ? 0.9 : pose === 'sit' ? 1.2 : 0.35) + wag);
  blob(ctx, [[0, -14], [-60, -40], [-130, -30], [-170, 10], [-120, 20], [-60, 18], [0, 16]]); fillStroke(ctx, D.fur, lw);
  blob(ctx, [[-130, -24], [-170, 10], [-130, 16]]); ctx.fillStyle = D.white; ctx.fill();
  ctx.restore();
  // ---- Körper
  if (pose === 'lie') {
    ellipse(ctx, -95, -62, 80, 60); fillStroke(ctx, D.furSh, lw); // Hinterbein (Oberschenkel)
    blob(ctx, [[-160, -40], [-150, -110], [-40, -132], [90, -122], [150, -90], [150, -20], [40, -4], [-120, -6]]); fillStroke(ctx, D.fur, lw);
    blob(ctx, [[60, -10], [150, -24], [150, -80], [110, -60], [40, -40]]); ctx.fillStyle = D.white; ctx.fill();
    ellipse(ctx, -100, -55, 70, 50); fillStroke(ctx, D.fur, lw);
    // Vorderbeine liegen nach vorne
    const reach = o.trapped ? 70 : 0;
    tube(ctx, [[90, -40], [190 + reach, -22]], 30, D.furSh, lw); ellipse(ctx, 205 + reach, -20, 24, 13); fillStroke(ctx, D.whiteSh, lw);
    tube(ctx, [[110, -30], [215 + reach * 1.6, -16]], 32, D.fur, lw); tube(ctx, [[160 + reach, -22], [215 + reach * 1.6, -16]], 24, D.white, 0);
    ellipse(ctx, 232 + reach * 1.6, -14, 25, 14); fillStroke(ctx, D.white, lw);
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = D.furDk; blob(ctx, [[-120, -112], [-20, -130], [80, -122], [0, -112]]); ctx.fill(); ctx.restore();
  } else if (pose === 'sit') {
    ellipse(ctx, -70, -70, 85, 70); fillStroke(ctx, D.fur, lw);
    blob(ctx, [[-130, -60], [-110, -170], [-10, -290], [90, -330], [140, -280], [130, -170], [90, -40], [-40, -10]]); fillStroke(ctx, D.fur, lw);
    blob(ctx, [[60, -60], [120, -170], [140, -280], [110, -260], [70, -160], [40, -60]]); ctx.fillStyle = D.white; ctx.fill();
    ellipse(ctx, -70, -60, 75, 58); fillStroke(ctx, D.fur, lw);
    ellipse(ctx, -10, -8, 36, 13); fillStroke(ctx, D.white, lw);
    leg(100, -190, 0.02, 190, false, true);
  } else {
    blob(ctx, [[-170, -200], [-150, -260], [-40, -268], [80, -262], [150, -250], [175, -200], [160, -150], [80, -128], [-60, -130], [-150, -140]]); fillStroke(ctx, D.fur, lw);
    blob(ctx, [[60, -132], [150, -150], [172, -200], [140, -190], [80, -160]]); ctx.fillStyle = D.white; ctx.fill();
    blob(ctx, [[-60, -134], [60, -134], [20, -146], [-40, -146]]); ctx.fillStyle = D.white; ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = D.furDk; blob(ctx, [[-150, -255], [-40, -268], [90, -258], [0, -248]]); ctx.fill(); ctx.restore();
    // nahe Beine; vorne links hinkt
    leg(-110, -175, swing(0), 175, false, false);
    leg(100, -180, swing(Math.PI) * (1 - limp * 0.6) + limp * 0.35, 180, false, true, limp * (0.5 + 0.5 * Math.sin((ph ?? 0) + 1)) * 40);
  }
  // ---- Halstuch + Kopf
  const neck = pose === 'lie' ? [120, -110] : pose === 'sit' ? [110, -290] : [150, -235];
  tube(ctx, [neck, [hp[0] - 30, hp[1] + 30]], 86, D.fur, lw);
  ctx.save(); ctx.translate(lerp(neck[0], hp[0], 0.35), lerp(neck[1], hp[1], 0.35) + 12); ctx.rotate(Math.atan2(hp[1] - neck[1], hp[0] - neck[0]) + Math.PI / 2);
  blob(ctx, [[-52, -14], [52, -14], [48, 10], [10, 70], [-6, 76], [-46, 10]]); fillStroke(ctx, D.scarf, lw);
  ctx.fillStyle = D.scarfSh; blob(ctx, [[-48, 4], [48, 4], [44, 14], [-44, 14]]); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; for (const [a, b] of [[-20, 20], [10, 36], [0, 56], [24, 12]]) { ellipse(ctx, a, b, 4, 4); ctx.fill(); }
  ctx.restore();
  ctx.save(); ctx.translate(hp[0], hp[1]); ctx.rotate(o.head?.rot || 0);
  dogHead(ctx, o, lw);
  ctx.restore();
  ctx.restore();
}
function headPos(pose, o) {
  const b = pose === 'lie' ? [215, -150] : pose === 'sit' ? [170, -390] : [225, -300];
  return [b[0] + (o.head?.dx || 0), b[1] + (o.head?.dy || 0)];
}
export function dogHeadOffset(pose, o = {}) { return headPos(pose, o); }

function dogHead(ctx, o, lw) {
  const D = DOG, m = o.mouth || 'closed', ey = o.eye || 'open', ear = o.ear ?? 1;
  // hinteres (rechtes) Ohr – aufgestellt
  ctx.save(); ctx.translate(-14, -46); ctx.rotate(-0.2 - (1 - ear) * 0.7);
  blob(ctx, [[-26, 6], [-6, -74], [24, 2]]); fillStroke(ctx, D.furSh, lw); ctx.restore();
  // Schädel
  blob(ctx, [[-62, 10], [-60, -38], [-20, -64], [30, -58], [58, -36], [70, -8], [60, 34], [10, 54], [-40, 46]]); fillStroke(ctx, D.fur, lw);
  // Schnauze
  const open = m === 'open' || m === 'pant' ? 0.6 : m === 'eat' ? 0.4 + 0.4 * Math.abs(Math.sin((o.t || 0) * 12)) : m === 'growl' ? 0.35 : 0;
  // Unterkiefer
  ctx.save(); ctx.translate(46, 22); ctx.rotate(open * 0.45);
  blob(ctx, [[-10, -6], [70, -6], [84, 2], [70, 16], [0, 20]]); fillStroke(ctx, D.white, lw);
  if (m === 'pant') { blob(ctx, [[30, 4], [70, 6], [66, 40], [44, 42], [36, 14]]); fillStroke(ctx, '#e5737a', lw * 0.8); }
  ctx.restore();
  if (open > 0.05) { blob(ctx, [[48, 18], [128, 18], [110, 34], [52, 34]]); ctx.fillStyle = '#5a1d1c'; ctx.fill(); }
  blob(ctx, [[30, -24], [96, -20], [132, -8], [136, 8], [120, 22], [40, 28], [20, 8]]); fillStroke(ctx, D.white, lw);
  blob(ctx, [[30, -24], [96, -20], [118, -14], [70, -8], [30, -4]]); ctx.fillStyle = D.whiteSh; ctx.fill();
  ellipse(ctx, 130, -6, 15, 11); fillStroke(ctx, D.nose, lw * 0.8);
  ellipse(ctx, 126, -10, 4, 3); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill();
  if (m === 'growl') { // Lefzen hoch, Zähne, Falten
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(60, 20); for (let i = 0; i < 6; i++) { ctx.lineTo(66 + i * 11, i % 2 ? 20 : 36); } ctx.lineTo(126, 20); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = LINE; ctx.stroke();
    ctx.lineWidth = lw * 0.6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(70 + i * 14, -22); ctx.quadraticCurveTo(76 + i * 14, -14, 70 + i * 14, -6); ctx.stroke(); }
  }
  ctx.beginPath(); ctx.moveTo(44, 26); ctx.quadraticCurveTo(80, 30, 120, 22); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = LINE; ctx.stroke();
  // Gesichtsmaske weiß
  blob(ctx, [[0, 0], [30, -26], [40, 24], [10, 40]]); ctx.fillStyle = D.white; ctx.fill();
  // Auge
  const ex = 22, eyy = -22;
  if (ey === 'closed') { ctx.beginPath(); ctx.moveTo(ex - 12, eyy); ctx.quadraticCurveTo(ex, eyy + 8, ex + 12, eyy); ctx.lineWidth = lw; ctx.strokeStyle = LINE; ctx.stroke(); }
  else {
    const w = ey === 'wide' ? 1.25 : 1;
    ellipse(ctx, ex, eyy, 13 * w, 12 * w); fillStroke(ctx, D.eye, lw * 0.8);
    ellipse(ctx, ex + 3, eyy, 6, 7); ctx.fillStyle = '#140c06'; ctx.fill();
    ellipse(ctx, ex, eyy - 4, 3, 3); ctx.fillStyle = '#fff'; ctx.fill();
    if (ey === 'sad') { ctx.beginPath(); ctx.moveTo(ex - 16, eyy - 18); ctx.lineTo(ex + 12, eyy - 12); ctx.lineWidth = lw; ctx.strokeStyle = LINE; ctx.stroke(); }
    if (o.angry) { ctx.beginPath(); ctx.moveTo(ex - 14, eyy - 10); ctx.lineTo(ex + 16, eyy - 18); ctx.lineWidth = lw * 1.2; ctx.strokeStyle = LINE; ctx.stroke(); }
  }
  // vorderes (linkes) Ohr – GEKNICKT (Erkennungsmerkmal)
  blob(ctx, [[-44, -40], [-16, -82], [4, -50]]); fillStroke(ctx, D.fur, lw);
  blob(ctx, [[-16, -82], [30, -70], [34, -42], [8, -48]]); fillStroke(ctx, D.furDk, lw);
  ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = D.furDk; blob(ctx, [[-50, -20], [-30, -56], [10, -60], [-10, -36]]); ctx.fill(); ctx.restore();
}

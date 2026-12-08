// Folge 003 – „Luna Learns to Fly“ (nur Englisch). Erster Auftritt von Luna (kleiner violetter Vogel).
// Technik wie Folge 002: Lippensync aus der Tonspur, Bewegungsunschärfe, geglättete Posen, Nachschwingen.
import * as THREE from 'three';
import { createEngine, W as WIDTH, H as HEIGHT } from '../src/engine.js';
import { createWorld } from '../src/world.js';
import { createMilo, DEFAULT_POSE } from '../src/milo.js';
import { createPip, PIP_POSE } from '../src/pip.js';
import { createLuna, createStumpNest, LUNA_POSE } from '../src/luna.js';
import { createContactShadow } from '../src/bubble.js';
import { radialTexture } from '../src/props.js';
import { clamp, lerp, smooth, smoother, ramp, win, track, noise1, rng } from '../src/lib.js';
import { smoothPose, lag, lipsync } from '../src/anim.js';
import { face, blink } from '../src/expr.js';

export const DURATION = 36.0;
let E, WD, milo, pip, luna, stump, shM, shP, shL, feathers, stars, trail, LINES = [], LS = {}, acc, actx;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const S = V(0.12, 0, 0.25), P0 = V(0.5, 0, 0.42), C = V(0.3, 0, 0.62), M0 = V(-0.2, 0, 0.4), M1 = V(-0.08, 0, 0.74), LG = V(0.12, 0, 0.92);
const LSCALE = 0.85;
let NT, NE;

function starTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.translate(64, 64); c.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 24 : 58, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  c.closePath(); c.fillStyle = '#ffe14d'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#ffb020'; c.stroke();
  return new THREE.CanvasTexture(cv);
}

export async function init() {
  const sc = await (await fetch('/story_003/script.json')).json();
  const du = await (await fetch('/story_003/audio/durations.json')).json();
  LS = await (await fetch('/story_003/audio/lipsync.json')).json();
  LINES = sc.lines.map((l) => ({ ...l, end: l.at + du[l.id] }));
  E = createEngine(); WD = createWorld();
  milo = createMilo(); pip = createPip(); luna = createLuna(); stump = createStumpNest(); stump.position.copy(S); stump.rotation.y = 0.4;
  WD.scene.add(milo.root, pip.root, luna.root, stump);
  NT = S.clone().add(V(0, stump.userData.nestTop - 0.012, 0));
  const d = C.clone().sub(S).setY(0).normalize(); NE = NT.clone().add(d.multiplyScalar(0.07)); NE.y += 0.01;
  shM = createContactShadow(0.32); shP = createContactShadow(0.22); shL = createContactShadow(0.09); WD.scene.add(shM, shP, shL);
  const r = rng(31), soft = radialTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)');
  feathers = new THREE.Group();
  for (let i = 0; i < 7; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, transparent: true, depthWrite: false, color: i % 2 ? 0xb58cff : 0x8455e0 })); s.userData = { a: r() * 6.28, sp: 0.5 + r(), ph: r() * 6.28 }; feathers.add(s); }
  WD.scene.add(feathers);
  const st = starTexture(); stars = new THREE.Group();
  for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false })); stars.add(s); }
  WD.scene.add(stars);
  trail = new THREE.Group();
  for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, transparent: true, depthWrite: false, color: new THREE.Color().setHSL(0.72 + 0.25 * (i / 16), 0.85, 0.78), blending: THREE.AdditiveBlending })); trail.add(s); }
  WD.scene.add(trail);
  acc = document.createElement('canvas'); acc.width = WIDTH; acc.height = HEIGHT; actx = acc.getContext('2d');
}

const arc = (a, b, u, h) => { const p = a.clone().lerp(b, u); p.y += h * Math.sin(Math.PI * clamp(u)); return p; };
const flapW = (t, hz, amp = 1, base = 0) => base + amp * (0.5 + 0.5 * Math.sin(t * Math.PI * 2 * hz));

// ---------------- Milo ----------------
const MFACE = [[0, 'happy'], [1.6, 'curious'], [3.3, 'joy'], [4.9, 'awe'], [5.4, 'startle'], [6.2, 'worried'], [9.2, 'worried'], [12.5, 'hopeful'], [13.3, 'beam'], [15.4, 'laugh'], [17.9, 'happy'], [18.6, 'determined'], [21.1, 'awe'], [22.15, 'worried'], [22.9, 'awe'], [24.7, 'joy'], [26.4, 'beam'], [28.5, 'curious'], [29.15, 'startle'], [29.6, 'giggle'], [32.0, 'beam']];
const MBLINK = [2.4, 6.4, 9.6, 11.9, 14.6, 18.2, 20.6, 24.3, 27.8, 32.6, 35.0];
function addHop(p, u, h) { if (u < 0 || u > 1) return; if (u < 0.25) { const k = Math.sin(u / 0.25 * Math.PI); p.squash *= 1 - 0.12 * k; p.hipsY -= 0.07 * k; p.kneeL += k; p.kneeR += k; p.legL_fwd += 0.5 * k; p.legR_fwd += 0.5 * k; } else if (u < 0.8) { const k = Math.sin((u - 0.25) / 0.55 * Math.PI); p.y += h * k; p.squash *= 1 + 0.07 * k; } else { const k = Math.sin((u - 0.8) / 0.2 * Math.PI); p.squash *= 1 - 0.1 * k; p.hipsY -= 0.05 * k; p.kneeL += 0.6 * k; p.kneeR += 0.6 * k; p.legL_fwd += 0.3 * k; p.legR_fwd += 0.3 * k; } }
function addWalk(p, ph, a) { const s = Math.sin(ph), c = Math.cos(ph); p.legL_fwd += 0.5 * s * a; p.legR_fwd -= 0.5 * s * a; p.kneeL += (0.08 + 0.65 * Math.max(0, c)) * a; p.kneeR += (0.08 + 0.65 * Math.max(0, -c)) * a; p.armL_fwd -= 0.4 * s * a; p.armR_fwd += 0.4 * s * a; p.hipsY += (0.022 * Math.cos(2 * ph) - 0.012) * a; p.hipsZ += 0.05 * s * a; p.spineX += 0.08 * a; }
function miloRaw(t) {
  const p = { ...DEFAULT_POSE };
  const walk = smoother((t - 6.25) / 1.05), pos = M0.clone().lerp(M1, walk); p.x = pos.x; p.z = pos.z;
  p.rotY = track([[0, 0.95], [3.2, 0.95], [3.6, 0.75], [6.1, 0.75], [6.35, 0.4], [7.2, 0.4], [7.6, 1.15], [12.4, 1.15], [12.9, 0.7], [15.2, 0.7], [15.5, 0.45], [17.7, 0.45], [18.0, 0.8], [18.6, 0.8], [19.2, 0.12], [36, 0.12]], t);
  addWalk(p, walk * 0.4 / 0.5 * Math.PI * 2, win(t, 6.25, 7.3, 0.15, 0.25));
  // Kopf zu Luna im Nest
  p.headY += 0.3 * win(t, -1, 6.2, 0.1, 0.3); p.headX -= 0.12 * win(t, -1, 4.8, 0.1, 0.3);
  // „You can do it, Luna!“ – Fäuste hoch
  const ch = win(t, 3.3, 4.8, 0.2, 0.35), pump = Math.abs(Math.sin((t - 3.3) * Math.PI * 2.6));
  p.armL_raise += (1.7 + 0.25 * pump) * ch; p.armR_raise += (1.7 + 0.25 * pump) * ch; p.elbowL += 1.3 * ch; p.elbowR += 1.3 * ch; p.gripL = 0.3 + 0.7 * ch; p.gripR = 0.3 + 0.7 * ch; p.hipsY += 0.012 * pump * ch;
  // Schreck beim Sturz: Hände an die Wangen
  const sh = win(t, 5.0, 6.3, 0.15, 0.3); p.armL_fwd += 0.75 * sh; p.armR_fwd += 0.75 * sh; p.elbowL += 2.3 * sh; p.elbowR += 2.3 * sh; p.armL_raise += 0.55 * sh; p.armR_raise += 0.55 * sh; p.headX += 0.1 * sh;
  // zu Pip und Luna beugen, Hände auf den Knien
  const kn = win(t, 7.2, 12.5, 0.4, 0.5); p.spineX += 0.42 * kn; p.armL_fwd += 0.7 * kn; p.armR_fwd += 0.7 * kn; p.kneeL += 0.3 * kn; p.kneeR += 0.3 * kn; p.legL_fwd += 0.15 * kn; p.legR_fwd += 0.15 * kn; p.hipsY -= 0.03 * kn; p.headX -= 0.2 * kn; p.headZ += 0.12 * win(t, 9.8, 12.4, 0.4, 0.4);
  // „Don't worry! Let's practice together!“ – Arme einladend öffnen
  const op = win(t, 12.7, 15.0, 0.3, 0.4); p.armL_raise += 0.75 * op; p.armR_raise += 0.75 * op; p.armL_fwd += 0.5 * op; p.armR_fwd += 0.5 * op; p.armL_twist -= 0.6 * op; p.armR_twist -= 0.6 * op; p.elbowL += 0.3 * op; p.elbowR += 0.3 * op;
  // Flattern üben: Arme auf und ab
  const fl = win(t, 15.4, 17.85, 0.25, 0.3), fw = Math.sin((t - 15.4) * Math.PI * 2 * 2.1);
  p.armL_raise += (1.15 + 0.75 * fw) * fl; p.armR_raise += (1.15 + 0.75 * fw) * fl; p.elbowL += 0.15 * fl; p.elbowR += 0.15 * fl; p.hipsY += 0.018 * Math.abs(fw) * fl; p.squash *= 1 + 0.02 * fw * fl;
  // Luna in die Hände nehmen: bücken, Hände tief
  const pk = win(t, 17.85, 19.0, 0.3, 0.45); p.spineX += 0.55 * pk; p.kneeL += 0.55 * pk; p.kneeR += 0.55 * pk; p.legL_fwd += 0.3 * pk; p.legR_fwd += 0.3 * pk; p.hipsY -= 0.06 * pk; p.armL_fwd += 1.15 * pk; p.armR_fwd += 1.15 * pk; p.armL_raise -= 0.12 * pk; p.armR_raise -= 0.12 * pk; p.elbowL += 0.45 * pk; p.elbowR += 0.45 * pk;
  // Hände mit Luna halten und hochheben (Zählen: kleine Wipper)
  const hold = win(t, 18.7, 21.35, 0.3, 0.12), lift = smoother((t - 19.3) / 1.8);
  const bob = [19.5, 20.2, 20.9].reduce((m, b) => m + Math.max(0, 1 - Math.abs(t - b - 0.1) / 0.16), 0);
  p.armL_fwd += (0.95 + 0.3 * lift) * hold; p.armR_fwd += (0.95 + 0.3 * lift) * hold; p.armL_raise -= 0.28 * hold; p.armR_raise -= 0.28 * hold; p.elbowL += (0.45 - 0.2 * lift + 0.2 * bob) * hold; p.elbowR += (0.45 - 0.2 * lift + 0.2 * bob) * hold;
  p.kneeL += 0.18 * bob * hold; p.kneeR += 0.18 * bob * hold; p.hipsY -= 0.025 * bob * hold; p.headX -= 0.15 * lift * hold;
  // Werfen: Arme ganz hoch
  const th = win(t, 21.1, 22.2, 0.12, 0.6); p.armL_fwd += 2.45 * th; p.armR_fwd += 2.45 * th; p.armL_raise -= 0.2 * th; p.armR_raise -= 0.2 * th; p.squash *= 1 + 0.04 * th;
  // Bangen beim Absacken, dann staunen
  const wo = win(t, 22.15, 22.9, 0.12, 0.3); p.armL_fwd += 1.2 * wo; p.armR_fwd += 1.2 * wo; p.elbowL += 2.0 * wo; p.elbowR += 2.0 * wo; p.armL_raise -= 0.2 * wo; p.armR_raise -= 0.2 * wo;
  p.headX -= 0.55 * win(t, 21.1, 24.7, 0.3, 0.4) + 0.4 * win(t, 26.2, 28.7, 0.4, 0.4) + 0.35 * win(t, 28.5, 29.3, 0.2, 0.3);
  // „You did it!“ – Jubelsprünge
  for (const h of [24.75, 25.55]) addHop(p, (t - h) / 0.7, 0.16);
  const jb = win(t, 24.65, 26.4, 0.15, 0.45); p.armL_raise += 2.6 * jb; p.armR_raise += 2.6 * jb; p.armL_fwd += 0.3 * jb; p.armR_fwd += 0.3 * jb; p.gripL = Math.max(p.gripL, jb); p.gripR = Math.max(p.gripR, jb);
  // Luna mit dem Blick verfolgen
  p.headY += 0.45 * Math.sin((t - 26.2) * 1.75) * win(t, 26.2, 28.4, 0.4, 0.4);
  // Kichern: Schultern hoch, Hände an den Bauch
  const gg = win(t, 29.4, 32.0, 0.25, 0.45), gb = Math.abs(Math.sin(t * Math.PI * 4.4)); p.armL_fwd += 0.6 * gg; p.armR_fwd += 0.6 * gg; p.elbowL += 1.5 * gg; p.elbowR += 1.5 * gg; p.armL_raise -= 0.1 * gg; p.armR_raise -= 0.1 * gg; p.spineX += (0.06 + 0.04 * gb) * gg; p.hipsY += 0.01 * gb * gg; p.headZ += 0.05 * Math.sin(t * 9) * gg;
  // Winken am Ende
  const wv = win(t, 33.2, 35.7, 0.4, 0.5); p.armR_raise += 2.5 * wv; p.armR_fwd += 0.35 * wv; p.elbowR += (0.55 + 0.45 * Math.sin(t * 2 * Math.PI * 1.9)) * wv; p.armR_twist += 0.3 * Math.sin(t * 2 * Math.PI * 1.9) * wv; p.spineZ += 0.05 * wv;
  // Atmen + Gewichtsverlagerung
  p.squash *= 1 + 0.007 * Math.sin(t * 2.2); p.hipsZ += 0.025 * noise1(t * 0.4, 4); p.spineZ -= 0.02 * noise1(t * 0.4, 4); p.headZ += 0.03 * noise1(t * 0.5, 7); p.headY += 0.05 * noise1(t * 0.3, 9);
  Object.assign(p, face(MFACE, t, DEFAULT_POSE));
  p.lid = Math.max(p.lid, blink(t, MBLINK));
  p.gazeY = track([[0, 0.2], [4.8, 0.2], [5.2, 0], [7.2, -0.4], [12.4, -0.4], [12.8, 0], [17.8, -0.5], [19.0, -0.3], [19.4, 0.3], [21.1, 0.5], [24.6, 0.5], [24.9, 0.2], [26.2, 0.5], [28.4, 0.6], [29.2, 0.9], [29.6, 0.2], [36, 0]], t);
  p.gazeX = track([[0, 0.25], [4.8, 0.25], [5.2, 0.4], [7.2, 0.2], [12.6, 0], [36, 0]], t);
  return p;
}
const miloPose = (t) => {
  const p = smoothPose(miloRaw, t);
  const ls = lipsync(LS, LINES, 'milo', t);
  if (ls.talking) { p.mouthOpen = Math.max(p.mouthOpen * 0.4, ls.open); p.mouthWide = lerp(p.mouthWide, ls.wide, 0.7); p.mouthSmile = Math.max(p.mouthSmile, 0.35); }
  p.hairX = lag(miloRaw, 'headX', t, { gain: 0.6 }) + lag(miloRaw, 'y', t, { gain: -1.5 }); p.hairZ = lag(miloRaw, 'headZ', t, { gain: 0.6 });
  return p;
};

// ---------------- Pip ----------------
const PFACE = [[0, 'happy'], [1.6, 'curious'], [4.9, 'startle'], [5.4, 'worried'], [5.86, 'startle'], [6.1, 'dizzy'], [9.0, 'happy'], [10.0, 'worried'], [12.8, 'happy'], [15.4, 'joy'], [17.6, 'startle'], [17.9, 'laugh'], [19.0, 'curious'], [21.1, 'awe'], [24.7, 'joy'], [27.4, 'dizzy'], [28.6, 'laugh'], [32.0, 'joy']];
function pipRaw(t) {
  const q = { ...PIP_POSE, browUp: 0, browTilt: 0 };
  q.rotY = track([[0, -1.25], [4.9, -1.25], [5.05, -0.55], [5.75, -0.55], [6.0, -0.35], [12.6, -0.35], [13.0, -0.8], [15.2, -0.8], [15.5, -0.45], [19.0, -0.45], [19.4, -0.75], [36, -0.75]], t);
  // spin chasing Luna, then dizzy flop
  q.rotY += Math.PI * 2 * smoother((t - 26.1) / 1.3);
  const sitA = win(t, -1, 4.95, 0.1, 0.12), sitB = win(t, 9.2, 26.0, 0.4, 0.25), sitC = win(t, 28.7, 36.0, 0.4, 0.1);
  q.sit = Math.max(sitA, sitB, sitC);
  q.tailWag = Math.sin(t * 13) * (0.35 + 0.8 * win(t, 3.3, 4.8, 0.3, 0.3) + 0.9 * win(t, 12.8, 17.6, 0.3, 0.3) + 0.9 * win(t, 24.7, 26.1, 0.2, 0.2) + 0.9 * win(t, 28.7, 36, 0.3, 0.1));
  q.earL = 0.3 * win(t, 1.4, 3.0, 0.2, 0.4); q.earR = q.earL;
  q.headX -= 0.3 * win(t, 1.4, 4.9, 0.3, 0.3); q.headY -= 0.35 * win(t, -1, 4.9, 0.1, 0.3);
  // galoppieren zum Fangen
  const ru = win(t, 5.0, 5.75, 0.08, 0.12), ph = (t - 5.0) * Math.PI * 2 * 3.2;
  q.fl += 0.75 * Math.sin(ph) * ru; q.fr += 0.75 * Math.sin(ph + 0.5) * ru; q.bl -= 0.7 * Math.sin(ph + 0.3) * ru; q.br -= 0.7 * Math.sin(ph + 0.8) * ru; q.bodyX += 0.08 * Math.sin(ph * 2) * ru; q.y += 0.02 * Math.abs(Math.sin(ph)) * ru;
  q.headX -= 0.5 * win(t, 5.5, 5.9, 0.1, 0.1);
  // Bauchplatscher, als Luna landet → benommen liegen → aufsetzen
  const fp = win(t, 5.86, 9.4, 0.08, 0.45); q.fl -= 1.25 * fp; q.fr -= 1.25 * fp; q.bl += 1.25 * fp; q.br += 1.25 * fp; q.y -= 0.065 * fp; q.squash *= 1 - 0.12 * fp * (1 - 0.6 * clamp((t - 5.86) / 0.4));
  q.headX += 0.12 * fp; q.headZ += 0.2 * Math.sin(t * 5) * win(t, 6.0, 8.2, 0.2, 0.4);
  // Ohren + Pfoten flattern beim Üben → kippt um
  const pr = win(t, 15.5, 17.6, 0.2, 0.15), fw = Math.sin((t - 15.5) * Math.PI * 2 * 4.2);
  q.earL += (0.9 * fw + 0.2) * pr; q.earR += (0.9 * Math.sin((t - 15.5) * Math.PI * 2 * 4.2 + 0.6) + 0.2) * pr; q.earFlop = 0.9 - 0.6 * pr; q.fl += (1.4 + 0.5 * fw) * pr; q.fr += (1.4 - 0.5 * fw) * pr; q.y += 0.015 * Math.abs(fw) * pr;
  const tip = win(t, 17.6, 18.9, 0.2, 0.4), kk = Math.sin(t * 16) * tip; q.bodyZ -= 1.5 * tip; q.y += 0.03 * tip; q.fl += 0.6 * kk; q.fr -= 0.6 * kk; q.bl += 0.5 * kk; q.br -= 0.5 * kk;
  // Luna beim Fliegen nachschauen
  q.headX -= 0.55 * win(t, 19.4, 24.6, 0.4, 0.4); q.gazeY = 0.7 * win(t, 19.4, 24.6, 0.4, 0.4) + 0.8 * win(t, 9.6, 14.4, 0.3, 0.3);
  // Freudensprünge
  for (const h of [24.8, 25.3, 25.8]) { const u = (t - h) / 0.45; if (u > 0 && u < 1) { const k = Math.sin(u * Math.PI); q.y += 0.08 * k; q.squash *= 1 + 0.1 * k; q.fl += 0.6 * k; q.fr += 0.6 * k; q.bl -= 0.5 * k; q.br -= 0.5 * k; } }
  // Drehen (hinterherjagen) → benommen umfallen
  const sp = win(t, 26.1, 27.4, 0.1, 0.1), sph = (t - 26.1) * Math.PI * 2 * 3.6; q.fl += 0.6 * Math.sin(sph) * sp; q.fr += 0.6 * Math.sin(sph + 1) * sp; q.bl -= 0.5 * Math.sin(sph + 2) * sp; q.br -= 0.5 * Math.sin(sph + 3) * sp; q.headX -= 0.4 * sp;
  const dz = win(t, 27.4, 28.7, 0.2, 0.35); q.bodyZ += 1.45 * dz; q.y += 0.02 * dz; q.headZ += 0.3 * Math.sin(t * 7) * dz;
  // lachen + winken
  q.headX -= 0.25 * win(t, 29.2, 32.0, 0.3, 0.4); q.gazeY += 0.6 * win(t, 29.2, 32.0, 0.3, 0.4);
  const pw = win(t, 33.6, 35.7, 0.3, 0.4); q.fl += (1.6 + 0.35 * Math.sin(t * 13)) * pw;
  Object.assign(q, face(PFACE, t, PIP_POSE));
  q.lid = Math.max(q.lid, blink(t, [1.2, 3.0, 8.4, 11.2, 14.0, 19.3, 23.0, 29.0, 33.0]));
  q.mouthOpen = Math.max(q.mouthOpen, 0.6 * YIP(t));
  return q;
}
const YIPS = [3.6, 3.9, 5.1, 5.4, 9.3, 13.4, 13.7, 15.8, 16.3, 16.8, 18.0, 24.85, 25.35, 25.85, 28.9, 29.2, 31.0, 31.3, 34.0];
const YIP = (t) => YIPS.reduce((m, y) => Math.max(m, clamp(1 - Math.abs(t - y - 0.06) / 0.1)), 0);
const pipPos = (t) => P0.clone().lerp(C, smoother((t - 5.0) / 0.75));
const pipPose = (t) => {
  const q = smoothPose(pipRaw, t, 1 / 60, 2, 1.2);
  q.earL += lag(pipRaw, 'y', t, { gain: -3 }) + lag(pipRaw, 'headX', t, { gain: 0.8 }); q.earR += lag(pipRaw, 'y', t, { gain: -3, delay: 0.08 }) + lag(pipRaw, 'headX', t, { gain: 0.8, delay: 0.08 });
  q.tailUp += lag(pipRaw, 'y', t, { gain: 3 });
  const p = pipPos(t); q.x = p.x; q.z = p.z;
  return q;
};

// ---------------- Luna ----------------
// Phasen: Nest → Rand → Sprung/Sturz auf Pips Kopf → (traurig) → hüpft ins Gras → übt → in Milos Hände → Flug → Landung auf Milos Kopf
const LFACE = [[0, 'bliss'], [0.5, 'happy'], [1.2, 'determined'], [2.9, 'worried'], [3.4, 'hopeful'], [4.4, 'determined'], [5.0, 'startle'], [5.9, 'dizzy'], [8.6, 'worried'], [9.6, 'sad'], [12.9, 'curious'], [13.6, 'hopeful'], [15.4, 'determined'], [18.5, 'happy'], [19.3, 'determined'], [21.2, 'startle'], [22.0, 'worried'], [22.7, 'determined'], [23.3, 'joy'], [28.4, 'happy'], [29.3, 'bliss'], [31.6, 'joy']];
const CHIRPS = [0.55, 0.8, 3.0, 4.35, 5.05, 8.7, 12.2, 13.55, 13.75, 16.0, 17.0, 18.55, 23.4, 23.6, 25.9, 26.1, 27.3, 29.4, 29.6, 32.1, 34.2];
const CHIRP = (t) => CHIRPS.reduce((m, y) => Math.max(m, clamp(1 - Math.abs(t - y - 0.05) / 0.08)), 0);
const FLY = new THREE.CatmullRomCurve3([V(-0.08, 1.12, 0.86), V(-0.03, 1.33, 0.9), V(0.05, 1.5, 0.93), V(0.12, 1.36, 0.95), V(0.22, 1.55, 0.92), V(0.4, 1.74, 0.78), V(0.47, 1.68, 0.45)], false, 'centripetal');
const FLY_T = [21.2, 23.9];
const CIRC = { c: V(0.05, 1.62, 0.45), r: 0.42, t: [23.9, 28.2] };
function flightPos(t) {
  if (t < FLY_T[1]) { const u = (t - FLY_T[0]) / (FLY_T[1] - FLY_T[0]); return FLY.getPointAt(clamp(smooth(u) * 0.75 + u * 0.25)); }
  const u = (t - CIRC.t[0]) / (CIRC.t[1] - CIRC.t[0]), th = u * Math.PI * 2 * 1.15;
  return CIRC.c.clone().add(V(CIRC.r * Math.cos(th), 0.06 * Math.sin(2 * th) + 0.06 * Math.sin(th), -CIRC.r * Math.sin(th)));
}
function lunaRaw(t) {
  const q = { ...LUNA_POSE, scale: LSCALE };
  // aufwachen + strecken
  q.lid = Math.max(1 - ramp(t, 0.25, 0.55), 0); q.wingL = q.wingR = 0.7 * win(t, 0.55, 1.15, 0.2, 0.25); q.squash *= 1 + 0.08 * win(t, 0.55, 1.15, 0.2, 0.25);
  q.headX -= 0.4 * win(t, 1.1, 2.9, 0.25, 0.3); q.gazeY = 0.6 * win(t, 1.1, 2.9, 0.25, 0.3);
  // flattern im Nest (kurz abheben, plumps)
  const f1 = win(t, 1.6, 2.85, 0.1, 0.06); q.wingL = Math.max(q.wingL, flapW(t, 9, 0.9, 0.1) * f1); q.wingR = Math.max(q.wingR, flapW(t + 0.01, 9, 0.9, 0.1) * f1);
  q.y += 0.035 * smooth(clamp((t - 1.75) / 0.5)) * (1 - ramp(t, 2.7, 2.9)) + 0.004 * Math.sin(t * 50) * f1;
  const pl = clamp(1 - Math.abs(t - 2.95) / 0.15); q.squash *= 1 - 0.2 * pl; q.tailUp += 0.6 * pl;
  // zu Milo schauen, nicken
  q.headY += 0.5 * win(t, 3.1, 4.3, 0.2, 0.2); q.headX += 0.15 * Math.max(0, Math.sin((t - 3.6) * Math.PI * 4)) * win(t, 3.6, 4.2, 0.05, 0.1);
  // an die Kante hüpfen, ducken, Flügel hoch
  const hp1 = (t - 4.2) / 0.3; if (hp1 > 0 && hp1 < 1) q.squash *= 1 + 0.12 * Math.sin(hp1 * Math.PI);
  const cr = win(t, 4.5, 4.95, 0.2, 0.05); q.squash *= 1 - 0.15 * cr; q.wingL = Math.max(q.wingL, 0.45 * cr); q.wingR = Math.max(q.wingR, 0.45 * cr);
  // Sprung: wildes Flattern + Purzeln
  const jf = win(t, 4.95, 5.85, 0.03, 0.05); q.wingL = Math.max(q.wingL, flapW(t, 11, 1, 0) * jf); q.wingR = Math.max(q.wingR, flapW(t + 0.02, 11, 1, 0) * jf);
  q.bodyX += Math.PI * 2 * smoother(clamp((t - 5.35) / 0.5)) * (t < 6 ? 1 : 0) + (t >= 6 ? Math.PI * 2 : 0); q.bodyZ += 0.25 * Math.sin(t * 20) * jf;
  // Landung auf Pip + benommen
  const ld = clamp(1 - Math.abs(t - 5.9) / 0.15); q.squash *= 1 - 0.3 * ld;
  q.headZ += 0.25 * Math.sin(t * 6) * win(t, 6.0, 8.4, 0.2, 0.4); q.headX += 0.15 * win(t, 6.0, 8.4, 0.2, 0.4); q.wingL += 0.25 * win(t, 5.9, 8.0, 0.1, 0.5);
  // traurig: Kopf runter, Federn hängen
  const sd = win(t, 9.5, 12.9, 0.5, 0.4); q.headX += 0.42 * sd; q.squash *= 1 - 0.06 * sd; q.tailUp -= 0.35 * sd; q.tailFan -= 0.25 * sd; q.headZ += 0.12 * sd;
  // Hoffnung: aufschauen zu Milo
  q.headX -= 0.3 * win(t, 12.9, 14.5, 0.3, 0.3); q.headY += 0.25 * win(t, 12.9, 14.5, 0.3, 0.3);
  // runterhüpfen
  const hd = win(t, 14.5, 15.15, 0.05, 0.1); q.wingL = Math.max(q.wingL, flapW(t, 8, 0.7, 0.1) * hd); q.wingR = Math.max(q.wingR, flapW(t + 0.02, 8, 0.7, 0.1) * hd);
  // üben: flattern + kleine Hüpfer
  const pr = win(t, 15.5, 17.9, 0.15, 0.15); q.wingL = Math.max(q.wingL, flapW(t, 5.5, 0.95, 0.05) * pr); q.wingR = Math.max(q.wingR, flapW(t + 0.015, 5.5, 0.95, 0.05) * pr);
  for (const h of [16.1, 16.8, 17.45]) { const u = (t - h) / 0.35; if (u > 0 && u < 1) { q.y += 0.05 * Math.sin(u * Math.PI); q.squash *= 1 + 0.12 * Math.sin(u * Math.PI); } }
  // in die Hände hüpfen
  const hh = win(t, 18.05, 18.55, 0.05, 0.1); q.wingL = Math.max(q.wingL, flapW(t, 9, 0.8, 0.1) * hh); q.wingR = Math.max(q.wingR, flapW(t + 0.02, 9, 0.8, 0.1) * hh);
  // bereit machen
  const rd = win(t, 19.3, 21.2, 0.2, 0.05); q.squash *= 1 - 0.08 * rd - 0.05 * [19.5, 20.2, 20.9].reduce((m, b) => m + Math.max(0, 1 - Math.abs(t - b - 0.1) / 0.16), 0); q.wingL = Math.max(q.wingL, 0.25 * rd); q.wingR = Math.max(q.wingR, 0.25 * rd);
  // Flug: erst wackelig, dann sicher (mit Gleitphasen)
  const fy = win(t, 21.2, 29.2, 0.05, 0.15), wob = win(t, 21.2, 23.0, 0.05, 0.4);
  const hz = lerp(6.5, 10, wob), glide = (1 - wob) * Math.max(0, Math.sin((t - 23) * 1.3)) ** 6;
  q.wingL = Math.max(q.wingL, flapW(t, hz, 1, 0) * fy * (1 - glide) + 0.55 * glide * fy); q.wingR = Math.max(q.wingR, flapW(t + 0.01, hz, 1, 0) * fy * (1 - glide) + 0.55 * glide * fy);
  q.bodyZ += 0.35 * Math.sin(t * 7.3) * wob * fy; q.tuck = 0.8 * fy; q.tailFan += 0.4 * fy;
  // Landung auf Milos Kopf: kuscheln
  const ns = win(t, 29.25, 31.6, 0.1, 0.3); q.squash *= 1 - 0.06 * Math.abs(Math.sin(t * 9)) * ns; q.bodyZ += 0.12 * Math.sin(t * 9) * ns;
  // Winken mit dem Flügel
  const wv = win(t, 33.5, 35.7, 0.3, 0.4); q.wingL = Math.max(q.wingL, (0.55 + 0.3 * Math.sin(t * 12)) * wv);
  Object.assign(q, face(LFACE, t, LUNA_POSE));
  if (t > 0.6) q.lid = Math.max(q.lid, blink(t, [3.25, 7.5, 11.4, 14.2, 19.9, 24.9, 30.2, 33.4], 0.07));
  q.mouthOpen = Math.max(q.mouthOpen * 0.5, 0.8 * CHIRP(t));
  return q;
}
const lunaPose = (t) => {
  const q = smoothPose(lunaRaw, t, 1 / 60, 2, 1.2);
  q.tailUp += lag(lunaRaw, 'y', t, { gain: 4 });
  return q;
};

// ---------------- Kamera ----------------
const SHOTS = [
  { t: [0, 3.3], pos: [[0, [0.2, 0.47, 0.86]], [3.3, [0.19, 0.47, 0.8]]], look: [[0, [0.12, 0.45, 0.25]], [3.3, [0.12, 0.45, 0.25]]], fov: 36 },
  { t: [3.3, 4.85], pos: [[3.3, [-0.02, 0.85, 2.3]], [4.85, [0.0, 0.84, 2.2]]], look: [[3.3, [-0.02, 0.72, 0.35]], [4.85, [0.0, 0.7, 0.35]]], fov: 42 },
  { t: [4.85, 7.25], pos: [[4.85, [0.3, 0.5, 1.75]], [7.25, [0.3, 0.48, 1.65]]], look: [[4.85, [0.22, 0.36, 0.45]], [7.25, [0.26, 0.3, 0.55]]], fov: 42 },
  { t: [7.25, 9.9], pos: [[7.25, [0.42, 0.5, 1.9]], [9.9, [0.4, 0.5, 1.8]]], look: [[7.25, [0.12, 0.6, 0.65]], [9.9, [0.12, 0.58, 0.65]]], fov: 46 },
  { t: [9.9, 12.6], lunaLook: [0, 0.03, 0], pos: [[9.9, [0.4, 0.43, 1.12]], [12.6, [0.38, 0.43, 1.05]]], fov: 36 },
  { t: [12.6, 15.4], pos: [[12.6, [0.18, 0.8, 2.3]], [15.4, [0.18, 0.8, 2.2]]], look: [[12.6, [0.08, 0.68, 0.62]], [15.4, [0.08, 0.67, 0.62]]], fov: 42 },
  { t: [15.4, 18.45], pos: [[15.4, [0.1, 0.72, 2.75]], [18.45, [0.1, 0.7, 2.6]]], look: [[15.4, [0.05, 0.62, 0.75]], [18.45, [0.05, 0.6, 0.75]]], fov: 42 },
  { t: [18.45, 21.3], pos: [[18.45, [0.28, 0.6, 2.1]], [21.3, [0.25, 0.55, 2.0]]], look: [[18.45, [-0.04, 0.8, 0.75]], [21.3, [-0.05, 0.95, 0.75]]], fov: 46 },
  { t: [21.3, 24.75], follow: true, off: [[21.3, [0.3, -0.25, 1.05]], [24.75, [0.15, -0.3, 1.2]]], fov: 44 },
  { t: [24.75, 28.45], pos: [[24.75, [0.12, 0.42, 2.7]], [28.45, [0.1, 0.45, 2.6]]], look: [[24.75, [0.06, 0.95, 0.5]], [28.45, [0.06, 0.98, 0.5]]], fov: 50 },
  { t: [28.45, 32.1], pos: [[28.45, [0.0, 1.08, 1.98]], [32.1, [0.0, 1.08, 1.88]]], look: [[28.45, [-0.07, 1.12, 0.72]], [32.1, [-0.07, 1.12, 0.72]]], fov: 40 },
  { t: [32.1, 36.01], pos: [[32.1, [0.1, 0.85, 2.3]], [36.0, [0.12, 0.95, 2.85]]], look: [[32.1, [0.08, 0.74, 0.66]], [36.0, [0.08, 0.76, 0.66]]], fov: 42 },
];
function camera(t, lp) {
  const s = SHOTS.find((x) => t >= x.t[0] && t < x.t[1]) || SHOTS[SHOTS.length - 1];
  const p = s.off ? (() => { const o = track(s.off, t, smooth); return [lp.x + o[0], lp.y + o[1], lp.z + o[2]]; })() : track(s.pos, t, smooth);
  let l;
  if (s.follow) { l = [lp.x, lp.y - 0.03, lp.z]; }
  else if (s.lunaLook) l = [lp.x + s.lunaLook[0], lp.y + s.lunaLook[1], lp.z + s.lunaLook[2]];
  else l = track(s.look, t, smooth);
  E.camera.position.set(p[0] + noise1(t * 0.5, 1) * 0.006, p[1] + noise1(t * 0.45, 2) * 0.005, p[2]); E.camera.lookAt(l[0], l[1], l[2]);
  E.camera.fov = s.fov; E.camera.near = 0.02; E.camera.updateProjectionMatrix();
}

// ---------------- Frame ----------------
let followLook = null;
function lunaWorld(t, A) {
  // A: Anker (aus den aktuellen Posen) – liefert Position + Blickrichtung
  if (t < 4.2) return { p: NT.clone(), ry: track([[0, 0.25], [3.1, 0.25], [3.5, -0.5], [4.2, -0.5]], t) };
  if (t < 4.95) { const u = smoother(clamp((t - 4.2) / 0.3)); return { p: arc(NT, NE, u, 0.03), ry: lerp(-0.5, 0.65, smooth(clamp((t - 4.1) / 0.3))) }; }
  if (t < 5.9) { const u = (t - 4.95) / 0.95; const p = arc(NE, A.pipTop, smooth(u) * 0.6 + u * 0.4, 0.12); p.x += 0.015 * Math.sin(t * 17); return { p, ry: 0.65 }; }
  if (t < 14.5) return { p: A.pipTop, ry: track([[5.9, 0.65], [6.5, -0.1], [9.6, -0.1], [10.2, 0.1], [12.9, 0.1], [13.4, -0.55], [14.5, -0.55]], t) };
  if (t < 15.15) { const u = (t - 14.5) / 0.65; return { p: arc(A.pipTop, LG, smooth(u), 0.08), ry: lerp(-0.55, -0.2, u) }; }
  if (t < 18.05) return { p: LG.clone(), ry: track([[15.15, -0.2], [15.5, 0.1], [17.6, 0.1], [17.9, -0.7], [18.05, -0.7]], t) };
  if (t < 18.55) { const u = (t - 18.05) / 0.5; return { p: arc(LG, A.hands, smooth(u), 0.1), ry: lerp(-0.7, 0.0, u) }; }
  if (t < 21.2) return { p: A.hands, ry: track([[18.55, 0], [19.3, 0.15], [21.2, 0.15]], t) };
  if (t < 28.2) {
    let p = flightPos(t); const q = flightPos(t + 0.05), v = q.clone().sub(p);
    if (t < 21.45) p = A.hands.clone().lerp(p, smooth((t - 21.2) / 0.25));
    return { p, ry: Math.atan2(v.x, v.z), pitch: clamp(-v.y * 10, -0.5, 0.5) };
  }
  if (t < 29.25) { const s = flightPos(28.2), u = (t - 28.2) / 1.05; return { p: arc(s, A.head, smoother(u), 0.12), ry: lerp(-2.2, 0.15, smoother(u)) }; }
  return { p: A.head, ry: 0.15 + 0.1 * Math.sin(t * 0.7) };
}
function update(t) {
  WD.uTime.value = t;
  milo.applyPose(miloPose(t)); milo.root.updateMatrixWorld(true);
  const qp = pipPose(t); pip.applyPose(qp); pip.root.updateMatrixWorld(true);
  const hl = milo.arms.L.hand.localToWorld(V(0, -0.03, 0.02)), hr = milo.arms.R.hand.localToWorld(V(0, -0.03, 0.02));
  const A = { pipTop: pip.head.localToWorld(V(0, 0.112, -0.01)), hands: hl.add(hr).multiplyScalar(0.5).add(V(0, 0.015, 0)), head: milo.head.localToWorld(V(0, 0.19, 0.07)) };
  const q = lunaPose(t), lw = lunaWorld(t, A);
  q.x = lw.p.x; q.y += lw.p.y; q.z = lw.p.z; q.rotY = lw.ry; if (lw.pitch) q.bodyX += lw.pitch;
  luna.applyPose(q); luna.root.updateMatrixWorld(true);
  const lp = luna.root.position.clone().add(V(0, 0.1, 0));
  // Federn beim Plumpsen auf Pip
  const fa = t - 5.88; feathers.visible = fa > 0 && fa < 2.0;
  feathers.children.forEach((s) => { const d = s.userData; s.position.set(C.x + Math.cos(d.a) * (0.05 + fa * 0.08 * d.sp) + 0.02 * Math.sin(fa * 4 + d.ph), A.pipTop.y + 0.05 + 0.12 * Math.sin(Math.min(fa, 0.5) * Math.PI) - fa * 0.12 * d.sp, C.z + Math.sin(d.a) * (0.05 + fa * 0.08 * d.sp)); s.material.opacity = clamp(1 - fa / 2); s.scale.set(0.018, 0.009, 1); s.material.rotation = Math.sin(fa * 3 + d.ph) * 0.8; });
  // Sterne um die Benommenen
  const sv = win(t, 5.95, 8.4, 0.2, 0.4); stars.visible = sv > 0.01;
  stars.children.forEach((s, i) => { const a = t * 4 + i * Math.PI * 2 / 3; s.position.copy(lp).add(V(Math.cos(a) * 0.1, 0.06 + 0.015 * Math.sin(a * 2), Math.sin(a) * 0.1)); s.scale.setScalar(0.035 * sv); s.material.opacity = sv; });
  // Glitzerspur beim sicheren Fliegen
  const tv = win(t, 23.0, 28.6, 0.4, 0.5); trail.visible = tv > 0.01;
  trail.children.forEach((s, i) => { const tt = t - (i + 1) * 0.045; const p = flightPos(Math.max(tt, 21.3)); s.position.copy(p).add(V(0, 0.08 * LSCALE, 0)); const k = 1 - i / trail.children.length; s.material.opacity = 0.55 * k * tv; s.scale.setScalar((0.012 + 0.03 * k) * (0.8 + 0.2 * Math.sin(t * 20 + i))); });
  // Kontaktschatten
  const mp = milo.root.position; shM.position.set(mp.x, 0.008, mp.z); const hsM = 1 / (1 + mp.y * 4); shM.scale.setScalar(hsM); shM.material.opacity = hsM;
  const pp = pip.root.position; shP.position.set(pp.x, 0.009, pp.z); shP.scale.setScalar(1); shP.material.opacity = 1;
  const lpos = luna.root.position; const onGround = t >= 15.0 && t < 18.3; shL.visible = onGround || (t > 21.2 && t < 28.6);
  const hl2 = Math.max(lpos.y, 0); shL.position.set(lpos.x, 0.01, lpos.z); shL.scale.setScalar(1 + hl2 * 2); shL.material.opacity = 1 / (1 + hl2 * 5);
  camera(t, lp);
}

function renderOnce(t) {
  update(t);
  const fade = Math.min(0.3 + 0.7 * ramp(t, 0, 0.25), 1 - ramp(t, 35.3, 36.0));
  E.render(WD.scene, { fade, flash: 0.15 * clamp(1 - Math.abs(t - 24.8) / 0.15), bloom: 0.3 });
}
// Bewegungsunschärfe: zwei Teilbilder (Verschluss 180°) gemittelt
export function renderFrame(t, type = 'image/jpeg') {
  const dt = 1 / 120;
  renderOnce(t - dt / 2); actx.globalAlpha = 1; actx.drawImage(E.canvas, 0, 0);
  renderOnce(t + dt / 2); actx.globalAlpha = 0.5; actx.drawImage(E.canvas, 0, 0);
  return acc.toDataURL(type, 0.93);
}

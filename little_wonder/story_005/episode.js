// Folge 005 – „Pip and the Cookie“: neues Kurzformat. Wortlos, ~18 s, Gag in der ersten Sekunde, nahtloser Loop
// (letztes Bild = erstes Bild: Pip starrt sabbernd auf einen Keks auf dem Baumstumpf).
import * as THREE from 'three';
import { createEngine, W as WIDTH, H as HEIGHT } from '../src/engine.js';
import { createWorld } from '../src/world.js';
import { createPip, PIP_POSE } from '../src/pip.js';
import { createLuna, createStumpNest, LUNA_POSE } from '../src/luna.js';
import { createCookie } from '../src/cookie.js';
import { createContactShadow } from '../src/bubble.js';
import { radialTexture } from '../src/props.js';
import { clamp, lerp, smooth, smoother, ramp, win, track, noise1, rng } from '../src/lib.js';
import { smoothPose, lag } from '../src/anim.js';
import { face, blink } from '../src/expr.js';

export const DURATION = 18.0;
let E, WD, pip, luna, stump, c1, c2, shP, shL, stars, crumbs, drool, acc, actx;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const S = V(0, 0, 0.6), TOP = 0.372, Q = V(0.45, 0, 0.6), LL = V(0.22, 0, 0.82), CB = V(0.3, 0.008, 0.77), L0 = V(-0.9, 1.1, 0.25);
const LSC = 0.85;
const CK = V(S.x, TOP + 0.01, S.z);
const TURN = -Math.PI / 2;

function starTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.translate(64, 64); c.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 24 : 58, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  c.closePath(); c.fillStyle = '#ffe14d'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#ffb020'; c.stroke();
  return new THREE.CanvasTexture(cv);
}

export async function init() {
  E = createEngine(); WD = createWorld();
  pip = createPip(); luna = createLuna(); stump = createStumpNest();
  stump.children.filter((o) => o.isGroup).forEach((g) => (g.visible = false)); // ohne Nest
  stump.position.copy(S); stump.rotation.y = 0.4;
  c1 = createCookie(0.065, 0.02, 5); c2 = createCookie(0.065, 0.02, 5);
  WD.scene.add(pip.root, luna.root, stump, ...c1, ...c2);
  shP = createContactShadow(0.22); shL = createContactShadow(0.09); WD.scene.add(shP, shL);
  const r = rng(7), soft = radialTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)');
  const st = starTexture(); stars = new THREE.Group();
  for (let i = 0; i < 3; i++) stars.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false })));
  crumbs = new THREE.Group();
  for (let i = 0; i < 24; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, transparent: true, depthWrite: false, color: i % 3 ? 0xc98a42 : 0x5a3018 })); s.userData = { d: V(r() - 0.5, r() * 0.8, r() - 0.2).normalize(), sp: 0.4 + r() * 0.6, t0: r(), side: i % 2 }; crumbs.add(s); }
  drool = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshPhysicalMaterial({ color: 0xcfeaff, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.85, clearcoat: 1 }));
  WD.scene.add(stars, crumbs, drool);
  acc = document.createElement('canvas'); acc.width = WIDTH; acc.height = HEIGHT; actx = acc.getContext('2d');
}
const arc = (a, b, u, h) => { const p = a.clone().lerp(b, clamp(u)); p.y += h * Math.sin(Math.PI * clamp(u)); return p; };
const flapW = (t, hz, amp = 1, base = 0) => base + amp * (0.5 + 0.5 * Math.sin(t * Math.PI * 2 * hz));

// ---------------- Pip ----------------
// Anstarr-Pose (Anfang = Ende, für den Loop)
function stare(q, t) {
  q.sit = 1; q.rotY = TURN; q.headX = -0.18; q.earL = q.earR = 0.35; q.earFlop = 0.9; q.tailWag = 0.25 * Math.sin(t * 9); q.tailUp = 0.3;
  q.wide = 1; q.mouthOpen = 0.3; q.mouthSmile = 0.45; q.mouthWide = 0.9; q.gazeX = 0; q.gazeY = -0.15; q.browUp = 1; q.squash = 1 + 0.01 * Math.sin(t * 3);
}
const PFACE = [[0, 'awe'], [2.05, 'determined'], [3.5, 'joy'], [4.1, 'startle'], [4.3, 'dizzy'], [7.15, 'startle'], [7.6, 'awe'], [7.95, 'bliss'], [9.3, 'happy'], [9.8, 'worried'], [10.5, 'idea'], [10.9, 'beam'], [11.3, 'bliss'], [14.25, 'startle'], [14.8, 'awe']];
function pipRaw(t) {
  const q = { ...PIP_POSE, browUp: 0, browTilt: 0 };
  Object.assign(q, face(PFACE, t, PIP_POSE));
  let pos = Q.clone(); q.rotY = TURN;
  // 0–2: anstarren, sabbern, Lippen lecken
  const st0 = win(t, -1, 2.1, 0.01, 0.15), st1 = win(t, 15.3, 19, 0.15, 0.01);
  q.tongue = win(t, 1.35, 1.85, 0.08, 0.1) * (0.6 + 0.4 * Math.sin(t * 20));
  // 2.05–3.6: ducken + Po wackeln
  const cr = win(t, 2.05, 3.62, 0.2, 0.06), wig = Math.sin((t - 2.3) * Math.PI * 2 * 5.5) * win(t, 2.35, 3.45, 0.1, 0.1);
  q.sit = 0; q.fl -= 0.55 * cr; q.fr -= 0.55 * cr; q.bl += 0.35 * cr; q.br += 0.35 * cr; q.bodyX += 0.25 * cr; q.y -= 0.03 * cr; q.headX -= 0.25 * cr; q.bodyZ += 0.12 * wig; q.tailWag = Math.sin(t * 24) * 1.2 * cr; q.earL = q.earR = -0.25 * cr;
  // 3.6–4.3: Sprung mit offenem Maul → Schnappen ins Leere
  const T = V(S.x + 0.02, TOP + 0.02, S.z);
  if (t >= 3.6 && t < 4.3) { const u = (t - 3.6) / 0.7; pos = arc(Q, T, smooth(u) * 0.4 + u * 0.6, 0.22); q.fl += 1.1; q.fr += 1.1; q.bl -= 1.0; q.br -= 1.0; q.bodyX -= 0.15 * Math.sin(u * Math.PI); q.squash *= 1 + 0.15 * Math.sin(u * Math.PI); q.earL = q.earR = -0.8; q.mouthOpen = t < 4.08 ? 1 : 0; q.mouthWide = 1.2; }
  // 4.3–4.62: Bauchklatscher auf dem Stumpf
  const fp = t >= 4.3 && t < 4.62 ? 1 : 0;
  if (fp) { pos = T.clone(); q.fl -= 1.25; q.fr -= 1.25; q.bl += 1.25; q.br += 1.25; q.y -= 0.06; q.squash *= 1 - 0.3 * clamp(1 - (t - 4.3) / 0.15); q.earL = q.earR = 0.8; }
  // 4.62–5.05: rutscht zurück, dreht sich zur Kamera, landet auf dem Po
  if (t >= 4.62 && t < 5.05) { const u = (t - 4.62) / 0.43; pos = arc(T, Q, smooth(u), 0.06); q.rotY = lerp(TURN, 0, smoother(u)); q.bodyZ += 0.6 * Math.sin(u * Math.PI); q.sit = u; }
  // 5.05–14.7: sitzt zur Kamera
  if (t >= 5.05 && t < 15.3) {
    q.sit = 1; q.rotY = track([[5.05, 0], [14.7, 0], [15.3, TURN]], t);
    q.squash *= 1 - 0.18 * clamp(1 - Math.abs(t - 5.1) / 0.12);
    const dz = win(t, 5.05, 7.1, 0.1, 0.25); q.headZ += 0.28 * Math.sin(t * 6) * dz; q.headX += 0.08 * Math.cos(t * 6) * dz;
    q.headX -= 0.5 * win(t, 7.05, 7.55, 0.08, 0.1); q.gazeY = 0.9 * win(t, 7.05, 7.55, 0.08, 0.1); q.mouthOpen = Math.max(q.mouthOpen, 0.95 * win(t, 7.15, 7.52, 0.06, 0.02));
    const pop = clamp(1 - Math.abs(t - 7.62) / 0.2); q.squash *= 1 + 0.12 * pop; q.earL += 0.9 * pop; q.earR += 0.9 * pop;
    // zu Luna schauen, schuldbewusst, Keks zerbeißen
    q.headY -= 0.3 * win(t, 9.6, 14.3, 0.3, 0.3); q.gazeX = -0.4 * win(t, 9.6, 14.3, 0.3, 0.3);
    q.headX += 0.25 * win(t, 9.8, 10.45, 0.2, 0.1) - 0.15 * clamp(1 - Math.abs(t - 10.6) / 0.12);
    const chew = win(t, 11.2, 14.1, 0.1, 0.1); q.mouthOpen = Math.max(q.mouthOpen, (0.25 + 0.25 * Math.sin(t * 2 * Math.PI * 3.4)) * chew); q.squash *= 1 + 0.015 * Math.sin(t * 2 * Math.PI * 3.4) * chew;
    q.tailWag = Math.sin(t * 13) * (0.3 + 0.9 * win(t, 7.9, 9.4, 0.2, 0.3) + 0.9 * win(t, 10.9, 14.2, 0.3, 0.2));
    const pk = win(t, 14.25, 15.4, 0.05, 0.1); q.earL += 0.7 * pk; q.earR += 0.7 * pk; q.headY += 0.4 * pk;
  }
  if (st0 > 0 || st1 > 0) { const s = { ...q }; stare(s, t); const k = Math.max(st0, st1); for (const key in s) if (typeof s[key] === 'number') q[key] = lerp(q[key], s[key], k); if (k >= 1) pos = Q.clone(); }
  q.lid = Math.max(q.lid, blink(t, [5.6, 6.4, 8.8, 12.3]));
  q.x = pos.x; q.y += pos.y; q.z = pos.z;
  return q;
}
const pipPose = (t) => {
  const q = smoothPose(pipRaw, t, 1 / 60, 2, 1.0);
  q.earL += lag(pipRaw, 'y', t, { gain: -3 }) + lag(pipRaw, 'headX', t, { gain: 0.8 }); q.earR += lag(pipRaw, 'y', t, { gain: -3, delay: 0.08 }) + lag(pipRaw, 'headX', t, { gain: 0.8, delay: 0.08 });
  q.tailUp += lag(pipRaw, 'y', t, { gain: 3 });
  return q;
};

// ---------------- Luna ----------------
const G = V(S.x, TOP + 0.025, S.z), H1 = V(0.43, 0.72, 0.58);
const LFACE = [[0, 'determined'], [4.0, 'joy'], [5.1, 'determined'], [6.2, 'worried'], [7.1, 'startle'], [7.6, 'worried'], [8.9, 'sad'], [10.6, 'awe'], [10.95, 'joy'], [11.4, 'bliss'], [14.25, 'startle'], [14.8, 'awe']];
const CHIRPS = [4.0, 4.15, 6.4, 7.12, 9.35, 10.9, 11.05, 14.3];
function lunaWorldPos(t) {
  if (t < 3.75) return L0.clone();
  if (t < 4.05) return arc(L0, G, smooth((t - 3.75) / 0.3), -0.25);
  if (t < 5.0) return arc(G, H1, smooth((t - 4.05) / 0.95), 0.08);
  if (t < 7.1) { const u = (t - 5.0) / 2.1; return V(H1.x + 0.04 * Math.sin(t * 5), lerp(H1.y, 0.56, u * u) + 0.02 * Math.sin(t * 11), H1.z); }
  const drop = V(H1.x + 0.04 * Math.sin(7.1 * 5), 0.56 + 0.02 * Math.sin(7.1 * 11), H1.z);
  if (t < 7.6) { const p = drop.clone(); p.y += 0.06 * smooth((t - 7.1) / 0.5); return p; }
  const hov = drop.clone().add(V(0, 0.06, 0));
  if (t < 8.9) return arc(hov, LL, smoother((t - 7.6) / 1.3), 0.05);
  return LL.clone();
}
function lunaRaw(t) {
  const q = { ...LUNA_POSE, scale: LSC };
  Object.assign(q, face(LFACE, t, LUNA_POSE));
  const fly = win(t, 3.7, 8.9, 0.05, 0.15), heavy = win(t, 4.05, 7.1, 0.1, 0.1);
  q.wingL = q.wingR = flapW(t, lerp(7, 12, heavy), 1, 0) * fly; q.wingR = flapW(t + 0.012, lerp(7, 12, heavy), 1, 0) * fly;
  q.tuck = 0.8 * fly * (1 - heavy); q.bodyZ += 0.25 * Math.sin(t * 9) * heavy; q.squash *= 1 - 0.05 * heavy;
  q.bodyX += 0.5 * win(t, 3.75, 4.1, 0.05, 0.1);
  // landen, traurig, dann picken
  const sd = win(t, 8.9, 10.6, 0.2, 0.2); q.headX += 0.4 * sd; q.tailUp -= 0.3 * sd;
  const pk = win(t, 11.3, 14.1, 0.1, 0.1), peck = Math.max(0, Math.sin((t - 11.3) * Math.PI * 2 * 3)) * pk; q.headX += 0.9 * peck; q.bodyX += 0.35 * peck;
  q.headY += 0.6 * win(t, 14.25, 18, 0.1, 0.1);
  q.mouthOpen = Math.max(q.mouthOpen * 0.5, CHIRPS.reduce((m, c) => Math.max(m, clamp(1 - Math.abs(t - c - 0.05) / 0.08)), 0) * 0.8, 0.6 * peck);
  q.lid = Math.max(q.lid, blink(t, [9.9, 12.8], 0.07));
  return q;
}
function lunaRotY(t, p) {
  if (t < 8.9) { const v = lunaWorldPos(t + 0.05).sub(p); return Math.hypot(v.x, v.z) > 0.002 ? Math.atan2(v.x, v.z) : 0.4; }
  return track([[8.9, 0.6], [9.3, 0.55], [14.25, 0.55], [14.6, -1.2], [18, -1.2]], t);
}

// ---------------- Kamera ----------------
const SA = { pos: [[0, [-0.2, 0.5, 0.6]]], look: [[0, [0.45, 0.26, 0.6]]], fov: 40 };
const SHOTS = [
  { t: [0, 2.0], ...SA },
  { t: [2.0, 5.0], pos: [[2.0, [0.22, 0.45, 2.2]], [5.0, [0.23, 0.45, 2.1]]], look: [[2.0, [0.2, 0.36, 0.6]], [5.0, [0.22, 0.36, 0.6]]], fov: 42 },
  { t: [5.0, 7.35], pos: [[5.0, [0.55, 0.26, 1.62]], [7.35, [0.53, 0.27, 1.56]]], look: [[5.0, [0.43, 0.48, 0.6]], [7.35, [0.43, 0.44, 0.6]]], fov: 46 },
  { t: [7.35, 9.2], pos: [[7.35, [0.5, 0.3, 1.12]], [9.2, [0.5, 0.3, 1.06]]], look: [[7.35, [0.45, 0.27, 0.6]], [9.2, [0.45, 0.27, 0.6]]], fov: 40 },
  { t: [9.2, 15.4], pos: [[9.2, [0.34, 0.33, 1.62]], [15.4, [0.34, 0.32, 1.52]]], look: [[9.2, [0.33, 0.2, 0.7]], [15.4, [0.33, 0.2, 0.7]]], fov: 46 },
  { t: [15.4, 18.01], ...SA },
];
function camera(t) {
  const s = SHOTS.find((x) => t >= x.t[0] && t < x.t[1]) || SHOTS[SHOTS.length - 1];
  const p = track(s.pos, t, smooth), l = track(s.look, t, smooth);
  const shake = 0.012 * clamp(1 - Math.abs(t - 4.32) / 0.18);
  E.camera.position.set(p[0] + noise1(t * 0.5, 1) * 0.004 + shake * Math.sin(t * 90), p[1] + noise1(t * 0.45, 2) * 0.003 + shake * Math.cos(t * 80), p[2]);
  E.camera.lookAt(l[0], l[1], l[2]); E.camera.fov = s.fov; E.camera.near = 0.02; E.camera.updateProjectionMatrix();
}

// ---------------- Keks-Platzierung ----------------
const flat = new THREE.Quaternion();
function place(half, p, q) { half.position.copy(p); half.quaternion.copy(q); }
function update(t) {
  WD.uTime.value = t;
  const qp = pipPose(t); pip.applyPose(qp); pip.root.updateMatrixWorld(true);
  const lp = lunaWorldPos(t), ql = lunaRaw(t); ql.x = lp.x; ql.y += lp.y; ql.z = lp.z; ql.rotY = lunaRotY(t, lp); luna.applyPose(ql); luna.root.updateMatrixWorld(true);
  // Pip-Maul (Keks zwischen den Zähnen, Scheibe senkrecht)
  const hq = new THREE.Quaternion(); pip.head.getWorldQuaternion(hq);
  const mouthQ = hq.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0.5, 0)));
  const mouthP = pip.muzzle.localToWorld(V(0, -0.95, 1.55));
  const feet = luna.root.position.clone().add(V(0, -0.006, 0));
  // Keks 1
  let p1 = CK.clone(), q1 = flat.clone(), sA = 1, sB = 1;
  if (t >= 4.05 && t < 7.1) { p1 = feet; q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.15 * Math.sin(t * 9), 0, 0.1 * Math.sin(t * 7))); }
  else if (t >= 7.1 && t < 7.55) { const u = (t - 7.1) / 0.45, from = V(H1.x + 0.04 * Math.sin(7.1 * 5), 0.55, H1.z); p1 = from.lerp(mouthP, u * u); q1 = flat.clone().slerp(mouthQ, smooth(u)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, u * 6, 0))); }
  else if (t >= 7.55) { p1 = mouthP; q1 = mouthQ; }
  place(c1[0], p1, q1); place(c1[1], p1, q1);
  if (t >= 10.6) { // Hälfte B fällt vor Luna
    const u = clamp((t - 10.6) / 0.3); const p = mouthP.clone().lerp(CB, u); p.y = lerp(mouthP.y, CB.y, u * u) + 0.03 * Math.sin(u * Math.PI);
    place(c1[1], p, mouthQ.clone().slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.8, 0)), u));
    sB = 1 - 0.92 * smooth((t - 11.4) / 2.7);
    sA = 1 - 0.92 * smooth((t - 11.2) / 2.9);
  }
  const visA = t < 14.2, visB = t < 14.2;
  c1[0].scale.setScalar(sA); c1[1].scale.setScalar(sB); c1[0].visible = visA; c1[1].visible = visB;
  // Keks 2 fällt auf den Stumpf (Ende = Anfang)
  const f2 = (t - 13.95) / 0.35; let p2 = CK.clone();
  if (f2 < 1) p2.y = TOP + 0.01 + (1 - clamp(f2) ** 2) * 0.9; else p2.y += 0.03 * Math.abs(Math.sin((t - 14.3) * 12)) * Math.exp(-(t - 14.3) * 8);
  c2.forEach((h) => { place(h, p2, flat); h.visible = t >= 13.95; });
  if (t < 4.05) { c1[0].visible = c1[1].visible = true; } // vor dem Schnappen: Keks 1 liegt da
  if (t >= 15.4) { c1[0].visible = c1[1].visible = false; }
  // Krümel (Zerbrechen + Mampfen)
  crumbs.children.forEach((s, i) => { const u = s.userData, base = u.side ? CB.clone().add(V(0, 0.02, 0)) : mouthP; const tt = i < 8 ? t - 10.6 : ((t - 11.2 + u.t0 * 0.6) % 0.6); const on = (i < 8 ? t > 10.6 && t < 11.4 : t > 11.2 && t < 14.0);
    s.visible = on; if (!on) return; const a = Math.max(tt, 0); s.position.copy(base).addScaledVector(u.d, a * u.sp * 0.4); s.position.y -= a * a * 1.2; s.scale.setScalar(0.007 + 0.004 * u.sp); s.material.opacity = clamp(1 - a / 0.6); });
  // Sabbertropfen
  const dt = t - 0.75; drool.visible = dt > 0 && dt < 0.7;
  if (drool.visible) { const m = pip.muzzle.localToWorld(V(0.3, -0.9, 0.8)); const grow = clamp(dt / 0.35), fall = Math.max(0, dt - 0.35); drool.position.copy(m); drool.position.y -= 0.004 + fall * fall * 2.5 + grow * 0.006; drool.scale.set(0.006, 0.006 * (1 + grow * 0.8), 0.006); }
  // Sterne
  const sv = win(t, 4.35, 7.0, 0.15, 0.4); stars.visible = sv > 0.01; const hp = pip.head.localToWorld(V(0, 0.16, 0));
  stars.children.forEach((s, i) => { const a = t * 4.5 + i * Math.PI * 2 / 3; s.position.copy(hp).add(V(Math.cos(a) * 0.12, 0.015 * Math.sin(a * 2), Math.sin(a) * 0.12)); s.scale.setScalar(0.04 * sv); s.material.opacity = sv; });
  // Kontaktschatten
  const pp = pip.root.position; shP.position.set(pp.x, pp.y > 0.2 ? TOP + 0.004 : 0.009, pp.z); const hs = 1 / (1 + Math.max(0, pp.y - (pp.y > 0.2 ? TOP : 0)) * 4); shP.scale.setScalar(hs); shP.material.opacity = hs;
  const lpp = luna.root.position; shL.visible = t > 7.6; shL.position.set(lpp.x, 0.01, lpp.z); shL.scale.setScalar(1 + lpp.y * 2); shL.material.opacity = 1 / (1 + lpp.y * 5);
  camera(t);
}
function renderOnce(t) {
  update(t);
  E.render(WD.scene, { fade: 1, flash: 0.12 * clamp(1 - Math.abs(t - 4.32) / 0.1), bloom: 0.28 });
}
export function renderFrame(t, type = 'image/jpeg') {
  const dt = 1 / 120;
  renderOnce(t - dt / 2); actx.globalAlpha = 1; actx.drawImage(E.canvas, 0, 0);
  renderOnce(t + dt / 2); actx.globalAlpha = 0.5; actx.drawImage(E.canvas, 0, 0);
  return acc.toDataURL(type, 0.93);
}

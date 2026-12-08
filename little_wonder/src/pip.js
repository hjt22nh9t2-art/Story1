// PIP – Milos tollpatschiger Freund: kleiner orangefarbener Fuchs-Welpe mit cremefarbener Schnauze,
// großen Ohren (das linke klappt um) und buschigem Schwanz mit heller Spitze. Festes Modell mit Rig.
import * as THREE from 'three';
import { mat, patternMat, shadowy } from './mat.js';
import { createEye, createMouth } from './face.js';

export const PIP = { fur: 0xff8a2b, cream: 0xfff0d8, nose: 0x3a2418, iris: 0x6b3f1e, tongue: 0xff7f95 };
const ell = (sx, sy, sz, m, seg = 32) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)), m); o.scale.set(sx, sy, sz); return o; };
const cap = (r, l, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 14), m);
const vec = (c) => new THREE.Color(c).toArray().map((v) => v.toFixed(3)).join(',');

export const PIP_POSE = { x: 0, y: 0, z: 0, rotY: 0, squash: 1, bodyX: 0, bodyZ: 0, sit: 0, headX: 0, headY: 0, headZ: 0, earL: 0, earR: 0, earFlop: 0.9,
  tailWag: 0, tailUp: 0.3, fl: 0, fr: 0, bl: 0, br: 0, tuck: 0, gazeX: 0, gazeY: 0, lid: 0, squint: 0, wide: 0.2, mouthOpen: 0, mouthSmile: 0.7, mouthWide: 1, tongue: 0, cheeks: 0 };

export function createPip() {
  const C = PIP, root = new THREE.Group(); root.name = 'Pip';
  const fur = mat(C.fur, { rough: 0.62, sheen: 0.7, sheenColor: 0xffc58a });
  const cream = mat(C.cream, { rough: 0.7, sheen: 0.6, sheenColor: 0xffffff });
  const bodyM = patternMat(`vec3 col(vec3 p){ vec3 o = vec3(${vec(C.fur)}); vec3 c = vec3(${vec(C.cream)});
      float belly = smoothstep(-0.25, -0.4, p.y); float bib = smoothstep(0.55, 0.7, p.z) * smoothstep(0.35, 0.1, p.y);
      return mix(o, c, max(belly, bib)); }`, { rough: 0.62, sheen: 0.7, sheenColor: 0xffc58a });
  const headM = patternMat(`vec3 col(vec3 p){ vec3 o = vec3(${vec(C.fur)}); vec3 c = vec3(${vec(C.cream)});
      float mask = smoothstep(0.45, 0.6, p.z) * smoothstep(0.05, -0.15, p.y); float cheek = smoothstep(0.75, 0.9, abs(p.x)) * smoothstep(0.0, -0.3, p.y);
      return mix(o, c, max(mask, cheek)); }`, { rough: 0.62, sheen: 0.7, sheenColor: 0xffc58a });
  const base = new THREE.Group(); root.add(base);                 // für Sitzen/Kippen
  const body = new THREE.Group(); body.position.y = 0.17; base.add(body);
  body.add(ell(0.11, 0.1, 0.15, bodyM));
  // Beine
  const legs = {};
  for (const [k, x, z] of [['fl', 0.06, 0.085], ['fr', -0.06, 0.085], ['bl', 0.065, -0.085], ['br', -0.065, -0.085]]) {
    const g = new THREE.Group(); g.position.set(x, -0.04, z); body.add(g);
    if (k[0] === 'b') { const th = ell(0.045, 0.055, 0.06, fur, 20); th.position.set(0, 0.005, 0); g.add(th); }
    const l = cap(0.027, 0.06, fur); l.position.y = -0.06; g.add(l);
    const paw = ell(0.032, 0.022, 0.04, cream, 16); paw.position.set(0, -0.115, 0.012); g.add(paw);
    legs[k] = g;
  }
  // Schwanz
  const tail = new THREE.Group(); tail.position.set(0, 0.04, -0.14); body.add(tail);
  const tsegs = []; let par = tail;
  const tr = [0.04, 0.055, 0.062, 0.058, 0.045, 0.03];
  tr.forEach((r, i) => { const g = new THREE.Group(); g.position.z = i ? -0.05 : 0; par.add(g); const m = ell(r, r, r * 1.35, i >= 4 ? cream : fur, 20); m.position.z = -0.03; g.add(m); tsegs.push(g); par = g; });
  // Kopf
  const neck = new THREE.Group(); neck.position.set(0, 0.07, 0.1); body.add(neck);
  const head = new THREE.Group(); head.position.set(0, 0.1, 0.035); neck.add(head);
  const skull = ell(0.135, 0.12, 0.12, headM); head.add(skull);
  const muzzle = ell(0.068, 0.048, 0.06, cream); muzzle.position.set(0, -0.04, 0.095); head.add(muzzle);
  const nose = ell(0.026, 0.019, 0.016, mat(C.nose, { rough: 0.15, clearcoat: 1 })); nose.position.set(0, -0.012, 0.155); head.add(nose);
  for (const sx of [-1, 1]) { const f = ell(0.05, 0.04, 0.045, fur, 16); f.position.set(sx * 0.11, -0.055, 0.01); f.rotation.z = sx * 0.6; head.add(f); }
  const tongue = ell(0.022, 0.008, 0.03, mat(C.tongue, { rough: 0.35, clearcoat: 0.5 }), 16); tongue.position.set(0, -0.075, 0.12); head.add(tongue);
  const eyes = {};
  for (const [s, sx] of [['L', 1], ['R', -1]]) { const e = createEye(0.044, { iris: C.iris, lidMat: fur }); e.position.set(sx * 0.055, 0.022, 0.093); head.add(e); eyes[s] = e; }
  const brows = {};
  for (const [s, sx] of [['L', 1], ['R', -1]]) { const b = ell(0.022, 0.008, 0.01, mat(0xc85f14), 12); b.position.set(sx * 0.055, 0.075, 0.11); head.add(b); brows[s] = b; }
  const mouth = createMouth(muzzle, 1, { yAngle: 0.55, width: 1.3, height: 0.8, lip: '#5a2a1a' });
  // Ohren (links mit Knick)
  const ears = {};
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    const e = new THREE.Group(); e.position.set(sx * 0.075, 0.08, -0.01); e.rotation.z = -sx * 0.35; head.add(e);
    const lower = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.08, 20, 1, false), fur); lower.scale.z = 0.45; lower.position.y = 0.04; e.add(lower);
    const inL = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.06, 16), cream); inL.scale.z = 0.3; inL.position.set(0, 0.035, 0.012); e.add(inL);
    const tip = new THREE.Group(); tip.position.y = 0.075; e.add(tip);
    const upper = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 16), fur); upper.scale.z = 0.45; upper.position.y = 0.03; tip.add(upper);
    const inU = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.05, 12), cream); inU.scale.z = 0.3; inU.position.set(0, 0.025, 0.008); tip.add(inU);
    ears[s] = { e, tip };
  }
  shadowy(root); mouth.mesh.castShadow = false;
  function applyPose(p = {}) {
    const q = { ...PIP_POSE, ...p };
    root.position.set(q.x, q.y, q.z); root.rotation.y = q.rotY;
    base.rotation.set(q.bodyX - q.sit * 0.55, 0, q.bodyZ); base.position.y = -q.sit * 0.03;
    body.scale.set(1 / Math.sqrt(q.squash), q.squash, 1 / Math.sqrt(q.squash));
    head.rotation.set(q.headX + q.sit * 0.45, q.headY, q.headZ);
    for (const [k, v, bend] of [['fl', q.fl, 0], ['fr', q.fr, 0], ['bl', q.bl, 1], ['br', q.br, 1]]) {
      legs[k].rotation.x = -v + (bend ? -q.sit * 1.2 : q.sit * 0.55) + q.tuck * (bend ? -1.1 : 1.1);
    }
    tsegs.forEach((g, i) => { g.rotation.y = q.tailWag * (0.25 + i * 0.08); g.rotation.x = -q.tailUp * 0.35 + i * 0.06; });
    ears.L.e.rotation.x = -q.earL; ears.R.e.rotation.x = -q.earR; ears.L.tip.rotation.x = q.earFlop * 1.6; ears.R.tip.rotation.x = 0.15 + q.earFlop * 0.1;
    for (const s of ['L', 'R']) eyes[s].userData.set({ gx: q.gazeX, gy: q.gazeY, lid: q.lid, squint: q.squint, wide: q.wide });
    brows.L.position.y = brows.R.position.y = 0.075 + q.wide * 0.01;
    tongue.scale.set(0.02, 0.008, 0.025 + q.tongue * 0.022); tongue.position.z = 0.12 + q.tongue * 0.035; tongue.position.y = -0.075 - q.tongue * 0.01; tongue.visible = q.tongue > 0.02;
    mouth.draw({ open: Math.max(q.mouthOpen, q.tongue * 0.5), smile: q.mouthSmile, wide: q.mouthWide });
  }
  applyPose();
  return { root, head, muzzle, applyPose };
}

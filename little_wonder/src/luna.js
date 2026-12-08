// LUNA – kleiner violetter Vogel (Küken-Proportionen: großer runder Kopf, kleiner Körper), helle Brust,
// orangefarbener Schnabel, Federschopf, Flügel mit drei Schwungfedern, Fächerschwanz. Festes Modell mit Rig.
import * as THREE from 'three';
import { mat, patternMat, shadowy } from './mat.js';
import { createEye } from './face.js';

export const LUNA = { body: 0x9c6cf0, belly: 0xf1e6ff, wing: 0x8455e0, tip: 0x6c3fc9, beak: 0xffa630, leg: 0xff9a3c, cheek: 0xff8fb8, tuft: 0xc79bff, iris: 0x41307e };
const ell = (sx, sy, sz, m, seg = 28) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)), m); o.scale.set(sx, sy, sz); return o; };
const vec = (c) => new THREE.Color(c).toArray().map((v) => v.toFixed(3)).join(',');

export const LUNA_POSE = { x: 0, y: 0, z: 0, rotY: 0, scale: 1, squash: 1, bodyX: 0, bodyZ: 0, headX: 0, headY: 0, headZ: 0,
  wingL: 0, wingR: 0, tailUp: 0.2, tailFan: 0.4, tuck: 0, beak: 0, gazeX: 0, gazeY: 0, lid: 0, squint: 0, wide: 0.2, browUp: 0, browTilt: 0, mouthOpen: 0 };

export function createLuna() {
  const C = LUNA, root = new THREE.Group(); root.name = 'Luna';
  const opt = { rough: 0.6, sheen: 0.8, sheenColor: 0xe6d4ff };
  const bodyM = patternMat(`vec3 col(vec3 p){ vec3 o = vec3(${vec(C.body)}); vec3 b = vec3(${vec(C.belly)});
      float belly = smoothstep(0.25, 0.55, p.z) * smoothstep(0.75, 0.2, p.y); return mix(o, b, belly); }`, opt);
  const headM = patternMat(`vec3 col(vec3 p){ vec3 o = vec3(${vec(C.body)}); vec3 b = vec3(${vec(C.belly)});
      float face = smoothstep(0.55, 0.8, p.z) * smoothstep(0.35, -0.2, p.y); return mix(o, b, face * 0.85); }`, opt);
  const wingM = mat(C.wing, opt), tipM = mat(C.tip, opt), legM = mat(C.leg, { rough: 0.5 }), beakM = mat(C.beak, { rough: 0.3, clearcoat: 0.6 });
  const base = new THREE.Group(); root.add(base);
  const body = new THREE.Group(); body.position.y = 0.072; base.add(body);
  const torso = ell(0.064, 0.06, 0.06, bodyM); body.add(torso);
  // Beine + Füße
  const legs = [];
  for (const sx of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(sx * 0.024, -0.045, 0.008); body.add(g);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.03, 8), legM); l.position.y = -0.015; g.add(l);
    for (const a of [-0.5, 0, 0.5]) { const toe = ell(0.0055, 0.0045, 0.016, legM, 10); toe.position.set(Math.sin(a) * 0.01, -0.03, Math.cos(a) * 0.01 + 0.004); toe.rotation.y = a; g.add(toe); }
    legs.push(g);
  }
  // Schwanzfächer
  const tail = new THREE.Group(); tail.position.set(0, -0.012, -0.05); body.add(tail);
  const tailF = [];
  for (const a of [-1, 0, 1]) { const g = new THREE.Group(); tail.add(g); const f = ell(0.016, 0.006, 0.042, a ? wingM : tipM, 16); f.position.z = -0.035; g.add(f); g.userData.a = a; tailF.push(g); }
  // Flügel (Drehpunkt an der Schulter, hängen eingeklappt an der Seite)
  const wings = {};
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    const sh = new THREE.Group(); sh.position.set(sx * 0.052, 0.018, -0.004); body.add(sh);
    const blade = ell(0.011, 0.042, 0.034, wingM, 20); blade.position.set(sx * 0.006, -0.034, 0); sh.add(blade);
    for (const [k, z] of [[0, 0.016], [1, 0], [2, -0.016]]) { const f = ell(0.008, 0.026, 0.012, tipM, 12); f.position.set(sx * 0.006, -0.07 + Math.abs(k - 1) * 0.008, z); f.rotation.x = (k - 1) * 0.35; sh.add(f); }
    wings[s] = sh;
  }
  // Kopf
  const neck = new THREE.Group(); neck.position.set(0, 0.045, 0.006); body.add(neck);
  const head = new THREE.Group(); head.position.y = 0.06; neck.add(head);
  head.add(ell(0.07, 0.066, 0.064, headM, 40));
  const eyes = {};
  for (const [s, sx] of [['L', 1], ['R', -1]]) { const e = createEye(0.026, { iris: C.iris, lidMat: mat(C.body, opt) }); e.position.set(sx * 0.03, 0.012, 0.05); e.rotation.y = sx * 0.12; head.add(e); eyes[s] = e; }
  const brows = {};
  for (const [s, sx] of [['L', 1], ['R', -1]]) { const b = ell(0.014, 0.0042, 0.005, mat(C.tip, { rough: 0.7 }), 12); b.position.set(sx * 0.03, 0.047, 0.058); head.add(b); brows[s] = b; }
  for (const sx of [-1, 1]) { const c = ell(0.013, 0.008, 0.004, mat(C.cheek, { rough: 0.8, transparent: true, opacity: 0.8 }), 14); c.position.set(sx * 0.047, -0.016, 0.046); c.rotation.y = sx * 0.75; head.add(c); }
  const upper = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.03, 18), beakM); upper.rotation.x = Math.PI / 2; upper.scale.set(1, 1, 0.62); upper.position.set(0, -0.01, 0.075); head.add(upper);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.018, 0.062); head.add(jaw);
  const lower = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.022, 16), beakM); lower.rotation.x = Math.PI / 2; lower.scale.set(1, 1, 0.5); lower.position.set(0, 0, 0.01); jaw.add(lower);
  const tuft = new THREE.Group(); tuft.position.set(0, 0.06, 0.004); head.add(tuft);
  for (const [a, h] of [[-0.45, 0.022], [0, 0.03], [0.45, 0.022]]) { const f = ell(0.007, h, 0.007, mat(C.tuft, opt), 12); f.position.set(Math.sin(a) * 0.012, h * 0.8, 0); f.rotation.set(0.35, 0, -a); tuft.add(f); }
  shadowy(root);
  function applyPose(p = {}) {
    const q = { ...LUNA_POSE, ...p };
    root.position.set(q.x, q.y, q.z); root.rotation.y = q.rotY; root.scale.setScalar(q.scale);
    base.rotation.set(q.bodyX, 0, q.bodyZ);
    body.scale.set(1 / Math.sqrt(q.squash), q.squash, 1 / Math.sqrt(q.squash));
    head.rotation.set(q.headX, q.headY, q.headZ);
    wings.L.rotation.set(0.15, 0, 0.12 + q.wingL * 2.5); wings.R.rotation.set(0.15, 0, -0.12 - q.wingR * 2.5);
    const sp = 0.85 + 0.35 * Math.max(q.wingL, q.wingR); wings.L.scale.set(1, sp, 1); wings.R.scale.set(1, sp, 1);
    tail.rotation.x = -q.tailUp; tailF.forEach((g) => (g.rotation.y = g.userData.a * q.tailFan));
    legs.forEach((g) => { g.rotation.x = q.tuck * 1.2; g.scale.y = 1 - q.tuck * 0.5; });
    jaw.rotation.x = Math.max(q.beak, q.mouthOpen * 0.9) * 0.55;
    for (const s of ['L', 'R']) eyes[s].userData.set({ gx: q.gazeX, gy: q.gazeY, lid: q.lid, squint: q.squint, wide: q.wide });
    brows.L.position.y = brows.R.position.y = 0.047 + q.browUp * 0.008;
    brows.L.rotation.z = -q.browTilt * 0.45; brows.R.rotation.z = q.browTilt * 0.45;
    tuft.rotation.x = 0.2 * q.browUp;
  }
  applyPose();
  return { root, head, body, tuft, applyPose };
}

/** Baumstumpf mit Nest (für Lunas Startplatz) */
export function createStumpNest() {
  const g = new THREE.Group();
  const bark = mat(0x7a4b2a, { rough: 0.9 }), top = mat(0xe0b77c, { rough: 0.8 });
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.36, 28), bark); st.position.y = 0.18; g.add(st);
  const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.012, 28), top); tp.position.y = 0.362; g.add(tp);
  for (const [a, r] of [[0.3, 0.08], [2.4, 0.06], [4.4, 0.07]]) { const root = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, r, 4, 10), bark); root.position.set(Math.cos(a) * 0.14, 0.02, Math.sin(a) * 0.14); root.rotation.set(0, -a, Math.PI / 2 - 0.5); root.rotation.order = 'YZX'; g.add(root); }
  const nest = new THREE.Group(); nest.position.y = 0.37; g.add(nest);
  const twig = mat(0xb07a45, { rough: 0.95 }), twig2 = mat(0x8d5d32, { rough: 0.95 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.026, 12, 32), twig); ring.rotation.x = Math.PI / 2; ring.scale.z = 0.8; ring.position.y = 0.018; nest.add(ring);
  for (let i = 0; i < 26; i++) { const a = i * 0.9, s = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.09, 4), i % 2 ? twig : twig2); s.position.set(Math.cos(a) * 0.08, 0.02 + (i % 3) * 0.008, Math.sin(a) * 0.08); s.rotation.set(Math.PI / 2 + 0.3 * Math.sin(i), a, 0.4); nest.add(s); }
  const bowl = new THREE.Mesh(new THREE.CircleGeometry(0.07, 24), mat(0x6e4524, { rough: 1 })); bowl.rotation.x = -Math.PI / 2; bowl.position.y = 0.008; nest.add(bowl);
  shadowy(g); g.userData.nestTop = 0.385;
  return g;
}

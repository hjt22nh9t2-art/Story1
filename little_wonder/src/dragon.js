// Baby-Drache (Gastfigur der ersten Folge): mintgrün, cremefarbener Bauch, rosa Zacken, gelbe Hörnchen.
import * as THREE from 'three';
import { mat, patternMat, shadowy } from './mat.js';
import { createEye, createMouth } from './face.js';

const ell = (sx, sy, sz, m, seg = 32) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)), m); o.scale.set(sx, sy, sz); return o; };
export const DRAGON = { body: 0x5fd3a0, belly: 0xffe7b8, spike: 0xff8fb1, horn: 0xffd25a, wing: 0xc59bff };

export function createDragon() {
  const C = DRAGON, root = new THREE.Group(); root.name = 'Drache';
  const skin = mat(C.body, { rough: 0.5, sheen: 0.4, sheenColor: 0xc8ffe6, clearcoat: 0.15 });
  const bodyMat = patternMat(`vec3 col(vec3 p){ vec3 g = vec3(${new THREE.Color(C.body).toArray().map((v) => v.toFixed(3))}); vec3 b = vec3(${new THREE.Color(C.belly).toArray().map((v) => v.toFixed(3))});
    float m = smoothstep(0.28, 0.34, p.z) * step(p.y, 0.75); float stripe = step(0.5, fract(p.y*3.5+0.2)) * m * 0.12; return mix(g, b, m) * (1.0 - stripe); }`, { rough: 0.5, sheen: 0.4, sheenColor: 0xc8ffe6 });
  const body = new THREE.Group(); root.add(body);
  const torso = ell(0.085, 0.095, 0.08, bodyMat); torso.position.y = 0.09; body.add(torso);
  const spikeM = mat(C.spike, { rough: 0.4, clearcoat: 0.4 }), hornM = mat(C.horn, { rough: 0.35, clearcoat: 0.5 });
  for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.ConeGeometry(0.016 - i * 0.003, 0.035, 10), spikeM); s.position.set(0, 0.15 - i * 0.045, -0.072 + i * 0.006); s.rotation.x = -0.7 - i * 0.25; body.add(s); }
  // Schwanz: Kugelkette + Spitze
  const tail = new THREE.Group(); tail.position.set(0, 0.03, -0.06); body.add(tail);
  const segs = [];
  let parent = tail;
  for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.set(0, 0, i ? -0.03 : 0); parent.add(g); const s = ell(0.03 - i * 0.004, 0.03 - i * 0.004, 0.035, skin, 16); g.add(s); segs.push(g); parent = g; }
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.04, 4), spikeM); tip.rotation.x = -Math.PI / 2; tip.position.z = -0.035; tip.scale.y = 0.4; parent.add(tip);
  // Füßchen + Ärmchen
  for (const sx of [-1, 1]) { const f = ell(0.032, 0.022, 0.04, skin, 16); f.position.set(sx * 0.05, 0.015, 0.025); body.add(f); }
  const arms = {};
  for (const [s, sx] of [['L', 1], ['R', -1]]) { const a = new THREE.Group(); a.position.set(sx * 0.07, 0.11, 0.03); body.add(a); const m = ell(0.018, 0.035, 0.018, skin, 16); m.position.y = -0.025; a.add(m); arms[s] = a; }
  // Flügel
  const wingShape = new THREE.Shape(); wingShape.moveTo(0, 0); wingShape.quadraticCurveTo(0.05, 0.09, 0.11, 0.08); wingShape.quadraticCurveTo(0.09, 0.05, 0.1, 0.03); wingShape.quadraticCurveTo(0.075, 0.025, 0.08, 0.0); wingShape.quadraticCurveTo(0.05, 0.0, 0.05, -0.02); wingShape.quadraticCurveTo(0.02, 0.0, 0, 0);
  const wingM = mat(C.wing, { rough: 0.4, side: THREE.DoubleSide, transparent: true, opacity: 0.92, emissive: 0x5a2a8a, emissiveIntensity: 0.15 });
  const wings = {};
  for (const [s, sx] of [['L', 1], ['R', -1]]) { const w = new THREE.Group(); w.position.set(sx * 0.035, 0.13, -0.05); body.add(w); const m = new THREE.Mesh(new THREE.ShapeGeometry(wingShape, 12), wingM); m.scale.x = sx; w.add(m); wings[s] = w; }
  // Kopf
  const neck = new THREE.Group(); neck.position.set(0, 0.17, 0.0); body.add(neck);
  const head = new THREE.Group(); head.position.set(0, 0.06, 0.01); neck.add(head);
  const skull = ell(0.078, 0.07, 0.072, skin); head.add(skull);
  const snout = ell(0.055, 0.04, 0.045, mat(0x7fe0b4, { rough: 0.45, sheen: 0.4 })); snout.position.set(0, -0.025, 0.055); head.add(snout);
  const nostrils = [];
  for (const sx of [-1, 1]) { const n = ell(0.007, 0.005, 0.004, mat(0x1d5a43), 10); n.position.set(sx * 0.016, -0.012, 0.099); head.add(n); nostrils.push(n); }
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.05, 12), hornM); h.position.set(sx * 0.035, 0.065, -0.015); h.rotation.set(-0.5, 0, -sx * 0.25); head.add(h); }
  for (const sx of [-1, 1]) { const e = ell(0.012, 0.03, 0.02, skin, 12); e.position.set(sx * 0.075, 0.02, -0.01); e.rotation.z = -sx * 0.9; head.add(e); }
  const eyes = {};
  for (const [s, sx] of [['L', 1], ['R', -1]]) { const e = createEye(0.034, { iris: 0x3b2a7a, lidMat: skin }); e.position.set(sx * 0.036, 0.018, 0.05); head.add(e); eyes[s] = e; }
  const mouth = createMouth(snout, 1, { yAngle: 0.5, width: 1.2, height: 0.7, lip: '#1d5a43' });
  shadowy(root); mouth.mesh.castShadow = false;

  function applyPose(p = {}) {
    const q = { x: 0, y: 0, z: 0, rotY: 0, scale: 1, squash: 1, bodyX: 0, headX: 0, headY: 0, headZ: 0, wing: 0, wingSpread: 0.3, tail: 0, armL: 0, armR: 0, wave: 0, gazeX: 0, gazeY: 0, lid: 0, squint: 0, wide: 0, mouthOpen: 0, mouthSmile: 0.6, mouthWide: 1, nose: 0, ...p };
    root.position.set(q.x, q.y, q.z); root.rotation.y = q.rotY; root.scale.setScalar(q.scale);
    body.scale.set(1 / Math.sqrt(q.squash), q.squash, 1 / Math.sqrt(q.squash)); body.rotation.x = q.bodyX;
    head.rotation.set(q.headX, q.headY, q.headZ);
    for (const [s, sx] of [['L', 1], ['R', -1]]) { wings[s].rotation.y = sx * (q.wingSpread + q.wing); wings[s].rotation.z = sx * 0.3; }
    segs.forEach((g, i) => { g.rotation.y = q.tail * (0.3 + i * 0.1); g.rotation.x = 0.25 + i * 0.05; });
    arms.L.rotation.z = 0.5 + q.armL; arms.R.rotation.z = -(0.5 + q.armR) - q.wave; arms.R.rotation.x = -q.wave * 0.4;
    for (const s of ['L', 'R']) eyes[s].userData.set({ gx: q.gazeX, gy: q.gazeY, lid: q.lid, squint: q.squint, wide: q.wide });
    nostrils.forEach((n) => n.scale.set(0.007 * (1 + q.nose), 0.005 * (1 + q.nose * 0.6), 0.004));
    mouth.draw({ open: q.mouthOpen, smile: q.mouthSmile, wide: q.mouthWide });
  }
  applyPose();
  return { root, head, nostrils, applyPose };
}

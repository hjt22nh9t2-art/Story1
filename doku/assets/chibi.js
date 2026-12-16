// Stilisierte 3D-Cartoon-Figuren („Chibi“): großer Kopf, überzeichnetes Gesicht, einfache Knochen für Animation.
// createPerson(opts) -> { root, hips, torso, neck, head, armL, armR, legL, legR, face, set*() , update helpers }
// bakePerson(person) -> ein einzelnes Mesh (Vertex-Farben) für Menschenmengen (wenige Draw-Calls).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const matCache = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.72, metalness: o.metal ?? 0, emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 1, flatShading: false, side: o.side ?? THREE.FrontSide, map: o.map ?? null }));
  return matCache.get(key);
}
function mesh(geo, m, parent, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) {
  const o = new THREE.Mesh(geo, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scl);
  o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
}
const SPH = new THREE.SphereGeometry(1, 28, 20);
const SPHlo = new THREE.SphereGeometry(1, 14, 10);
const CAP = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14);
const CYL = (rt, rb, h, s = 20, open = false) => new THREE.CylinderGeometry(rt, rb, h, s, 1, open);

// ---------- Hüte
function bicorne(color = '#16161a', cockade = true) {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-0.46, 0); s.quadraticCurveTo(-0.38, 0.06, -0.2, 0.16); s.quadraticCurveTo(0, 0.36, 0.2, 0.16); s.quadraticCurveTo(0.38, 0.06, 0.46, 0); s.quadraticCurveTo(0, -0.04, -0.46, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 3, curveSegments: 18 });
  geo.translate(0, 0, -0.08);
  mesh(geo, mat(color, { rough: 0.6 }), g);
  // goldene Borte
  const bs = new THREE.Shape(); bs.moveTo(-0.47, -0.005); bs.quadraticCurveTo(0, -0.05, 0.47, -0.005); bs.lineTo(0.47, 0.03); bs.quadraticCurveTo(0, -0.015, -0.47, 0.03);
  if (cockade) {
    const c = new THREE.Group(); c.position.set(-0.22, 0.13, 0.13); c.rotation.set(-0.15, 0.15, 0.35); g.add(c);
    mesh(CYL(0.075, 0.075, 0.012, 22), mat('#c8242c'), c, [0, 0, 0], [Math.PI / 2, 0, 0]);
    mesh(CYL(0.052, 0.052, 0.014, 22), mat('#f3f3f3'), c, [0, 0, 0.002], [Math.PI / 2, 0, 0]);
    mesh(CYL(0.028, 0.028, 0.016, 22), mat('#1f3d8f'), c, [0, 0, 0.004], [Math.PI / 2, 0, 0]);
  }
  return g;
}
function shako(color = '#141418', plume = '#c62c2c') {
  const g = new THREE.Group();
  mesh(CYL(0.25, 0.22, 0.34, 24), mat(color, { rough: 0.5 }), g, [0, 0.17, 0]);
  mesh(CYL(0.255, 0.255, 0.04, 24), mat('#d9a92e', { rough: 0.4 }), g, [0, 0.33, 0]);
  mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 24, 1, false, -Math.PI * 0.4, Math.PI * 0.8), mat(color), g, [0, 0.0, 0.08], [0.25, 0, 0]);
  mesh(SPH, mat(plume), g, [0, 0.48, 0.05], [0, 0, 0], [0.06, 0.13, 0.06]);
  mesh(CYL(0.035, 0.035, 0.01, 16), mat('#f2f2f2'), g, [0, 0.27, 0.235], [Math.PI / 2, 0, 0]);
  return g;
}
function bearskin() {
  const g = new THREE.Group();
  mesh(CAP(0.24, 0.28), mat('#0f0f12', { rough: 0.95 }), g, [0, 0.3, 0], [0, 0, 0], [1, 1, 0.95]);
  mesh(SPH, mat('#c62c2c'), g, [0.2, 0.45, 0.05], [0, 0, 0], [0.04, 0.12, 0.04]);
  return g;
}
function phrygian(color = '#c8262e') {
  const g = new THREE.Group();
  const geo = new THREE.ConeGeometry(0.33, 0.5, 22, 6, true); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 0.25; const k = y / 0.5; p.setZ(i, p.getZ(i) + k * k * 0.32); p.setY(i, p.getY(i) - k * k * 0.12); }
  geo.computeVertexNormals();
  mesh(geo, mat(color, { side: THREE.DoubleSide }), g, [0, 0.2, -0.02]);
  mesh(new THREE.TorusGeometry(0.31, 0.04, 8, 28), mat('#f0f0f0'), g, [0, -0.02, 0], [Math.PI / 2, 0, 0]);
  return g;
}
function tricorne(color = '#1a1a1f') {
  const g = new THREE.Group();
  mesh(CYL(0.3, 0.34, 0.16, 3), mat(color), g, [0, 0.06, 0], [0, Math.PI, 0]);
  mesh(CYL(0.22, 0.24, 0.2, 18), mat(color), g, [0, 0.12, 0]);
  return g;
}
function laurel() {
  const g = new THREE.Group(); const m = mat('#e8b630', { rough: 0.35, emissive: 0x3a2a00, ei: 0.6 });
  mesh(new THREE.TorusGeometry(0.33, 0.022, 8, 40), m, g, [0, 0, 0], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2; if (Math.abs(Math.sin(a)) < 0.12 && Math.cos(a) > 0) continue;
    const l = mesh(SPHlo, m, g, [Math.cos(a) * 0.34, 0.03 + (i % 2) * 0.02, Math.sin(a) * 0.34], [0.4 * (i % 2 ? 1 : -1), -a, 0.5], [0.025, 0.06, 0.012]);
  }
  return g;
}
export function royalCrown(scale = 1) {
  const g = new THREE.Group(); const gold = mat('#f0bb2b', { rough: 0.3, emissive: 0x3d2a00, ei: 0.7 });
  mesh(CYL(0.26, 0.24, 0.16, 28, true), gold, g, [0, 0.08, 0]);
  mesh(CYL(0.24, 0.24, 0.12, 24), mat('#9b1b2b'), g, [0, 0.12, 0]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2; mesh(new THREE.ConeGeometry(0.05, 0.14, 8), gold, g, [Math.cos(a) * 0.25, 0.22, Math.sin(a) * 0.25]);
    mesh(SPHlo, mat(i % 2 ? '#2a54d6' : '#d6283b', { rough: 0.2 }), g, [Math.cos(a) * 0.262, 0.08, Math.sin(a) * 0.262], [0, 0, 0], [0.03, 0.03, 0.03]);
  }
  mesh(new THREE.TorusGeometry(0.21, 0.02, 8, 24, Math.PI), gold, g, [0, 0.18, 0], [0, 0, 0]);
  mesh(new THREE.TorusGeometry(0.21, 0.02, 8, 24, Math.PI), gold, g, [0, 0.18, 0], [0, Math.PI / 2, 0]);
  mesh(SPHlo, gold, g, [0, 0.4, 0], [0, 0, 0], [0.045, 0.045, 0.045]);
  g.scale.setScalar(scale); return g;
}
function mitre() {
  const g = new THREE.Group();
  const s = new THREE.Shape(); s.moveTo(-0.2, 0); s.lineTo(-0.22, 0.25); s.quadraticCurveTo(-0.1, 0.42, 0, 0.5); s.quadraticCurveTo(0.1, 0.42, 0.22, 0.25); s.lineTo(0.2, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }); geo.translate(0, 0, -0.1);
  mesh(geo, mat('#f4efe2'), g); mesh(new THREE.BoxGeometry(0.05, 0.5, 0.25), mat('#d8a72a'), g, [0, 0.25, 0]);
  return g;
}

// ---------- Figur
export function createPerson(o = {}) {
  const O = {
    skin: '#f2c9a0', hair: '#3b2a1e', hairStyle: 'short', coat: '#25407e', coat2: null, vest: '#f2f0ea', pants: '#f2f0ea', boots: '#16161a',
    hat: null, hatColor: null, coatLong: false, tails: true, epaulettes: false, buttons: true, lapels: '#f2f0ea', collar: null,
    robe: null, dress: null, child: false, belly: 0, scale: 1, brows: '#2a1d14', mustache: false, beard: false, glasses: false, sash: null, apron: null, ...o,
  };
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const S = O.scale * (O.child ? 0.74 : 1); body.scale.setScalar(S);
  const skin = mat(O.skin, { rough: 0.6 });
  const coatM = mat(O.coat); const pantsM = mat(O.pants); const bootM = mat(O.boots, { rough: 0.45 });
  const hips = new THREE.Group(); hips.position.y = 0.55; body.add(hips);
  // Beine
  const mkLeg = (side) => {
    const hip = new THREE.Group(); hip.position.set(side * 0.105, 0, 0); hips.add(hip);
    mesh(CAP(0.085, 0.2), pantsM, hip, [0, -0.17, 0]);
    const knee = new THREE.Group(); knee.position.y = -0.27; hip.add(knee);
    mesh(CAP(0.08, 0.14), O.dress ? pantsM : bootM, knee, [0, -0.1, 0]);
    mesh(SPH, bootM, knee, [0, -0.25, 0.05], [0, 0, 0], [0.09, 0.06, 0.15]);
    return { hip, knee };
  };
  const legL = mkLeg(-1), legR = mkLeg(1);
  // Rumpf
  const torso = new THREE.Group(); hips.add(torso);
  const tw = 1 + O.belly * 0.25;
  mesh(CAP(0.19, 0.22), coatM, torso, [0, 0.24, 0], [0, 0, 0], [1.12 * tw, 1, 0.82 * tw]);
  if (O.vest) mesh(SPH, mat(O.vest), torso, [0, 0.2, 0.09 * tw], [0, 0, 0], [0.12, 0.2, 0.09]);
  if (O.lapels && !O.robe) { mesh(new THREE.BoxGeometry(0.05, 0.24, 0.02), mat(O.lapels), torso, [-0.09, 0.3, 0.15 * tw], [0, 0.25, 0.28]); mesh(new THREE.BoxGeometry(0.05, 0.24, 0.02), mat(O.lapels), torso, [0.09, 0.3, 0.15 * tw], [0, -0.25, -0.28]); }
  if (O.buttons && !O.robe) for (let i = 0; i < 4; i++) mesh(SPHlo, mat('#e2b33a', { rough: 0.35 }), torso, [0.0, 0.12 + i * 0.07, 0.165 * tw + 0.005], [0, 0, 0], [0.016, 0.016, 0.01]);
  if (O.collar) mesh(CYL(0.12, 0.15, 0.08, 18), mat(O.collar), torso, [0, 0.5, 0]);
  mesh(CYL(0.21 * tw, 0.2 * tw, 0.05, 20), mat('#efe9dc'), torso, [0, 0.03, 0], [0, 0, 0], [1, 1, 0.8]); // Gürtel/Weste unten
  if (O.sash) mesh(new THREE.TorusGeometry(0.2, 0.03, 6, 24), mat(O.sash), torso, [0, 0.25, 0], [0.4, 0, 0.75], [1.05, 1, 0.8]);
  if (O.apron) mesh(new THREE.BoxGeometry(0.3, 0.42, 0.02), mat(O.apron), torso, [0, -0.08, 0.17]);
  if (O.coatLong || O.tails || O.dress) {
    const len = O.dress ? 0.62 : O.coatLong ? 0.5 : 0.36; const rB = O.dress ? 0.38 : O.coatLong ? 0.27 : 0.24;
    const geo = CYL(0.2, rB, len, 24, true, 0, Math.PI * 2);
    const sk = mesh(geo, O.dress ? mat(O.dress, { side: THREE.DoubleSide }) : mat(O.coat, { side: THREE.DoubleSide }), torso, [0, 0.02 - len / 2, O.dress ? 0 : -0.02], [0, 0, 0], [1, 1, O.dress ? 1 : 0.8]);
    if (!O.dress && !O.coatLong) { sk.geometry = new THREE.CylinderGeometry(0.2, rB, len, 24, 1, true, Math.PI * 0.55, Math.PI * 0.9); sk.rotation.y = 0; }
    if (O.coatLong && !O.dress) { sk.geometry = new THREE.CylinderGeometry(0.2, rB, len, 24, 1, true, Math.PI * 0.62 - Math.PI, Math.PI * 1.76); }
  }
  // Robe (Krönungsmantel)
  let robe = null;
  if (O.robe) {
    robe = new THREE.Group(); torso.add(robe);
    const geo = new THREE.CylinderGeometry(0.24, 0.62, 1.0, 32, 1, true, Math.PI * 0.7 - Math.PI, Math.PI * 1.6);
    mesh(geo, mat(O.robe, { side: THREE.DoubleSide, rough: 0.55 }), robe, [0, -0.08, -0.06]);
    const erm = ermineTex();
    mesh(new THREE.CylinderGeometry(0.29, 0.31, 0.16, 28, 1, true), mat('#ffffff', { map: erm, side: THREE.DoubleSide }), robe, [0, 0.45, 0]);
    mesh(new THREE.TorusGeometry(0.6, 0.06, 8, 40, Math.PI * 1.6), mat('#ffffff', { map: erm }), robe, [0, -0.58, -0.06], [Math.PI / 2, 0, Math.PI * 0.2]);
    // Bienen-Muster: goldene Punkte
    for (let i = 0; i < 26; i++) { const a = Math.PI * 0.25 + (i / 26) * Math.PI * 1.5; const y = -0.5 + (i % 5) * 0.2; const r = 0.27 + (0.5 - y) * -0.33 + 0.35; mesh(SPHlo, mat('#f1c33a', { rough: 0.35, emissive: 0x2a1c00 }), robe, [Math.cos(a) * r * -1, y, Math.sin(a) * r * -1 - 0.06], [0, 0, 0], [0.02, 0.02, 0.02]); }
  }
  // Arme
  const mkArm = (side) => {
    const sh = new THREE.Group(); sh.position.set(side * 0.25, 0.43, 0); torso.add(sh);
    mesh(CAP(0.065, 0.16), O.robe ? mat(O.robe) : coatM, sh, [0, -0.11, 0]);
    if (O.epaulettes) { mesh(SPH, mat('#e5b235', { rough: 0.35, emissive: 0x231700 }), sh, [side * 0.02, 0.03, 0], [0, 0, 0], [0.1, 0.035, 0.09]); for (let i = 0; i < 7; i++) mesh(CYL(0.007, 0.007, 0.06, 5), mat('#e5b235'), sh, [side * 0.02 + Math.cos(i) * 0.08, -0.01, Math.sin(i * 1.3) * 0.07]); }
    const el = new THREE.Group(); el.position.y = -0.24; sh.add(el);
    mesh(CAP(0.058, 0.15), O.robe ? mat(O.robe) : coatM, el, [0, -0.1, 0]);
    mesh(CYL(0.064, 0.064, 0.04, 16), mat(O.cuffs || '#f1efe8'), el, [0, -0.2, 0]);
    const hand = new THREE.Group(); hand.position.y = -0.27; el.add(hand);
    mesh(SPH, skin, hand, [0, 0, 0], [0, 0, 0], [0.065, 0.07, 0.06]);
    mesh(SPH, skin, hand, [side * -0.045, 0.02, 0.03], [0, 0, 0.5], [0.022, 0.035, 0.022]);
    return { sh, el, hand };
  };
  const armL = mkArm(-1), armR = mkArm(1);
  // Kopf
  const neck = new THREE.Group(); neck.position.y = 0.53; torso.add(neck);
  mesh(CYL(0.07, 0.08, 0.1, 12), skin, neck, [0, 0.02, 0]);
  const head = new THREE.Group(); head.position.y = 0.36; neck.add(head);
  const HR = O.child ? 0.4 : 0.36; head.scale.setScalar(O.child ? 1.08 : 1);
  mesh(SPH, skin, head, [0, 0, 0], [0, 0, 0], [HR, HR * 0.98, HR * 0.94]);
  mesh(SPH, skin, head, [-HR * 0.98, -0.01, 0], [0, 0, 0], [0.05, 0.075, 0.04]); mesh(SPH, skin, head, [HR * 0.98, -0.01, 0], [0, 0, 0], [0.05, 0.075, 0.04]);
  // Gesicht
  const face = new THREE.Group(); head.add(face);
  const eyeW = mat('#ffffff', { rough: 0.25 }), pupilM = mat('#121212', { rough: 0.2 });
  const mkEye = (side) => {
    const g = new THREE.Group(); g.position.set(side * HR * 0.34, HR * 0.13, HR * 0.84); face.add(g);
    g.rotation.y = side * 0.32;
    const white = mesh(SPH, eyeW, g, [0, 0, 0], [0, 0, 0], [HR * 0.25, HR * 0.29, HR * 0.14]);
    const pupil = new THREE.Group(); g.add(pupil);
    mesh(SPH, pupilM, pupil, [0, 0, HR * 0.1], [0, 0, 0], [HR * 0.13, HR * 0.15, HR * 0.06]);
    mesh(SPH, eyeW, pupil, [HR * 0.045, HR * 0.06, HR * 0.155], [0, 0, 0], [HR * 0.035, HR * 0.035, HR * 0.02]);
    const lid = mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), skin, g, [0, 0, 0], [0, 0, 0], [HR * 0.265, HR * 0.31, HR * 0.155]);
    lid.rotation.x = -1.3;
    return { g, white, pupil, lid };
  };
  const eyeL = mkEye(-1), eyeR = mkEye(1);
  const browM = mat(O.brows);
  const browL = mesh(CAP(HR * 0.045, HR * 0.24), browM, face, [-HR * 0.34, HR * 0.5, HR * 0.86], [0, -0.3, Math.PI / 2 - 0.12]);
  const browR = mesh(CAP(HR * 0.045, HR * 0.24), browM, face, [HR * 0.34, HR * 0.5, HR * 0.86], [0, 0.3, -Math.PI / 2 + 0.12]);
  mesh(SPH, mat(O.skin, { rough: 0.5 }), face, [0, -HR * 0.08, HR * 0.97], [0, 0, 0], [HR * 0.11, HR * 0.13, HR * 0.1]);
  if (!O.child) mesh(SPH, mat('#e69a85', { rough: 0.8 }), face, [-HR * 0.55, -HR * 0.2, HR * 0.74], [0, -0.6, 0], [HR * 0.12, HR * 0.07, HR * 0.03]);
  if (!O.child) mesh(SPH, mat('#e69a85', { rough: 0.8 }), face, [HR * 0.55, -HR * 0.2, HR * 0.74], [0, 0.6, 0], [HR * 0.12, HR * 0.07, HR * 0.03]);
  if (O.child) { mesh(SPH, mat('#f2a08e', { rough: 0.8 }), face, [-HR * 0.55, -HR * 0.2, HR * 0.76], [0, -0.6, 0], [HR * 0.13, HR * 0.08, HR * 0.03]); mesh(SPH, mat('#f2a08e', { rough: 0.8 }), face, [HR * 0.55, -HR * 0.2, HR * 0.76], [0, 0.6, 0], [HR * 0.13, HR * 0.08, HR * 0.03]); }
  // Münder: smile / frown / open / flat
  const mouth = new THREE.Group(); mouth.position.set(0, -HR * 0.37, HR * 0.9); mouth.rotation.x = -0.25; face.add(mouth);
  const mouthM = mat('#5a1f1f', { rough: 0.6 });
  const smile = mesh(new THREE.TorusGeometry(HR * 0.17, HR * 0.035, 8, 20, Math.PI), mouthM, mouth, [0, HR * 0.07, 0], [0, 0, Math.PI]);
  const frown = mesh(new THREE.TorusGeometry(HR * 0.14, HR * 0.035, 8, 20, Math.PI), mouthM, mouth, [0, -HR * 0.06, 0], [0, 0, 0]);
  const open = new THREE.Group(); mouth.add(open);
  mesh(SPH, mouthM, open, [0, 0, 0], [0, 0, 0], [HR * 0.14, HR * 0.12, HR * 0.05]);
  mesh(SPH, mat('#d96a6a'), open, [0, -HR * 0.05, HR * 0.02], [0, 0, 0], [HR * 0.08, HR * 0.04, HR * 0.03]);
  const flat = mesh(CAP(HR * 0.033, HR * 0.18), mouthM, mouth, [0, 0, 0], [0, 0, Math.PI / 2]);
  if (O.mustache) mesh(CAP(HR * 0.06, HR * 0.3), mat(O.hair), face, [0, -HR * 0.25, HR * 0.95], [0, 0, Math.PI / 2], [1, 1, 0.6]);
  if (O.beard) mesh(SPH, mat(O.hair), head, [0, -HR * 0.55, HR * 0.45], [0, 0, 0], [HR * 0.6, HR * 0.4, HR * 0.5]);
  if (O.glasses) { const gm = mat('#2a2a2a'); mesh(new THREE.TorusGeometry(HR * 0.17, 0.008, 6, 20), gm, face, [-HR * 0.34, HR * 0.13, HR * 0.99]); mesh(new THREE.TorusGeometry(HR * 0.17, 0.008, 6, 20), gm, face, [HR * 0.34, HR * 0.13, HR * 0.99]); }
  // Haare
  const hairM = mat(O.hair, { rough: 0.85 });
  if (O.hairStyle !== 'bald') {
    const cap = new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52);
    mesh(cap, hairM, head, [0, HR * 0.03, -HR * 0.04], [-0.38, 0, 0], [HR * 1.05, HR * 1.04, HR * 1.02]);
    mesh(SPH, hairM, head, [0, -HR * 0.05, -HR * 0.4], [0, 0, 0], [HR * 0.96, HR * 0.85, HR * 0.65]);
    if (O.hairStyle === 'fringe') for (let i = -2; i <= 2; i++) mesh(SPH, hairM, head, [i * HR * 0.17, HR * 0.68 - Math.abs(i) * 0.015, HR * 0.68], [0.6, i * 0.2, -i * 0.15], [HR * 0.12, HR * 0.24, HR * 0.08]);
    if (O.hairStyle === 'short') mesh(SPH, hairM, head, [HR * 0.15, HR * 0.68, HR * 0.6], [0.5, 0, -0.4], [HR * 0.5, HR * 0.2, HR * 0.18]);
    if (O.hairStyle === 'long') { mesh(SPH, hairM, head, [0, -HR * 0.45, -HR * 0.35], [0, 0, 0], [HR * 0.95, HR * 0.8, HR * 0.55]); mesh(SPH, hairM, head, [0, HR * 0.2, -HR * 0.85], [0, 0, 0], [HR * 0.35, HR * 0.35, HR * 0.3]); }
    if (O.hairStyle === 'wig') { mesh(SPH, mat('#e9e4da'), head, [-HR * 0.85, -HR * 0.15, -HR * 0.1], [0, 0, 0], [HR * 0.25, HR * 0.3, HR * 0.4]); mesh(SPH, mat('#e9e4da'), head, [HR * 0.85, -HR * 0.15, -HR * 0.1], [0, 0, 0], [HR * 0.25, HR * 0.3, HR * 0.4]); }
  }
  // Hut
  let hat = null; const hatPivot = new THREE.Group(); hatPivot.position.y = HR * 0.82; head.add(hatPivot);
  const mkHat = (kind) => {
    if (kind === 'bicorne') { const h = bicorne(O.hatColor || '#16161a'); h.position.set(0, -0.08, -0.02); return h; }
    if (kind === 'bicorneSmall') { const h = bicorne(O.hatColor || '#16161a', false); h.position.set(0, -0.08, -0.02); h.scale.setScalar(0.9); return h; }
    if (kind === 'shako') { const h = shako(); h.position.y = -0.1; return h; }
    if (kind === 'bearskin') { const h = bearskin(); h.position.y = -0.15; return h; }
    if (kind === 'phrygian') { const h = phrygian(O.hatColor || '#c8262e'); h.position.y = -0.1; return h; }
    if (kind === 'tricorne') { const h = tricorne(O.hatColor || '#1a1a1f'); h.position.y = -0.06; return h; }
    if (kind === 'laurel') { const h = laurel(); h.position.y = -0.1; return h; }
    if (kind === 'crown') { const h = royalCrown(1.05); h.position.y = -0.12; return h; }
    if (kind === 'mitre') { const h = mitre(); h.position.y = -0.12; return h; }
    if (kind === 'zucchetto') { const h = new THREE.Mesh(new THREE.SphereGeometry(HR * 0.5, 18, 8, 0, Math.PI * 2, 0, 0.9), mat('#f6f2ea')); h.position.y = -0.02; return h; }
    if (kind === 'bonnet') { const h = new THREE.Group(); mesh(SPH, mat(O.hatColor || '#f5f1e6'), h, [0, -0.05, -0.05], [0, 0, 0], [HR * 1.1, HR * 0.7, HR * 1.05]); return h; }
    if (kind === 'cap') { const h = new THREE.Group(); mesh(CYL(HR * 0.95, HR * 1.0, 0.12, 20), mat(O.hatColor || '#2b3a5c'), h, [0, -0.02, 0]); mesh(new THREE.CylinderGeometry(HR * 0.7, HR * 0.7, 0.02, 20, 1, false, -1, 2), mat('#111'), h, [0, -0.08, 0.12], [0.2, 0, 0]); return h; }
    return null;
  };
  const setHat = (kind) => { if (hat) hatPivot.remove(hat); hat = kind ? mkHat(kind) : null; if (hat) { hat.traverse((m) => { if (m.isMesh) { m.castShadow = true; } }); hatPivot.add(hat); } };
  setHat(O.hat);

  const P = {
    root, body, hips, torso, neck, head, face, armL, armR, legL, legR, eyeL, eyeR, browL, browR, mouth, robe, hatPivot, opts: O,
    get hat() { return hat; }, setHat,
    // Ausdruck: 'smile' | 'frown' | 'open' | 'flat' | 'grin'; Brauen: -1 böse .. 0 .. 1 überrascht
    expr(kind = 'flat', brow = 0) {
      smile.visible = kind === 'smile' || kind === 'grin'; frown.visible = kind === 'frown'; open.visible = kind === 'open' || kind === 'grin'; flat.visible = kind === 'flat';
      if (kind === 'grin') { open.scale.set(1.15, 0.8, 1); smile.visible = false; } else open.scale.set(1, 1, 1);
      browL.position.y = HR * (0.5 + brow * 0.08); browR.position.y = HR * (0.5 + brow * 0.08);
      browL.rotation.z = Math.PI / 2 - 0.12 - brow * 0.35; browR.rotation.z = -Math.PI / 2 + 0.12 + brow * 0.35;
    },
    look(x = 0, y = 0) { for (const e of [eyeL, eyeR]) e.pupil.position.set(x * HR * 0.07, y * HR * 0.07, 0); },
    blink(k = 0) { for (const e of [eyeL, eyeR]) e.lid.rotation.x = -1.3 + k * 1.45; },
    reset() {
      for (const a of [armL, armR]) { a.sh.rotation.set(0, 0, 0); a.el.rotation.set(0, 0, 0); }
      armL.sh.rotation.z = -0.12; armR.sh.rotation.z = 0.12; armL.el.rotation.x = -0.15; armR.el.rotation.x = -0.15;
      for (const l of [legL, legR]) { l.hip.rotation.set(0, 0, 0); l.knee.rotation.set(0, 0, 0); }
      torso.rotation.set(0, 0, 0); neck.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); hips.position.y = 0.55; body.position.set(0, 0, 0);
    },
  };
  P.reset(); P.expr('flat'); P.look(0, 0); P.blink(0);
  root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return P;
}

// Hermelin-Textur (weiß mit schwarzen Tupfen)
let _erm = null;
function ermineTex() {
  if (_erm) return _erm; const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#111';
  for (let i = 0; i < 16; i++) { const x = i * 16 + 8, y = (i % 2) * 28 + 18; g.beginPath(); g.ellipse(x, y, 2.5, 6, 0, 0, Math.PI * 2); g.fill(); }
  _erm = new THREE.CanvasTexture(c); _erm.colorSpace = THREE.SRGBColorSpace; _erm.wrapS = THREE.RepeatWrapping; _erm.repeat.set(4, 1); return _erm;
}

// ---------- Animations-Helfer (deterministisch)
export function idle(P, t, k = 1, seed = 0) {
  const b = Math.sin(t * 1.7 + seed) * 0.012 * k;
  P.torso.rotation.x = b * 0.8; P.torso.position.y = b * 0.3; P.neck.rotation.x = -b * 0.5;
  P.head.rotation.z = Math.sin(t * 0.6 + seed * 2) * 0.03 * k; P.head.rotation.y = Math.sin(t * 0.43 + seed) * 0.06 * k;
  const bl = ((t + seed * 1.37) % 3.7); P.blink(bl < 0.12 ? Math.sin(bl / 0.12 * Math.PI) : 0);
}
export function walk(P, t, speed = 1, amp = 1) {
  const ph = t * 6.2 * speed; const s = Math.sin(ph) * amp;
  P.legL.hip.rotation.x = s * 0.55; P.legR.hip.rotation.x = -s * 0.55;
  P.legL.knee.rotation.x = Math.max(0, -Math.cos(ph)) * 0.6 * amp; P.legR.knee.rotation.x = Math.max(0, Math.cos(ph)) * 0.6 * amp;
  P.armL.sh.rotation.x = -s * 0.45; P.armR.sh.rotation.x = s * 0.45;
  P.hips.position.y = 0.55 + Math.abs(Math.cos(ph)) * 0.03 * amp; P.torso.rotation.y = s * 0.06;
}
// rechte Hand in die Weste (die bekannte Porträt-Pose)
export function handInVest(P, k = 1) {
  P.armR.sh.rotation.set(-0.25 * k, -0.95 * k, 0.12); P.armR.el.rotation.set(-1.55 * k, 0, 0);
}
export function handsBehind(P, k = 1) {
  P.armL.sh.rotation.set(0.45 * k, 0, -0.12 - 0.15 * k); P.armL.el.rotation.set(-1.2 * k, 0, 0);
  P.armR.sh.rotation.set(0.45 * k, 0, 0.12 + 0.15 * k); P.armR.el.rotation.set(-1.2 * k, 0, 0);
}
export function point(P, side = 'R', k = 1, up = 0) {
  const a = side === 'R' ? P.armR : P.armL; const s = side === 'R' ? 1 : -1;
  a.sh.rotation.set(-1.45 * k - up, 0, s * 0.15); a.el.rotation.set(-0.1 * k, 0, 0);
}
export function armsUp(P, k = 1, spread = 0.3) {
  P.armL.sh.rotation.set(-2.8 * k, 0, -spread * k); P.armR.sh.rotation.set(-2.8 * k, 0, spread * k);
  P.armL.el.rotation.set(-0.35 * k, 0, 0); P.armR.el.rotation.set(-0.35 * k, 0, 0);
}
export function sit(P, k = 1) {
  P.legL.hip.rotation.x = -1.5 * k; P.legR.hip.rotation.x = -1.5 * k; P.legL.knee.rotation.x = 1.5 * k; P.legR.knee.rotation.x = 1.5 * k;
}

// ---------- Für Menschenmengen: Figur in ein Mesh mit Vertex-Farben backen
export function bakePerson(P) {
  P.root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(P.root.matrixWorld).invert();
  const geos = [];
  P.root.traverse((m) => {
    if (!m.isMesh || !m.visible) return; let vis = true; let p = m; while (p) { if (!p.visible) vis = false; p = p.parent; } if (!vis) return;
    let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    const col = m.material.color; const n = g.attributes.position.count; const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3)); geos.push(g);
  });
  const merged = mergeGeometries(geos, false);
  const out = new THREE.Mesh(merged, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }));
  out.castShadow = true; out.receiveShadow = true; return out;
}

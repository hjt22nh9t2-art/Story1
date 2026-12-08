// MILO – Hauptfigur von Little Wonder World. Ein festes Modell mit Rig (Gelenk-Hierarchie),
// das in jedem Video identisch verwendet wird. Pose-Steuerung über applyPose(pose).
import * as THREE from 'three';
import { mat, skinMat, patternMat, shadowy } from './mat.js';
import { createEye, createMouth, createBrow } from './face.js';

export const MILO = {
  skin: 0xf6c6a2, hair: 0x6b3f22, shirt: 0xffd34d, overalls: 0x2f6fd6, shoe: 0xff5a4e, sole: 0x2ec4b6, lace: 0xffe066, iris: 0x7a4a26,
};

const capsule = (r, len, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 16), m);
const ell = (sx, sy, sz, m, seg = 32) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)), m); o.scale.set(sx, sy, sz); return o; };

export const DEFAULT_POSE = {
  x: 0, y: 0, z: 0, rotY: 0, squash: 1, lean: 0,
  hipsY: 0, hipsZ: 0, spineX: 0, spineZ: 0, spineY: 0, headX: 0, headY: 0, headZ: 0,
  armL_raise: 0.14, armL_fwd: 0, armL_twist: 0, elbowL: 0.15, armR_raise: 0.14, armR_fwd: 0, armR_twist: 0, elbowR: 0.15,
  legL_fwd: 0, kneeL: 0, legL_out: 0, legR_fwd: 0, kneeR: 0, legR_out: 0,
  hairX: 0, hairZ: 0, gripL: 0.3, gripR: 0.3, cheeks: 0,
  gazeX: 0, gazeY: 0, lid: 0, squint: 0, wide: 0, browUp: 0, browTilt: 0, mouthOpen: 0, mouthSmile: 0.55, mouthWide: 1,
};

export function createMilo() {
  const C = MILO;
  const skin = skinMat();
  const shirt = mat(C.shirt, { rough: 0.75, sheen: 0.6, sheenColor: 0xfff2b0 });
  const denim = mat(C.overalls, { rough: 0.7, sheen: 0.5, sheenColor: 0x9cc4ff });
  const root = new THREE.Group(); root.name = 'Milo';
  const body = new THREE.Group(); root.add(body);
  const hips = new THREE.Group(); hips.position.y = 0.36; body.add(hips);
  hips.add(ell(0.185, 0.14, 0.16, denim));

  // Oberkörper: T-Shirt gelb, Latz + Träger blau (scharf über Objekt-Koordinaten)
  const spine = new THREE.Group(); spine.position.y = 0.05; hips.add(spine);
  const torsoMat = patternMat(`
    vec3 col(vec3 p){
      vec3 yel = vec3(${new THREE.Color(C.shirt).toArray().map((v) => v.toFixed(3))});
      vec3 blu = vec3(${new THREE.Color(C.overalls).toArray().map((v) => v.toFixed(3))});
      float pants = step(p.y, -0.18);
      float bib = step(0.2, p.z) * step(abs(p.x), 0.52) * step(p.y, 0.42);
      float strap = step(abs(abs(p.x) - 0.40), 0.1) * step(0.0, p.y);
      float m = max(pants, max(bib, strap));
      float seam = (1.0 - step(0.035, abs(abs(p.x) - 0.52))) * step(0.2, p.z) * step(p.y, 0.42) * step(-0.18, p.y);
      return mix(yel, blu, m) * (1.0 - 0.25 * seam);
    }`, { rough: 0.72, sheen: 0.5, sheenColor: 0xffffff });
  const torso = ell(0.19, 0.2, 0.165, torsoMat, 64); torso.position.y = 0.13; spine.add(torso);
  const btnMat = mat(0xffc93c, { rough: 0.3, clearcoat: 0.8 });
  for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.02, 16, 12), btnMat); b.position.set(sx * 0.40 * 0.19, 0.13 + 0.40 * 0.2, 0.82 * 0.165 + 0.004); spine.add(b); }
  // Milo-Stern auf der Latztasche (Markenzeichen)
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 0.014 : 0.032; i ? star.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : star.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  const starM = new THREE.Mesh(new THREE.ExtrudeGeometry(star, { depth: 0.006, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 }), mat(0xffd34d, { rough: 0.35, clearcoat: 0.6 }));
  starM.position.set(0, 0.10, 0.163); spine.add(starM);

  // Arme
  const arms = {};
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? 1 : -1;
    const sh = new THREE.Group(); sh.position.set(sx * 0.165, 0.25, 0); spine.add(sh);
    const sleeve = ell(0.062, 0.07, 0.062, shirt); sleeve.position.y = -0.03; sh.add(sleeve);
    const up = capsule(0.036, 0.07, skin); up.position.y = -0.085; sh.add(up);
    const el = new THREE.Group(); el.position.y = -0.14; sh.add(el);
    const fo = capsule(0.034, 0.06, skin); fo.position.y = -0.05; el.add(fo);
    const hand = new THREE.Group(); hand.position.y = -0.115; el.add(hand);
    const palm = ell(0.043, 0.044, 0.032, skin); palm.position.y = -0.005; hand.add(palm);
    const fingers = [];
    for (let f = 0; f < 3; f++) { const fg = new THREE.Group(); fg.position.set(sx * (f - 1) * 0.024, -0.035, 0.004); hand.add(fg); const c = capsule(0.0125, 0.03, skin); c.position.y = -0.02; fg.add(c); fingers.push(fg); }
    const thumb = new THREE.Group(); thumb.position.set(-sx * 0.0, -0.008, 0.026); hand.add(thumb); const tc = capsule(0.0125, 0.022, skin); tc.position.y = -0.016; tc.rotation.x = 0.5; thumb.add(tc);
    arms[side] = { sh, el, hand, fingers, thumb };
  }
  // Beine + bunte Schuhe
  const legs = {};
  const shoeM = mat(C.shoe, { rough: 0.45, clearcoat: 0.4 }), soleM = mat(C.sole, { rough: 0.6 }), laceM = mat(C.lace, { rough: 0.5 });
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? 1 : -1;
    const hip = new THREE.Group(); hip.position.set(sx * 0.085, -0.03, 0); hips.add(hip);
    const th = capsule(0.062, 0.06, denim); th.position.y = -0.07; hip.add(th);
    const kn = new THREE.Group(); kn.position.y = -0.15; hip.add(kn);
    const shin = capsule(0.058, 0.05, denim); shin.position.y = -0.05; kn.add(shin);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.014, 8, 24), denim); cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.1; kn.add(cuff);
    const foot = new THREE.Group(); foot.position.y = -0.13; kn.add(foot);
    const shoe = ell(0.068, 0.05, 0.1, shoeM); shoe.position.set(0, 0.0, 0.03); foot.add(shoe);
    const sole = ell(0.072, 0.02, 0.105, soleM); sole.position.set(0, -0.035, 0.03); foot.add(sole);
    const toe = ell(0.05, 0.028, 0.04, mat(0xffffff, { rough: 0.5 })); toe.position.set(0, -0.012, 0.11); foot.add(toe);
    for (let i = 0; i < 2; i++) { const l = capsule(0.008, 0.05, laceM); l.rotation.z = Math.PI / 2; l.position.set(0, 0.045 - i * 0.006, 0.035 + i * 0.03); foot.add(l); }
    legs[side] = { hip, kn, foot };
  }

  // Kopf
  const neck = new THREE.Group(); neck.position.y = 0.3; spine.add(neck);
  const head = new THREE.Group(); head.position.y = 0.19; neck.add(head);
  const R = 0.25;
  const skull = ell(R, R * 0.94, R * 0.95, skin, 64); head.add(skull);
  for (const sx of [-1, 1]) { const ear = ell(0.05, 0.062, 0.035, skin); ear.position.set(sx * R * 0.98, -0.01, -0.01); head.add(ear); }
  const nose = ell(0.032, 0.026, 0.026, mat(0xf2ab8c, { rough: 0.45, sheen: 0.3 })); nose.position.set(0, -0.035, R * 0.95 + 0.002); head.add(nose);
  const blushM = new THREE.MeshBasicMaterial({ color: 0xff8f9a, transparent: true, opacity: 0.42, depthWrite: false });
  for (const sx of [-1, 1]) {
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.036, 24), blushM); const dir = new THREE.Vector3(sx * 0.56, -0.26, 0.79).normalize();
    b.position.copy(dir).multiply(new THREE.Vector3(R, R * 0.94, R * 0.95)).multiplyScalar(1.006); b.lookAt(b.position.clone().multiplyScalar(2)); head.add(b);
  }
  const eyes = {};
  for (const [side, sx] of [['L', 1], ['R', -1]]) { const e = createEye(0.072, { iris: C.iris, lidMat: skin }); e.position.set(sx * 0.093, 0.02, 0.178); head.add(e); eyes[side] = e; }
  const brows = {};
  for (const [side, sx] of [['L', 1], ['R', -1]]) { const b = createBrow(C.hair, 0.05, 0.012); b.position.set(sx * 0.095, 0.118, 0.2); head.add(b); brows[side] = b; }
  const mouth = createMouth(skull, 1, { yAngle: 0.42, width: 0.9, height: 0.5 });
  // Haare: Kappe + Strähnen + Locke
  const hairM = mat(C.hair, { rough: 0.55, sheen: 0.5, sheenColor: 0xc28a5a });
  const hcap = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, 1.25), hairM); hcap.scale.set(R * 1.04, R * 0.98, R * 1.0); hcap.rotation.x = -0.32; hcap.position.y = 0.01; head.add(hcap);
  const hair = new THREE.Group(); hair.position.set(0, 0.2, 0); head.add(hair);
  const tufts = [[0.0, 0.2, 0.14, 0.09, 0.05, 0.08, 0.5], [0.09, 0.19, 0.13, 0.075, 0.045, 0.07, 0.3], [-0.09, 0.19, 0.13, 0.075, 0.045, 0.07, 0.7], [0.15, 0.13, 0.12, 0.06, 0.05, 0.06, 0.2], [-0.15, 0.13, 0.12, 0.06, 0.05, 0.06, -0.2], [0.0, 0.24, -0.02, 0.12, 0.06, 0.12, 0]];
  for (const [x, y, z, sx, sy, sz, rz] of tufts) { const t = ell(sx, sy, sz, hairM, 24); t.position.set(x, y - 0.2, z); t.rotation.set(0.5, 0, rz); hair.add(t); }
  const curl = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.014, 10, 24, Math.PI * 1.5), hairM); curl.position.set(0.01, 0.085, 0.03); curl.rotation.set(0, Math.PI / 2, 0.3); hair.add(curl);
  shadowy(root);
  [mouth.mesh].forEach((m) => { m.castShadow = false; });
  root.traverse((o) => { if (o.isMesh && o.material === blushM) o.castShadow = false; });

  const rig = { root, body, hips, spine, neck, head, arms, legs, eyes, brows, mouth, hair };
  function applyPose(p) {
    p = { ...DEFAULT_POSE, ...p };
    root.position.set(p.x, p.y, p.z); root.rotation.y = p.rotY;
    const sq = p.squash; body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    hips.position.y = 0.36 + p.hipsY; hips.rotation.z = p.hipsZ; hips.rotation.x = p.lean;
    spine.rotation.set(p.spineX, p.spineY, p.spineZ);
    head.rotation.set(p.headX, p.headY, p.headZ);
    for (const [s, sx] of [['L', 1], ['R', -1]]) {
      const a = arms[s]; a.sh.rotation.set(-p[`arm${s}_fwd`], sx * p[`arm${s}_twist`], sx * p[`arm${s}_raise`]); a.el.rotation.x = -p[`elbow${s}`];
      const l = legs[s]; l.hip.rotation.set(-p[`leg${s}_fwd`], 0, sx * p[`leg${s}_out`]); l.kn.rotation.x = p[`knee${s}`];
      l.foot.rotation.x = p[`leg${s}_fwd`] - p[`knee${s}`] - p.lean;
    }
    hair.rotation.set(p.hairX, 0, p.hairZ);
    for (const s of ['L', 'R']) { const a = arms[s], g = p[`grip${s}`]; a.fingers.forEach((f) => (f.rotation.x = -g * 1.4)); a.thumb.rotation.x = -g * 0.6; }
    for (const s of ['L', 'R']) eyes[s].userData.set({ gx: p.gazeX, gy: p.gazeY, lid: p.lid, squint: p.squint, wide: p.wide });
    brows.L.position.y = 0.118 + p.browUp * 0.02; brows.R.position.y = brows.L.position.y;
    brows.L.rotation.z = -p.browTilt * 0.35 - p.browUp * 0.1; brows.R.rotation.z = p.browTilt * 0.35 + p.browUp * 0.1;
    mouth.draw({ open: p.mouthOpen, smile: p.mouthSmile, wide: p.mouthWide });
  }
  applyPose({});
  return { ...rig, applyPose };
}

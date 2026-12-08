// Die Wunderwiese: Boden mit Hügeln, Gras (instanziert, Wind), Blumen, Baum, Häuschen, Spielplatz,
// Himmel, Wolken, Licht. Erweiterbar: weitere Orte einfach als eigene create*-Funktion ergänzen.
import * as THREE from 'three';
import { mat, shadowy } from './mat.js';
import { rng, noise1, smooth } from './lib.js';

export const SPOTS = { egg: new THREE.Vector3(0, 0, 0), tree: new THREE.Vector3(0.35, 0, -0.9), house: new THREE.Vector3(-3.4, 0, -5.4), swing: new THREE.Vector3(3.4, 0, -4.2), miloStart: new THREE.Vector3(2.3, 0, 1.9) };
export const PALETTE = { skyTop: 0x4fb8f5, skyHorizon: 0xd8f1ff, grass: 0x6cc94e, grassDark: 0x3f9a3a, leaf: 0x55bf47, sun: 0xfff0d6 };

function n2(x, z, s = 0) { return noise1(x * 0.7 + 13.1 * s, s) * 0.5 + noise1(z * 0.7 - 7.3 * s, s + 3) * 0.5; }
export function groundHeight(x, z) {
  const d = Math.hypot(x, z * 0.8);
  return smooth((d - 6) / 10) * (1.6 + 1.4 * n2(x * 0.25, z * 0.25, 2)) + 0.035 * n2(x * 2, z * 2, 5);
}

function makeGround() {
  const g = new THREE.PlaneGeometry(140, 140, 220, 220); g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color(), a = new THREE.Color(PALETTE.grass), b = new THREE.Color(PALETTE.grassDark), y = new THREE.Color(0xa6dd5a);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i); pos.setY(i, groundHeight(x, z));
    const k = 0.5 + 0.5 * n2(x * 0.9, z * 0.9, 9); c.copy(a).lerp(b, k * 0.6).lerp(y, Math.max(0, n2(x * 0.4, z * 0.4, 4)) * 0.5);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); m.receiveShadow = true; return m;
}

function makeGrass(uTime) {
  const blade = new THREE.PlaneGeometry(0.03, 0.16, 1, 4); blade.translate(0, 0.08, 0);
  const p = blade.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 0.16; p.setX(i, p.getX(i) * (1 - y * 0.85)); p.setZ(i, y * y * 0.05); }
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying float vH;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vH = uv.y; vec4 wp = instanceMatrix * vec4(0.0,0.0,0.0,1.0);
        float sway = sin(uTime*1.6 + wp.x*0.9 + wp.z*0.7) * 0.5 + sin(uTime*2.7 + wp.x*2.1) * 0.25;
        transformed.x += sway * 0.04 * uv.y * uv.y; transformed.z += sway * 0.02 * uv.y * uv.y;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;')
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse * mix(0.45, 1.15, vH), opacity );');
  };
  const N = 16000, inst = new THREE.InstancedMesh(blade, m, N), r = rng(7), o = new THREE.Object3D(), c = new THREE.Color();
  let i = 0;
  while (i < N) {
    const ang = r() * Math.PI * 2, rad = Math.sqrt(r()) * 7.5; const x = Math.cos(ang) * rad + 0.8, z = Math.sin(ang) * rad * 0.9 + 0.4;
    o.position.set(x, groundHeight(x, z) - 0.01, z); o.rotation.set((r() - 0.5) * 0.3, r() * Math.PI, (r() - 0.5) * 0.3);
    const de = Math.hypot(x, z), near = de < 0.32 ? 0 : de < 0.9 ? 0.45 : 1; if (!near) continue; const s = (0.5 + r() * 0.55) * near; o.scale.set(s, s * (0.7 + r() * 0.6), s); o.updateMatrix(); inst.setMatrixAt(i, o.matrix);
    c.setHSL(0.26 + r() * 0.07, 0.55 + r() * 0.2, 0.42 + r() * 0.12); inst.setColorAt(i, c); i++;
  }
  inst.receiveShadow = true; return inst;
}

function makeFlowers() {
  const g = new THREE.Group(), r = rng(21), cols = [0xff8fb8, 0xffffff, 0xffe066, 0xc9a7ff, 0xff7a6b, 0x8fd3ff];
  const petalG = new THREE.SphereGeometry(1, 12, 8), N = 260, petals = new THREE.InstancedMesh(petalG, mat(0xffffff, { rough: 0.6, sheen: 0.4 }), N * 5);
  const centers = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), mat(0xffc531, { rough: 0.5 }), N);
  const stems = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.006, 0.008, 1, 5).translate(0, 0.5, 0), mat(0x3f9a3a), N);
  const o = new THREE.Object3D(), c = new THREE.Color(); let k = 0;
  for (let i = 0; i < N; i++) {
    const ang = r() * Math.PI * 2, rad = 0.6 + Math.sqrt(r()) * 7.5; const x = Math.cos(ang) * rad + 0.6, z = Math.sin(ang) * rad * 0.9 + 0.3;
    if (Math.hypot(x - 1.2, z - 1.0) < 0.9 && r() < 0.8) { i--; continue; } // Weg für Milo freihalten
    const h = 0.12 + r() * 0.14, s = 0.022 + r() * 0.02, y0 = groundHeight(x, z) + h, tilt = (r() - 0.5) * 0.5;
    o.position.set(x, y0 - h, z); o.rotation.set(tilt, 0, 0); o.scale.set(1, h, 1); o.updateMatrix(); stems.setMatrixAt(i, o.matrix);
    o.rotation.set(0, 0, 0); o.position.set(x, y0, z); o.scale.setScalar(s * 0.55); o.updateMatrix(); centers.setMatrixAt(i, o.matrix);
    c.set(cols[Math.floor(r() * cols.length)]);
    for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2 + r(); o.position.set(x + Math.cos(a) * s, y0 - 0.002, z + Math.sin(a) * s); o.rotation.set(0, -a, 0); o.scale.set(s * 0.95, s * 0.3, s * 0.6); o.updateMatrix(); petals.setMatrixAt(k, o.matrix); petals.setColorAt(k, c); k++; }
  }
  [petals, centers, stems].forEach((m) => { m.castShadow = false; m.receiveShadow = true; g.add(m); });
  return g;
}

function blob(radius, detail, seed, color) {
  const g = new THREE.SphereGeometry(radius, 40, 28), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const d = 1 + 0.08 * Math.sin(v.x * 7 + seed) * Math.sin(v.y * 6 + seed * 2) * Math.sin(v.z * 8 - seed); v.multiplyScalar(d); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return new THREE.Mesh(g, mat(color, { rough: 0.75, sheen: 0.3, sheenColor: 0xd8ff9a }));
}

export function createTree({ scale = 1, seed = 1, blossoms = true } = {}) {
  const t = new THREE.Group(), r = rng(seed);
  const trunkG = new THREE.CylinderGeometry(0.12, 0.24, 1.7, 20, 8); trunkG.translate(0, 0.85, 0);
  const p = trunkG.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + Math.sin(y * 1.8) * 0.06); p.setZ(i, p.getZ(i) + (y < 0.15 ? Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 5) * 0.05 : 0)); }
  trunkG.computeVertexNormals();
  t.add(new THREE.Mesh(trunkG, mat(0x8a5a3b, { rough: 0.85 })));
  const leaves = [[0, 2.15, 0, 0.95], [0.6, 1.95, 0.2, 0.7], [-0.6, 1.95, 0.1, 0.72], [0.2, 2.6, -0.2, 0.7], [-0.25, 2.45, 0.35, 0.62], [0.35, 1.85, -0.5, 0.6], [-0.35, 1.8, -0.45, 0.6]];
  leaves.forEach(([x, y, z, rr], i) => { const b = blob(rr, 3, i * 1.7 + seed, i % 2 ? 0x4fb944 : 0x62c94f); b.position.set(x, y, z); t.add(b); });
  if (blossoms) {
    const bm = mat(0xff9ec4, { rough: 0.5 }), fruit = mat(0xff5b5b, { rough: 0.35, clearcoat: 0.6 });
    for (let i = 0; i < 26; i++) { const [x, y, z, rr] = leaves[i % leaves.length]; const a = r() * Math.PI * 2, e = (r() - 0.3) * 1.2; const s = new THREE.Mesh(new THREE.SphereGeometry(i % 3 ? 0.045 : 0.06, 10, 8), i % 3 ? bm : fruit);
      s.position.set(x + Math.cos(a) * Math.cos(e) * rr, y + Math.sin(e) * rr, z + Math.sin(a) * Math.cos(e) * rr); t.add(s); }
  }
  t.scale.setScalar(scale); return shadowy(t);
}

function createHouse() {
  const h = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 1.4), mat(0xfff1d6, { rough: 0.85 })); wall.position.y = 0.6; h.add(wall);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.95, 4), mat(0xff6b5b, { rough: 0.6 })); roof.position.y = 1.65; roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.92); h.add(roof);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 0.2), mat(0xc96a4f)); ch.position.set(0.45, 1.9, -0.2); h.add(ch);
  const door = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.35, 4, 12), mat(0x2ec4b6, { rough: 0.5 })); door.position.set(0, 0.38, 0.69); door.scale.z = 0.15; h.add(door);
  const win = mat(0xffe9a8, { emissive: 0xffc861, emissiveIntensity: 0.5, rough: 0.2 });
  for (const x of [-0.5, 0.5]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), win); w.position.set(x, 0.75, 0.701); h.add(w); const fr = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 24), mat(0xffffff)); fr.position.copy(w.position); h.add(fr); }
  return shadowy(h);
}

function createSwing() {
  const s = new THREE.Group(), wood = mat(0xffb347, { rough: 0.6 }), rope = mat(0xf5e6c8);
  for (const x of [-0.8, 0.8]) for (const z of [-0.35, 0.35]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.6, 10), wood); leg.position.set(x, 0.78, z * 0.5); leg.rotation.x = z > 0 ? -0.22 : 0.22; s.add(leg); }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.8, 10), mat(0xff6f91)); bar.rotation.z = Math.PI / 2; bar.position.y = 1.55; s.add(bar);
  for (const x of [-0.3, 0.3]) { const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.16), mat(0x5ec8ff)); seat.position.set(x * 1.6, 0.45, 0); s.add(seat); for (const dx of [-0.13, 0.13]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.1, 5), rope); r.position.set(x * 1.6 + dx, 1.0, 0); s.add(r); } }
  return shadowy(s);
}

function createSky() {
  const g = new THREE.SphereGeometry(200, 32, 16);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(PALETTE.skyTop) }, hor: { value: new THREE.Color(PALETTE.skyHorizon) }, sunDir: { value: new THREE.Vector3(0.45, 0.35, -0.8).normalize() } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top, hor, sunDir; varying vec3 vD; void main(){ float h = clamp(vD.y*1.6, 0.0, 1.0); vec3 c = mix(hor, top, pow(h, 0.7)); float s = max(dot(vD, sunDir), 0.0); c += vec3(1.0,0.92,0.75)*(pow(s, 30.0)*0.6 + pow(s, 600.0)*2.0); gl_FragColor = vec4(c, 1.0); }' });
  return new THREE.Mesh(g, m);
}

function createClouds() {
  const g = new THREE.Group(), r = rng(5), m = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdfefff, emissiveIntensity: 0.55, roughness: 1, fog: false });
  for (let i = 0; i < 9; i++) {
    const c = new THREE.Group(); const n = 5 + Math.floor(r() * 4);
    for (let j = 0; j < n; j++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), m); const sc = 1.2 + r() * 1.6; s.scale.set(sc * 1.3, sc, sc); s.position.set((j - n / 2) * 1.5 + r(), r() * 0.8, r() * 0.8); c.add(s); }
    const a = -Math.PI * 0.95 + (i / 9) * Math.PI * 1.1 + r() * 0.2; c.position.set(Math.cos(a) * 70, 14 + r() * 14, Math.sin(a) * 70 - 10); c.lookAt(0, c.position.y, 0); g.add(c);
  }
  return g;
}

export function createWorld() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(PALETTE.skyHorizon, 14, 80);
  const uTime = { value: 0 };
  scene.add(createSky(), createClouds(), makeGround(), makeGrass(uTime), makeFlowers());
  const tree = createTree({ seed: 3 }); tree.position.copy(SPOTS.tree); tree.rotation.y = 0.6; scene.add(tree);
  const house = createHouse(); house.position.copy(SPOTS.house); house.position.y = groundHeight(SPOTS.house.x, SPOTS.house.z) - 0.05; house.rotation.y = 0.5; scene.add(house);
  const swing = createSwing(); swing.position.copy(SPOTS.swing); swing.position.y = groundHeight(SPOTS.swing.x, SPOTS.swing.z) - 0.03; swing.rotation.y = -0.5; scene.add(swing);
  const r = rng(11);
  for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, d = 9 + r() * 14; const x = Math.cos(a) * d, z = Math.sin(a) * d - 4; if (z > 3) continue; const t = createTree({ scale: 0.7 + r() * 0.7, seed: 10 + i, blossoms: r() > 0.5 }); t.position.set(x, groundHeight(x, z) - 0.05, z); scene.add(t); }
  // Büsche + Pilze am Baum
  for (const [x, z, s] of [[-0.9, -1.2, 0.35], [1.4, -1.4, 0.3], [-1.6, -0.4, 0.28], [2.6, -1.8, 0.4]]) { const b = blob(s, 2, x * 3, 0x58c04a); b.position.set(x, s * 0.6, z); b.scale.y = 0.75; b.castShadow = b.receiveShadow = true; scene.add(b); }
  for (const [x, z, s] of [[0.75, -0.55, 1], [0.9, -0.4, 0.7], [-0.45, -0.75, 0.8]]) {
    const m = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.07, 10), mat(0xfff3e0)); st.position.y = 0.035; m.add(st);
    const capM = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xff5a4e, { rough: 0.4, clearcoat: 0.5 })); capM.position.y = 0.065; capM.scale.y = 0.7; m.add(capM);
    for (let k = 0; k < 5; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), mat(0xffffff)); const a = k * 1.3; d.position.set(Math.cos(a) * 0.03, 0.095, Math.sin(a) * 0.03); m.add(d); }
    m.scale.setScalar(s * 1.2); m.position.set(x, 0, z); shadowy(m); scene.add(m);
  }
  // Licht
  scene.add(new THREE.HemisphereLight(0xd6eeff, 0xa8d77a, 1.3));
  const sun = new THREE.DirectionalLight(PALETTE.sun, 2.6); sun.position.set(5, 9, 6); sun.target.position.set(0.5, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4;
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xbfd8ff, 0.55); fill.position.set(-6, 4, 3); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xfff2cc, 0.8); rim.position.set(-2, 5, -8); scene.add(rim);
  return { scene, uTime, tree, house };
}

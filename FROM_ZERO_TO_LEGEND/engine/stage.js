// Concert / stage building blocks: stage, spotlight cones, crowd (instanced), arena, haze, flashes.
import * as THREE from 'three';
import { rng, noise2, lerp, smooth } from './lib.js';
import { glowTexture, createLightShaft, std } from './sets.js';

// ---------------------------------------------------------------- spotlight with visible beam
export function beamSpot(color = '#ffffff', { int = 60, angle = 0.22, len = 18, opacity = 0.12, shadow = false, r0 = 0.12 } = {}) {
  const g = new THREE.Group();
  const L = new THREE.SpotLight(color, int, len * 1.6, angle, 0.45, 1.2); L.castShadow = shadow; if (shadow) { L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.0006; }
  g.add(L, L.target);
  const shaft = createLightShaft({ len, r0, r1: Math.tan(angle) * len + r0, color, opacity }); g.add(shaft);
  const lens = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); lens.scale.setScalar(0.9); g.add(lens);
  g.userData = { L, shaft, lens,
    aim(from, to) { g.position.copy(from); L.position.set(0, 0, 0); L.target.position.copy(to).sub(from); L.target.updateMatrixWorld();
      const d = to.clone().sub(from).normalize(); shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d); },
    set(c, i, op) { if (c) { L.color.set(c); shaft.userData.mat.uniforms.uCol.value.set(c); lens.material.color.set(c); } if (i !== undefined) L.intensity = i; if (op !== undefined) { shaft.userData.mat.uniforms.uOp.value = op; lens.material.opacity = Math.min(1, op * 8); } } };
  return g;
}

// ---------------------------------------------------------------- stage
export function createStage({ w = 16, d = 9, h = 1.6, back = 'led', ledColor = '#1a0a2a', truss = true } = {}) {
  const g = new THREE.Group();
  const floorMat = new THREE.MeshPhysicalMaterial({ color: '#0b0b0e', roughness: 0.22, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.12 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), floorMat); deck.position.set(0, h / 2, 0); deck.receiveShadow = true; g.add(deck);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.18, 0.16, 0.15) })); lip.position.set(0, h, d / 2); g.add(lip);
  let led = null;
  if (back === 'led') {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    led = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.1, w * 0.5), new THREE.MeshBasicMaterial({ map: t, toneMapped: true })); led.position.set(0, h + w * 0.25 + 0.4, -d / 2 - 0.2); g.add(led);
    led.userData.draw = (fn) => { const x = c.getContext('2d'); fn(x, 512, 256); t.needsUpdate = true; };
    led.userData.draw((x, W, H) => { x.fillStyle = ledColor; x.fillRect(0, 0, W, H); });
  } else if (back === 'curtain') {
    const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d');
    for (let i = 0; i < 512; i++) { const v = 0.55 + 0.45 * Math.sin(i / 512 * Math.PI * 28); x.fillStyle = `rgb(${110 * v | 0},${12 * v | 0},${22 * v | 0})`; x.fillRect(i, 0, 1, 64); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const cur = new THREE.Mesh(new THREE.PlaneGeometry(w, 6), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); cur.position.set(0, h + 3, -d / 2 + 0.1); g.add(cur); g.userData.curtain = cur;
  }
  if (truss) {
    const tm = std('#2a2a2e', 0.5, { metalness: 0.8 });
    const bar = (len) => new THREE.Mesh(new THREE.BoxGeometry(len, 0.3, 0.3), tm);
    for (const z of [-d / 2 + 1, d / 2 - 0.5]) { const b = bar(w + 2); b.position.set(0, h + 7, z); g.add(b); }
    for (const x of [-w / 2 - 1, w / 2 + 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, h + 7, 0.3), tm); p.position.set(x, (h + 7) / 2, d / 2 - 0.5); g.add(p); }
  }
  g.userData = { h, w, d, led, deck };
  return g;
}

// ---------------------------------------------------------------- crowd (instanced silhouettes, arms, lighters)
export function createCrowd({ n = 1500, w = 40, d = 30, seed = 4, lights = 'lighter', color = '#08080b', z0 = 0, density = 1 } = {}) {
  const g = new THREE.Group(); const R = rng(seed);
  const bodyGeo = new THREE.CapsuleGeometry(0.2, 0.75, 3, 8); bodyGeo.translate(0, 0.6, 0);
  const headGeo = new THREE.SphereGeometry(0.12, 8, 6); headGeo.translate(0, 1.38, 0);
  const armGeo = new THREE.CapsuleGeometry(0.05, 0.6, 2, 6); armGeo.translate(0, 0.32, 0);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 1 });
  const body = new THREE.InstancedMesh(bodyGeo, mat, n), head = new THREE.InstancedMesh(headGeo, mat, n), arms = new THREE.InstancedMesh(armGeo, mat, n * 2);
  const P = [];
  for (let i = 0; i < n; i++) { const x = (R() - 0.5) * w, z = z0 + R() * d; P.push({ x, z, s: 0.9 + R() * 0.25, ph: R() * 6.28, up: R(), sway: 0.6 + R() * 0.8 }); }
  const dummy = new THREE.Object3D();
  const lightPos = new Float32Array(n * 3); const lightCol = new Float32Array(n * 3);
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lightPos, 3)); lg.setAttribute('color', new THREE.BufferAttribute(lightCol, 3));
  const lpts = new THREE.Points(lg, new THREE.PointsMaterial({ size: 0.22, map: glowTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  g.add(body, head, arms); if (lights !== 'none') g.add(lpts);
  const lc = new THREE.Color(lights === 'phone' ? '#cfe0ff' : '#ffb35a');
  g.userData.update = (t, energy = 1, lightAmt = 1) => {
    for (let i = 0; i < n; i++) { const p = P[i]; const bounce = Math.max(0, Math.sin(t * 7.5 * p.sway + p.ph)) * 0.08 * energy;
      dummy.position.set(p.x + Math.sin(t * 1.3 + p.ph) * 0.05 * energy, bounce, p.z); dummy.rotation.set(0, 0, Math.sin(t * 1.5 * p.sway + p.ph) * 0.06 * energy); dummy.scale.setScalar(p.s); dummy.updateMatrix(); body.setMatrixAt(i, dummy.matrix); head.setMatrixAt(i, dummy.matrix);
      const raise = p.up < 0.55 * energy ? 1 : 0;
      for (const sd of [-1, 1]) { const a = raise ? (2.6 + Math.sin(t * 3 * p.sway + p.ph + sd) * 0.35 * energy) : 0.15;
        dummy.position.set(p.x + sd * 0.22 * p.s, bounce + 1.15 * p.s, p.z); dummy.rotation.set(0, 0, sd * a); dummy.scale.setScalar(p.s); dummy.updateMatrix(); arms.setMatrixAt(i * 2 + (sd > 0 ? 1 : 0), dummy.matrix); }
      const on = (p.up > 0.35 && p.up < 0.35 + 0.4 * lightAmt) && raise ? 1 : 0; const fl = 0.7 + 0.3 * noise2(t * 3 + i, i * 0.3);
      lightPos[i * 3] = p.x + 0.2 * p.s + Math.sin(t * 3 * p.sway + p.ph + 1) * 0.15; lightPos[i * 3 + 1] = bounce + 1.85 * p.s; lightPos[i * 3 + 2] = p.z;
      lightCol[i * 3] = lc.r * on * fl; lightCol[i * 3 + 1] = lc.g * on * fl; lightCol[i * 3 + 2] = lc.b * on * fl; }
    body.instanceMatrix.needsUpdate = true; head.instanceMatrix.needsUpdate = true; arms.instanceMatrix.needsUpdate = true; lg.attributes.position.needsUpdate = true; lg.attributes.color.needsUpdate = true;
  };
  g.userData.update(0, 1);
  return g;
}

// ---------------------------------------------------------------- tiered seating (arena / stadium bowl)
export function createBowl({ r0 = 30, r1 = 80, h = 30, arc = Math.PI * 1.4, rows = 24, seat = '#14141a', seed = 5, people = 0.0, crowdColor = '#1a1a22' } = {}) {
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(r1, r0, h, 96, rows, true, -arc / 2, arc); // inner side visible
  // terraces: shift rings into steps
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const k = (y + h / 2) / h; const step = Math.floor(k * rows) / rows; p.setY(i, step * h - h / 2 + (k * rows % 1 > 0.5 ? h / rows * 0.5 : 0)); }
  geo.computeVertexNormals();
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); const R = rng(seed);
  x.fillStyle = seat; x.fillRect(0, 0, 1024, 512);
  if (people > 0) for (let i = 0; i < 26000 * people; i++) { const v = 10 + R() * 30; x.fillStyle = `rgb(${v},${v},${v + 6})`; x.fillRect(R() * 1024, R() * 512, 2, 3); }
  for (let r = 0; r < rows; r++) { x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(0, r * 512 / rows, 1024, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(4, 1);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: THREE.BackSide })); m.position.y = h / 2; g.add(m);
  return g;
}

// ---------------------------------------------------------------- camera flashes (paparazzi / audience)
export function createFlashes(n = 40, box = [10, 3, 4], seed = 9) {
  const g = new THREE.Group(); const R = rng(seed); const sp = [];
  const tex = glowTexture('rgba(255,255,255,1)', 'rgba(200,220,255,0)');
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); s.position.set((R() - 0.5) * box[0], R() * box[1], (R() - 0.5) * box[2]); s.userData = { ph: R() * 10, sp: 0.6 + R() * 1.6 }; g.add(s); sp.push(s); }
  const light = new THREE.PointLight('#e8f0ff', 0, 30, 1.5); g.add(light);
  g.userData.update = (t, rate = 1, size = 1) => { let tot = 0;
    sp.forEach((s) => { const ph = (t * s.userData.sp * rate + s.userData.ph) % 1; const v = ph < 0.06 ? 1 - ph / 0.06 : 0; s.material.opacity = v; s.scale.setScalar((0.5 + v * 1.2) * size); tot += v; });
    light.intensity = Math.min(1, tot / 3) * 60; };
  return g;
}

// ---------------------------------------------------------------- falling particles (snow, rain, sparks)
export function createFall(n = 1500, box = [20, 12, 20], { color = '#ffffff', size = 0.05, speed = 0.8, drift = 0.3, seed = 4, opacity = 0.85 } = {}) {
  const R = rng(seed); const pos = new Float32Array(n * 3); const base = [];
  for (let i = 0; i < n; i++) base.push([(R() - 0.5) * box[0], R() * box[1], (R() - 0.5) * box[2], R() * 6.28, 0.7 + R() * 0.6]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: glowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)'), color, transparent: true, opacity, depthWrite: false }));
  pts.userData.update = (t) => { base.forEach(([x, y, z, ph, sp], i) => { const yy = ((y - t * speed * sp) % box[1] + box[1]) % box[1]; pos[i * 3] = x + Math.sin(t * 0.7 + ph) * drift; pos[i * 3 + 1] = yy; pos[i * 3 + 2] = z + Math.cos(t * 0.5 + ph) * drift; }); geo.attributes.position.needsUpdate = true; };
  pts.userData.update(0); return pts;
}

// ---------------------------------------------------------------- haze cards (soft volumetric glow behind subjects)
export function createHaze(n = 8, box = [14, 6, 6], color = '#8090b0', opacity = 0.08, seed = 3) {
  const g = new THREE.Group(); const R = rng(seed); const tex = glowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)');
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.set(6 + R() * 8, 3 + R() * 4, 1); s.position.set((R() - 0.5) * box[0], R() * box[1], (R() - 0.5) * box[2]); g.add(s); }
  return g;
}

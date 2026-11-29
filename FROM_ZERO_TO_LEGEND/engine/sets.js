// FROM ZERO TO LEGEND – reusable sets: sky, ocean, island town, street, interiors, pitch, stadium,
// tunnel, locker room, trophy studio, aeroplane, particles. Everything procedural (no third-party assets).
import * as THREE from 'three';
import { rng, fbm, noise2, clamp01, lerp, smooth, makeNoiseTexture } from './lib.js';

const canvasTex = (w, h, draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const M = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
export const std = (color, rough = 0.8, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });

export function glowTexture(inner = 'rgba(255,240,210,1)', outer = 'rgba(255,200,120,0)') {
  return canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(0.18, inner.replace(/,1\)$/, ',0.55)')); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
}
export function glowSprite(color = '#ffe6c0', scale = 1, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity }));
  s.scale.setScalar(scale); return s;
}

// ------------------------------------------------------------ Lights
export function addLights(scene, o = {}) {
  const L = {};
  if (o.hemi) { L.hemi = new THREE.HemisphereLight(o.hemi[0], o.hemi[1], o.hemi[2]); scene.add(L.hemi); }
  if (o.key) {
    const k = new THREE.DirectionalLight(o.key.color, o.key.int); k.position.copy(o.key.pos); k.castShadow = o.key.shadow !== false;
    const r = o.key.range ?? 12; Object.assign(k.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: o.key.far ?? 120 });
    k.shadow.mapSize.set(o.key.map ?? 2048, o.key.map ?? 2048); k.shadow.bias = -0.0004; k.shadow.normalBias = 0.03; k.shadow.radius = 3;
    if (o.key.target) k.target.position.copy(o.key.target); scene.add(k, k.target); L.key = k;
  }
  if (o.rim) { const r = new THREE.DirectionalLight(o.rim.color, o.rim.int); r.position.copy(o.rim.pos); scene.add(r); L.rim = r; }
  if (o.fill) { const f = new THREE.DirectionalLight(o.fill.color, o.fill.int); f.position.copy(o.fill.pos); scene.add(f); L.fill = f; }
  return L;
}

// ------------------------------------------------------------ Sky
export function createSky({ top = '#2a4f86', mid = '#e9a36a', bottom = '#f6d3a2', sun = new THREE.Vector3(0, 0.08, -1), sunColor = '#fff1d0', sunSize = 0.04, stars = 0, radius = 1500 } = {}) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uTop: { value: new THREE.Color(top) }, uMid: { value: new THREE.Color(mid) }, uBot: { value: new THREE.Color(bottom) }, uSun: { value: sun.clone().normalize() }, uSunCol: { value: new THREE.Color(sunColor) }, uSunSize: { value: sunSize }, uStars: { value: stars } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 uTop, uMid, uBot, uSunCol, uSun; uniform float uSunSize, uStars; varying vec3 vDir;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); }
      void main(){ float y = vDir.y;
        vec3 c = y > 0.0 ? mix(uMid, uTop, pow(smoothstep(0.0, 0.55, y), 0.7)) : mix(uMid, uBot, smoothstep(0.0, -0.25, y));
        float d = max(dot(vDir, uSun), 0.0);
        c += uSunCol * (pow(d, 900.0 / uSunSize * 0.04) * 2.2 + pow(d, 24.0) * 0.3 + pow(d, 4.0) * 0.1);
        if (uStars > 0.0 && y > 0.05) { vec3 q = floor(vDir * 420.0); float s = step(0.9975, h(q)); c += vec3(s) * uStars * smoothstep(0.05, 0.4, y); }
        gl_FragColor = vec4(c, 1.0); }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 24), mat); m.frustumCulled = false; m.renderOrder = -10; return m;
}

// Environment map (reflections) from a sky
export function envFromSky(renderer, sky) { const s = new THREE.Scene(); s.add(sky.clone()); const pm = new THREE.PMREMGenerator(renderer); return pm.fromScene(s, 0, 1, 3000).texture; }

// ------------------------------------------------------------ Ocean
export function createOcean({ size = 4000, color = '#1d4a63', rough = 0.12 } = {}) {
  const nrm = canvasTex(512, 512, (g, w, h) => { const img = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = 1.5; const f = (a, b) => fbm(a / 40, b / 40, 5) + 0.4 * fbm(a / 13, b / 13, 3); const dx = f(x + e, y) - f(x - e, y), dy = f(x, y + e) - f(x, y - e); const i = (y * w + x) * 4; img.data[i] = 128 + dx * 160; img.data[i + 1] = 128 + dy * 160; img.data[i + 2] = 255; img.data[i + 3] = 255; } g.putImageData(img, 0, 0); }, false);
  nrm.wrapS = nrm.wrapT = THREE.RepeatWrapping; nrm.repeat.set(size / 18, size / 18);
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: 0.0, normalMap: nrm, normalScale: new THREE.Vector2(0.6, 0.6), clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.0 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat); m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
  m.userData.update = (t) => { nrm.offset.set(t * 0.006, t * 0.004); };
  return m;
}

// ------------------------------------------------------------ Madeira: island with terraced town (Funchal amphitheatre)
export function islandHeight(x, z) {
  // Mountain rising behind the bay (north = -z), coast at z ≈ 0
  const d = -z; // distance inland
  if (d < -40) return -8;
  const base = Math.max(0, d) * 0.3 + Math.pow(Math.max(0, d) / 420, 2) * 260;
  const ridges = fbm(x / 160, z / 160, 5) * 40 * smooth(20, 200, d) + fbm(x / 40, z / 40, 3) * 8 * smooth(0, 60, d);
  const bay = -Math.exp(-(x * x) / (2 * 380 * 380)) * 18 * smooth(0, 200, d); // amphitheatre around the bay
  const cliff = d < 0 ? d * 0.8 : 0;
  return base + ridges + bay + cliff;
}
export function createIsland(seed = 5) {
  const g = new THREE.Group();
  const SZ = 1800, N = 260;
  const geo = new THREE.PlaneGeometry(SZ, SZ * 0.6, N, Math.round(N * 0.6)); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -SZ * 0.3 + 30);
  const p = geo.attributes.position; const col = [];
  const cA = new THREE.Color('#3f5a2c'), cB = new THREE.Color('#5b6e36'), cRock = new THREE.Color('#6a5a4a'), cSand = new THREE.Color('#8a7a62'), cTown = new THREE.Color('#b8a58e');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i); const y = islandHeight(x, z); p.setY(i, y);
    const d = -z; const n = fbm(x / 30, z / 30, 3);
    let c = cA.clone().lerp(cB, clamp01(0.5 + n));
    const town = smooth(380, 100, Math.abs(x)) * smooth(230, 40, d) * smooth(-10, 20, d);
    c.lerp(cTown, town * 0.55);
    if (y > 260) c.lerp(cRock, smooth(260, 420, y));
    if (d < 12) c.lerp(cSand, smooth(12, 0, d));
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const terrain = M(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), false, true); g.add(terrain);
  // houses: white walls + terracotta roofs, densely packed in the amphitheatre
  const R = rng(seed);
  const wallGeo = new THREE.BoxGeometry(1, 1, 1); wallGeo.translate(0, 0.5, 0);
  const roofGeo = new THREE.ConeGeometry(0.75, 0.45, 4, 1); roofGeo.rotateY(Math.PI / 4); roofGeo.translate(0, 1.2, 0);
  const COUNT = 1700;
  const walls = new THREE.InstancedMesh(wallGeo, new THREE.MeshStandardMaterial({ roughness: 0.85 }), COUNT);
  const roofs = new THREE.InstancedMesh(roofGeo, new THREE.MeshStandardMaterial({ color: '#a4482e', roughness: 0.8 }), COUNT);
  const wins = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffd39a', toneMapped: false }), COUNT);
  walls.castShadow = roofs.castShadow = true; walls.receiveShadow = roofs.receiveShadow = true;
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), pos = new THREE.Vector3(), c = new THREE.Color();
  const wallCols = ['#f1ece2', '#efe6d4', '#f3efe8', '#e9d9bf', '#f0e0c8', '#e6e2da', '#f4d9b3'];
  let k = 0; const winData = [];
  for (let i = 0; i < COUNT * 3 && k < COUNT; i++) {
    const x = (R() - 0.5) * 800; const d = 8 + Math.pow(R(), 1.5) * 220; const z = -d;
    const dens = smooth(380, 100, Math.abs(x)) * smooth(230, 30, d);
    if (R() > dens) continue;
    const y = islandHeight(x, z);
    const w = 4 + R() * 4, h = 4 + R() * (d < 60 ? 8 : 4), dd = 4 + R() * 4;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), (R() - 0.5) * 0.5); pos.set(x, y - 1.5, z); s.set(w, h, dd);
    mtx.compose(pos, q, s); walls.setMatrixAt(k, mtx); walls.setColorAt(k, c.set(wallCols[Math.floor(R() * wallCols.length)]));
    s.set(w * 0.97, Math.max(3, w * 0.35) / 0.45 * 0.45, dd * 0.97); const rp = pos.clone(); rp.y += h - 1.2 * s.y + 0.0; mtx.compose(rp, q, new THREE.Vector3(w * 0.98, w * 0.5, dd * 0.98));
    mtx.compose(new THREE.Vector3(x, y - 1.5 + h - w * 0.5 * 1.2 + w * 0.5 * 0.0, z), q, new THREE.Vector3(w * 0.98, w * 0.5, dd * 0.98)); roofs.setMatrixAt(k, mtx);
    roofs.setColorAt(k, c.set('#a4482e').offsetHSL((R() - 0.5) * 0.03, 0, (R() - 0.5) * 0.12));
    winData.push([x, y - 1.5, z, w, h, dd, q.clone()]);
    k++;
  }
  walls.count = roofs.count = k; walls.instanceColor.needsUpdate = true; roofs.instanceColor.needsUpdate = true;
  // windows (light up at dusk): one per house on the front facing the sea
  let wk = 0;
  for (const [x, y, z, w, h, dd, qq] of winData) { if (R() > 0.6) continue; const off = new THREE.Vector3((R() - 0.5) * w * 0.5, h * (0.3 + R() * 0.5), dd / 2 + 0.05).applyQuaternion(qq); mtx.compose(new THREE.Vector3(x, y, z).add(off), qq, new THREE.Vector3(1.2, 1.5, 1)); wins.setMatrixAt(wk++, mtx); }
  wins.count = wk; wins.material.transparent = true; wins.material.opacity = 0;
  g.add(walls, roofs, wins);
  // vegetation (dark cypress/palm dots)
  const treeGeo = new THREE.ConeGeometry(2.4, 9, 6); treeGeo.translate(0, 4.5, 0);
  const trees = new THREE.InstancedMesh(treeGeo, new THREE.MeshStandardMaterial({ color: '#2c4422', roughness: 1 }), 2500); let tk = 0;
  for (let i = 0; i < 9000 && tk < 2500; i++) { const x = (R() - 0.5) * 1400, d = 10 + R() * 500, z = -d; if (R() < smooth(420, 100, Math.abs(x)) * smooth(320, 40, d) * 0.6) continue; mtx.compose(new THREE.Vector3(x, islandHeight(x, z) - 0.5, z), q.identity(), s.setScalar(0.7 + R() * 1.2)); trees.setMatrixAt(tk++, mtx); }
  trees.count = tk; trees.castShadow = true; g.add(trees); g.userData.trees = trees;
  g.userData.setWindows = (k) => { wins.material.opacity = k; };
  return g;
}

// ------------------------------------------------------------ Street (narrow, sloped, cobblestones)
export function createStreet({ length = 60, width = 4.2, slope = 0.12, seed = 9, openFrom = 1e9 } = {}) {
  const g = new THREE.Group(); const R = rng(seed);
  const cob = canvasTex(1024, 1024, (x, w, h) => {
    x.fillStyle = '#5b544c'; x.fillRect(0, 0, w, h); const r = rng(4);
    for (let j = 0; j < 40; j++) for (let i = 0; i < 40; i++) { const cx = i * 26 + (j % 2) * 13 + r() * 4, cy = j * 26 + r() * 4; const l = 70 + r() * 50; x.fillStyle = `rgb(${l + 10},${l + 4},${l - 6})`; x.beginPath(); x.ellipse(cx, cy, 11 + r() * 2, 10 + r() * 2, r(), 0, Math.PI * 2); x.fill(); x.fillStyle = 'rgba(255,255,255,0.08)'; x.beginPath(); x.ellipse(cx - 3, cy - 3, 5, 4, 0, 0, Math.PI * 2); x.fill(); }
  });
  cob.wrapS = cob.wrapT = THREE.RepeatWrapping; cob.repeat.set(width / 2.5, length / 2.5);
  const yAt = (z) => -z * slope; g.userData.yAt = yAt;
  const ground = M(new THREE.PlaneGeometry(width, length, 1, 40), std('#ffffff', 0.85, { map: cob }), false, true);
  ground.rotation.x = -Math.PI / 2 + Math.atan(slope); ground.position.set(0, 0, 0); g.add(ground);
  // facades on both sides
  const wallCols = ['#efe5d2', '#e8c9a0', '#f2ede4', '#d9b48c', '#e9dccb', '#f1d7b0', '#cfd7c9'];
  const winTex = canvasTex(256, 512, (x, w, h) => { x.fillStyle = '#20262b'; x.fillRect(0, 0, w, h); x.fillStyle = '#2f5d48'; x.fillRect(0, 0, 60, h); x.fillRect(w - 60, 0, 60, h); x.fillStyle = 'rgba(0,0,0,0.3)'; for (let i = 0; i < 12; i++) { x.fillRect(4, i * 42 + 6, 52, 6); x.fillRect(w - 56, i * 42 + 6, 52, 6); } x.strokeStyle = '#e8e2d6'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); });
  const winMat = std('#ffffff', 0.5, { map: winTex }); const winLit = new THREE.MeshStandardMaterial({ color: '#2a2216', emissive: '#ffb860', emissiveIntensity: 0, roughness: 0.4 });
  g.userData.litWindows = [];
  for (const sd of [-1, 1]) {
    let z = Math.min(length / 2, openFrom);
    while (z > -length / 2) {
      const w = 4 + R() * 4; const h = 6 + R() * 5; const zc = z - w / 2; const yb = yAt(zc) - 2;
      const wallMat = std(wallCols[Math.floor(R() * wallCols.length)], 0.9, { map: makeNoiseTexture({ seed: Math.floor(R() * 100), size: 128, base: '#ffffff', var: 26, scaleX: 3, scaleY: 3 }) });
      const b = M(new THREE.BoxGeometry(3, h + 4, w), wallMat); b.position.set(sd * (width / 2 + 1.5), yb + (h + 4) / 2, zc); g.add(b);
      // roof edge
      const eave = M(new THREE.BoxGeometry(0.6, 0.25, w), std('#9c4a30', 0.8)); eave.position.set(sd * (width / 2 + 0.2), yb + h + 4, zc); g.add(eave);
      // windows and door
      for (let fl = 0; fl < 2; fl++) for (let wi = 0; wi < Math.max(1, Math.floor(w / 2.6)); wi++) {
        const lit = R() < 0.35; const wm = M(new THREE.PlaneGeometry(1.0, 1.6), lit ? winLit.clone() : winMat, false, false);
        wm.position.set(sd * (width / 2 + 0.01), yb + 2 + 2.2 + fl * 2.6, zc - w / 2 + 1.3 + wi * 2.6); wm.rotation.y = -sd * Math.PI / 2; g.add(wm); if (lit) g.userData.litWindows.push(wm);
        if (fl === 1 && R() < 0.4) { const bal = M(new THREE.BoxGeometry(0.5, 0.08, 1.4), std('#2d2d2d', 0.5)); bal.position.set(sd * (width / 2 - 0.25), yb + 2 + 2.2 + 2.6 - 0.85, wm.position.z); g.add(bal); const rail = M(new THREE.BoxGeometry(0.04, 0.6, 1.4), std('#1f1f1f', 0.4)); rail.position.set(sd * (width / 2 - 0.5), bal.position.y + 0.3, wm.position.z); g.add(rail); }
      }
      z -= w;
    }
  }
  if (openFrom < length / 2) { const par = M(new THREE.BoxGeometry(width + 6, 0.9, 0.35), std('#e6dccb', 0.9)); par.position.set(0, yAt(openFrom + 2) + 0.45, openFrom + 2); g.add(par); }
  // street lamps (light up at dusk)
  g.userData.lamps = [];
  for (let z = Math.min(length / 2, openFrom) - 4; z > -length / 2; z -= 12) {
    const sd = (Math.round(z) % 2) ? 1 : -1; const y = yAt(z);
    const arm = M(new THREE.BoxGeometry(0.7, 0.06, 0.06), std('#1b1b1b', 0.4)); arm.position.set(sd * (width / 2 - 0.35), y + 4.2, z); g.add(arm);
    const lampG = M(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshStandardMaterial({ color: '#332211', emissive: '#ffb45a', emissiveIntensity: 0 })); lampG.position.set(sd * (width / 2 - 0.7), y + 4.05, z); g.add(lampG);
    const pl = new THREE.PointLight('#ffb05a', 0, 14, 1.6); pl.position.copy(lampG.position).add(new THREE.Vector3(0, -0.2, 0)); g.add(pl);
    const glow = glowSprite('#ffbe70', 1.6, 0); glow.position.copy(lampG.position); g.add(glow);
    g.userData.lamps.push({ lampG, pl, glow });
  }
  g.userData.setDusk = (k) => { g.userData.lamps.forEach(({ lampG, pl, glow }) => { lampG.material.emissiveIntensity = 4 * k; pl.intensity = 18 * k; glow.material.opacity = 0.8 * k; }); g.userData.litWindows.forEach((w) => { w.material.emissiveIntensity = 1.4 * k; }); };
  return g;
}

// ------------------------------------------------------------ Interior (room with window)
export function createRoom({ w = 4.2, d = 4.6, h = 2.7, wall = '#d8c8ac', floor = 'wood', window = true, winX = 0.4, skyColor = '#ffd9a8', tiles = false } = {}) {
  const g = new THREE.Group();
  const floorTex = floor === 'wood'
    ? canvasTex(512, 512, (x, W, H) => { const r = rng(3); for (let i = 0; i < 8; i++) { const l = 95 + r() * 30; x.fillStyle = `rgb(${l + 40},${l + 12},${l - 18})`; x.fillRect(0, i * 64, W, 64); x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, i * 64, W, 3); for (let k = 0; k < 60; k++) { x.fillStyle = `rgba(60,30,10,${r() * 0.15})`; x.fillRect(r() * W, i * 64 + r() * 60, 30 + r() * 90, 2); } } })
    : canvasTex(512, 512, (x, W, H) => { x.fillStyle = '#d9dcdc'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(80,90,90,0.35)'; x.lineWidth = 3; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, H); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(W, i * 64); x.stroke(); } });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(w / 2, d / 2);
  const fl = M(new THREE.PlaneGeometry(w, d), std('#ffffff', floor === 'wood' ? 0.55 : 0.35, { map: floorTex }), false, true); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const wallTex = makeNoiseTexture({ seed: 12, size: 256, base: '#ffffff', var: 14, scaleX: 4, scaleY: 4 });
  const wm = std(wall, 0.92, { map: wallTex });
  const back = M(new THREE.PlaneGeometry(w, h), wm, false, true); back.position.set(0, h / 2, -d / 2); g.add(back);
  const left = M(new THREE.PlaneGeometry(d, h), wm, false, true); left.position.set(-w / 2, h / 2, 0); left.rotation.y = Math.PI / 2; g.add(left);
  const ceil = M(new THREE.PlaneGeometry(w, d), std('#e9e2d6', 0.95), false, true); ceil.rotation.x = Math.PI / 2; ceil.position.y = h; g.add(ceil);
  const front = M(new THREE.PlaneGeometry(w, h), wm, false, true); front.position.set(0, h / 2, d / 2); front.rotation.y = Math.PI; g.add(front);
  // right wall with window opening (4 pieces) + outside light plane
  const wx = winX * d, ww = 1.3, wh = 1.4, wy = 1.0;
  const rw = (zc, yc, zl, yl) => { const p = M(new THREE.PlaneGeometry(zl, yl), wm, false, true); p.position.set(w / 2, yc, zc); p.rotation.y = -Math.PI / 2; g.add(p); };
  if (window) {
    rw((-d / 2 + (wx - ww / 2)) / 2 - (0) , h / 2, (wx - ww / 2) + d / 2, h); // segment before window
    const z1 = wx + ww / 2; rw((z1 + d / 2) / 2, h / 2, d / 2 - z1, h);
    rw(wx, wy / 2, ww, wy); rw(wx, (wy + wh + h) / 2, ww, h - wy - wh);
    const outside = new THREE.Mesh(new THREE.PlaneGeometry(ww * 3, wh * 3), new THREE.MeshBasicMaterial({ color: skyColor, toneMapped: true })); outside.position.set(w / 2 + 1.2, wy + wh / 2, wx); outside.rotation.y = -Math.PI / 2; g.add(outside);
    const frame = M(new THREE.BoxGeometry(0.08, wh + 0.1, 0.06), std('#e8e2d2', 0.6)); frame.position.set(w / 2, wy + wh / 2, wx); g.add(frame);
    const frameH = M(new THREE.BoxGeometry(0.08, 0.06, ww), std('#e8e2d2', 0.6)); frameH.position.set(w / 2, wy + wh * 0.62, wx); g.add(frameH);
    g.userData.outside = outside; g.userData.window = new THREE.Vector3(w / 2, wy + wh / 2, wx);
  } else rw(0, h / 2, d, h);
  // skirting board
  const sk = M(new THREE.BoxGeometry(w, 0.1, 0.03), std('#5a4434', 0.6)); sk.position.set(0, 0.05, -d / 2 + 0.015); g.add(sk);
  return g;
}

export const furniture = {
  bed({ w = 0.95, l = 1.95, sheet = '#e9e3d6', blanket = '#6d7c8e', frame = '#5a3e2b', hospital = false } = {}) {
    const g = new THREE.Group();
    const fr = M(new THREE.BoxGeometry(w + 0.06, 0.32, l + 0.06), std(hospital ? '#c9cfd3' : frame, hospital ? 0.4 : 0.7, hospital ? { metalness: 0.5 } : {})); fr.position.y = 0.26; g.add(fr);
    const mat = M(new THREE.BoxGeometry(w, 0.18, l), std(sheet, 0.95)); mat.position.y = 0.5; g.add(mat);
    const pil = M(new THREE.CapsuleGeometry(0.11, w * 0.6, 6, 12), std('#f3efe8', 0.95)); pil.rotation.z = Math.PI / 2; pil.scale.set(1, 1, 0.55); pil.position.set(0, 0.64, -l / 2 + 0.25); g.add(pil);
    const bl = M(new THREE.BoxGeometry(w + 0.04, 0.06, l * 0.62), std(blanket, 0.95)); bl.position.set(0, 0.61, l * 0.17); g.add(bl);
    const hb = M(new THREE.BoxGeometry(w + 0.06, hospital ? 0.5 : 0.7, 0.05), std(hospital ? '#c9cfd3' : frame, 0.6)); hb.position.set(0, hospital ? 0.75 : 0.62, -l / 2 - 0.02); g.add(hb);
    if (hospital) for (const sd of [-1, 1]) { const rail = M(new THREE.BoxGeometry(0.03, 0.22, l * 0.5), std('#b8c0c6', 0.3, { metalness: 0.8 })); rail.position.set(sd * (w / 2 + 0.03), 0.72, 0); g.add(rail); }
    return g;
  },
  table({ w = 1.1, d = 0.7, h = 0.76, color = '#6b4a33' } = {}) {
    const g = new THREE.Group(); const top = M(new THREE.BoxGeometry(w, 0.05, d), std(color, 0.6)); top.position.y = h; g.add(top);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = M(new THREE.BoxGeometry(0.05, h, 0.05), std(color, 0.6)); l.position.set(x * (w / 2 - 0.05), h / 2, z * (d / 2 - 0.05)); g.add(l); }
    return g;
  },
  chair({ color = '#5d4030' } = {}) {
    const g = new THREE.Group(); const seat = M(new THREE.BoxGeometry(0.44, 0.04, 0.42), std(color, 0.6)); seat.position.y = 0.45; g.add(seat);
    const back = M(new THREE.BoxGeometry(0.44, 0.45, 0.04), std(color, 0.6)); back.position.set(0, 0.7, -0.2); g.add(back);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = M(new THREE.BoxGeometry(0.035, 0.45, 0.035), std(color, 0.6)); l.position.set(x * 0.19, 0.225, z * 0.18); g.add(l); }
    return g;
  },
  stove() {
    const g = new THREE.Group(); const b = M(new THREE.BoxGeometry(0.7, 0.85, 0.6), std('#e4e0d8', 0.4)); b.position.y = 0.425; g.add(b);
    const top = M(new THREE.BoxGeometry(0.7, 0.02, 0.6), std('#2a2a2a', 0.3)); top.position.y = 0.86; g.add(top);
    const pot = M(new THREE.CylinderGeometry(0.15, 0.13, 0.18, 20), std('#8f9498', 0.3, { metalness: 0.8 })); pot.position.set(-0.13, 0.96, 0.02); g.add(pot);
    const flame = glowSprite('#7fb0ff', 0.25, 0.8); flame.position.set(-0.13, 0.87, 0.02); g.add(flame);
    g.userData.pot = pot; return g;
  },
  monitor() { // ECG monitor with animated trace
    const g = new THREE.Group(); const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const box = M(new THREE.BoxGeometry(0.5, 0.36, 0.14), std('#2c3136', 0.5)); g.add(box);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.28), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.z = 0.071; g.add(scr);
    const glow = new THREE.PointLight('#4dff9a', 0.6, 2.5); glow.position.z = 0.3; g.add(glow);
    g.userData.update = (t, bpm = 160) => {
      const x = cv.getContext('2d'); x.fillStyle = '#04110b'; x.fillRect(0, 0, 512, 320);
      x.strokeStyle = 'rgba(40,120,80,0.25)'; x.lineWidth = 1; for (let i = 0; i < 512; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 320); x.stroke(); } for (let i = 0; i < 320; i += 32) { x.beginPath(); x.moveTo(0, i); x.lineTo(512, i); x.stroke(); }
      const beat = 60 / bpm; const sweep = (t % 3) / 3 * 512;
      x.strokeStyle = '#3dff8f'; x.lineWidth = 4; x.shadowColor = '#3dff8f'; x.shadowBlur = 12; x.beginPath();
      for (let px = 0; px < 512; px += 2) { const tt = t - (sweep - px) / 512 * 3 - (px > sweep ? 3 : 0); const ph = ((tt % beat) + beat) % beat / beat; let y = 170; if (ph > 0.3 && ph < 0.34) y -= 15; if (ph > 0.4 && ph < 0.43) y += 20; if (ph > 0.43 && ph < 0.47) y -= 120; if (ph > 0.47 && ph < 0.5) y += 35; if (ph > 0.6 && ph < 0.7) y -= 18 * Math.sin((ph - 0.6) / 0.1 * Math.PI); if (px > sweep - 6 && px < sweep + 20) continue; x.lineTo(px, y); }
      x.stroke(); x.shadowBlur = 0;
      x.fillStyle = '#3dff8f'; x.font = 'bold 64px Montserrat'; x.fillText(String(bpm), 380, 70); x.font = 'bold 24px Montserrat'; x.fillText('BPM', 400, 100);
      tex.needsUpdate = true;
    };
    return g;
  },
  crib() { const g = new THREE.Group(); const c = std('#e9e1d0', 0.6); const base = M(new THREE.BoxGeometry(0.7, 0.05, 1.1), c); base.position.y = 0.45; g.add(base); for (let i = 0; i <= 10; i++) for (const sd of [-1, 1]) { const b = M(new THREE.CylinderGeometry(0.012, 0.012, 0.5), c); b.position.set(sd * 0.35, 0.7, -0.55 + i * 0.11); g.add(b); } return g; },
  lamp(color = '#ffcf8a') { const g = new THREE.Group(); const b = M(new THREE.CylinderGeometry(0.06, 0.1, 0.35, 12), std('#7b5a3c', 0.5)); b.position.y = 0.17; g.add(b); const sh = M(new THREE.CylinderGeometry(0.12, 0.2, 0.22, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#f2e1c0', emissive: color, emissiveIntensity: 0.6, side: THREE.DoubleSide })); sh.position.y = 0.45; g.add(sh); const l = new THREE.PointLight(color, 4, 6, 1.6); l.position.y = 0.45; l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.002; g.add(l); g.userData.light = l; g.userData.shade = sh; return g; },
};

// ------------------------------------------------------------ Pitch
export function pitchTexture({ worn = 0, lines = true } = {}) {
  return canvasTex(2048, 1328, (x, W, H) => {
    const r = rng(8);
    for (let i = 0; i < 18; i++) { const l = i % 2 ? 1 : 0.9; x.fillStyle = `rgb(${Math.round(52 * l)},${Math.round(112 * l)},${Math.round(44 * l)})`; x.fillRect(i * W / 18, 0, W / 18 + 1, H); }
    const img = x.getImageData(0, 0, W, H); const d = img.data;
    for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 22; d[i] += n; d[i + 1] += n * 1.2; d[i + 2] += n * 0.6; }
    x.putImageData(img, 0, 0);
    if (worn) { for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(120,96,60,${r() * 0.35 * worn})`; const px = W / 2 + (r() - 0.5) * W * 0.8, py = H / 2 + (r() - 0.5) * H * 0.5; x.beginPath(); x.ellipse(px, py, 20 + r() * 80, 10 + r() * 40, r() * 3, 0, Math.PI * 2); x.fill(); } }
    if (!lines) return;
    const s = W / 105; x.strokeStyle = 'rgba(245,245,240,0.92)'; x.lineWidth = 0.12 * s;
    x.strokeRect(0.5 * s, 0.5 * s, W - s, H - s); x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, H); x.stroke();
    x.beginPath(); x.arc(W / 2, H / 2, 9.15 * s, 0, Math.PI * 2); x.stroke();
    for (const sd of [0, 1]) { const x0 = sd ? W - 0.5 * s - 16.5 * s : 0.5 * s; x.strokeRect(x0, H / 2 - 20.16 * s, 16.5 * s, 40.32 * s); const x1 = sd ? W - 0.5 * s - 5.5 * s : 0.5 * s; x.strokeRect(x1, H / 2 - 9.16 * s, 5.5 * s, 18.32 * s); }
  });
}
export function createGoal(color = '#f4f4f4') {
  const g = new THREE.Group(); const m = std(color, 0.35);
  const pL = M(new THREE.CylinderGeometry(0.06, 0.06, 2.44, 10), m); pL.position.set(-3.66, 1.22, 0); g.add(pL);
  const pR = pL.clone(); pR.position.x = 3.66; g.add(pR);
  const bar = M(new THREE.CylinderGeometry(0.06, 0.06, 7.32, 10), m); bar.rotation.z = Math.PI / 2; bar.position.y = 2.44; g.add(bar);
  const netTex = canvasTex(256, 256, (x) => { x.strokeStyle = 'rgba(255,255,255,0.75)'; x.lineWidth = 2; for (let i = 0; i < 256; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); } });
  netTex.wrapS = netTex.wrapT = THREE.RepeatWrapping; netTex.repeat.set(6, 2);
  const net = new THREE.Mesh(new THREE.BoxGeometry(7.32, 2.44, 2, 1, 1, 1), new THREE.MeshStandardMaterial({ map: netTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 1 })); net.position.set(0, 1.22, -1); g.add(net);
  return g;
}

// Small local pitch (dirt/grass, fence, hills) – for childhood and dawn training
export function createLocalPitch({ dusty = true } = {}) {
  const g = new THREE.Group();
  const tex = pitchTexture({ worn: dusty ? 1 : 0.3 }); const p = M(new THREE.PlaneGeometry(60, 38), std('#ffffff', 0.95, { map: tex }), false, true); p.rotation.x = -Math.PI / 2; g.add(p);
  const around = M(new THREE.PlaneGeometry(400, 400), std(dusty ? '#8c7a5c' : '#4d6b3a', 1), false, true); around.rotation.x = -Math.PI / 2; around.position.y = -0.02; g.add(around);
  const goal = createGoal(); goal.position.set(0, 0, -19); goal.scale.setScalar(0.75); g.add(goal);
  // fence
  const fm = std('#3b4a3f', 0.6, { metalness: 0.4 });
  for (let x = -32; x <= 32; x += 4) { const post = M(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), fm); post.position.set(x, 1.3, -23); g.add(post); }
  const meshTex = canvasTex(128, 128, (x) => { x.strokeStyle = 'rgba(70,80,75,0.8)'; x.lineWidth = 2; for (let i = -128; i < 256; i += 12) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.stroke(); x.beginPath(); x.moveTo(i + 128, 0); x.lineTo(i, 128); x.stroke(); } });
  meshTex.wrapS = meshTex.wrapT = THREE.RepeatWrapping; meshTex.repeat.set(30, 1.2);
  const fence = new THREE.Mesh(new THREE.PlaneGeometry(64, 2.6), new THREE.MeshStandardMaterial({ map: meshTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })); fence.position.set(0, 1.3, -23); g.add(fence);
  return g;
}

// ------------------------------------------------------------ Stadium
export function createStadium({ crowdSeed = 3, roofLights = true, colors = ['#c8102e', '#ffffff', '#1b1b1b'] } = {}) {
  const g = new THREE.Group(); const R = rng(crowdSeed);
  const pitch = M(new THREE.PlaneGeometry(105, 68), std('#ffffff', 0.9, { map: pitchTexture() }), false, true); pitch.rotation.x = -Math.PI / 2; g.add(pitch);
  const apron = M(new THREE.PlaneGeometry(135, 96), std('#2f5a2a', 0.95), false, true); apron.rotation.x = -Math.PI / 2; apron.position.y = -0.01; g.add(apron);
  for (const sd of [-1, 1]) { const goal = createGoal(); goal.position.set(sd * 52.5, 0, 0); goal.rotation.y = -sd * Math.PI / 2; g.add(goal); }
  // advertising boards (LED, abstract stripes – no brands)
  const ledTex = canvasTex(2048, 64, (x, W, H) => { const gr = x.createLinearGradient(0, 0, W, 0); for (let i = 0; i <= 10; i++) gr.addColorStop(i / 10, i % 2 ? '#0d2a5a' : '#12306b'); x.fillStyle = gr; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 40; i++) x.fillRect(i * 52 + 10, 26, 30, 10); });
  ledTex.wrapS = THREE.RepeatWrapping; ledTex.repeat.set(4, 1);
  const boardMat = new THREE.MeshStandardMaterial({ map: ledTex, emissive: '#ffffff', emissiveMap: ledTex, emissiveIntensity: 0.6, roughness: 0.4 });
  for (const [w, x, z, ry] of [[110, 0, -37.5, 0], [110, 0, 37.5, Math.PI], [70, -56.5, 0, Math.PI / 2], [70, 56.5, 0, -Math.PI / 2]]) { const b = M(new THREE.BoxGeometry(w, 0.9, 0.1), boardMat); b.position.set(x, 0.45, z); b.rotation.y = ry; g.add(b); }
  // Stands: stepped oval bowl with crowd texture
  const crowdTex = canvasTex(2048, 512, (x, W, H) => {
    x.fillStyle = '#121214'; x.fillRect(0, 0, W, H);
    for (let row = 0; row < 32; row++) for (let i = 0; i < 256; i++) {
      if (R() < 0.08) continue; const cx = i * 8 + R() * 3, cy = row * 16 + 4;
      const pal = R() < 0.55 ? colors[Math.floor(R() * colors.length)] : ['#2a2d33', '#4a4038', '#d9d0c0', '#6d6f75', '#8a2b2b'][Math.floor(R() * 5)];
      x.fillStyle = pal; x.fillRect(cx, cy + 4, 6, 9); x.fillStyle = ['#e0b896', '#c89470', '#8a5c40', '#f0cfb0'][Math.floor(R() * 4)]; x.fillRect(cx + 1, cy, 4, 4);
    }
  });
  crowdTex.wrapS = THREE.RepeatWrapping; crowdTex.repeat.set(10, 1);
  const standMat = new THREE.MeshStandardMaterial({ map: crowdTex, roughness: 0.95, emissive: '#ffffff', emissiveMap: crowdTex, emissiveIntensity: 0.05 });
  const ring = (rx, rz, y0, y1, w0) => { // tier surface from (rx,rz,y0) outward to (rx+w0, y1)
    const pts = []; const N = 160; const pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; const c = Math.cos(a), s = Math.sin(a); const sq = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.45);
      const x0 = sq(c) * rx, z0 = sq(s) * rz, x1 = sq(c) * (rx + w0), z1 = sq(s) * (rz + w0 * 0.85);
      pos.push(x0, y0, z0, x1, y1, z1); uv.push(i / N, 0, i / N, 1); }
    for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    return M(geo, standMat, false, true);
  };
  g.add(ring(60, 42, 0.9, 16, 22)); g.add(ring(83, 61, 18.5, 34, 20));
  const fascia = M(new THREE.CylinderGeometry(1, 1, 2.4, 160, 1, true), std('#1d2025', 0.5, { side: THREE.DoubleSide })); fascia.scale.set(82.5, 1, 60.5); fascia.position.y = 17.3; g.add(fascia);
  // roof with floodlight bands
  const roof = M(new THREE.CylinderGeometry(1, 1, 0.8, 160, 1, true), std('#2a2e35', 0.6, { side: THREE.DoubleSide })); roof.scale.set(104, 1, 80); roof.position.y = 38; g.add(roof);
  const lightTex = canvasTex(1024, 32, (x, W, H) => { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); for (let i = 0; i < 64; i++) { x.fillStyle = '#fff'; x.fillRect(i * 16 + 2, 6, 11, 20); } });
  lightTex.wrapS = THREE.RepeatWrapping; lightTex.repeat.set(10, 1);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1.2, 160, 1, true), new THREE.MeshBasicMaterial({ map: lightTex, color: new THREE.Color(6, 6, 5.5), transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  band.scale.set(98, 1, 75); band.position.y = 37.2; g.add(band);
  const glows = [];
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; const sp = glowSprite('#fff4e0', 14, 0.55); sp.position.set(Math.cos(a) * 97, 37, Math.sin(a) * 74); g.add(sp); glows.push(sp); }
  // camera flashes in the crowd
  const flashN = 260; const fpos = new Float32Array(flashN * 3); const fdata = [];
  for (let i = 0; i < flashN; i++) { const a = R() * Math.PI * 2, tier = R(); const sq = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.45); const r0 = tier < 0.6 ? 62 + R() * 18 : 85 + R() * 16; fpos.set([sq(Math.cos(a)) * r0, tier < 0.6 ? 2 + (r0 - 60) * 0.68 : 19 + (r0 - 83) * 0.75, sq(Math.sin(a)) * r0 * 0.72], i * 3); fdata.push(R() * 10, 0.6 + R() * 2); }
  const fgeo = new THREE.BufferGeometry(); fgeo.setAttribute('position', new THREE.BufferAttribute(fpos, 3)); const fsize = new Float32Array(flashN); fgeo.setAttribute('size', new THREE.BufferAttribute(fsize, 1));
  const fmat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uMap: { value: glowTexture() } },
    vertexShader: 'attribute float size; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); gl_PointSize = size * 900.0 / -mv.z; gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform sampler2D uMap; void main(){ vec4 c = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(vec3(1.0,0.97,0.92)*c.a*2.0, c.a); }' });
  const flashes = new THREE.Points(fgeo, fmat); flashes.frustumCulled = false; g.add(flashes);
  // light haze (volume impression)
  const hazeTex = glowTexture('rgba(255,250,240,1)', 'rgba(255,250,240,0)');
  for (let i = 0; i < 6; i++) { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: hazeTex, transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending })); h.scale.set(140, 60, 1); h.position.set((i - 2.5) * 30, 25, -40 + (i % 2) * 80); g.add(h); }
  g.userData.update = (t, rate = 1) => { for (let i = 0; i < flashN; i++) { const ph = fdata[i * 2], fr = fdata[i * 2 + 1] * rate; const v = Math.max(0, Math.sin((t + ph) * fr * 3.1) ) ; fsize[i] = Math.pow(v, 40) * 2.2 * (rate > 0 ? 1 : 0); } fgeo.attributes.size.needsUpdate = true; };
  g.userData.boardMat = boardMat; g.userData.standMat = standMat;
  return g;
}

export function stadiumLights(scene) {
  const L = addLights(scene, { hemi: ['#9fb4d8', '#1a2a1a', 0.45], key: { color: '#fff3e2', int: 2.3, pos: new THREE.Vector3(30, 60, 25), range: 30, far: 200, map: 2048 }, rim: { color: '#cfe0ff', int: 1.6, pos: new THREE.Vector3(-40, 45, -50) }, fill: { color: '#ffe8cc', int: 0.5, pos: new THREE.Vector3(-20, 30, 40) } });
  return L;
}

// Players' tunnel: concrete corridor, ceiling lights, pitch glow at the end
export function createTunnel({ len = 30, w = 3.6, h = 3.0 } = {}) {
  const g = new THREE.Group();
  const conc = makeNoiseTexture({ seed: 31, size: 256, base: '#ffffff', var: 22, scaleX: 6, scaleY: 6 }); conc.repeat.set(len / 4, 1);
  const wm = std('#6f7378', 0.8, { map: conc });
  const fl = M(new THREE.PlaneGeometry(w, len), std('#2f3236', 0.35, { metalness: 0.2 }), false, true); fl.rotation.x = -Math.PI / 2; fl.position.z = -len / 2; g.add(fl);
  for (const sd of [-1, 1]) { const wall = M(new THREE.PlaneGeometry(len, h), wm, false, true); wall.rotation.y = -sd * Math.PI / 2; wall.position.set(sd * w / 2, h / 2, -len / 2); g.add(wall); }
  const ce = M(new THREE.PlaneGeometry(w, len), std('#3a3d42', 0.9), false, true); ce.rotation.x = Math.PI / 2; ce.position.set(0, h, -len / 2); g.add(ce);
  for (let z = -2; z > -len + 2; z -= 4) { const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.6), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3, 2.8), toneMapped: false })); panel.rotation.x = Math.PI / 2; panel.position.set(0, h - 0.01, z); g.add(panel); const pl = new THREE.PointLight('#f2f6ff', 1.5, 7, 1.8); pl.position.set(0, h - 0.3, z); g.add(pl); }
  const end = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.7, 1.5), toneMapped: false })); end.position.set(0, h / 2, -len); g.add(end);
  const endLight = new THREE.PointLight('#e9f2ff', 8, 25, 1.5); endLight.position.set(0, h / 2, -len + 1); g.add(endLight);
  return g;
}

// Locker room: lockers, bench, shirt on a hanger
export function createLocker() {
  const g = createRoom({ w: 6, d: 6, h: 3, wall: '#c9ccd0', floor: 'tiles', window: false });
  const lm = std('#1c2a3a', 0.45, { metalness: 0.3 });
  for (let i = 0; i < 8; i++) { const l = M(new THREE.BoxGeometry(0.62, 2.1, 0.5), lm); l.position.set(-2.2 + i * 0.63, 1.05, -2.74); g.add(l); const line = M(new THREE.BoxGeometry(0.01, 2.0, 0.01), std('#0c121a', 0.5)); line.position.set(-2.2 + i * 0.63 + 0.31, 1.05, -2.48); g.add(line); }
  const bench = M(new THREE.BoxGeometry(5, 0.08, 0.45), std('#8a6a48', 0.5)); bench.position.set(0, 0.45, -2.05); g.add(bench);
  for (const x of [-2.2, 0, 2.2]) { const leg = M(new THREE.BoxGeometry(0.06, 0.45, 0.4), std('#333', 0.5)); leg.position.set(x, 0.22, -2.05); g.add(leg); }
  for (let i = 0; i < 3; i++) { const pl = new THREE.PointLight('#fff1dc', 2.2, 8, 1.5); pl.position.set(-2 + i * 2, 2.8, -0.5); g.add(pl); const lamp = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3, 2.8), toneMapped: false })); lamp.rotation.x = Math.PI / 2; lamp.position.set(-2 + i * 2, 2.99, -0.5); g.add(lamp); }
  return g;
}

// Jersey on a hanger / held up (cloth surface with kit texture)
export function createShirtCloth(kitTex) {
  const g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(0.62, 0.78, 24, 30); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const sl = y > 0.18 ? 1 : 0; let nx = x; if (Math.abs(x) > 0.2 && y < 0.18) nx = Math.sign(x) * (0.2 + (Math.abs(x) - 0.2) * 0.0); p.setX(i, nx); p.setZ(i, 0.012 * Math.sin(y * 18 + x * 6) + 0.02 * (1 - Math.abs(x) / 0.3)); void sl; }
  geo.computeVertexNormals();
  // UV: back of the kit (u 0.35..0.65)
  const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 0.36 + uv.getX(i) * 0.28);
  const cloth = M(geo, new THREE.MeshPhysicalMaterial({ map: kitTex, roughness: 0.65, sheen: 0.6, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide }));
  g.add(cloth);
  // sleeves
  for (const sd of [-1, 1]) { const s = M(new THREE.PlaneGeometry(0.22, 0.2), cloth.material); s.position.set(sd * 0.3, 0.27, 0.01); s.rotation.z = sd * 0.6; g.add(s); }
  return g;
}

// ------------------------------------------------------------ Trophy studio
export function createStudio({ floor = '#0d0e11', fogColor = '#050608' } = {}) {
  const s = new THREE.Scene(); s.background = new THREE.Color(fogColor); s.fog = new THREE.Fog(fogColor, 8, 28);
  const fl = M(new THREE.CircleGeometry(30, 64), new THREE.MeshPhysicalMaterial({ color: floor, roughness: 0.18, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.15 }), false, true); fl.rotation.x = -Math.PI / 2; s.add(fl);
  return s;
}
const goldMat = (envMap) => new THREE.MeshPhysicalMaterial({ color: '#e2b04a', metalness: 1, roughness: 0.18, clearcoat: 0.5, envMap, envMapIntensity: 1.4 });
const silverMat = (envMap) => new THREE.MeshPhysicalMaterial({ color: '#e6e8ea', metalness: 1, roughness: 0.12, envMap, envMapIntensity: 1.4 });
export const trophies = {
  bigEars(envMap) { // generic silver cup with large handles
    const g = new THREE.Group(); const m = silverMat(envMap);
    const prof = [[0.0, 0], [0.13, 0], [0.13, 0.05], [0.09, 0.08], [0.05, 0.12], [0.045, 0.25], [0.06, 0.3], [0.1, 0.34], [0.16, 0.42], [0.2, 0.52], [0.215, 0.6], [0.2, 0.62], [0.0, 0.62]].map(([r, y]) => new THREE.Vector2(r, y));
    g.add(M(new THREE.LatheGeometry(prof, 48), m));
    for (const sd of [-1, 1]) { const h = M(new THREE.TorusGeometry(0.13, 0.016, 10, 32, Math.PI * 1.3), m); h.position.set(sd * 0.22, 0.43, 0); h.rotation.set(0, 0, sd > 0 ? -Math.PI * 0.65 : Math.PI * 0.35); h.scale.set(0.8, 1.25, 1); g.add(h); }
    return g;
  },
  goldenBall(envMap) {
    const g = new THREE.Group(); const m = goldMat(envMap);
    const ball = M(new THREE.SphereGeometry(0.14, 48, 32), m); ball.position.y = 0.34; g.add(ball);
    const prof = [[0, 0], [0.11, 0], [0.11, 0.06], [0.07, 0.09], [0.05, 0.2], [0.07, 0.22], [0, 0.22]].map(([r, y]) => new THREE.Vector2(r, y));
    const base = M(new THREE.LatheGeometry(prof, 40), m); g.add(base);
    // seam lines on the ball (panels)
    const seam = new THREE.MeshPhysicalMaterial({ color: '#8a6420', metalness: 1, roughness: 0.4, envMap });
    for (let i = 0; i < 3; i++) { const r = M(new THREE.TorusGeometry(0.1405, 0.0025, 6, 64), seam); r.position.y = 0.34; r.rotation.set(i * 1.1, i * 0.7, 0); g.add(r); }
    return g;
  },
  euroCup(envMap) { // generic tall silver trophy
    const g = new THREE.Group(); const m = silverMat(envMap);
    const prof = [[0, 0], [0.12, 0], [0.12, 0.08], [0.06, 0.1], [0.05, 0.3], [0.09, 0.45], [0.13, 0.6], [0.14, 0.66], [0.0, 0.66]].map(([r, y]) => new THREE.Vector2(r, y));
    g.add(M(new THREE.LatheGeometry(prof, 48), m));
    for (const sd of [-1, 1]) { const h = M(new THREE.TorusGeometry(0.09, 0.012, 8, 28, Math.PI), m); h.position.set(sd * 0.14, 0.5, 0); h.rotation.z = -sd * Math.PI / 2; h.scale.y = 1.6; g.add(h); }
    return g;
  },
};

// ------------------------------------------------------------ Aeroplane (generic airliner, no airline branding)
export function createPlane() {
  const g = new THREE.Group(); const body = std('#f2f3f5', 0.35, { metalness: 0.2 }); const accent = std('#1f4e8c', 0.4); const dark = std('#2a2f36', 0.4);
  const prof = []; for (let i = 0; i <= 30; i++) { const t = i / 30; const r = t < 0.12 ? Math.sin(t / 0.12 * Math.PI / 2) * 1.9 : t > 0.8 ? lerp(1.9, 0.5, (t - 0.8) / 0.2) : 1.9; prof.push(new THREE.Vector2(Math.max(0.01, r), t * 34)); }
  const fus = M(new THREE.LatheGeometry(prof, 32), body); fus.rotation.x = Math.PI / 2; fus.position.z = 17; g.add(fus);
  const stripe = M(new THREE.CylinderGeometry(1.92, 1.92, 22, 32, 1, true, Math.PI * 0.45, Math.PI * 0.1), accent); stripe.rotation.x = Math.PI / 2; g.add(stripe);
  const wingGeo = new THREE.BoxGeometry(32, 0.35, 5.5); const wp = wingGeo.attributes.position; for (let i = 0; i < wp.count; i++) { const x = wp.getX(i); wp.setZ(i, wp.getZ(i) * (1 - Math.abs(x) / 22) - Math.abs(x) * 0.35); wp.setY(i, wp.getY(i) + Math.abs(x) * 0.06); }
  wingGeo.computeVertexNormals(); const wing = M(wingGeo, body); wing.position.set(0, -0.9, 1); g.add(wing);
  for (const sd of [-1, 1]) { const eng = M(new THREE.CylinderGeometry(0.85, 0.75, 3.6, 20), dark); eng.rotation.x = Math.PI / 2; eng.position.set(sd * 5.8, -1.9, 2.4); g.add(eng); }
  const tail = M(new THREE.BoxGeometry(0.3, 6, 4), accent); tail.position.set(0, 3.2, -14.5); tail.rotation.x = -0.45; g.add(tail);
  const stab = M(new THREE.BoxGeometry(11, 0.25, 2.6), body); stab.position.set(0, 0.6, -15); g.add(stab);
  // windows
  const winTex = canvasTex(1024, 32, (x, W, H) => { x.fillStyle = '#f2f3f5'; x.fillRect(0, 0, W, H); x.fillStyle = '#1b2026'; for (let i = 0; i < 48; i++) x.fillRect(i * 21 + 4, 8, 10, 16); });
  for (const sd of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(24, 0.45), new THREE.MeshStandardMaterial({ map: winTex, roughness: 0.3 })); w.position.set(sd * 1.905, 0.55, 1); w.rotation.y = sd * Math.PI / 2; g.add(w); }
  const blink = glowSprite('#ff3030', 1.5, 1); blink.position.set(-16, -0.5, -1); g.add(blink); const blink2 = glowSprite('#30ff60', 1.5, 1); blink2.position.set(16, -0.5, -1); g.add(blink2);
  g.userData.update = (t) => { const on = (t % 1.2) < 0.12 ? 1 : 0.15; blink.material.opacity = on; blink2.material.opacity = on; };
  return g;
}

// ------------------------------------------------------------ Particles: confetti
export function createConfetti(n = 1400, area = 14, colors = ['#ffd54a', '#ffffff', '#e23a3a', '#ffb000']) {
  const R = rng(17); const geo = new THREE.PlaneGeometry(0.06, 0.035);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.4, metalness: 0.5, emissive: '#ffffff', emissiveIntensity: 0.15 }), n);
  const data = []; const c = new THREE.Color();
  for (let i = 0; i < n; i++) { data.push([(R() - 0.5) * area, R() * 12, (R() - 0.5) * area, R() * 6.28, 0.6 + R() * 0.8, R() * 6.28]); mesh.setColorAt(i, c.set(colors[Math.floor(R() * colors.length)])); }
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
  mesh.userData.update = (t) => { for (let i = 0; i < n; i++) { const [x, y0, z, ph, sp, rp] = data[i]; const y = ((y0 - t * sp) % 12 + 12) % 12; p.set(x + Math.sin(t * 1.3 + ph) * 0.4, y, z + Math.cos(t * 1.1 + ph) * 0.4); e.set(t * 4 + rp, t * 3 + ph, t * 2); q.setFromEuler(e); m.compose(p, q, s); mesh.setMatrixAt(i, m); } mesh.instanceMatrix.needsUpdate = true; };
  mesh.frustumCulled = false; return mesh;
}

// Fireworks bursts (points with additive blending)
export function createFireworks(n = 6, seed = 4) {
  const R = rng(seed); const per = 160; const N = n * per; const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const bursts = []; for (let b = 0; b < n; b++) bursts.push({ c: new THREE.Vector3((R() - 0.5) * 120, 45 + R() * 25, -60 - R() * 40), t0: b * 0.55 + R() * 0.3, color: new THREE.Color(['#ffd54a', '#ff5a3a', '#66d17a', '#ffffff'][b % 4]), dirs: Array.from({ length: per }, () => new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize().multiplyScalar(10 + R() * 8)) });
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, uniforms: { uMap: { value: glowTexture() } },
    vertexShader: 'attribute float size; varying vec3 vC; void main(){ vC = color; vec4 mv = modelViewMatrix*vec4(position,1.0); gl_PointSize = size * 700.0 / -mv.z; gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform sampler2D uMap; varying vec3 vC; void main(){ vec4 c = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(vC*c.a*2.5, c.a); }' });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false;
  pts.userData.update = (t) => { let k = 0; for (const b of bursts) { const lt = ((t - b.t0) % 3.3 + 3.3) % 3.3; const life = clamp01(1 - lt / 2.2); for (const d of b.dirs) { const e = 1 - Math.exp(-lt * 2.2); pos[k * 3] = b.c.x + d.x * e; pos[k * 3 + 1] = b.c.y + d.y * e - lt * lt * 1.5; pos[k * 3 + 2] = b.c.z + d.z * e; col[k * 3] = b.color.r; col[k * 3 + 1] = b.color.g; col[k * 3 + 2] = b.color.b; size[k] = (t < b.t0 ? 0 : 0.9 * life); k++; } } geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.attributes.size.needsUpdate = true; };
  return pts;
}

// Dust motes / light particles for light beams
export function createDust(n = 300, box = [3, 2.5, 3], seed = 2) {
  const R = rng(seed); const pos = new Float32Array(n * 3); const base = [];
  for (let i = 0; i < n; i++) base.push([(R() - 0.5) * box[0], R() * box[1], (R() - 0.5) * box[2], R() * 6.28]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.012, color: '#fff2d8', transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
  pts.userData.update = (t) => { base.forEach(([x, y, z, ph], i) => { pos[i * 3] = x + Math.sin(t * 0.3 + ph) * 0.15; pos[i * 3 + 1] = y + Math.sin(t * 0.2 + ph * 2) * 0.1; pos[i * 3 + 2] = z + Math.cos(t * 0.25 + ph) * 0.15; }); geo.attributes.position.needsUpdate = true; };
  return pts;
}

// Volumetric light shaft (window / spotlight): additive cone/box with soft falloff
export function createLightShaft({ len = 4, r0 = 0.5, r1 = 1.4, color = '#ffd9a0', opacity = 0.18 } = {}) {
  const geo = new THREE.CylinderGeometry(r0, r1, len, 32, 1, true); geo.translate(0, -len / 2, 0);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uCol: { value: new THREE.Color(color) }, uOp: { value: opacity }, uLen: { value: len } },
    vertexShader: 'varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = -position.y; vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 uCol; uniform float uOp, uLen; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float edge = pow(abs(dot(vN, vV)), 1.6); float fall = (1.0 - vY / uLen); gl_FragColor = vec4(uCol * uOp * edge * fall, 1.0); }' });
  const m = new THREE.Mesh(geo, mat); m.userData.mat = mat; return m;
}

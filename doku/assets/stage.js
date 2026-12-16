// Bühnen-Bausteine: Licht, Himmel, Wolken, Boden, Texturen und wiederverwendbare Requisiten.
import * as THREE from 'three';
import { rng, fbm, makeNoiseTexture } from '/assets/lib.js';
import { mat } from '/assets/chibi.js';

export function M(parent, geo, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1], shadow = true) {
  const o = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...(Array.isArray(scl) ? scl : [scl, scl, scl]));
  o.castShadow = shadow; o.receiveShadow = true; parent.add(o); return o;
}
export const BOX = new THREE.BoxGeometry(1, 1, 1);
export const SPH = new THREE.SphereGeometry(1, 24, 16);
export const SPHlo = new THREE.SphereGeometry(1, 12, 8);
export const CYL = new THREE.CylinderGeometry(1, 1, 1, 20);
export const CONE = new THREE.ConeGeometry(1, 1, 20);

// ---------- Bühne mit Sonne/Himmel
export function createStage({ top = '#5b9be0', horizon = '#cfe6f7', ground = '#9ab06a', sun = [8, 14, 6], sunColor = '#fff1d6', sunI = 3.2, hemiI = 1.3, hemiSky = '#cfe3ff', hemiGround = '#8a7a5a', fog = null, shadowSize = 14, shadowCenter = [0, 0, 0], noSky = false, skyR = 400 } = {}) {
  const scene = new THREE.Scene();
  if (!noSky) {
    const sky = new THREE.Mesh(new THREE.SphereGeometry(skyR, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(top) }, hor: { value: new THREE.Color(horizon) } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top, hor; varying vec3 vP; void main(){ float h = clamp(vP.y*1.6+0.05, 0.0, 1.0); gl_FragColor = vec4(mix(hor, top, pow(h,0.7)), 1.0); }',
    }));
    sky.renderOrder = -10; scene.add(sky); scene.userData.sky = sky;
  } else scene.background = new THREE.Color(top);
  if (fog) scene.fog = new THREE.Fog(fog.color, fog.near, fog.far);
  const hemi = new THREE.HemisphereLight(hemiSky, hemiGround, hemiI); scene.add(hemi);
  const sunL = new THREE.DirectionalLight(sunColor, sunI); sunL.position.set(...sun); sunL.castShadow = true;
  const c = sunL.shadow.camera; c.left = -shadowSize; c.right = shadowSize; c.top = shadowSize; c.bottom = -shadowSize; c.near = 0.5; c.far = 120;
  sunL.shadow.mapSize.set(2048, 2048); sunL.shadow.bias = -0.0004; sunL.shadow.normalBias = 0.02; sunL.shadow.radius = 3;
  sunL.target.position.set(...shadowCenter); sunL.position.add(sunL.target.position);
  scene.add(sunL, sunL.target);
  return { scene, hemi, sun: sunL };
}

// ---------- Wolken (weiche Kugelgruppen)
export function cloud(seed = 1, scale = 1) {
  const r = rng(seed); const g = new THREE.Group(); const m = mat('#ffffff', { rough: 1, emissive: 0xb8c8de, ei: 0.55 });
  const n = 5 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const s = (0.8 + r() * 0.9) * scale; const x = (i - n / 2) * 0.9 * scale + r() * 0.4; const y = Math.sin((i / (n - 1)) * Math.PI) * 0.6 * scale;
    M(g, SPH, m, [x, y, r() * 0.6], [0, 0, 0], [s, s * 0.85, s * 0.8], false);
  }
  M(g, SPH, m, [0, -0.3 * scale, 0], [0, 0, 0], [n * 0.55 * scale, 0.55 * scale, 0.9 * scale], false);
  g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return g;
}
export function cloudField(scene, { count = 8, seed = 3, y = [25, 45], r = [60, 140], scale = [3, 6], arc = [0, Math.PI * 2] } = {}) {
  const R = rng(seed); const list = [];
  for (let i = 0; i < count; i++) {
    const a = arc[0] + R() * (arc[1] - arc[0]); const d = r[0] + R() * (r[1] - r[0]);
    const c = cloud(seed * 100 + i, scale[0] + R() * (scale[1] - scale[0])); c.position.set(Math.cos(a) * d, y[0] + R() * (y[1] - y[0]), Math.sin(a) * d); c.lookAt(0, c.position.y, 0);
    scene.add(c); list.push(c);
  }
  return list;
}

// ---------- Canvas-Texturen
export function canvasTex(w, h, draw, { repeat = null, srgb = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
export function textPlane(text, { w = 2, h = 0.5, font = '700 80px Oswald', color = '#222', bg = null, res = 512, pad = 0.08 } = {}) {
  const tex = canvasTex(res, Math.round(res * h / w), (g, W, H) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); }
    g.fillStyle = color; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lines = String(text).split('\n'); const lh = H / lines.length;
    lines.forEach((l, i) => { let fs = parseInt(font.match(/(\d+)px/)[1]); g.font = font.replace(/\d+px/, fs + 'px'); while (g.measureText(l).width > W * (1 - pad * 2) && fs > 8) { fs -= 2; g.font = font.replace(/\d+px/, fs + 'px'); } g.fillText(l, W / 2, lh * (i + 0.5)); });
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, transparent: !bg, roughness: 0.8 }));
}
export function groundTex(base, seed = 1, varAmt = 26, scale = 10) { return makeNoiseTexture({ seed, base, var: varAmt, scaleX: scale, scaleY: scale }); }
export function tileTex(c1 = '#e8dcc4', c2 = '#cbb894', n = 8, grout = '#a48f6a') {
  return canvasTex(512, 512, (g) => { const s = 512 / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = (x + y) % 2 ? c1 : c2; g.fillRect(x * s, y * s, s, s); g.strokeStyle = grout; g.lineWidth = 3; g.strokeRect(x * s, y * s, s, s); } }, { repeat: [1, 1] });
}
export function cobbleTex(base = '#b9a98c') {
  return canvasTex(512, 512, (g) => { g.fillStyle = '#8a7b63'; g.fillRect(0, 0, 512, 512); const r = rng(5); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const c = new THREE.Color(base).offsetHSL(0, 0, (r() - 0.5) * 0.12); g.fillStyle = '#' + c.getHexString(); g.beginPath(); g.roundRect(x * 32 + (y % 2) * 16 + 2, y * 32 + 2, 28, 28, 8); g.fill(); } }, { repeat: [6, 6] });
}
export function plasterTex(base = '#e3c08e', seed = 1) { return makeNoiseTexture({ seed, base, var: 16, scaleX: 6, scaleY: 6 }); }
export function woodTex(base = '#7a4b2a', seed = 2) { return makeNoiseTexture({ seed, base, var: 22, scaleX: 2, scaleY: 30, streak: 12 }); }

// ---------- Requisiten
export function tree(seed = 1, { h = 3, crown = '#4f8a3a', trunk = '#6b4a2e', s = 1 } = {}) {
  const r = rng(seed); const g = new THREE.Group();
  M(g, CYL, trunk, [0, h * 0.35, 0], [0, 0, 0], [0.14 * s, h * 0.7, 0.14 * s]);
  for (let i = 0; i < 5; i++) { const k = (0.8 + r() * 0.5) * s; M(g, SPH, mat(new THREE.Color(crown).offsetHSL(0, 0, (r() - 0.5) * 0.08).getStyle()), [(r() - 0.5) * 0.9 * s, h * 0.75 + r() * 0.6 * s, (r() - 0.5) * 0.9 * s], [0, 0, 0], [k, k * 0.9, k]); }
  return g;
}
export function cypress(seed = 1, h = 4) { const g = new THREE.Group(); M(g, CYL, '#5b4128', [0, 0.3, 0], [0, 0, 0], [0.1, 0.6, 0.1]); M(g, SPH, '#2f5a2c', [0, h * 0.55, 0], [0, 0, 0], [0.45, h * 0.5, 0.45]); return g; }
export function palm(seed = 1, h = 3.5) {
  const r = rng(seed); const g = new THREE.Group(); const bend = 0.15 + r() * 0.1;
  for (let i = 0; i < 8; i++) M(g, CYL, '#8a6a45', [Math.sin(i / 8) * bend * i * 0.3, i * h / 8 + 0.2, 0], [0, 0, -bend * 0.6], [0.11 - i * 0.006, h / 8 + 0.02, 0.11 - i * 0.006]);
  const top = new THREE.Group(); top.position.set(bend * 2, h, 0); g.add(top);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const l = M(top, SPH, '#3f8a3a', [Math.cos(a) * 0.7, -0.15, Math.sin(a) * 0.7], [0, -a, 0.45], [0.85, 0.05, 0.2]); l.rotation.order = 'YXZ'; l.rotation.set(0, -a, -0.35); }
  return g;
}
export function cannon(scale = 1) {
  const g = new THREE.Group(); const iron = mat('#2b2d31', { rough: 0.45, metal: 0.3 }); const wood = mat('#6a4527');
  M(g, BOX, wood, [0, 0.32, -0.1], [0.08, 0, 0], [0.42, 0.18, 1.1]);
  M(g, new THREE.CylinderGeometry(0.09, 0.14, 1.5, 18), iron, [0, 0.5, 0.25], [Math.PI / 2 - 0.08, 0, 0]);
  M(g, new THREE.TorusGeometry(0.1, 0.03, 8, 18), iron, [0, 0.55, 0.98], [0.08, 0, 0]);
  for (const s of [-1, 1]) { M(g, new THREE.CylinderGeometry(0.33, 0.33, 0.07, 20), wood, [s * 0.27, 0.33, 0.15], [0, 0, Math.PI / 2]); M(g, new THREE.CylinderGeometry(0.07, 0.07, 0.09, 12), iron, [s * 0.28, 0.33, 0.15], [0, 0, Math.PI / 2]); }
  g.scale.setScalar(scale); return g;
}
export function ship(seed = 1, { hull = '#5a3a22', sails = '#f2ead6', flag = null, s = 1 } = {}) {
  const g = new THREE.Group(); const r = rng(seed);
  const shape = new THREE.Shape(); shape.moveTo(-2, 0.6); shape.quadraticCurveTo(-1.8, -0.4, 0, -0.5); shape.quadraticCurveTo(1.8, -0.4, 2.3, 0.8); shape.lineTo(-2, 0.8);
  const hg = new THREE.ExtrudeGeometry(shape, { depth: 1.1, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.1, bevelSegments: 2 }); hg.translate(0, 0, -0.55);
  M(g, hg, hull); M(g, BOX, '#e2c87e', [0, 0.55, 0], [0, 0, 0], [4.1, 0.1, 1.15]);
  for (const [x, h] of [[-0.9, 3.2], [0.4, 3.8], [1.5, 2.6]]) {
    M(g, CYL, '#4a301c', [x, 0.8 + h / 2, 0], [0, 0, 0], [0.06, h, 0.06]);
    for (let k = 0; k < 2; k++) { const sh = M(g, new THREE.PlaneGeometry(1, 1, 6, 4), mat(sails, { side: THREE.DoubleSide, rough: 0.9 }), [x, 1.5 + k * h * 0.36, 0.1], [0, Math.PI / 2, 0], [1.2 - k * 0.3, h * 0.32, 1]); const p = sh.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.15 * (1 - Math.pow(p.getX(i) * 2, 2))); sh.geometry.computeVertexNormals(); }
    if (flag) { const f = M(g, new THREE.PlaneGeometry(0.5, 0.3), mat('#fff', { map: flagTex(flag), side: THREE.DoubleSide }), [x - 0.25, 0.8 + h + 0.1, 0], [0, 0, 0]); }
  }
  g.scale.setScalar(s); return g;
}
const _flags = {};
export function flagTex(kind) {
  if (_flags[kind]) return _flags[kind];
  _flags[kind] = canvasTex(256, 160, (g, w, h) => {
    if (kind === 'fr') { g.fillStyle = '#1f3d8f'; g.fillRect(0, 0, w / 3, h); g.fillStyle = '#f4f4f4'; g.fillRect(w / 3, 0, w / 3, h); g.fillStyle = '#d0262f'; g.fillRect(2 * w / 3, 0, w / 3, h); }
    else if (kind === 'uk') { g.fillStyle = '#1e3a7a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 30; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.moveTo(w, 0); g.lineTo(0, h); g.stroke(); g.strokeStyle = '#c8202e'; g.lineWidth = 10; g.stroke(); g.fillStyle = '#fff'; g.fillRect(w / 2 - 22, 0, 44, h); g.fillRect(0, h / 2 - 22, w, 44); g.fillStyle = '#c8202e'; g.fillRect(w / 2 - 13, 0, 26, h); g.fillRect(0, h / 2 - 13, w, 26); }
    else if (kind === 'pr') { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h); g.fillStyle = '#151515'; g.fillRect(0, 0, w, h / 3); g.fillRect(0, 2 * h / 3, w, h / 3); g.beginPath(); g.arc(w / 2, h / 2, 22, 0, 7); g.fill(); }
    else if (kind === 'ru') { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h / 3); g.fillStyle = '#1f3d8f'; g.fillRect(0, h / 3, w, h / 3); g.fillStyle = '#d0262f'; g.fillRect(0, 2 * h / 3, w, h / 3); }
    else if (kind === 'at') { g.fillStyle = '#151515'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#f2c230'; g.fillRect(0, h / 2, w, h / 2); }
    else if (kind === 'hrr') { g.fillStyle = '#f2c230'; g.fillRect(0, 0, w, h); eagle(g, w / 2, h / 2, h * 0.42); }
    else if (kind === 'royal') { g.fillStyle = '#f4f2ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9b03a'; for (let i = 0; i < 6; i++) fleur(g, 40 + (i % 3) * 88, 45 + Math.floor(i / 3) * 70, 16); }
  });
  return _flags[kind];
}
export function eagle(g, x, y, s) {
  // Doppelkopfadler (stilisiert): Rumpf, zwei Hälse/Köpfe nach außen, gefiederte Schwingen, Schwanzfächer
  g.save(); g.translate(x, y); g.fillStyle = '#151515'; g.strokeStyle = '#151515'; g.lineCap = 'round';
  for (const sd of [-1, 1]) {
    for (let i = 0; i < 6; i++) { const a = -0.25 - i * 0.2; g.save(); g.translate(sd * s * 0.18, -s * 0.15); g.rotate(sd > 0 ? a + Math.PI / 2 + 0.6 : -(a + Math.PI / 2 + 0.6)); g.beginPath(); g.ellipse(0, -s * 0.45, s * 0.09, s * (0.42 + (i < 3 ? 0.1 : 0)), 0, 0, 7); g.fill(); g.restore(); }
    g.lineWidth = s * 0.12; g.beginPath(); g.moveTo(sd * s * 0.06, -s * 0.25); g.quadraticCurveTo(sd * s * 0.12, -s * 0.55, sd * s * 0.26, -s * 0.62); g.stroke();
    g.beginPath(); g.arc(sd * s * 0.3, -s * 0.64, s * 0.11, 0, 7); g.fill();
    g.fillStyle = '#c0262e'; g.beginPath(); g.moveTo(sd * s * 0.39, -s * 0.66); g.lineTo(sd * s * 0.52, -s * 0.6); g.lineTo(sd * s * 0.39, -s * 0.58); g.fill(); g.fillStyle = '#151515';
  }
  g.beginPath(); g.ellipse(0, s * 0.02, s * 0.2, s * 0.4, 0, 0, 7); g.fill();
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(i * s * 0.07, s * 0.5, s * 0.05, s * 0.2, i * 0.25, 0, 7); g.fill(); }
  g.fillStyle = '#d9a83a'; g.fillRect(-s * 0.12, -s * 0.98, s * 0.24, s * 0.12); for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * s * 0.08 - s * 0.04, -s * 0.98); g.lineTo(i * s * 0.08, -s * 1.08); g.lineTo(i * s * 0.08 + s * 0.04, -s * 0.98); g.fill(); }
  g.restore();
}
export function fleur(g, x, y, s) {
  g.save(); g.translate(x, y); g.beginPath(); g.ellipse(0, -s * 0.3, s * 0.22, s * 0.6, 0, 0, 7); g.fill();
  for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * s * 0.45, -s * 0.05, s * 0.18, s * 0.45, sd * 0.7, 0, 7); g.fill(); }
  g.fillRect(-s * 0.55, s * 0.25, s * 1.1, s * 0.15); g.restore();
}
// Wehende Fahne an Stange
export function flagPole(kind, { h = 2.4, w = 0.9, fh = 0.58, poleColor = '#5a3a22' } = {}) {
  const g = new THREE.Group(); M(g, CYL, poleColor, [0, h / 2, 0], [0, 0, 0], [0.025, h, 0.025]); M(g, SPHlo, '#d6a630', [0, h + 0.03, 0], [0, 0, 0], 0.05);
  const geo = new THREE.PlaneGeometry(w, fh, 16, 4); const f = M(g, geo, mat('#fff', { map: flagTex(kind), side: THREE.DoubleSide, rough: 0.85 }), [w / 2 + 0.02, h - fh / 2, 0]);
  const base = Float32Array.from(geo.attributes.position.array);
  g.userData.wave = (t, amp = 1) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3] + w / 2; p.setZ(i, Math.sin(x * 5 - t * 6 + base[i * 3 + 1] * 2) * 0.07 * amp * (x / w)); } p.needsUpdate = true; geo.computeVertexNormals(); };
  g.userData.flag = f; return g;
}
export function candle(seed = 1, h = 0.25) {
  const g = new THREE.Group(); M(g, CYL, '#f3ead2', [0, h / 2, 0], [0, 0, 0], [0.035, h, 0.035]);
  const fl = M(g, SPH, mat('#ffd27a', { emissive: 0xffb040, ei: 3 }), [0, h + 0.04, 0], [0, 0, 0], [0.018, 0.04, 0.018], false);
  g.userData.flame = fl; return g;
}
export function book({ color = '#7a1f22', title = '', w = 0.5, h = 0.66, d = 0.12 } = {}) {
  const g = new THREE.Group();
  const cover = canvasTex(512, 680, (c, W, H) => { c.fillStyle = color; c.fillRect(0, 0, W, H); c.strokeStyle = '#e8bf4a'; c.lineWidth = 10; c.strokeRect(30, 30, W - 60, H - 60); c.lineWidth = 3; c.strokeRect(48, 48, W - 96, H - 96); c.fillStyle = '#f0c95a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 74px Oswald'; title.split('\n').forEach((l, i, a) => c.fillText(l, W / 2, H / 2 + (i - (a.length - 1) / 2) * 92)); });
  const mats = [mat(color), mat('#f1e6c8'), mat('#f1e6c8'), mat('#f1e6c8'), new THREE.MeshStandardMaterial({ map: cover, roughness: 0.6 }), mat(color)];
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); b.castShadow = b.receiveShadow = true; g.add(b);
  return g;
}
// Häuserzeile (mediterran / Paris)
export function house({ w = 3, h = 4, d = 3, wall = '#e4b77d', roof = '#b8552f', shutters = '#3f7a54', floors = 2, style = 'med', seed = 1, sign = null } = {}) {
  const g = new THREE.Group(); const r = rng(seed);
  const wallM = new THREE.MeshStandardMaterial({ color: wall, map: plasterTex(wall, seed), roughness: 0.9 });
  M(g, BOX, wallM, [0, h / 2, 0], [0, 0, 0], [w, h, d]);
  if (style === 'med') { const rg = new THREE.CylinderGeometry(0.01, Math.max(w, d) * 0.74, 0.9, 4, 1); const rf = M(g, rg, mat(roof, { rough: 0.85 }), [0, h + 0.45, 0], [0, Math.PI / 4, 0], [w / Math.max(w, d), 1, d / Math.max(w, d)]); }
  else { const rf = M(g, new THREE.CylinderGeometry(0.01, 1, 1, 4, 1), mat(roof, { rough: 0.7 }), [0, h + 0.7, 0], [0, Math.PI / 4, 0], [w * 0.75, 1.4, d * 0.75]); M(g, BOX, '#7a6f66', [w * 0.25, h + 1.1, 0], [0, 0, 0], [0.3, 0.9, 0.3]); }
  M(g, BOX, mat('#d7cab3'), [0, h - 0.06, 0], [0, 0, 0], [w + 0.12, 0.12, d + 0.12]);
  const winM = mat('#2b3442', { rough: 0.25, metal: 0.1 }); const shM = mat(shutters); const frame = mat('#f0e6d2');
  const cols = Math.max(1, Math.round(w / 1.1));
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const x = -w / 2 + (c + 0.5) * (w / cols); const y = 1.0 + f * (h - 0.6) / floors + (f === 0 ? 0.1 : 0.4);
    if (f === 0 && c === Math.floor(cols / 2)) { M(g, BOX, mat('#5a3a22'), [x, 0.75, d / 2 + 0.01], [0, 0, 0], [0.7, 1.5, 0.05]); M(g, BOX, frame, [x, 1.55, d / 2 + 0.02], [0, 0, 0], [0.85, 0.1, 0.06]); continue; }
    M(g, BOX, winM, [x, y, d / 2 + 0.01], [0, 0, 0], [0.45, 0.7, 0.04]); M(g, BOX, frame, [x, y - 0.4, d / 2 + 0.04], [0, 0, 0], [0.6, 0.06, 0.1]);
    if (style === 'med') { M(g, BOX, shM, [x - 0.35, y, d / 2 + 0.03], [0, 0.4, 0], [0.24, 0.72, 0.03]); M(g, BOX, shM, [x + 0.35, y, d / 2 + 0.03], [0, -0.4, 0], [0.24, 0.72, 0.03]); }
    else M(g, BOX, frame, [x, y + 0.42, d / 2 + 0.04], [0, 0, 0], [0.6, 0.08, 0.08]);
    if (f > 0 && r() < 0.35) { M(g, BOX, mat('#3a3a3a'), [x, y - 0.38, d / 2 + 0.25], [0, 0, 0], [0.8, 0.04, 0.45]); for (let k = 0; k < 5; k++) M(g, BOX, mat('#3a3a3a'), [x - 0.36 + k * 0.18, y - 0.2, d / 2 + 0.46], [0, 0, 0], [0.02, 0.36, 0.02]); }
  }
  if (sign) { const s = textPlane(sign, { w: Math.min(w * 0.85, 3.2), h: 0.5, font: '700 70px Oswald', color: '#f5e6c4', bg: '#3b2a1a' }); s.position.set(0, h - 0.5, d / 2 + 0.06); g.add(s); }
  return g;
}
// Großer Hügel/Insel (verschobene Fläche)
export function terrain({ size = 80, seg = 120, height = 4, seed = 2, color = '#7fa35a', fn = null, tex = null } = {}) {
  const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, fn ? fn(x, z) : fbm(x / 18 + seed, z / 18, 4) * height); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.95, map: tex })); m.receiveShadow = true; m.castShadow = false; return m;
}
// Meer: animierte Wellen
export function sea({ size = 400, color = '#2f7aa6', seg = 140 } = {}) {
  const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.25, metalness: 0.1 })); m.receiveShadow = true;
  const base = Float32Array.from(geo.attributes.position.array);
  m.userData.update = (t, amp = 1) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; p.setY(i, amp * (Math.sin(x * 0.35 + t * 1.2) * 0.12 + Math.sin(z * 0.5 - t * 0.9 + x * 0.2) * 0.1 + Math.sin((x + z) * 1.3 + t * 2.1) * 0.03)); } p.needsUpdate = true; geo.computeVertexNormals(); };
  m.userData.update(0); return m;
}
// Partikel (Schnee, Funken, Rauch) – deterministisch
export function particles({ count = 600, box = [20, 10, 20], size = 0.06, color = '#ffffff', seed = 9, opacity = 0.9, tex = null } = {}) {
  const r = rng(seed); const pos = new Float32Array(count * 3); const sd = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) { sd[i * 3] = r(); sd[i * 3 + 1] = r(); sd[i * 3 + 2] = r(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sprite = tex || canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: sprite, color, transparent: true, opacity, depthWrite: false, sizeAttenuation: true }));
  pts.frustumCulled = false;
  pts.userData.update = (t, fn) => { for (let i = 0; i < count; i++) { const p = fn(sd[i * 3], sd[i * 3 + 1], sd[i * 3 + 2], t, box); pos[i * 3] = p[0]; pos[i * 3 + 1] = p[1]; pos[i * 3 + 2] = p[2]; } geo.attributes.position.needsUpdate = true; };
  return pts;
}
// Lichtschacht (additiver Kegel)
export function lightShaft({ r = 1.2, h = 10, color = '#ffe2a8', opacity = 0.12 } = {}) {
  const geo = new THREE.CylinderGeometry(r * 0.35, r, h, 24, 1, true); geo.translate(0, -h / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  return m;
}

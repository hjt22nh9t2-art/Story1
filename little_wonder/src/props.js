// Requisiten + Effekte: magisches Ei (zweiteilig mit Zickzack-Bruch, Risse, Leuchten), Funkeln, bunte Niesswolke.
import * as THREE from 'three';
import { mat } from './mat.js';
import { rng, clamp, smooth } from './lib.js';

function spotsTexture() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#fff8e6'); g.addColorStop(1, '#ffe9c7'); c.fillStyle = g; c.fillRect(0, 0, 512, 256);
  const r = rng(4), cols = ['#ff9ec4', '#8fd3ff', '#c9a7ff', '#ffd25a', '#7fe0b4'];
  for (let i = 0; i < 46; i++) { const x = r() * 512, y = 20 + r() * 216, s = 8 + r() * 16; c.fillStyle = cols[i % cols.length]; for (const dx of [-512, 0, 512]) { c.beginPath(); c.ellipse(x + dx, y, s, s * 0.8, r(), 0, Math.PI * 2); c.fill(); } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function radialTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)', size = 128) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const c = cv.getContext('2d');
  const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); g.addColorStop(0, inner); g.addColorStop(1, outer); c.fillStyle = g; c.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(cv);
}
function sparkleTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.15, 'rgba(255,240,200,0.8)'); g.addColorStop(1, 'rgba(255,220,150,0)');
  c.fillStyle = g; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? 10 : 64; c.lineTo(64 + Math.cos(a) * rr, 64 + Math.sin(a) * rr); } c.fill();
  return new THREE.CanvasTexture(cv);
}
const EGG_H = 0.2, EGG_R = 0.072, SPLIT = 0.56;
const eggR = (th) => EGG_R * Math.sin(th) * (1 + 0.13 * Math.cos(th));
const eggY = (th) => EGG_H / 2 * (1 - Math.cos(th));

export function createEgg() {
  const g = new THREE.Group(); const tex = spotsTexture();
  const shellM = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.35, clearcoat: 0.6, emissive: new THREE.Color(0xffb84d), emissiveIntensity: 0, side: THREE.DoubleSide });
  const thS = Math.acos(1 - 2 * SPLIT), TEETH = 9, SEG = TEETH * 4;
  const zig = (i) => { const k = (i % 4); return [0, 1, 0, -1][k] * 0.013; };
  function piece(a, b, edgeRow) {
    const pts = []; const n = 24; for (let i = 0; i <= n; i++) { const th = a + (b - a) * i / n; pts.push(new THREE.Vector2(Math.max(eggR(th), 0.0005), eggY(th))); }
    const geo = new THREE.LatheGeometry(pts, SEG); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const row = Math.floor(i / (n + 1)) , k = i % (n + 1); if (k === edgeRow) { const dy = zig(row); p.setY(i, p.getY(i) + dy); const rr = Math.hypot(p.getX(i), p.getZ(i)) || 1, nr = eggR(Math.acos(1 - 2 * clamp(p.getY(i) / EGG_H, 0, 1))); p.setX(i, p.getX(i) / rr * nr); p.setZ(i, p.getZ(i) / rr * nr); } }
    geo.computeVertexNormals(); const m = new THREE.Mesh(geo, shellM); m.castShadow = m.receiveShadow = true; return m;
  }
  const bottom = piece(0, thS, 24), topG = new THREE.Group(), top = piece(thS, Math.PI, 0);
  top.position.y = -eggY(thS); topG.position.y = eggY(thS); topG.add(top); g.add(bottom, topG);
  // Riss-Linie (wird schrittweise sichtbar)
  const crackPts = []; for (let i = 0; i <= SEG; i++) { const a = i / SEG * Math.PI * 2, y = eggY(thS) + zig(i), rr = eggR(Math.acos(1 - 2 * clamp(y / EGG_H, 0, 1))) * 1.012; crackPts.push(new THREE.Vector3(Math.sin(a) * rr, y, Math.cos(a) * rr)); }
  const crackG = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(crackPts, true, 'catmullrom', 0.0), SEG * 3, 0.0028, 5, true);
  const crack = new THREE.Mesh(crackG, new THREE.MeshBasicMaterial({ color: 0x7a4a26 })); g.add(crack);
  const crackGlow = new THREE.Mesh(crackG, new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0 })); crackGlow.scale.setScalar(1.002); g.add(crackGlow);
  // Leuchten
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTexture('rgba(255,230,150,0.9)', 'rgba(255,200,90,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.position.y = 0.1; g.add(halo);
  const light = new THREE.PointLight(0xffc970, 0, 1.6, 1.5); light.position.y = 0.12; g.add(light);
  const sparkM = new THREE.SpriteMaterial({ map: sparkleTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const sparks = []; const r = rng(9); for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(sparkM.clone()); s.userData = { a: r() * 6.28, h: r() * 0.25, d: 0.1 + r() * 0.1, ph: r() * 6.28, sp: 0.6 + r() }; g.add(s); sparks.push(s); }
  /** glow 0..1+, wobble Winkel, crack 0..1, open 0..1 (Deckel fliegt – Position extern), t Zeit */
  g.userData.set = ({ glow = 0.3, crack: cr = 0, t = 0, sparkle = 1 }) => {
    shellM.emissiveIntensity = glow * 0.28; halo.material.opacity = clamp(glow, 0, 1.4) * 0.32; halo.scale.setScalar(0.26 + glow * 0.1);
    light.intensity = glow * 0.7;
    crack.visible = cr > 0; crack.geometry.setDrawRange(0, Math.floor(crackG.index.count * clamp(cr) / 6) * 6); crackGlow.geometry = crack.geometry; crackGlow.material.opacity = clamp(cr * 2 - 1) * 0.9;
    sparks.forEach((s) => { const u = s.userData, k = (t * u.sp + u.ph) % 1; s.position.set(Math.cos(u.a + t * 0.6) * u.d, 0.05 + u.h + k * 0.12, Math.sin(u.a + t * 0.6) * u.d); s.material.opacity = Math.sin(k * Math.PI) * sparkle * clamp(glow); s.scale.setScalar(0.03 + 0.03 * Math.sin(k * Math.PI)); });
  };
  g.userData.set({});
  return { group: g, bottom, topG, halo, H: EGG_H, splitY: eggY(thS) };
}

/** Bunte Niesswolke: deterministisch aus Zeit seit dem Nieser */
export function createSneezeCloud(n = 140) {
  const g = new THREE.Group(), tex = radialTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)'), r = rng(33);
  const cols = [0xff5fa0, 0xffc21a, 0x3fb6ff, 0xa56bff, 0x3fd690, 0xff7a3d];
  const parts = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.SpriteMaterial({ map: tex, color: cols[i % cols.length], transparent: true, depthWrite: false, opacity: 0 });
    const s = new THREE.Sprite(m); const dir = new THREE.Vector3(r() - 0.5, r() - 0.2, r() - 0.5).normalize();
    s.userData = { dir, sp: 0.25 + r() * 0.6, size: 0.08 + r() * 0.15, delay: r() * 0.18, life: 0.6 + r() * 0.55, rot: r() }; g.add(s); parts.push(s);
  }
  const stars = []; const sm = new THREE.SpriteMaterial({ map: sparkleTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let i = 0; i < 24; i++) { const s = new THREE.Sprite(sm.clone()); s.userData = { dir: new THREE.Vector3(r() - 0.5, r() - 0.3, r() - 0.5).normalize(), sp: 0.4 + r() * 0.5, delay: r() * 0.3 }; g.add(s); stars.push(s); }
  /** age = Sekunden seit dem Nieser, aim = Hauptrichtung */
  g.userData.set = (age, aim) => {
    g.visible = age > 0 && age < 3.5;
    parts.forEach((s) => { const u = s.userData, a = age - u.delay; if (a <= 0) { s.material.opacity = 0; return; }
      const k = a / u.life, dist = u.sp * (1 - Math.exp(-a * 3.2)) * 0.6; s.position.copy(aim).multiplyScalar(dist * 0.9).addScaledVector(u.dir, dist * 0.7); s.position.y += a * 0.05;
      s.scale.setScalar(u.size * (0.45 + 0.9 * smooth(a * 2))); s.material.opacity = clamp(1 - k) * smooth(a * 8); s.material.rotation = u.rot + a * 0.5; });
    stars.forEach((s) => { const u = s.userData, a = age - u.delay; const d = u.sp * (1 - Math.exp(-a * 2.5)) * 0.8; s.position.copy(aim).multiplyScalar(d * 0.6).addScaledVector(u.dir, d); s.material.opacity = a > 0 ? clamp(1.2 - a) : 0; s.scale.setScalar(0.04 * (1 + Math.sin(a * 20 + u.sp * 9) * 0.3)); });
  };
  return g;
}

export function createButterfly(color = '#ff9ec4') {
  const g = new THREE.Group(); const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = color; c.beginPath(); c.ellipse(64, 46, 56, 40, -0.3, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(52, 98, 36, 26, 0.4, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(76, 40, 12, 0, Math.PI * 2); c.fill(); c.fillStyle = '#ffd25a'; c.beginPath(); c.arc(56, 96, 9, 0, Math.PI * 2); c.fill();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshStandardMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, alphaTest: 0.3, roughness: 0.6 });
  const wings = [];
  for (const sx of [1, -1]) { const p = new THREE.Group(); const w = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.07), m); w.position.x = sx * 0.035; w.scale.x = sx; w.rotation.x = -Math.PI / 2; p.add(w); g.add(p); wings.push([p, sx]); }
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.005, 0.04, 4, 8), mat(0x3a2a4a)); body.rotation.x = Math.PI / 2; g.add(body);
  g.userData.flap = (t) => wings.forEach(([p, sx]) => (p.rotation.z = sx * (0.2 + Math.sin(t * 22) * 0.9)));
  return g;
}

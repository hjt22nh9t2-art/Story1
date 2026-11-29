// Character sheet Michael Jackson – STYLE: "cinematic silhouette".
// Lesson from the Ronaldo episode: our procedural faces look like toys in close-ups.
// So here: faces are never shown in close-up. Recognisability comes from the silhouette,
// the hair, the costume, the props (fedora, single white glove, white socks + black loafers)
// and the way he moves (moonwalk, toe stand, lean) – lit like a concert film with backlight and haze.
// Era references (research/research.md): small, slim, long legs (~1.75 m), afro (Jackson 5 / 1979),
// jheri curls + red jacket with black V stripes (Thriller 1982), black sequined jacket, black fedora,
// one white glove, high-water black trousers, white socks (Motown 25, 1983), black buckles + longer curls (Bad 1987),
// red military jacket (1990s), long straight black hair, slim (2009).
import * as THREE from 'three';
import { createPerson } from '/engine/character.js';
import { rng, noise2 } from '/engine/lib.js';

const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// ---------------------------------------------------------------- costume textures
export const TEX = {
  thriller: () => canvasTex(512, 512, (g, w, h) => { // red leather with black V stripes
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#c8141c'); gr.addColorStop(1, '#a00e16'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#120808'; g.lineWidth = 16;
    for (const cx of [w * 0.25, w * 0.75]) for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(cx - 90, 120 + i * 60); g.lineTo(cx, 220 + i * 60); g.lineTo(cx + 90, 120 + i * 60); g.stroke(); }
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.04})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  }),
  sequin: (base = '#0b0b0e') => canvasTex(512, 512, (g, w, h) => { // black sequins
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) for (let x = (y / 6) % 2 * 3; x < w; x += 6) { const v = Math.random(); g.fillStyle = v > 0.93 ? 'rgba(255,255,255,0.9)' : v > 0.7 ? 'rgba(120,120,140,0.5)' : 'rgba(40,40,50,0.6)'; g.beginPath(); g.arc(x, y, 2.3, 0, 6.3); g.fill(); }
  }),
  buckles: () => canvasTex(512, 512, (g, w, h) => { // black with silver buckles
    g.fillStyle = '#0d0d10'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { const y = 60 + i * 45, x = (i % 2 ? 0.3 : 0.7) * w; g.fillStyle = '#26262a'; g.fillRect(x - 70, y - 7, 140, 14); g.strokeStyle = '#d8d8dc'; g.lineWidth = 4; g.strokeRect(x - 16, y - 12, 32, 24); }
  }),
  military: () => canvasTex(512, 512, (g, w, h) => { // red jacket with gold
    g.fillStyle = '#9e0f1a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0b24a';
    for (let i = 0; i < 6; i++) { g.fillRect(w * 0.22, 140 + i * 40, w * 0.2, 7); g.fillRect(w * 0.58, 140 + i * 40, w * 0.2, 7); g.beginPath(); g.arc(w * 0.46, 143 + i * 40, 7, 0, 6.3); g.arc(w * 0.54, 143 + i * 40, 7, 0, 6.3); g.fill(); }
  }),
  vest: (a, b) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.fillRect(w * 0.42, 0, w * 0.16, h); g.fillRect(0, h * 0.85, w, h * 0.15); }),
};

// ---------------------------------------------------------------- accessories
function colorAttr(geo, fn) { const p = geo.attributes.position; const c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const v = fn(p.getX(i), p.getY(i), p.getZ(i)); c[i * 3] = v[0]; c[i * 3 + 1] = v[1]; c[i * 3 + 2] = v[2]; } geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); }

// Afro: displaced sphere, round silhouette with a slightly frizzy edge
export function addAfro(P, size = 1, seed = 3) {
  const r = P.headH * 0.62 * size; const geo = new THREE.IcosahedronGeometry(r, 5); const p = geo.attributes.position; const R = rng(seed);
  const o1 = R() * 10;
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i).normalize(); const n = noise2(v.x * 6 + o1, v.y * 6 + v.z * 3) * 0.06 + noise2(v.x * 22, v.z * 22 + v.y * 9) * 0.025; p.setXYZ(i, v.x * r * (1 + n), v.y * r * 0.92 * (1 + n), v.z * r * (1 + n)); }
  geo.computeVertexNormals(); colorAttr(geo, (x, y, z) => { const k = 0.05 + 0.03 * noise2(x * 80, y * 80 + z * 40); return [k * 0.9, k * 0.75, k * 0.62]; });
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.92, sheen: 0.8, sheenColor: new THREE.Color('#6a5040'), sheenRoughness: 0.6 }));
  m.position.set(0, P.headH * 0.24, -P.headH * 0.08); m.castShadow = true; P.head.add(m); return m;
}
// Long straight black hair (2009) / long curls (Bad)
export function addLongHair(P, { len = 0.22, curls = 0, color = '#0b0908' } = {}) {
  const g = new THREE.Group(); const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, sheen: 0.9, sheenColor: new THREE.Color('#5a5060'), sheenRoughness: 0.3 });
  const h = P.headH; const cap = new THREE.Mesh(new THREE.SphereGeometry(h * 0.54, 32, 20, Math.PI * 0.8, Math.PI * 1.4, 0, Math.PI * 0.56), mat); cap.material = mat.clone(); cap.material.side = THREE.DoubleSide; cap.scale.set(1.02, 1.0, 1.1); cap.position.set(0, h * 0.2, -h * 0.05); g.add(cap);
  const back = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.5, h * 0.56 + curls * 0.03, len, 28, 6, true, Math.PI * 0.42, Math.PI * 1.16), mat); back.position.set(0, h * 0.2 - len / 2, -h * 0.06);
  if (curls) { const p = back.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)); const y = p.getY(i); const k = 1 + curls * 0.12 * Math.sin(a * 14 + y * 60); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } back.geometry.computeVertexNormals(); }
  back.material = mat.clone(); back.material.side = THREE.DoubleSide; g.add(back);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); P.head.add(g); return g;
}
export function addFedora(P, color = '#0c0c0e', band = '#1d1d20') {
  const g = new THREE.Group(); const h = P.headH; const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.7, sheen: 0.5, sheenColor: new THREE.Color('#888'), sheenRoughness: 0.6 });
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.36, h * 0.43, h * 0.46, 32), mat); crown.position.y = h * 0.23; crown.scale.z = 1.12; g.add(crown);
  const pinch = new THREE.Mesh(new THREE.SphereGeometry(h * 0.36, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.3), mat); pinch.position.y = h * 0.34; pinch.scale.set(1, 0.6, 1.12); g.add(pinch);
  const bandM = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.435, h * 0.44, h * 0.1, 32), new THREE.MeshStandardMaterial({ color: band, roughness: 0.6 })); bandM.position.y = h * 0.06; bandM.scale.z = 1.12; g.add(bandM);
  const brimG = new THREE.CylinderGeometry(h * 0.9, h * 0.9, h * 0.025, 40, 1); const bp = brimG.attributes.position; for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), z = bp.getZ(i); const d = Math.hypot(x, z) / (h * 0.9); bp.setY(i, bp.getY(i) + (Math.abs(x) / (h * 0.9)) ** 2 * h * 0.12 - (z > 0 ? (z / (h * 0.9)) ** 2 * h * 0.08 : 0) * d); }
  brimG.computeVertexNormals(); const brim = new THREE.Mesh(brimG, mat); brim.scale.z = 1.05; g.add(brim);
  g.position.set(0, h * 0.5, -h * 0.02); g.rotation.x = 0.2; g.rotation.z = -0.05;
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); P.head.add(g); return g;
}
// single white glove (right hand) – glittering
export function addGlove(P) {
  const mat = new THREE.MeshPhysicalMaterial({ color: '#f4f4f6', roughness: 0.25, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1, emissive: '#222226' });
  P.armR.wr.traverse((o) => { if (o.isMesh) o.material = mat; });
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.034, 0.06, 16), mat); cuff.position.y = 0.0; P.armR.wr.add(cuff);
  return mat;
}
export function addSocks(P, color = '#bdbdbd') {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.95 });
  for (const L of [P.legL, P.legR]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.038, 0.1, 16), mat); s.position.y = 0.035; s.castShadow = true; L.an.add(s); }
}
// make a figure a pure silhouette (for backlit shots) – returns restore()
export function silhouette(P, color = '#050507') {
  const saved = []; const m = new THREE.MeshBasicMaterial({ color });
  P.root.traverse((o) => { if (o.isMesh) { saved.push([o, o.material]); o.material = m; } });
  return () => saved.forEach(([o, mm]) => { o.material = mm; });
}

// ---------------------------------------------------------------- specs
const FACE = { jaw: 0.92, chin: 1.08, cheek: 1.15, nose: 0.9, brow: 0.95, lips: 1.0, lipFull: 1.05, browThick: 0.85, browArch: 0.9, eyeColor: '#2a170d', lipColor: '#8a5048' };
const SLIM = { shoulder: 0.196, waist: 0.128, hip: 0.138, chest: 0.108, belly: 0.088, muscle: 0.35, limb: 0.95 };

export const ERAS = {
  kid5: { height: 1.12, headH: 0.2, child: 0.85, skin: '#7a4b31', build: { shoulder: 0.155, waist: 0.125, hip: 0.13, chest: 0.095, belly: 0.095, muscle: 0, limb: 1.35 }, legRatio: 0.5, afro: 0.95 },
  kid11: { height: 1.42, headH: 0.212, child: 0.6, skin: '#7a4b31', build: { shoulder: 0.17, waist: 0.128, hip: 0.135, chest: 0.1, belly: 0.09, muscle: 0.1, limb: 1.15 }, legRatio: 0.55, afro: 1.12 },
  young79: { height: 1.75, headH: 0.228, child: 0.05, skin: '#80523a', build: SLIM, legRatio: 0.62, afro: 0.88 },
  thriller: { height: 1.75, headH: 0.228, child: 0, skin: '#8a5c42', build: SLIM, legRatio: 0.62, hair: { style: 'curly', color: '#0d0907', volume: 0.075 } },
  motown: { height: 1.75, headH: 0.228, child: 0, skin: '#8a5c42', build: SLIM, legRatio: 0.62, hair: { style: 'curly', color: '#0d0907', volume: 0.07 } },
  bad: { height: 1.75, headH: 0.228, child: 0, skin: '#a8806a', build: SLIM, legRatio: 0.62, hair: { style: 'curly', color: '#0b0807', volume: 0.07 }, long: { len: 0.2, curls: 1 } },
  nineties: { height: 1.75, headH: 0.228, child: 0, skin: '#c9a58e', build: SLIM, legRatio: 0.62, hair: { style: 'short', color: '#0b0807', volume: 0.04 }, long: { len: 0.24, curls: 0.6 } },
  late: { height: 1.75, headH: 0.228, child: 0, skin: '#d4b4a0', build: { ...SLIM, shoulder: 0.19, muscle: 0.2 }, legRatio: 0.62, hair: { style: 'short', color: '#0b0807', volume: 0.04 }, long: { len: 0.3, curls: 0 } },
};

export const OUTFITS = {
  kid5: () => ({ type: 'tshirt', longSleeve: true, shirtMap: TEX.vest('#a8782a', '#4a2412'), shirt: '#a8782a', collar: '#a8782a', pants: '#3a2a3a', boots: '#2a1a12' }),
  kid11: () => ({ type: 'tshirt', longSleeve: true, shirtMap: TEX.vest('#7a1c2a', '#c8b48a'), shirt: '#7a1c2a', collar: '#7a1c2a', pants: '#c8b48a', boots: '#1a1a1a' }),
  studio: () => ({ type: 'tshirt', longSleeve: true, shirt: '#d8d0c0', collar: '#d8d0c0', pants: '#2a2a30', boots: '#111' }),
  thriller: () => ({ type: 'tshirt', longSleeve: true, shirtMap: TEX.thriller(), shirt: '#b8121a', collar: '#b8121a', pants: '#a60f18', boots: '#0e0e0e' }),
  motown: () => ({ type: 'tshirt', longSleeve: true, shirtMap: TEX.sequin(), shirt: '#0b0b0e', collar: '#0b0b0e', pants: '#0a0a0c', boots: '#050505' }),
  bad: () => ({ type: 'tshirt', longSleeve: true, shirtMap: TEX.buckles(), shirt: '#0d0d10', collar: '#0d0d10', pants: '#0b0b0d', boots: '#050505' }),
  nineties: () => ({ type: 'tshirt', longSleeve: true, shirtMap: TEX.military(), shirt: '#9e0f1a', collar: '#9e0f1a', pants: '#0b0b0d', boots: '#050505' }),
  late: () => ({ type: 'tshirt', longSleeve: true, shirtMap: TEX.sequin('#16161a'), shirt: '#16161a', collar: '#16161a', pants: '#0b0b0d', boots: '#050505' }),
};

export function createMJ(era, outfit = era, extra = {}) {
  const A = ERAS[era];
  const P = createPerson({ name: 'mj_' + era, seed: 58, height: A.height, headH: A.headH, skin: A.skin,
    face: { ...FACE, child: A.child }, hair: A.hair || { style: 'short', color: '#0d0907', volume: 0.03 }, build: A.build, legRatio: A.legRatio,
    outfit: OUTFITS[outfit](), ...extra });
  if (A.afro) P.afro = addAfro(P, A.afro, 5);
  if (A.long) P.longHair = addLongHair(P, A.long);
  if (['motown', 'bad', 'late'].includes(outfit)) addSocks(P);
  if (outfit === 'motown') { P.hat = addFedora(P); P.glove = addGlove(P); }
  return P;
}

// Jackson brothers (generic figures with afros – seen only from a distance / as silhouettes)
export function createBrother(i, outfitFn = OUTFITS.kid11, scale = 1) {
  const R = rng(80 + i);
  const P = createPerson({ name: 'bro' + i, seed: 80 + i, height: (1.5 + i * 0.07) * scale, headH: 0.215, skin: ['#6e432c', '#76482f', '#7c4e33', '#714630'][i % 4],
    face: { ...FACE, child: 0.4 - i * 0.08, jaw: 0.95 + R() * 0.15 }, hair: { style: 'short', color: '#0d0907', volume: 0.03 }, build: { ...SLIM, shoulder: 0.18 + i * 0.006 }, legRatio: 0.58, outfit: outfitFn() });
  P.afro = addAfro(P, 1.0 + R() * 0.25, 10 + i); return P;
}

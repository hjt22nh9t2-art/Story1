// Schauplätze der Folge „Napoleon“. Jede Funktion liefert { scene, ...Objekte }.
import * as THREE from 'three';
import { createStage, cloudField, house, M, BOX, SPH, SPHlo, CYL, CONE, cobbleTex, palm, tree, cypress, cannon, ship, flagPole, candle, book, terrain, sea, particles, lightShaft, canvasTex, textPlane, tileTex, woodTex, plasterTex, groundTex, flagTex, fleur, eagle } from '/assets/stage.js';
import { createPerson, bakePerson, mat, royalCrown, idle, handsBehind } from '/assets/chibi.js';
import { rng, fbm } from '/assets/lib.js';

export const NAP = { hairStyle: 'fringe', hair: '#3a281b', brows: '#2a1d14', skin: '#f3cfa8' };
const uniformFR = { coat: '#24407e', cuffs: '#c8262e', collar: '#c8262e', vest: '#f2f0ea', pants: '#f2f0ea', lapels: '#f2f0ea' };

function crowdPerson(r, kind) {
  const skins = ['#f2c9a0', '#e9b98f', '#f5d3b0', '#d9a77d', '#eec29a'];
  const hairs = ['#3b2a1e', '#5a3a22', '#1f1712', '#8a5a30', '#c9b28a', '#6b4a2e'];
  const pick = (a) => a[Math.floor(r() * a.length)];
  const base = { skin: pick(skins), hair: pick(hairs), hairStyle: pick(['short', 'short', 'long', 'fringe']) };
  if (kind === 'citizen') {
    const woman = r() < 0.4;
    if (woman) return { ...base, hairStyle: 'long', coat: pick(['#9b3d3d', '#3d5a8a', '#6b7d4a', '#b58a4a', '#7a5a8a']), dress: pick(['#c9b28a', '#8a4a3a', '#4a5a7a', '#d8d0c0']), vest: '#f2eee2', lapels: null, buttons: false, tails: false, hat: r() < 0.6 ? 'bonnet' : null, hatColor: '#f5f1e6' };
    return { ...base, coat: pick(['#5a4a3a', '#3d5a8a', '#7a3a2a', '#4a5a3a', '#6b6b6b', '#2f3d5a']), pants: pick(['#c9b28a', '#5a4a3a', '#d8d0c0', '#3a3a3a']), vest: pick(['#e8dcc0', '#c84a3a', '#f2eee2']), lapels: null, tails: r() < 0.5, hat: pick(['phrygian', 'phrygian', 'tricorne', null, 'bicorneSmall']), mustache: r() < 0.25 };
  }
  if (kind === 'noble') return { ...base, hairStyle: 'wig', hair: '#e9e4da', coat: pick(['#3a2a5a', '#5a1a2a', '#1a3a2a', '#2a2a3a', '#6a4a1a']), vest: '#f0e6c8', pants: '#efe6d0', lapels: '#e0c060', epaulettes: r() < 0.3, sash: r() < 0.3 ? '#c8262e' : null, belly: r() * 0.6 };
  if (kind === 'lady') return { ...base, hairStyle: 'long', coat: pick(['#e8d8e8', '#f2eee2', '#d8e0f0', '#f0e0c8']), dress: pick(['#f2eee2', '#e8d8e8', '#d8e0f0', '#f6efe0']), vest: null, lapels: null, buttons: false, tails: false };
  if (kind === 'soldier') return { ...base, ...uniformFR, hat: 'shako', mustache: r() < 0.5, hairStyle: 'short' };
  if (kind === 'guard') return { ...base, ...uniformFR, hat: 'bearskin', mustache: true, hairStyle: 'short' };
  if (kind === 'winter') return { ...base, coat: pick(['#5a5a5a', '#4a4a52', '#6a5a4a', '#3a3a4a']), coatLong: true, tails: false, pants: '#5a5a5a', vest: null, lapels: null, hat: pick(['shako', 'bicorneSmall', 'cap']), hatColor: '#3a3a3a', mustache: true, beard: r() < 0.4 };
  if (kind === 'deputy') return { ...base, coat: '#f2eee2', coatLong: true, tails: false, sash: '#1f3d8f', vest: null, lapels: '#c8262e', hat: 'cap', hatColor: '#b0202a' };
  if (kind === 'cadet') return { ...base, child: true, coat: '#2a4a8c', vest: '#e04a3a', pants: '#f2f0ea', lapels: '#e04a3a', hairStyle: pick(['short', 'fringe', 'wig']), hair: pick(['#3b2a1e', '#8a5a30', '#c9a26a', '#5a3a22']) };
  return base;
}
// Menge: Liste von Positionen -> gebackene Meshes
export function crowd(scene, places, kind, seed = 1, { face = null, expr = null } = {}) {
  const r = rng(seed); const out = [];
  for (const [x, z, ry = 0] of places) {
    const P = createPerson(crowdPerson(r, typeof kind === 'function' ? kind(r) : kind));
    const e = expr ? expr(r) : ['flat', 'smile', 'open', 'frown'][Math.floor(r() * 4)]; P.expr(e, (r() - 0.5) * 0.8); P.look((r() - 0.5), 0);
    P.head.rotation.y = (r() - 0.5) * 0.5; P.armL.sh.rotation.x = (r() - 0.5) * 0.4; P.armR.sh.rotation.x = (r() - 0.5) * 0.4;
    const m = bakePerson(P); m.position.set(x, 0, z); m.rotation.y = face != null ? Math.atan2(face[0] - x, face[1] - z) : ry; m.scale.setScalar(0.94 + r() * 0.12);
    m.userData.ph = r() * 10; scene.add(m); out.push(m);
  }
  return out;
}
export function bob(list, t, amp = 0.03, rate = 2) { for (const m of list) { m.position.y = Math.max(0, Math.sin(t * rate + m.userData.ph)) * amp; } }

// =============== Notre-Dame (Krönung)
export function cathedral() {
  const st = createStage({ noSky: true, top: '#1a1410', sun: [6, 22, -18], sunColor: '#ffd9a0', sunI: 2.4, hemiI: 0.9, hemiSky: '#ffe2b8', hemiGround: '#3a2a1a', shadowSize: 22, shadowCenter: [0, 0, -12] });
  const s = st.scene; s.fog = new THREE.Fog('#2a1f17', 30, 70);
  const stone = new THREE.MeshStandardMaterial({ color: '#cfc2a6', map: plasterTex('#cfc2a6', 7), roughness: 0.9 });
  const floor = M(s, new THREE.PlaneGeometry(30, 60), new THREE.MeshStandardMaterial({ map: tileTex('#e8dcc4', '#8a7a62', 8), roughness: 0.6 }), [0, 0, -14], [-Math.PI / 2, 0, 0]);
  floor.material.map.repeat.set(4, 8);
  // Teppich
  M(s, BOX, mat('#a3162a', { rough: 0.95 }), [0, 0.01, -8], [0, 0, 0], [2.2, 0.02, 30]);
  M(s, BOX, mat('#e0b23a', { rough: 0.5 }), [-1.12, 0.012, -8], [0, 0, 0], [0.08, 0.02, 30]); M(s, BOX, mat('#e0b23a', { rough: 0.5 }), [1.12, 0.012, -8], [0, 0, 0], [0.08, 0.02, 30]);
  // Pfeiler + Spitzbögen
  const arch = (w, h) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.3, 0); sh.lineTo(-w / 2 - 0.3, h + w * 0.9); sh.lineTo(w / 2 + 0.3, h + w * 0.9); sh.lineTo(w / 2 + 0.3, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h); sh.quadraticCurveTo(w / 2, h + w * 0.55, 0, h + w * 0.8); sh.quadraticCurveTo(-w / 2, h + w * 0.55, -w / 2, h); sh.lineTo(-w / 2, 0); return new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }); };
  for (const x of [-4.2, 4.2]) {
    for (let z = 4; z >= -28; z -= 4) {
      M(s, CYL, stone, [x, 4.5, z], [0, 0, 0], [0.45, 9, 0.45]); M(s, BOX, stone, [x, 9.1, z], [0, 0, 0], [1.1, 0.3, 1.1]); M(s, BOX, stone, [x, 0.15, z], [0, 0, 0], [1.1, 0.3, 1.1]);
      if (z > -28) { const a = M(s, arch(3.1, 6.2), stone, [x, 0, z - 2], [0, Math.PI / 2, 0]); a.position.x = x - 0.25 * Math.sign(-x) * 0; }
      // Banner (Trikolore)
      const bn = M(s, new THREE.PlaneGeometry(0.9, 2.4), mat('#fff', { map: flagTex('fr'), side: THREE.DoubleSide }), [x * 0.88, 6.5, z], [0, x > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI / 2]);
    }
    // Obergaden-Wand mit Fenstern
    M(s, BOX, stone, [x * 1.07, 14, -12], [0, 0, 0], [0.5, 10, 36]);
    for (let z = 2; z >= -26; z -= 4) { M(s, BOX, mat('#4a62c8', { emissive: 0x3a52b8, ei: 0.8 }), [x * 1.04, 13, z - 0.3], [0, 0, 0], [0.1, 2.6, 0.45]); M(s, BOX, mat('#c84a5a', { emissive: 0xa83a4a, ei: 0.8 }), [x * 1.04, 13, z + 0.3], [0, 0, 0], [0.1, 2.6, 0.45]); }
    // Seitenschiff dunkel
    M(s, BOX, mat('#4a3e30'), [x * 2.1, 6, -12], [0, 0, 0], [0.4, 12, 40]);
  }
  // Gewölbe
  const vault = M(s, new THREE.CylinderGeometry(4.5, 4.5, 40, 24, 1, true, Math.PI / 2, Math.PI), mat('#a8987a', { side: THREE.DoubleSide }), [0, 18.5, -12], [Math.PI / 2, 0, 0]);
  vault.scale.set(1, 1, 1.25);
  // Rückwand mit Rosette
  M(s, BOX, stone, [0, 12, -30], [0, 0, 0], [12, 24, 0.6]);
  const rose = canvasTex(1024, 1024, (g, W) => {
    g.fillStyle = '#20140c'; g.fillRect(0, 0, W, W); const c = W / 2; const cols = ['#2f5fd8', '#d8283a', '#e8b23a', '#2a9a6a', '#7a3ad8', '#3a8ad8'];
    for (let ring = 6; ring >= 1; ring--) { const n = ring * 8; for (let i = 0; i < n; i++) { g.fillStyle = cols[(i + ring) % cols.length]; g.beginPath(); g.moveTo(c, c); g.arc(c, c, ring * 78, (i / n) * Math.PI * 2, ((i + 0.82) / n) * Math.PI * 2); g.closePath(); g.fill(); } g.strokeStyle = '#20140c'; g.lineWidth = 10; g.beginPath(); g.arc(c, c, ring * 78, 0, 7); g.stroke(); }
    g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(c, c, 60, 0, 7); g.fill();
  });
  const roseM = M(s, new THREE.CircleGeometry(3.6, 48), new THREE.MeshStandardMaterial({ map: rose, emissive: '#ffffff', emissiveMap: rose, emissiveIntensity: 1.6 }), [0, 15, -29.65], [0, 0, 0], 1, false);
  for (const x of [-3, -1, 1, 3]) M(s, BOX, mat('#5a7ad8', { emissive: 0x4a62c8, ei: 1.1 }), [x, 7.5, -29.65], [0, 0, 0], [0.9, 4.2, 0.05], false);
  // Chor-Podest + Altar
  for (let i = 0; i < 4; i++) M(s, BOX, mat('#d9ccb0'), [0, 0.12 + i * 0.24, -18 - i * 0.6], [0, 0, 0], [8, 0.24, 6 - i * 1.2 + 6]);
  M(s, BOX, mat('#d9ccb0'), [0, 0.48, -27], [0, 0, 0], [8, 0.96, 6]);
  M(s, BOX, mat('#a3162a', { rough: 0.95 }), [0, 1.0, -21], [0, 0, 0], [6, 0.02, 6]);
  M(s, BOX, mat('#f2ead6'), [0, 1.55, -26], [0, 0, 0], [3.2, 1.1, 1.0]); M(s, BOX, mat('#d9a83a', { rough: 0.35, emissive: 0x2a1c00 }), [0, 2.12, -26], [0, 0, 0], [3.3, 0.06, 1.1]);
  M(s, BOX, mat('#e2b33a', { rough: 0.3, emissive: 0x3a2800 }), [0, 3.1, -26], [0, 0, 0], [0.1, 1.6, 0.1]); M(s, BOX, mat('#e2b33a', { rough: 0.3, emissive: 0x3a2800 }), [0, 3.45, -26], [0, 0, 0], [0.8, 0.1, 0.1]);
  const candles = []; for (const x of [-1.3, -0.7, 0.7, 1.3]) { const c = candle(1, 0.5); c.position.set(x, 2.15, -26); s.add(c); candles.push(c); }
  // Thron des Papstes
  const throne = new THREE.Group(); throne.position.set(-2.6, 1.0, -22.2); s.add(throne);
  M(throne, BOX, mat('#e2b33a', { rough: 0.35 }), [0, 0.45, 0], [0, 0, 0], [1.0, 0.9, 0.9]); M(throne, BOX, mat('#a3162a'), [0, 1.3, -0.4], [0, 0, 0], [1.0, 1.9, 0.15]); M(throne, BOX, mat('#e2b33a'), [0, 2.3, -0.4], [0, 0, 0], [1.2, 0.15, 0.2]);
  // Kissen mit Krone (für die Krönung)
  const cushion = new THREE.Group(); cushion.position.set(1.6, 1.0, -21.2); s.add(cushion);
  M(cushion, CYL, mat('#e2b33a'), [0, 0.45, 0], [0, 0, 0], [0.12, 0.9, 0.12]); M(cushion, BOX, mat('#7a1424'), [0, 0.95, 0], [0, 0, 0], [0.7, 0.18, 0.7]);
  const crown = royalCrown(0.95); crown.position.set(0, 1.05, 0); cushion.add(crown);
  // Lichtstrahlen von der Rosette
  const shafts = []; for (const [x, rx] of [[-1.5, 0.5], [1.2, 0.55], [0, 0.48]]) { const l = lightShaft({ r: 2.2, h: 24, opacity: 0.07 }); l.position.set(x, 15, -29); l.rotation.x = rx + Math.PI; s.add(l); shafts.push(l); }
  // Warmes Licht im Chor
  const pl = new THREE.PointLight('#ffb866', 40, 18, 1.6); pl.position.set(0, 5, -22); s.add(pl);
  const pl2 = new THREE.PointLight('#ffcf8a', 22, 24, 1.6); pl2.position.set(0, 6, -6); s.add(pl2);
  // Gäste
  const places = []; for (let row = 0; row < 7; row++) for (let i = 0; i < 4; i++) { places.push([-1.6 - i * 0.75, 1.5 - row * 1.5]); places.push([1.6 + i * 0.75, 1.5 - row * 1.5]); }
  const guests = crowd(s, places.filter(([x, z]) => z > -10.5 && z < 3), (r) => (r() < 0.35 ? 'lady' : r() < 0.4 ? 'guard' : 'noble'), 11, { face: [0, -20], expr: (r) => (r() < 0.5 ? 'open' : 'smile') });
  const guards = crowd(s, [[-3.6, -18.5], [3.6, -18.5], [-3.6, -15.5], [3.6, -15.5]], 'guard', 12, { face: [0, -18] });
  return { scene: s, st, crown, cushion, throne, candles, guests, guards, shafts };
}

// =============== St. Helena (Außen): Insel im Ozean, Haus Longwood, Klippe
export function stHelena() {
  const st = createStage({ top: '#4f7fb5', horizon: '#c9d9e6', sun: [-20, 18, 10], sunColor: '#ffe6c4', sunI: 2.8, hemiI: 1.2, shadowSize: 18, shadowCenter: [0, 6, 0], skyR: 700 });
  const s = st.scene; s.fog = new THREE.Fog('#b8cad8', 120, 520);
  const water = sea({ size: 1100, color: '#2b6f99', seg: 160 }); s.add(water);
  const isl = terrain({ size: 120, seg: 160, color: '#6f8a4c', fn: (x, z) => { const d = Math.hypot(x * 1.1, z) / 45; const base = Math.max(0, 1 - d * d) * 14; return base + fbm(x / 9, z / 9, 4) * 4 * Math.max(0, 1 - d) - (d > 0.9 ? (d - 0.9) * 40 : 0) - 1.2; } });
  isl.material.vertexColors = true; { const p = isl.geometry.attributes.position; const col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const y = p.getY(i); const c = new THREE.Color(y < 1.5 ? '#8a7258' : y < 4 ? '#7d8a52' : '#5e8a44').offsetHSL(0, 0, fbm(p.getX(i) / 4, p.getZ(i) / 4, 2) * 0.08); col.set([c.r, c.g, c.b], i * 3); } isl.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3)); isl.material.color.set('#ffffff'); }
  s.add(isl);
  // Haus Longwood (lang, niedrig, gelblich)
  const lw = house({ w: 7, h: 2.6, d: 3, wall: '#e7d8b0', roof: '#7a5a4a', style: 'paris', floors: 1, seed: 21 }); lw.position.set(-6, 0, -8); s.add(lw);
  const hy = (x, z) => { const d = Math.hypot(x * 1.1, z) / 45; return Math.max(0, 1 - d * d) * 14 + fbm(x / 9, z / 9, 4) * 4 * Math.max(0, 1 - d) - (d > 0.9 ? (d - 0.9) * 40 : 0) - 1.2; };
  lw.position.y = hy(-6, -8) - 0.3;
  for (let i = 0; i < 9; i++) { const r = rng(40 + i); const x = -14 + r() * 20, z = -16 + r() * 12; const tr = tree(50 + i, { h: 2.4, crown: '#4f7a3a' }); tr.position.set(x, hy(x, z) - 0.2, z); s.add(tr); }
  // Klippen-Standpunkt für Napoleon
  const cliff = { x: 30, z: 18 }; cliff.y = hy(cliff.x, cliff.z);
  return { scene: s, st, water, isl, cliff, hy, house: lw };
}

// =============== Ajaccio (Hafenstadt)
export function ajaccio() {
  const st = createStage({ top: '#4a8fd8', horizon: '#d6ecf7', sun: [10, 14, 8], sunColor: '#fff0d0', sunI: 3.4, hemiI: 1.3, shadowSize: 16, shadowCenter: [0, 0, -3] });
  const s = st.scene; s.fog = new THREE.Fog('#cfe3ef', 60, 220);
  M(s, new THREE.PlaneGeometry(40, 14), new THREE.MeshStandardMaterial({ map: cobbleTex('#c7b18e'), roughness: 0.9 }), [0, 0, -2], [-Math.PI / 2, 0, 0]);
  M(s, BOX, mat('#bfae90'), [0, -0.25, 5.2], [0, 0, 0], [40, 0.5, 0.6]);
  const water = sea({ size: 300, color: '#2f8ab0', seg: 100 }); water.position.set(0, -0.6, 150); s.add(water);
  const walls = ['#e8b77d', '#e6a07a', '#f1d7a0', '#d98f6a', '#efc98f', '#e7b6a0', '#f0dcb0'];
  for (let i = 0; i < 9; i++) { const h = house({ seed: i + 3, wall: walls[i % walls.length], w: 3.2, h: 4.4 + (i % 3) * 0.9, d: 4, floors: 2 + (i % 2), shutters: ['#3f7a54', '#2f6a8a', '#7a4a2a'][i % 3] }); h.position.set(-13 + i * 3.25, 0, -6.5); s.add(h); }
  // Berge im Hintergrund
  for (let i = 0; i < 7; i++) { const r = rng(70 + i); M(s, CONE, mat(['#6f8a6a', '#7a8f72', '#8a9a80'][i % 3], { rough: 1 }), [-60 + i * 22, 10, -70 - r() * 30], [0, r(), 0], [18 + r() * 10, 26 + r() * 12, 18]); }
  for (const x of [-9, 6, 14]) { const p = palm(x, 4); p.position.set(x, 0, -3.2); s.add(p); }
  // Boote am Kai
  for (const [x, z, ry] of [[-6, 10, 0.3], [5, 14, -0.2], [16, 22, 0.1]]) { const b = ship(x, { hull: '#7a4a2a', s: 0.7 }); b.position.set(x, -0.6, z); b.rotation.y = ry; s.add(b); }
  return { scene: s, st, water };
}

// =============== Brienne (Militärschule, Hof)
export function brienne() {
  const st = createStage({ top: '#7aa6d6', horizon: '#e4eef4', sun: [-8, 12, 10], sunI: 3.0, hemiI: 1.3, shadowSize: 14 });
  const s = st.scene; s.fog = new THREE.Fog('#dde8ee', 40, 160);
  M(s, new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ map: groundTex('#cdbd98', 4, 20, 30), roughness: 1 }), [0, 0, -5], [-Math.PI / 2, 0, 0]);
  const school = house({ w: 18, h: 6, d: 5, wall: '#efe4cc', roof: '#4a5560', style: 'paris', floors: 2, seed: 9, sign: 'ÉCOLE MILITAIRE DE BRIENNE' }); school.position.set(0, 0, -10); s.add(school);
  for (const x of [-12, -8, 8, 12]) { const t = tree(x + 30, { h: 3.4 }); t.position.set(x, 0, -4); s.add(t); }
  // Bank
  const bench = new THREE.Group(); bench.position.set(3.2, 0, -1.5); s.add(bench);
  M(bench, BOX, woodTex('#7a5232', 3) ? new THREE.MeshStandardMaterial({ map: woodTex('#8a5a32', 3) }) : '#8a5a32', [0, 0.45, 0], [0, 0, 0], [1.8, 0.08, 0.5]);
  for (const x of [-0.75, 0.75]) M(bench, BOX, '#5a3a22', [x, 0.22, 0], [0, 0, 0], [0.08, 0.44, 0.45]);
  M(bench, BOX, '#8a5a32', [0, 0.8, -0.22], [0, 0, 0], [1.8, 0.4, 0.06]);
  const fl = flagPole('royal', { h: 5 }); fl.position.set(-6, 0, -7); s.add(fl);
  return { scene: s, st, bench, flag: fl };
}

// =============== Paris 1789 (Straße mit Menschenmenge)
export function paris1789() {
  const st = createStage({ top: '#6c8fb8', horizon: '#e7e0d0', sun: [12, 14, 6], sunColor: '#ffe8c0', sunI: 3.0, hemiI: 1.2, shadowSize: 18, shadowCenter: [0, 0, -6] });
  const s = st.scene; s.fog = new THREE.Fog('#d8d4c8', 30, 140);
  M(s, new THREE.PlaneGeometry(14, 80), new THREE.MeshStandardMaterial({ map: cobbleTex('#a99a84'), roughness: 0.95 }), [0, 0, -20], [-Math.PI / 2, 0, 0]).material.map.repeat.set(4, 22);
  const walls = ['#e7dcc6', '#d8ccb4', '#efe6d4', '#cfc0a4', '#e2d4b8'];
  for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { const h = house({ seed: i * 2 + (sd > 0), wall: walls[(i + (sd > 0 ? 2 : 0)) % walls.length], w: 4, h: 6 + (i % 2), d: 5, floors: 3, style: 'paris', shutters: '#4a5a6a' }); h.position.set(sd * 6.5, 0, 6 - i * 4.2); h.rotation.y = -sd * Math.PI / 2; s.add(h); }
  // Bastille in der Ferne
  const bast = new THREE.Group(); bast.position.set(0, 0, -48); s.add(bast);
  const stoneM = new THREE.MeshStandardMaterial({ color: '#8a8070', map: plasterTex('#8a8070', 12), roughness: 1 });
  M(bast, BOX, stoneM, [0, 6, 0], [0, 0, 0], [16, 12, 6]);
  for (const x of [-8, -2.7, 2.7, 8]) { M(bast, CYL, stoneM, [x, 7.5, 2], [0, 0, 0], [1.8, 15, 1.8]); for (let k = 0; k < 8; k++) M(bast, BOX, stoneM, [x + Math.cos(k) * 1.75, 15.3, 2 + Math.sin(k) * 1.75], [0, -k, 0], [0.5, 0.7, 0.5]); }
  // Menge
  const places = []; const r = rng(4); for (let i = 0; i < 70; i++) places.push([(r() - 0.5) * 8.5, 2 - r() * 26]);
  const people = crowd(s, places, 'citizen', 21, { face: [0, -60], expr: (rr) => (rr() < 0.6 ? 'open' : 'grin') });
  const flags = []; for (let i = 0; i < 9; i++) { const f = flagPole('fr', { h: 3.2, w: 1.1, fh: 0.7 }); f.position.set((r() - 0.5) * 7, 0, 1 - r() * 22); f.rotation.y = 0.3; s.add(f); flags.push(f); }
  return { scene: s, st, people, flags };
}

// =============== Saal mit fallender Krone (alte Ordnung)
export function royalRoom() {
  const st = createStage({ noSky: true, top: '#0e1220', sun: [4, 10, 6], sunColor: '#ffe0b0', sunI: 2.4, hemiI: 0.6, shadowSize: 6 });
  const s = st.scene;
  const wall = canvasTex(512, 512, (g) => { g.fillStyle = '#1d2f6e'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#d9b03a'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) fleur(g, x * 128 + 64 + (y % 2) * 64, y * 128 + 64, 26); }, { repeat: [3, 2] });
  M(s, new THREE.PlaneGeometry(14, 8), new THREE.MeshStandardMaterial({ map: wall, roughness: 0.8 }), [0, 4, -3]);
  M(s, new THREE.PlaneGeometry(14, 10), new THREE.MeshStandardMaterial({ map: tileTex('#e8dcc4', '#3a2e24', 10), roughness: 0.5 }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
  M(s, BOX, '#e2b33a', [0, 0.7, -3], [0, 0, 0], [14, 0.1, 0.1]);
  const ped = new THREE.Group(); s.add(ped); M(ped, CYL, mat('#efe6d6'), [0, 0.6, 0], [0, 0, 0], [0.35, 1.2, 0.35]); M(ped, BOX, mat('#efe6d6'), [0, 1.25, 0], [0, 0, 0], [0.9, 0.1, 0.9]);
  M(ped, BOX, mat('#7a1424'), [0, 1.38, 0], [0, 0, 0], [0.75, 0.18, 0.75]);
  for (const [x, z] of [[-0.37, -0.37], [0.37, -0.37], [-0.37, 0.37], [0.37, 0.37]]) M(ped, SPHlo, mat('#e2b33a'), [x, 1.42, z], [0, 0, 0], 0.05);
  const crown = royalCrown(1.4); crown.position.set(0, 1.47, 0); s.add(crown);
  const spot = new THREE.SpotLight('#fff0d0', 60, 14, 0.4, 0.5, 1.4); spot.position.set(0, 6, 2); spot.target.position.set(0, 1.4, 0); spot.castShadow = true; s.add(spot, spot.target);
  return { scene: s, st, crown };
}

// =============== Toulon (Hügel über dem Hafen)
export function toulon() {
  const st = createStage({ top: '#6f9ccc', horizon: '#e9e2cf', sun: [-10, 9, 12], sunColor: '#ffd9a8', sunI: 3.0, hemiI: 1.2, shadowSize: 12, shadowCenter: [0, 0, 0] });
  const s = st.scene; s.fog = new THREE.Fog('#e0d8c4', 110, 420);
  const hill = terrain({ size: 60, seg: 90, color: '#8a9a5a', fn: (x, z) => (z > 6 ? -(z - 6) * 1.2 : 0) + fbm(x / 8, z / 8, 3) * 0.5 - Math.max(0, -z - 10) * 0.0 }); s.add(hill);
  const water = sea({ size: 500, color: '#3a86ad', seg: 100 }); water.position.set(0, -14, 120); s.add(water);
  // Mauer
  for (let i = -6; i <= 6; i++) M(s, BOX, mat('#b8a888', { map: plasterTex('#b8a888', i + 20) }), [i * 1.05, 0.45, 3.5], [0, 0, 0], [1.0, 0.9 + (i % 2) * 0.15, 0.7]);
  const cannons = []; for (const x of [-4.5, -1.5, 4.0]) { const c = cannon(1.1); c.position.set(x, 0, 2.2); s.add(c); cannons.push(c); }
  // Kartentisch
  const table = new THREE.Group(); table.position.set(1.5, 0, -0.5); s.add(table);
  M(table, BOX, new THREE.MeshStandardMaterial({ map: woodTex('#7a5232', 5) }), [0, 0.85, 0], [0, 0, 0], [1.6, 0.08, 1.0]);
  for (const [x, z] of [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]]) M(table, BOX, '#5a3a22', [x, 0.42, z], [0, 0, 0], [0.07, 0.84, 0.07]);
  const plan = canvasTex(512, 360, (g, W, H) => { g.fillStyle = '#efe2c0'; g.fillRect(0, 0, W, H); g.strokeStyle = '#6a5a3a'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 220); g.bezierCurveTo(140, 160, 260, 280, 512, 190); g.stroke(); g.fillStyle = '#9ec0d0'; g.beginPath(); g.moveTo(0, 220); g.bezierCurveTo(140, 160, 260, 280, 512, 190); g.lineTo(512, 360); g.lineTo(0, 360); g.fill(); g.strokeStyle = '#c8262e'; g.lineWidth = 6; for (const [x, y] of [[120, 120], [300, 90], [420, 140]]) { g.beginPath(); g.moveTo(x - 14, y - 14); g.lineTo(x + 14, y + 14); g.moveTo(x + 14, y - 14); g.lineTo(x - 14, y + 14); g.stroke(); } g.setLineDash([12, 10]); g.beginPath(); g.moveTo(120, 120); g.quadraticCurveTo(220, 260, 330, 250); g.stroke(); });
  M(table, new THREE.PlaneGeometry(1.4, 0.95), new THREE.MeshStandardMaterial({ map: plan }), [0, 0.9, 0], [-Math.PI / 2, 0, 0.05]);
  // Stadt + Hafen + Schiffe unten
  const walls = ['#e8c89a', '#efe0c0', '#d9a888', '#e4d0a8'];
  for (let i = 0; i < 16; i++) { const r = rng(90 + i); const h = house({ seed: 100 + i, wall: walls[i % 4], w: 3, h: 3 + r() * 2, d: 3, floors: 2 }); h.position.set(-30 + i * 4 + r(), -14, 40 + r() * 6); h.rotation.y = Math.PI; s.add(h); }
  const ships = []; for (const [x, z, kind] of [[-14, 70, 'uk'], [6, 82, 'uk'], [22, 66, 'uk'], [-2, 58, 'uk']]) { const sh = ship(x, { flag: kind, s: 1.6 }); sh.position.set(x, -13.9, z); sh.rotation.y = 0.4; s.add(sh); ships.push(sh); }
  return { scene: s, st, cannons, table, water, ships };
}

// =============== Saint-Cloud: Saal des Rats der Fünfhundert
export function hall() {
  const st = createStage({ noSky: true, top: '#2a2018', sun: [-10, 12, 4], sunColor: '#fff0d8', sunI: 2.2, hemiI: 1.2, hemiSky: '#fff1dc', hemiGround: '#5a4a3a', shadowSize: 14, shadowCenter: [0, 0, -4] });
  const s = st.scene;
  M(s, new THREE.PlaneGeometry(20, 30), new THREE.MeshStandardMaterial({ map: tileTex('#d8c8a8', '#a88f6a', 8), roughness: 0.5 }), [0, 0, -6], [-Math.PI / 2, 0, 0]).material.map.repeat.set(3, 4);
  const wallM = new THREE.MeshStandardMaterial({ color: '#efe6d2', map: plasterTex('#efe6d2', 31) });
  M(s, BOX, wallM, [-7, 5, -6], [0, 0, 0], [0.4, 10, 30]); M(s, BOX, wallM, [7, 5, -6], [0, 0, 0], [0.4, 10, 30]); M(s, BOX, wallM, [0, 5, -18], [0, 0, 0], [14, 10, 0.4]);
  for (let z = 4; z >= -14; z -= 4.5) { M(s, BOX, mat('#bcd2ee', { emissive: 0xaec4e0, ei: 0.9 }), [-6.78, 4.5, z], [0, 0, 0], [0.06, 5, 1.8], false); M(s, BOX, mat('#bcd2ee', { emissive: 0xaec4e0, ei: 0.9 }), [6.78, 4.5, z], [0, 0, 0], [0.06, 5, 1.8], false); }
  // Rednerpult + Tür hinten
  M(s, BOX, mat('#6a3a22'), [0, 0.6, -14], [0, 0, 0], [2.4, 1.2, 1]); M(s, BOX, mat('#e2b33a'), [0, 1.22, -14], [0, 0, 0], [2.5, 0.06, 1.05]);
  const door = M(s, BOX, mat('#e8d8b8'), [0, 0, 0], [0, 0, 0], [0.01, 0.01, 0.01]);
  M(s, BOX, mat('#4a2a1a'), [-6.75, 1.6, -9], [0, 0, 0], [0.1, 3.2, 2.2]);
  // Abgeordnete auf Bänken
  const places = []; for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) { places.push([-5 + i * 0.9, -3 - row * 1.6]); if (i < 4) places.push([1.8 + i * 0.9, -3 - row * 1.6]); }
  const deps = crowd(s, places, 'deputy', 31, { face: [0, 8], expr: (r) => (r() < 0.6 ? 'open' : 'frown') });
  for (let row = 0; row < 4; row++) { M(s, BOX, '#7a4a2a', [-2.7, 0.4, -2.6 - row * 1.6], [0, 0, 0], [5.2, 0.12, 0.4]); M(s, BOX, '#7a4a2a', [3.15, 0.4, -2.6 - row * 1.6], [0, 0, 0], [3.4, 0.12, 0.4]); }
  return { scene: s, st, deps };
}

// =============== Arbeitszimmer (Code civil, Zensur, Abdankung, St. Helena innen)
export function study() {
  const st = createStage({ noSky: true, top: '#1e1610', sun: [-5, 7, 3], sunColor: '#ffe6c0', sunI: 1.4, hemiI: 0.9, hemiSky: '#ffe8c8', hemiGround: '#3a2a1a', shadowSize: 5, shadowCenter: [0, 1, -0.5] });
  const s = st.scene;
  const wood = new THREE.MeshStandardMaterial({ map: woodTex('#6a4024', 8), roughness: 0.6 });
  M(s, new THREE.PlaneGeometry(12, 12), new THREE.MeshStandardMaterial({ map: woodTex('#5a361e', 3), roughness: 0.7 }), [0, 0, 0], [-Math.PI / 2, 0, 0]).material.map.repeat.set(4, 4);
  const wp = canvasTex(512, 512, (g) => { g.fillStyle = '#2f5a3a'; g.fillRect(0, 0, 512, 512); g.fillStyle = 'rgba(230,190,90,0.55)'; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { g.beginPath(); g.ellipse(x * 110 + (y % 2) * 55, y * 110 + 50, 10, 16, 0, 0, 7); g.fill(); } }, { repeat: [4, 2] });
  const wallM = new THREE.MeshStandardMaterial({ map: wp, roughness: 0.8 });
  M(s, new THREE.PlaneGeometry(12, 6), wallM, [0, 3, -3]); M(s, new THREE.PlaneGeometry(12, 6), wallM, [-4, 3, 0], [0, Math.PI / 2, 0]);
  M(s, BOX, wood, [0, 0.6, -2.95], [0, 0, 0], [12, 1.2, 0.08]);
  // Fenster (Licht)
  const win = M(s, BOX, mat('#cfe2f5', { emissive: 0xbfd6ee, ei: 1.3 }), [-3.96, 2.6, 0.5], [0, 0, 0], [0.04, 2.2, 1.4], false);
  M(s, BOX, '#e8e0d0', [-3.94, 2.6, 0.5], [0, 0, 0], [0.06, 2.2, 0.06], false); M(s, BOX, '#e8e0d0', [-3.94, 2.6, 0.5], [0, 0, 0], [0.06, 0.06, 1.4], false);
  const shaft = lightShaft({ r: 1.4, h: 5, opacity: 0.08 }); shaft.position.set(-3.9, 3.6, 0.5); shaft.rotation.set(0, 0, -1.0); s.add(shaft);
  // Regal
  const shelf = new THREE.Group(); shelf.position.set(2.2, 0, -2.7); s.add(shelf);
  M(shelf, BOX, wood, [0, 1.6, 0], [0, 0, 0], [2.2, 3.2, 0.5]);
  const r = rng(12); for (let k = 0; k < 4; k++) for (let i = 0; i < 12; i++) M(shelf, BOX, mat(['#7a1f22', '#1f3d6a', '#2f5a2f', '#6a4a1a', '#3a2a4a'][Math.floor(r() * 5)]), [-0.95 + i * 0.165, 0.45 + k * 0.75 + 0.2, 0.12], [0, 0, (r() - 0.5) * 0.08], [0.13, 0.5 + r() * 0.1, 0.35]);
  // Schreibtisch
  const desk = new THREE.Group(); s.add(desk);
  M(desk, BOX, wood, [0, 0.82, 0], [0, 0, 0], [2.2, 0.1, 1.1]); M(desk, BOX, wood, [-0.85, 0.4, 0], [0, 0, 0], [0.45, 0.8, 1.0]); M(desk, BOX, wood, [0.85, 0.4, 0], [0, 0, 0], [0.45, 0.8, 1.0]);
  M(desk, BOX, mat('#2f5a3a'), [0, 0.875, 0.05], [0, 0, 0], [1.4, 0.01, 0.7]);
  const code = book({ title: 'CODE\nCIVIL\n1804', color: '#7a1f22', w: 0.48, h: 0.64, d: 0.11 }); code.position.set(0.15, 0.94, 0.05); code.rotation.set(-Math.PI / 2, 0, 0.12); desk.add(code);
  const ink = new THREE.Group(); ink.position.set(0.75, 0.88, -0.2); desk.add(ink); M(ink, CYL, mat('#1a1a2a', { rough: 0.2 }), [0, 0.06, 0], [0, 0, 0], [0.07, 0.12, 0.07]);
  M(ink, CYL, mat('#f4f0e6'), [0.02, 0.25, 0], [0, 0, -0.35], [0.008, 0.35, 0.008]); M(ink, SPH, mat('#f4f0e6'), [0.08, 0.38, 0], [0, 0, -0.35], [0.03, 0.12, 0.005]);
  const cnd = candle(3, 0.28); cnd.position.set(-0.75, 0.87, -0.25); desk.add(cnd);
  const cl = new THREE.PointLight('#ffb866', 4, 5, 1.6); cl.position.set(-0.75, 1.35, -0.2); desk.add(cl);
  // Papier zum Unterschreiben
  const paperTex = canvasTex(512, 700, (g, W, H) => { g.fillStyle = '#f3ead2'; g.fillRect(0, 0, W, H); g.fillStyle = '#4a3a2a'; g.font = '700 40px Oswald'; g.textAlign = 'center'; g.fillText('ACTE D’ABDICATION', W / 2, 80); g.font = '24px Montserrat'; for (let i = 0; i < 14; i++) g.fillRect(50, 140 + i * 30, W - 100 - (i % 3) * 40, 4); });
  const paper = M(desk, new THREE.PlaneGeometry(0.42, 0.57), new THREE.MeshStandardMaterial({ map: paperTex }), [-0.1, 0.885, 0.15], [-Math.PI / 2, 0, -0.08]); paper.visible = false;
  // Zeitungen
  const news = new THREE.Group(); news.position.set(-0.45, 0.88, 0.1); desk.add(news); news.visible = false;
  for (let i = 0; i < 5; i++) { const nt = canvasTex(512, 680, (g, W, H) => { g.fillStyle = '#ece4d0'; g.fillRect(0, 0, W, H); g.fillStyle = '#1a1a1a'; g.font = '700 58px Oswald'; g.textAlign = 'center'; g.fillText(['LE MONITEUR', 'JOURNAL DE PARIS', 'LA GAZETTE', 'LE CITOYEN', "L'AMI DU PEUPLE"][i], W / 2, 70); g.fillRect(30, 95, W - 60, 5); for (let k = 0; k < 18; k++) g.fillRect(30 + (k % 2) * 230, 130 + Math.floor(k / 2) * 58, 210, 8); }); M(news, new THREE.PlaneGeometry(0.5, 0.66), new THREE.MeshStandardMaterial({ map: nt }), [i * 0.03, 0.005 + i * 0.006, -i * 0.02], [-Math.PI / 2, 0, (i - 2) * 0.12]); }
  // Stuhl
  const chair = new THREE.Group(); chair.position.set(0, 0, -0.95); s.add(chair);
  M(chair, BOX, mat('#7a1f22'), [0, 0.5, 0], [0, 0, 0], [0.7, 0.12, 0.65]); M(chair, BOX, mat('#7a1f22'), [0, 1.05, -0.3], [0, 0, 0], [0.7, 1.0, 0.1]);
  for (const [x, z] of [[-0.3, -0.28], [0.3, -0.28], [-0.3, 0.28], [0.3, 0.28]]) M(chair, BOX, '#e2b33a', [x, 0.25, z], [0, 0, 0], [0.06, 0.5, 0.06]);
  // Porträt an der Wand
  const frame = new THREE.Group(); frame.position.set(-0.3, 2.7, -2.92); s.add(frame);
  M(frame, BOX, mat('#e2b33a', { rough: 0.35 }), [0, 0, 0], [0, 0, 0], [1.3, 1.6, 0.08]);
  const portrait = M(frame, new THREE.PlaneGeometry(1.1, 1.4), mat('#5a4a3a'), [0, 0, 0.05]);
  return { scene: s, st, desk, code, paper, news, chair, cnd, portrait, frame, shaft, win };
}

// =============== Schlachtfeld (Austerlitz: Morgen, Nebel in den Tälern / Waterloo: grau, Matsch)
export function battlefield({ mood = 'austerlitz' } = {}) {
  const aus = mood === 'austerlitz';
  const st = createStage({ top: aus ? '#7fa6d6' : '#7a8490', horizon: aus ? '#ffd9a8' : '#b8bcc0', sun: aus ? [-30, 6, -20] : [-10, 20, 5], sunColor: aus ? '#ffcf8a' : '#dfe4ea', sunI: aus ? 3.4 : 1.4, hemiI: aus ? 1.1 : 1.6, hemiSky: aus ? '#ffe4c0' : '#c8d0d8', shadowSize: 24, shadowCenter: [0, 0, -8] });
  const s = st.scene; s.fog = new THREE.Fog(aus ? '#f0d8b8' : '#9aa2aa', aus ? 25 : 18, aus ? 150 : 90);
  const g = terrain({ size: 200, seg: 140, color: aus ? '#8aa060' : '#6a6a48', fn: (x, z) => fbm(x / 30, z / 30, 4) * 6 + (z < -30 ? (-30 - z) * 0.12 : 0) }); s.add(g);
  if (!aus) { g.material.color.set('#5e5a40'); }
  const hy = (x, z) => fbm(x / 30, z / 30, 4) * 6 + (z < -30 ? (-30 - z) * 0.12 : 0);
  // Nebelbänke
  const fogTex = canvasTex(256, 128, (c) => { const gr = c.createRadialGradient(128, 64, 10, 128, 64, 128); gr.addColorStop(0, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 256, 128); });
  const mists = []; const r = rng(aus ? 5 : 6);
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(30, 8), new THREE.MeshBasicMaterial({ map: fogTex, transparent: true, opacity: aus ? 0.55 : 0.35, depthWrite: false, color: aus ? '#fff2e0' : '#c8ccd0' })); const x = (r() - 0.5) * 120, z = -10 - r() * 80; m.position.set(x, hy(x, z) + 1 + r() * 1.5, z); s.add(m); mists.push(m); }
  for (let i = 0; i < 14; i++) { const x = (r() - 0.5) * 120, z = -20 - r() * 60; const t = tree(200 + i, { h: 3, crown: aus ? '#6a7a3a' : '#4a5a3a' }); t.position.set(x, hy(x, z), z); s.add(t); }
  return { scene: s, st, ground: g, hy, mists };
}
// Kolonne Soldaten (gebacken) als Block
export function regiment(scene, { kind = 'soldier', rows = 4, cols = 6, dx = 0.8, dz = 0.9, seed = 1, at = [0, 0], hy = () => 0, flag = 'fr', ry = 0 } = {}) {
  const g = new THREE.Group(); g.position.set(at[0], 0, at[1]); g.rotation.y = ry; scene.add(g);
  const places = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) places.push([(c - (cols - 1) / 2) * dx, -r * dz]);
  const men = crowd(g, places, kind, seed, { face: [0, 100], expr: (r) => (r() < 0.6 ? 'flat' : 'frown') });
  let f = null; if (flag) { f = flagPole(flag, { h: 2.8, w: 1.0, fh: 0.66 }); f.position.set(-((cols - 1) / 2) * dx - 0.5, 0, -0.2); g.add(f); }
  g.userData.men = men; g.userData.flag = f; return g;
}

// =============== Moskau brennt (Nacht)
export function moscow() {
  const st = createStage({ top: '#0d0f1c', horizon: '#7a2a14', sun: [10, 10, -30], sunColor: '#ff8a3a', sunI: 1.6, hemiI: 0.45, hemiSky: '#ff9a5a', hemiGround: '#100810', shadowSize: 20 });
  const s = st.scene; s.fog = new THREE.Fog('#3a1a14', 20, 120);
  const g = terrain({ size: 200, seg: 60, color: '#3a3230', fn: (x, z) => fbm(x / 20, z / 20, 2) * 1 }); s.add(g);
  // Kremlmauer
  for (let i = -14; i <= 14; i++) { M(s, BOX, mat('#7a2a22'), [i * 2, 1.6, -24], [0, 0, 0], [2, 3.2, 1]); M(s, BOX, mat('#7a2a22'), [i * 2 - 0.5, 3.45, -24], [0, 0, 0], [0.6, 0.5, 1]); M(s, BOX, mat('#7a2a22'), [i * 2 + 0.5, 3.45, -24], [0, 0, 0], [0.6, 0.5, 1]); }
  // Kirchen mit Zwiebeltürmen
  const onion = (x, z, h, c, s2 = 1) => { const grp = new THREE.Group(); grp.position.set(x, 0, z); s.add(grp); M(grp, CYL, mat('#e8dcc8'), [0, h / 2, 0], [0, 0, 0], [0.9 * s2, h, 0.9 * s2]); const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(Math.sin(t * Math.PI) * (1 - t * 0.6) * 1.2 * s2 + 0.02, t * 2.4 * s2)); } M(grp, new THREE.LatheGeometry(pts, 20), mat(c, { rough: 0.3, metal: 0.2, emissive: 0x2a1000 }), [0, h, 0]); M(grp, CYL, mat('#e2b33a'), [0, h + 2.6 * s2, 0], [0, 0, 0], [0.04, 0.8, 0.04]); return grp; };
  const domes = [[-10, -32, 8, '#2a6a3a'], [-5, -30, 11, '#e2b33a', 1.3], [0, -34, 14, '#e2b33a', 1.5], [5, -31, 9, '#2a4a9a'], [9, -33, 7, '#c8262e'], [-14, -36, 6, '#2a6a3a'], [14, -35, 10, '#e2b33a'], [2, -29, 6, '#7a3a9a']];
  for (const [x, z, h, c, k] of domes) onion(x, z, h, c, k || 1);
  for (let i = 0; i < 14; i++) { const r = rng(300 + i); const h = house({ seed: 300 + i, wall: ['#c8b89a', '#a88a6a', '#d8c8a8'][i % 3], w: 4, h: 4 + r() * 3, d: 4, style: 'paris', floors: 2 }); h.position.set(-26 + i * 4, 0, -18 - r() * 3); s.add(h); }
  // Feuerschein
  const fires = []; for (const [x, z] of [[-8, -26], [3, -27], [12, -25], [-15, -22], [7, -40], [-3, -38]]) { const l = new THREE.PointLight('#ff7a2a', 80, 40, 1.4); l.position.set(x, 4, z); s.add(l); fires.push(l); }
  const flameTex = canvasTex(64, 128, (c) => { const gr = c.createLinearGradient(0, 128, 0, 0); gr.addColorStop(0, 'rgba(255,220,120,1)'); gr.addColorStop(0.4, 'rgba(255,120,30,0.9)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); c.fillStyle = gr; c.beginPath(); c.ellipse(32, 70, 26, 58, 0, 0, 7); c.fill(); });
  const flames = particles({ count: 260, size: 3.2, color: '#ffffff', seed: 77, opacity: 0.85, tex: flameTex }); flames.material.blending = THREE.AdditiveBlending; s.add(flames);
  const smoke = particles({ count: 120, size: 14, color: '#2a1a1a', seed: 78, opacity: 0.45 }); s.add(smoke);
  const embers = particles({ count: 300, size: 0.25, color: '#ffb060', seed: 79, opacity: 0.9 }); embers.material.blending = THREE.AdditiveBlending; s.add(embers);
  return { scene: s, st, fires, flames, smoke, embers };
}

// =============== Winter-Rückzug
export function winter() {
  const st = createStage({ top: '#8a9aac', horizon: '#dfe6ee', sun: [-10, 12, 8], sunColor: '#e6eef8', sunI: 1.6, hemiI: 1.8, hemiSky: '#e8f0f8', hemiGround: '#8a96a8', shadowSize: 18, shadowCenter: [0, 0, -4] });
  const s = st.scene; s.fog = new THREE.Fog('#d6dde6', 12, 70);
  const g = terrain({ size: 200, seg: 120, color: '#eef3f8', fn: (x, z) => fbm(x / 14, z / 14, 3) * 1.6 }); s.add(g);
  const hy = (x, z) => fbm(x / 14, z / 14, 3) * 1.6;
  for (let i = 0; i < 30; i++) { const r = rng(500 + i); const x = (r() - 0.5) * 80, z = -6 - r() * 60; if (Math.abs(x) < 4) continue; const tr = new THREE.Group(); M(tr, CYL, '#3a3430', [0, 1.6, 0], [0, 0, r()], [0.08, 3.2, 0.08]); for (let k = 0; k < 4; k++) M(tr, CYL, '#3a3430', [Math.cos(k * 2) * 0.3, 2 + k * 0.4, Math.sin(k * 2) * 0.3], [Math.cos(k) * 0.9, 0, Math.sin(k * 2) * 0.9], [0.03, 1.0, 0.03]); tr.position.set(x, hy(x, z), z); s.add(tr); }
  const snow = particles({ count: 1800, size: 0.09, color: '#ffffff', seed: 99, opacity: 0.95 }); s.add(snow);
  return { scene: s, st, hy, snow };
}

// =============== Studio (Größenvergleich, Namenstitel, Kerzen)
export function studio({ bg = '#1d2d4f', floor = '#2a3a5a' } = {}) {
  const st = createStage({ noSky: true, top: bg, sun: [4, 8, 8], sunColor: '#fff4e0', sunI: 2.6, hemiI: 1.2, shadowSize: 6 });
  const s = st.scene;
  const back = canvasTex(1024, 1024, (g, W, H) => { const gr = g.createRadialGradient(W / 2, H * 0.45, 40, W / 2, H / 2, W * 0.7); gr.addColorStop(0, '#3a5a9a'); gr.addColorStop(1, bg); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,200,58,0.12)'; g.lineWidth = 4; for (let i = 0; i < 24; i++) { g.beginPath(); g.moveTo(W / 2, H * 0.45); const a = (i / 24) * Math.PI * 2; g.lineTo(W / 2 + Math.cos(a) * W, H * 0.45 + Math.sin(a) * W); g.stroke(); } });
  const wall = M(s, new THREE.PlaneGeometry(16, 16), new THREE.MeshBasicMaterial({ map: back }), [0, 4, -4], [0, 0, 0], 1, false);
  M(s, new THREE.CircleGeometry(4, 48), mat(floor, { rough: 0.6 }), [0, 0.001, 0], [-Math.PI / 2, 0, 0]);
  M(s, new THREE.PlaneGeometry(30, 30), mat('#0e1626'), [0, 0, 0], [-Math.PI / 2, 0, 0]);
  return { scene: s, st, wall };
}

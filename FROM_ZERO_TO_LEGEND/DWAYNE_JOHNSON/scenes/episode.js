// FROM ZERO TO LEGEND – Episode: DWAYNE "THE ROCK" JOHNSON (94 s, 9:16, 30 fps)
// Style: same engine/look as the Michael Jackson episode (cinematic 3D, backlight, haze, beams, glossy floors),
// improved: readable faces in key moments (higher-res skin, stronger brows, smile, People's Eyebrow), key + rim light.
import * as THREE from 'three';
import { createEngine, loadFonts, drawSubtitles, drawLowerThird, drawBigText, W, H, GOLD, SAFE } from '/engine/engine.js';
import * as S from '/engine/sets.js';
import * as ST from '/engine/stage.js';
import { placeCamera, v3, lerp, easeInOut, smooth, clamp01, rng } from '/engine/lib.js';
import { createRock, peoplesEyebrow, createFather, createMother } from '/DWAYNE_JOHNSON/character_design/rock.js';
import { createPerson } from '/engine/character.js';

export const DURATION = 94;
const EP = '/DWAYNE_JOHNSON';
let E, chunks;
const SC = {}, P = {}, X = {};
const ease = easeInOut; const k01 = (t, a, b) => clamp01((t - a) / (b - a));
const std = (c, r = 0.8, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
const phys = (c, r = 0.4, x = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, ...x });
const box = (w, h, d, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.castShadow = true; o.receiveShadow = true; return o; };
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ================================================================ props
function ring(colors = { apron: '#101014', mat: '#d8dadf', rope: '#c8102e', post: '#202024' }) {
  const g = new THREE.Group(); const h = 1.2, s = 6.4;
  const apron = box(s + 0.3, h, s + 0.3, phys(colors.apron, 0.35, { clearcoat: 0.6 })); apron.position.y = h / 2; g.add(apron);
  const matTex = canvasTex(1024, 1024, (x, w) => { x.fillStyle = colors.mat; x.fillRect(0, 0, w, w); for (let i = 0; i < 6000; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * 0.04})`; x.fillRect(Math.random() * w, Math.random() * w, 3, 3); } x.strokeStyle = 'rgba(0,0,0,0.15)'; x.lineWidth = 8; x.strokeRect(20, 20, w - 40, w - 40); });
  const mat = new THREE.Mesh(new THREE.BoxGeometry(s, 0.08, s), phys('#ffffff', 0.7, { map: matTex })); mat.position.y = h + 0.04; mat.receiveShadow = true; g.add(mat);
  const ropeMat = phys(colors.rope, 0.35, { clearcoat: 0.8 }); const postMat = phys(colors.post, 0.3, { metalness: 0.6 });
  const c = s / 2;
  for (const [x, z] of [[-c, -c], [c, -c], [c, c], [-c, c]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.5, 12), postMat); p.position.set(x, h + 0.75, z); p.castShadow = true; g.add(p); }
  for (const y of [0.5, 0.9, 1.3]) for (let i = 0; i < 4; i++) {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, s, 10), ropeMat); r.rotation.z = Math.PI / 2; r.castShadow = true;
    const a = i * Math.PI / 2; r.position.set(Math.sin(a) * c, h + y, Math.cos(a) * c); r.rotation.y = a + Math.PI / 2; g.add(r);
  }
  g.userData.h = h + 0.08; return g;
}
function belt(env) {
  const g = new THREE.Group(); const gold = phys('#e2b04a', 0.18, { metalness: 1, clearcoat: 0.5, envMap: env, envMapIntensity: 1.6 });
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 8, 40, Math.PI * 1.1), phys('#151515', 0.5)); strap.scale.set(1, 0.25, 1); strap.rotation.set(Math.PI / 2, 0, Math.PI * 0.95); g.add(strap);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 40), gold); plate.rotation.x = Math.PI / 2; plate.scale.set(1.25, 1, 0.95); plate.position.z = 0.33; g.add(plate);
  const gem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.035, 24), phys('#c8102e', 0.1, { clearcoat: 1 })); gem.rotation.x = Math.PI / 2; gem.position.z = 0.35; g.add(gem);
  for (const sd of [-1, 1]) { const side = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 24), gold); side.rotation.x = Math.PI / 2; side.position.set(sd * 0.26, 0, 0.24); side.rotation.y = sd * 0.7; g.add(side); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}
function mic() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.2, 12), phys('#1a1a1c', 0.3)); b.position.y = 0.1; g.add(b); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 12), phys('#9aa0a8', 0.3, { metalness: 0.8 })); hd.position.y = 0.22; g.add(hd); return g; }
function football() { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), phys('#6a3a1e', 0.55)); m.scale.set(0.62, 0.62, 1); m.castShadow = true; return m; }
function sword(env) { const g = new THREE.Group(); const bl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.85, 0.012), phys('#d8dade', 0.15, { metalness: 1, envMap: env, envMapIntensity: 1.5 })); bl.position.y = 0.5; g.add(bl); const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.03), phys('#c8a040', 0.3, { metalness: 0.8 })); hilt.position.y = 0.07; g.add(hilt); const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 10), phys('#3a2414', 0.6)); g.add(gr); g.rotation.x = Math.PI; return g; }
function car() {
  const g = new THREE.Group(); const paint = phys('#0d0f14', 0.2, { metalness: 0.7, clearcoat: 1, clearcoatRoughness: 0.05, envMap: E.envMap, envMapIntensity: 1.2 });
  const body = box(1.95, 0.55, 4.6, paint); body.position.y = 0.55; g.add(body);
  const cab = box(1.6, 0.45, 2.1, phys('#0a0c10', 0.05, { metalness: 0.3, clearcoat: 1, envMap: E.envMap })); cab.position.set(0, 1.0, -0.3); g.add(cab);
  for (const [x, z] of [[-0.95, 1.5], [0.95, 1.5], [-0.95, -1.5], [0.95, -1.5]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 24), std('#08080a', 0.6)); w.rotation.z = Math.PI / 2; w.position.set(x, 0.36, z); w.castShadow = true; g.add(w); }
  for (const x of [-0.7, 0.7]) { const l = S.glowSprite('#fff4dc', 0.9, 0.9); l.position.set(x, 0.65, 2.32); g.add(l); const sp = new THREE.SpotLight('#fff4dc', 40, 30, 0.45, 0.6, 1.5); sp.position.set(x, 0.65, 2.3); sp.target.position.set(x * 2, 0, 12); g.add(sp, sp.target); const tl = S.glowSprite('#ff2a2a', 0.5, 0.8); tl.position.set(x, 0.7, -2.32); g.add(tl); }
  return g;
}
const crowdMat = new THREE.MeshStandardMaterial({ color: '#0a0a0d', roughness: 1 });

// ================================================================ sets
function sceneArena() { // the big WWE arena: ring, bowl, LED wall + entrance, beams, flashes, confetti
  const s = new THREE.Scene(); s.background = new THREE.Color('#020206'); s.environment = E.envMap; s.environmentIntensity = 0.12; s.fog = new THREE.FogExp2('#08081a', 0.012);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), phys('#07070a', 0.25, { clearcoat: 1 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
  const R = ring({ apron: '#101014', mat: '#8a8c94', rope: '#c8102e', post: '#202024' }); s.add(R);
  const bowl = ST.createBowl({ r0: 16, r1: 60, h: 26, arc: Math.PI * 2, rows: 26, people: 1, seed: 8 }); s.add(bowl);
  const crowd = ST.createCrowd({ n: 1800, w: 34, d: 14, seed: 3, lights: 'phone', z0: 5.5 }); s.add(crowd);
  const crowdB = ST.createCrowd({ n: 1200, w: 34, d: 10, seed: 5, lights: 'phone', z0: -16 }); s.add(crowdB);
  const stage = ST.createStage({ w: 16, d: 4, h: 1.2, back: 'led', ledColor: '#200818' }); stage.position.set(0, 0, -24); s.add(stage);
  const beams = []; for (let i = 0; i < 10; i++) { const b = ST.beamSpot('#ffffff', { int: 0, angle: 0.07, len: 40, opacity: 0.06, r0: 0.25 }); s.add(b); beams.push(b); }
  const key = ST.beamSpot('#fff2e0', { int: 260, angle: 0.2, len: 18, opacity: 0.07, shadow: true }); key.userData.aim(v3(0, 14, 2), v3(0, 1.3, 0)); s.add(key);
  const rim = new THREE.SpotLight('#9fc0ff', 70, 40, 0.5, 0.6, 1.4); rim.position.set(-4, 9, -8); rim.target.position.set(0, 2, 0); s.add(rim, rim.target);
  const rim2 = new THREE.SpotLight('#ffb070', 55, 40, 0.5, 0.6, 1.4); rim2.position.set(5, 8, -7); rim2.target.position.set(0, 2, 0); s.add(rim2, rim2.target);
  const face = new THREE.SpotLight('#ffe8d0', 0, 20, 0.25, 0.6, 1.5); face.position.set(2, 3.5, 5); face.target.position.set(0, 2.9, 0); s.add(face, face.target);
  const flashes = ST.createFlashes(90, [70, 14, 50], 7); flashes.position.set(0, 5, 0); s.add(flashes);
  const confetti = S.createConfetti(1400, 16, ['#ffd54a', '#ffffff', '#ffb000', '#c8102e']); confetti.visible = false; s.add(confetti);
  const haze = ST.createHaze(10, [30, 10, 30], '#6070a0', 0.025); haze.position.set(0, 3, 0); s.add(haze);
  s.add(new THREE.HemisphereLight('#2a2a4a', '#050505', 0.25));
  return { s, R, crowd, crowdB, stage, beams, key, rim, rim2, face, flashes, confetti, haze };
}
function sceneHall() { // small wrestling halls of the 1980s/1990s: ring, folding chairs, work lights, few people
  const s = new THREE.Scene(); s.background = new THREE.Color('#0b0a0c'); s.environment = E.envMap; s.environmentIntensity = 0.15; s.fog = new THREE.Fog('#141016', 8, 34);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), phys('#2a2420', 0.6)); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
  const wallTex = canvasTex(1024, 512, (x, w, h) => { x.fillStyle = '#3a3330'; x.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = 0; c < 24; c++) { x.fillStyle = `rgb(${60 + Math.random() * 20},${50 + Math.random() * 15},${45 + Math.random() * 12})`; x.fillRect(c * 44 + (r % 2) * 22, r * 32, 40, 28); } });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 12), std('#ffffff', 0.9, { map: wallTex })); wall.position.set(0, 6, -12); s.add(wall);
  const R = ring({ apron: '#1a2a4a', mat: '#cfc8b8', rope: '#d8d8d8', post: '#555' }); s.add(R);
  const chairs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.45, 0.9, 0.45), std('#5a5f66', 0.5), 70); const d = new THREE.Object3D(); const Rn = rng(4); let n = 0;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) { d.position.set(-7 + c * 1.05, 0.45, 5.5 + r * 1.1); d.rotation.y = (Rn() - 0.5) * 0.2; d.updateMatrix(); chairs.setMatrixAt(n++, d.matrix); } s.add(chairs);
  const people = ST.createCrowd({ n: 40, w: 14, d: 5, seed: 9, lights: 'none', z0: 5.5 }); s.add(people);
  const lamp = new THREE.SpotLight('#ffe2b0', 220, 30, 0.6, 0.5, 1.3); lamp.position.set(0, 9, 0); lamp.target.position.set(0, 1, 0); lamp.castShadow = true; s.add(lamp, lamp.target);
  const shaft = S.createLightShaft({ len: 8, r0: 0.4, r1: 3.6, color: '#ffe2b0', opacity: 0.08 }); shaft.position.set(0, 9, 0); s.add(shaft);
  const dust = S.createDust(400, [8, 6, 8]); dust.position.set(0, 1, 0); s.add(dust);
  s.add(new THREE.HemisphereLight('#a09080', '#100c0a', 0.25));
  const rim = new THREE.DirectionalLight('#9fb8ff', 0.8); rim.position.set(-5, 6, -8); s.add(rim);
  return { s, R, people, lamp, dust };
}
function sceneTown(palms = false) { // night street: small houses, lit windows, street lamps (Hayward / Honolulu)
  const s = new THREE.Scene(); const sky = S.createSky({ top: '#05081a', mid: palms ? '#2a2050' : '#1a1c34', bottom: palms ? '#5a3050' : '#3a2a3a', stars: 400 }); s.add(sky); s.environment = E.envMap; s.environmentIntensity = 0.1; s.fog = new THREE.Fog(palms ? '#2a1c30' : '#1a1a28', 12, 70);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), phys('#15161a', 0.35, { clearcoat: 0.6 })); road.rotation.x = -Math.PI / 2; road.receiveShadow = true; s.add(road);
  const Rn = rng(palms ? 22 : 11); const houses = [];
  for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) {
    const hg = new THREE.Group(); const w = 6 + Rn() * 2, hh = palms ? 7 + Rn() * 6 : 3.2 + Rn() * 1.2, d = 6;
    const col = palms ? ['#6a6470', '#7a7068', '#5a6470'][i % 3] : ['#8a7a68', '#6a7a7a', '#8a6a5a', '#7a7a6a'][i % 4];
    const body = box(w, hh, d, std(col, 0.85)); body.position.y = hh / 2; hg.add(body);
    if (!palms) { const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.75, 1.6, 4), std('#3a3436', 0.8)); roof.rotation.y = Math.PI / 4; roof.position.y = hh + 0.8; roof.scale.set(1, 1, 0.8); hg.add(roof); }
    const winTex = canvasTex(256, 256, (x, W2, H2) => { x.fillStyle = col; x.fillRect(0, 0, W2, H2); });
    for (let r = 0; r < (palms ? 4 : 1); r++) for (let c = 0; c < 2; c++) { const lit = Rn() > 0.45; const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.1), new THREE.MeshBasicMaterial({ color: lit ? '#ffcf7a' : '#151820' })); wn.position.set(-w / 4 + c * w / 2, 1.6 + r * 1.7, d / 2 + 0.01); hg.add(wn); }
    hg.position.set(sd * 9, 0, -i * 8 + 10); hg.rotation.y = -sd * Math.PI / 2; s.add(hg); houses.push(hg);
  }
  for (let i = 0; i < 6; i++) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 5, 8), std('#2a2c30', 0.5)); pole.position.set(5.5, 2.5, 8 - i * 14); s.add(pole); const l = S.glowSprite('#ffd9a0', 2.2, 0.9); l.position.set(5.2, 5, 8 - i * 14); s.add(l); const pl = new THREE.PointLight('#ffcf8a', 30, 14, 1.6); pl.position.set(5.0, 4.8, 8 - i * 14); s.add(pl); }
  if (palms) for (let i = 0; i < 8; i++) { const pg = new THREE.Group(); const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 9, 8), std('#3a2e26', 0.9)); trunk.position.y = 4.5; trunk.rotation.z = 0.08; pg.add(trunk); for (let k = 0; k < 7; k++) { const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.4, 3.4, 4), std('#1a2a1c', 0.8)); leaf.position.set(0, 9, 0); leaf.rotation.set(1.2, k * 0.9, 0); leaf.translateY(1.5); pg.add(leaf); } pg.position.set(i % 2 ? -6.5 : 6.8, 0, 12 - i * 9); s.add(pg); }
  s.add(new THREE.HemisphereLight('#4050a0', '#0a0808', 0.25));
  const moon = new THREE.DirectionalLight('#8aa0ff', 0.5); moon.position.set(-10, 20, -10); moon.castShadow = true; s.add(moon);
  return { s, houses };
}
function sceneApartment() { // Honolulu 1986: apartment door at night, eviction notice, boxes, a bare bulb
  const s = new THREE.Scene(); s.background = new THREE.Color('#06070c'); s.environment = E.envMap; s.environmentIntensity = 0.1; s.fog = new THREE.Fog('#0c0c14', 6, 22);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), phys('#2a2a2e', 0.4, { clearcoat: 0.6 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
  const wall = box(14, 4, 0.3, std('#7a7064', 0.9)); wall.position.set(0, 2, -1.5); s.add(wall);
  const door = box(1.0, 2.1, 0.08, std('#4a3a2c', 0.6)); door.position.set(0, 1.05, -1.32); s.add(door);
  const note = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.44), new THREE.MeshStandardMaterial({ map: canvasTex(256, 330, (x, w, h) => { x.fillStyle = '#f4f0e4'; x.fillRect(0, 0, w, h); x.fillStyle = '#b01818'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.fillText('NOTICE', w / 2, 60); x.fillStyle = '#333'; for (let i = 0; i < 9; i++) x.fillRect(30, 100 + i * 22, w - 60 - (i % 3) * 30, 6); }), roughness: 0.8 }));
  note.position.set(0, 1.45, -1.27); s.add(note);
  const bulb = S.glowSprite('#ffe2a8', 0.8, 0.9); bulb.position.set(0.9, 2.6, -1.2); s.add(bulb);
  const bl = new THREE.PointLight('#ffd690', 18, 9, 1.6); bl.position.set(0.9, 2.5, -1.0); bl.castShadow = true; s.add(bl);
  const boxes = []; for (const [x, z, sc] of [[-1.6, -0.6, 1], [-1.2, 0.0, 0.8], [1.6, -0.4, 0.9], [2.1, 0.2, 0.7]]) { const b = box(0.6 * sc, 0.45 * sc, 0.45 * sc, std('#9a7a4e', 0.9)); b.position.set(x, 0.22 * sc, z); s.add(b); boxes.push(b); }
  const moon = new THREE.DirectionalLight('#6a80d0', 0.9); moon.position.set(-6, 8, 8); s.add(moon);
  const key = new THREE.SpotLight('#ffd8a8', 14, 10, 0.6, 0.7, 1.4); key.position.set(2.2, 2.4, 3); key.target.position.set(0, 1.4, 0); s.add(key, key.target);
  s.add(new THREE.HemisphereLight('#3040a0', '#080808', 0.3));
  return { s, note };
}
function fieldTexture() {
  return canvasTex(1024, 2048, (x, w, h) => {
    x.fillStyle = '#1d5a2a'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)'; x.fillRect(0, i * h / 24, w, h / 24); }
    x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 8; for (let i = 0; i <= 20; i++) { const y = 100 + i * (h - 200) / 20; x.beginPath(); x.moveTo(40, y); x.lineTo(w - 40, y); x.stroke(); }
    x.strokeRect(40, 100, w - 80, h - 200);
    x.fillStyle = '#f47a20'; x.fillRect(40, 0, w - 80, 100); x.fillStyle = '#0b5a3a'; x.fillRect(40, h - 100, w - 80, 100);
  });
}
function sceneStadium() { // college football stadium at night under floodlights
  const s = new THREE.Scene(); s.background = new THREE.Color('#04060c'); s.environment = E.envMap; s.environmentIntensity = 0.2; s.fog = new THREE.FogExp2('#0a1020', 0.006);
  const field = new THREE.Mesh(new THREE.PlaneGeometry(50, 110), std('#ffffff', 0.9, { map: fieldTexture() })); field.rotation.x = -Math.PI / 2; field.receiveShadow = true; s.add(field);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), std('#0c1a10', 0.95)); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01; s.add(ground);
  const bowl = ST.createBowl({ r0: 40, r1: 95, h: 34, arc: Math.PI * 2, rows: 28, people: 1, seed: 12 }); bowl.scale.set(0.75, 1, 1.25); s.add(bowl);
  const towers = []; for (const [x, z] of [[-34, -50], [34, -50], [-34, 50], [34, 50]]) { const l = S.glowSprite('#ffffff', 10, 0.9); l.position.set(x, 38, z); s.add(l); towers.push(l); }
  const sun = new THREE.DirectionalLight('#eaf0ff', 2.0); sun.position.set(20, 40, 25); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15 }); sun.shadow.mapSize.set(2048, 2048); s.add(sun);
  const back = new THREE.DirectionalLight('#9fc0ff', 1.4); back.position.set(-20, 30, -40); s.add(back);
  s.add(new THREE.HemisphereLight('#5060a0', '#0a1008', 0.4));
  const confetti = S.createConfetti(1400, 20, ['#f47a20', '#0b5a3a', '#ffffff']); confetti.visible = false; s.add(confetti);
  const players = [0, 1, 2, 3, 4, 5].map((i) => { const p = createPerson({ name: 'mate' + i, seed: 300 + i, height: 1.85 + (i % 3) * 0.05, headH: 0.235, skin: ['#5a3a28', '#c09070', '#7a5038', '#e0b090', '#4a2c1e', '#9a6a4a'][i], face: { jaw: 1.1 }, hair: { style: 'short', color: '#140d08', volume: 0.01 }, build: { shoulder: 0.25, waist: 0.18, hip: 0.17, chest: 0.15, belly: 0.13, muscle: 1.8, limb: 1.15 },
    outfit: { type: 'kit', shirt: '#0b5a3a', shirt2: '#0b5a3a', trim: '#f47a20', number: String([52, 7, 88, 21, 66, 34][i]), numColor: '#ffffff', shorts: '#f2f2f2', shortLen: 1.35, socks: '#fff', boots: '#111' } }); s.add(p.root); return p; });
  const rival = createPerson({ name: 'rival', seed: 320, height: 1.92, headH: 0.235, skin: '#c09070', face: { jaw: 1.1 }, hair: { style: 'short', color: '#2a1a10', volume: 0.01 }, build: { shoulder: 0.25, waist: 0.18, hip: 0.17, chest: 0.15, belly: 0.13, muscle: 1.8, limb: 1.15 },
    outfit: { type: 'kit', shirt: '#f2f2f2', trim: '#c8102e', number: '55', numColor: '#c8102e', shorts: '#c8102e', shortLen: 1.35, socks: '#fff', boots: '#111' } }); s.add(rival.root);
  return { s, confetti, players, rival };
}
function sceneLocker() { // Calgary 1995: locker room, one light, bench
  const s = new THREE.Scene(); s.background = new THREE.Color('#06070a'); s.environment = E.envMap; s.environmentIntensity = 0.1; s.fog = new THREE.Fog('#0a0c10', 5, 16);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), phys('#3a3e44', 0.3, { clearcoat: 0.8 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
  for (let i = 0; i < 12; i++) { const l = box(0.6, 2.0, 0.5, phys(i % 2 ? '#c8102e' : '#b01020', 0.45, { metalness: 0.3 })); l.position.set(-3.3 + i * 0.62, 1.0, -1.6); s.add(l); const vent = box(0.4, 0.02, 0.01, std('#200808')); vent.position.set(-3.3 + i * 0.62, 1.8, -1.34); s.add(vent); }
  const bench = box(4.2, 0.08, 0.45, phys('#8a6a44', 0.5)); bench.position.set(0, 0.45, 0); s.add(bench);
  for (const x of [-1.8, 1.8]) { const leg = box(0.06, 0.45, 0.4, std('#333')); leg.position.set(x, 0.22, 0); s.add(leg); }
  const bag = box(0.7, 0.35, 0.35, std('#1a1c22', 0.9)); bag.position.set(1.3, 0.66, 0.05); s.add(bag);
  const bill = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.07), new THREE.MeshStandardMaterial({ map: canvasTex(256, 112, (x, w, h) => { x.fillStyle = '#9ab08a'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a4a2a'; x.font = 'bold 60px serif'; x.textAlign = 'center'; x.fillText('$', w / 2, 80); }) }));
  bill.rotation.x = -Math.PI / 2; bill.position.set(0.55, 0.495, 0.08); bill.rotation.z = 0.4; s.add(bill);
  const lamp = new THREE.SpotLight('#ffe8c8', 60, 12, 0.5, 0.7, 1.4); lamp.position.set(0.3, 3.2, 0.8); lamp.target.position.set(0, 0.5, 0); lamp.castShadow = true; s.add(lamp, lamp.target);
  const shaft = S.createLightShaft({ len: 3, r0: 0.15, r1: 1.2, color: '#ffe8c8', opacity: 0.1 }); shaft.position.set(0.3, 3.2, 0.8); s.add(shaft);
  s.add(new THREE.HemisphereLight('#405070', '#080808', 0.15));
  const rim = new THREE.DirectionalLight('#8fb0ff', 0.6); rim.position.set(-3, 3, -4); s.add(rim);
  return { s };
}
function sceneDesert() { // Scorpion King film set: dunes at sunset, film camera on a dolly, reflector, crew silhouettes
  const s = new THREE.Scene(); const sky = S.createSky({ top: '#2a3a6a', mid: '#e88a4a', bottom: '#ffd6a0', sun: new THREE.Vector3(0.3, 0.06, -1), sunColor: '#fff0c8', sunSize: 0.06 }); s.add(sky); s.environment = E.envMap; s.environmentIntensity = 0.4; s.fog = new THREE.Fog('#e8a870', 30, 260);
  const geo = new THREE.PlaneGeometry(400, 400, 160, 160); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const d = Math.hypot(x, y); p.setZ(i, Math.sin(x * 0.05) * 3 * smooth(15, 60, d) + Math.sin(y * 0.07 + x * 0.02) * 4 * smooth(20, 80, d)); } geo.computeVertexNormals();
  const sand = new THREE.Mesh(geo, std('#d8a868', 0.95)); sand.rotation.x = -Math.PI / 2; sand.receiveShadow = true; s.add(sand);
  const sun = new THREE.DirectionalLight('#ffc890', 3.0); sun.position.set(20, 8, -40); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); sun.shadow.mapSize.set(2048, 2048); s.add(sun);
  const fill = new THREE.DirectionalLight('#9fb0ff', 0.6); fill.position.set(-10, 6, 12); s.add(fill);
  s.add(new THREE.HemisphereLight('#ffd8b0', '#6a4a30', 0.5));
  const rig = new THREE.Group(); const track = box(0.2, 0.05, 8, std('#555', 0.4, { metalness: 0.6 })); track.position.set(-0.4, 0.03, 0); rig.add(track); const track2 = track.clone(); track2.position.x = 0.4; rig.add(track2);
  const dolly = box(1.0, 0.4, 1.2, std('#1a1a1c', 0.5)); dolly.position.y = 0.3; rig.add(dolly); const camb = box(0.4, 0.4, 0.7, std('#0d0d0f', 0.4)); camb.position.set(0, 1.4, 0); rig.add(camb);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.3, 20), std('#111', 0.3)); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.4, 0.48); rig.add(lens); const post = box(0.1, 1.0, 0.1, std('#222')); post.position.y = 0.9; rig.add(post);
  rig.position.set(4.5, 0, 3); rig.rotation.y = -2.4; s.add(rig);
  const refl = new THREE.Mesh(new THREE.CircleGeometry(0.8, 32), std('#f2f2f2', 0.3, { side: THREE.DoubleSide })); refl.position.set(-3, 1.5, 2.5); refl.rotation.y = 0.9; s.add(refl);
  const crew = ST.createCrowd({ n: 8, w: 6, d: 2, seed: 4, lights: 'none', z0: 5, color: '#1a120c' }); crew.position.x = 4; s.add(crew);
  return { s, sword: sword(E.envMap) };
}
function sceneNightCar() { // Fast & Furious: wet night street, car headlights, neon
  const s = new THREE.Scene(); s.background = new THREE.Color('#03040a'); s.environment = E.envMap; s.environmentIntensity = 0.15; s.fog = new THREE.FogExp2('#0a0c1a', 0.03);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), phys('#0c0d10', 0.12, { clearcoat: 1, clearcoatRoughness: 0.05, envMap: E.envMap })); road.rotation.x = -Math.PI / 2; road.receiveShadow = true; s.add(road);
  for (let i = 0; i < 12; i++) { const n = S.glowSprite(i % 2 ? '#ff3a8a' : '#3ad0ff', 3, 0.6); n.position.set(i % 2 ? -8 : 8, 4 + (i % 3), -i * 5); s.add(n); const b = box(4, 10, 4, std('#0d0e14', 0.7)); b.position.set(i % 2 ? -10 : 10, 5, -i * 5); s.add(b); }
  const c = car(); c.position.set(1.4, 0, -1); c.rotation.y = -0.35; s.add(c);
  const rim = new THREE.SpotLight('#3ad0ff', 80, 30, 0.6, 0.6, 1.4); rim.position.set(-6, 6, -8); rim.target.position.set(0, 1, 0); s.add(rim, rim.target);
  const rim2 = new THREE.SpotLight('#ff3a8a', 60, 30, 0.6, 0.6, 1.4); rim2.position.set(6, 5, -6); rim2.target.position.set(0, 1, 0); s.add(rim2, rim2.target);
  const key = new THREE.SpotLight('#ffe8d0', 40, 20, 0.4, 0.6, 1.4); key.position.set(2, 3, 5); key.target.position.set(0, 1.5, 0); key.castShadow = true; s.add(key, key.target);
  const haze = ST.createHaze(8, [20, 4, 20], '#405080', 0.05); s.add(haze);
  return { s };
}
function sceneJungle() { // Jumanji: dense jungle, god rays, humid haze
  const s = new THREE.Scene(); s.background = new THREE.Color('#0c1a10'); s.environment = E.envMap; s.environmentIntensity = 0.3; s.fog = new THREE.FogExp2('#24402a', 0.07);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), std('#1a2a14', 0.95)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; s.add(ground);
  const Rn = rng(31); const leafMat = std('#2a5a24', 0.7, { side: THREE.DoubleSide }); const leafMat2 = std('#1c4018', 0.7, { side: THREE.DoubleSide });
  for (let i = 0; i < 70; i++) { const g = new THREE.Group(); const x = (Rn() - 0.5) * 24, z = -Rn() * 22 + 3; if (Math.abs(x) < 1.6 && z > -3) continue;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 6 + Rn() * 6, 8), std('#3a2c1e', 0.9)); tr.position.y = 3; g.add(tr);
    for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.6), Rn() > 0.5 ? leafMat : leafMat2); l.position.set(0, 2 + Rn() * 6, 0); l.rotation.set(Rn() * 2, Rn() * 6.3, Rn() * 2); l.translateZ(0.8); g.add(l); }
    g.position.set(x, 0, z); g.traverse((o) => { if (o.isMesh) { o.castShadow = true; } }); s.add(g); }
  for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), leafMat); f.position.set((Rn() - 0.5) * 6, 0.3 + Rn() * 0.8, 1 + Rn() * 3); f.rotation.set(-0.8, Rn() * 6, 0); s.add(f); }
  const sun = new THREE.DirectionalLight('#fff0c0', 3.0); sun.position.set(6, 20, -10); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); s.add(sun);
  for (let i = 0; i < 4; i++) { const sh = S.createLightShaft({ len: 18, r0: 0.3, r1: 1.6, color: '#f8f0c0', opacity: 0.08 }); sh.position.set(-4 + i * 2.6, 16, -6 - i * 2); sh.rotation.z = 0.25; s.add(sh); }
  s.add(new THREE.HemisphereLight('#a0d090', '#10200a', 0.6));
  const key = new THREE.SpotLight('#ffe8c8', 30, 15, 0.5, 0.6, 1.4); key.position.set(2, 3, 4); key.target.position.set(0, 1.6, 0); s.add(key, key.target);
  return { s };
}
function sceneCarpet() { // premiere: red carpet, step-and-repeat wall, photographers, giant cinema screen
  const s = new THREE.Scene(); s.background = new THREE.Color('#05050a'); s.environment = E.envMap; s.environmentIntensity = 0.25; s.fog = new THREE.FogExp2('#0a0a14', 0.02);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), phys('#0a0a0c', 0.2, { clearcoat: 1 })); floor.rotation.x = -Math.PI / 2; s.add(floor);
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 40), phys('#8a0a14', 0.85)); carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.01, -10); carpet.receiveShadow = true; s.add(carpet);
  const wallTex = canvasTex(1024, 512, (x, w, h) => { x.fillStyle = '#101018'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,214,120,0.6)'; x.font = '40px Anton'; for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) x.fillText('PREMIERE', c * 180 + (r % 2) * 90, 60 + r * 64); });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), std('#ffffff', 0.6, { map: wallTex })); wall.position.set(-3.2, 2.5, -4); wall.rotation.y = Math.PI / 2; s.add(wall);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(30, 13), new THREE.MeshBasicMaterial({ color: '#ffffff' })); screen.position.set(0, 10, -40); s.add(screen);
  for (let i = 0; i < 10; i++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 1.0, 10), phys('#d8b040', 0.2, { metalness: 1, envMap: E.envMap })); st.position.set(1.9, 0.5, 2 - i * 2.2); s.add(st); }
  const paps = ST.createCrowd({ n: 60, w: 3, d: 22, seed: 12, lights: 'none', z0: -18 }); paps.position.x = 4; s.add(paps);
  const flashes = ST.createFlashes(60, [3, 3, 22], 5); flashes.position.set(3.8, 1.8, -7); s.add(flashes);
  const key = new THREE.SpotLight('#fff0e0', 60, 20, 0.45, 0.5, 1.4); key.position.set(2.5, 4, 4); key.target.position.set(0, 1.6, 0); key.castShadow = true; s.add(key, key.target);
  const rim = new THREE.SpotLight('#c0d0ff', 60, 30, 0.6, 0.6, 1.4); rim.position.set(-2, 5, -8); rim.target.position.set(0, 1.6, 0); s.add(rim, rim.target);
  s.add(new THREE.HemisphereLight('#404070', '#080808', 0.25));
  return { s, flashes, screen };
}
function sceneOffice() { // today: penthouse office at night, city skyline, glass, desk
  const s = new THREE.Scene(); s.background = new THREE.Color('#02030a'); s.environment = E.envMap; s.environmentIntensity = 0.3;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), phys('#14141a', 0.15, { clearcoat: 1, envMap: E.envMap })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
  const Rn = rng(5); const winTex = canvasTex(256, 512, (x, w, h) => { x.fillStyle = '#05060c'; x.fillRect(0, 0, w, h); for (let r = 0; r < 40; r++) for (let c = 0; c < 10; c++) if (Math.random() > 0.55) { x.fillStyle = Math.random() > 0.8 ? '#ffe2a0' : '#9fb8ff'; x.fillRect(c * 25 + 6, r * 12 + 3, 12, 6); } });
  for (let i = 0; i < 40; i++) { const h = 20 + Rn() * 80; const b = new THREE.Mesh(new THREE.BoxGeometry(8 + Rn() * 8, h, 8 + Rn() * 8), new THREE.MeshBasicMaterial({ map: winTex })); b.position.set((Rn() - 0.5) * 300, h / 2 - 60, -80 - Rn() * 200); s.add(b); }
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), phys('#8090b0', 0.05, { transparent: true, opacity: 0.12, envMap: E.envMap })); glass.position.set(0, 2.5, -3); s.add(glass);
  for (let i = -3; i <= 3; i++) { const m = box(0.06, 5, 0.06, std('#222', 0.4, { metalness: 0.6 })); m.position.set(i * 2, 2.5, -3); s.add(m); }
  const desk = box(2.4, 0.08, 1.0, phys('#2a2420', 0.25, { clearcoat: 1 })); desk.position.set(-1.6, 0.76, 0.5); s.add(desk);
  const key = new THREE.SpotLight('#ffe8d0', 50, 15, 0.5, 0.6, 1.4); key.position.set(2, 3.5, 3); key.target.position.set(0, 1.6, 0); key.castShadow = true; s.add(key, key.target);
  const rim = new THREE.DirectionalLight('#7fa0ff', 1.2); rim.position.set(0, 3, -10); s.add(rim);
  s.add(new THREE.HemisphereLight('#304070', '#080808', 0.3));
  return { s };
}
function sceneLineup() { // all life phases in spotlights
  const s = S.createStudio({ floor: '#0e0f14', fogColor: '#04050a' }); s.environment = E.envMap; s.environmentIntensity = 0.15;
  const spots = []; for (let i = 0; i < 7; i++) { const b = ST.beamSpot('#fff2e0', { int: 0, angle: 0.13, len: 9, opacity: 0.08, shadow: false }); s.add(b); spots.push(b); }
  s.add(new THREE.HemisphereLight('#404870', '#080808', 0.2)); const rim = new THREE.DirectionalLight('#9fc0ff', 1.0); rim.position.set(0, 5, -8); s.add(rim);
  return { s, spots };
}

// ================================================================ init
export async function init() {
  await loadFonts();
  E = createEngine();
  // German subtitles: chunks from subs_de.json (words light up evenly over the chunk)
  const subs = await (await fetch(EP + '/subtitles/subs_de.json')).json();
  chunks = subs.map((c) => ({ s: c.s, e: c.e, words: c.words.map((w, i) => ({ text: w.t, k: w.k, s: c.s + (c.e - c.s) * i / c.words.length })) }));
  Object.assign(SC, { arena: sceneArena(), hall: sceneHall(), hayward: sceneTown(false), apt: sceneApartment(), stadium: sceneStadium(), locker: sceneLocker(), desert: sceneDesert(), car: sceneNightCar(), jungle: sceneJungle(), carpet: sceneCarpet(), office: sceneOffice(), lineup: sceneLineup() });
  for (const e of ['kid', 'teen', 'miami', 'maivia', 'rock', 'hollywood', 'today', 'todaySuit']) P[e] = createRock(e);
  P.hookRock = createRock('rock'); P.finalRock = createRock('wrestlerBald');
  P.teenCasual = createRock('teen', { outfit: { type: 'tshirt', shirt: '#4a4f5a', collar: '#4a4f5a', pants: '#2a3346', boots: '#e9e9e9' } });
  P.desertRock = createRock('maivia', { outfit: { type: 'none', shorts: '#4a3420', shortLen: 0.9, boots: '#3a2818' }, hair: { style: 'short', color: '#100a07', volume: 0.002, brow: '#100a07' } });
  P.father = createFather(); P.mother = createMother(); P.fatherTrainer = createFather();
  P.lineup = ['kid', 'teen', 'miami', 'maivia', 'rock', 'hollywood', 'today'].map((e) => createRock(e));
  X.belt = belt(E.envMap); X.mic = mic(); X.ball = football();
  window.__ready = true;
}

// ================================================================ helpers
function put(scene, ...objs) { for (const o of objs) if (o.parent !== scene) scene.add(o); }
function allChars() { return Object.values(P).flat().filter((x) => x && x.root); }
function only(scene, list) { for (const p of allChars()) if (p.root.parent === scene && !list.includes(p)) scene.remove(p.root); for (const p of list) put(scene, p.root); }
function at(p, x, y, z, ry = 0) { p.root.position.set(x, y, z); p.root.rotation.set(0, ry, 0); }
function headPos(p) { p.root.updateMatrixWorld(true); const v = new THREE.Vector3(); p.head.getWorldPosition(v); return v; }
function cam(pos, target, fov, t, shake = 0.5) { E.camera.near = 0.05; E.camera.far = 3000; placeCamera(E.camera, pos, target, fov, t, shake); }
function rest(p) { p.rest(); p.face({ blink: 0 }); }
function blink(t, seed = 0) { const ph = (t * 0.31 + seed * 0.17) % 1; return ph > 0.965 ? 1 : 0; }
function hold(p, obj, side = 'R', off = [0, -0.1, 0.05]) { const wr = side === 'R' ? p.armR.wr : p.armL.wr; if (obj.parent !== wr) wr.add(obj); obj.position.set(...off); }
function drop(obj) { if (obj.parent) obj.parent.remove(obj); }
function ledDraw(stage, t, mode) {
  const led = stage.userData.led; if (!led) return;
  led.userData.draw((x, w, h) => {
    if (mode === 'rock') { x.fillStyle = '#0a0208'; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(w / 2, h / 2, 5, w / 2, h / 2, w * 0.6); g.addColorStop(0, `rgba(255,180,60,${0.5 + 0.3 * Math.sin(t * 3)})`); g.addColorStop(1, 'rgba(120,20,0,0.2)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ffe0a0'; x.font = '110px Anton'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('THE ROCK', w / 2, h / 2); return; }
    if (mode === 'maivia') { x.fillStyle = '#06142a'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(140,200,255,0.8)'; x.font = '80px Anton'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ROCKY MAIVIA', w / 2, h / 2); return; }
    if (mode === 'dark') { x.fillStyle = '#020203'; x.fillRect(0, 0, w, h); return; }
    const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#300818'); g.addColorStop(0.5, '#8a2a08'); g.addColorStop(1, '#300818'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) { const v = Math.max(0, Math.sin(t * 3 + i)); x.fillStyle = `rgba(255,220,150,${v * 0.3})`; x.fillRect((i * 67) % w, (i * 31) % h, 10, 10); }
  });
}
function arenaLights(A, t, int = 160, cols = ['#ffffff', '#ffd9a0', '#ff6a3a'], op = 0.05) {
  A.beams.forEach((b, i) => { const a = (i / A.beams.length) * Math.PI * 2; const from = v3(Math.cos(a) * 12, 16, Math.sin(a) * 12); const sw = Math.sin(t * 0.8 + i * 1.1) * 8; const to = v3(Math.cos(a + 1.5) * 10 + sw, 0, Math.sin(a + 1.5) * 10 + Math.cos(t * 0.6 + i) * 6); b.userData.aim(from, to); b.userData.set(cols[i % cols.length], int, op); });
}
function arena(t, { crowdE = 1, flash = 0.6, led = 'default', beams = 160, keyInt = 260, face = 0, conf = false, close = false } = {}) {
  const A = SC.arena; A.crowd.userData.update(t, crowdE, 1); A.crowdB.userData.update(t, crowdE, 1); A.flashes.userData.update(t, flash, 1.1); ledDraw(A.stage, t, led); arenaLights(A, t, beams, undefined, close ? 0.0 : 0.028);
  A.key.userData.set('#fff2e0', keyInt * 0.28, close ? 0 : 0.035); A.face.intensity = face * 0.3; A.confetti.visible = conf; if (conf) A.confetti.userData.update(t);
  return A;
}
// wrestling moves
function armsUp(p, k = 1, t = 0) { p.pose({ shL: [-2.7 * k, 0, 0.35 * k], shR: [-2.7 * k, 0, -0.35 * k], elL: [-0.3 * k, 0, 0], elR: [-0.3 * k, 0, 0], spine: [-0.06 * k, 0, 0], neck: [-0.15 * k, 0, 0], head: [-0.1 * k + Math.sin(t * 2) * 0.02, 0, 0] }); }
function flex(p, k = 1) { p.pose({ shL: [-0.2, 0, 1.45 * k], shR: [-0.2, 0, -1.45 * k], elL: [-1.9 * k, 0, 0], elR: [-1.9 * k, 0, 0], wrL: [0, 0, 0.3], wrR: [0, 0, -0.3], spine: [-0.05, 0, 0], thL: [0, 0, 0.12], thR: [0, 0, -0.12] }); }
function micPose(p, t, k = 1) { const g = Math.sin(t * 2.2); p.pose({ shR: [-1.15 * k, 0.2, -0.3], elR: [-1.9 * k, 0, 0], wrR: [0.2, 0, 0], shL: [-0.5 - 0.4 * Math.max(0, g), 0, 0.5 + 0.2 * g], elL: [-0.8, 0, 0], head: [0.03, Math.sin(t * 0.9) * 0.12, 0], neck: [0, 0, 0] }); }
function stance(p, t, k = 1) { const b = Math.sin(t * 3) * 0.03; p.pose({ thL: [-0.25, 0, 0.18], thR: [-0.25, 0, -0.18], knL: [0.5, 0, 0], knR: [0.5, 0, 0], anL: [-0.25, 0, 0], anR: [-0.25, 0, 0], spine: [0.35 + b, 0, 0], neck: [-0.3, 0, 0], shL: [-0.9, 0, 0.3], shR: [-0.9, 0, -0.3], elL: [-1.2, 0, 0], elR: [-1.2, 0, 0], dy: -0.12 }, k); }
function crouchHurt(p, k = 1) { p.pose({ thL: [-0.9 * k, 0, 0.15], thR: [-1.1 * k, 0, -0.1], knL: [1.6 * k, 0, 0], knR: [1.3 * k, 0, 0], spine: [0.5 * k, 0, 0.1], neck: [0.3 * k, 0, 0], shR: [-1.6 * k, 0.4, 0.6], elR: [-1.8 * k, 0, 0], shL: [0.2, 0, 0.3], dy: -0.55 * k }); }

// ================================================================ shots
const SHOTS = [
  // 1 HOOK – giant arena, The Rock in the ring, arms up, beams sweep the crowd
  { a: 0, b: 3.3, run(t, l) {
      const A = arena(t, { crowdE: 1.4, flash: 0.9, led: 'rock', beams: 200 }); only(A.s, [P.hookRock]);
      at(P.hookRock, 0, A.R.userData.h, 0, 0); rest(P.hookRock); armsUp(P.hookRock, smooth(0.2, 1.0, l), t); P.hookRock.face({ smile: 0.3 });
      const k = ease(l / 3.3); cam(v3(lerp(-9, -4, k), lerp(7, 3.2, k), lerp(20, 9, k)), v3(0, 2.4, 0), lerp(38, 30, k), t, 0.6);
      return { scene: A.s, post: { exposure: 0.9, bloom: 0.72, bloomThreshold: 0.6, contrast: 1.12, warm: 0.2 } };
    } },
  // 2 cut to his face: confident smile, the famous raised eyebrow
  { a: 3.3, b: 6.1, run(t, l) {
      const A = arena(t, { crowdE: 1.2, flash: 0.7, led: 'rock', beams: 140, face: 60, close: true }); only(A.s, [P.hookRock]);
      at(P.hookRock, 0, A.R.userData.h, 0, 0.25); rest(P.hookRock); P.hookRock.idle(t);
      const sm = smooth(0.6, 1.4, l); P.hookRock.face({ smile: 0.9 * sm, blink: blink(t) }); peoplesEyebrow(P.hookRock, smooth(1.2, 1.8, l));
      const hp = headPos(P.hookRock); const k = ease(l / 2.8);
      cam(v3(hp.x + lerp(0.5, 0.35, k), hp.y + 0.02, hp.z + lerp(1.7, 1.25, k)), v3(hp.x, hp.y - 0.02, hp.z), 30, t, 0.25);
      return { scene: A.s, post: { exposure: 0.9, bloom: 0.54, bloomThreshold: 0.7, contrast: 1.1, warm: 0.25, dof: { focus: 1.4, aperture: 0.01, maxblur: 0.012 } } };
    } },
  // 3 "failure, rejection, a dream that almost disappeared": lights die one by one, he stands alone
  { a: 6.1, b: 9.0, run(t, l) {
      const d = 1 - smooth(0.2, 2.2, l);
      const A = arena(t, { crowdE: 0.4 * d, flash: 0.2 * d, led: d > 0.3 ? 'rock' : 'dark', beams: 160 * d, keyInt: 260, close: l < 1.2 }); only(A.s, [P.hookRock]);
      at(P.hookRock, 0, A.R.userData.h, 0, 0); rest(P.hookRock); P.hookRock.idle(t); P.hookRock.pose({ neck: [0.25, 0, 0], head: [0.2, 0, 0], spine: [0.06, 0, 0] }); P.hookRock.face({ sad: 0.4 });
      const k = ease(l / 2.9); cam(v3(0, lerp(3, 9, k), lerp(7, 16, k)), v3(0, 1.6, 0), 34, t, 0.3);
      return { scene: A.s, post: { exposure: lerp(1.0, 0.75, k), bloom: 0.6, contrast: 1.15, sat: lerp(1.05, 0.6, k) } };
    } },
  // 4 2 May 1972, Hayward, California: crane down a quiet night street
  { a: 9.0, b: 14.0, run(t, l) {
      const T = SC.hayward; only(T.s, []); const k = ease(l / 5);
      cam(v3(lerp(0, -1.5, k), lerp(18, 2.2, k), lerp(26, 14, k)), v3(lerp(0, -4, k), lerp(0, 1.5, k), lerp(-30, 6, k)), lerp(50, 36, k), t, 0.3);
      return { scene: T.s, post: { exposure: 1.1, bloom: 1.2, bloomThreshold: 0.6, warm: 0.3, contrast: 1.06 } };
    } },
  // 5 his father, Rocky Johnson, pro wrestler: small hall, father with arms raised, the boy watching at ringside
  { a: 14.0, b: 16.5, run(t, l) {
      const Hh = SC.hall; only(Hh.s, [P.father, P.kid]); Hh.dust.userData.update(t); Hh.people.userData.update(t, 0.8, 0);
      at(P.father, 0, Hh.R.userData.h, 0, 0.3); rest(P.father); armsUp(P.father, smooth(0, 0.6, l), t); P.father.face({ smile: 0.6 });
      at(P.kid, 2.1, 0, 4.2, Math.PI * 1.1); rest(P.kid); P.kid.idle(t); P.kid.pose({ neck: [-0.35, 0, 0], head: [-0.25, 0, 0] }); P.kid.face({ smile: 0.4 });
      const k = ease(l / 2.5); cam(v3(lerp(-1.8, -1.2, k), 1.35, lerp(7.6, 6.9, k)), v3(0.4, 2.0, 0.6), 36, t, 0.4);
      return { scene: Hh.s, post: { exposure: 1.05, bloom: 1.0, warm: 0.45, contrast: 1.08, dof: { focus: 3.2, aperture: 0.004, maxblur: 0.008 } } };
    } },
  // 6 the family keeps moving: mother and the boy walk down the street with boxes
  { a: 16.5, b: 17.8, run(t, l) {
      const T = SC.hayward; only(T.s, [P.mother, P.kid]);
      at(P.mother, -1.0, 0, 6 - l * 1.2, Math.PI); rest(P.mother); P.mother.walk(t, 0.9); at(P.kid, -0.2, 0, 6.3 - l * 1.2, Math.PI); rest(P.kid); P.kid.walk(t + 0.3, 1.1);
      cam(v3(-0.6, 1.4, 9.5), v3(-0.6, 1.0, 3), 36, t, 0.5);
      return { scene: T.s, post: { exposure: 1.05, bloom: 1.1, warm: 0.3, contrast: 1.08 } };
    } },
  // 7 at fourteen: evicted from their apartment in Hawaii – notice on the door, boxes, the teenager
  { a: 17.8, b: 20.8, run(t, l) {
      const Ap = SC.apt; only(Ap.s, [P.teenCasual, P.mother]);
      at(P.teenCasual, 0.55, 0, 0.6, -0.25); rest(P.teenCasual); P.teenCasual.idle(t); P.teenCasual.pose({ neck: [0.25, 0, 0], head: [0.15, -0.3, 0] }); P.teenCasual.face({ sad: 0.6, blink: blink(t, 2) });
      at(P.mother, -0.8, 0, 0.2, 0.3); rest(P.mother); P.mother.cry(0.4);
      const k = ease(l / 3); cam(v3(lerp(2.6, 2.1, k), 1.55, lerp(4.6, 3.9, k)), v3(-0.1, 1.3, -0.5), 38, t, 0.3);
      return { scene: Ap.s, post: { exposure: 1.0, bloom: 1.0, bloomThreshold: 0.65, warm: 0.2, contrast: 1.1, sat: 0.85, dof: { focus: 2.5, aperture: 0.004, maxblur: 0.008 } } };
    } },
  // 8 scholarship – University of Miami: training under floodlights, sprinting with the ball
  { a: 20.8, b: 23.6, run(t, l) {
      const St = SC.stadium; only(St.s, [P.miami]); St.confetti.visible = false; St.players.forEach((p, i) => { p.root.visible = i < 3; at(p, -4 + i * 3, 0, -8 - i * 3, 0.2); rest(p); p.run(t + i, 0.9); }); St.rival.root.visible = false;
      at(P.miami, 0.5, 0, 4 - l * 3.8, Math.PI); rest(P.miami); P.miami.run(t, 1.0); hold(P.miami, X.ball, 'L', [0, -0.12, 0.08]);
      const z = P.miami.root.position.z; cam(v3(2.6, 1.3, z - 4), v3(0.5, 1.3, z), 34, t, 0.7);
      return { scene: St.s, post: { exposure: 1.0, bloom: 1.0, contrast: 1.08 } };
    }, after() { drop(X.ball); } },
  // 9 1991 – national champions: confetti, team celebration, he lifts his arms
  { a: 23.6, b: 27.4, run(t, l) {
      const St = SC.stadium; only(St.s, [P.miami]); St.rival.root.visible = false; St.confetti.visible = true; St.confetti.userData.update(t); St.confetti.position.set(0, 0, 0);
      St.players.forEach((p, i) => { p.root.visible = true; const a = (i / 6) * Math.PI * 2; at(p, Math.cos(a) * 1.8, 0, Math.sin(a) * 1.8 - 0.5, -a + Math.PI / 2); rest(p); armsUp(p, 0.8 + 0.2 * Math.sin(t * 4 + i), t + i); p.pose({ dy: Math.max(0, Math.sin(t * 5 + i)) * 0.12 }); });
      at(P.miami, 0, 0, 0.6, 0); rest(P.miami); armsUp(P.miami, 1, t); P.miami.face({ smile: 1 }); P.miami.pose({ dy: Math.max(0, Math.sin(t * 5)) * 0.1 });
      const k = ease(l / 3.8); cam(v3(lerp(-1.2, 1.2, k), lerp(1.2, 1.9, k), lerp(5.2, 4.4, k)), v3(0, 1.9, 0.4), 36, t, 0.6);
      return { scene: St.s, post: { exposure: 1.05, bloom: 1.1, contrast: 1.1, warm: 0.2 } };
    } },
  // 10 the dream of the NFL: alone on the empty field, looking up into the floodlights
  { a: 27.4, b: 30.3, run(t, l) {
      const St = SC.stadium; only(St.s, [P.miami]); St.confetti.visible = false; St.players.forEach((p) => { p.root.visible = false; }); St.rival.root.visible = false;
      at(P.miami, 0, 0, 0, Math.PI * 0.9); rest(P.miami); P.miami.idle(t); P.miami.pose({ neck: [-0.3, 0, 0], head: [-0.25, 0, 0] });
      const k = ease(l / 2.9); cam(v3(lerp(0.6, 0.4, k), lerp(0.5, 0.9, k), lerp(-3.5, -2.6, k)), v3(0, 2.0, 0), 34, t, 0.3);
      return { scene: St.s, post: { exposure: 1.0, bloom: 1.3, bloomThreshold: 0.55, contrast: 1.1 } };
    } },
  // 11 one injury changed everything: tackle in slow motion, he goes down holding his shoulder
  { a: 30.3, b: 32.2, run(t, l) {
      const St = SC.stadium; only(St.s, [P.miami]); St.players.forEach((p) => { p.root.visible = false; }); St.rival.root.visible = true; St.confetti.visible = false;
      const hit = 0.7; const sl = l < hit ? l : hit + (l - hit) * 0.35; // slow motion after the hit
      at(P.miami, 0, 0, lerp(1.2, 0.35, k01(sl, 0, hit)), Math.PI); rest(P.miami);
      if (sl < hit) P.miami.run(sl, 0.9); else crouchHurt(P.miami, smooth(hit, hit + 0.35, sl));
      at(St.rival, 0, 0, lerp(-1.2, -0.45, k01(sl, 0, hit)), 0); rest(St.rival); St.rival.run(sl + 0.3, 0.9); if (sl >= hit) St.rival.pose({ spine: [0.7, 0, 0], shL: [-1.4, 0, 0.3], shR: [-1.4, 0, -0.3] });
      P.miami.face({ sad: sl > hit ? 1 : 0, open: sl > hit ? 0.5 : 0 });
      cam(v3(2.6, 1.0, 0.3), v3(0, 1.0, 0), 32, t, sl > hit ? 1.6 : 0.6);
      return { scene: St.s, post: { exposure: 0.95, bloom: 1.0, contrast: 1.15, flash: Math.max(0, 1 - Math.abs(sl - hit) * 8) * 0.6, sat: sl > hit ? 0.6 : 1 } };
    } },
  // 12 1995: cut by a Canadian team – sitting alone in the locker room, seven dollars on the bench
  { a: 32.2, b: 37.7, run(t, l) {
      const L = SC.locker; only(L.s, [P.teenCasual]);
      at(P.teenCasual, -0.3, 0, 0.05, 0); rest(P.teenCasual); P.teenCasual.sit(1, 0.49); P.teenCasual.pose({ spine: [0.35, 0, 0], neck: [0.3, 0, 0], head: [0.15, 0.2, 0], shL: [-0.6, 0, 0.2], shR: [-0.6, 0, -0.2], elL: [-1.2, 0, 0], elR: [-1.2, 0, 0] }); P.teenCasual.face({ sad: 0.8, blink: blink(t, 4) });
      const k = ease(l / 5.5); cam(v3(lerp(1.8, 1.0, k), lerp(1.4, 1.2, k), lerp(3.6, 2.5, k)), v3(0.1, 0.9, 0), 34, t, 0.2);
      return { scene: L.s, post: { exposure: 1.0, bloom: 0.9, contrast: 1.12, sat: 0.8, warm: 0.1, dof: { focus: 2.6, aperture: 0.004, maxblur: 0.008 } } };
    } },
  // 13 he follows his father into the ring: small hall, father coaching, Dwayne in the ring
  { a: 37.7, b: 39.8, run(t, l) {
      const Hh = SC.hall; only(Hh.s, [P.fatherTrainer, P.maivia]); Hh.dust.userData.update(t); Hh.people.visible = false;
      at(P.fatherTrainer, -2.0, Hh.R.userData.h, 1.2, 0.9); rest(P.fatherTrainer); P.fatherTrainer.idle(t); P.fatherTrainer.pose({ shR: [-1.2, 0, -0.3], elR: [-0.3, 0, 0] });
      at(P.maivia, 0.8, Hh.R.userData.h, 0, -0.8); rest(P.maivia); stance(P.maivia, t);
      const k = ease(l / 2.1); cam(v3(lerp(-1.5, -0.5, k), 2.2, 6.5), v3(-0.4, 2.1, 0.4), 36, t, 0.4);
      return { scene: Hh.s, post: { exposure: 1.05, bloom: 1.0, warm: 0.45, contrast: 1.08 } };
    }, after() { SC.hall.people.visible = true; } },
  // 14 small halls, hard training: running the ropes
  { a: 39.8, b: 41.7, run(t, l) {
      const Hh = SC.hall; only(Hh.s, [P.maivia]); Hh.dust.userData.update(t); Hh.people.visible = false; const hh = Hh.R.userData.h;
      const ph = (l * 0.9) % 1; const x = Math.sin(ph * Math.PI * 2) * 2.4; const dir = Math.cos(ph * Math.PI * 2) > 0 ? Math.PI / 2 : -Math.PI / 2;
      at(P.maivia, x, hh, 0.3, dir); rest(P.maivia); P.maivia.run(t, 1.1);
      cam(v3(0, 1.9, 6.0), v3(x * 0.5, 2.1, 0), 40, t, 0.6);
      return { scene: Hh.s, post: { exposure: 1.05, bloom: 1.0, warm: 0.4, contrast: 1.1 } };
    }, after() { SC.hall.people.visible = true; } },
  // 15 1996: WWF debut as Rocky Maivia – big arena, blue light, he smiles and raises his arms
  { a: 41.7, b: 46.6, run(t, l) {
      const A = arena(t, { crowdE: 0.9, flash: 0.6, led: 'maivia', beams: 150, face: 40, close: l > 2.5 }); only(A.s, [P.maivia]); A.beams.forEach((b) => b.userData.set('#8ac0ff', 150, l > 2.5 ? 0 : 0.028));
      at(P.maivia, 0, A.R.userData.h, 0, 0); rest(P.maivia); armsUp(P.maivia, smooth(0.3, 1.0, l) * 0.8, t); P.maivia.face({ smile: 1, blink: blink(t, 1) });
      const k = ease(l / 4.9); cam(v3(lerp(-3, -1.0, k), lerp(2.6, 2.9, k), lerp(9, 4.2, k)), v3(0, 2.6, 0), 32, t, 0.4);
      return { scene: A.s, post: { exposure: 0.9, bloom: 0.66, contrast: 1.08, teal: 1.3, warm: -0.2 } };
    } },
  // 16 the crowds turn against him: red light, he lowers his arms
  { a: 46.6, b: 48.2, run(t, l) {
      const A = arena(t, { crowdE: 1.2, flash: 0.2, led: 'dark', beams: 60, face: 30, close: true }); only(A.s, [P.maivia]); A.beams.forEach((b) => b.userData.set('#ff3020', 80, 0));
      at(P.maivia, 0, A.R.userData.h, 0, 0.2); rest(P.maivia); P.maivia.idle(t); P.maivia.pose({ neck: [0.2, 0, 0], head: [0.1, 0.25, 0] }); P.maivia.face({ sad: 0.7 });
      const hp = headPos(P.maivia); cam(v3(hp.x + 0.6, hp.y, hp.z + 1.9), v3(hp.x, hp.y - 0.1, hp.z), 32, t, 0.4);
      return { scene: A.s, post: { exposure: 0.9, bloom: 0.54, contrast: 1.15, sat: 0.75, warm: 0.3 } };
    } },
  // 17 he reinvents himself – THE ROCK: blackout, single spot, new look, the eyebrow goes up
  { a: 48.2, b: 50.9, run(t, l) {
      const lit = smooth(0.4, 0.9, l);
      const A = arena(t, { crowdE: 0.3 + lit, flash: lit, led: lit > 0.5 ? 'rock' : 'dark', beams: 200 * smooth(1.5, 2.2, l), keyInt: 280 * lit, face: 50 * lit, close: true }); only(A.s, [P.rock]);
      at(P.rock, 0, A.R.userData.h, 0, 0); rest(P.rock); flex(P.rock, smooth(0.6, 1.3, l)); P.rock.face({ smile: 0.4 * smooth(1.2, 1.8, l) }); peoplesEyebrow(P.rock, smooth(1.3, 1.8, l));
      const hp = headPos(P.rock); const k = ease(l / 2.7); cam(v3(hp.x + lerp(0, 0.5, k), hp.y - lerp(0.6, 0.25, k), hp.z + lerp(6.0, 2.8, k)), v3(hp.x, hp.y - lerp(0.6, 0.35, k), hp.z), 32, t, 0.3);
      return { scene: A.s, post: { exposure: 0.9, bloom: 0.72, contrast: 1.15, warm: 0.25, flash: Math.max(0, 1 - Math.abs(l - 0.45) * 6) * 0.5 } };
    } },
  // 18 suddenly arenas chant his name: wide, crowd going wild, beams
  { a: 50.9, b: 53.0, run(t, l) {
      const A = arena(t, { crowdE: 1.6, flash: 1.2, led: 'rock', beams: 220 }); only(A.s, [P.rock]);
      at(P.rock, 0, A.R.userData.h, 0, Math.PI * 0.2); rest(P.rock); armsUp(P.rock, 0.9, t);
      const k = ease(l / 2.1); const a = lerp(0.8, 1.6, k); cam(v3(Math.cos(a) * 22, lerp(12, 9, k), Math.sin(a) * 22), v3(0, 1.5, 0), 44, t, 0.4);
      return { scene: A.s, post: { exposure: 0.9, bloom: 0.72, bloomThreshold: 0.6, contrast: 1.12, warm: 0.2 } };
    } },
  // 19 1998: first WWF Championship – belt held high, confetti
  { a: 53.0, b: 56.4, run(t, l) {
      const A = arena(t, { crowdE: 1.6, flash: 1.4, led: 'rock', beams: 200, face: 50, conf: true, close: true }); only(A.s, [P.rock]);
      at(P.rock, 0, A.R.userData.h, 0, 0.15); rest(P.rock); armsUp(P.rock, smooth(0, 0.6, l), t); if (X.belt.parent !== P.rock.hips) P.rock.hips.add(X.belt); X.belt.position.set(0, 0.1, 0.0); X.belt.rotation.set(0, 0, 0); X.belt.scale.setScalar(0.62);
      P.rock.face({ smile: 1, open: 0.3 });
      const k = ease(l / 3.4); cam(v3(lerp(1.2, 0.6, k), lerp(2.2, 2.6, k), lerp(7.5, 5.4, k)), v3(0, 2.6, 0), 34, t, 0.4);
      return { scene: A.s, post: { exposure: 0.9, bloom: 0.72, contrast: 1.12, warm: 0.3 } };
    }, after() { drop(X.belt); X.belt.scale.setScalar(1); } },
  // 20 charisma on the microphone: promo in the ring, eyebrow, gestures
  { a: 56.4, b: 60.1, run(t, l) {
      const A = arena(t, { crowdE: 1.0, flash: 0.8, led: 'rock', beams: 120, face: 70, close: true }); only(A.s, [P.rock]);
      at(P.rock, 0, A.R.userData.h, 0, 0.35); rest(P.rock); micPose(P.rock, t); hold(P.rock, X.mic, 'R', [0, -0.08, 0.04]); X.mic.rotation.set(-1.2, 0, 0);
      const talk = Math.abs(Math.sin(t * 9)) * 0.45 * (Math.sin(t * 1.3) > -0.6 ? 1 : 0); P.rock.face({ open: talk, smile: 0.3, blink: blink(t, 3) }); peoplesEyebrow(P.rock, smooth(1.6, 2.0, l) * (1 - smooth(3.2, 3.6, l)));
      const hp = headPos(P.rock); const k = ease(l / 3.7); cam(v3(hp.x + lerp(1.0, 0.6, k), hp.y - 0.1, hp.z + lerp(2.6, 1.7, k)), v3(hp.x, hp.y - 0.2, hp.z), 32, t, 0.35);
      return { scene: A.s, post: { exposure: 0.9, bloom: 0.6, contrast: 1.1, warm: 0.25, dof: { focus: 1.9, aperture: 0.008, maxblur: 0.01 } } };
    }, after() { drop(X.mic); } },
  // 21 then Hollywood calls: he walks along the carpet towards the giant glowing cinema screen
  { a: 60.1, b: 61.8, run(t, l) {
      const C = SC.carpet; only(C.s, [P.hollywood]); C.flashes.userData.update(t, 0.4, 1);
      walk(P.hollywood, t, v3(0, 0, -6), v3(0, 0, -9.5), 60.1, 61.8, 0.8);
      cam(v3(0.6, 1.5, -2.2), v3(0, 3.0, -40), 40, t, 0.4);
      return { scene: C.s, post: { exposure: 1.0, bloom: 1.4, bloomThreshold: 0.55, contrast: 1.12 } };
    } },
  // 22 2002: The Scorpion King – desert film set at sunset, camera on a dolly, sword
  { a: 61.8, b: 67.6, run(t, l) {
      const D = SC.desert; only(D.s, [P.desertRock]); at(P.desertRock, 0, 0, 0, 0.6); rest(P.desertRock); hold(P.desertRock, D.sword, 'R', [0, -0.1, 0.03]);
      P.desertRock.pose({ shR: [-0.6, 0, -0.25], elR: [-0.4, 0, 0], shL: [-0.2, 0, 0.2], head: [0, 0.3, 0] }); P.desertRock.face({ blink: blink(t, 5) });
      const k = ease(l / 5.8); cam(v3(lerp(-4, 2.4, k), lerp(1.0, 1.6, k), lerp(5.5, 3.2, k)), v3(0, 1.7, 0), 34, t, 0.3);
      return { scene: D.s, post: { exposure: 0.95, bloom: 1.1, bloomThreshold: 0.6, warm: 0.6, contrast: 1.1 } };
    }, after() { drop(SC.desert.sword); } },
  // 23 Fast & Furious: wet night street, car, neon
  { a: 67.6, b: 68.8, run(t, l) {
      const C = SC.car; only(C.s, [P.hollywood]); at(P.hollywood, -0.8, 0, 0.6, 0.3); rest(P.hollywood); P.hollywood.idle(t); P.hollywood.pose({ shL: [0, 0, 0.1], elL: [-0.3, 0, 0] });
      cam(v3(lerp(-2.4, -1.6, l), 1.1, 4.2), v3(0, 1.4, 0), 36, t, 0.4);
      return { scene: C.s, post: { exposure: 1.0, bloom: 1.3, bloomThreshold: 0.55, contrast: 1.15, teal: 1.4 } };
    } },
  // 24 Jumanji: jungle, light rays
  { a: 68.8, b: 69.9, run(t, l) {
      const J = SC.jungle; only(J.s, [P.today]); at(P.today, 0, 0, 0, 0.2); rest(P.today); P.today.walk(t, 0.6, 0.5); P.today.root.position.z = l * 0.6; P.today.face({ smile: 0.3 });
      cam(v3(0.6, 1.5, 4.2), v3(0, 1.6, 0), 36, t, 0.5);
      return { scene: J.s, post: { exposure: 1.0, bloom: 1.1, contrast: 1.08, warm: 0.2, sat: 1.15 } };
    } },
  // 25 one of the highest-paid actors: premiere, red carpet, flashes, the big smile
  { a: 69.9, b: 73.4, run(t, l) {
      const C = SC.carpet; only(C.s, [P.todaySuit]); C.flashes.userData.update(t, 1.6, 1);
      walk(P.todaySuit, t, v3(0, 0, -3), v3(0, 0, 0.2), 69.9, 72.2, 0.7); if (t > 72.2) { rest(P.todaySuit); P.todaySuit.pose({ shR: [-2.2, 0, -0.3], elR: [-0.4, 0, 0] }); }
      P.todaySuit.face({ smile: 1, blink: blink(t, 6) });
      const hp = headPos(P.todaySuit); cam(v3(hp.x + 1.1, hp.y - 0.15, hp.z + 2.6), v3(hp.x, hp.y - 0.3, hp.z), 34, t, 0.4);
      return { scene: C.s, post: { exposure: 1.0, bloom: 1.2, bloomThreshold: 0.6, contrast: 1.1, warm: 0.2 } };
    } },
  // 26 today: his own production company and global brands – office above the city at night
  { a: 73.4, b: 77.7, run(t, l) {
      const O = SC.office; only(O.s, [P.todaySuit]); at(P.todaySuit, 0.4, 0, -1.6, Math.PI); rest(P.todaySuit); P.todaySuit.idle(t); P.todaySuit.pose({ shL: [0, 0, 0.15], shR: [0, 0, -0.15] });
      const k = ease(l / 4.3); cam(v3(lerp(-1.0, 0.8, k), 1.6, lerp(3.4, 2.4, k)), v3(0.3, 1.6, -3), 36, t, 0.3);
      return { scene: O.s, post: { exposure: 1.0, bloom: 1.2, bloomThreshold: 0.6, contrast: 1.1 } };
    } },
  // 27 all life phases side by side, the spotlights come on one by one
  { a: 77.7, b: 83.1, run(t, l) {
      const Lu = SC.lineup; only(Lu.s, P.lineup);
      P.lineup.forEach((p, i) => { const x = (i - 3) * 1.05; at(p, x, 0, 0, 0); rest(p); p.idle(t + i); const on = smooth(0.2 + i * 0.5, 0.5 + i * 0.5, l); p.root.visible = on > 0.02; p.face({ smile: i >= 4 ? 0.5 : 0.2, blink: blink(t, i) }); Lu.spots[i].userData.aim(v3(x, 8, 1), v3(x, 0, 0)); Lu.spots[i].userData.set('#fff2e0', 160 * on, 0.08 * on); });
      const k = ease(l / 5.4); cam(v3(0, lerp(1.5, 1.4, k), lerp(11, 10, k)), v3(0, 1.1, 0), 34, t, 0.3);
      return { scene: Lu.s, post: { exposure: 1.0, bloom: 1.0, contrast: 1.1 } };
    } },
  // 28 finale: today's Dwayne Johnson in the big arena, smile + eyebrow, camera pulls back slowly
  { a: 83.1, b: 94, run(t, l) {
      const A = arena(t, { crowdE: 1.3, flash: 1.0, led: 'rock', beams: 180, face: 60 * (1 - smooth(3, 6, l)), conf: l > 5, close: l < 4 }); only(A.s, [P.finalRock]);
      at(P.finalRock, 0, A.R.userData.h, 0, 0); rest(P.finalRock); P.finalRock.idle(t); if (l > 4) armsUp(P.finalRock, smooth(4, 5, l), t);
      P.finalRock.face({ smile: 0.9 * smooth(0.5, 1.4, l), blink: blink(t, 7) }); peoplesEyebrow(P.finalRock, smooth(1.5, 2.0, l) * (1 - smooth(3.5, 4.0, l)));
      const hp = headPos(P.finalRock); const k = ease(clamp01(l / 9));
      cam(v3(lerp(hp.x + 0.35, -6, k), lerp(hp.y, 9, k), lerp(hp.z + 1.3, 22, k)), vlerp(hp, v3(0, 2.2, 0), k), lerp(30, 42, k), t, 0.3);
      return { scene: A.s, post: { exposure: 0.9, bloom: 0.72, bloomThreshold: 0.6, contrast: 1.12, warm: 0.25, fade: 1 - smooth(92.8, 94, t) } };
    } },
];
const vlerp = (a, b, t) => a.clone().lerp(b, t);
function walk(p, t, from, to, a, b, speed = 1) { const k = k01(t, a, b); p.root.position.copy(vlerp(from, to, k)); p.root.rotation.set(0, Math.atan2(to.x - from.x, to.z - from.z), 0); rest(p); p.walk(t, speed); }

// ================================================================ text overlays (German, like the subtitles)
function overlays(ctx, t) {
  drawLowerThird(ctx, t, { a: 9.3, b: 13.8, top: '2. MAI 1972', bottom: 'HAYWARD · KALIFORNIEN' });
  drawLowerThird(ctx, t, { a: 14.2, b: 16.4, top: 'ROCKY JOHNSON', bottom: 'SEIN VATER · PROFI-WRESTLER' });
  drawLowerThird(ctx, t, { a: 18.0, b: 20.7, top: 'HONOLULU · HAWAII', bottom: 'MIT 14 · ZWANGSRÄUMUNG' });
  drawLowerThird(ctx, t, { a: 21.0, b: 23.5, top: 'UNIVERSITY OF MIAMI', bottom: 'FOOTBALL-STIPENDIUM' });
  drawBigText(ctx, t, { a: 23.9, b: 27.2, text: '1991', sub: 'NATIONALER MEISTER', size: 240, y: 520 });
  drawBigText(ctx, t, { a: 33.0, b: 37.5, text: '$7', sub: '1995 · AUSSORTIERT', size: 300, y: 520 });
  drawLowerThird(ctx, t, { a: 42.0, b: 46.4, top: '1996 · WWF-DEBÜT', bottom: 'ALS „ROCKY MAIVIA“' });
  drawBigText(ctx, t, { a: 49.4, b: 50.85, text: 'THE ROCK', size: 190, y: 330 });
  drawBigText(ctx, t, { a: 53.3, b: 56.2, text: '1998', sub: 'WWF CHAMPION', size: 220, y: 330 });
  drawLowerThird(ctx, t, { a: 62.0, b: 67.4, top: '2002 · THE SCORPION KING', bottom: 'REKORDGAGE FÜR EINE ERSTE HAUPTROLLE' });
  drawLowerThird(ctx, t, { a: 67.7, b: 68.75, top: 'FAST & FURIOUS', bottom: 'AB 2011' });
  drawLowerThird(ctx, t, { a: 68.85, b: 69.85, top: 'JUMANJI', bottom: 'AB 2017' });
  drawLowerThird(ctx, t, { a: 73.6, b: 77.5, top: 'SEVEN BUCKS PRODUCTIONS', bottom: 'BENANNT NACH DEN 7 DOLLAR' });
  finalTitle(ctx, t);
}
function finalTitle(ctx, t) {
  const a = 87.6; if (t < a) return; const k = smooth(a, a + 0.9, t); const cx = (SAFE.left + W - SAFE.right) / 2; const y = 700;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = k; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 40;
  ctx.font = '84px Bebas'; ctx.letterSpacing = '22px'; ctx.fillStyle = '#ffffff'; ctx.fillText('DWAYNE JOHNSON', cx + 11, y - 130);
  ctx.letterSpacing = '0px'; const s = 1.12 - 0.12 * ease(k01(t, a, a + 1.4)); ctx.translate(cx, y + 20); ctx.scale(s, s);
  const gr = ctx.createLinearGradient(0, -90, 0, 90); gr.addColorStop(0, '#fff3c4'); gr.addColorStop(0.5, GOLD); gr.addColorStop(1, '#9c6a12');
  ctx.font = '112px Anton'; ctx.lineWidth = 10; ctx.strokeStyle = '#000'; ctx.strokeText('FROM ZERO TO LEGEND', 0, 0); ctx.shadowBlur = 0; ctx.fillStyle = gr; ctx.fillText('FROM ZERO TO LEGEND', 0, 0);
  ctx.restore();
  const b = smooth(90.6, 91.3, t); if (b <= 0) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.globalAlpha = b; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 20;
  ctx.font = '800 50px Montserrat'; ctx.fillStyle = '#fff'; ctx.fillText('Wer soll die nächste Legende sein?', cx, y + 230);
  ctx.font = '700 40px Montserrat'; ctx.fillStyle = GOLD; ctx.fillText('Schreib es in die Kommentare 👇', cx, y + 295); ctx.restore();
}

// ================================================================ frame
let lastShot = null;
export function renderFrame(t, type = 'image/jpeg') {
  const i = SHOTS.findIndex((s) => t >= s.a && t < s.b); const shot = SHOTS[i >= 0 ? i : SHOTS.length - 1];
  if (lastShot && lastShot !== shot && lastShot.after) lastShot.after();
  lastShot = shot;
  const r = shot.run(t, t - shot.a);
  const post = { ...r.post }; post.fade = (post.fade ?? 1) * Math.min(1, t / 0.3);
  E.render(r.scene, t, post);
  overlays(E.ctx, t);
  if (!window.__noSubs && t < 90.5) {
    // long German compound words: shrink the font so that the longest word fits into the safe area
    const ch = chunks.find((c) => t >= c.s && t < c.e); let size = 82;
    if (ch) { const ctx = E.ctx; for (const w of ch.words) { ctx.font = `900 ${82 * (w.k ? 1.12 : 1)}px Montserrat`; const ww = ctx.measureText(w.text.toUpperCase()).width; if (ww > 820) size = Math.min(size, 82 * 820 / ww); } }
    drawSubtitles(E.ctx, chunks, t, { size });
  }
  return E.out.toDataURL(type, 0.92);
}
export function renderCover() {
  window.__noSubs = true; renderFrame(4.9); window.__noSubs = false;
  const ctx = E.ctx; const cx = W / 2 - 30; ctx.save(); ctx.textAlign = 'center';
  ctx.font = '150px Anton'; ctx.lineWidth = 14; ctx.strokeStyle = '#000'; ctx.fillStyle = '#fff'; ctx.strokeText('FROM ZERO', cx, 330); ctx.fillText('FROM ZERO', cx, 330);
  ctx.fillStyle = GOLD; ctx.strokeText('TO LEGEND', cx, 490); ctx.fillText('TO LEGEND', cx, 490);
  ctx.font = '800 66px Montserrat'; ctx.fillStyle = '#fff'; ctx.lineWidth = 10; ctx.strokeText('DWAYNE JOHNSON', cx, 1480); ctx.fillText('DWAYNE JOHNSON', cx, 1480);
  ctx.restore(); return E.out.toDataURL('image/png');
}

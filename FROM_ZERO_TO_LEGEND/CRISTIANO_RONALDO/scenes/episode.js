// FROM ZERO TO LEGEND – Episode: CRISTIANO RONALDO (89 s, 9:16, 30 fps)
// Shots are defined in the SHOTS list below (time windows from subtitles/words.json).
import * as THREE from 'three';
import { createEngine, loadFonts, buildChunks, drawSubtitles, drawLowerThird, drawBigText, drawLogo, W, H, GOLD } from '/engine/engine.js';
import { createPerson, createBall, kitTexture } from '/engine/character.js';
import * as S from '/engine/sets.js';
import { placeCamera, v3, lerp, easeInOut, smooth, clamp01, rng, noise2 } from '/engine/lib.js';
import { cr7Spec, MOTHER, FATHER, KITS, FACE, SKIN } from '/CRISTIANO_RONALDO/character_design/cr7.js';

export const DURATION = 89;
const EP = '/CRISTIANO_RONALDO';
let E, chunks;
const SC = {};      // scenes
const P = {};       // characters
const X = {};       // props

const ease = easeInOut; const k01 = (t, a, b) => clamp01((t - a) / (b - a));
const vlerp = (a, b, t) => a.clone().lerp(b, t);

// ---------------------------------------------------------------- Characters
function makeOpp(seed, kit) {
  const r = rng(seed);
  return createPerson({ name: 'opp' + seed, seed, height: 1.8 + r() * 0.1, headH: 0.232, skin: ['#e3b89a', '#d6a07c', '#f0c9ad', '#c99572'][seed % 4],
    face: { jaw: 0.95 + r() * 0.25, chin: 0.9 + r() * 0.3, nose: 0.9 + r() * 0.35, brow: 1, lips: 0.95, child: 0, stubble: r() * 0.5, eyeColor: ['#3b5a7a', '#4a2c18', '#5b4a2a'][seed % 3] },
    hair: { style: r() < 0.5 ? 'short' : 'curly', color: ['#3a2a1c', '#7a5a34', '#1b130e', '#5a4026'][seed % 4], volume: 0.03 + r() * 0.03 },
    build: { shoulder: 0.215, waist: 0.155, hip: 0.16, chest: 0.125, belly: 0.105, muscle: 1 }, legRatio: 0.6, outfit: kit });
}

function makeBaby() {
  const B = createPerson(cr7Spec('baby', 'baby'));
  // swaddle: only the head peeks out of a blanket
  [B.armL.sh, B.armR.sh, B.legL.th, B.legR.th].forEach((j) => { j.visible = false; });
  B.spine.children.forEach((c) => { if (c.isMesh) c.visible = false; }); B.hips.children.forEach((c) => { if (c.isMesh) c.visible = false; });
  const blanket = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.18, 8, 20), new THREE.MeshPhysicalMaterial({ color: '#e3d3bb', roughness: 0.95, sheen: 0.2, sheenColor: new THREE.Color('#ffffff') }));
  blanket.castShadow = true; blanket.position.y = 0.17; B.root.add(blanket);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), blanket.material); hood.rotation.x = -1.0; hood.position.set(0, 0.02, -0.025); B.head.add(hood);
  return B;
}

// ---------------------------------------------------------------- Scenes
function sceneLane() { // alley high above the sea, dusk
  const s = new THREE.Scene();
  const sky = S.createSky({ top: '#162c5c', mid: '#ff7a3c', bottom: '#5a2e34', sun: v3(0.25, 0.035, 1), sunColor: '#ffcf8a', sunSize: 0.03, stars: 0.0 });
  s.add(sky); s.environment = S.envFromSky(E.renderer, sky); s.environmentIntensity = 0.7;
  s.fog = new THREE.Fog('#f0a06a', 1500, 9000);
  const st = S.createStreet({ length: 28, width: 4.4, slope: 0.12, openFrom: 12 }); st.position.set(0, 1.2, -10); s.add(st); const yl = st.userData.yAt; st.userData.yAt = (z) => yl(z + 10) + 1.2;
  const sea = S.createOcean({ color: '#2b4f6e' }); sea.position.y = -30; s.add(sea);
  // town roofs further down the slope
  const isl = new THREE.Group();
  const L = S.addLights(s, { hemi: ['#8fb2e6', '#4a3020', 0.7], key: { color: '#ffb873', int: 3.2, pos: v3(6, 8, 30), target: v3(0, 0, 0), range: 14, far: 80 }, rim: { color: '#ff9a5a', int: 1.5, pos: v3(-5, 3, 20) }, fill: { color: '#9cb8ff', int: 0.5, pos: v3(-3, 4, -10) } });
  return { s, sky, st, sea, isl, L };
}

function sceneIsland() { // Madeira from the sea, golden hour
  const s = new THREE.Scene();
  const sky = S.createSky({ top: '#3d6aa8', mid: '#f4b27a', bottom: '#f7d2a3', sun: v3(0.55, 0.1, 0.83), sunColor: '#fff0c8', sunSize: 0.06 });
  s.add(sky); s.environment = S.envFromSky(E.renderer, sky); s.environmentIntensity = 0.9;
  s.fog = new THREE.Fog('#f0c8a0', 500, 4000);
  const isl = S.createIsland(5); s.add(isl);
  const sea = S.createOcean({ color: '#1f5470' }); s.add(sea);
  const L = S.addLights(s, { hemi: ['#a9c6ef', '#5a4030', 0.9], key: { color: '#ffcf96', int: 3.4, pos: v3(500, 160, 700), target: v3(0, 0, -150), range: 500, far: 2500, map: 2048 } });
  const plane = S.createPlane(); plane.visible = false; s.add(plane);
  const clouds = new THREE.Group(); const R = rng(4);
  const ct = S.glowTexture('rgba(255,236,214,1)', 'rgba(255,236,214,0)');
  for (let i = 0; i < 40; i++) { const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: ct, transparent: true, opacity: 0.35 + R() * 0.3, depthWrite: false })); c.scale.set(260 + R() * 300, 60 + R() * 60, 1); c.position.set((R() - 0.5) * 2400, 260 + R() * 260, -200 - R() * 1200); clouds.add(c); }
  s.add(clouds);
  return { s, sky, isl, sea, L, plane };
}

function sceneHome() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#1a120c'); s.environment = E.envMap; s.environmentIntensity = 0.25;
  const room = S.createRoom({ w: 4.4, d: 4.8, h: 2.7, wall: '#d9c39c', floor: 'wood', window: true, winX: -0.1, skyColor: '#ffcf96' }); s.add(room);
  const table = S.furniture.table({}); table.position.set(-0.9, 0, -1.4); s.add(table);
  const chair = S.furniture.chair({}); chair.position.set(-0.9, 0, -0.85); chair.rotation.y = Math.PI; s.add(chair);
  const lamp = S.furniture.lamp('#ffc47a'); lamp.position.set(-1.3, 0.78, -1.55); s.add(lamp);
  const stove = S.furniture.stove(); stove.position.set(1.3, 0, -2.05); s.add(stove);
  const crib = S.furniture.crib(); crib.position.set(-1.6, 0, 1.2); s.add(crib);
  // father's cap on the table + candle (for the night shot)
  const cap = new THREE.Group(); const capM = S.std('#3c4a3a', 0.9);
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), capM); crown.scale.y = 0.7; cap.add(crown);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.01, 20, 1, false, -Math.PI / 2, Math.PI), capM); brim.position.set(0, 0.005, 0.07); brim.scale.z = 1.2; cap.add(brim); cap.position.set(-0.75, 0.79, -1.3); cap.rotation.y = 0.5; cap.traverse((o) => { if (o.isMesh) o.castShadow = true; }); s.add(cap);
  const candle = new THREE.Group(); const cw = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 16), S.std('#f4efe2', 0.6)); cw.position.y = 0.08; candle.add(cw);
  const flame = S.glowSprite('#ffb54a', 0.12, 1); flame.position.y = 0.19; candle.add(flame); const fl = new THREE.PointLight('#ffa448', 0, 4, 1.8); fl.position.y = 0.22; fl.castShadow = true; fl.shadow.mapSize.set(512, 512); fl.shadow.bias = -0.002; candle.add(fl);
  candle.position.set(-1.1, 0.785, -1.55); candle.visible = false; s.add(candle);
  const sun = new THREE.SpotLight('#ffc98a', 40, 12, 0.5, 0.6, 1.2); sun.position.set(4.5, 2.4, -0.4); sun.target.position.set(-0.5, 0.6, -0.2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0008; s.add(sun, sun.target);
  const shaft = S.createLightShaft({ len: 4.5, r0: 0.6, r1: 1.4, color: '#ffcf96', opacity: 0.12 }); shaft.position.set(2.2, 1.9, -0.45); shaft.rotation.z = -1.2; s.add(shaft);
  const dust = S.createDust(260, [3.5, 2.4, 3.5]); s.add(dust);
  const hemi = new THREE.HemisphereLight('#ffe2bc', '#3a2618', 0.45); s.add(hemi);
  return { s, room, lamp, stove, cap, candle, flame, fl, sun, shaft, dust, hemi };
}

function scenePitch() { // local pitch on Madeira: childhood (afternoon), youth (day), training (dawn)
  const s = new THREE.Scene();
  const sky = S.createSky({ top: '#4a78b6', mid: '#f2c08a', bottom: '#f5d7b0', sun: v3(-0.6, 0.18, -0.78) });
  s.add(sky); s.environment = S.envFromSky(E.renderer, sky); s.environmentIntensity = 0.8;
  s.fog = new THREE.Fog('#e9c9a0', 60, 700);
  const pitch = S.createLocalPitch({ dusty: true }); s.add(pitch);
  // mountains and houses in the background
  const R = rng(12); const mm = new THREE.MeshStandardMaterial({ color: '#56683e', roughness: 1, flatShading: true });
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(80 + R() * 90, 90 + R() * 110, 7), mm); m.position.set(-300 + i * 80 + R() * 40, 20, -260 - R() * 160); s.add(m); }
  const hm = [S.std('#f0e9dc', 0.9), S.std('#ecd6b5', 0.9)]; const rm = S.std('#a6492f', 0.8);
  for (let i = 0; i < 60; i++) { const w = 5 + R() * 4, h = 4 + R() * 5; const x = -120 + R() * 240, z = -45 - R() * 90; const y = (z + 45) * -0.25; const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 6), hm[i % 2]); b.position.set(x, y + h / 2, z); b.castShadow = true; s.add(b); const r = new THREE.Mesh(new THREE.ConeGeometry(w * 0.75, 2, 4), rm); r.rotation.y = Math.PI / 4; r.position.set(x, y + h + 1, z); s.add(r); }
  const L = S.addLights(s, { hemi: ['#a9c3ea', '#6a5236', 0.8], key: { color: '#ffd4a0', int: 3.3, pos: v3(-30, 18, -30), target: v3(0, 0, 0), range: 14, far: 120 } });
  return { s, sky, pitch, L };
}

function sceneCabin() { // seat by the aeroplane window
  const s = new THREE.Scene(); s.background = new THREE.Color('#2a1a14');
  const sky = S.createSky({ top: '#273f75', mid: '#f0874a', bottom: '#5a3a3a', sun: v3(1, 0.02, -0.3), sunColor: '#ffd08a' }); s.add(sky);
  s.environment = E.envMap; s.environmentIntensity = 0.3;
  const wallTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#ddd6ca'; g.fillRect(0, 0, 512, 512); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(256, 230, 95, 135, 0, 0, Math.PI * 2); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshStandardMaterial({ map: wallTex, alphaTest: 0.5, roughness: 0.7, side: THREE.DoubleSide })); wall.position.set(0.55, 1.15, 0); wall.rotation.y = -Math.PI / 2; s.add(wall);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 10, 40), S.std('#cfc7b8', 0.5)); rim.scale.set(0.2, 0.28, 1); rim.position.set(0.545, 1.19, 0); rim.rotation.y = -Math.PI / 2; s.add(rim);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.1, 0.15), S.std('#26344a', 0.9)); seat.position.set(0.1, 0.9, -0.45); s.add(seat);
  const sun = new THREE.DirectionalLight('#ffb070', 4.5); sun.position.set(6, 1.4, -1.5); sun.target.position.set(0, 1.1, 0); s.add(sun, sun.target);
  s.add(new THREE.HemisphereLight('#6f86b8', '#2a1a12', 0.35));
  const cl = new THREE.Group(); const ct = S.glowTexture('rgba(255,210,170,1)', 'rgba(255,210,170,0)'); const R = rng(3);
  for (let i = 0; i < 14; i++) { const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: ct, transparent: true, opacity: 0.5, depthWrite: false })); c.scale.set(8 + R() * 8, 2 + R() * 2, 1); c.position.set(20 + R() * 20, -2 - R() * 5, (R() - 0.5) * 60); cl.add(c); }
  s.add(cl);
  return { s, cl };
}

function sceneDorm() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#05080f'); s.environment = E.envMap; s.environmentIntensity = 0.08;
  const room = S.createRoom({ w: 4, d: 4.4, h: 2.7, wall: '#8a93a3', floor: 'wood', window: true, winX: -0.2, skyColor: '#2a3c66' }); s.add(room);
  const bed = S.furniture.bed({ blanket: '#3b4a5e' }); bed.position.set(0.6, 0, -1.2); bed.rotation.y = Math.PI / 2; s.add(bed);
  const bed2 = S.furniture.bed({ blanket: '#4a3b3b' }); bed2.position.set(-1.2, 0, 1.3); bed2.rotation.y = Math.PI / 2; s.add(bed2);
  const moon = new THREE.SpotLight('#8fb0ff', 25, 10, 0.55, 0.7, 1.4); moon.position.set(4, 2.4, -0.9); moon.target.position.set(0, 0.5, -1.0); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); moon.shadow.bias = -0.0008; s.add(moon, moon.target);
  const shaft = S.createLightShaft({ len: 4.2, r0: 0.55, r1: 1.2, color: '#9cb6ff', opacity: 0.1 }); shaft.position.set(2.0, 1.7, -0.88); shaft.rotation.z = -1.25; s.add(shaft);
  s.add(new THREE.HemisphereLight('#4a5a80', '#0a0a10', 0.25));
  // door on the left: bright corridor, children's silhouettes
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.1, 0.8), toneMapped: false })); door.position.set(-1.99, 1.05, -0.9); door.rotation.y = Math.PI / 2; s.add(door);
  const doorLight = new THREE.SpotLight('#ffd9a0', 0, 9, 0.5, 0.6, 1.3); doorLight.position.set(-2.6, 1.6, -0.9); doorLight.target.position.set(0.6, 0.4, -1.1); s.add(doorLight, doorLight.target);
  const kids = new THREE.Group(); const dark = new THREE.MeshBasicMaterial({ color: '#07060a' });
  for (let i = 0; i < 3; i++) { const k = createPerson(cr7Spec('boy12', 'street', { seed: 50 + i, face: { ...FACE, child: 0.55, jaw: 1 } })); k.root.traverse((o) => { if (o.isMesh) { o.material = dark; o.castShadow = false; } }); k.root.position.set(-1.7 - i * 0.05, 0, -1.25 + i * 0.36); k.root.rotation.y = Math.PI / 2; k.root.scale.setScalar(0.95 + i * 0.04); kids.add(k.root); kids.userData['k' + i] = k; }
  kids.visible = false; s.add(kids);
  return { s, moon, door, doorLight, kids };
}

function sceneHospital() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#0b1214'); s.environment = E.envMap; s.environmentIntensity = 0.3;
  const room = S.createRoom({ w: 4, d: 4.4, h: 2.7, wall: '#bcd0d4', floor: 'tiles', window: true, winX: 0.1, skyColor: '#cfe2ea' }); s.add(room);
  const bed = S.furniture.bed({ hospital: true, sheet: '#e7eef0', blanket: '#a9c7d6' }); bed.position.set(0, 0, -0.6); s.add(bed);
  const mon = S.furniture.monitor(); mon.position.set(-0.85, 1.45, -1.45); mon.rotation.y = 0.45; s.add(mon);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.3), S.std('#9aa3a8', 0.3, { metalness: 0.8 })); stand.position.set(-0.85, 0.65, -1.5); s.add(stand);
  const L = S.addLights(s, { hemi: ['#dcecf2', '#30383a', 0.6], key: { color: '#e6f4ff', int: 2.4, pos: v3(3, 4, 1), target: v3(0, 0.6, -0.6), range: 4, far: 12 } });
  const ceil = new THREE.PointLight('#eaf6ff', 3, 6, 1.4); ceil.position.set(0, 2.5, 0); s.add(ceil);
  return { s, mon, bed };
}

function sceneStadium() {
  const s = new THREE.Scene();
  const sky = S.createSky({ top: '#03060e', mid: '#0d1a30', bottom: '#0a0f18', sun: v3(0, -1, 0), stars: 0.6 }); s.add(sky);
  s.environment = E.envMap; s.environmentIntensity = 0.35;
  s.fog = new THREE.Fog('#0c1220', 120, 420);
  const st = S.createStadium({ colors: ['#ffffff', '#c8102e', '#1b1b1b', '#0b7a46', '#ffd400'] }); s.add(st);
  const L = S.stadiumLights(s);
  const confetti = S.createConfetti(1600, 16); confetti.visible = false; s.add(confetti);
  const fireworks = S.createFireworks(8); fireworks.visible = false; s.add(fireworks);
  const spot = new THREE.SpotLight('#fff3e0', 0, 40, 0.35, 0.5, 1.2); spot.position.set(6, 22, 10); s.add(spot, spot.target);
  return { s, st, L, confetti, fireworks, spot };
}

function sceneTunnel() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#000'); s.environment = E.envMap; s.environmentIntensity = 0.3;
  s.add(S.createTunnel({ len: 34 }));
  s.add(new THREE.HemisphereLight('#9fb0c8', '#1a1a1a', 0.3));
  const back = new THREE.SpotLight('#ffe2b8', 30, 30, 0.6, 0.6, 1.2); back.position.set(0, 2.6, -33); back.target.position.set(0, 1.2, -20); s.add(back, back.target);
  return { s, back };
}

function sceneLocker() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#000'); s.environment = E.envMap; s.environmentIntensity = 0.35;
  s.add(S.createLocker());
  s.add(new THREE.HemisphereLight('#d8e2ff', '#2a2420', 0.35));
  const shirt = S.createShirtCloth(kitTexture(KITS.united)); shirt.position.set(0.0, 1.62, -2.42); s.add(shirt);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 16, Math.PI), S.std('#888', 0.3, { metalness: 1 })); hook.position.set(0, 2.06, -2.46); s.add(hook);
  const spot = new THREE.SpotLight('#ffe7c4', 9, 8, 0.32, 0.5, 1.2); spot.position.set(0.4, 2.9, -0.6); spot.target.position.set(0, 1.6, -2.45); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); s.add(spot, spot.target);
  return { s, shirt };
}

function sceneStudio() {
  const s = S.createStudio(); s.environment = E.envMap; s.environmentIntensity = 0.9;
  const key = new THREE.SpotLight('#fff1d8', 60, 20, 0.4, 0.5, 1.3); key.position.set(1.5, 6, 3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); s.add(key, key.target);
  const rim = new THREE.SpotLight('#9fc0ff', 40, 20, 0.5, 0.5, 1.3); rim.position.set(-3, 4, -4); s.add(rim, rim.target);
  const cups = new THREE.Group(); for (let i = 0; i < 4; i++) { const c = S.trophies.bigEars(E.envMap); c.position.set((i - 1.5) * 0.62, 0, 0); c.userData.i = i; cups.add(c); } s.add(cups);
  const balls = new THREE.Group(); for (let i = 0; i < 5; i++) { const b = S.trophies.goldenBall(E.envMap); b.position.set((i - 2) * 0.42, 0, 0); balls.add(b); } s.add(balls);
  const single = S.trophies.goldenBall(E.envMap); s.add(single);
  const glints = []; for (let i = 0; i < 5; i++) { const g = S.glowSprite('#fff6dc', 0.3, 0); s.add(g); glints.push(g); }
  return { s, key, rim, cups, balls, single, glints };
}

// ---------------------------------------------------------------- Init
export async function init() {
  await loadFonts();
  const words = (await (await fetch(EP + '/subtitles/words.json')).json()).words;
  chunks = buildChunks(words);
  E = createEngine();
  Object.assign(SC, { lane: sceneLane(), island: sceneIsland(), home: sceneHome(), pitch: scenePitch(), cabin: sceneCabin(), dorm: sceneDorm(), hosp: sceneHospital(), stad: sceneStadium(), tunnel: sceneTunnel(), locker: sceneLocker(), studio: sceneStudio() });
  P.kid = createPerson(cr7Spec('kid', 'street'));
  P.toddler = createPerson(cr7Spec('toddler', 'street', { outfit: { ...KITS.street, shirt: '#b9a27a', collar: '#b9a27a' } }));
  P.baby = makeBaby();
  P.boy = createPerson(cr7Spec('boy12', 'sportingYouth'));
  P.boyCas = createPerson(cr7Spec('boy12', { type: 'tshirt', shirt: '#3b4c5c', collar: '#3b4c5c', pants: '#2a2f38', boots: '#e8e8e8' }));
  P.teenGown = createPerson(cr7Spec('teen15', 'gown'));
  P.teen = createPerson(cr7Spec('teen15', 'training'));
  P.y18 = createPerson(cr7Spec('young18', 'sporting'));
  P.y18u = createPerson(cr7Spec('young18', 'united'));
  P.utd = createPerson(cr7Spec('adult', 'united'));
  P.rma = createPerson(cr7Spec('adult', 'madrid'));
  P.por = createPerson(cr7Spec('adult', 'portugal', { knee: -1 }));
  P.vet = createPerson(cr7Spec('veteran', 'portugal'));
  P.mother = createPerson(MOTHER); P.father = createPerson(FATHER);
  const redKit = { type: 'kit', shirt: '#c4122f', shorts: '#f5f5f5', socks: '#111111', collar: '#ffffff', numColor: '#ffffff', boots: '#111' };
  P.opp1 = makeOpp(61, { ...redKit, number: '6' }); P.opp2 = makeOpp(62, { ...redKit, number: '22' });
  const frKit = { type: 'kit', shirt: '#1d2f6b', shorts: '#ffffff', socks: '#c8102e', collar: '#ffffff', boots: '#111' };
  P.teammate = makeOpp(63, { ...KITS.portugal, number: '4', name: '' });
  X.ball = createBall(0.11); X.ballWorn = createBall(0.11, null, 1); X.ballSmall = createBall(0.095, null, 1);
  X.cupHeld = S.trophies.bigEars(E.envMap); X.euroHeld = S.trophies.euroCup(E.envMap);
  // ball bag of the father (net with balls)
  X.bag = new THREE.Group(); for (let i = 0; i < 6; i++) { const b = createBall(0.1, null, 1); b.position.set((i % 2) * 0.16 - 0.08, -Math.floor(i / 2) * 0.17, (i % 3) * 0.05); X.bag.add(b); }
  window.__ready = true;
}

// ---------------------------------------------------------------- Helpers
function put(scene, ...objs) { for (const o of objs) if (o.parent !== scene) scene.add(o); }
function only(scene, list) { // make sure that only these characters are in this scene
  for (const k in P) if (P[k].root.parent === scene && !list.includes(P[k])) scene.remove(P[k].root);
  for (const p of list) put(scene, p.root);
}
function at(p, x, y, z, ry = 0) { p.root.position.set(x, y, z); p.root.rotation.set(0, ry, 0); }
function keyFollow(L, target, off) { if (!L?.key) return; L.key.position.copy(target).add(off); L.key.target.position.copy(target); L.key.target.updateMatrixWorld(); }
function headPos(p) { p.root.updateMatrixWorld(true); const v = new THREE.Vector3(); p.head.getWorldPosition(v); return v; }
function cam(pos, target, fov, t, shake = 0.6) { E.camera.near = 0.05; E.camera.far = 3000; placeCamera(E.camera, pos, target, fov, t, shake); }
function blink(t, seed = 0) { const ph = (t + seed * 1.7) % 3.7; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; }

// Ball at the feet while dribbling (phase like run)
function ballAt(p, t, speed, ahead = 0.55, side = 0.0) {
  const ph = t * 8.6 * speed; const touch = Math.pow(Math.abs(Math.sin(ph * 0.5)), 4);
  const r = p.root; const f = new THREE.Vector3(Math.sin(r.rotation.y), 0, Math.cos(r.rotation.y));
  return r.position.clone().add(f.multiplyScalar(ahead * (0.75 + 0.5 * (1 - touch)))).add(new THREE.Vector3(Math.cos(r.rotation.y) * side, 0.11, -Math.sin(r.rotation.y) * side));
}

// ---------------------------------------------------------------- Shots
const SHOTS = [
  // 1 HOOK – the boy above the sea at dusk (juggling the ball)
  { a: 0, b: 4.85, run(t, l) {
      const { s, st, sea, L } = SC.lane; only(s, [P.kid]); st.userData.setDusk(0.35); sea.userData.update(t);
      const z = 1.5; at(P.kid, 0.3, st.userData.yAt(z), z, 0.25); P.kid.idle(t);
      const j = (t * 2.2) % 1; const up = Math.sin(j * Math.PI);
      P.kid.pose({ thR: [-0.9 * Math.max(0, Math.sin(j * Math.PI * 2)), 0, -0.05], knR: [0.5, 0, 0], neck: [0.25, 0, 0], head: [0.15, 0, 0], shL: [0, 0, 0.35], shR: [0, 0, -0.35] });
      put(s, X.ballWorn); const kp = P.kid.root.position; X.ballWorn.position.set(kp.x + 0.12, kp.y + 0.25 + up * 0.75, kp.z + 0.32); X.ballWorn.rotation.x = t * 6;
      P.kid.face({ smile: 0.25, blink: blink(t) });
      const k = ease(l / 4.85);
      cam(v3(lerp(-0.3, 0.0, k), st.userData.yAt(z) + lerp(2.0, 1.45, k), z - lerp(4.6, 2.4, k)), v3(0.35, st.userData.yAt(z) + 0.45, z + 6), lerp(46, 40, k), t, 0.8);
      keyFollow(L, kp, v3(6, 8, 30));
      return { scene: s, post: { exposure: 1.0, warm: 0.6, dof: { focus: lerp(5.3, 2.8, k), aperture: 0.004, maxblur: 0.008 }, bloom: 0.7 } };
    } },
  // 2 HARD CUT – stadium, "Siu" (Real Madrid white), low angle, slow motion
  { a: 4.85, b: 6.45, run(t, l) {
      const { s, st, L } = SC.stad; only(s, [P.rma]); st.userData.update(t, 2.5);
      const q = 0.35 + l / 1.6 * 0.65; at(P.rma, 0, 0, 0, 0); const o = P.rma.siu(q); P.rma.root.rotation.y = Math.PI + o.rotY; P.rma.root.position.y = o.lift;
      P.rma.face({ open: smooth(0.62, 0.75, q) * 0.9, brow: -0.5 });
      const hp = headPos(P.rma); keyFollow(L, hp, v3(30, 60, 25));
      cam(v3(lerp(-1.3, -1.6, l / 1.6), 0.35, 3.2 - l * 0.25), v3(0, 1.25, 0), 42, t, 0.4);
      return { scene: s, post: { exposure: 0.85, bloom: 0.9, flash: Math.max(0, 1 - l / 0.12) * 0.6, dof: { focus: 3.3, aperture: 0.004, maxblur: 0.012 } } };
    } },
  // 3 Flight over the sea to Madeira (golden hour) – Feb 5 1985
  { a: 6.45, b: 9.82, run(t, l) {
      const { s, sea, isl, L, plane } = SC.island; plane.visible = false; sea.userData.update(t); isl.userData.setWindows(0.2); only(s, []);
      const k = ease(l / 3.37);
      cam(v3(lerp(-80, 30, k), lerp(60, 110, k), lerp(900, 560, k)), v3(lerp(-30, 0, k), lerp(55, 70, k), -150), 42, t, 0.3);
      return { scene: s, post: { exposure: 1.0, warm: 0.5, bloom: 0.6 } };
    } },
  // 4 Mother with the baby (warm room, golden window light)
  { a: 9.82, b: 13.05, run(t, l) {
      const H_ = SC.home; const s = H_.s; only(s, [P.mother, P.baby]); H_.dust.userData.update(t); H_.candle.visible = false; H_.lamp.userData.light.intensity = 2.5; H_.lamp.userData.shade.material.emissiveIntensity = 0.6; H_.sun.intensity = 14; H_.shaft.visible = true;
      at(P.mother, 0.25, 0, -0.35, -0.5); P.mother.idle(t); const rock = Math.sin(t * 1.6) * 0.08; P.mother.holdBaby(1, rock);
      P.mother.face({ smile: 0.55, blink: blink(t, 2), gazeY: 0.25 });
      // baby lies in the arms
      P.mother.spine.add(P.baby.root); P.baby.root.position.set(-0.24, P.mother.torsoLen * 0.56, 0.2); { const yA = v3(1, 0.25, 0).normalize(), zA = v3(-0.15, 0.75, 0.65).normalize(); const xA = new THREE.Vector3().crossVectors(yA, zA).normalize(); zA.crossVectors(xA, yA); P.baby.root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA, yA, zA)); } P.baby.root.scale.setScalar(1);
      P.baby.face({ blink: smooth(1.2, 1.6, l) * (1 - smooth(2.4, 2.6, l)) * 0.0 + 0.0, smile: 0.2 });
      const k = ease(l / 3.23); const hp = headPos(P.mother); const bp = headPos(P.baby); const mid = vlerp(hp, bp, 0.55);
      cam(v3(mid.x + lerp(0.9, 0.5, k), mid.y + 0.15, mid.z + lerp(1.5, 0.9, k)), mid, lerp(40, 34, k), t, 0.6);
      return { scene: s, post: { exposure: 1.1, warm: 0.7, bloom: 0.6, dof: { focus: lerp(1.75, 1.05, k), aperture: 0.006, maxblur: 0.01 } } };
    } },
  // 5 Mother at the stove (cooks and cleans)
  { a: 13.05, b: 14.65, run(t, l) {
      const H_ = SC.home; const s = H_.s; only(s, [P.mother]); H_.dust.userData.update(t);
      if (P.baby.root.parent) P.baby.root.parent.remove(P.baby.root);
      at(P.mother, 1.25, 0, -1.45, Math.PI); P.mother.idle(t); P.mother.pose({ shR: [-0.9 + Math.sin(t * 5) * 0.15, 0.3, -0.1], elR: [-1.0, 0, 0], shL: [-0.5, -0.2, 0.2], elL: [-1.2, 0, 0], neck: [0.3, 0, 0] });
      const k = ease(l / 1.6);
      cam(v3(lerp(0.2, 0.35, k), 1.55, lerp(-0.6, -0.8, k)), v3(1.25, 1.3, -1.55), 36, t, 0.7);
      return { scene: s, post: { exposure: 1.1, warm: 0.7, bloom: 0.6, dof: { focus: 2.1, aperture: 0.006, maxblur: 0.01 } } };
    } },
  // 6 Father (gardener & kit man) with the ball bag, toddler toddling after him
  { a: 14.65, b: 17.72, run(t, l) {
      const { s, sky, L } = SC.pitch; only(s, [P.father, P.toddler]); afternoon(SC.pitch);
      const x = lerp(-4, 0.5, l / 3.07); at(P.father, x, 0, 2, Math.PI / 2); P.father.walk(t, 0.85, 0.9);
      P.father.pose({ shR: [-2.2, 0, -0.3], elR: [-2.2, 0, 0] }); P.father.face({ smile: 0.3, blink: blink(t, 1) });
      put(s, X.bag); P.father.root.updateMatrixWorld(true); const w = new THREE.Vector3(); P.father.armR.wr.getWorldPosition(w); X.bag.position.copy(w).add(v3(-0.12, -0.32, -0.05));
      at(P.toddler, x - 1.25, 0, 2.3, Math.PI / 2); P.toddler.walk(t + 0.3, 1.35, 1.0); P.toddler.face({ smile: 0.6 }); P.toddler.pose({ head: [-0.25, 0.2, 0] });
      keyFollow(L, P.father.root.position, v3(-30, 18, -30));
      const k = ease(l / 3.07);
      cam(v3(x + lerp(0.6, 0.2, k), 1.1, 7.4), v3(x - 0.6, 0.85, 2.0), 42, t, 0.9);
      return { scene: s, post: { exposure: 1.0, warm: 0.6, dof: { focus: 4.3, aperture: 0.004, maxblur: 0.01 } } };
    } },
  // 7 Money is tight – a worn ball rolls toward the little boy, he stops it, smiles
  { a: 17.72, b: 20.8, run(t, l) {
      const { s, L } = SC.pitch; only(s, [P.toddler]); afternoon(SC.pitch);
      at(P.toddler, 0, 0, 0, 0); P.toddler.idle(t); P.toddler.face({ smile: smooth(1.6, 2.2, l) * 0.8, blink: blink(t) });
      put(s, X.ballWorn); const roll = smooth(0, 1.7, l); const bz = lerp(3.2, 0.32, roll);
      X.ballWorn.position.set(0.08, 0.11, bz); X.ballWorn.rotation.x = -bz / 0.11;
      if (l > 1.5) P.toddler.pose({ thR: [-0.35 * smooth(1.5, 1.8, l), 0, 0], knR: [0.3, 0, 0], neck: [0.2, 0, 0] });
      keyFollow(L, v3(0, 0, 0), v3(-30, 18, -30));
      // ground-level camera that tilts up to the face
      const k = ease(k01(l, 1.3, 3.0));
      cam(v3(0.55, lerp(0.12, 0.55, k), lerp(1.6, 1.25, k)), v3(0.05, lerp(0.12, 0.85, k), lerp(0.5, 0, k)), lerp(36, 32, k), t, 0.5);
      return { scene: s, post: { exposure: 1.0, warm: 0.6, dof: { focus: lerp(1.4, 1.35, k), aperture: 0.012, maxblur: 0.015 } } };
    } },
  // 8 Dribbling through the alley until dark (tracking backwards)
  { a: 20.8, b: 23.48, run(t, l) {
      const { s, st, sea, L } = SC.lane; only(s, [P.kid]); sea.userData.update(t); st.userData.setDusk(lerp(0.5, 1, l / 2.7));
      const z = lerp(-3, -9.5, l / 2.68); at(P.kid, 0.2 + Math.sin(l * 2) * 0.3, st.userData.yAt(z), z, Math.PI); P.kid.dribble(t, 0.85); P.kid.face({ smile: 0.4, blink: blink(t) });
      put(s, X.ballWorn); X.ballWorn.position.copy(ballAt(P.kid, t, 0.85, 0.45)); X.ballWorn.rotation.x = -z * 6;
      keyFollow(L, P.kid.root.position, v3(6, 8, 30));
      cam(v3(-0.6, st.userData.yAt(z - 3.6) + 1.1, z - 3.6), v3(0.1, st.userData.yAt(z) + 0.65, z), 44, t, 1.0);
      return { scene: s, post: { exposure: lerp(1.0, 0.85, l / 2.7), warm: 0.6, bloom: 0.8, dof: { focus: 3.7, aperture: 0.004, maxblur: 0.01 } } };
    } },
  // 9 At 12: Sporting signs him – green-white hoops, juggling, camera orbit
  { a: 23.48, b: 25.78, run(t, l) {
      const { s, L } = SC.pitch; only(s, [P.boy]); day(SC.pitch);
      at(P.boy, 0, 0, 0, 0.4); P.boy.idle(t); const j = (t * 2.0) % 1; const up = Math.sin(j * Math.PI);
      P.boy.pose({ thL: [-0.85 * Math.max(0, Math.sin(j * Math.PI * 2)), 0, 0.05], knL: [0.45, 0, 0], neck: [0.2, 0, 0], head: [0.15, 0, 0], shL: [0, 0, 0.35], shR: [0, 0, -0.35] });
      put(s, X.ball); X.ball.position.set(0.12, 0.25 + up * 0.85, 0.35); X.ball.rotation.x = t * 7;
      P.boy.face({ smile: 0.35, blink: blink(t) });
      keyFollow(L, v3(0, 0, 0), v3(-20, 25, 15));
      const a = lerp(0.9, -0.2, ease(l / 2.3)); cam(v3(Math.sin(a) * 3.2, 1.0, Math.cos(a) * 3.2), v3(0, 1.0, 0), 40, t, 0.6);
      return { scene: s, post: { exposure: 1.0, warm: 0.2, dof: { focus: 3.2, aperture: 0.006, maxblur: 0.01 } } };
    } },
  // 10 The aeroplane takes off over the sea – he leaves his family behind
  { a: 25.78, b: 28.9, run(t, l) {
      const { s, sea, isl, plane } = SC.island; only(s, []); sea.userData.update(t); isl.userData.setWindows(0.5); plane.visible = true; plane.userData.update(t);
      const k = l / 3.12; plane.position.set(lerp(-40, -20, k), lerp(150, 175, k), lerp(250, 400, k)); plane.rotation.set(-0.08, 0.2, -0.12);
      cam(plane.position.clone().add(v3(28, 6, -70)), plane.position.clone().add(v3(-5, -8, 60)), 40, t, 0.3);
      return { scene: s, post: { exposure: 0.95, warm: 0.8, bloom: 0.7 } };
    } },
  // 11 Alone – the boy at the window, sunset light on his face
  { a: 28.9, b: 29.72, run(t, l) {
      const { s, cl } = SC.cabin; only(s, [P.boyCas]); cl.position.z = -l * 3;
      at(P.boyCas, 0.15, 0, 0, Math.PI / 2 + 0.35); P.boyCas.sit(1, 0.47); P.boyCas.pose({ neck: [0.05, 0.25, 0], head: [0.05, 0.15, 0], shL: [-0.4, 0, 0.1], shR: [-0.4, 0, -0.1], elL: [-1.2, 0, 0], elR: [-1.2, 0, 0] });
      P.boyCas.face({ sad: 0.6, gazeX: 0.2 });
      const hp = headPos(P.boyCas);
      cam(v3(0.95, 1.19, 0.02 + l * 0.03), v3(hp.x, hp.y - 0.02, hp.z), 30, t, 0.3);
      return { scene: s, post: { exposure: 1.0, warm: 0.8, dof: { focus: Math.hypot(0.95 - hp.x, 1.19 - hp.y, hp.z), aperture: 0.012, maxblur: 0.012 } } };
    } },
  // 12 Dorm at night – crying, kids laugh at him from the doorway
  { a: 29.72, b: 33.38, run(t, l) {
      const D = SC.dorm; const s = D.s; only(s, [P.boyCas]);
      at(P.boyCas, 0.55, 0, -0.55, -0.15); P.boyCas.sit(1, 0.55); P.boyCas.cry(1); P.boyCas.face({ sad: 1, blink: 0.5 });
      const sob = Math.max(0, Math.sin(t * 5.5)) * 0.03; P.boyCas.pose({ spine: [0.45 + sob, 0, 0] });
      const door = smooth(1.5, 1.9, l); D.kids.visible = l > 1.5; D.doorLight.intensity = 22 * door;
      for (let i = 0; i < 3; i++) { const k = D.kids.userData['k' + i]; k.idle(t + i); k.pose({ spine: [-0.1 - Math.abs(Math.sin(t * 7 + i)) * 0.08, 0, 0], shR: [-0.9 - i * 0.2, 0, -0.3], elR: [-0.2, 0, 0] }); }
      const k = ease(l / 3.66);
      cam(l < 1.6 ? v3(lerp(-0.7, -0.4, k), 1.3, lerp(2.0, 1.4, k)) : v3(1.5, 1.2, 1.2), l < 1.6 ? v3(0.5, 0.8, -0.6) : v3(-1.5, 1.0, -0.95), l < 1.6 ? 40 : 44, t, 0.6);
      return { scene: s, post: { exposure: 1.4, warm: -0.6, sat: 0.85, dof: l < 1.6 ? { focus: 1.85, aperture: 0.008, maxblur: 0.012 } : { focus: 3.4, aperture: 0.004, maxblur: 0.01 } } };
    } },
  // 13 Heart problem: racing ECG -> teen on the hospital bed
  { a: 33.38, b: 37.62, run(t, l) {
      const Hs = SC.hosp; const s = Hs.s; only(s, [P.teenGown]); Hs.mon.userData.update(t, l < 2.6 ? 182 : 140);
      at(P.teenGown, 0, 0.58, -0.4, 0); P.teenGown.root.rotation.set(-Math.PI / 2, 0, 0); P.teenGown.root.position.set(0, 0.62, -1.42 + 0.0); P.teenGown.rest();
      P.teenGown.pose({ shL: [0, 0, 0.15], shR: [0, 0, -0.15], neck: [-0.25, 0, 0], head: [0, l < 2.6 ? 0 : 0.35, 0] });
      P.teenGown.face({ sad: 0.4, blink: blink(t, 3), gazeY: 0.2 });
      if (l < 1.9) { const mp = Hs.mon.position; cam(v3(mp.x + 0.35, mp.y + 0.02, mp.z + 0.75 - l * 0.08), mp.clone().add(v3(0.02, 0, 0)), 30, t, 0.4); return { scene: s, post: { exposure: 1.0, warm: -0.4, bloom: 0.9, dof: { focus: 0.8, aperture: 0.01, maxblur: 0.01 } } }; }
      const hp = headPos(P.teenGown); const k = ease(k01(l, 1.9, 4.24));
      cam(v3(hp.x + lerp(0.9, 0.55, k), hp.y + lerp(0.9, 0.55, k), hp.z + lerp(0.6, 0.35, k)), hp.clone().add(v3(0, 0, 0.1)), 34, t, 0.4);
      return { scene: s, post: { exposure: 1.05, warm: -0.5, sat: 0.85, dof: { focus: lerp(1.4, 0.85, k), aperture: 0.01, maxblur: 0.012 } } };
    } },
  // 14 Back on the pitch: sprint at dawn toward the camera
  { a: 37.62, b: 39.68, run(t, l) {
      const { s, L } = SC.pitch; only(s, [P.teen]); dawn(SC.pitch);
      const z = lerp(-9, -1.2, l / 2.06); at(P.teen, 0, 0, z, 0); P.teen.run(t, 1.0, 1.0); P.teen.face({ brow: -0.4, open: 0.15 });
      keyFollow(L, P.teen.root.position, v3(-25, 6, -30));
      cam(v3(0.9, 0.55, z + 4.8 - l * 0.6), v3(0, 1.1, z), 38, t, 1.2);
      return { scene: s, post: { exposure: 1.0, warm: 0.7, bloom: 1.0, dof: { focus: 4.5, aperture: 0.004, maxblur: 0.01 } } };
    } },
  // 15 August 2003 – tunnel, the 18-year-old walks toward the light (from behind)
  { a: 39.68, b: 41.46, run(t, l) {
      const { s } = SC.tunnel; only(s, [P.y18]);
      const z = lerp(-6, -9.5, l / 1.78); at(P.y18, 0, 0, z, Math.PI); P.y18.walk(t, 0.95, 1);
      cam(v3(0.4, 1.55, z + 2.6), v3(0, 1.45, z - 6), 46, t, 0.9);
      return { scene: s, post: { exposure: 1.0, bloom: 1.1, bloomThreshold: 0.7, dof: { focus: 2.6, aperture: 0.004, maxblur: 0.01 } } };
    } },
  // 16 Sporting vs Manchester United – crane over the stadium
  { a: 41.46, b: 43.88, run(t, l) {
      const { s, st, L } = SC.stad; only(s, [P.y18, P.opp1, P.opp2]); st.userData.update(t, 1);
      const k = ease(l / 2.42);
      at(P.y18, lerp(-2, 2, l / 2.42), 0, 0, Math.PI / 2); P.y18.dribble(t, 0.9);
      at(P.opp1, 4.5, 0, 0.8, -Math.PI / 2 - 0.2); P.opp1.run(t + 0.3, 0.7, 0.7); at(P.opp2, 6.5, 0, -1.5, -Math.PI / 2 + 0.3); P.opp2.run(t + 0.6, 0.6, 0.6);
      put(s, X.ball); X.ball.position.copy(ballAt(P.y18, t, 0.9, 0.55));
      keyFollow(L, P.y18.root.position, v3(30, 60, 25));
      cam(v3(lerp(-18, -5, k), lerp(24, 3.2, k), lerp(28, 8, k)), v3(lerp(0, 1.8, k), lerp(0, 0.9, k), 0), lerp(50, 38, k), t, 0.4);
      return { scene: s, post: { exposure: 0.88, bloom: 0.75 } };
    } },
  // 17 The 18-year-old tears them apart – step-over, low tracking shot
  { a: 43.88, b: 46.22, run(t, l) {
      const { s, st, L } = SC.stad; only(s, [P.y18, P.opp1, P.opp2]); st.userData.update(t, 1.5);
      const x = lerp(0, 5.5, l / 2.34); at(P.y18, x, 0, 0, Math.PI / 2); P.y18.dribble(t, 1.0);
      // step-over around 0.8 s: leg circles over the ball, then a cut to the side
      const so = smooth(0.5, 0.8, l) * (1 - smooth(1.0, 1.3, l));
      if (so > 0) P.y18.pose({ thR: [-0.7, 0.6, -0.5], knR: [0.8, 0, 0], spine: [0.25, -0.35, 0.1] }, so);
      const dz = smooth(1.0, 1.5, l) * 0.9; P.y18.root.position.z = dz;
      put(s, X.ball); X.ball.position.copy(ballAt(P.y18, t, 1.0, 0.5)); X.ball.position.z = dz * 1.05; X.ball.rotation.z = -x * 8;
      // defender lunges and slides past
      at(P.opp1, 3.0, 0, -0.2, -Math.PI / 2); P.opp1.run(t, 0.5, 0.5); const lunge = smooth(0.9, 1.3, l); P.opp1.pose({ thL: [-1.0, 0, 0.3], knL: [0.4, 0, 0], spine: [0.4, 0, -0.3], dy: -0.25 }, lunge); P.opp1.root.position.z = -0.2 - lunge * 0.6; P.opp1.face({ open: 0.4 * lunge });
      at(P.opp2, 8.5, 0, 1.3, -Math.PI / 2 - 0.3); P.opp2.run(t, 0.8, 0.8);
      P.y18.face({ brow: -0.5, blink: 0 });
      keyFollow(L, P.y18.root.position, v3(30, 60, 25));
      cam(v3(x - 1.2, 0.5, 3.6), v3(x + 0.6, 0.9, 0.2), 40, t, 1.1);
      return { scene: s, post: { exposure: 0.88, bloom: 0.8, dof: { focus: 3.7, aperture: 0.005, maxblur: 0.012 } } };
    } },
  // 18 Locker room: the number 7 shirt -> he wears it
  { a: 46.22, b: 50.92, run(t, l) {
      const { s, shirt } = SC.locker;
      if (l < 2.6) { only(s, []); const k = ease(l / 2.6); shirt.rotation.y = Math.sin(t * 0.8) * 0.06;
        cam(v3(lerp(0.9, 0.2, k), lerp(1.5, 1.62, k), lerp(-0.2, -1.4, k)), v3(0, 1.58, -2.42), lerp(40, 32, k), t, 0.5);
        return { scene: s, post: { exposure: 0.88, bloom: 0.7, dof: { focus: lerp(2.4, 1.05, k), aperture: 0.008, maxblur: 0.01 } } }; }
      only(s, [P.y18u]); shirt.visible = false;
      const k = ease(k01(l, 2.6, 4.7)); at(P.y18u, 0, 0, -1.7, Math.PI + k * 2.6); P.y18u.idle(t); P.y18u.face({ smile: 0.35 * k, blink: blink(t) });
      const hp = headPos(P.y18u);
      cam(v3(0.15, 1.6, -0.2), v3(hp.x, hp.y - 0.25, hp.z), 34, t, 0.6);
      const ret = { scene: s, post: { exposure: 1.05, bloom: 0.7, dof: { focus: 1.5, aperture: 0.007, maxblur: 0.01 } } };
      return ret;
    }, after() { SC.locker.shirt.visible = true; } },
  // 19 His father dies – empty chair, cap on the table, candle (night)
  { a: 50.92, b: 53.42, run(t, l) {
      const H_ = SC.home; const s = H_.s; only(s, []); if (P.baby.root.parent) P.baby.root.parent.remove(P.baby.root);
      H_.candle.visible = true; H_.fl.intensity = 2.2 + Math.sin(t * 13) * 0.25 + Math.sin(t * 7.3) * 0.2; H_.flame.scale.setScalar(0.12 + Math.sin(t * 11) * 0.01);
      H_.lamp.userData.light.intensity = 0; H_.lamp.userData.shade.material.emissiveIntensity = 0; H_.sun.intensity = 2; H_.shaft.visible = false; H_.room.userData.outside.material.color.set('#1b2a4a'); H_.hemi.intensity = 0.06; H_.dust.userData.update(t);
      const k = ease(l / 2.5);
      cam(v3(lerp(0.4, 0.05, k), lerp(1.25, 1.1, k), lerp(0.9, 0.2, k)), v3(-0.85, 0.85, -1.2), lerp(42, 34, k), t, 0.4);
      return { scene: s, post: { exposure: 1.15, warm: 0.5, bloom: 0.8, sat: 0.85, dof: { focus: lerp(2.4, 1.6, k), aperture: 0.007, maxblur: 0.01 } } };
    }, after() { const H_ = SC.home; H_.candle.visible = false; H_.room.userData.outside.material.color.set('#ffcf96'); H_.hemi.intensity = 0.45; } },
  // 20 He keeps playing – for him: points to the sky (United red), low angle
  { a: 53.42, b: 55.18, run(t, l) {
      const { s, st, L } = SC.stad; only(s, [P.utd]); st.userData.update(t, 1.2);
      at(P.utd, 0, 0, 0, 0.3); P.utd.idle(t); P.utd.pointSky(smooth(0, 0.5, l)); P.utd.face({ sad: 0.3, gazeY: 0.4 });
      keyFollow(L, P.utd.root.position, v3(30, 60, 25));
      cam(v3(lerp(1.4, 1.1, l / 1.76), 0.45, 2.6), v3(0, 1.75, 0), 44, t, 0.4);
      return { scene: s, post: { exposure: 0.88, bloom: 1.0, dof: { focus: 2.8, aperture: 0.004, maxblur: 0.012 } } };
    } },
  // 21 2008: Champions League (trophy, confetti) -> first Ballon d'Or (studio)
  { a: 55.18, b: 58.72, run(t, l) {
      if (l < 2.25) {
        const { s, st, L, confetti } = SC.stad; only(s, [P.utd]); st.userData.update(t, 3); confetti.visible = true; confetti.userData.update(t); confetti.position.set(0, 0, 0);
        at(P.utd, 0, 0, 0, 0.1); P.utd.idle(t); P.utd.liftTrophy(smooth(0, 0.4, l), Math.sin(t * 6) * 0.05); P.utd.face({ smile: 1, open: 0.35, blink: 0 });
        P.utd.head.add(X.cupHeld); X.cupHeld.position.set(0, 0.42, 0.06); X.cupHeld.rotation.set(0.25, 0, 0);
        keyFollow(L, P.utd.root.position, v3(30, 60, 25));
        cam(v3(lerp(-1.2, -0.6, l / 2.25), 0.9, 3.4), v3(0, 1.9, 0), 46, t, 0.6);
        return { scene: s, post: { exposure: 0.88, bloom: 0.9, dof: { focus: 3.5, aperture: 0.004, maxblur: 0.01 } } };
      }
      const St = SC.studio; const s = St.s; St.cups.visible = false; St.balls.visible = false; St.single.visible = true; St.single.position.set(0, 0, 0); St.single.rotation.y = t * 0.6;
      const k = ease(k01(l, 2.25, 3.54)); St.key.target.position.set(0, 0.3, 0); St.glints[0].material.opacity = 0.8 * Math.max(0, Math.sin(l * 4)); St.glints[0].position.set(0.08, 0.42, 0.12);
      cam(v3(0, lerp(0.4, 0.45, k), lerp(1.9, 1.4, k)), v3(0, 0.3, 0), 34, t, 0.3);
      return { scene: s, post: { exposure: 1.1, bloom: 1.0, bloomThreshold: 0.7 } };
    }, after() { SC.stad.confetti.visible = false; if (X.cupHeld.parent) X.cupHeld.parent.remove(X.cupHeld); } },
  // 22 Real Madrid – world-record fee: presentation in front of a full stadium
  { a: 58.72, b: 61.98, run(t, l) {
      const { s, st, L } = SC.stad; only(s, [P.rma]); st.userData.update(t, 4);
      at(P.rma, 0, 0, 0, 0.0); P.rma.idle(t); const wave = smooth(0.2, 0.6, l);
      P.rma.pose({ shR: [-2.6, 0, -0.6 + Math.sin(t * 6) * 0.15], elR: [-0.4, 0, 0], shL: [-2.6, 0, 0.6 - Math.sin(t * 6 + 1) * 0.15], elL: [-0.4, 0, 0], neck: [-0.1, 0, 0] }, wave);
      P.rma.face({ smile: 0.9, blink: blink(t, 4) });
      keyFollow(L, P.rma.root.position, v3(30, 60, 25));
      const a = lerp(-0.6, 0.5, ease(l / 3.26)); cam(v3(Math.sin(a) * 4.5, 1.2, Math.cos(a) * 4.5), v3(0, 1.4, 0), 44, t, 0.5);
      return { scene: s, post: { exposure: 0.88, bloom: 0.8, dof: { focus: 4.5, aperture: 0.003, maxblur: 0.01 } } };
    } },
  // 23 Four more Champions Leagues (4 cups) -> five Ballon d'Ors (5 balls)
  { a: 61.98, b: 66.48, run(t, l) {
      const St = SC.studio; const s = St.s; St.single.visible = false;
      if (l < 2.25) { St.cups.visible = true; St.balls.visible = false;
        St.cups.children.forEach((c, i) => { const k = smooth(0.15 + i * 0.32, 0.4 + i * 0.32, l); c.scale.setScalar(Math.max(0.001, k)); c.position.y = (1 - k) * -0.3; c.rotation.y = t * 0.3 + i; });
        St.key.target.position.set(0, 0.3, 0); const k = ease(l / 2.25);
        cam(v3(lerp(-0.8, 0.6, k), 0.9, lerp(6.4, 5.6, k)), v3(0, 0.3, 0), 30, t, 0.3);
        return { scene: s, post: { exposure: 1.1, bloom: 0.9, bloomThreshold: 0.72 } }; }
      St.cups.visible = false; St.balls.visible = true;
      St.balls.children.forEach((b, i) => { const k = smooth(2.3 + i * 0.25, 2.5 + i * 0.25, l); b.scale.setScalar(Math.max(0.001, k)); b.rotation.y = t * 0.4 + i; });
      St.glints.forEach((g, i) => { g.position.set((i - 2) * 0.42 + 0.06, 0.42, 0.13); g.material.opacity = Math.max(0, Math.sin(l * 3 + i * 1.3)) * 0.9; });
      const k = ease(k01(l, 2.25, 4.5));
      cam(v3(lerp(0.6, -0.4, k), lerp(0.9, 0.6, k), lerp(5.4, 4.6, k)), v3(0, 0.3, 0), 30, t, 0.3);
      return { scene: s, post: { exposure: 1.1, bloom: 1.0, bloomThreshold: 0.7 } };
    }, after() { SC.studio.glints.forEach((g) => { g.material.opacity = 0; }); } },
  // 24 Euro 2016: injured, in tears (knee bandage), sitting on the grass
  { a: 66.48, b: 69.72, run(t, l) {
      const { s, st, L } = SC.stad; only(s, [P.por, P.teammate]); st.userData.update(t, 0.6);
      at(P.por, 0, 0, 0, 0.5); P.por.sit(1, 0.08); P.por.pose({ thL: [-1.2, 0, 0.3], knL: [1.1, 0, 0], thR: [-1.5, 0, -0.1], knR: [0.3, 0, 0], spine: [0.35, 0, 0], neck: [0.25, 0, 0], head: [0.1, 0, 0.1], shR: [-1.9, 0.3, -0.1], elR: [-2.3, 0, 0], shL: [-0.7, 0, 0.3], elL: [-0.5, 0, 0] }); P.por.face({ sad: 1, blink: 0.75, open: 0.15 + Math.max(0, Math.sin(t * 4)) * 0.1 });
      at(P.teammate, -0.9, 0, -0.5, 0.9); P.teammate.idle(t); P.teammate.pose({ spine: [0.35, 0, 0], shR: [-1.0, 0, -0.2], elR: [-0.3, 0, 0], neck: [0.3, 0, 0] });
      keyFollow(L, P.por.root.position, v3(30, 60, 25));
      const k = ease(l / 3.24); const hp = headPos(P.por);
      cam(v3(hp.x + lerp(1.4, 0.8, k), hp.y - 0.25, hp.z + lerp(1.9, 1.2, k)), hp.clone().add(v3(0, -0.1, 0)), 38, t, 0.5);
      return { scene: s, post: { exposure: 0.95, sat: 0.85, bloom: 0.8, dof: { focus: lerp(2.6, 1.5, k), aperture: 0.007, maxblur: 0.012 } } };
    } },
  // 25 ... and watches Portugal become champions of Europe – trophy, fireworks
  { a: 69.72, b: 72.82, run(t, l) {
      const { s, st, L, fireworks, confetti } = SC.stad; only(s, [P.por]); st.userData.update(t, 4); fireworks.visible = true; fireworks.userData.update(l); confetti.visible = true; confetti.userData.update(t);
      at(P.por, 0, 0, 0, 0.2); P.por.idle(t); P.por.liftTrophy(smooth(0, 0.5, l), Math.sin(t * 5) * 0.05); P.por.face({ smile: 1, open: 0.5, blink: 0 });
      P.por.head.add(X.euroHeld); X.euroHeld.position.set(0, 0.42, 0.05); X.euroHeld.rotation.set(0.2, 0, 0);
      keyFollow(L, P.por.root.position, v3(30, 60, 25));
      const k = ease(l / 3.1);
      cam(v3(lerp(1.0, -0.4, k), lerp(0.6, 0.8, k), 3.6), v3(0, lerp(1.8, 2.2, k), 0), 50, t, 0.6);
      return { scene: s, post: { exposure: 1.05, bloom: 1.0, dof: { focus: 3.6, aperture: 0.003, maxblur: 0.01 } } };
    }, after() { SC.stad.fireworks.visible = false; SC.stad.confetti.visible = false; if (X.euroHeld.parent) X.euroHeld.parent.remove(X.euroHeld); } },
  // 26 Today: record for his country – the veteran walks out of the tunnel (146)
  { a: 72.82, b: 76.62, run(t, l) {
      const { s } = SC.tunnel; only(s, [P.vet]);
      const z = lerp(-14, -10.5, l / 3.8); at(P.vet, 0, 0, z, 0); P.vet.walk(t, 0.8, 0.9); P.vet.face({ smile: 0.2, blink: blink(t, 5), brow: -0.2 });
      const hp = headPos(P.vet); const k = ease(l / 3.8);
      cam(v3(lerp(0.5, 0.2, k), lerp(1.6, 1.75, k), z + lerp(3.4, 1.3, k)), v3(hp.x, hp.y - lerp(0.35, 0.05, k), hp.z), lerp(42, 30, k), t, 0.6);
      return { scene: s, post: { exposure: 1.05, bloom: 1.0, bloomThreshold: 0.7, dof: { focus: lerp(3.4, 1.35, k), aperture: 0.006, maxblur: 0.012 } } };
    } },
  // 27 Madeira's airport carries his name – plane approaching the island at sunset
  { a: 76.62, b: 80.48, run(t, l) {
      const { s, sea, isl, plane } = SC.island; only(s, []); sea.userData.update(t); isl.userData.setWindows(0.8); plane.visible = true; plane.userData.update(t);
      const k = l / 3.86; plane.position.set(lerp(150, 90, k), lerp(95, 75, k), lerp(330, 210, k)); plane.rotation.set(0.06, -Math.PI * 0.8, -0.1);
      cam(plane.position.clone().add(v3(-30, 12, 75)), plane.position.clone().add(v3(15, -14, -60)), 42, t, 0.3);
      return { scene: s, post: { exposure: 0.95, warm: 0.9, bloom: 0.7 } };
    } },
  // 28 Match cut: legend's face -> the boy's face -> pull back over the sea at dusk
  { a: 80.48, b: 89.0, run(t, l) {
      if (l < 1.0) {
        const { s } = SC.tunnel; only(s, [P.vet]); at(P.vet, 0, 0, -10, 0); P.vet.idle(t); P.vet.face({ smile: 0.15, blink: 0 });
        const hp = headPos(P.vet); cam(v3(hp.x + 0.06, hp.y + 0.02, hp.z + 0.62 - l * 0.06), hp.clone().add(v3(0, -0.01, 0)), 30, t, 0.3);
        return { scene: s, post: { exposure: 0.88, bloom: 0.9, bloomThreshold: 0.7, fade: 1 - smooth(0.8, 1.0, l) * 0.6, dof: { focus: 0.62, aperture: 0.02, maxblur: 0.012 } } };
      }
      const { s, st, sea, L } = SC.lane; only(s, [P.kid]); st.userData.setDusk(0.8); sea.userData.update(t);
      const z = 1.5; at(P.kid, 0.3, st.userData.yAt(z), z, Math.PI * 0.05); P.kid.idle(t); P.kid.face({ smile: smooth(1.4, 2.4, l) * 0.5, blink: blink(t, 6), gazeY: 0.05 });
      put(s, X.ballWorn); const kp = P.kid.root.position; X.ballWorn.position.set(kp.x + 0.25, kp.y + 0.11, kp.z + 0.25); X.ballWorn.rotation.set(0, 0, 0);
      P.kid.pose({ shR: [0.1, 0, -0.1] });
      keyFollow(L, kp, v3(6, 8, 30));
      const hp = headPos(P.kid); const k = ease(k01(l, 1.0, 5.6));
      const close = v3(hp.x + 0.06, hp.y + 0.02, hp.z + 0.62); const wide = v3(hp.x - 0.5, hp.y + 0.9, hp.z - 3.8);
      const tgt = vlerp(hp, v3(0.3, st.userData.yAt(z) - 3, z + 40), k);
      cam(vlerp(close, wide, k), tgt, lerp(30, 50, k), t, 0.3);
      const logo = smooth(3.7, 4.6, l);
      return { scene: s, post: { exposure: 1.0 - logo * 0.6, warm: 0.6, bloom: 0.8, flash: Math.max(0, 1 - Math.abs(l - 2.8) / 0.25) * 0.0, dof: { focus: lerp(0.62, 3.9, k), aperture: lerp(0.02, 0.004, k), maxblur: 0.012 } } };
    } },
];

// lighting variants of the local pitch
function setPitch(P_, { sun, sky, keyCol, keyInt, hemi, fog, off }) {
  P_.sky.material.uniforms.uSun.value.copy(sun).normalize(); P_.sky.material.uniforms.uTop.value.set(sky[0]); P_.sky.material.uniforms.uMid.value.set(sky[1]); P_.sky.material.uniforms.uBot.value.set(sky[2]);
  P_.L.key.color.set(keyCol); P_.L.key.intensity = keyInt; P_.L.hemi.intensity = hemi; P_.s.fog.color.set(fog);
}
function afternoon(P_) { setPitch(P_, { sun: v3(-0.6, 0.18, -0.78), sky: ['#4a78b6', '#f2c08a', '#f5d7b0'], keyCol: '#ffd4a0', keyInt: 3.3, hemi: 0.8, fog: '#e9c9a0' }); }
function day(P_) { setPitch(P_, { sun: v3(-0.4, 0.5, -0.6), sky: ['#3f74c2', '#bcd6ee', '#dfeaf2'], keyCol: '#fff1de', keyInt: 3.6, hemi: 1.0, fog: '#cfe0ee' }); }
function dawn(P_) { setPitch(P_, { sun: v3(-0.3, 0.06, -0.95), sky: ['#2e3f6e', '#f39a5c', '#f6c58e'], keyCol: '#ffb070', keyInt: 3.0, hemi: 0.55, fog: '#e7a978' }); }

// ---------------------------------------------------------------- Text overlays
function overlays(ctx, t) {
  drawLowerThird(ctx, t, { a: 6.8, b: 9.7, top: '5 FEBRUARY 1985', bottom: 'FUNCHAL · MADEIRA · PORTUGAL' });
  drawLowerThird(ctx, t, { a: 23.6, b: 25.7, top: 'AGE 12', bottom: 'SPORTING CP ACADEMY · LISBON' });
  drawLowerThird(ctx, t, { a: 33.6, b: 36.4, top: 'AGE 15', bottom: 'HEART SURGERY' });
  drawLowerThird(ctx, t, { a: 39.8, b: 43.7, top: 'AUGUST 2003', bottom: 'SPORTING CP vs MANCHESTER UNITED' });
  drawBigText(ctx, t, { a: 49.4, b: 50.9, text: '7', sub: 'THE FAMOUS NUMBER', size: 380, y: 560 });
  drawLowerThird(ctx, t, { a: 55.3, b: 58.6, top: '2008', bottom: 'CHAMPIONS LEAGUE · BALLON D’OR' });
  drawBigText(ctx, t, { a: 60.25, b: 61.95, text: 'WORLD RECORD', sub: 'TRANSFER FEE · 2009', size: 150, y: 520 });
  drawBigText(ctx, t, { a: 62.3, b: 64.2, text: '+4', sub: 'CHAMPIONS LEAGUES', size: 260, y: 520 });
  drawBigText(ctx, t, { a: 64.3, b: 66.4, text: '5×', sub: 'BALLON D’OR', size: 260, y: 520 });
  drawLowerThird(ctx, t, { a: 66.6, b: 72.6, top: 'EURO 2016', bottom: 'FINAL · PORTUGAL 1–0 FRANCE' });
  if (t > 73.6 && t < 76.6) { const n = Math.round(146 * smooth(73.7, 75.4, t)); drawBigText(ctx, t, { a: 73.6, b: 76.6, text: String(n), sub: 'GOALS FOR PORTUGAL', size: 300, y: 520 }); }
  drawLowerThird(ctx, t, { a: 77.6, b: 80.4, top: 'MADEIRA', bottom: 'CRISTIANO RONALDO INTERNATIONAL AIRPORT' });
  drawLogo(ctx, t, { a: 84.3, y: 700, cta: 'Who should be next?' });
}

// ---------------------------------------------------------------- Frame
let lastShot = null;
export function renderFrame(t, type = 'image/jpeg') {
  const i = SHOTS.findIndex((s) => t >= s.a && t < s.b); const shot = SHOTS[i >= 0 ? i : SHOTS.length - 1];
  if (lastShot && lastShot !== shot && lastShot.after) lastShot.after();
  lastShot = shot;
  const r = shot.run(t, t - shot.a);
  // fade at the very beginning and end
  const post = { ...r.post }; post.fade = (post.fade ?? 1) * Math.min(1, t / 0.25);
  E.render(r.scene, t, post);
  overlays(E.ctx, t);
  if (!window.__noSubs) drawSubtitles(E.ctx, chunks, t);
  return E.out.toDataURL(type, 0.92);
}

// Cover (thumbnail): adult Siu with title
export function renderCover() {
  window.__noSubs = true; renderFrame(5.9); window.__noSubs = false;
  const ctx = E.ctx; ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.font = '150px Anton'; ctx.lineWidth = 14; ctx.strokeStyle = '#000'; ctx.fillStyle = '#fff';
  ctx.strokeText('FROM ZERO', W / 2 - 30, 360); ctx.fillText('FROM ZERO', W / 2 - 30, 360);
  ctx.fillStyle = GOLD; ctx.strokeText('TO LEGEND', W / 2 - 30, 520); ctx.fillText('TO LEGEND', W / 2 - 30, 520);
  ctx.font = '800 56px Montserrat'; ctx.fillStyle = '#fff'; ctx.lineWidth = 10; ctx.strokeText('CRISTIANO RONALDO', W / 2 - 30, 1400); ctx.fillText('CRISTIANO RONALDO', W / 2 - 30, 1400);
  ctx.restore();
  return E.out.toDataURL('image/png');
}

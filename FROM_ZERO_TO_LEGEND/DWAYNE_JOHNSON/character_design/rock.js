// Character sheet Dwayne "The Rock" Johnson – same engine and look as the Michael Jackson episode (cinematic 3D,
// backlight, haze, beams), but this time with readable faces: higher-resolution skin, strong key/rim light in close-ups.
// Recognition features: very muscular, broad build (~1.96 m), strong jaw and chin, pronounced brow ridge,
// thick expressive eyebrows (one raised = "People's Eyebrow"), broad smile, warm medium-brown skin,
// Polynesian tattoo on his left shoulder/upper arm (later years), shaved head (from the mid-2000s).
// Eras: child (Hawaii/Pennsylvania), teenager (football), University of Miami (#94, green/orange),
// Rocky Maivia (1996, light-blue trunks, curly hair), The Rock (1998–2003, black trunks, short hair, sideburns),
// Hollywood (2002+, dark suit, short hair), today (shaved, black t-shirt, stubble).
import * as THREE from 'three';
import { createPerson } from '/engine/character.js';

const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

const SKIN = '#8a5a3e';
const BALD = { style: 'bald', front: 2, temple: 2, side: 2, back: 2, brow: '#120c08' };

export const TEX = {
  // Jacket: dark suit with lapels and white shirt (canvas on the torso cylinder: u=0 front)
  suit: () => canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#14161c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e9e6e0'; g.beginPath(); g.moveTo(w * 0.44, h); g.lineTo(w * 0.5, h * 0.35); g.lineTo(w * 0.56, h); g.fill();
    g.fillStyle = '#0c0d12'; g.beginPath(); g.moveTo(w * 0.42, h); g.lineTo(w * 0.47, h * 0.35); g.lineTo(w * 0.43, h * 0.2); g.fill(); g.beginPath(); g.moveTo(w * 0.58, h); g.lineTo(w * 0.53, h * 0.35); g.lineTo(w * 0.57, h * 0.2); g.fill();
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.025})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  }),
  // practice/game jersey (number on the front and back)
  jersey: (base, num, numCol, trim) => canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = trim; g.fillRect(0, h - 30, w, 30); g.fillRect(0, h * 0.18, w, 14);
    g.font = '260px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = trim; g.fillStyle = numCol;
    for (const cx of [w * 0.5, w * 0.0, w * 1.0]) { g.save(); g.scale(0.6, 1); g.strokeText(num, cx / 0.6, h * 0.56); g.fillText(num, cx / 0.6, h * 0.56); g.restore(); }
  }),
  plain: (c) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.03})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }),
};

// Polynesian-style tattoo (generic band pattern, no exact reproduction) as a transparent layer over the left upper arm + shoulder
function tattooTexture() {
  return canvasTex(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(16,10,8,0.92)'; g.fillStyle = 'rgba(16,10,8,0.92)'; g.lineWidth = 7;
    for (let band = 0; band < 5; band++) {
      const y = 70 + band * 80;
      g.beginPath(); for (let x = 0; x <= w; x += 32) { g.lineTo(x, y + (x / 32 % 2 ? 18 : -18)); } g.stroke();
      for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, y + 26); g.lineTo(x + 16, y + 52); g.lineTo(x + 32, y + 26); g.fill(); }
      g.fillRect(0, y + 58, w, 6);
    }
  });
}
export function addTattoo(P) {
  const sh = P.armL.sh; const ua = sh.children.find((c) => c.isMesh);
  if (!ua) return;
  const geo = ua.geometry.clone(); const tex = tattooTexture(); tex.wrapS = THREE.RepeatWrapping;
  const mat = new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const m = new THREE.Mesh(geo, mat); m.scale.set(1.025, 0.62, 1.025); m.position.copy(ua.position); sh.add(m);
}

// Shapes: shared face of Dwayne Johnson in all phases (only age/fat/stubble/brows change)
const FACE = { jaw: 1.28, chin: 1.22, cheek: 1.12, nose: 1.12, brow: 1.6, browThick: 3.2, browArch: 0.7, lips: 1.04, lipFull: 1.2, eyeColor: '#2a160c', lipColor: '#8a5040', smileK: 2.2 };
const BUILD = {
  kid: { shoulder: 0.215, waist: 0.17, hip: 0.17, chest: 0.13, belly: 0.13, muscle: 1.0, limb: 1.05 },
  teen: { shoulder: 0.24, waist: 0.17, hip: 0.17, chest: 0.145, belly: 0.12, muscle: 1.6, limb: 1.15 },
  pro: { shoulder: 0.265, waist: 0.175, hip: 0.17, chest: 0.162, belly: 0.12, muscle: 2.3, limb: 1.26 },
  today: { shoulder: 0.275, waist: 0.18, hip: 0.172, chest: 0.168, belly: 0.125, muscle: 2.5, limb: 1.3 },
};

export const ERAS = {
  kid: { height: 1.42, headH: 0.22, face: { ...FACE, child: 0.55, brow: 1.1, browThick: 2.2, jaw: 1.05, chin: 1.0 }, hair: { style: 'curly', color: '#140d08', volume: 0.05, brow: '#140d08' }, build: BUILD.kid,
    outfit: { type: 'tshirt', shirt: '#2f5f9a', collar: '#2f5f9a', shorts: '#3a3f4a', socks: '#e9e9e9', boots: '#e9e9e9' } },
  teen: { height: 1.88, headH: 0.235, face: { ...FACE, child: 0.12, brow: 1.4 }, hair: { style: 'short', color: '#140d08', brow: '#140d08', volume: 0.002, fadeDark: 0.97 }, build: BUILD.teen,
    outfit: { type: 'kit', jersey: ['#1e2a4a', '94', '#ffffff', '#c8a040'], pants: null, shorts: '#d9d4cc', shortLen: 1.35, socks: '#ffffff', boots: '#111' } },
  miami: { height: 1.94, headH: 0.24, face: { ...FACE }, hair: { style: 'short', color: '#140d08', brow: '#120c08', volume: 0.002, fadeDark: 0.97 }, build: BUILD.pro,
    outfit: { type: 'kit', jersey: ['#0b5a3a', '94', '#ffffff', '#f47a20'], shorts: '#f2f2f2', shortLen: 1.35, socks: '#ffffff', boots: '#111' } },
  maivia: { height: 1.96, headH: 0.245, face: { ...FACE }, hair: { style: 'curly', color: '#120c08', volume: 0.035, brow: '#120c08' }, build: BUILD.pro,
    outfit: { type: 'none', shorts: '#7fb4e6', shortLen: 0.5, boots: '#f2f2f2' }, kneepads: '#7fb4e6' },
  rock: { height: 1.96, headH: 0.245, face: { ...FACE, stubble: 0.25 }, hair: { style: 'short', color: '#100a07', brow: '#100a07', volume: 0.002, fadeDark: 0.97 }, build: BUILD.pro,
    outfit: { type: 'none', shorts: '#0e0e10', shortLen: 0.5, boots: '#0e0e10' }, kneepads: '#0e0e10', elbow: true, tattoo: true },
  hollywood: { height: 1.96, headH: 0.245, face: { ...FACE, stubble: 0.2 }, hair: { style: 'short', color: '#100a07', brow: '#100a07', volume: 0.002, fadeDark: 0.97 }, build: BUILD.pro,
    outfit: { type: 'tshirt', longSleeve: true, suit: true, collar: '#14161c', pants: '#14161c', boots: '#0b0b0d' }, tattoo: false },
  today: { height: 1.96, headH: 0.245, face: { ...FACE, stubble: 0.35 }, hair: BALD, build: BUILD.today,
    outfit: { type: 'tshirt', shirt: '#121214', collar: '#121214', pants: '#1a1c22', boots: '#0b0b0d' }, tattoo: true },
  todaySuit: { height: 1.96, headH: 0.245, face: { ...FACE, stubble: 0.3 }, hair: BALD, build: BUILD.today,
    outfit: { type: 'tshirt', longSleeve: true, suit: true, collar: '#14161c', pants: '#14161c', boots: '#0b0b0d' } },
  wrestlerBald: { height: 1.96, headH: 0.245, face: { ...FACE, stubble: 0.3 }, hair: BALD, build: BUILD.today,
    outfit: { type: 'none', shorts: '#0e0e10', shortLen: 0.5, boots: '#0e0e10' }, kneepads: '#0e0e10', elbow: true, tattoo: true },
};

export function createRock(era, extra = {}) {
  const E = ERAS[era]; const o = { ...E.outfit };
  if (o.jersey) { o.shirtMap = TEX.jersey(...o.jersey); o.shirt = '#ffffff'; }
  if (o.suit) o.shirtMap = TEX.suit();
  const P = createPerson({ name: 'rock-' + era, seed: 72, height: E.height, headH: E.headH, skin: SKIN, face: { ...E.face, texRes: 2 }, hair: E.hair, build: E.build, outfit: o, ...extra });
  if (E.kneepads) for (const leg of [P.legL, P.legR]) { const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.16, 20), new THREE.MeshPhysicalMaterial({ color: E.kneepads, roughness: 0.5, clearcoat: 0.3 })); pad.position.y = -0.02; pad.castShadow = true; leg.kn.add(pad); }
  if (E.elbow) { const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.05, 0.12, 18), new THREE.MeshPhysicalMaterial({ color: '#0e0e10', roughness: 0.5 })); pad.castShadow = true; P.armR.el.add(pad); }
  if (E.tattoo) addTattoo(P);
  P.era = era;
  return P;
}

// "People's Eyebrow": raises one eyebrow strongly
export function peoplesEyebrow(P, k = 1) { const b = P.brows[1]; b.position.y += 0.05 * k; b.rotation.z += -0.18 * k; }

// Father Rocky Johnson (wrestler, 1980s) and mother – stylised, no claim to portrait likeness
export function createFather() {
  return createPerson({ name: 'rocky', seed: 44, height: 1.88, headH: 0.235, skin: '#5a3a28', face: { jaw: 1.15, chin: 1.1, brow: 1.3, stubble: 0.4 }, hair: { style: 'curly', color: '#0d0907', volume: 0.06 },
    build: { shoulder: 0.25, waist: 0.17, hip: 0.17, chest: 0.155, belly: 0.12, muscle: 2.0, limb: 1.2 }, outfit: { type: 'none', shorts: '#c8102e', shortLen: 0.5, boots: '#f2f2f2' } });
}
export function createMother() {
  return createPerson({ name: 'mother', seed: 45, height: 1.68, headH: 0.225, skin: '#b07a58', face: { female: 1, lips: 1.05, eyeColor: '#2a160c' }, hair: { style: 'long', color: '#140d08' },
    build: { shoulder: 0.19, waist: 0.14, hip: 0.17, chest: 0.12, belly: 0.11 }, outfit: { type: 'tshirt', longSleeve: true, shirt: '#8a3a4a', collar: '#8a3a4a', pants: '#2a2c34', boots: '#2a1a12' } });
}

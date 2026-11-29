// Character sheet renderer: node engine/render.mjs CRISTIANO_RONALDO/character_design --call renderSheet --png ...
import * as THREE from 'three';
import { createEngine, loadFonts, W, H, GOLD } from '/engine/engine.js';
import { createPerson } from '/engine/character.js';
import { cr7Spec, MOTHER, FATHER } from '/CRISTIANO_RONALDO/character_design/cr7.js';
import { v3 } from '/engine/lib.js';

let E, scene, people = [];
export const DURATION = 1;
const LINE = [['baby', 'baby', 'BABY · 1985'], ['toddler', 'street', 'AGE 3'], ['kid', 'street', 'AGE 8'], ['boy12', 'sportingYouth', 'AGE 12'], ['teen15', 'training', 'AGE 15'], ['young18', 'sporting', 'AGE 18 · 2003'], ['adult', 'united', 'AGE 23 · 2008'], ['adult', 'madrid', 'AGE 30 · 2015'], ['veteran', 'portugal', 'AGE 41 · 2026']];

function studio() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#1a1c22'); s.environment = E.envMap; s.environmentIntensity = 0.5;
  const key = new THREE.DirectionalLight('#ffe6cc', 3.2); key.position.set(2.5, 4, 4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.camera.left = -6; key.shadow.camera.right = 6; key.shadow.camera.top = 4; key.shadow.camera.bottom = -1; s.add(key);
  const rim = new THREE.DirectionalLight('#8fb8ff', 2.4); rim.position.set(-3, 3, -4); s.add(rim);
  s.add(new THREE.HemisphereLight('#c9d6ff', '#3a2d22', 0.6));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#2a2b30', roughness: 0.6 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
  return s;
}

export async function init() {
  await loadFonts(); E = createEngine(); scene = studio();
}

function label(ctx, txt, x, y, size = 34) { ctx.save(); ctx.font = `800 ${size}px Montserrat`; ctx.textAlign = 'center'; ctx.fillStyle = GOLD; ctx.fillText(txt, x, y); ctx.restore(); }

export function renderSheet() {
  // Row 1: full figures in a line; render as two images: full bodies + close-ups
  const ctx = E.ctx;
  const out = document.createElement('canvas'); out.width = 2400; out.height = 2700; const o = out.getContext('2d');
  o.fillStyle = '#111216'; o.fillRect(0, 0, 2400, 2700);
  o.font = '110px Anton'; o.fillStyle = '#fff'; o.textAlign = 'center'; o.fillText('CRISTIANO RONALDO — CHARACTER SHEET', 1200, 140);
  o.font = '700 36px Montserrat'; o.fillStyle = '#c8c8c8'; o.fillText('Same face across all ages: square jaw · high cheekbones · straight dark brows · olive skin', 1200, 200);
  // full bodies (3 renders with 3 figures each)
  for (let row = 0; row < 3; row++) {
    for (const p of people) scene.remove(p.root); people = [];
    const items = LINE.slice(row * 3, row * 3 + 3);
    items.forEach(([age, kit], i) => { const P = createPerson(cr7Spec(age, kit), E.envMap); P.idle(0.5); P.root.position.set((i - 1) * 0.62, 0, 0); P.root.rotation.y = -0.35; if (age === 'baby') { P.root.rotation.x = 0; P.root.position.y = 0.3; } scene.add(P.root); people.push(P); });
    E.camera.near = 0.05; E.camera.position.set(0, 1.0, 6.2); E.camera.fov = 30; E.camera.aspect = W / H; E.camera.updateProjectionMatrix(); E.camera.lookAt(0, 0.92, 0);
    E.camera.aspect = W / H; E.render(scene, 0, { exposure: 1.0, bloom: 0.2, vignette: 0.5 });
    // crop middle area
    o.drawImage(E.glCanvas, 0, 560, 1080, 980, row * 800, 260, 800, 726);
    items.forEach(([, , lab], i) => { o.font = '800 26px Montserrat'; o.fillStyle = GOLD; o.fillText(lab, row * 800 + 400 + (i - 1) * 250, 1010); });
  }
  // close-ups of the heads (9 pieces)
  LINE.forEach(([age, kit, lab], i) => {
    for (const p of people) scene.remove(p.root); people = [];
    const P = createPerson(cr7Spec(age, kit), E.envMap); P.idle(0.5); P.face({ smile: 0.15 }); scene.add(P.root); people.push(P); P.root.rotation.y = -0.45;
    P.root.updateMatrixWorld(true); const hp = new THREE.Vector3(); P.head.getWorldPosition(hp);
    E.camera.position.set(hp.x + 0.0, hp.y + 0.02, hp.z + P.headH * 5.2); E.camera.fov = 30; E.camera.updateProjectionMatrix(); E.camera.lookAt(hp.x, hp.y + 0.0, hp.z);
    E.render(scene, 0, { exposure: 1.05, bloom: 0.15, vignette: 0.6 });
    const cx = (i % 3), cy = Math.floor(i / 3);
    o.drawImage(E.glCanvas, 90, 510, 900, 900, 80 + cx * 760, 1060 + cy * 540, 500, 500);
    o.font = '800 30px Montserrat'; o.fillStyle = GOLD; o.textAlign = 'left'; o.fillText(lab, 600 + cx * 760, 1300 + cy * 540); o.textAlign = 'center';
  });
  return out.toDataURL('image/png');
}

export function renderFrame() { return E.out.toDataURL('image/jpeg'); }

// Close-up faces for likeness checks: 3 angles x (adult, young18, kid)
export function renderFace() {
  const out = document.createElement('canvas'); out.width = 1800; out.height = 1800; const o = out.getContext('2d');
  const rows = [['adult', 'madrid'], ['young18', 'sporting'], ['kid', 'street']];
  rows.forEach(([age, kit], r) => {
    for (const p of people) scene.remove(p.root); people = [];
    const P = createPerson(cr7Spec(age, kit), E.envMap); P.idle(0.5); P.face({ smile: 0.1 }); scene.add(P.root); people.push(P);
    [0, -0.6, -1.5].forEach((ry, c) => {
      P.root.rotation.y = ry; P.root.updateMatrixWorld(true); const hp = new THREE.Vector3(); P.head.getWorldPosition(hp);
      E.camera.position.set(hp.x, hp.y + 0.03, hp.z + P.headH * 5.2); E.camera.fov = 30; E.camera.updateProjectionMatrix(); E.camera.lookAt(hp.x, hp.y + 0.0, hp.z);
      E.render(scene, 0, { exposure: 1.05, bloom: 0.15, vignette: 0.4 });
      o.drawImage(E.glCanvas, 90, 510, 900, 900, c * 600, r * 600, 600, 600);
    });
  });
  return out.toDataURL('image/png');
}

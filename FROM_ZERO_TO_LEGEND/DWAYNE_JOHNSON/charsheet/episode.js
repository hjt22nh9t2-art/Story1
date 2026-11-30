// Character test: all phases of Dwayne Johnson + face close-ups (smile / People's Eyebrow)
import * as THREE from 'three';
import { createEngine, loadFonts } from '/engine/engine.js';
import * as S from '/engine/sets.js';
import { placeCamera, v3 } from '/engine/lib.js';
import { createRock, peoplesEyebrow, createFather, createMother } from '/DWAYNE_JOHNSON/character_design/rock.js';
export const DURATION = 10;
let E, s; const P = {};
export async function init() {
  await loadFonts(); E = createEngine();
  s = S.createStudio({ floor: '#121318', fogColor: '#07080b' }); s.environment = E.envMap; s.environmentIntensity = 0.25;
  S.addLights(s, { hemi: ['#8090b0', '#100c0a', 0.35], key: { color: '#ffe6cc', int: 3.2, pos: v3(4, 4, 4), target: v3(0, 1.2, 0), range: 8 }, rim: { color: '#9fc0ff', int: 2.2, pos: v3(-4, 4, -6) }, fill: { color: '#ffd0a0', int: 0.5, pos: v3(-3, 2, 4) } });
  const eras = ['kid', 'teen', 'miami', 'maivia', 'rock', 'hollywood', 'today'];
  eras.forEach((e, i) => { const p = createRock(e, { face: undefined }); P[e] = p; p.root.position.set((i - 3) * 0.95, 0, 0); p.rest(); s.add(p.root); });
  window.__ready = true;
}
function cam(pos, tgt, fov) { E.camera.near = 0.05; E.camera.far = 200; placeCamera(E.camera, pos, tgt, fov, 0, 0); }
export function renderFrame(t, type = 'image/jpeg') {
  Object.values(P).forEach((p) => { p.rest(); p.face({}); });
  const eras = Object.keys(P);
  if (t < 1) { cam(v3(0, 1.3, 9.5), v3(0, 1.05, 0), 30); }
  else {
    const e = eras[Math.min(eras.length - 1, Math.floor(t - 1))]; const p = P[e]; const x = p.root.position.x;
    const mode = Math.round((t % 1) * 10); // .0 neutral, .5 smile+eyebrow
    if (mode >= 5) { p.face({ smile: 0.9 }); peoplesEyebrow(p, 1); }
    p.root.updateMatrixWorld(true); const hp = new THREE.Vector3(); p.head.getWorldPosition(hp);
    cam(v3(x + 0.35, hp.y + 0.02, 0.95), v3(x, hp.y - 0.02, 0), 28);
  }
  E.render(s, t, { exposure: 1.0, bloom: 0.4, contrast: 1.06 });
  return E.out.toDataURL(type, 0.92);
}

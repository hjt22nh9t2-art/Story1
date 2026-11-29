// FROM ZERO TO LEGEND – Episode: MICHAEL JACKSON (93 s, 9:16, 30 fps)
// Style: "cinematic silhouette" – concert film lighting, backlight, haze, beams; faces never in close-up.
import * as THREE from 'three';
import { createEngine, loadFonts, buildChunks, drawSubtitles, drawLowerThird, drawBigText, W, H, GOLD, SAFE } from '/engine/engine.js';
import { createPerson } from '/engine/character.js';
import * as S from '/engine/sets.js';
import * as ST from '/engine/stage.js';
import { placeCamera, v3, lerp, easeInOut, smooth, clamp01, rng, noise2 } from '/engine/lib.js';
import { createMJ, createBrother, OUTFITS, silhouette, addFedora } from '/MICHAEL_JACKSON/character_design/mj.js';

export const DURATION = 93;
const EP = '/MICHAEL_JACKSON';
let E, chunks;
const SC = {}, P = {}, X = {};
const ease = easeInOut; const k01 = (t, a, b) => clamp01((t - a) / (b - a));
const vlerp = (a, b, t) => a.clone().lerp(b, t);

// ================================================================ dance & movement library
function rest(p) { p.rest(); p.face({ blink: 0 }); }
// Moonwalk: alternating flat-foot glide and toe-stand, body travels backwards (-z in local space)
function moonwalk(p, t, speed = 1) {
  rest(p); const ph = t * 2.0 * speed; const half = Math.floor(ph) % 2; const u = ph % 1;
  const glide = (u) => lerp(-0.22, 0.26, u);            // flat leg slides from front to back
  const toe = { th: -0.12, kn: 0.55, an: 0.75 };         // bent leg on the ball of the foot
  const A = half ? 'L' : 'R', B = half ? 'R' : 'L';
  // swap phase: in the last 25 % the toe-leg heel drops while the flat leg bends
  const sw = smooth(0.72, 1.0, u);
  const set = {};
  set['th' + A] = [lerp(glide(u), toe.th, sw), 0, A === 'L' ? 0.03 : -0.03]; set['kn' + A] = [lerp(0.02, toe.kn, sw), 0, 0]; set['an' + A] = [lerp(-0.05, toe.an, sw), 0, 0];
  set['th' + B] = [lerp(toe.th, glide(0), sw), 0, B === 'L' ? 0.03 : -0.03]; set['kn' + B] = [lerp(toe.kn, 0.02, sw), 0, 0]; set['an' + B] = [lerp(toe.an, -0.05, sw), 0, 0];
  p.pose({ ...set, spine: [0.02, 0, 0], neck: [0.0, 0, 0], head: [0.05, 0, 0], shL: [0.15, 0, 0.12], shR: [-0.1, 0, -0.18], elL: [-0.5, 0, 0], elR: [-0.7, 0, 0], wrR: [0, 0, -0.3], dy: -0.035 });
}
// Toe stand: up on the toes, knees together, one hand at the hat brim
function toeStand(p, k, hat = true) {
  rest(p);
  p.pose({ thL: [0.05 * k, 0, -0.04 * k], thR: [0.05 * k, 0, 0.04 * k], knL: [0.05, 0, 0], knR: [0.05, 0, 0], anL: [1.15 * k, 0, 0], anR: [1.15 * k, 0, 0],
    spine: [-0.06 * k, 0, 0], neck: [-0.1 * k, 0, 0], head: [-0.05 * k, 0.15 * k, 0],
    shR: hat ? [-2.4 * k, 0.3, -0.4] : [0.2, 0, -0.5 * k], elR: hat ? [-1.7 * k, 0, 0] : [-0.2, 0, 0], shL: [0.3 * k, 0, 0.5 * k], elL: [-0.3, 0, 0], dy: 0.085 * k * (p.height / 1.75) });
}
// Groove: Motown-style side step with snaps (synchronised group)
function groove(p, t, amp = 1, off = 0) {
  rest(p); const ph = (t + off) * Math.PI * 2 * 1.0; const s = Math.sin(ph), c = Math.cos(ph);
  p.pose({ dx: s * 0.09 * amp, thL: [-0.05, 0, 0.08 + Math.max(0, s) * 0.18 * amp], thR: [-0.05, 0, -0.08 - Math.max(0, -s) * 0.18 * amp], knL: [0.25 + Math.abs(c) * 0.2 * amp, 0, 0], knR: [0.25 + Math.abs(c) * 0.2 * amp, 0, 0],
    spine: [0.06, s * 0.15 * amp, -s * 0.05 * amp], neck: [0, -s * 0.1, 0], shL: [-0.4 - c * 0.3 * amp, 0, 0.35], shR: [-0.4 + c * 0.3 * amp, 0, -0.35], elL: [-1.4, 0, 0], elR: [-1.4, 0, 0], wrL: [0, 0, s * 0.4], wrR: [0, 0, s * 0.4], dy: -0.06 - Math.abs(c) * 0.03 * amp });
}
// Power dance (Thriller / Bad era): sharp shoulder hits, kicks, spins handled by root rotation
function powerDance(p, t, amp = 1) {
  rest(p); const b = t * 2.1; const beat = b % 1; const n = Math.floor(b) % 4; const hit = Math.exp(-beat * 7);
  const poses = [
    { shL: [-1.4, 0, 0.9], elL: [-0.3, 0, 0], shR: [0.4, 0, -0.5], elR: [-1.6, 0, 0], thL: [-0.2, 0, 0.35], knL: [0.4, 0, 0], thR: [0, 0, -0.2], knR: [0.3, 0, 0], spine: [0.15, 0.3, 0.1], dy: -0.08 },
    { shL: [0.3, 0, 0.4], elL: [-1.8, 0, 0], shR: [-2.6, 0, -0.3], elR: [-0.1, 0, 0], thL: [0, 0, 0.15], knL: [0.2, 0, 0], thR: [-0.9, 0, -0.1], knR: [1.2, 0, 0], spine: [-0.1, -0.2, 0], dy: -0.03 },
    { shL: [-0.6, 0, 1.3], elL: [-0.2, 0, 0], shR: [-0.6, 0, -1.3], elR: [-0.2, 0, 0], thL: [-0.25, 0, 0.3], knL: [0.6, 0, 0], thR: [-0.25, 0, -0.3], knR: [0.6, 0, 0], spine: [0.25, 0, 0], dy: -0.14 },
    { shL: [0.5, 0, 0.2], elL: [-2.0, 0, 0], shR: [0.5, 0, -0.2], elR: [-2.0, 0, 0], thL: [0, 0, 0.05], knL: [0.1, 0, 0], thR: [0, 0, -0.05], knR: [0.1, 0, 0], anL: [0.9, 0, 0], anR: [0.9, 0, 0], spine: [-0.08, 0.5, 0], dy: 0.05 },
  ];
  p.pose(poses[n], smooth(0, 0.25, beat)); p.pose({ neck: [0.15 * hit * amp, 0, 0], head: [0.1 * hit, 0, 0] });
}
function walkTo(p, t, from, to, a, b, speed = 1) {
  const k = k01(t, a, b); const pos = vlerp(from, to, k); p.root.position.copy(pos); p.root.rotation.y = Math.atan2(to.x - from.x, to.z - from.z); rest(p); p.walk(t, speed); return pos;
}

// ================================================================ props
function gramophone(env) {
  const g = new THREE.Group(); const gold = new THREE.MeshPhysicalMaterial({ color: '#e2b04a', metalness: 1, roughness: 0.16, clearcoat: 0.6, envMap: env, envMapIntensity: 1.5 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.08, 6), new THREE.MeshPhysicalMaterial({ color: '#141416', roughness: 0.3, clearcoat: 1 })); base.position.y = 0.04; g.add(base);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 32), gold); plate.position.y = 0.09; g.add(plate);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16), gold); arm.position.set(0.04, 0.17, 0); arm.rotation.z = 0.5; g.add(arm);
  const pts = []; for (let i = 0; i <= 20; i++) { const y = i / 20; pts.push(new THREE.Vector2(0.012 + Math.pow(y, 3.2) * 0.13, y * 0.24)); }
  const horn = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), gold); horn.material.side = THREE.DoubleSide; horn.position.set(-0.02, 0.15, 0); horn.rotation.z = 0.75; g.add(horn);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}
function vinyl(label = '#c9562a') {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d');
  x.fillStyle = '#060606'; x.fillRect(0, 0, 1024, 1024);
  for (let r = 160; r < 505; r += 2) { const v = 12 + (r * 37 % 9); x.strokeStyle = `rgb(${v},${v},${v + 2})`; x.lineWidth = 1; x.beginPath(); x.arc(512, 512, r, 0, 6.29); x.stroke(); }
  x.fillStyle = label; x.beginPath(); x.arc(512, 512, 150, 0, 6.29); x.fill(); x.fillStyle = '#000'; x.beginPath(); x.arc(512, 512, 10, 0, 6.29); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const d = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.003, 96), [new THREE.MeshStandardMaterial({ color: '#050505', roughness: 0.3 }), new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.2, anisotropy: 0.8 }), new THREE.MeshStandardMaterial({ color: '#050505' })]);
  return d;
}
function goldDisc(env) {
  const g = new THREE.Group(); const gold = new THREE.MeshPhysicalMaterial({ color: '#f0c25a', metalness: 1, roughness: 0.12, clearcoat: 1, envMap: env, envMapIntensity: 1.6 });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.03), new THREE.MeshPhysicalMaterial({ color: '#0e0e10', roughness: 0.4, clearcoat: 1 })); g.add(frame);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.01, 64), gold); disc.rotation.x = Math.PI / 2; disc.position.set(0, 0.04, 0.02); g.add(disc);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 32), new THREE.MeshStandardMaterial({ color: '#d8d2c0' })); lab.rotation.x = Math.PI / 2; lab.position.set(0, 0.04, 0.022); g.add(lab);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.005), gold); plate.position.set(0, -0.19, 0.02); g.add(plate);
  return g;
}
function micStand(height = 1.35) {
  const g = new THREE.Group(); const m = S.std('#1a1a1c', 0.35, { metalness: 0.9 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, height), m); pole.position.y = height / 2; g.add(pole);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 24), m); base.position.y = 0.01; g.add(base);
  const mic = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.1, 4, 12), S.std('#9a9aa0', 0.3, { metalness: 0.9 })); mic.position.set(0, height + 0.03, 0.04); mic.rotation.x = 0.9; g.add(mic);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}
// 2D shadow theatre on the curtained window (kids dancing, father with guitar)
function windowCanvas() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 320; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const draw = (tm, mode = 0) => { const x = c.getContext('2d');
    const gr = x.createRadialGradient(128, 150, 20, 128, 160, 220); gr.addColorStop(0, '#ffd690'); gr.addColorStop(1, '#c46a28'); x.fillStyle = gr; x.fillRect(0, 0, 256, 320);
    x.save(); x.filter = 'blur(5px)'; x.fillStyle = 'rgba(40,14,6,0.8)';
    const kid = (cx, h, ph) => { const b = Math.abs(Math.sin(tm * 6 + ph)) * 6; const sx = Math.sin(tm * 3 + ph) * 6; const y0 = 300 - b;
      x.beginPath(); x.ellipse(cx + sx, y0 - h * 0.86, h * 0.13, h * 0.12, 0, 0, 6.3); x.fill(); // afro head
      x.fillRect(cx + sx - h * 0.09, y0 - h * 0.74, h * 0.18, h * 0.36);
      x.save(); x.translate(cx + sx, y0 - h * 0.7); x.rotate(-1.2 - Math.sin(tm * 6 + ph) * 0.5); x.fillRect(0, -3, h * 0.3, 6); x.restore();
      x.save(); x.translate(cx + sx, y0 - h * 0.7); x.rotate(Math.PI + 1.2 + Math.sin(tm * 6 + ph) * 0.5); x.fillRect(0, -3, h * 0.3, 6); x.restore();
      x.fillRect(cx + sx - h * 0.08, y0 - h * 0.38, h * 0.06, h * 0.38); x.fillRect(cx + sx + h * 0.02, y0 - h * 0.38, h * 0.06, h * 0.38); };
    if (mode === 1) { x.fillRect(18, 120, 34, 200); x.beginPath(); x.ellipse(35, 105, 17, 19, 0, 0, 6.3); x.fill(); x.save(); x.translate(40, 220); x.rotate(-0.5); x.fillRect(-10, -8, 80, 16); x.beginPath(); x.ellipse(-6, 0, 22, 18, 0, 0, 6.3); x.fill(); x.restore(); }
    [[70, 190, 0], [115, 205, 0.4], [160, 215, 0.8], [205, 225, 1.2], [140, 130, 1.6]].forEach(([cx, h, ph], i) => { if (mode === 1 || i < 5) kid(cx + (mode === 1 ? 20 : 0), h, ph); });
    x.restore();
    // curtain edges + window cross
    x.fillStyle = 'rgba(120,40,20,0.65)'; x.fillRect(0, 0, 34, 320); x.fillRect(222, 0, 34, 320);
    x.fillStyle = '#1a0f0a'; x.fillRect(124, 0, 8, 320); x.fillRect(0, 150, 256, 8);
    t.needsUpdate = true; };
  draw(0); return { tex: t, draw };
}

// ================================================================ scenes
function sceneGary() { // steel town, winter night 1960s
  const s = new THREE.Scene();
  const sky = S.createSky({ top: '#05070f', mid: '#2a1a22', bottom: '#7a3a1c', sun: v3(0.2, -0.02, -1), sunColor: '#ff7a2a', sunSize: 0.25, stars: 0.3 }); s.add(sky);
  s.environment = E.envMap; s.environmentIntensity = 0.08; s.fog = new THREE.FogExp2('#2a1c20', 0.012);
  const snowMat = new THREE.MeshStandardMaterial({ color: '#b8bccb', roughness: 0.9 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), snowMat); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; s.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(7, 400), new THREE.MeshPhysicalMaterial({ color: '#1a1a20', roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.3 })); road.rotation.x = -Math.PI / 2; road.position.y = 0.01; road.receiveShadow = true; s.add(road);
  const R = rng(19); const houses = []; const wall = [S.std('#d8d4c8', 0.9), S.std('#a89c88', 0.9), S.std('#8a7a6a', 0.9)]; const roofM = S.std('#2a2626', 0.85);
  const winOn = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.95, 0.45) }), winOff = new THREE.MeshBasicMaterial({ color: '#141418' });
  for (const sd of [-1, 1]) for (let i = 0; i < 18; i++) {
    const hgrp = new THREE.Group(); const w = 5 + R() * 2, d = 6, h = 3 + R() * 0.8;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wall[(i + (sd > 0 ? 1 : 0)) % 3]); b.position.y = h / 2; b.castShadow = true; b.receiveShadow = true; hgrp.add(b);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, w * 0.72, 1.8, 4, 1), roofM); roof.rotation.y = Math.PI / 4; roof.scale.z = d / w; roof.position.y = h + 0.9; hgrp.add(roof);
    const snowRoof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, w * 0.74, 1.82, 4, 1), snowMat); snowRoof.rotation.y = Math.PI / 4; snowRoof.scale.set(1, 0.98, d / w); snowRoof.position.y = h + 0.95; hgrp.add(snowRoof);
    for (const wx of [-w * 0.25, w * 0.25]) { const on = R() < 0.55; const wm = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), on ? winOn : winOff); wm.position.set(wx, h * 0.5, d / 2 + 0.01); hgrp.add(wm); }
    hgrp.position.set(sd * (9 + R() * 1.5), 0, -i * 9 + 30); hgrp.rotation.y = sd > 0 ? -Math.PI / 2 : Math.PI / 2; s.add(hgrp); houses.push(hgrp);
  }
  // THE house (left side, close to camera): small white house with the shadow-theatre window
  const home = new THREE.Group(); const hb = new THREE.Mesh(new THREE.BoxGeometry(6, 3.2, 6), S.std('#e6e2d6', 0.9)); hb.position.y = 1.6; hb.castShadow = true; home.add(hb);
  const hr = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 4.4, 1.9, 4), roofM); hr.rotation.y = Math.PI / 4; hr.position.y = 4.15; home.add(hr);
  const hs = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 4.45, 1.92, 4), snowMat); hs.position.y = 4.2; hs.rotation.y = Math.PI / 4; home.add(hs);
  const wc = windowCanvas(); const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.75), new THREE.MeshBasicMaterial({ map: wc.tex, toneMapped: false })); win.position.set(0.6, 1.65, 3.02); home.add(win);
  const winGlow = new THREE.PointLight('#ffb060', 6, 9, 1.6); winGlow.position.set(0.6, 1.6, 3.6); home.add(winGlow);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.0, 0.08), S.std('#3a2a20', 0.7)); door.position.set(-1.6, 1.0, 3.02); home.add(door);
  home.position.set(-9, 0, 12); home.rotation.y = Math.PI / 2; s.add(home);
  // steel mill on the horizon: stacks, halls, glow, smoke
  const mill = new THREE.Group(); const mm = S.std('#14121a', 0.9);
  for (let i = 0; i < 9; i++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2, 40 + R() * 25, 12), mm); st.position.set(-60 + i * 15 + R() * 6, 25, -150 - R() * 30); mill.add(st);
    const gl = S.glowSprite('#ff7a2a', 30 + R() * 20, 0.5); gl.position.set(st.position.x, 55 + R() * 10, st.position.z); mill.add(gl); }
  for (let i = 0; i < 5; i++) { const hall = new THREE.Mesh(new THREE.BoxGeometry(30 + R() * 20, 14 + R() * 10, 20), mm); hall.position.set(-70 + i * 32, 8, -135); mill.add(hall); }
  const fire = S.glowSprite('#ff6a1a', 140, 0.55); fire.position.set(0, 10, -120); mill.add(fire);
  const smokeT = S.glowTexture('rgba(120,90,90,1)', 'rgba(60,40,40,0)'); const smoke = [];
  for (let i = 0; i < 16; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, transparent: true, opacity: 0.35, depthWrite: false })); sp.scale.set(40, 30, 1); sp.userData = { x: -60 + (i % 9) * 15, ph: R() }; mill.add(sp); smoke.push(sp); }
  s.add(mill);
  // street lamps
  const lamps = []; for (let i = 0; i < 6; i++) { const lg = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 5), S.std('#202024', 0.6, { metalness: 0.6 })); pole.position.y = 2.5; lg.add(pole);
    const bulb = S.glowSprite('#ffc070', 1.6, 1); bulb.position.y = 5.05; lg.add(bulb); const pl = new THREE.PointLight('#ffb060', i < 3 ? 14 : 0, 14, 1.5); pl.position.y = 4.9; if (i === 0) { pl.castShadow = true; pl.shadow.mapSize.set(1024, 1024); pl.shadow.bias = -0.002; } lg.add(pl);
    lg.position.set(i % 2 ? 4.2 : -4.2, 0, 22 - i * 14); s.add(lg); lamps.push(lg); }
  const snow = ST.createFall(2600, [30, 14, 40], { size: 0.06, speed: 0.9, drift: 0.4, opacity: 0.9 }); snow.position.set(0, 0, 10); s.add(snow);
  s.add(new THREE.HemisphereLight('#3a4a7a', '#2a1810', 0.35));
  const moon = new THREE.DirectionalLight('#8fa0d8', 0.5); moon.position.set(-20, 30, 20); s.add(moon);
  return { s, sky, home, wc, win, mill, smoke, snow, lamps, fire };
}

function sceneClub() { // small stage: talent shows / night clubs / the first TV shows
  const s = new THREE.Scene(); s.background = new THREE.Color('#030204'); s.environment = E.envMap; s.environmentIntensity = 0.12;
  s.fog = new THREE.Fog('#0a0608', 6, 28);
  const stage = ST.createStage({ w: 9, d: 5, h: 0.7, back: 'curtain', truss: false }); s.add(stage);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshPhysicalMaterial({ color: '#100c0c', roughness: 0.5 })); floor.rotation.x = -Math.PI / 2; s.add(floor);
  const mics = []; for (let i = 0; i < 5; i++) { const m = micStand(i === 2 ? 0.95 : 1.4); s.add(m); mics.push(m); }
  const spots = [0, 1, 2].map((i) => { const b = ST.beamSpot(['#ffe0b0', '#ff5a8a', '#6a8aff'][i], { int: 40, angle: 0.25, len: 9, opacity: 0.09, shadow: i === 0 }); s.add(b); return b; });
  const haze = ST.createHaze(10, [12, 5, 6], '#806070', 0.05); haze.position.set(0, 1, -0.5); s.add(haze);
  // audience at tables (front)
  const crowd = ST.createCrowd({ n: 70, w: 12, d: 3.5, seed: 7, lights: 'none', color: '#050405', z0: 3.4 }); crowd.position.y = -0.45; s.add(crowd);
  const tables = new THREE.Group(); const R = rng(3); for (let i = 0; i < 10; i++) { const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 20), S.std('#0a0808', 0.5)); tb.position.set((R() - 0.5) * 10, 0.75, 4 + R() * 5); tables.add(tb); const cd = S.glowSprite('#ffb060', 0.25, 0.9); cd.position.copy(tb.position).add(v3(0, 0.1, 0)); tables.add(cd); } s.add(tables);
  s.add(new THREE.HemisphereLight('#4a3a5a', '#0a0606', 0.25));
  const front = new THREE.SpotLight('#ffd8b0', 18, 20, 0.5, 0.6, 1.4); front.position.set(0, 4, 8); front.target.position.set(0, 1.4, 0); s.add(front, front.target);
  return { s, stage, mics, spots, haze, crowd, front };
}

function sceneStudio() { // recording studio 1979: control room -> glass -> vocal booth
  const s = new THREE.Scene(); s.background = new THREE.Color('#050404'); s.environment = E.envMap; s.environmentIntensity = 0.18;
  const foam = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const v = (i + j) % 2 ? 26 : 18; x.fillStyle = `rgb(${v + 6},${v},${v - 2})`; x.fillRect(i * 16, j * 16, 16, 16); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 3); return t; })();
  const wm = new THREE.MeshStandardMaterial({ map: foam, roughness: 1 });
  const room = new THREE.Mesh(new THREE.BoxGeometry(9, 3.2, 14), wm); room.material.side = THREE.BackSide; room.position.set(0, 1.6, -2); s.add(room);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 14), new THREE.MeshPhysicalMaterial({ color: '#2a1a12', roughness: 0.4, clearcoat: 0.4 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.002, -2); s.add(floor);
  // partition wall with window
  const wallMat = S.std('#16120e', 0.9);
  const wl = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 0.3), wallMat); wl.position.set(-3.2, 1.6, -3); s.add(wl);
  const wr = wl.clone(); wr.position.x = 3.2; s.add(wr);
  const wb = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.0, 0.3), wallMat); wb.position.set(0, 0.5, -3); s.add(wb);
  const wt = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.7, 0.3), wallMat); wt.position.set(0, 2.85, -3); s.add(wt);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.5), new THREE.MeshPhysicalMaterial({ color: '#223', roughness: 0.02, metalness: 0, transparent: true, opacity: 0.12, envMap: E.envMap, envMapIntensity: 1.5 })); glass.position.set(0, 1.75, -2.98); s.add(glass);
  // console in the control room
  const cc = document.createElement('canvas'); cc.width = 1024; cc.height = 256; const ctex = new THREE.CanvasTexture(cc); ctex.colorSpace = THREE.SRGBColorSpace;
  const drawConsole = (t) => { const x = cc.getContext('2d'); x.fillStyle = '#1c1a18'; x.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 40; i++) { const cx = 14 + i * 25; x.fillStyle = '#0a0a0a'; x.fillRect(cx, 120, 4, 120); const fy = 140 + (noise2(i * 0.7, 3) * 0.5 + 0.5) * 80; x.fillStyle = '#c8c4b8'; x.fillRect(cx - 5, fy, 14, 10);
      for (let k = 0; k < 5; k++) { x.fillStyle = ['#7a3a2a', '#3a5a7a', '#c8a040', '#4a4a4a', '#6a6a6a'][k]; x.beginPath(); x.arc(cx + 2, 12 + k * 20, 6, 0, 6.3); x.fill(); }
      const lv = clamp01(0.5 + 0.5 * Math.sin(t * 9 + i * 0.8) * noise2(t * 3, i)); for (let k = 0; k < 6; k++) { x.fillStyle = k / 6 < lv ? (k > 4 ? '#ff4030' : '#40ff70') : '#102010'; x.fillRect(cx - 4, 110 - k * 4, 12, 3); } }
    ctex.needsUpdate = true; };
  drawConsole(0);
  const desk = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 1.3), [S.std('#1c1a18'), S.std('#1c1a18'), new THREE.MeshStandardMaterial({ map: ctex, roughness: 0.6, emissive: '#ffffff', emissiveMap: ctex, emissiveIntensity: 0.25 }), S.std('#1c1a18'), S.std('#1c1a18'), S.std('#1c1a18')]);
  desk.position.set(0, 0.95, -1.2); desk.rotation.x = 0.25; s.add(desk);
  const deskBody = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 1.1), S.std('#120f0c', 0.7)); deskBody.position.set(0, 0.45, -1.25); s.add(deskBody);
  const meters = S.glowSprite('#ffb040', 1.2, 0.35); meters.position.set(0, 1.25, -1.6); s.add(meters);
  // booth: warm light behind the singer, music stand, mic with pop filter
  const boothLight = new THREE.SpotLight('#ffb878', 40, 10, 0.7, 0.6, 1.4); boothLight.position.set(0.4, 2.9, -6.8); boothLight.target.position.set(0, 1.3, -4.4); boothLight.castShadow = true; boothLight.shadow.mapSize.set(1024, 1024); s.add(boothLight, boothLight.target);
  const rim = new THREE.SpotLight('#ffd0a0', 30, 8, 0.5, 0.6, 1.4); rim.position.set(-1.5, 2.6, -6.5); rim.target.position.set(0, 1.4, -4.5); s.add(rim, rim.target);
  const bglow = S.glowSprite('#ffb070', 5, 0.45); bglow.position.set(0, 1.8, -8.6); s.add(bglow);
  const mic = micStand(1.62); mic.position.set(0.05, 0, -4.05); s.add(mic);
  const pop = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.006, 6, 24), S.std('#111', 0.5)); pop.position.set(0.05, 1.66, -3.92); s.add(pop);
  const popM = new THREE.Mesh(new THREE.CircleGeometry(0.09, 24), new THREE.MeshStandardMaterial({ color: '#111', transparent: true, opacity: 0.45, side: THREE.DoubleSide })); popM.position.copy(pop.position); s.add(popM);
  const dust = S.createDust(200, [3, 2.4, 3]); dust.position.set(0, 0.4, -4.5); s.add(dust);
  s.add(new THREE.HemisphereLight('#5a4030', '#0a0606', 0.25));
  return { s, drawConsole, dust, boothLight };
}

function sceneNightStreet() { // Thriller / paparazzi: wet street, fog, lamps
  const s = new THREE.Scene(); s.background = new THREE.Color('#04060a'); s.environment = E.envMap; s.environmentIntensity = 0.1;
  s.fog = new THREE.FogExp2('#0c1420', 0.045);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshPhysicalMaterial({ color: '#0e1014', roughness: 0.12, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; s.add(ground);
  const R = rng(8); const bm = S.std('#0c0d12', 0.95);
  for (const sd of [-1, 1]) for (let i = 0; i < 10; i++) { const h = 5 + R() * 9; const b = new THREE.Mesh(new THREE.BoxGeometry(5, h, 6), bm); b.position.set(sd * (7 + R()), h / 2, -i * 6.5 + 10); s.add(b);
    for (let k = 0; k < 4; k++) if (R() < 0.3) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.6, 0.3).multiplyScalar(0.6 + R()) })); w.position.set(sd * (7 + R()) - sd * 2.52, 2 + k * 2.2, -i * 6.5 + 10 + (R() - 0.5) * 3); w.rotation.y = -sd * Math.PI / 2; s.add(w); } }
  const lamps = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.6), S.std('#15161a', 0.5, { metalness: 0.7 })); pole.position.y = 2.3; g.add(pole);
    const b = S.glowSprite('#c8dcff', 1.5, 1); b.position.y = 4.65; g.add(b); const L = new THREE.SpotLight('#c8dcff', 30, 14, 0.7, 0.7, 1.4); L.position.y = 4.6; L.target.position.set(0, 0, 0.01); g.add(L, L.target); if (i === 0) { L.castShadow = true; L.shadow.mapSize.set(1024, 1024); }
    const shaft = S.createLightShaft({ len: 4.6, r0: 0.1, r1: 2.2, color: '#a8c0ff', opacity: 0.09 }); shaft.position.y = 4.6; g.add(shaft);
    g.position.set(i % 2 ? 2.6 : -2.6, 0, -i * 8); s.add(g); lamps.push(g); }
  const moonGlow = S.glowSprite('#b8c8ff', 30, 0.25); moonGlow.position.set(-10, 30, -60); s.add(moonGlow);
  const haze = ST.createHaze(10, [16, 4, 30], '#405070', 0.06); haze.position.set(0, 0, -8); s.add(haze);
  const flashes = ST.createFlashes(30, [6, 1.2, 1.5]); flashes.visible = false; s.add(flashes);
  const rain = ST.createFall(1800, [14, 10, 18], { color: '#a8b8d0', size: 0.035, speed: 9, drift: 0.05, opacity: 0.6 }); rain.visible = false; s.add(rain);
  s.add(new THREE.HemisphereLight('#2a3a5a', '#050505', 0.25));
  return { s, lamps, flashes, rain, haze };
}

function sceneConcert() { // giant stadium show (hook, Bad tour, finale)
  const s = new THREE.Scene(); s.background = new THREE.Color('#020205'); s.environment = E.envMap; s.environmentIntensity = 0.1;
  s.fog = new THREE.FogExp2('#0a0a14', 0.008);
  const bowl = ST.createBowl({ r0: 55, r1: 120, h: 45, arc: Math.PI * 1.5, rows: 30, people: 1, seed: 6 }); bowl.rotation.y = Math.PI; bowl.position.z = 10; s.add(bowl);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), S.std('#08080a', 0.95)); ground.rotation.x = -Math.PI / 2; s.add(ground);
  const stage = ST.createStage({ w: 22, d: 10, h: 2.2, back: 'led', ledColor: '#120820' }); stage.position.z = -20; s.add(stage);
  const crowd = ST.createCrowd({ n: 2600, w: 70, d: 60, seed: 2, lights: 'lighter', z0: -12 }); s.add(crowd);
  const beams = []; for (let i = 0; i < 8; i++) { const b = ST.beamSpot('#ffffff', { int: 0, angle: 0.08, len: 60, opacity: 0.06, r0: 0.3 }); s.add(b); beams.push(b); }
  const key = ST.beamSpot('#fff4e0', { int: 220, angle: 0.11, len: 26, opacity: 0.1, shadow: true }); s.add(key);
  const back = S.glowSprite('#ffffff', 30, 0); back.position.set(0, 9, -26); s.add(back);
  const haze = ST.createHaze(14, [40, 12, 14], '#7080a0', 0.05); haze.position.set(0, 3, -16); s.add(haze);
  const flashes = ST.createFlashes(80, [100, 30, 10], 4); flashes.position.set(0, 10, 40); s.add(flashes);
  const confetti = S.createConfetti(1200, 30, ['#ffd54a', '#ffffff', '#ffb000']); confetti.visible = false; confetti.position.set(0, 0, -6); s.add(confetti);
  s.add(new THREE.HemisphereLight('#2a2a4a', '#050505', 0.2));
  const fill = new THREE.SpotLight('#b0c0ff', 0, 60, 0.35, 0.5, 1.3); fill.position.set(0, 14, 15); fill.target.position.set(0, 3, -18); s.add(fill, fill.target);
  return { s, stage, crowd, beams, key, back, haze, flashes, confetti, fill };
}

function sceneArena() { // This Is It rehearsal / empty stage (indoors)
  const s = new THREE.Scene(); s.background = new THREE.Color('#020203'); s.environment = E.envMap; s.environmentIntensity = 0.1;
  s.fog = new THREE.FogExp2('#08080c', 0.02);
  const bowl = ST.createBowl({ r0: 18, r1: 42, h: 16, arc: Math.PI * 1.6, rows: 20, people: 0, seat: '#1a1018' }); bowl.rotation.y = Math.PI; bowl.position.z = 6; s.add(bowl);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), S.std('#0a0a0c', 0.8)); floor.rotation.x = -Math.PI / 2; s.add(floor);
  const stage = ST.createStage({ w: 16, d: 8, h: 1.5, back: 'led', ledColor: '#050508' }); stage.position.z = -12; s.add(stage);
  const work = []; for (let i = 0; i < 4; i++) { const b = ST.beamSpot('#e8f0ff', { int: 30, angle: 0.3, len: 14, opacity: 0.05, shadow: i === 1 }); s.add(b); work.push(b); }
  const spot = ST.beamSpot('#fff2dc', { int: 0, angle: 0.12, len: 14, opacity: 0, shadow: true }); s.add(spot);
  const crew = []; for (let i = 0; i < 3; i++) { const c = createPerson({ name: 'crew' + i, seed: 120 + i, height: 1.75, headH: 0.23, skin: '#a07a60', face: { jaw: 1 }, hair: { style: 'short', color: '#2a2018' }, build: {}, outfit: { type: 'tshirt', shirt: '#101012', pants: '#101012', collar: '#101012' } }); silhouette(c); c.root.position.set(-6 + i * 5.5, 0, 3 + i); c.rest(); c.sit(1, 0.45); c.root.rotation.y = Math.PI; s.add(c.root); crew.push(c); }
  const dust = S.createDust(500, [8, 5, 6], 5); dust.position.set(0, 1.5, -12); s.add(dust);
  const hat = new THREE.Group(); s.add(hat);
  s.add(new THREE.HemisphereLight('#303040', '#050505', 0.2));
  return { s, stage, work, spot, crew, dust, hat };
}

function sceneCourt() { // courthouse 2005, overcast day
  const s = new THREE.Scene();
  const sky = S.createSky({ top: '#7a838c', mid: '#a8adb2', bottom: '#b8bcbe', sun: v3(0.2, 0.5, -0.8), sunColor: '#e0e4e8', sunSize: 0.0 }); s.add(sky);
  s.environment = S.envFromSky(E.renderer, sky); s.environmentIntensity = 0.6; s.fog = new THREE.Fog('#a8adb2', 30, 160);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), S.std('#5a5c5e', 0.85)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; s.add(ground);
  const stone = S.std('#cfc8b8', 0.8); const bld = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(30, 12, 12), stone); body.position.set(0, 6 + 2.4, -14); bld.add(body);
  for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 9, 20), stone); c.position.set(-10.5 + i * 3, 2.4 + 4.5, -7.2); c.castShadow = true; bld.add(c); }
  const ent = new THREE.Mesh(new THREE.BoxGeometry(26, 1.4, 2.4), stone); ent.position.set(0, 2.4 + 9.7, -7.2); bld.add(ent);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 14.5, 4, 3, 1), stone); ped.rotation.set(Math.PI / 2, 0, Math.PI); ped.scale.set(1, 0.6, 0.35); ped.position.set(0, 2.4 + 12.4, -7.2); bld.add(ped);
  for (let i = 0; i < 8; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(24 - i * 0.2, 0.3, 1), S.std('#d6d0c2', 0.85)); st.position.set(0, 0.15 + i * 0.3, -6.5 + 6 - i * 0.75 + 1.2); st.receiveShadow = true; bld.add(st); }
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(24, 9), S.std('#2a2826', 0.9)); dark.position.set(0, 2.4 + 4.5, -8.0); bld.add(dark);
  s.add(bld);
  const crowdL = ST.createCrowd({ n: 260, w: 10, d: 5, seed: 31, lights: 'none', color: '#2a2c30', z0: 4 }); crowdL.position.x = -11; s.add(crowdL);
  const crowdR = ST.createCrowd({ n: 260, w: 10, d: 5, seed: 32, lights: 'none', color: '#2a2c30', z0: 4 }); crowdR.position.x = 11; s.add(crowdR);
  const barrier = new THREE.Group(); for (const sd of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(10, 1.0, 0.1), S.std('#9aa0a6', 0.4, { metalness: 0.7 })); b.position.set(sd * 9, 0.5, 3.7); barrier.add(b); } s.add(barrier);
  const flashes = ST.createFlashes(40, [26, 3, 2], 12); flashes.position.set(0, 1.4, 5); s.add(flashes);
  const L = S.addLights(s, { hemi: ['#c8ccd2', '#4a4a48', 0.9], key: { color: '#eef0f2', int: 1.4, pos: v3(10, 30, 20), target: v3(0, 0, 0), range: 20, far: 80 } });
  return { s, crowdL, crowdR, flashes, L };
}

function sceneProps() { // dark studio for vinyl, gold records, gramophones
  const s = S.createStudio({ floor: '#09090b', fogColor: '#030304' }); s.environment = E.envMap; s.environmentIntensity = 0.7;
  const key = new THREE.SpotLight('#fff1d8', 50, 20, 0.45, 0.6, 1.3); key.position.set(1.5, 5, 3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); s.add(key, key.target);
  const rim = new THREE.SpotLight('#ffb070', 40, 20, 0.5, 0.5, 1.3); rim.position.set(-3, 3, -4); s.add(rim, rim.target);
  const turntable = new THREE.Group(); const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.4), new THREE.MeshPhysicalMaterial({ color: '#2a1a10', roughness: 0.35, clearcoat: 1 })); plinth.position.y = 0.04; turntable.add(plinth);
  const rec = vinyl(); rec.position.set(-0.04, 0.09, 0); turntable.add(rec);
  const tone = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.22), S.std('#c8c8cc', 0.2, { metalness: 1 })); tone.rotation.set(Math.PI / 2, 0, 0.45); tone.position.set(0.13, 0.11, 0.0); turntable.add(tone);
  s.add(turntable);
  const discs = new THREE.Group(); for (let i = 0; i < 4; i++) { const d = goldDisc(E.envMap); d.userData.y = i < 2 ? 0.66 : 0.08; d.position.set((i % 2 ? 0.25 : -0.25), d.userData.y, 0); discs.add(d); } s.add(discs);
  const grams = new THREE.Group(); for (let i = 0; i < 8; i++) { const g = gramophone(E.envMap); const row = i < 4 ? 0 : 1; g.position.set(((i % 4) - 1.5) * 0.34 + row * 0.17, 0, -row * 0.35); grams.add(g); } s.add(grams);
  const glints = []; for (let i = 0; i < 8; i++) { const g = S.glowSprite('#fff6dc', 0.25, 0); s.add(g); glints.push(g); }
  return { s, key, rim, turntable, rec, discs, grams, glints };
}

// ================================================================ init
export async function init() {
  await loadFonts();
  const words = (await (await fetch(EP + '/subtitles/words.json')).json()).words;
  chunks = buildChunks(words);
  E = createEngine();
  Object.assign(SC, { gary: sceneGary(), club: sceneClub(), studio: sceneStudio(), street: sceneNightStreet(), concert: sceneConcert(), arena: sceneArena(), court: sceneCourt(), props: sceneProps() });
  P.kid5 = createMJ('kid5'); P.kid11 = createMJ('kid11');
  P.kidCoat = createMJ('kid5', 'kid5', { outfit: { type: 'tshirt', longSleeve: true, shirt: '#2a2a3a', collar: '#2a2a3a', pants: '#1a1a22', boots: '#111' } });
  P.y79 = createMJ('young79', 'studio'); P.thr = createMJ('thriller'); P.mot = createMJ('motown'); P.bad = createMJ('bad');
  P.n90 = createMJ('nineties'); P.late = createMJ('late');
  P.hookMJ = createMJ('motown'); // separate instance for the hook/finale
  P.bros = [0, 1, 2, 3].map((i) => createBrother(i));
  P.brosSmall = [0, 1, 2, 3].map((i) => createBrother(i, OUTFITS.kid5, 0.8));
  P.father = createPerson({ name: 'father', seed: 33, height: 1.8, headH: 0.23, skin: '#6a4028', face: { jaw: 1.1 }, hair: { style: 'short', color: '#111' }, build: { shoulder: 0.215, waist: 0.17, hip: 0.16, chest: 0.13, belly: 0.12 }, outfit: { type: 'tshirt', longSleeve: true, shirt: '#2a2622', pants: '#1e1c1a', collar: '#2a2622', boots: '#1a1410' } });
  addFedora(P.father, '#2a2420'); silhouette(P.father, '#0a0809');
  P.paps = [0, 1, 2, 3, 4].map((i) => { const p = createPerson({ name: 'pap' + i, seed: 140 + i, height: 1.72 + i * 0.03, headH: 0.23, skin: '#c09070', face: {}, hair: { style: 'short', color: '#2a2018' }, build: {}, outfit: { type: 'tshirt', longSleeve: true, shirt: '#1a1c20', pants: '#141416', collar: '#1a1c20' } }); silhouette(p, '#07080a');
    const cam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.12), new THREE.MeshBasicMaterial({ color: '#050505' })); cam.position.set(0, -0.12, 0.05); p.armR.wr.add(cam); return p; });
  P.guards = [0, 1].map((i) => { const p = createPerson({ name: 'guard' + i, seed: 160 + i, height: 1.9, headH: 0.235, skin: '#7a5038', face: { jaw: 1.2 }, hair: { style: 'short', color: '#111' }, build: { shoulder: 0.235, waist: 0.18, hip: 0.17, chest: 0.14, belly: 0.13 }, outfit: { type: 'tshirt', longSleeve: true, shirt: '#16181c', pants: '#16181c', collar: '#16181c' } }); return p; });
  X.hat = (() => { const tmp = { head: new THREE.Group(), headH: 0.228 }; addFedora(tmp); return tmp.head; })();
  X.mic = micStand(1.5);
  window.__ready = true;
}

// ================================================================ helpers
function put(scene, ...objs) { for (const o of objs) if (o.parent !== scene) scene.add(o); }
function allChars() { return [...Object.values(P).filter((x) => x && x.root), ...P.bros, ...P.brosSmall, ...P.paps, ...P.guards]; }
function only(scene, list) { for (const p of allChars()) if (p.root.parent === scene && !list.includes(p)) scene.remove(p.root); for (const p of list) put(scene, p.root); }
function at(p, x, y, z, ry = 0) { p.root.position.set(x, y, z); p.root.rotation.set(0, ry, 0); }
function headPos(p) { p.root.updateMatrixWorld(true); const v = new THREE.Vector3(); p.head.getWorldPosition(v); return v; }
function cam(pos, target, fov, t, shake = 0.5) { E.camera.near = 0.05; E.camera.far = 3000; placeCamera(E.camera, pos, target, fov, t, shake); }
function ledDraw(stage, t, mode) {
  const led = stage.userData.led; if (!led) return;
  led.userData.draw((x, w, h) => {
    if (mode === 'white') { const gr = x.createRadialGradient(w / 2, h * 0.55, 10, w / 2, h * 0.55, w * 0.6); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, '#ffe8c8'); gr.addColorStop(1, '#2a1a10'); x.fillStyle = gr; x.fillRect(0, 0, w, h); return; }
    if (mode === 'bad') { x.fillStyle = '#100204'; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { const v = Math.max(0, Math.sin(t * 4 + i * 0.7)); x.fillStyle = `rgba(255,${30 + v * 40},${20},${0.2 + v * 0.7})`; x.fillRect(i * 32 + 2, 0, 26, h); } return; }
    if (mode === 'tii') { x.fillStyle = '#060608'; x.fillRect(0, 0, w, h); x.fillStyle = `rgba(255,236,200,${0.55 + 0.1 * Math.sin(t * 2)})`; x.font = '64px Anton'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('THIS IS IT', w / 2, h / 2); return; }
    if (mode === 'dark') { x.fillStyle = '#030304'; x.fillRect(0, 0, w, h); return; }
    // default: purple / gold gradient pulse
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a0830'); gr.addColorStop(1, '#5a2a08'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { const v = Math.max(0, Math.sin(t * 2 + i)); x.fillStyle = `rgba(255,200,120,${v * 0.25})`; x.fillRect((i * 53) % w, (i * 37) % h, 6, 6); }
  });
}
function beamsSweep(C, t, col = '#ffffff', int = 120, op = 0.06, spread = 1) {
  C.beams.forEach((b, i) => { const x = (i - 3.5) * 3.2; const from = v3(x, 10.5, -17.5); const sw = Math.sin(t * 0.7 + i * 0.9) * 14 * spread; const to = v3(x * 2 + sw, 0, 25 + Math.cos(t * 0.5 + i) * 10); b.userData.aim(from, to); b.userData.set(Array.isArray(col) ? col[i % col.length] : col, int, op); });
}

// ================================================================ shots
const SHOTS = [
  // 1 HOOK: stadium, roaring crowd, the legend alone in the spotlight; slow push in
  { a: 0, b: 3.1, run(t, l) {
      const C = SC.concert; const { s, stage, crowd, key, back, flashes } = C; only(s, [P.hookMJ]);
      const sy = stage.userData.h; at(P.hookMJ, 0, sy, -16.5, 0); toeStand(P.hookMJ, smooth(0.8, 1.6, l) * 0.0); P.hookMJ.pose({ shR: [-0.1, 0, -0.25], elR: [-0.2, 0, 0], shL: [-0.1, 0, 0.25], head: [-0.15, 0, 0], neck: [-0.1, 0, 0] });
      crowd.userData.update(t, 1.2, 1); flashes.userData.update(t, 0.8, 1.2); ledDraw(stage, t, 'default'); beamsSweep(C, t, ['#ffffff', '#ffd9a0'], 160, 0.05);
      key.userData.aim(v3(0, 16, -10), v3(0, sy, -16.5)); key.userData.set('#fff4e0', 260, 0.12); back.material.opacity = 0.25;
      const k = ease(l / 3.1);
      cam(v3(lerp(-2, -0.6, k), lerp(2.2, 3.6, k), lerp(14, 2, k)), v3(0, sy + 1.1, -16.5), lerp(34, 22, k), t, 0.5);
      return { scene: s, post: { exposure: 0.95, bloom: 1.2, bloomThreshold: 0.6, contrast: 1.1, dof: { focus: lerp(30, 18, k), aperture: 0.0015, maxblur: 0.008 } } };
    } },
  // 1b match cut: the little boy alone under a streetlamp in the snow (same framing)
  { a: 3.1, b: 5.25, run(t, l) {
      const G = SC.gary; const { s, snow, smoke } = G; only(s, [P.kidCoat]); snow.userData.update(t);
      smoke.forEach((sp, i) => { const ph = (t * 0.05 + sp.userData.ph) % 1; sp.position.set(sp.userData.x + ph * 25, 60 + ph * 40, -155); sp.material.opacity = 0.35 * Math.sin(ph * Math.PI); });
      at(P.kidCoat, -3.9, 0, 21.4, Math.PI * 0.85); rest(P.kidCoat); P.kidCoat.idle(t); P.kidCoat.pose({ neck: [-0.25, 0, 0], head: [-0.2, 0, 0] });
      const k = ease(l / 2.15);
      cam(v3(-3.2 + 0.3 * k, 1.4, lerp(26.5, 25, k)), v3(-3.8, 1.1, 20.5), lerp(28, 24, k), t, 0.4);
      return { scene: s, post: { exposure: 0.95, bloom: 1.0, bloomThreshold: 0.7, warm: 0.4, contrast: 1.08, dof: { focus: 4.5, aperture: 0.004, maxblur: 0.01 } } };
    } },
  // 2 Gary, Indiana, 1958: snowy street, steel mill glowing on the horizon, crane down to the small house
  { a: 5.25, b: 10.8, run(t, l) {
      const G = SC.gary; const { s, snow, smoke, wc } = G; only(s, []); snow.userData.update(t); wc.draw(t, 0);
      smoke.forEach((sp) => { const ph = (t * 0.05 + sp.userData.ph) % 1; sp.position.set(sp.userData.x + ph * 25, 60 + ph * 40, -155); sp.material.opacity = 0.35 * Math.sin(ph * Math.PI); });
      const k = ease(l / 5.55);
      cam(v3(lerp(2, -1.5, k), lerp(14, 2.0, k), lerp(40, 20, k)), vlerp(v3(0, 6, -80), v3(-6.0, 1.8, 11.5), smooth(0.3, 1, k)), lerp(50, 34, k), t, 0.3);
      return { scene: s, post: { exposure: 1.0, bloom: 1.0, bloomThreshold: 0.7, warm: 0.5, contrast: 1.06 } };
    } },
  // 3 his father works at the mill: silhouette walks into the orange glow
  { a: 10.8, b: 12.2, run(t, l) {
      const G = SC.gary; const { s, snow } = G; only(s, [P.father]); snow.userData.update(t);
      walkTo(P.father, t, v3(0.8, 0, 8), v3(0.4, 0, 2), 10.8, 12.2, 0.75);
      cam(v3(1.2, 0.6, 13), v3(0.5, 1.6, -20), 30, t, 0.3);
      return { scene: s, post: { exposure: 1.1, bloom: 1.2, bloomThreshold: 0.6, warm: 0.6, contrast: 1.1 } };
    } },
  // 4 eight brothers and sisters: the warm window, shadows of children dancing behind the curtain
  { a: 12.2, b: 14.85, run(t, l) {
      const G = SC.gary; const { s, snow, wc } = G; only(s, []); snow.userData.update(t); wc.draw(t, 0);
      const k = ease(l / 2.65);
      cam(v3(lerp(-0.6, -2.0, k), lerp(2.0, 1.8, k), lerp(16.5, 14.0, k)), v3(-5.98, 1.7, 11.6), lerp(40, 34, k), t, 0.3);
      return { scene: s, post: { exposure: 1.0, bloom: 1.1, bloomThreshold: 0.65, warm: 0.5, dof: { focus: lerp(5, 3, k), aperture: 0.006, maxblur: 0.01 } } };
    } },
  // 5 at five he joins his brothers: Jackson 5 on a small stage, Michael in front (TEST SCENE CHILD)
  { a: 14.85, b: 18.9, run(t, l) { return clubShot(t, l, 4.05, 'early'); } },
  // 6 montage: talent shows / night clubs / rehearsals
  { a: 18.9, b: 19.9, run(t, l) { return clubShot(t, l + 1.2, 1.0, 'talent'); } },
  { a: 19.9, b: 20.85, run(t, l) { return clubShot(t, l, 0.95, 'club'); } },
  { a: 20.85, b: 22.3, run(t, l) { return clubShot(t, l, 1.45, 'rehearsal'); } },
  // 7 1969 – Motown signs them: vinyl macro
  { a: 22.3, b: 25.2, run(t, l) {
      const Pr = SC.props; const { s, turntable, rec, discs, grams } = Pr; only(s, []); turntable.visible = true; discs.visible = false; grams.visible = false;
      turntable.position.set(0, 0, 0); rec.rotation.y = -t * 3.5; const k = ease(l / 2.9);
      Pr.key.position.set(0.6, 1.6, 0.8); Pr.key.target.position.set(0, 0.08, 0);
      cam(v3(lerp(0.32, 0.2, k), lerp(0.16, 0.24, k), lerp(0.32, 0.4, k)), v3(-0.02, 0.09, 0), 34, t, 0.15);
      return { scene: s, post: { exposure: 1.0, bloom: 0.8, warm: 0.5, dof: { focus: 0.4, aperture: 0.03, maxblur: 0.012 } } };
    } },
  // 8 first four singles all hit number one: four gold records rise
  { a: 25.2, b: 27.9, run(t, l) {
      const Pr = SC.props; const { s, turntable, discs, grams, glints } = Pr; only(s, []); turntable.visible = false; discs.visible = true; grams.visible = false;
      discs.children.forEach((d, i) => { const k = smooth(0.1 + i * 0.3, 0.45 + i * 0.3, l); d.position.y = d.userData.y - (1 - k) * 0.6; d.rotation.y = (1 - k) * 1.2; d.visible = k > 0.01; });
      glints.forEach((g, i) => { if (i < 4) { const dp = discs.children[i].position; g.position.set(dp.x + 0.05, dp.y + 0.08, 0.05); g.material.opacity = Math.max(0, Math.sin(l * 3 + i * 1.4)) * 0.8; } else g.material.opacity = 0; });
      Pr.key.position.set(1.5, 3, 3); Pr.key.target.position.set(0, 0.3, 0);
      const k = ease(l / 2.7); cam(v3(lerp(-0.25, 0.25, k), 0.4, lerp(3.2, 2.9, k)), v3(0, 0.36, 0), 34, t, 0.2);
      return { scene: s, post: { exposure: 0.8, bloom: 0.7, warm: 0.4 } };
    }, after() { SC.props.glints.forEach((g) => { g.material.opacity = 0; }); } },
  // 9 Michael is just eleven: TV stage, the boy at the front mic, back view into the lights
  { a: 27.9, b: 29.8, run(t, l) { return clubShot(t, l, 1.9, 'tv'); } },
  // 10 1979 – Quincy Jones, Off the Wall: recording studio, through the glass into the booth
  { a: 29.8, b: 35.7, run(t, l) {
      const St = SC.studio; const { s, dust } = St; only(s, [P.y79]); St.drawConsole(t); dust.userData.update(t);
      at(P.y79, 0.05, 0, -4.55, 0); rest(P.y79); const bob = Math.sin(t * Math.PI * 2 * 1.9);
      P.y79.pose({ spine: [0.05 + bob * 0.02, Math.sin(t * 1.9) * 0.08, 0], neck: [0.08, 0, 0], head: [-0.05 + bob * 0.03, 0, 0], shR: [-0.6, 0, -0.25], elR: [-1.5, 0, 0], wrR: [0, 0, 0.5 + bob * 0.2], shL: [-0.35, 0, 0.3], elL: [-1.8, 0, 0], knL: [0.1 + Math.max(0, bob) * 0.1, 0, 0], knR: [0.1 + Math.max(0, -bob) * 0.1, 0, 0], dy: -0.01 });
      const k = ease(l / 5.9);
      if (l < 2.9) cam(v3(lerp(1.6, 0.6, k), lerp(1.5, 1.6, k), lerp(1.8, 0.2, k)), v3(0, 1.4, -4.5), 30, t, 0.3);
      else cam(v3(lerp(-1.3, -0.9, k), 1.45, lerp(0.9, 0.4, k)), v3(0.05, 1.5, -4.5), 32, t, 0.3);
      return { scene: s, post: { exposure: 1.0, bloom: 1.0, bloomThreshold: 0.7, warm: 0.7, contrast: 1.08, dof: { focus: l < 2.9 ? lerp(5, 4.7, k) : 5.1, aperture: 0.006, maxblur: 0.012 } } };
    } },
  // 11 Thriller: red jacket under the street lamp, fog, sharp dance hits
  { a: 35.7, b: 40.1, run(t, l) {
      const N = SC.street; const { s, flashes, rain } = N; only(s, [P.thr]); flashes.visible = false; rain.visible = false;
      at(P.thr, -2.2, 0, 0.6, 0.3); powerDance(P.thr, l * 1.0, 1);
      const k = ease(l / 4.4);
      cam(v3(lerp(-0.4, -1.2, k), lerp(0.45, 0.8, k), lerp(5.5, 3.6, k)), v3(-2.2, 1.0, 0.5), lerp(32, 36, k), t, 0.5);
      return { scene: s, post: { exposure: 1.05, bloom: 1.1, bloomThreshold: 0.65, teal: 1.3, contrast: 1.12, sat: 1.1, dof: { focus: lerp(6, 4, k), aperture: 0.004, maxblur: 0.01 } } };
    } },
  // 12 1983 – the moonwalk: dark glossy stage, single spotlight, side view, slow motion (TEST SCENE ADULT)
  { a: 40.1, b: 47.1, run(t, l) {
      const A = SC.arena; const { s, stage, work, spot, crew, dust, hat } = A; only(s, [P.mot]); crew.forEach((c) => { c.root.visible = false; }); hat.visible = false; dust.userData.update(t);
      ledDraw(stage, t, 'dark'); work.forEach((w) => w.userData.set(null, 0, 0));
      const sy = stage.userData.h; const slow = l < 2.2 ? 1 : 0.55; const lt = l < 2.2 ? l : 2.2 + (l - 2.2) * 0.55;
      const z = -11.5; const x = 1.6 - lt * 0.42; at(P.mot, x, sy, z, Math.PI / 2); moonwalk(P.mot, lt, 1);
      spot.userData.aim(v3(x + 1.2, sy + 9, z + 2), v3(x, sy, z)); spot.userData.set('#fff4e4', 160, 0.11);
      void slow;
      if (l < 2.2) cam(v3(x + 0.2, sy + 1.0, z + 5.6), v3(x, sy + 1.0, z), 36, t, 0.35);
      else if (l < 4.6) cam(v3(x + 0.5, sy + 0.22, z + 2.0), v3(x, sy + 0.12, z), 34, t, 0.25);
      else cam(v3(x - 1.6 + (l - 4.6) * 0.3, sy + 0.9, z + 4.2), v3(x, sy + 1.1, z), 40, t, 0.35);
      return { scene: s, post: { exposure: 1.0, bloom: 1.1, bloomThreshold: 0.65, contrast: 1.12, sat: 0.9, dof: { focus: l < 2.2 ? 5.6 : l < 4.6 ? 2.0 : 4.5, aperture: 0.004, maxblur: 0.01 } } };
    }, after() { SC.arena.crew.forEach((c) => { c.root.visible = true; }); SC.arena.spot.userData.set(null, 0, 0); } },
  // 13 eight Grammys in one night: eight golden gramophones
  { a: 47.1, b: 49.95, run(t, l) {
      const Pr = SC.props; const { s, turntable, discs, grams, glints } = Pr; only(s, []); turntable.visible = false; discs.visible = false; grams.visible = true;
      grams.children.forEach((g, i) => { const k = smooth(0.05 + i * 0.16, 0.3 + i * 0.16, l); g.scale.setScalar(Math.max(0.001, k)); g.rotation.y = t * 0.4 + i; });
      glints.forEach((g, i) => { const gp = grams.children[i].position; g.position.set(gp.x - 0.05, 0.36, gp.z + 0.08); g.material.opacity = Math.max(0, Math.sin(l * 3 + i * 1.1)) * 0.7; });
      Pr.key.position.set(1.5, 3, 3); Pr.key.target.position.set(0, 0.2, 0);
      const k = ease(l / 2.85); cam(v3(lerp(0.9, -0.6, k), lerp(1.0, 0.8, k), lerp(3.0, 2.6, k)), v3(0, 0.16, -0.15), 34, t, 0.2);
      return { scene: s, post: { exposure: 0.78, bloom: 0.7, warm: 0.35 } };
    }, after() { SC.props.glints.forEach((g) => { g.material.opacity = 0; }); } },
  // 14 Bad: world tour, huge crowd, red light, power dance
  { a: 49.95, b: 55.3, run(t, l) {
      const C = SC.concert; const { s, stage, crowd, key, back, flashes } = C; only(s, [P.bad]);
      const sy = stage.userData.h; at(P.bad, 0, sy, -18, 0); powerDance(P.bad, l * 1.05, 1);
      crowd.userData.update(t, 1.4, 0.6); flashes.userData.update(t, 1.2, 1.2); ledDraw(stage, t, 'bad'); beamsSweep(C, t, ['#ff2a2a', '#ffffff'], 200, 0.07);
      key.userData.aim(v3(0, 14, -27), v3(0, sy, -18)); key.userData.set('#ffe8e0', 260, 0.1); back.material.opacity = 0.35;
      const k = ease(l / 5.35);
      if (l < 2.7) cam(v3(lerp(-25, -10, k * 2), lerp(22, 14, k * 2), lerp(45, 30, k * 2)), v3(0, 3, -18), 40, t, 0.3);
      else cam(v3(lerp(4, 2.5, k), sy - 0.4, -8.5), v3(0, sy + 1.3, -18), 30, t, 0.6);
      return { scene: s, post: { exposure: 1.0, bloom: 1.2, bloomThreshold: 0.6, contrast: 1.1, sat: 1.1 } };
    } },
  // 15 fame has a price: paparazzi flashes, cameras everywhere
  { a: 55.3, b: 60.0, run(t, l) {
      const N = SC.street; const { s, flashes, rain } = N; only(s, [P.n90, ...P.paps]); flashes.visible = true; rain.visible = false; if (!N._sil) { N._restore = silhouette(P.n90, '#08080c'); N._sil = true; }
      const z = lerp(-6, -1.2, l / 4.7); at(P.n90, 0, 0, z, 0); rest(P.n90); P.n90.walk(t, 0.7, 0.8); P.n90.pose({ neck: [0.2, 0, 0], head: [0.1, 0, 0], shR: [-1.6, 0.4, -0.2], elR: [-1.9, 0, 0] });
      P.paps.forEach((p, i) => { const sd = i % 2 ? 1 : -1; at(p, sd * (1.1 + (i >> 1) * 0.5), 0, z + 1.4 - i * 0.45, sd > 0 ? -2.4 : 2.4); rest(p); p.pose({ shR: [-1.6, 0, -0.1], elR: [-1.3, 0, 0], shL: [-1.4, 0, 0.2], elL: [-1.6, 0, 0], neck: [0.1, 0, 0], spine: [0.15, 0, 0] }); });
      flashes.position.set(0, 1.6, z + 0.8); flashes.userData.update(t, 3.0, 0.6); flashes.children[flashes.children.length - 1].intensity *= 0.25;
      cam(v3(Math.sin(t * 1.3) * 0.3, 1.5, z + 4.6), v3(0, 1.4, z), 38, t, 1.6);
      return { scene: s, post: { exposure: 1.0, bloom: 1.2, bloomThreshold: 0.6, sat: 0.7, contrast: 1.15, flash: Math.max(0, Math.sin(t * 17)) > 0.97 ? 0.15 : 0 } };
    }, after() { const N = SC.street; N.flashes.visible = false; if (N._sil) { N._restore(); N._sil = false; } } },
  // 16 allegations: rainy night, news cameras outside; he is a small silhouette in the window light
  { a: 60.0, b: 65.2, run(t, l) {
      const N = SC.street; const { s, flashes, rain } = N; only(s, [...P.paps]); flashes.visible = true; rain.visible = true; rain.userData.update(t);
      P.paps.forEach((p, i) => { at(p, -1.6 + i * 0.8, 0, 2 + (i % 2) * 0.4, Math.PI); rest(p); p.pose({ shR: [-1.6, 0, -0.1], elR: [-1.3, 0, 0], shL: [-1.4, 0, 0.2], elL: [-1.6, 0, 0] }); });
      flashes.position.set(0, 1.8, 1.8); flashes.userData.update(t, 1.2, 0.5);
      const k = ease(l / 5.2); cam(v3(lerp(0.6, 0.2, k), 1.6, lerp(6.2, 5.0, k)), v3(0, 2.2, -10), 32, t, 0.4);
      return { scene: s, post: { exposure: 0.95, bloom: 1.0, bloomThreshold: 0.65, sat: 0.35, contrast: 1.1, teal: 1.2 } };
    }, after() { SC.street.flashes.visible = false; SC.street.rain.visible = false; } },
  // 17 2005: verdict – courthouse steps, overcast, press behind barriers
  { a: 65.2, b: 69.2, run(t, l) {
      const Cc = SC.court; const { s, crowdL, crowdR, flashes } = Cc; only(s, [P.n90, ...P.guards]); crowdL.userData.update(t, 0.5); crowdR.userData.update(t, 0.5); flashes.userData.update(t, 1.6, 1.0);
      const y = (z) => clamp01((-(z) + 0.2) / 6) * 2.4; const z0 = -5.3, z1 = 2.2; const zz = lerp(z0, z1, l / 4);
      at(P.n90, 0, y(zz), zz, 0); rest(P.n90); P.n90.walk(t, 0.55, 0.7);
      P.guards.forEach((g, i) => { const sd = i ? 1 : -1; at(g, sd * 0.9, y(zz - 0.6), zz - 0.6, 0); rest(g); g.walk(t + i * 0.3, 0.55, 0.7); });
      const k = ease(l / 4); cam(v3(lerp(6, 4, k), 1.4, lerp(14, 11, k)), v3(0, 2.0 + y(zz) * 0.5, zz), 38, t, 0.5);
      return { scene: s, post: { exposure: 1.0, bloom: 0.7, sat: 0.45, contrast: 1.05, teal: 0.8 } };
    } },
  // 18 2009: This Is It – rehearsal in the empty arena
  { a: 69.2, b: 73.8, run(t, l) {
      const A = SC.arena; const { s, stage, work, spot, dust, hat } = A; only(s, [P.late]); hat.visible = false; dust.userData.update(t);
      ledDraw(stage, t, 'tii'); const sy = stage.userData.h;
      work.forEach((w, i) => { w.userData.aim(v3(-9 + i * 6, 11, -9), v3(-5 + i * 3.3, sy, -12)); w.userData.set('#e8f0ff', 26, 0.04); });
      at(P.late, 0, sy, -11.5, 0); if (l < 2.3) powerDance(P.late, l * 0.9, 0.8); else { toeStand(P.late, smooth(2.3, 2.8, l), false); P.late.pose({ shL: [-2.8, 0, 0.3], elL: [0, 0, 0] }, smooth(2.3, 2.9, l)); }
      spot.userData.aim(v3(0, sy + 10, -6), v3(0, sy, -11.5)); spot.userData.set('#fff2dc', 90, 0.07);
      const k = ease(l / 4.6); cam(v3(lerp(-7, -4, k), lerp(5, 3.4, k), lerp(14, 6, k)), v3(0, sy + 1.2, -11.5), 38, t, 0.4);
      return { scene: s, post: { exposure: 1.0, bloom: 1.0, bloomThreshold: 0.7, sat: 0.85, contrast: 1.08 } };
    } },
  // 19 he never performs them – empty stage, his hat in a single spotlight
  { a: 73.8, b: 78.55, run(t, l) {
      const A = SC.arena; const { s, stage, work, spot, dust, hat } = A; only(s, []); dust.userData.update(t);
      ledDraw(stage, t, 'dark'); work.forEach((w) => w.userData.set(null, 0, 0)); const sy = stage.userData.h;
      if (!hat.children.length) { const h = X.hat.clone(); h.rotation.set(0.05, 0.6, 0.0); hat.add(h); const m = X.mic.clone(); m.position.set(0.5, 0, -0.4); hat.add(m); }
      hat.visible = true; hat.position.set(0, sy - 0.11, -11); spot.userData.aim(v3(0.5, sy + 9, -8), v3(0, sy, -11)); spot.userData.set('#fff2dc', lerp(320, 240, l / 4.75), 0.12);
      const k = ease(l / 4.75); cam(v3(lerp(0.8, 0.3, k), sy + lerp(1.4, 0.5, k), lerp(-5, -9.4, k)), v3(0, sy + 0.25, -11.2), 34, t, 0.2);
      return { scene: s, post: { exposure: 1.0, bloom: 1.0, bloomThreshold: 0.7, sat: 0.6, contrast: 1.1, dof: { focus: lerp(6.5, 1.9, k), aperture: 0.006, maxblur: 0.012 } } };
    }, after() { SC.arena.hat.visible = false; SC.arena.spot.userData.set(null, 0, 0); } },
  // 20 legacy: the icon as a silhouette in front of a wall of light, the crowd sings
  { a: 78.55, b: 93, run(t, l) {
      const C = SC.concert; const { s, stage, crowd, key, back, flashes, confetti } = C; only(s, [P.hookMJ]);
      const sy = stage.userData.h; at(P.hookMJ, 0, sy, -18, 0); toeStand(P.hookMJ, smooth(1.0, 1.8, l));
      crowd.userData.update(t, 1.0, 1); flashes.userData.update(t, 0.6, 1.0); ledDraw(stage, t, 'white'); beamsSweep(C, t, '#fff0d8', 90, 0.05, 0.5);
      key.userData.set(null, 0, 0); back.material.opacity = 0.9; confetti.visible = l > 6.5; confetti.userData.update(t);
      if (!C._sil) { C._restore = silhouette(P.hookMJ, '#020203'); C._sil = true; }
      const k = ease(clamp01(l / 7));
      cam(v3(lerp(-6, 0, k), lerp(1.8, 3.6, k), lerp(40, 4, k)), v3(0, sy + lerp(2.5, 1.3, k), -18), lerp(40, 30, k), t, 0.4);
      const fade = l > 13.4 ? 1 - smooth(13.4, 14.45, l) : 1;
      return { scene: s, post: { exposure: 1.0 - smooth(7.0, 9.0, l) * 0.35, bloom: 1.4, bloomThreshold: 0.55, contrast: 1.1, warm: 0.4, fade } };
    }, after() { const C = SC.concert; if (C._sil) { C._restore(); C._sil = false; } C.confetti.visible = false; } },
];

// Jackson 5 on stage: variants early (age 5), talent show, night club, TV (age 11)
function clubShot(t, l, len, mode) {
  const Cl = SC.club; const { s, stage, mics, spots, crowd, front } = Cl;
  const small = ['early', 'talent', 'rehearsal'].includes(mode); const kid = small ? P.kid5 : P.kid11; const bros = small ? P.brosSmall : P.bros; Cl.crowd.visible = mode !== 'rehearsal';
  only(s, [kid, ...bros]); const sy = stage.userData.h; crowd.userData.update(t, mode === 'tv' ? 1.2 : 0.6);
  const xs = [-2.4, -1.2, 1.2, 2.4];
  bros.forEach((b, i) => { at(b, xs[i], sy, -0.9, 0); groove(b, t, 0.9, 0); mics[i < 2 ? i : i + 1].position.set(xs[i], sy, -0.45); });
  at(kid, 0, sy, 0.4, 0); groove(kid, t, 1.15, 0); mics[2].position.set(0, sy, 0.85); kid.pose({ shR: [-1.4, 0, -0.1], elR: [-1.2, 0, 0] });
  const pal = { rehearsal: ['#f0f4ff', '#d8e0f0', '#f0f4ff'], early: ['#ffd8a8', '#ff6a3a', '#ffb050'], talent: ['#d0e0ff', '#5a7aff', '#a0c0ff'], club: ['#ff3a7a', '#a040ff', '#ffb050'], tv: ['#ffffff', '#ffd27a', '#ff7ab0'] }[mode];
  spots.forEach((sp, i) => { sp.userData.aim(v3((i - 1) * 3.2, 6.5, 2.5), v3((i - 1) * 1.2, sy, -0.2)); sp.userData.set(pal[i], mode === 'tv' ? 60 : 40, mode === 'tv' ? 0.07 : 0.1); });
  front.intensity = mode === 'tv' ? 30 : 14;
  const k = ease(l / len);
  if (mode === 'early') cam(v3(lerp(1.2, 0.2, k), lerp(2.3, 1.9, k), lerp(11.5, 8.2, k)), v3(0, sy + 0.75, -0.2), 30, t, 0.5);
  else if (mode === 'talent') cam(v3(-3.4, 2.0, 8.5), v3(-0.4, sy + 0.8, 0), 32, t, 0.6);
  else if (mode === 'rehearsal') cam(v3(lerp(-3.0, -2.4, k), 2.2, 7.5), v3(0, sy + 0.9, -0.3), 34, t, 0.6);
  else if (mode === 'club') cam(v3(3.2, 2.1, 8.8), v3(0.3, sy + 1.0, 0), 34, t, 0.8);
  else cam(v3(lerp(0.4, 0.1, k), sy + 1.25, lerp(-1.6, -2.4, k)), v3(0, sy + 0.9, 8), 40, t, 0.4); // behind the boy, into the lights
  return { scene: s, post: { exposure: mode === 'tv' ? 1.0 : 0.95, bloom: 1.2, bloomThreshold: 0.62, warm: mode === 'talent' ? -0.2 : 0.5, contrast: 1.08, dof: mode === 'tv' ? { focus: 1.4, aperture: 0.006, maxblur: 0.012 } : undefined } };
}

// ================================================================ text overlays
function overlays(ctx, t) {
  drawLowerThird(ctx, t, { a: 5.4, b: 10.6, top: '29 AUGUST 1958', bottom: 'GARY · INDIANA · USA' });
  drawLowerThird(ctx, t, { a: 15.0, b: 18.8, top: 'THE JACKSON 5', bottom: 'MICHAEL · AGE 5' });
  drawBigText(ctx, t, { a: 22.5, b: 25.0, text: '1969', sub: 'MOTOWN', size: 240, y: 520 });
  drawBigText(ctx, t, { a: 25.6, b: 27.8, text: '4 × #1', sub: 'FIRST FOUR SINGLES', size: 200, y: 520 });
  drawLowerThird(ctx, t, { a: 28.0, b: 29.7, top: 'AGE 11', bottom: 'THE JACKSON 5' });
  drawLowerThird(ctx, t, { a: 30.0, b: 35.5, top: '1979 · OFF THE WALL', bottom: 'PRODUCED BY QUINCY JONES' });
  drawLowerThird(ctx, t, { a: 36.0, b: 40.0, top: '1982 · THRILLER', bottom: 'BEST-SELLING ALBUM OF ALL TIME' });
  drawLowerThird(ctx, t, { a: 40.3, b: 46.9, top: '1983 · MOTOWN 25', bottom: 'THE FIRST MOONWALK ON TV' });
  drawBigText(ctx, t, { a: 47.3, b: 49.9, text: '8', sub: 'GRAMMYS IN ONE NIGHT · 1984', size: 340, y: 500 });
  drawBigText(ctx, t, { a: 50.1, b: 52.3, text: '5 × #1', sub: 'FROM ONE ALBUM · BAD', size: 190, y: 520 });
  drawBigText(ctx, t, { a: 52.5, b: 55.2, text: '4.4 M', sub: 'FANS · BAD WORLD TOUR', size: 210, y: 520 });
  drawLowerThird(ctx, t, { a: 60.2, b: 65.0, top: '1993 · 2003', bottom: 'ALLEGATIONS – HE DENIED THEM' });
  drawBigText(ctx, t, { a: 66.6, b: 69.1, text: 'NOT GUILTY', sub: 'ON ALL COUNTS · 13 JUNE 2005', size: 150, y: 520 });
  drawLowerThird(ctx, t, { a: 69.4, b: 73.7, top: 'MARCH 2009 · LONDON', bottom: '50 CONCERTS ANNOUNCED' });
  drawLowerThird(ctx, t, { a: 75.2, b: 78.4, top: '1958 – 2009', bottom: 'MICHAEL JOSEPH JACKSON' });
  finalTitle(ctx, t);
}
function finalTitle(ctx, t) {
  const a = 85.3; if (t < a) return; const k = smooth(a, a + 0.9, t); const cx = (SAFE.left + W - SAFE.right) / 2; const y = 760;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = k; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 40;
  ctx.font = '84px Bebas'; ctx.letterSpacing = '22px'; ctx.fillStyle = '#ffffff'; ctx.fillText('MICHAEL JACKSON', cx + 11, y - 130);
  ctx.letterSpacing = '0px'; const s = 1.12 - 0.12 * ease(k01(t, a, a + 1.4)); ctx.translate(cx, y + 20); ctx.scale(s, s);
  const gr = ctx.createLinearGradient(0, -90, 0, 90); gr.addColorStop(0, '#fff3c4'); gr.addColorStop(0.5, GOLD); gr.addColorStop(1, '#9c6a12');
  ctx.font = '170px Anton'; ctx.lineWidth = 12; ctx.strokeStyle = '#000'; ctx.strokeText('THE KING OF POP', 0, 0); ctx.shadowBlur = 0; ctx.fillStyle = gr; ctx.fillText('THE KING OF POP', 0, 0);
  ctx.restore();
  const b = smooth(89.2, 89.9, t); if (b <= 0) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.globalAlpha = b; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 20;
  ctx.font = '46px Bebas'; ctx.letterSpacing = '12px'; ctx.fillStyle = 'rgba(255,236,200,0.95)'; ctx.fillText('FROM ZERO TO LEGEND', cx + 6, y + 190);
  ctx.letterSpacing = '0px'; ctx.font = '800 50px Montserrat'; ctx.fillStyle = '#fff'; ctx.fillText('Who should be next?', cx, y + 330);
  ctx.font = '700 40px Montserrat'; ctx.fillStyle = GOLD; ctx.fillText('Comment below 👇', cx, y + 395); ctx.restore();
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
  if (!window.__noSubs) drawSubtitles(E.ctx, chunks, t);
  return E.out.toDataURL(type, 0.92);
}
export function renderCover() {
  window.__noSubs = true; renderFrame(83.5); window.__noSubs = false;
  const ctx = E.ctx; const cx = W / 2 - 30; ctx.save(); ctx.textAlign = 'center';
  ctx.font = '150px Anton'; ctx.lineWidth = 14; ctx.strokeStyle = '#000'; ctx.fillStyle = '#fff'; ctx.strokeText('FROM ZERO', cx, 360); ctx.fillText('FROM ZERO', cx, 360);
  ctx.fillStyle = GOLD; ctx.strokeText('TO LEGEND', cx, 520); ctx.fillText('TO LEGEND', cx, 520);
  ctx.font = '800 60px Montserrat'; ctx.fillStyle = '#fff'; ctx.lineWidth = 10; ctx.strokeText('MICHAEL JACKSON', cx, 1420); ctx.fillText('MICHAEL JACKSON', cx, 1420);
  ctx.restore(); return E.out.toDataURL('image/png');
}

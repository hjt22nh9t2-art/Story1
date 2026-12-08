// Folge 004 – „Milo and the Magic Egg“ (Neuauflage von Folge 001, nur Englisch) mit der Technik aus Folge 002/003:
// Lippensync aus der Tonspur, geglättete Posen, Nachschwingen der Haare, Bewegungsunschärfe, Kontaktschatten.
import * as THREE from 'three';
import { createEngine, W as WIDTH, H as HEIGHT } from '../src/engine.js';
import { createWorld, SPOTS } from '../src/world.js';
import { createMilo, DEFAULT_POSE } from '../src/milo.js';
import { createDragon } from '../src/dragon.js';
import { createEgg, createSneezeCloud, createButterfly } from '../src/props.js';
import { clamp, lerp, smooth, smoother, ramp, win, track, noise1, easeOutBack, easeOutCubic } from '../src/lib.js';
import { smoothPose, lag, lipsync } from '../src/anim.js';
import { face, blink } from '../src/expr.js';
import { createContactShadow } from '../src/bubble.js';

export const DURATION = 36.0;
let E, W, milo, dragon, egg, cloud, flies, shM, LINES = [], LS = {}, acc, actx, SNEEZE_AT = 26.12;
const EGG_HOME = new THREE.Vector3(0, 0, 0), M_END = new THREE.Vector3(0, 0, 0.36), M_START = new THREE.Vector3(1.75, 0, 1.6);
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();

export async function init() {
  const script = await (await fetch('/story_004/script.json')).json();
  const dur = await (await fetch('/story_004/audio/durations.json')).json();
  LS = await (await fetch('/story_004/audio/lipsync.json')).json();
  LINES = script.lines.map((l) => ({ ...l, end: l.at + dur[l.id] }));
  E = createEngine(); W = createWorld();
  milo = createMilo(); W.scene.add(milo.root);
  dragon = createDragon(); W.scene.add(dragon.root);
  egg = createEgg(); W.scene.add(egg.group);
  cloud = createSneezeCloud(); cloud.scale.setScalar(0.62); W.scene.add(cloud);
  shM = createContactShadow(0.32); W.scene.add(shM);
  acc = document.createElement('canvas'); acc.width = WIDTH; acc.height = HEIGHT; actx = acc.getContext('2d');
  flies = [createButterfly('#ff9ec4'), createButterfly('#8fd3ff')]; flies.forEach((f) => W.scene.add(f));
  // Nest aus Blättern unter dem Ei
  const leafM = new THREE.MeshStandardMaterial({ color: 0x4caf50, roughness: 0.7, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), leafM); l.scale.set(0.5, 1, 1); l.rotation.set(-Math.PI / 2 + 0.25, 0, i / 9 * Math.PI * 2); l.position.set(Math.cos(i * 0.7) * 0.07, 0.008, Math.sin(i * 0.7) * 0.07); W.scene.add(l); }
}

const BLINKS = [1.9, 4.4, 7.2, 9.0, 11.6, 13.2, 15.6, 18.0, 21.8, 24.6, 30.9, 33.6];
const MILO_FACE = [[0, 'joy'], [4.6, 'curious'], [8.0, 'happy'], [10.6, 'awe'], [13.4, 'careful'], [15.9, 'curious'], [16.45, 'startle'], [17.6, 'curious'], [20.0, 'awe'], [23.6, 'beam'], [26.1, 'squeeze'], [27.4, 'startle'], [28.3, 'laugh'], [31.0, 'beam']];

// ---------- Körperbewegungen (wiederverwendbare Bausteine) ----------
function addWalk(p, phase, amt) {
  const s = Math.sin(phase), c = Math.cos(phase);
  p.legL_fwd += 0.5 * s * amt; p.legR_fwd -= 0.5 * s * amt;
  p.kneeL += (0.08 + 0.65 * Math.max(0, c)) * amt; p.kneeR += (0.08 + 0.65 * Math.max(0, -c)) * amt;
  p.armL_fwd -= 0.45 * s * amt; p.armR_fwd += 0.45 * s * amt; p.elbowL += 0.25 * amt; p.elbowR += 0.25 * amt;
  p.hipsY += (0.022 * Math.cos(2 * phase) - 0.012) * amt; p.hipsZ += 0.05 * s * amt; p.spineZ -= 0.04 * s * amt; p.headZ += 0.03 * s * amt; p.spineX += 0.06 * amt;
}
function addHop(p, u, h = 0.2) {
  if (u < 0 || u > 1) return;
  if (u < 0.22) { const k = Math.sin(u / 0.22 * Math.PI); p.squash *= 1 - 0.13 * k; p.hipsY -= 0.07 * k; p.legL_fwd += 0.5 * k; p.legR_fwd += 0.5 * k; p.kneeL += 1.0 * k; p.kneeR += 1.0 * k; p.lean += 0.15 * k; p.armL_fwd -= 0.4 * k; p.armR_fwd -= 0.4 * k; }
  else if (u < 0.82) { const a = (u - 0.22) / 0.6, k = Math.sin(a * Math.PI); p.y += h * k; p.squash *= 1 + 0.09 * Math.sin(a * Math.PI * 0.5 + 0.2) * (1 - a); p.legL_fwd += 0.35 * k; p.legR_fwd += 0.1 * k; p.kneeL += 0.6 * k; p.kneeR += 0.3 * k; p.armL_raise += 1.6 * k; p.armR_raise += 1.6 * k; p.elbowL += 0.4 * k; p.elbowR += 0.4 * k; p.headX -= 0.12 * k; }
  else { const k = Math.sin((u - 0.82) / 0.18 * Math.PI); p.squash *= 1 - 0.1 * k; p.hipsY -= 0.05 * k; p.kneeL += 0.6 * k; p.kneeR += 0.6 * k; p.legL_fwd += 0.3 * k; p.legR_fwd += 0.3 * k; }
}
function addCrouch(p, k) { p.hipsY -= 0.17 * k; p.legL_fwd += 1.05 * k; p.legR_fwd += 1.05 * k; p.kneeL += 1.9 * k; p.kneeR += 1.9 * k; p.spineX += 0.55 * k; p.headX -= 0.35 * k; p.lean -= 0.15 * k; p.legL_out += 0.2 * k; p.legR_out += 0.2 * k; }
function addHold(p, k) { p.armL_fwd += 0.85 * k; p.armR_fwd += 0.85 * k; p.armL_raise -= 0.42 * k; p.armR_raise -= 0.42 * k; p.elbowL += 0.55 * k; p.elbowR += 0.55 * k; p.armL_twist -= 0.5 * k; p.armR_twist -= 0.5 * k; }
function addWave(p, t, k, side = 'R') { p[`arm${side}_raise`] += 2.5 * k; p[`arm${side}_fwd`] += 0.35 * k; p[`elbow${side}`] += (0.55 + 0.45 * Math.sin(t * 2 * Math.PI * 1.9)) * k; p[`arm${side}_twist`] += 0.3 * Math.sin(t * 2 * Math.PI * 1.9) * k; }
function addLaugh(p, t, k) { const b = Math.abs(Math.sin(t * Math.PI * 4.2)); p.hipsY += 0.012 * b * k; p.spineX -= (0.12 + 0.05 * b) * k; p.headX -= (0.22 + 0.06 * b) * k; p.armL_fwd += 0.55 * k; p.armR_fwd += 0.55 * k; p.elbowL += 1.3 * k; p.elbowR += 1.3 * k; p.armL_raise += 0.1 * k; p.armR_raise += 0.1 * k; p.squash *= 1 + 0.025 * b * k; }
function addBreath(p, t) { const b = Math.sin(t * 2 * Math.PI * 0.35); p.squash *= 1 + 0.006 * b; p.armL_raise += 0.02 * b; p.armR_raise += 0.02 * b; p.headX += 0.015 * Math.sin(t * 1.3); }

// ---------- Milo-Choreografie ----------
const HOPS = [-0.14, 0.62, 1.4, 2.35, 3.15]; const HOP_LEN = 0.72;
const WALK = [7.6, 10.5];
function walkProgress(t) { const u = clamp((t - WALK[0]) / (WALK[1] - WALK[0])); return u < 0.12 ? 0.5 * (u / 0.12) ** 2 * 0.24 : u > 0.88 ? 1 - 0.5 * ((1 - u) / 0.12) ** 2 * 0.24 : 0.12 + (u - 0.12) / 0.76 * 0.76; }
function miloRaw(t) {
  const p = { ...DEFAULT_POSE };
  // Position
  const hopPos = v1.set(lerp(2.05, M_START.x, smooth(t / 4.2)), 0, lerp(1.85, M_START.z, smooth(t / 4.2)));
  const w = walkProgress(t), path = v2.copy(M_START).lerp(M_END, w);
  const pos = t < WALK[0] ? hopPos : path; p.x = pos.x; p.z = pos.z;
  const walkDir = Math.atan2(M_END.x - M_START.x, M_END.z - M_START.z);
  p.rotY = track([[0, 0.45], [1.5, 0.2], [3.0, 0.6], [4.9, 0.45], [5.9, walkDir + 0.35], [7.6, walkDir], [10.4, walkDir], [11.0, -Math.PI], [15.0, -Math.PI], [15.8, 0], [36, 0]], t);
  // Bewegung
  for (const h of HOPS) addHop(p, (t - h) / HOP_LEN, 0.2);
  const walking = win(t, WALK[0], WALK[1], 0.25, 0.3);
  if (walking > 0) addWalk(p, (w * 2.12) / 0.5 * Math.PI * 2, walking);
  // Ei entdecken: Kopf dreht zuerst
  p.headY += track([[0, 0], [4.55, 0], [4.9, -0.75], [5.9, -0.3], [7.0, 0], [36, 0]], t);
  p.headZ += 0.12 * win(t, 5.9, 8.0, 0.3, 0.4);
  // Hocken, Ei aufheben, aufstehen
  const crouch = track([[0, 0], [11.0, 0], [11.8, 0.85], [13.1, 0.85], [13.5, 1.0], [14.05, 1.0], [14.85, 0], [36, 0]], t);
  addCrouch(p, crouch);
  const reach = track([[0, 0], [12.9, 0], [13.6, 1], [14.0, 1], [14.6, 0], [36, 0]], t);
  p.armL_fwd += 0.25 * reach; p.armR_fwd += 0.25 * reach; p.armL_raise -= 0.25 * reach; p.armR_raise -= 0.25 * reach; p.elbowL += 0.1 * reach; p.elbowR += 0.1 * reach;
  const hold = track([[0, 0], [14.0, 0], [14.7, 1], [29.4, 1], [29.9, 0], [36, 0]], t);
  addHold(p, hold);
  // Schreck
  const st = clamp(1 - Math.abs(t - 16.75) / 0.45) ** 0.7 * (t > 16.3 ? 1 : 0);
  p.lean -= 0.2 * st; p.spineX -= 0.18 * st; p.headX -= 0.12 * st; p.squash *= 1 + 0.05 * st; p.hipsY += 0.02 * st;
  // neugierig ran
  const lean = win(t, 17.6, 20.0, 0.5, 0.4); p.spineX += 0.16 * lean; p.headX += 0.18 * lean; p.headZ += 0.08 * lean;
  // Staunen beim Schlüpfen: ein kleiner Sprung zurück
  const sur = clamp(1 - Math.abs(t - 20.15) / 0.35); p.squash *= 1 + 0.06 * sur; p.spineX -= 0.12 * sur; p.headX -= 0.1 * sur;
  p.headX += 0.22 * win(t, 20.3, 24.0, 0.3, 0.4); // schaut auf den Drachen
  p.headX += 0.12 * win(t, 24.0, 26.0, 0.3, 0.2);
  // Nieser trifft Milo (zurückzucken)
  const fl = clamp(1 - Math.abs(t - 26.3) / 0.5); p.spineX -= 0.25 * fl; p.headX -= 0.2 * fl; p.lean -= 0.1 * fl;
  // Lachen, dann Winken
  const la = win(t, 28.4, 31.4, 0.35, 0.5); addLaugh(p, t, la);
  const wv = win(t, 31.0, 35.6, 0.5, 0.6); addWave(p, t, wv, 'R');
  p.armL_raise += 0.1 * wv; p.spineZ += 0.06 * wv; p.headZ -= 0.08 * wv; p.headX -= 0.05 * wv;
  addBreath(p, t);
  // Mimik + Blick
  Object.assign(p, face(MILO_FACE, t, DEFAULT_POSE));
  p.lid = Math.max(p.lid, blink(t, BLINKS));
  p.gazeX = track([[0, 0.15], [2, -0.2], [3.4, 0.25], [4.6, 0.2], [4.9, -0.8], [5.9, -0.5], [7.3, -0.2], [8, 0], [36, 0]], t);
  p.gazeY = track([[0, 0.25], [4.5, 0.2], [5, -0.1], [10.6, -0.45], [14.5, -0.3], [15.8, -0.5], [20.0, -0.4], [24.0, -0.55], [26.0, -0.4], [28.3, 0], [36, 0.05]], t);
  return p;
}

const miloPose = (t) => {
  const p = smoothPose(miloRaw, t);
  const ls = lipsync(LS, LINES, 'milo', t);
  if (ls.talking) { p.mouthOpen = Math.max(p.mouthOpen * 0.4, ls.open); p.mouthWide = lerp(p.mouthWide, ls.wide, 0.7); p.mouthSmile = Math.max(p.mouthSmile, 0.35); }
  p.hairX = lag(miloRaw, 'headX', t, { gain: 0.6 }) + lag(miloRaw, 'y', t, { gain: -1.5 }); p.hairZ = lag(miloRaw, 'headZ', t, { gain: 0.6 });
  return p;
};

// ---------- Drache ----------
const HATCH = 20.0;
function dragonPose(t, eggPos) {
  const q = {}; const k = clamp((t - HATCH) / 0.35);
  q.scale = 0.78 * (t < HATCH ? 0.0001 : easeOutBack(k, 2.2));
  const fly = smoother(clamp((t - 29.4) / 1.4));
  const hover = new THREE.Vector3(0.3, 1.06 + 0.04 * Math.sin(t * 4.2), 0.52);
  const seat = v1.copy(eggPos).add(v2.set(0, 0.035, 0));
  const pos = seat.clone().lerp(hover, fly); pos.y += Math.sin(fly * Math.PI) * 0.12;
  q.x = pos.x; q.y = pos.y; q.z = pos.z;
  q.rotY = lerp(0, -0.35, fly);
  q.squash = 1 + 0.15 * Math.sin(clamp((t - HATCH) / 0.5) * Math.PI) * (t > HATCH ? 1 : 0) - 0.12 * clamp(1 - Math.abs(t - 21.3) / 0.15);
  q.y += 0.03 * clamp(1 - Math.abs(t - 21.4) / 0.18);
  q.wing = fly > 0 ? Math.sin(t * 2 * Math.PI * 5) * 0.7 * clamp(fly * 4) : 0.15 * Math.sin(t * 3) * (t > 20.5 ? 1 : 0) + 0.6 * clamp(1 - Math.abs(t - 21.35) / 0.25);
  q.wingSpread = 0.35;
  q.tail = Math.sin(t * 3.1) * 0.6;
  // Kopf: umsehen, Piep, hochschauen, Hatschi
  q.headY = track([[0, 0], [20.4, 0], [20.6, 0.5], [20.85, -0.45], [21.1, 0], [36, 0]], t);
  const ah1 = clamp(1 - Math.abs(t - 25.25) / 0.28), ah2 = clamp(1 - Math.abs(t - 25.78) / 0.3), sn = clamp(1 - Math.abs(t - SNEEZE_AT) / 0.12);
  q.headX = track([[0, 0], [21.8, 0], [22.2, -0.45], [23.8, -0.45], [24.2, 0], [36, 0]], t) - 0.45 * ah1 - 0.7 * ah2 * (t < SNEEZE_AT ? 1 : 0) + 0.45 * sn;
  q.bodyX = -0.2 * ah2 * (t < SNEEZE_AT ? 1 : 0) + 0.25 * sn;
  q.nose = 1.2 * win(t, 24.2, 26.1, 0.1, 0.05) * (0.5 + 0.5 * Math.sin(t * 40));
  q.gazeY = track([[0, 0], [21.8, 0], [22.2, 0.6], [23.8, 0.6], [24.2, 0], [36, 0]], t);
  q.gazeX = q.headY * -0.5;
  q.lid = Math.max(blink(t, [20.6, 20.75, 23.0, 27.2, 30.5, 33.0]), 0.9 * win(t, 25.0, 26.3, 0.15, 0.08), 0.5 * win(t, 26.3, 27.0, 0.05, 0.3));
  q.wide = 0.35 + 0.5 * win(t, 20.2, 21.0, 0.05, 0.3);
  q.mouthOpen = Math.max(lipsync(LS, LINES, 'dragon', t).open, 0.35 * win(t, 27.0, 28.0, 0.2, 0.3), 0.3 * win(t, 30.0, 36, 0.4, 0.2));
  q.mouthSmile = t > 26.9 ? 1 : 0.6;
  q.wave = win(t, 31.2, 35.6, 0.4, 0.5) * (1.6 + 0.5 * Math.sin(t * 2 * Math.PI * 2.2));
  return q;
}

// ---------- Kamera ----------
const SHOTS = [
  { t: [0, 5.5], pos: [[0, [2.85, 0.6, 4.25]], [5.5, [2.55, 0.66, 3.85]]], look: [[0, [1.75, 0.62, 1.6]], [5.5, [1.4, 0.6, 1.3]]], fov: 44 },
  { t: [5.5, 7.7], pos: [[5.5, [0.9, 0.78, 0.72]], [7.7, [0.98, 0.74, 0.8]]], look: [[5.5, [1.7, 0.86, 1.58]], [7.7, [1.65, 0.8, 1.55]]], fov: 38 },
  { t: [7.7, 9.4], pos: [[7.7, [-0.45, 0.42, -0.4]], [9.4, [-0.4, 0.44, -0.3]]], look: [[7.7, [1.3, 0.62, 1.3]], [9.4, [0.85, 0.58, 1.0]]], fov: 40 },
  { t: [9.4, 12.2], pos: [[9.4, [-0.32, 0.17, -0.62]], [12.2, [-0.26, 0.2, -0.5]]], look: [[9.4, [0.02, 0.12, 0.08]], [12.2, [0.0, 0.2, 0.22]]], fov: 40 },
  { t: [12.2, 15.0], pos: [[12.2, [-0.42, 0.42, -0.98]], [15.0, [-0.46, 0.62, -1.08]]], look: [[12.2, [0.0, 0.42, 0.3]], [15.0, [0.0, 0.62, 0.3]]], fov: 42 },
  { t: [15.0, 19.6], pos: [[15.0, [0.12, 0.9, 1.95]], [19.6, [0.06, 0.9, 1.65]]], look: [[15.0, [0, 0.8, 0.36]], [19.6, [0, 0.82, 0.4]]], fov: 40 },
  { t: [19.6, 24.0], pos: [[19.6, [-0.1, 1.0, 1.9]], [24.0, [0.0, 1.0, 1.75]]], look: [[19.6, [0, 0.82, 0.45]], [24.0, [0, 0.82, 0.45]]], fov: 42 },
  { t: [24.0, 28.4], pos: [[24.0, [0.12, 0.98, 1.8]], [28.4, [0.08, 0.98, 1.7]]], look: [[24.0, [0, 0.82, 0.5]], [28.4, [0, 0.82, 0.5]]], fov: 42 },
  { t: [28.4, 36.0], pos: [[28.4, [0.3, 0.9, 2.0]], [31, [0.32, 0.92, 2.1]], [36.0, [0.38, 0.98, 2.4]]], look: [[28.4, [0.08, 0.82, 0.4]], [36.0, [0.1, 0.84, 0.4]]], fov: 42 },
];
function camera(t) {
  const s = SHOTS.find((x) => t >= x.t[0] && t < x.t[1]) || SHOTS[SHOTS.length - 1];
  const p = track(s.pos, t, smooth), l = track(s.look, t, smooth);
  const hx = noise1(t * 0.6, 1) * 0.008, hy = noise1(t * 0.5, 2) * 0.006;
  E.camera.position.set(p[0] + hx, p[1] + hy, p[2]); E.camera.lookAt(l[0], l[1], l[2]);
  E.camera.fov = s.fov; E.camera.near = 0.02; E.camera.updateProjectionMatrix();
}

// ---------- Frame ----------
function update(t) {
  W.uTime.value = t;
  milo.applyPose(miloPose(t)); milo.root.updateMatrixWorld(true);
  const hl = milo.arms.L.hand.getWorldPosition(new THREE.Vector3()), hr = milo.arms.R.hand.getWorldPosition(new THREE.Vector3());
  const hands = hl.add(hr).multiplyScalar(0.5);
  // Ei: liegt, wird gegriffen, gehalten; fällt am Ende ins Gras
  const att = smooth((t - 13.85) / 0.25), eggPos = EGG_HOME.clone().lerp(hands.clone().add(new THREE.Vector3(0, -0.035, 0.0)), att);
  const drop = clamp((t - 29.45) / 0.5);
  if (t > 29.45) { const from = hands.clone().add(new THREE.Vector3(0, -0.035, 0)); const ground = new THREE.Vector3(0.18, 0, 0.62); eggPos.copy(from).lerp(ground, drop); eggPos.y = lerp(from.y, 0, drop * drop) + Math.sin(clamp((t - 29.95) / 0.3) * Math.PI) * 0.03; }
  egg.group.position.copy(eggPos);
  const wob = win(t, 15.9, 19.9, 0.1, 0.1) * (0.12 * Math.sin(t * 38) * (0.5 + 0.5 * Math.sin(t * 5.1)) + 0.05 * Math.sin(t * 61));
  egg.group.rotation.set(t > 29.45 ? 1.2 * drop : wob * 0.6, milo.root.rotation.y * att, t > 29.45 ? 0.5 * drop : wob);
  const glow = 0.35 + 0.15 * Math.sin(t * 3) + 0.9 * ramp(t, 15.6, 16.2) + 0.5 * ramp(t, 18.3, 19.8) + 0.9 * clamp(1 - Math.abs(t - 4.6) / 0.5) - (t > HATCH ? 3 * ramp(t, HATCH, HATCH + 0.8) : 0);
  egg.group.userData.set({ glow: clamp(glow, 0, 0.7), crack: ramp(t, 18.4, 19.7), t, sparkle: t < 24 ? 1 : 0 });
  // Deckel fliegt hoch und landet als Hütchen auf dem Drachen
  const dq = dragonPose(t, eggPos); dragon.applyPose(dq); dragon.root.updateMatrixWorld(true);
    if (t < HATCH) { egg.topG.position.set(0, egg.splitY, 0); egg.topG.rotation.set(0, 0, 0); if (egg.topG.parent !== egg.group) egg.group.add(egg.topG); }
  else {
    if (egg.topG.parent !== W.scene) W.scene.add(egg.topG);
    const f = clamp((t - HATCH) / 0.9), start = egg.group.localToWorld(new THREE.Vector3(0, egg.splitY, 0));
    const land = new THREE.Vector3(-0.42, 0.012, 0.5), pos = start.clone().lerp(land, f); pos.y = lerp(start.y, land.y, f * f) + Math.sin(f * Math.PI) * 0.45;
    egg.topG.position.copy(pos); egg.topG.rotation.set(f * Math.PI * 3.0 + (f >= 1 ? 0 : 0), 0, f * 0.9);
    if (f >= 1) egg.topG.rotation.set(Math.PI * 0.55, 0.4, 0.2);
  }
  // Niesswolke Richtung Kamera
  const nose = dragon.nostrils[0].getWorldPosition(new THREE.Vector3());
  if (t >= SNEEZE_AT) { if (!cloud.userData.origin) cloud.userData.origin = nose.clone(); cloud.position.copy(cloud.userData.origin); } else { cloud.userData.origin = null; }
  cloud.userData.set(t - SNEEZE_AT, new THREE.Vector3(0.35, 0.85, 0.3).normalize());
  // Schmetterlinge
  flies.forEach((f, i) => { const a = t * (0.9 + i * 0.3) + i * 2; f.position.set(1.85 + Math.cos(a) * (0.5 + i * 0.3), 0.75 + 0.2 * Math.sin(a * 2.3) + i * 0.15, 1.7 + Math.sin(a) * 0.4); f.rotation.y = -a; f.userData.flap(t + i); });
  const mp = milo.root.position; shM.position.set(mp.x, 0.008, mp.z); const hsM = 1 / (1 + mp.y * 4); shM.scale.setScalar(hsM); shM.material.opacity = hsM;
  camera(t);
}

function renderOnce(t) {
  update(t);
  const fade = Math.min(ramp(t, 0, 0.25) * 0.7 + 0.3, 1 - ramp(t, 35.3, 36.0));
  const flash = 0.35 * clamp(1 - Math.abs(t - (HATCH + 0.05)) / 0.18);
  E.render(W.scene, { fade, flash, bloom: 0.28 + 0.15 * clamp(1 - Math.abs(t - HATCH) / 0.5) });
}
// Bewegungsunschärfe: zwei Teilbilder (Verschluss 180°) gemittelt
export function renderFrame(t, type = 'image/jpeg') {
  const dt = 1 / 120;
  renderOnce(t - dt / 2); actx.globalAlpha = 1; actx.drawImage(E.canvas, 0, 0);
  renderOnce(t + dt / 2); actx.globalAlpha = 0.5; actx.drawImage(E.canvas, 0, 0);
  return acc.toDataURL(type, 0.93);
}

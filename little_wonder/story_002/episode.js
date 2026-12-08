// Folge 002 – „Milo and the Super Bubble“ (nur Englisch). Neu gegenüber Folge 001:
// Lippensynchronität aus der Tonspur, Bewegungsunschärfe (2 Teilbilder), geglättete Posen, Nachschwingen
// (Haare, Ohren, Schwanz), Finger, Kontaktschatten, ruhigere Kameraführung mit sauberem Bildausschnitt.
import * as THREE from 'three';
import { createEngine, W as WIDTH, H as HEIGHT } from '../src/engine.js';
import { createWorld } from '../src/world.js';
import { createMilo, DEFAULT_POSE } from '../src/milo.js';
import { createPip, PIP_POSE } from '../src/pip.js';
import { bubbleMaterial, createBubble, createWand, createContactShadow } from '../src/bubble.js';
import { radialTexture } from '../src/props.js';
import { clamp, lerp, smooth, smoother, ramp, win, track, noise1, easeOutBack, rng } from '../src/lib.js';
import { smoothPose, lag, lipsync } from '../src/anim.js';
import { face, blink } from '../src/expr.js';

export const DURATION = 36.0;
let E, WD, milo, pip, bubble, bMat, tiny, wand, shM, shP, popFx, airFx, LINES = [], LS = {}, acc, actx;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M0 = V(-0.22, 0, 0.5), J = V(0.42, 0, 0.36), P0 = V(0.42, 0, 0.8), L = V(0.12, 0, 0.74), WG = V(0.0, 0.012, 0.9);

export async function init() {
  const sc = await (await fetch('/story_002/script.json')).json();
  const du = await (await fetch('/story_002/audio/durations.json')).json();
  LS = await (await fetch('/story_002/audio/lipsync.json')).json();
  LINES = sc.lines.map((l) => ({ ...l, end: l.at + du[l.id] }));
  E = createEngine(); WD = createWorld();
  milo = createMilo(); pip = createPip(); WD.scene.add(milo.root, pip.root);
  bMat = bubbleMaterial(); bubble = createBubble(bMat); tiny = createBubble(bMat); WD.scene.add(bubble, tiny);
  wand = createWand(); WD.scene.add(wand);
  shM = createContactShadow(0.32); shP = createContactShadow(0.22); WD.scene.add(shM, shP);
  // Platz-Effekt: Tröpfchen + Funkeln
  const tex = radialTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)'); popFx = new THREE.Group(); const r = rng(77);
  for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, color: new THREE.Color().setHSL(r(), 0.8, 0.8) })); s.userData.dir = V(r() - 0.5, r() - 0.3, r() - 0.5).normalize(); s.userData.sp = 0.4 + r() * 0.6; popFx.add(s); }
  WD.scene.add(popFx);
  airFx = new THREE.Group(); for (let i = 0; i < 18; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, color: 0xdff6ff })); s.userData.ph = r(); airFx.add(s); } WD.scene.add(airFx);
  acc = document.createElement('canvas'); acc.width = WIDTH; acc.height = HEIGHT; actx = acc.getContext('2d');
}

// ---------------- Bubble-Bahn ----------------
const GROW = [0.15, 3.3], DETACH = 3.35, ENGULF = [8.4, 9.3], RISE = [9.5, 16.0], BLOW = [21.5, 24.5], POP = 24.75;
function bubbleRadius(t) { return t < GROW[0] ? 0.05 : t < DETACH ? lerp(0.05, 0.3, smoother((t - GROW[0]) / (GROW[1] - GROW[0]))) : 0.3; }
const HOVER = (t) => V(0.95 + 0.05 * Math.sin(t * 0.9), 1.7 + 0.04 * Math.sin(t * 1.7), 0.78 + 0.04 * Math.cos(t * 1.1));
function bubbleCenter(t, ringPos, face) {
  const r = bubbleRadius(t);
  if (t < DETACH) return ringPos.clone().add(V(face.x * 0.7 + 0.45, 0.25, face.z * 0.7).normalize().multiplyScalar(r * 0.98));
  const start = bubbleCenter(DETACH - 0.001, ringPos, face);
  const drift = (u) => V(lerp(start.x, 0.48, u) + 0.04 * Math.sin(u * 9), lerp(start.y, 0.92, u) + 0.05 * Math.sin(u * 7), lerp(start.z, 0.78, u));
  if (t < ENGULF[0]) {
    let p = drift(smooth((t - DETACH) / (ENGULF[0] - DETACH)));
    p.y += 0.12 * win(t, 6.0, 7.2, 0.4, 0.6); // steigt beim Sprung weg
    return p;
  }
  const pipC = V(P0.x, 0.3, P0.z + 0.02);
  if (t < RISE[0]) return drift(1).lerp(pipC, smoother((t - ENGULF[0]) / (ENGULF[1] - ENGULF[0])));
  if (t < BLOW[0]) { const u = smoother((t - RISE[0]) / (RISE[1] - RISE[0])); const h = HOVER(t); return pipC.clone().lerp(h, u).add(V(0.05 * Math.sin(t * 2.1) * (1 - u), 0, 0)); }
  const u = smoother((t - BLOW[0]) / (BLOW[1] - BLOW[0])); const end = V(J.x + 0.08, 1.1, J.z + 0.22);
  const p = HOVER(BLOW[0]).lerp(end, u); p.y += 0.06 * Math.sin(u * Math.PI); return p;
}

// ---------------- Milo ----------------
const MFACE = [[0, 'blow'], [3.4, 'joy'], [5.85, 'worried'], [6.9, 'beam'], [8.2, 'awe'], [9.4, 'startle'], [10.2, 'worried'], [13.2, 'awe'], [16.4, 'worried'], [18.5, 'think'], [19.35, 'idea'], [20.4, 'inhale'], [21.4, 'blow'], [23.8, 'awe'], [24.8, 'joy'], [26.7, 'bliss'], [27.9, 'happy'], [30.2, 'curious'], [30.75, 'startle'], [30.95, 'laugh'], [33.2, 'beam']];
const MBLINK = [2.6, 5.2, 8.0, 12.2, 14.6, 17.9, 20.0, 25.4, 29.0, 33.9, 35.2];
function addHop(p, u, h) { if (u < 0 || u > 1) return; if (u < 0.25) { const k = Math.sin(u / 0.25 * Math.PI); p.squash *= 1 - 0.12 * k; p.hipsY -= 0.07 * k; p.kneeL += k; p.kneeR += k; p.legL_fwd += 0.5 * k; p.legR_fwd += 0.5 * k; } else if (u < 0.8) { const k = Math.sin((u - 0.25) / 0.55 * Math.PI); p.y += h * k; p.squash *= 1 + 0.07 * k; } else { const k = Math.sin((u - 0.8) / 0.2 * Math.PI); p.squash *= 1 - 0.1 * k; p.hipsY -= 0.05 * k; p.kneeL += 0.6 * k; p.kneeR += 0.6 * k; p.legL_fwd += 0.3 * k; p.legR_fwd += 0.3 * k; } }
function addWalk(p, ph, a) { const s = Math.sin(ph), c = Math.cos(ph); p.legL_fwd += 0.5 * s * a; p.legR_fwd -= 0.5 * s * a; p.kneeL += (0.08 + 0.65 * Math.max(0, c)) * a; p.kneeR += (0.08 + 0.65 * Math.max(0, -c)) * a; p.armL_fwd -= 0.4 * s * a; p.armR_fwd += 0.4 * s * a; p.hipsY += (0.022 * Math.cos(2 * ph) - 0.012) * a; p.hipsZ += 0.05 * s * a; p.spineX += 0.08 * a; }
function miloRaw(t) {
  const p = { ...DEFAULT_POSE };
  const walk = smoother((t - 14.9) / 1.5), pos = M0.clone().lerp(J, walk); p.x = pos.x; p.z = pos.z;
  p.rotY = track([[0, 0.35], [3.4, 0.35], [4.2, 0.6], [9.0, 0.6], [10.0, 0.3], [14.6, 0.3], [15.0, 1.75], [16.2, 1.75], [16.6, 0.9], [23.6, 0.9], [24.2, 0.35], [28.2, 0.35], [28.8, -0.67], [32.2, -0.67], [32.9, 0.0], [36, 0]], t);
  addWalk(p, walk * 1.3 / 0.5 * Math.PI * 2, win(t, 14.9, 16.4, 0.2, 0.3));
  // Pusten am Anfang: linke Hand mit Ring vor dem Mund
  const bl = win(t, -1, 3.6, 0.1, 0.5); p.armL_fwd += 1.45 * bl; p.armL_raise += -0.25 * bl; p.elbowL += 1.75 * bl; p.gripL = 0.3 + 0.7 * win(t, -1, 10.3, 0.1, 0.1); p.armL_twist += 0.4 * bl; p.headY += 0.18 * bl; p.headX -= 0.05 * bl;
  // Zeigen auf die Blase beim Reden
  const pt = win(t, 3.5, 5.6, 0.3, 0.4); p.armR_raise += 1.1 * pt; p.armR_fwd += 0.9 * pt; p.elbowR += 0.2 * pt; p.gripR = 0.3 + 0.6 * pt; p.headY += 0.35 * pt;
  // „Pip, careful!“ – Hände nach vorn
  const cf = win(t, 5.85, 6.9, 0.15, 0.3); p.armL_fwd += 0.9 * cf; p.armR_fwd += 0.9 * cf; p.armL_raise += 0.4 * cf; p.armR_raise += 0.4 * cf; p.spineX += 0.15 * cf;
  // kichern über den Purzelbaum: Hände vor den Mund
  const gg = win(t, 6.9, 8.2, 0.25, 0.35); p.armL_fwd += 1.2 * gg; p.armR_fwd += 1.2 * gg; p.elbowL += 2.0 * gg; p.elbowR += 2.0 * gg; p.armL_raise -= 0.35 * gg; p.armR_raise -= 0.35 * gg; p.spineX += 0.1 * gg + 0.03 * Math.sin(t * 25) * gg;
  // Schreck + Hände an die Wangen
  const ch = win(t, 10.25, 13.3, 0.25, 0.5); p.armL_fwd += 0.75 * ch; p.armR_fwd += 0.75 * ch; p.elbowL += 2.3 * ch; p.elbowR += 2.3 * ch; p.armL_raise += 0.55 * ch; p.armR_raise += 0.55 * ch; p.headZ += 0.08 * Math.sin(t * 6) * ch;
  // nach oben schauen
  p.headX -= 0.45 * win(t, 9.4, 13.0, 0.5, 0.5) + 0.55 * win(t, 13.0, 18.4, 0.5, 0.5) + 0.5 * win(t, 21.2, 24.6, 0.4, 0.3);
  // hochspringen und greifen
  for (const h of [16.55, 17.45]) addHop(p, (t - h) / 0.75, 0.2);
  const rc = win(t, 16.4, 18.4, 0.25, 0.4); p.armL_raise += 2.7 * rc; p.armR_raise += 2.7 * rc; p.armL_fwd += 0.3 * rc; p.armR_fwd += 0.3 * rc; p.gripL = Math.max(p.gripL, rc); p.gripR = Math.max(p.gripR, rc);
  // Nachdenken (Hand am Kinn) → Idee (Finger hoch)
  const th = win(t, 18.5, 19.4, 0.2, 0.15); p.armR_fwd += 1.25 * th; p.armR_raise -= 0.25 * th; p.elbowR += 2.15 * th; p.headZ += 0.15 * th; p.gazeX = -0.4 * th;
  const id = win(t, 19.35, 20.3, 0.12, 0.3); p.armR_raise += 1.9 * id; p.armR_fwd += 0.4 * id; p.elbowR += 0.5 * id; p.gripR = Math.max(p.gripR * (1 - id), 0.8 * id); p.squash *= 1 + 0.04 * id;
  // Einatmen → Pusten
  const inh = win(t, 20.4, 21.4, 0.5, 0.15); p.squash *= 1 + 0.05 * inh; p.spineX -= 0.12 * inh; p.armL_raise += 0.3 * inh; p.armR_raise += 0.3 * inh;
  const bw = win(t, 21.4, 23.8, 0.12, 0.3); p.spineX -= 0.08 * bw; p.lean -= 0.06 * bw; p.squash *= 1 - 0.03 * bw;
  // Fangen + Halten + Kuscheln
  const up = win(t, 23.9, 24.9, 0.3, 0.1); p.armL_raise += 0.6 * up; p.armR_raise += 0.6 * up; p.armL_fwd += 1.7 * up; p.armR_fwd += 1.7 * up;
  const hold = win(t, 24.75, 28.3, 0.25, 0.4); p.armL_fwd += 0.95 * hold; p.armR_fwd += 0.95 * hold; p.armL_raise -= 0.4 * hold; p.armR_raise -= 0.4 * hold; p.elbowL += 0.9 * hold; p.elbowR += 0.9 * hold; p.gripL = Math.max(p.gripL, 0.6 * hold); p.gripR = Math.max(p.gripR, 0.6 * hold);
  const land = clamp(1 - Math.abs(t - 25.05) / 0.25); p.hipsY -= 0.05 * land; p.kneeL += 0.4 * land; p.kneeR += 0.4 * land; p.legL_fwd += 0.2 * land; p.legR_fwd += 0.2 * land; p.spineX += 0.1 * land;
  const hug = win(t, 26.6, 27.9, 0.3, 0.3); p.headX += 0.28 * hug; p.headZ -= 0.22 * hug; p.spineZ -= 0.05 * hug; p.headY -= 0.15 * hug;
  // Pip zuschauen (Hände auf den Knien) → Lachen → Winken
  const kn = win(t, 28.6, 30.6, 0.4, 0.3); p.spineX += 0.35 * kn; p.armL_fwd += 0.7 * kn; p.armR_fwd += 0.7 * kn; p.kneeL += 0.25 * kn; p.kneeR += 0.25 * kn; p.legL_fwd += 0.12 * kn; p.legR_fwd += 0.12 * kn; p.hipsY -= 0.02 * kn; p.headX -= 0.15 * kn;
  const fl = clamp(1 - Math.abs(t - 30.82) / 0.2); p.headX -= 0.2 * fl; p.spineX -= 0.15 * fl;
  const la = win(t, 30.95, 33.2, 0.25, 0.4), b = Math.abs(Math.sin(t * Math.PI * 4.2)); p.spineX -= (0.12 + 0.05 * b) * la; p.headX -= (0.2 + 0.06 * b) * la; p.armL_fwd += 0.55 * la; p.armR_fwd += 0.55 * la; p.elbowL += 1.3 * la; p.elbowR += 1.3 * la; p.hipsY += 0.012 * b * la;
  const wv = win(t, 33.3, 35.7, 0.4, 0.5); p.armR_raise += 2.5 * wv; p.armR_fwd += 0.35 * wv; p.elbowR += (0.55 + 0.45 * Math.sin(t * 2 * Math.PI * 1.9)) * wv; p.armR_twist += 0.3 * Math.sin(t * 2 * Math.PI * 1.9) * wv; p.gripR *= 1 - wv; p.spineZ += 0.05 * wv;
  // Atmen + Gewichtsverlagerung
  p.squash *= 1 + 0.007 * Math.sin(t * 2.2); p.hipsZ += 0.025 * noise1(t * 0.4, 4); p.spineZ -= 0.02 * noise1(t * 0.4, 4); p.headZ += 0.03 * noise1(t * 0.5, 7); p.headY += 0.05 * noise1(t * 0.3, 9);
  Object.assign(p, face(MFACE, t, DEFAULT_POSE));
  p.lid = Math.max(p.lid, blink(t, MBLINK));
  p.gazeY = track([[0, 0], [9.3, 0], [9.8, 0.5], [18.4, 0.5], [18.6, 0.3], [20.4, 0.5], [24.5, 0.5], [25.0, -0.4], [27, -0.4], [28.6, -0.5], [30.2, -0.3], [30.7, -0.6], [31, 0], [36, 0]], t);
  p.gazeX = (p.gazeX || 0) + track([[0, 0.3], [3.4, 0.3], [4, 0.5], [9, 0.5], [9.5, 0.2], [36, 0]], t);
  return p;
}
const miloPose = (t) => {
  const p = smoothPose(miloRaw, t);
  const ls = lipsync(LS, LINES, 'milo', t);
  if (ls.talking) { p.mouthOpen = Math.max(p.mouthOpen * 0.4, ls.open); p.mouthWide = lerp(p.mouthWide, ls.wide, 0.7); p.mouthSmile = Math.max(p.mouthSmile, 0.35); }
  p.hairX = lag(miloRaw, 'headX', t, { gain: 0.6 }) + lag(miloRaw, 'y', t, { gain: -1.5 }); p.hairZ = lag(miloRaw, 'headZ', t, { gain: 0.6 });
  return p;
};

// ---------------- Pip ----------------
const PFACE = [[0, 'curious'], [2.6, 'joy'], [6.0, 'idea'], [6.85, 'startle'], [7.7, 'think'], [8.6, 'awe'], [9.5, 'startle'], [11.5, 'worried'], [16.0, 'worried'], [24.75, 'startle'], [25.2, 'joy'], [26.7, 'bliss'], [28.0, 'happy'], [29.3, 'blow'], [30.3, 'curious'], [30.85, 'laugh'], [33.0, 'joy']];
function pipRaw(t) {
  const q = { ...PIP_POSE, browUp: 0, browTilt: 0 };
  let pos = P0.clone(); q.rotY = -1.0;
  q.sit = win(t, -1, 4.0, 0.1, 0.4);
  q.tailWag = Math.sin(t * 13) * (0.35 + 0.9 * win(t, 2.6, 6.0, 0.3, 0.3) + 0.9 * win(t, 25.2, 28.0, 0.3, 0.3) + 0.9 * win(t, 30.9, 36, 0.3, 0.1));
  q.earL = 0.25 * win(t, 2.4, 6.0, 0.2, 0.4); q.earR = q.earL;
  // hüpfen unter der Blase
  for (const h of [4.2, 4.75, 5.3]) { const u = (t - h) / 0.5; if (u > 0 && u < 1) { const k = Math.sin(u * Math.PI); q.y += 0.09 * k; q.squash *= 1 + 0.12 * k - 0.15 * Math.max(0, Math.sin(u * Math.PI * 2 + Math.PI)) ; q.fl += 0.6 * k; q.fr += 0.6 * k; q.bl -= 0.5 * k; q.br -= 0.5 * k; } }
  q.headX -= 0.6 * win(t, 3.8, 6.4, 0.3, 0.3); q.rotY = track([[0, -1.0], [3.6, -1.0], [4.0, -0.2], [6.0, -0.2], [6.2, 0.2], [36, 0.2]], t);
  // großer Sprung → Salto rückwärts auf den Rücken → aufrappeln
  const ju = (t - 6.15) / 0.7; if (ju > 0 && ju < 1) { const k = Math.sin(ju * Math.PI); q.y += 0.32 * k; q.fl += 1.0 * k; q.fr += 1.0 * k; q.bl -= 0.8 * k; q.br -= 0.8 * k; q.squash *= 1 + 0.15 * k; }
  const flip = track([[0, 0], [6.15, 0], [6.5, 0.6], [6.85, Math.PI * 1.15], [7.3, Math.PI * 1.0], [7.7, Math.PI * 2], [36, Math.PI * 2]], t) % (Math.PI * 2);
  q.bodyX -= flip; q.y += 0.16 * (1 - Math.cos(flip));
  q.headZ += 0.35 * Math.sin(t * 18) * win(t, 7.7, 8.4, 0.1, 0.2); // Kopf schütteln (benommen)
  q.legsWave = 0;
  // in der Blase: zusammengerollt, strampeln
  const inB = t >= ENGULF[1] && t < POP;
  if (inB) { const k = win(t, ENGULF[1], POP, 0.3, 0.05); q.tuck = 0.45 * k; const pd = Math.sin(t * 14) * k; q.fl += 0.6 * pd; q.fr -= 0.6 * pd; q.bl -= 0.5 * pd; q.br += 0.5 * pd; q.earL += 0.4 * Math.sin(t * 9) * k; q.earR += 0.4 * Math.sin(t * 9 + 1) * k; q.headX -= 0.3 * win(t, 10, 15, 0.5, 0.5); q.rotY = lerp(0.2, 0.2 + 0.6 * Math.sin(t * 0.8), k); }
  // fallen + in den Armen
  q.tuck += 0.3 * win(t, POP, 25.3, 0.05, 0.2);
  const ha = win(t, 25.0, 28.2, 0.2, 0.2); q.headX -= 0.6 * win(t, 26.6, 27.8, 0.3, 0.3); q.headY -= 0.85 * win(t, 26.6, 27.8, 0.3, 0.3); q.bodyX -= 0.25 * win(t, 26.5, 27.9, 0.3, 0.3); q.tongue = win(t, 26.75, 27.6, 0.12, 0.15) * (0.6 + 0.4 * Math.sin(t * 22)); q.headZ += 0.25 * win(t, 26.6, 27.8, 0.3, 0.3);
  // runterhüpfen → Stab aufheben → sitzen + pusten
  const dn = (t - 28.2) / 0.55; if (dn > 0 && dn < 1) { q.squash *= 1 + 0.1 * Math.sin(dn * Math.PI); }
  q.bodyX += 0.45 * win(t, 28.85, 29.25, 0.12, 0.15); q.headX += 0.6 * win(t, 28.85, 29.25, 0.12, 0.15);
  q.sit = Math.max(q.sit, win(t, 29.25, 31.0, 0.2, 0.3), win(t, 32.6, 36.0, 0.4, 0.1));
  // lachend auf den Rücken rollen
  const roll = win(t, 31.1, 32.5, 0.25, 0.35); q.bodyZ += 1.6 * roll; q.y += 0.03 * roll; const kk = Math.sin(t * 16) * roll; q.fl += 0.6 * kk; q.fr -= 0.6 * kk; q.bl += 0.5 * kk; q.br -= 0.5 * kk;
  // winken mit der Pfote am Ende
  const pw = win(t, 33.6, 35.7, 0.3, 0.4); q.fl += (1.6 + 0.35 * Math.sin(t * 13)) * pw;
  Object.assign(q, face(PFACE, t, PIP_POSE));
  q.lid = Math.max(q.lid, blink(t, [1.3, 3.1, 7.9, 12.8, 19.0, 22.5, 28.7, 33.2]));
  q.mouthOpen = Math.max(q.mouthOpen, 0.6 * YIP(t));
  q._pos = pos; q.ha = ha;
  return q;
}
const YIPS = [2.7, 3.05, 4.3, 4.85, 5.4, 6.2, 9.55, 11.9, 13.2, 25.25, 25.5, 27.0, 27.3, 31.05, 31.35, 31.65, 34.0];
const YIP = (t) => YIPS.reduce((m, y) => Math.max(m, clamp(1 - Math.abs(t - y - 0.06) / 0.1)), 0);
const pipPose = (t) => {
  const q = smoothPose(pipRaw, t, 1 / 60, 2, 1.2);
  q.earL += lag(pipRaw, 'y', t, { gain: -3 }) + lag(pipRaw, 'headX', t, { gain: 0.8 }); q.earR += lag(pipRaw, 'y', t, { gain: -3, delay: 0.08 }) + lag(pipRaw, 'headX', t, { gain: 0.8, delay: 0.08 });
  q.tailUp += lag(pipRaw, 'y', t, { gain: 3 });
  return q;
};

// ---------------- Kamera ----------------
const SHOTS = [
  { t: [0, 3.4], pos: [[0, [-0.05, 1.0, 1.85]], [3.4, [-0.05, 0.98, 1.7]]], look: [[0, [-0.08, 0.9, 0.55]], [3.4, [-0.08, 0.9, 0.55]]], fov: 40 },
  { t: [3.4, 9.4], pos: [[3.4, [0.32, 0.74, 2.6]], [9.4, [0.3, 0.68, 2.35]]], look: [[3.4, [0.12, 0.6, 0.6]], [9.4, [0.25, 0.48, 0.68]]], fov: 42 },
  { t: [9.4, 13.4], pos: [[9.4, [-0.4, 0.82, 2.15]], [13.4, [-0.42, 0.8, 2.05]]], look: [[9.4, [0.15, 0.72, 0.6]], [13.4, [0.3, 1.0, 0.5]]], fov: 46 },
  { t: [13.4, 16.4], follow: true, pos: [[13.4, [0.25, 0.5, 1.55]], [16.4, [0.35, 0.62, 1.6]]], fov: 44 },
  { t: [16.4, 20.4], pos: [[16.4, [0.45, 0.95, 2.95]], [20.4, [0.42, 0.95, 2.8]]], look: [[16.4, [0.5, 1.05, 0.35]], [20.4, [0.5, 1.05, 0.35]]], fov: 46 },
  { t: [20.4, 24.7], pos: [[20.4, [1.3, 0.55, 1.9]], [24.7, [1.25, 0.58, 1.8]]], look: [[20.4, [0.62, 1.08, 0.55]], [24.7, [0.55, 1.0, 0.5]]], fov: 48 },
  { t: [24.7, 28.1], pos: [[24.7, [0.95, 0.98, 1.55]], [25.9, [0.66, 0.98, 2.05]], [28.1, [0.64, 0.96, 1.95]]], look: [[24.7, [0.42, 0.84, 0.42]], [28.1, [0.38, 0.86, 0.45]]], fov: 38 },
  { t: [28.1, 32.4], pos: [[28.1, [2.15, 0.78, 2.1]], [32.4, [2.05, 0.78, 2.0]]], look: [[28.1, [0.27, 0.58, 0.55]], [32.4, [0.27, 0.58, 0.55]]], fov: 40 },
  { t: [32.4, 36.01], pos: [[32.4, [0.3, 0.72, 2.3]], [36.0, [0.35, 0.92, 2.85]]], look: [[32.4, [0.25, 0.55, 0.55]], [36.0, [0.25, 0.6, 0.55]]], fov: 42 },
];
function camera(t, bc) {
  const s = SHOTS.find((x) => t >= x.t[0] && t < x.t[1]) || SHOTS[SHOTS.length - 1];
  const p = track(s.pos, t, smooth); const l = s.follow ? [bc.x, bc.y - 0.05, bc.z] : track(s.look, t, smooth);
  E.camera.position.set(p[0] + noise1(t * 0.5, 1) * 0.006, p[1] + noise1(t * 0.45, 2) * 0.005, p[2]); E.camera.lookAt(l[0], l[1], l[2]);
  E.camera.fov = s.fov; E.camera.near = 0.02; E.camera.updateProjectionMatrix();
}

// ---------------- Frame ----------------
function update(t) {
  WD.uTime.value = t; bMat.uniforms.uTime.value = t;
  milo.applyPose(miloPose(t)); milo.root.updateMatrixWorld(true);
  const face = V(Math.sin(milo.root.rotation.y), 0, Math.cos(milo.root.rotation.y));
  // Stab: in Milos linker Hand → fällt ins Gras → in Pips Maul → fällt wieder
  const hand = milo.arms.L.hand; const hq = new THREE.Quaternion();
  const inHand = new THREE.Object3D(); hand.add(inHand); inHand.position.set(0, -0.06, 0.02); inHand.rotation.set(Math.PI, 0, 0); inHand.updateMatrixWorld(true);
  const handPos = inHand.getWorldPosition(V(0, 0, 0)); inHand.getWorldQuaternion(hq); hand.remove(inHand);
  const groundQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.4));
  // Pip
  const q = pipPose(t);
  const bc0 = bubbleCenter(t, wand.userData.ring.getWorldPosition(V(0, 0, 0)), face);
  let pp = P0.clone();
  if (t >= ENGULF[0] && t < POP) { const k = smoother((t - ENGULF[0] + 0.25) / 0.9); pp = P0.clone().lerp(bc0.clone().add(V(0, -0.2, 0)), k); pp.y = Math.max(0, lerp(0, bc0.y - 0.2, k)); }
  const hl = milo.arms.L.hand.getWorldPosition(V(0, 0, 0)), hr = milo.arms.R.hand.getWorldPosition(V(0, 0, 0)), hm = hl.add(hr).multiplyScalar(0.5);
  if (t >= POP) {
    const top = bubbleCenter(POP - 0.01, V(0, 0, 0), face).add(V(0, -0.2, 0)), armPos = hm.clone().add(V(0, -0.2, 0.05));
    const f = clamp((t - POP) / 0.38); pp = top.clone().lerp(armPos, f); pp.y = lerp(top.y, armPos.y, f * f);
    const dn = clamp((t - 28.2) / 0.55); if (dn > 0) { pp = armPos.clone().lerp(L, smoother(dn)); pp.y = lerp(armPos.y, 0, dn * dn) + Math.sin(dn * Math.PI) * 0.1; }
  }
  q.x = pp.x; q.y += pp.y; q.z = pp.z;
  if (t >= POP && t < 28.2) q.rotY = 0.35;
  if (t >= 28.2) q.rotY = track([[28.2, 0.35], [28.8, 2.3], [29.3, 2.47], [31.0, 2.47], [32.6, 0.3], [36, 0.3]], t);
  pip.applyPose(q); pip.root.updateMatrixWorld(true);
  const muzzle = pip.muzzle.localToWorld(V(0, -0.2, 1.1)); const pq = new THREE.Quaternion(); pip.head.getWorldQuaternion(pq);
  if (t < 10.3) { wand.position.copy(handPos); wand.quaternion.copy(hq); }
  else if (t < 28.95) { const f = clamp((t - 10.3) / 0.45); const g = WG.clone(); wand.position.copy(handPos.clone().lerp(g, f)); wand.position.y = lerp(handPos.y, g.y, f * f) + Math.sin(f * Math.PI) * 0.05; wand.quaternion.copy(hq.clone().slerp(groundQ, f)); }
  else if (t < 31.0) { const mq = pq.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 + 0.3, 0, 0))); wand.position.copy(muzzle).add(V(0, 0, 0)); wand.quaternion.copy(mq); wand.translateY(-0.1); }
  else { const f = clamp((t - 31.0) / 0.35); const g = V(pp.x + 0.12, 0.012, pp.z + 0.12); wand.position.lerp(g, f); wand.position.y = lerp(wand.position.y, 0.012, f); wand.quaternion.slerp(groundQ, f); }
  wand.updateMatrixWorld(true);
  // Blase
  const ring = wand.userData.ring.getWorldPosition(V(0, 0, 0));
  const bc = bubbleCenter(t, ring, face); const r = bubbleRadius(t);
  const wob = 0.035 + 0.05 * win(t, 0, 3.4, 0.2, 0.3) + 0.04 * win(t, 8.3, 9.8, 0.2, 0.3) + 0.03 * win(t, 21.5, 24.6, 0.2, 0.2);
  bMat.uniforms.uWob.value = wob; bubble.visible = t < POP;
  bubble.position.copy(bc); bubble.scale.set(r * (1 + 0.04 * Math.sin(t * 5)), r * (1 - 0.04 * Math.sin(t * 5)), r);
  // Platzen
  const pa = t - POP; popFx.visible = pa > 0 && pa < 0.8; popFx.position.copy(bubbleCenter(POP - 0.01, ring, face));
  popFx.children.forEach((s) => { s.position.copy(s.userData.dir).multiplyScalar(0.3 + pa * s.userData.sp * 0.6); s.material.opacity = clamp(1 - pa / 0.7); s.scale.setScalar(0.02 + 0.01 * s.userData.sp); });
  // Mini-Blase von Pip zu Milos Nase
  const nose = milo.head.localToWorld(V(0, -0.035, 0.25));
  const tu = clamp((t - 29.45) / 1.3); tiny.visible = t > 29.45 && t < 30.78;
  const tp = ring.clone().lerp(nose, smooth(tu)); tp.y += Math.sin(tu * Math.PI) * 0.12; tiny.position.copy(tp); tiny.scale.setScalar(0.012 + 0.03 * smooth(clamp((t - 29.45) / 0.35)));
  // Pusteluft
  const blowing = win(t, 21.4, 23.8, 0.15, 0.3); const mouth = milo.head.localToWorld(V(0, -0.09, 0.27)), target = bc.clone();
  airFx.children.forEach((s, i) => { const u = (t * 0.9 + s.userData.ph) % 1; s.position.copy(mouth).lerp(target, u * 0.8); s.position.x += Math.sin(u * 9 + i) * 0.02; s.material.opacity = blowing * Math.sin(u * Math.PI) * 0.5; s.scale.setScalar(0.02 + u * 0.05); });
  // Kontaktschatten
  const mp = milo.root.position; shM.position.set(mp.x, 0.008, mp.z); const hsM = 1 / (1 + mp.y * 4); shM.scale.setScalar(hsM); shM.material.opacity = hsM;
  shP.position.set(pp.x, 0.009, pp.z); const hsP = 1 / (1 + pp.y * 3); shP.scale.setScalar(hsP); shP.material.opacity = hsP;
  camera(t, bc);
}

function renderOnce(t) {
  update(t);
  const fade = Math.min(0.3 + 0.7 * ramp(t, 0, 0.25), 1 - ramp(t, 35.3, 36.0));
  E.render(WD.scene, { fade, flash: 0.25 * clamp(1 - Math.abs(t - POP) / 0.12), bloom: 0.3 });
}
// Bewegungsunschärfe: zwei Teilbilder (Verschluss 180°) gemittelt
export function renderFrame(t, type = 'image/jpeg') {
  const dt = 1 / 120;
  renderOnce(t - dt / 2); actx.globalAlpha = 1; actx.drawImage(E.canvas, 0, 0);
  renderOnce(t + dt / 2); actx.globalAlpha = 0.5; actx.drawImage(E.canvas, 0, 0);
  return acc.toDataURL(type, 0.93);
}

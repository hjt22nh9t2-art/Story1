// MACHT & FALL – Folge 1: Napoleon Bonaparte
import * as THREE from 'three';
import { createEngine, loadFonts, buildChunks, drawSubtitles, drawHeader, drawDateCard, drawChip, drawStat, drawStamp, drawNameTitle, drawTimeline, drawEndCard, C, W, H, CX } from '/assets/engine.js';
import { createPerson, idle, walk, handInVest, handsBehind, point, armsUp, sit, mat, royalCrown } from '/assets/chibi.js';
import { createStage, cloudField, M, BOX, SPH, CYL, flagPole, candle, canvasTex, particles, sea, textPlane } from '/assets/stage.js';
import * as SETS from '/assets/sets.js';
import { NAP, crowd, bob, regiment } from '/assets/sets.js';
import { createMap, geo } from '/assets/map.js';
import { placeCamera, v3, lerp, easeInOut, smooth, clamp01, fbm, rng } from '/assets/lib.js';

export const DURATION = 123.5;
const END = 119.65;
let E, chunks, S = {}, P = {}, mp, props = {};
const YEARS = [1769, 1789, 1799, 1804, 1812, 1815, 1821];

export async function init() {
  await loadFonts();
  const timing = await (await fetch('/folge_01/timing.json')).json();
  chunks = buildChunks(timing.woerter);
  E = createEngine();
  // ---------- Sets
  S.cat = SETS.cathedral(); S.hel = SETS.stHelena(); S.aja = SETS.ajaccio(); S.bri = SETS.brienne(); S.par = SETS.paris1789();
  S.roy = SETS.royalRoom(); S.tou = SETS.toulon(); S.hall = SETS.hall(); S.stu = SETS.study(); S.aus = SETS.battlefield({ mood: 'austerlitz' });
  S.wat = SETS.battlefield({ mood: 'waterloo' }); S.mos = SETS.moscow(); S.win = SETS.winter(); S.stud = SETS.studio(); S.dark = SETS.studio({ bg: '#0b0d14', floor: '#14161e' });
  cloudField(S.hel.scene, { count: 14, y: [40, 70], r: [150, 300], scale: [6, 10], seed: 4 });
  cloudField(S.aja.scene, { count: 10, y: [26, 40], r: [70, 140], arc: [-Math.PI, 0], scale: [4, 7], seed: 5 });
  cloudField(S.bri.scene, { count: 9, y: [20, 32], r: [50, 110], arc: [-Math.PI, 0], seed: 6 });
  cloudField(S.par.scene, { count: 8, y: [24, 36], r: [60, 120], arc: [-Math.PI * 0.8, -Math.PI * 0.2], seed: 7 });
  cloudField(S.tou.scene, { count: 10, y: [20, 40], r: [80, 200], arc: [0.2, Math.PI - 0.2], seed: 8 });
  cloudField(S.aus.scene, { count: 10, y: [20, 40], r: [90, 180], arc: [-Math.PI, 0], scale: [4, 8], seed: 9 });
  cloudField(S.wat.scene, { count: 16, y: [16, 26], r: [40, 140], arc: [-Math.PI, 0], scale: [6, 10], seed: 10 }).forEach((c) => c.traverse((o) => { if (o.isMesh) o.material = mat('#8e959c', { rough: 1, emissive: 0x3a4048, ei: 0.6 }); }));
  // Banner-Szene (Ende des HRR)
  {
    const st = createStage({ top: '#6f7f92', horizon: '#c6cdd4', sun: [6, 10, 8], sunI: 2.2, hemiI: 1.4, shadowSize: 8 });
    M(st.scene, new THREE.PlaneGeometry(80, 80), mat('#9a9480'), [0, 0, 0], [-Math.PI / 2, 0, 0]);
    for (let i = -8; i <= 8; i++) { M(st.scene, BOX, mat('#b8ae98'), [i * 1.2, 2.5, -3], [0, 0, 0], [1.18, 5, 1]); if (i % 2 === 0) M(st.scene, BOX, mat('#b8ae98'), [i * 1.2, 5.3, -3], [0, 0, 0], [0.7, 0.6, 1]); }
    cloudField(st.scene, { count: 12, y: [16, 26], r: [40, 100], arc: [-Math.PI, 0], seed: 12 }).forEach((c) => c.traverse((o) => { if (o.isMesh) o.material = mat('#b8c0c8', { rough: 1, emissive: 0x505860, ei: 0.6 }); }));
    const fp = flagPole('hrr', { h: 6.5, w: 2.2, fh: 1.45, poleColor: '#3a2a1a' }); fp.position.set(0, 0, 0); st.scene.add(fp);
    S.ban = { scene: st.scene, pole: fp };
  }
  // ---------- Figuren
  P.napE = createPerson({ ...NAP, robe: '#9c1426', coat: '#f1eee6', vest: '#f1eee6', pants: '#f1eee6', lapels: null, buttons: false, tails: false, cuffs: '#f1eee6' });
  P.napG = createPerson({ ...NAP, hat: 'bicorne', coat: '#24407e', epaulettes: true, cuffs: '#c8262e', collar: '#c8262e' });
  P.napY = createPerson({ ...NAP, hat: 'bicorne', coat: '#24407e', cuffs: '#c8262e', collar: '#c8262e' });
  P.napO = createPerson({ ...NAP, hat: 'bicorne', coat: '#8a8c8e', coatLong: true, tails: false, vest: '#f2f0ea', lapels: null, collar: '#2a6a3a', belly: 0.8 });
  P.napOH = createPerson({ ...NAP, coat: '#8a8c8e', coatLong: true, tails: false, vest: '#f2f0ea', lapels: null, collar: '#2a6a3a', belly: 0.9, hair: '#4a3a2e' });
  P.kid = createPerson({ ...NAP, child: true, coat: '#2a4a8c', vest: '#e04a3a', pants: '#f2f0ea', lapels: '#e04a3a' });
  P.kidW = createPerson({ ...NAP, child: true, coat: '#4a4a3a', vest: '#e8dcc0', pants: '#6a5a3a', lapels: null, tails: false });
  P.carlo = createPerson({ hairStyle: 'wig', hair: '#e9e4da', coat: '#3a2a5a', vest: '#f0e6c8', pants: '#efe6d0', lapels: '#e0c060', tricorne: true, hat: 'tricorne', skin: '#efc49a' });
  P.letizia = createPerson({ hairStyle: 'long', hair: '#2a1d14', coat: '#7a2a2a', dress: '#3a3a5a', vest: '#f2eee2', lapels: null, buttons: false, tails: false, skin: '#efc49a' });
  P.pope = createPerson({ hairStyle: 'short', hair: '#e0dcd4', hat: 'zucchetto', coat: '#f4f1ea', coatLong: true, tails: false, vest: null, pants: '#f4f1ea', lapels: null, buttons: false, skin: '#eec7a5', collar: '#c8262e' });
  P.off = createPerson({ hat: 'bicorneSmall', coat: '#24407e', cuffs: '#c8262e', collar: '#c8262e', mustache: true, hair: '#6a4a2e', epaulettes: true });
  // Baby im Arm der Mutter
  const baby = new THREE.Group(); M(baby, new THREE.CapsuleGeometry(0.11, 0.2, 6, 12), mat('#f6f1e4'), [0, 0, 0], [0, 0, Math.PI / 2]);
  M(baby, SPH, mat('#f3cfa8'), [0.19, 0.04, 0.02], [0, 0, 0], 0.095); M(baby, SPH, mat('#3a281b'), [0.21, 0.09, -0.02], [0, 0, 0], [0.08, 0.06, 0.08]);
  M(baby, SPH, mat('#121212'), [0.25, 0.05, 0.09], [0, 0, 0], [0.012, 0.008, 0.008]);
  P.letizia.torso.add(baby); baby.position.set(0.02, 0.24, 0.27); baby.rotation.set(0.3, -0.3, 0.45); baby.scale.setScalar(1.25); props.baby = baby;
  // Kleiner Koffer
  props.case = new THREE.Group(); M(props.case, BOX, mat('#6a4024'), [0, 0, 0], [0, 0, 0], [0.32, 0.22, 0.1]); M(props.case, new THREE.TorusGeometry(0.05, 0.012, 6, 12, Math.PI), mat('#2a1a10'), [0, 0.11, 0]);
  P.kidW.armR.hand.add(props.case); props.case.position.set(0, -0.12, 0);
  // Buch für das Kind
  props.kbook = new THREE.Group(); M(props.kbook, BOX, mat('#1f3d6a'), [0, 0, 0], [0, 0, 0], [0.2, 0.26, 0.04]); M(props.kbook, BOX, mat('#f1e6c8'), [0, 0, 0.025], [0, 0, 0], [0.18, 0.24, 0.012]);
  // Fernrohr
  props.scope = new THREE.Group(); M(props.scope, CYL, mat('#c9a040', { rough: 0.35 }), [0, 0, 0], [Math.PI / 2, 0, 0], [0.03, 0.45, 0.03]); M(props.scope, CYL, mat('#2a2a2a'), [0, 0, 0.18], [Math.PI / 2, 0, 0], [0.036, 0.1, 0.036]);
  // Krone (für Krönung), Feder für Unterschrift
  props.crownN = royalCrown(0.95);
  props.quill = new THREE.Group(); M(props.quill, CYL, mat('#f4f0e6'), [0, 0.12, 0], [0, 0, 0], [0.008, 0.3, 0.008]); M(props.quill, SPH, mat('#f4f0e6'), [0.02, 0.22, 0], [0, 0, 0.2], [0.03, 0.12, 0.006]);
  // Hut im Matsch (Waterloo)
  { const tmp = createPerson({ hat: 'bicorne' }); const h = tmp.hat; tmp.hatPivot.remove(h); props.mudHat = h; S.wat.scene.add(h); }
  // Kadetten
  P.cadets = [0, 1, 2, 3].map((i) => createPerson({ child: true, coat: '#2a4a8c', vest: '#e04a3a', pants: '#f2f0ea', lapels: '#e04a3a', hairStyle: ['short', 'wig', 'short', 'long'][i], hair: ['#8a5a30', '#c9a26a', '#2a1d14', '#c9a26a'][i], skin: ['#f5d3b0', '#f2c9a0', '#eec29a', '#f5d3b0'][i] }));
  P.cadets.forEach((c) => S.bri.scene.add(c.root));
  // Austerlitz-Regimenter
  props.regs = []; for (let i = 0; i < 4; i++) props.regs.push(regiment(S.aus.scene, { rows: 3, cols: 6, seed: 40 + i, at: [-14 + i * 9, -14 - (i % 2) * 8], kind: i === 1 ? 'guard' : 'soldier' }));
  // Grenadiere im Saal
  props.grens = crowd(S.hall.scene, [[-1.4, 6], [1.4, 6], [-0.7, 7.2], [0.7, 7.2], [-1.4, 8.4], [1.4, 8.4]], 'guard', 61, { face: [0, -20] });
  // Winter-Kolonne
  { const r = rng(71); const places = []; for (let i = 0; i < 34; i++) places.push([(r() - 0.5) * 3.2, -i * 1.1 - r() * 0.6]); props.march = crowd(S.win.scene, places, 'winter', 72, { face: [0, 60], expr: () => 'frown' }); }
  // Waterloo-Fahnen
  props.watFlags = [['uk', -6, -14], ['pr', 4, -18], ['uk', 10, -22], ['pr', -12, -24]].map(([k, x, z]) => { const f = flagPole(k, { h: 3.6, w: 1.3, fh: 0.85 }); f.position.set(x, S.wat.hy(x, z), z); S.wat.scene.add(f); return f; });
  props.watRegs = [regiment(S.wat.scene, { rows: 2, cols: 7, seed: 80, at: [-6, -16], flag: null, kind: 'soldier' }), regiment(S.wat.scene, { rows: 2, cols: 6, seed: 81, at: [6, -20], flag: null, kind: 'soldier' })];
  props.watRegs.forEach((g) => { g.userData.men.forEach((m) => m.traverse((o) => { if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ vertexColors: true, color: '#8a8070', roughness: 0.9 }); })); g.position.y = 0.6; });
  props.rain = particles({ count: 900, size: 0.05, color: '#d8dee6', seed: 82, opacity: 0.6 }); S.wat.scene.add(props.rain);
  // Lineal (Größe)
  {
    const U = 1.8 / 1.69; // Szene-Einheiten pro Meter (Scheitel ohne Hut = 1,69 m)
    const tex = canvasTex(256, 2048, (g, Wd, Hd) => { g.fillStyle = '#f3ead2'; g.fillRect(0, 0, Wd, Hd); g.fillStyle = '#1a1a1a'; for (let cm = 0; cm <= 200; cm++) { const y = Hd - (cm / 200) * Hd; const L = cm % 10 === 0 ? 120 : cm % 5 === 0 ? 70 : 36; g.fillRect(0, y - 2, L, 4); if (cm % 10 === 0 && cm > 0 && cm < 200) { g.font = '700 54px Oswald'; g.fillText((cm / 100).toFixed(1).replace('.', ','), 130, y + 18); } } });
    const ruler = new THREE.Group(); M(ruler, new THREE.PlaneGeometry(0.5, 2 * U), new THREE.MeshStandardMaterial({ map: tex }), [0, U, 0]); M(ruler, BOX, mat('#7a5232'), [0, U, -0.03], [0, 0, 0], [0.56, 2 * U + 0.06, 0.04]);
    ruler.position.set(-0.75, 0, -0.6); S.stud.scene.add(ruler); props.ruler = ruler; props.U = U;
    const line = M(S.stud.scene, BOX, mat('#ffc83a', { emissive: 0xffa000, ei: 0.8 }), [-0.2, 1.69 * U, -0.3], [0, 0, 0], [1.4, 0.025, 0.025], false); props.hline = line;
  }
  // Kerzen (Gedenken)
  { props.candles = []; const r = rng(91); for (let i = 0; i < 90; i++) { const c = candle(i, 0.12 + r() * 0.2); const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 3.4; c.position.set(Math.cos(a) * d, 0, Math.sin(a) * d * 0.8); S.dark.scene.add(c); props.candles.push(c); }
    for (const [x, z] of [[-1.5, 0.5], [1.5, -0.5], [0, 1.4]]) { const l = new THREE.PointLight('#ffb060', 8, 6, 1.5); l.position.set(x, 0.8, z); S.dark.scene.add(l); } }
  // ---------- Karte
  mp = await createMap();
  const pins = [['aj', 8.74, 41.92, 'AJACCIO'], ['gen', 8.93, 44.41, 'GENUA'], ['par', 2.35, 48.86, 'PARIS'], ['tou', 5.93, 43.12, 'TOULON', -1], ['nic', 7.26, 43.7, 'NIZZA', -1],
    ['mil', 9.19, 45.46, 'MAILAND'], ['man', 10.79, 45.16, 'MANTUA'], ['mos', 37.62, 55.75, 'MOSKAU', -1], ['kow', 23.9, 54.9, 'KOWNO', -1], ['lei', 12.37, 51.34, 'LEIPZIG'],
    ['elb', 10.33, 42.81, 'ELBA', -1], ['gj', 7.07, 43.57, 'GOLFE-JUAN', -1], ['wat', 4.4, 50.68, 'WATERLOO', -1], ['hel', -5.72, -15.94, 'ST. HELENA'], ['ply', -4.14, 50.37, 'PLYMOUTH', -1]];
  for (const [id, lo, la, tx, sd] of pins) mp.pin(id, lo, la, tx, { side: sd || 1, size: id === 'hel' ? 5 : id === 'ply' ? 2.2 : id === 'mos' || id === 'kow' ? 1.6 : 1 });
  props.ar = {
    gen: mp.arrow('gen', [[8.93, 44.3], [9.1, 43.4], [8.9, 42.5]], { width: 0.12, head: 0.35, color: '#d8392f' }),
    ita: mp.arrow('ita', [[7.26, 43.7], [8.0, 44.5], [9.5, 45.3], [10.79, 45.16]], { width: 0.16, head: 0.45 }),
    rus: mp.arrow('rus', [[23.9, 54.9], [27.5, 55.2], [32.05, 54.78], [35.3, 55.3], [37.62, 55.75]], { width: 0.42, head: 1.1 }),
    l1: mp.arrow('l1', [[19.5, 53.4], [15.5, 52.4], [12.9, 51.5]], { width: 0.3, head: 0.8, color: '#3a5fd0' }),
    l2: mp.arrow('l2', [[16.0, 48.8], [14.0, 50.2], [12.6, 51.1]], { width: 0.3, head: 0.8, color: '#3a5fd0' }),
    l3: mp.arrow('l3', [[13.2, 55.0], [12.7, 53.0], [12.4, 51.6]], { width: 0.3, head: 0.8, color: '#3a5fd0' }),
    elb: mp.arrow('elb', [[2.7, 48.4], [5.5, 45.6], [6.74, 43.43], [9.2, 42.9], [10.2, 42.8]], { width: 0.2, head: 0.5, color: '#5a5a6a' }),
    ret: mp.arrow('ret', [[10.3, 42.75], [8.6, 43.2], [7.07, 43.57], [5.72, 45.19], [4.3, 47.2], [2.4, 48.8]], { width: 0.24, head: 0.6 }),
    hel: mp.arrow('hel', [[-4.14, 50.0], [-11, 42], [-17, 25], [-15, 5], [-7.5, -12], [-5.9, -15.3]], { width: 0.55, head: 1.6, color: '#5a5a6a' }),
  };
  props.empire = [[2.35, 48.86], [4.9, 52.37], [12.5, 41.9], [-3.7, 40.42], [14.27, 40.85], [21.01, 52.23], [9.49, 51.31], [13.4, 52.52], [16.37, 48.21]].map(([lo, la], i) => mp.flag(lo, la, 'fr', i === 0 ? 3.2 : 2.6));
  window.mod = { shots };
}

// ---------- Hilfen
function use(scene, ...ps) { for (const p of ps) { const o = p.root || p; if (o.parent !== scene) scene.add(o); } }
function hideIn(scene, ...ps) { for (const p of ps) { const o = p.root || p; if (o.parent) o.parent.remove(o); } }
const allChars = () => [P.napE, P.napG, P.napY, P.napO, P.napOH, P.kid, P.kidW, P.carlo, P.letizia, P.pope, P.off];
function only(scene, ...ps) { for (const c of allChars()) if (!ps.includes(c)) hideIn(scene, c); use(scene, ...ps); for (const p of ps) { p.reset(); p.root.position.set(0, 0, 0); p.root.rotation.set(0, 0, 0); p.root.scale.setScalar(1); } }
const tou_h = (x, z) => (z > 6 ? -(z - 6) * 1.2 : 0) + fbm(x / 8, z / 8, 3) * 0.5;
function mapCam(t, lon, lat, h, back, fov = 40, lon2 = null, lat2 = null, h2 = null, k = 0) {
  const c = geo(lon2 == null ? lon : lerp(lon, lon2, k), lat2 == null ? lat : lerp(lat, lat2, k));
  const hh = h2 == null ? h : lerp(h, h2, k);
  placeCamera(E.camera, c.clone().add(v3(0, hh, back * hh)), c, fov, t, 0.15);
}
function pinShow(id, t, a) { mp.showPin(mp.pins[id], clamp01((t - a) / 0.35), t); }

// ---------- Shots: [a, b, Szene, Kopfzeilen-Ort, run(t, l, d)]
const shots = [
  // ===== HOOK
  { a: 0, b: 3.0, place: 'NOTRE-DAME · 1804', run(t, l) {
      const s = S.cat; only(s.scene, P.napE); const n = P.napE; n.root.position.set(0.3, 1.0, -20.4); idle(n, t, 0.5);
      // hält die Krone über den Kopf und setzt sie auf
      const k = smooth(0.4, 2.2, l); use(n.hatPivot, props.crownN); props.crownN.position.set(0, -0.12 + (1 - k) * 0.55, 0); props.crownN.rotation.set(0, l * 0.2, 0);
      armsUp(n, 0.92 - k * 0.25, 0.15); n.expr('flat', -0.5); n.look(0, 0.4 - k * 0.4); n.neck.rotation.x = -0.12;
      s.crown.visible = false;
      placeCamera(E.camera, v3(0.1, 1.7 + l * 0.05, -15.2 - l * 0.4), v3(0.25, 2.45, -20.4), 38 - l * 1.5, t, 0.3);
      return { exposure: 1.05, bloom: 0.45, bloomTh: 0.8, warm: 0.5, flash: Math.max(0, 1 - l / 0.25) * 0.6 };
    } },
  { a: 3.0, b: 7.05, place: 'ST. HELENA · 1821', run(t, l) {
      const s = S.hel; only(s.scene, P.napO); const n = P.napO; const c = s.cliff; n.root.position.set(c.x, c.y - 0.05, c.z); n.root.rotation.y = 0.9; idle(n, t); handsBehind(n);
      s.water.userData.update(t, 1.3);
      const k = easeInOut(l / 4.05); const dx = Math.sin(0.9), dz = Math.cos(0.9); const back = lerp(4.5, 150, k * k), up = lerp(1.9, 120, k * k), fw = lerp(40, 0, k);
      const tx = lerp(c.x + dx * fw, 0, k), tz = lerp(c.z + dz * fw, 0, k);
      placeCamera(E.camera, v3(lerp(c.x, 0, k * k) - dx * back + 0.6, c.y + up, lerp(c.z, 0, k * k) - dz * back), v3(tx, lerp(c.y - 1, 0, k), tz), 46, t, 0.4);
      return { exposure: 1.0 };
    } },
  { a: 7.05, b: 9.15, place: '1769 – 1821', run(t, l) {
      const s = S.stud; only(s.scene, P.napG); const n = P.napG; idle(n, t); handInVest(n); n.expr('flat', -0.7); n.root.rotation.y = -0.25; n.look(0.3, 0);
      props.ruler.visible = false; props.hline.visible = false;
      placeCamera(E.camera, v3(0.4, 1.55, 6.2 - l * 0.6), v3(0, 1.85, 0), 34, t, 0.3);
      return { exposure: 1.05, flash: Math.max(0, 1 - l / 0.2) * 0.5 };
    }, over(t) { drawNameTitle(E.ctx, t, { a: 7.1, b: 9.15, first: 'NAPOLEON', last: 'BONAPARTE', sub: '1769 – 1821', y: 420 }); } },
  // ===== HERKUNFT
  { a: 9.15, b: 12.3, place: 'MITTELMEER · 1769', map: true, run(t, l) {
      mp.hideAll(); pinShow('aj', t, 10.1);
      mapCam(t, 9.5, 42.6, 34, 0.55, 40, 8.9, 42.1, 9, easeInOut(l / 3.1));
      return {};
    }, over(t) { drawDateCard(E.ctx, t, { a: 9.3, b: 12.3, place: 'Korsika', date: '1769' }); } },
  { a: 12.3, b: 14.65, place: 'KORSIKA · 1768/69', map: true, run(t, l) {
      mp.hideAll(); pinShow('aj', t, 0); pinShow('gen', t, 12.4); props.ar.gen.set(smooth(12.6, 13.8, t));
      mapCam(t, 8.9, 43.0, 10, 0.5, 40, 8.9, 43.2, 12, easeInOut(l / 2.35));
      return {};
    }, over(t) { drawChip(E.ctx, t, { a: 12.5, b: 14.65, text: '1768: Genua tritt Korsika\nan Frankreich ab', y: 440 }); } },
  { a: 14.65, b: 17.65, place: 'AJACCIO · 1769', run(t, l) {
      const s = S.aja; only(s.scene, P.letizia, P.carlo); s.water.userData.update(t, 0.6);
      const m = P.letizia; m.root.position.set(0.15, 0, -3.7); idle(m, t); m.expr('smile', 0.3); m.look(0.2, -0.6); m.neck.rotation.x = 0.25;
      m.armL.sh.rotation.set(-0.9, 0.5, 0); m.armL.el.rotation.set(-1.2, 0, 0); m.armR.sh.rotation.set(-0.9, -0.5, 0); m.armR.el.rotation.set(-1.2, 0, 0);
      const f = P.carlo; f.root.position.set(1.0, 0, -3.5); f.root.rotation.y = -0.5; idle(f, t, 1, 2); f.expr('smile', 0.4); f.look(-0.6, -0.3);
      const k = easeInOut(l / 3);
      placeCamera(E.camera, v3(lerp(-2.5, 0.2, k), lerp(1.9, 1.45, k), lerp(5.5, 2.4, k)), v3(0.4, 1.3, -3.6), 40, t, 0.4);
      return { exposure: 1.05, warm: 0.4 };
    }, over(t) { drawDateCard(E.ctx, t, { a: 14.75, b: 17.6, place: 'Ajaccio', date: '15.08.1769' }); } },
  { a: 17.65, b: 21.15, place: 'BRIENNE · 1779', run(t, l) {
      const s = S.bri; only(s.scene, P.kidW, P.carlo); P.cadets.forEach((c) => (c.root.visible = false)); s.flag.userData.wave(t, 0.8);
      const z = lerp(2.5, -3.5, l / 3.5); const kd = P.kidW; kd.root.position.set(-0.5, 0, z); kd.root.rotation.y = Math.PI; walk(kd, t, 1.1, 0.9); kd.armR.sh.rotation.x = 0.1; kd.expr('frown', 0.4);
      const f = P.carlo; f.root.position.set(0.35, 0, z + 0.3); f.root.rotation.y = Math.PI; walk(f, t + 0.2, 0.85, 0.8);
      placeCamera(E.camera, v3(-2.4, 1.7, 7.5 - l * 0.6), v3(-0.2, 3.4, -7.5), 46, t, 0.5);
      return { exposure: 1.05 };
    }, over(t) { drawDateCard(E.ctx, t, { a: 17.75, b: 21.1, place: 'Brienne', date: '1779' }); drawChip(E.ctx, t, { a: 18.4, b: 21.1, text: 'Napoleon ist 9 Jahre alt', y: 440 }); } },
  { a: 21.15, b: 24.75, place: 'BRIENNE · 1780', run(t, l) {
      const s = S.bri; only(s.scene, P.kid); s.flag.userData.wave(t, 0.8);
      const k = P.kid; k.root.position.set(3.2, 0.13, -1.35); sit(k); idle(k, t, 0.6); k.neck.rotation.x = 0.35; k.expr('frown', 0.2); k.look(0, -0.8);
      k.armL.sh.rotation.set(-0.9, 0.35, 0); k.armL.el.rotation.set(-0.9, 0, 0); k.armR.sh.rotation.set(-0.9, -0.35, 0); k.armR.el.rotation.set(-0.9, 0, 0);
      use(k.armR.hand, props.kbook); props.kbook.position.set(-0.08, 0.05, 0.06); props.kbook.rotation.set(-0.9, 0.5, 0);
      P.cadets.forEach((c, i) => { c.root.visible = true; c.reset(); c.root.position.set(-0.6 + i * 0.65, 0, -3.6 - (i % 2) * 0.4); c.root.rotation.y = 0.75; idle(c, t, 1, i);
        const lau = Math.max(0, Math.sin(t * 9 + i)) * 0.04; c.torso.rotation.x = -0.1 - lau; c.expr('grin', 0.7); c.look(0.8, 0);
        if (i === 1) point(c, 'R', 1, 0.1); if (i === 3) { c.armL.sh.rotation.set(-0.6, 0, -0.4); c.armL.el.rotation.set(-1.8, 0, 0); } });
      const kk = easeInOut(l / 3.6);
      placeCamera(E.camera, v3(lerp(6.4, 5.6, kk), lerp(1.5, 1.3, kk), lerp(3.2, 2.5, kk)), v3(lerp(2.2, 2.6, kk), 0.95, -2.3), 44, t, 0.5);
      return { exposure: 1.05 };
    } },
  // ===== AUFSTIEG
  { a: 24.75, b: 27.85, place: 'PARIS · 1789', run(t, l) {
      const s = S.par; only(s.scene); bob(s.people, t, 0.06, 5); s.flags.forEach((f, i) => f.userData.wave(t + i, 1.2));
      const k = easeInOut(l / 3.1);
      placeCamera(E.camera, v3(0, lerp(1.6, 6.5, k), lerp(6, 4, k)), v3(0, lerp(1.8, 2.5, k), -20), 50, t, 0.5);
      return { exposure: 1.05, flash: Math.max(0, 1 - l / 0.2) * 0.5 };
    }, over(t) { drawDateCard(E.ctx, t, { a: 24.9, b: 27.8, place: 'Paris', date: '1789' }); drawTimeline(E.ctx, t, { a: 25.1, b: 27.8, years: YEARS, hi: 1789 }); } },
  { a: 27.85, b: 29.65, place: 'PARIS · 1789', run(t, l) {
      const s = S.par; only(s.scene); bob(s.people, t, 0.08, 6); s.flags.forEach((f, i) => f.userData.wave(t + i, 1.3));
      placeCamera(E.camera, v3(-3.0 + l * 0.5, 1.9, -5.5), v3(0.5, 2.0, -13), 44, t, 0.8);
      return { exposure: 1.05 };
    }, over(t) { drawChip(E.ctx, t, { a: 28.0, b: 29.6, text: 'Französische Revolution', y: 440 }); } },
  { a: 29.65, b: 31.55, place: 'PARIS · 1792', run(t, l) {
      const s = S.roy; const c = s.crown; const k = smooth(0.35, 1.1, l);
      c.position.set(k * 0.35, 1.47 + (k < 1 ? -k * k * 0.1 : 0) - Math.max(0, l - 1.1) * 0 - (l > 0.75 ? Math.min(1.42, Math.pow((l - 0.75) / 0.45, 2) * 1.42) : 0), k * 0.2);
      c.rotation.set(0, l * 0.3, -k * 1.9);
      if (l > 1.2) { const b = Math.max(0, Math.sin((l - 1.2) * 18)) * 0.06 * Math.exp(-(l - 1.2) * 6); c.position.y = 0.05 + b + 0.12; c.rotation.z = -1.75; }
      placeCamera(E.camera, v3(0.9, 1.6, 4.6), v3(0.15, 0.95, 0), 36, t, 0.4);
      return { exposure: 1.0, bloom: 0.5, bloomTh: 0.75 };
    }, over(t) { drawChip(E.ctx, t, { a: 29.8, b: 31.5, text: '1792: Frankreich wird Republik', y: 440 }); } },
  { a: 31.55, b: 34.0, place: 'TOULON · 1793', run(t, l) {
      const s = S.tou; only(s.scene, P.napY, P.off); s.water.userData.update(t, 0.8);
      const n = P.napY; n.root.position.set(0.5, tou_h(0.5, 1.8), 1.8); n.root.rotation.y = 0.15; idle(n, t); point(n, 'R', 1, 0.1); n.expr('flat', -0.6); n.look(0, -0.2);
      const o = P.off; o.root.position.set(-1.1, tou_h(-1.1, 1.2), 1.2); o.root.rotation.y = 0.3; idle(o, t, 1, 3); handsBehind(o); o.expr('flat', 0.2);
      const k = easeInOut(l / 2.45);
      placeCamera(E.camera, v3(lerp(-1.5, -0.6, k), lerp(2.8, 2.4, k), lerp(-3.5, -2.2, k)), v3(2, -11, 48), 52, t, 0.5);
      return { exposure: 1.05, warm: 0.3 };
    }, over(t) { drawDateCard(E.ctx, t, { a: 31.65, b: 33.95, place: 'Toulon', date: 'Dez. 1793' }); } },
  { a: 34.0, b: 37.35, place: 'TOULON · 1793', run(t, l) {
      const s = S.tou; only(s.scene, P.napY, P.off); s.water.userData.update(t, 0.8);
      const n = P.napY; n.root.position.set(0.9, tou_h(0.9, -1.3), -1.3); n.root.rotation.y = 0.6; idle(n, t); n.expr('flat', -0.8);
      const pk = smooth(0.4, 0.8, l); n.armR.sh.rotation.set(-0.9 - pk * 0.2, 0, 0.1); n.armR.el.rotation.set(-0.3, 0, 0); n.neck.rotation.x = 0.35; n.look(0.2, -0.8);
      const o = P.off; o.root.position.set(2.6, tou_h(2.6, -0.7), -0.9); o.root.rotation.y = -1.3; idle(o, t, 1, 4); o.expr('open', 0.6); o.look(-0.6, -0.4); o.neck.rotation.x = 0.25;
      const k = easeInOut(l / 3.35);
      placeCamera(E.camera, v3(lerp(3.2, 2.6, k), 2.0, lerp(2.4, 1.6, k)), v3(1.3, 1.1, -0.5), 42, t, 0.4);
      return { exposure: 1.05, warm: 0.3 };
    }, over(t) { drawChip(E.ctx, t, { a: 34.2, b: 37.3, text: 'Belagerung: Sept. – Dez. 1793', y: 440 }); } },
  { a: 37.35, b: 39.25, place: 'TOULON · 22.12.1793', run(t, l) {
      const s = S.tou; const up = l > 0.5; only(s.scene, up ? P.napG : P.napY); const n = up ? P.napG : P.napY; s.water.userData.update(t, 0.8);
      n.root.position.set(0, tou_h(0, 0), 0); n.root.rotation.y = 0; idle(n, t); handInVest(n); n.expr(up ? 'smile' : 'flat', -0.4); n.look(0, 0);
      placeCamera(E.camera, v3(0, 1.6, 3.5 - l * 0.25), v3(0, 1.75, 0), 36, t, 0.3);
      return { exposure: 1.05, warm: 0.3, flash: up ? Math.max(0, 1 - (l - 0.5) / 0.2) * 0.7 : 0 };
    }, over(t) { drawStat(E.ctx, t, { a: 37.9, b: 39.25, value: '24', label: 'Jahre alt: Brigadegeneral', y: 560 }); } },
  { a: 39.25, b: 41.4, place: 'ITALIEN · 1796', map: true, run(t, l) {
      mp.hideAll(); pinShow('nic', t, 39.3); pinShow('mil', t, 40.0); pinShow('man', t, 40.5); props.ar.ita.set(smooth(39.4, 40.8, t));
      mapCam(t, 9.6, 44.2, 12, 0.55, 40, 10.4, 44.8, 10.5, easeInOut(l / 2.15));
      return {};
    }, over(t) { drawDateCard(E.ctx, t, { a: 39.35, b: 41.35, place: 'Italien', date: '1796 – 97' }); } },
  { a: 41.4, b: 43.4, place: 'SAINT-CLOUD · 1799', run(t, l) {
      const s = S.hall; only(s.scene, P.napG); bob(s.deps, t, 0.02, 8);
      const n = P.napG; n.root.position.set(0, 0, 1.6 - l * 0.4); n.root.rotation.y = Math.PI; walk(n, t, 0.7, 0.6); handInVest(n, 0.8);
      props.grens.forEach((g, i) => { g.position.z = [6, 6, 7.2, 7.2, 8.4, 8.4][i] - 3.5 * easeInOut(l / 2); g.position.y = Math.abs(Math.sin(t * 6 + i)) * 0.04; });
      placeCamera(E.camera, v3(1.0, 2.6, -8.5), v3(0.2, 1.2, 2.0), 44, t, 0.6);
      return { exposure: 1.05 };
    }, over(t) { drawDateCard(E.ctx, t, { a: 41.5, b: 43.35, place: 'Saint-Cloud', date: '9.11.1799' }); } },
  { a: 43.4, b: 45.25, place: 'SAINT-CLOUD · 1799', run(t, l) {
      const s = S.hall; only(s.scene, P.napG); bob(s.deps, t, 0.02, 8);
      const n = P.napG; n.root.position.set(0, 0, 0.8); n.root.rotation.y = Math.PI; idle(n, t); n.armR.sh.rotation.set(-1.9, 0, 0.3); n.expr('frown', -0.9); n.look(0, 0);
      props.grens.forEach((g, i) => { g.position.z = [6, 6, 7.2, 7.2, 8.4, 8.4][i] - 3.5; });
      placeCamera(E.camera, v3(-1.1, 1.55, -2.4), v3(0, 1.65, 0.8), 40, t, 0.5);
      return { exposure: 1.05 };
    }, over(t) { drawStamp(E.ctx, t, { a: 44.0, b: 45.25, text: 'ERSTER KONSUL', y: 560, color: C.gold, size: 92, rot: -0.1 }); drawChip(E.ctx, t, { a: 43.5, b: 45.2, text: 'Staatsstreich des 18. Brumaire', y: 430 }); } },
  // ===== HERRSCHAFT
  { a: 45.25, b: 49.0, place: 'PARIS · 1804', run(t, l) {
      const s = S.cat; only(s.scene, P.napE, P.pope); s.crown.visible = true; bob(s.guests, t, 0.015, 3);
      const n = P.napE; n.root.position.set(0.3, 1.0, -20.4); idle(n, t); n.expr('flat', -0.3); hideIn(n.hatPivot, props.crownN);
      const p = P.pope; p.root.position.set(-2.6, 1.38 + 0.0, -22.0); sit(p); idle(p, t, 0.5, 5); p.expr('flat', 0.2); p.root.rotation.y = 0.3;
      const k = easeInOut(l / 3.75);
      placeCamera(E.camera, v3(lerp(0.4, 0.2, k), lerp(4.5, 2.4, k), lerp(4.5, -9.5, k)), v3(0, 2.2, -21), 46, t, 0.4);
      return { exposure: 1.05, bloom: 0.45, bloomTh: 0.8, warm: 0.5, flash: Math.max(0, 1 - l / 0.2) * 0.5 };
    }, over(t) { drawDateCard(E.ctx, t, { a: 45.35, b: 48.95, place: 'Notre-Dame', date: '2.12.1804' }); drawTimeline(E.ctx, t, { a: 45.6, b: 48.9, years: YEARS, hi: 1804 }); } },
  { a: 49.0, b: 52.75, place: 'NOTRE-DAME · 1804', run(t, l) {
      const s = S.cat; only(s.scene, P.napE, P.pope); bob(s.guests, t, 0.015, 3);
      const n = P.napE; n.root.position.set(0.3, 1.0, -20.4); n.root.rotation.y = 0.5 * (1 - smooth(1.4, 2.2, l)); idle(n, t, 0.6); n.expr('flat', -0.5);
      const grab = smooth(0.9, 1.5, l), up = smooth(1.6, 2.4, l), put = smooth(2.5, 3.2, l);
      if (l < 1.5) { s.crown.visible = true; hideIn(n.hatPivot, props.crownN); point(n, 'R', grab * 0.8, -0.2); n.root.rotation.y = 0.6 * grab; }
      else { s.crown.visible = false; use(n.hatPivot, props.crownN); props.crownN.position.set(0, -0.12 + (1 - put) * 0.55 + (1 - up) * -0.6, (1 - up) * 0.45); armsUp(n, 0.4 + up * 0.5 - put * 0.25, 0.15); }
      const p = P.pope; p.root.position.set(-2.6, 1.38, -22.0); sit(p); idle(p, t, 0.5, 5); p.root.rotation.y = 0.5; p.expr(l > 2.0 ? 'open' : 'flat', l > 2.0 ? 1 : 0.2); p.look(0.7, 0.3);
      placeCamera(E.camera, v3(-0.9 + l * 0.08, 2.6, -12.8 - l * 0.12), v3(-0.95, 2.0, -21.2), 46, t, 0.35);
      return { exposure: 1.05, bloom: 0.45, bloomTh: 0.8, warm: 0.5 };
    } },
  { a: 52.75, b: 56.6, place: 'PARIS · 1804', run(t, l) {
      const s = S.stu; only(s.scene); s.paper.visible = false; s.news.visible = false; s.code.visible = true;
      const k = easeInOut(l / 3.85);
      placeCamera(E.camera, v3(lerp(0.9, 0.35, k), lerp(1.9, 1.45, k), lerp(1.6, 0.75, k)), v3(0.15, 0.94, 0.05), 40, t, 0.3);
      return { exposure: 1.15, bloom: 0.4, warm: 0.4 };
    }, over(t) { drawDateCard(E.ctx, t, { a: 52.85, b: 56.55, place: 'Code civil', date: '21.03.1804' }); drawChip(E.ctx, t, { a: 54.4, b: 56.55, text: 'Gleichheit vor dem Gesetz – für Männer.\nFrauen blieben rechtlich benachteiligt.', y: 450, size: 30 }); } },
  { a: 56.6, b: 58.8, place: 'EUROPA · HEUTE', run(t, l) {
      const s = S.stu; only(s.scene); s.code.visible = true;
      placeCamera(E.camera, v3(-0.9 + l * 0.2, 1.25, 1.2), v3(0.1, 0.95, 0), 36, t, 0.3);
      return { exposure: 1.15, bloom: 0.5, warm: 0.5 };
    }, over(t) { drawChip(E.ctx, t, { a: 56.7, b: 58.75, text: 'In Frankreich bis heute gültig\n(vielfach geändert)', y: 450 }); } },
  { a: 58.8, b: 61.85, place: 'PARIS · 1800', run(t, l) {
      const s = S.stu; only(s.scene); s.code.visible = false; s.news.visible = true;
      placeCamera(E.camera, v3(-0.4, 1.75 - l * 0.08, 0.6), v3(-0.42, 0.88, 0.05), 40, t, 0.3);
      return { exposure: 1.1, warm: 0.2, sat: 0.9 };
    }, over(t) { drawStamp(E.ctx, t, { a: 59.9, b: 61.85, text: 'ZENSIERT', y: 820, size: 130 }); drawChip(E.ctx, t, { a: 59.0, b: 61.8, text: '1800: 60 von 73 Pariser\nZeitungen verboten', y: 450 }); } },
  { a: 61.85, b: 63.1, place: 'AUSTERLITZ · 1805', run(t, l) {
      const s = S.aus; only(s.scene, P.napG); const n = P.napG; const y = s.hy(0, 6); n.root.position.set(0, y, 6); n.root.rotation.y = Math.PI + 0.3; idle(n, t);
      use(n.armR.hand, props.scope); props.scope.position.set(0, 0, 0.05); n.armR.sh.rotation.set(-2.0, -0.4, 0.3); n.armR.el.rotation.set(-1.4, 0, 0); n.expr('flat', -0.7);
      placeCamera(E.camera, v3(2.6, y + 1.5, 9.8 - l * 0.6), v3(0, y + 1.3, 4.5), 40, t, 0.6);
      return { exposure: 1.05, warm: 0.5 };
    } },
  { a: 63.1, b: 65.45, place: 'AUSTERLITZ · 1805', run(t, l) {
      const s = S.aus; only(s.scene, P.napG); hideIn(P.napG.armR.hand, props.scope); const n = P.napG; const y0 = s.hy(0, 6); n.root.position.set(0, y0, 6); n.root.rotation.y = Math.PI + 0.3;
      props.regs.forEach((g, i) => { g.position.z = -14 - (i % 2) * 8 + l * 1.2; g.userData.men.forEach((m, j) => { m.position.y = s.hy(g.position.x + m.position.x, g.position.z + m.position.z) + Math.abs(Math.sin(t * 5 + j)) * 0.05; }); g.userData.flag.position.y = s.hy(g.position.x, g.position.z); g.userData.flag.userData.wave(t + i); });
      const k = easeInOut(l / 2.35);
      placeCamera(E.camera, v3(lerp(-1, 2, k), y0 + 2.6, 9), v3(0, 0.5, -20), 44, t, 0.4);
      return { exposure: 1.05, warm: 0.6 };
    }, over(t) { drawDateCard(E.ctx, t, { a: 63.15, b: 65.4, place: 'Austerlitz', date: '2.12.1805' }); } },
  { a: 65.45, b: 68.13, place: 'WIEN · 1806', run(t, l) {
      const s = S.ban; s.pole.userData.wave(t, 1); const f = s.pole.userData.flag; const k = smooth(0.5, 2.6, l); f.position.y = 6.5 - 1.45 / 2 - k * 4.2;
      placeCamera(E.camera, v3(1.0, 2.2, 9.5 - l * 0.5), v3(0.9, 3.6, 0), 42, t, 0.4);
      return { exposure: 1.0, sat: 0.85 };
    }, over(t) { drawChip(E.ctx, t, { a: 65.6, b: 68.1, text: '6.8.1806: Ende des Heiligen\nRömischen Reiches Deutscher Nation', y: 450 }); } },
  { a: 68.13, b: 71.34, place: 'EUROPA · 1810', map: true, run(t, l) {
      mp.hideAll(); props.empire.forEach((f, i) => { const k = clamp01((t - 68.3 - i * 0.22) / 0.3); f.visible = k > 0; f.scale.setScalar(Math.max(0.001, k)); f.userData.wave(t + i); });
      mapCam(t, 8, 46, 56, 0.55, 42, 9, 46.5, 64, easeInOut(l / 3.2));
      return {};
    }, over(t) { drawDateCard(E.ctx, t, { a: 68.25, b: 71.3, place: 'Europa', date: 'um 1810' }); drawChip(E.ctx, t, { a: 69.0, b: 71.3, text: 'Frankreich und abhängige Staaten\n(vereinfacht)', y: 450, size: 30 }); } },
  // ===== WENDEPUNKT
  { a: 71.34, b: 74.3, place: 'RUSSLAND · 1812', map: true, run(t, l) {
      mp.hideAll(); pinShow('mos', t, 72.4); pinShow('kow', t, 72.0);
      mapCam(t, 12, 50, 30, 0.55, 42, 30, 54, 26, easeInOut(l / 2.96));
      return { flash: Math.max(0, 1 - l / 0.2) * 0.5 };
    }, over(t) { drawDateCard(E.ctx, t, { a: 71.45, b: 74.25, place: 'Russland', date: 'Juni 1812' }); drawTimeline(E.ctx, t, { a: 71.7, b: 74.25, years: YEARS, hi: 1812 }); } },
  { a: 74.3, b: 76.95, place: 'RUSSLAND · 1812', map: true, run(t, l) {
      mp.hideAll(); pinShow('mos', t, 0); pinShow('kow', t, 0); props.ar.rus.set(smooth(74.4, 76.6, t));
      mapCam(t, 30, 54, 26, 0.55, 42, 32.5, 54.6, 23, easeInOut(l / 2.65));
      return {};
    }, over(t) { drawStat(E.ctx, t, { a: 74.4, b: 76.9, value: '600.000', count: { from: 0, to: 600000, fmt: (v) => Math.round(v / 1000) * 1000 > 0 ? (Math.round(v / 1000) * 1000).toLocaleString('de-DE') : '0' }, label: 'Soldaten ziehen nach Osten', source: 'Schätzungen schwanken (ca. 450.000 – 690.000)', y: 560 }); } },
  { a: 76.95, b: 80.9, place: 'MOSKAU · 1812', run(t, l) {
      const s = S.mos; only(s.scene, P.napO); const n = P.napO; n.root.position.set(0.2, 0, -8); n.root.rotation.y = Math.PI; idle(n, t); handsBehind(n);
      s.fires.forEach((f, i) => (f.intensity = 70 + Math.sin(t * 13 + i * 3) * 18 + Math.sin(t * 7.3 + i) * 12));
      s.flames.userData.update(t, (a, b, c, tt) => { const fp = [[-8, -26], [3, -27], [12, -25], [-15, -22], [7, -40], [-3, -38]][Math.floor(a * 6)]; const ph = (c + tt * 0.5) % 1; return [fp[0] + (b - 0.5) * 7, 2 + ph * 8, fp[1] + (c - 0.5) * 4]; });
      s.smoke.userData.update(t, (a, b, c, tt) => { const ph = (c + tt * 0.05) % 1; return [(a - 0.5) * 50 + ph * 8, 8 + ph * 30, -30 - b * 15]; });
      s.embers.userData.update(t, (a, b, c, tt) => { const ph = (c + tt * 0.15) % 1; return [(a - 0.5) * 40 + Math.sin(tt + b * 9) * 2, 1 + ph * 18, -16 - b * 20]; });
      const k = easeInOut(l / 3.95);
      placeCamera(E.camera, v3(lerp(1.3, 0.6, k), lerp(1.4, 1.7, k), lerp(-4.4, -5.6, k)), v3(0, 4, -30), 50, t, 0.5);
      return { exposure: 1.1, bloom: 0.7, bloomTh: 0.7, warm: 0.6 };
    }, over(t) { drawDateCard(E.ctx, t, { a: 77.05, b: 80.85, place: 'Moskau', date: 'Sept. 1812' }); } },
  { a: 80.9, b: 85.3, place: 'RÜCKZUG · WINTER 1812', run(t, l) {
      const s = S.win; only(s.scene);
      props.march.forEach((m, i) => { const z0 = -i * 1.1; m.position.z = z0 + l * 1.0 - 4; m.position.y = s.hy(m.position.x, m.position.z) + Math.abs(Math.sin(t * 3.2 + m.userData.ph)) * 0.04; m.rotation.z = Math.sin(t * 3.2 + m.userData.ph) * 0.05; });
      s.snow.userData.update(t, (a, b, c, tt) => [(a - 0.5) * 30 + Math.sin(tt * 0.7 + b * 6) * 0.6 + tt * 1.2 % 30 - 6, 12 - ((b * 12 + tt * 2.2) % 12), -c * 30 + 6]);
      const k = easeInOut(l / 4.4);
      placeCamera(E.camera, v3(lerp(3.2, 2.4, k), 1.3, lerp(1.5, -1.5, k)), v3(0, 1.0, -12), 46, t, 0.6);
      return { exposure: 1.0, sat: 0.7 };
    }, over(t) { drawDateCard(E.ctx, t, { a: 81.0, b: 85.25, place: 'Rückzug', date: 'Winter 1812' }); drawChip(E.ctx, t, { a: 83.2, b: 85.25, text: 'Kälte, Hunger, Krankheit, Kämpfe', y: 450 }); } },
  { a: 85.3, b: 88.6, place: 'LEIPZIG · 1813', map: true, run(t, l) {
      mp.hideAll(); pinShow('lei', t, 85.4); props.ar.l1.set(smooth(85.8, 87.4, t)); props.ar.l2.set(smooth(86.0, 87.6, t)); props.ar.l3.set(smooth(86.2, 87.8, t));
      mapCam(t, 13.5, 51.8, 16, 0.55, 42, 13.0, 51.6, 12, easeInOut(l / 3.3));
      return {};
    }, over(t) { drawDateCard(E.ctx, t, { a: 85.4, b: 88.55, place: 'Leipzig', date: 'Okt. 1813' }); drawChip(E.ctx, t, { a: 86.2, b: 88.55, text: 'Russland, Preußen, Österreich, Schweden\ngegen Napoleon', y: 450, size: 30 }); } },
  { a: 88.6, b: 90.6, place: 'FONTAINEBLEAU · 1814', run(t, l) {
      const s = S.stu; only(s.scene, P.napOH); s.code.visible = false; s.news.visible = false; s.paper.visible = true;
      const n = P.napOH; n.root.position.set(0, 0.03, -0.88); sit(n); idle(n, t, 0.4); n.neck.rotation.x = 0.45; n.expr('frown', 0.4); n.look(0, -0.8);
      n.armR.sh.rotation.set(-1.1, -0.3, 0); n.armR.el.rotation.set(-0.6, 0, 0); use(n.armR.hand, props.quill); props.quill.position.set(0, -0.02, 0.04); props.quill.rotation.set(0.6 + Math.sin(t * 9) * 0.1, 0, 0);
      n.armL.sh.rotation.set(-1.0, 0.3, 0); n.armL.el.rotation.set(-0.7, 0, 0);
      placeCamera(E.camera, v3(1.1, 1.75, 2.5 - l * 0.15), v3(0, 1.1, -0.5), 40, t, 0.3);
      return { exposure: 1.1, warm: 0.3, sat: 0.85 };
    }, over(t) { drawDateCard(E.ctx, t, { a: 88.7, b: 90.55, place: 'Abdankung', date: 'April 1814' }); } },
  { a: 90.6, b: 92.52, place: 'ELBA · 1814', map: true, run(t, l) {
      mp.hideAll(); pinShow('elb', t, 90.7); props.ar.elb.set(smooth(90.7, 92.2, t));
      mapCam(t, 7, 45, 18, 0.55, 42, 9.4, 43.4, 10, easeInOut(l / 1.92));
      return {};
    }, over(t) { drawDateCard(E.ctx, t, { a: 90.7, b: 92.5, place: 'Exil auf Elba', date: '1814' }); } },
  // ===== ENDE
  { a: 92.52, b: 96.44, place: 'FRANKREICH · 1815', map: true, run(t, l) {
      mp.hideAll(); pinShow('elb', t, 0); pinShow('gj', t, 93.3); pinShow('par', t, 95.0); props.ar.ret.set(smooth(92.7, 95.2, t));
      mapCam(t, 9.4, 43.4, 10, 0.55, 42, 5.5, 46.0, 17, easeInOut(l / 3.9));
      return {};
    }, over(t) { drawDateCard(E.ctx, t, { a: 92.6, b: 96.4, place: 'Rückkehr', date: 'März 1815' }); drawChip(E.ctx, t, { a: 94.9, b: 96.4, text: 'Die „Herrschaft der Hundert Tage“', y: 450 }); } },
  { a: 96.44, b: 101.15, place: 'WATERLOO · 1815', run(t, l) {
      const s = S.wat; only(s.scene); const h = props.mudHat; const y = s.hy(0, 1); h.position.set(0.1, y + 0.08, 1); h.rotation.set(-0.05, 0.4, 0.25); h.scale.setScalar(1.4);
      props.watFlags.forEach((f, i) => f.userData.wave(t + i * 2, 1.4));
      props.rain.userData.update(t, (a, b, c, tt) => [(a - 0.5) * 24 + 0.3 * tt, y + 9 - ((b * 10 + tt * 9) % 10), 4 - c * 24]);
      const k = easeInOut(l / 4.7);
      placeCamera(E.camera, v3(lerp(0.4, 0.7, k), y + lerp(1.0, 1.4, k), lerp(3.4, 4.4, k)), v3(0.15, y + 0.3, 0.6), 44, t, 0.4);
      return { exposure: 1.0, sat: 0.75 };
    }, over(t) { drawDateCard(E.ctx, t, { a: 96.55, b: 101.1, place: 'Waterloo', date: '18.06.1815' }); drawTimeline(E.ctx, t, { a: 97.0, b: 101.1, years: YEARS, hi: 1815 }); } },
  { a: 101.15, b: 104.55, place: 'SÜDATLANTIK · 1815', map: true, run(t, l) {
      mp.hideAll(); pinShow('ply', t, 101.2); pinShow('hel', t, 103.2); props.ar.hel.set(smooth(101.3, 103.5, t));
      mapCam(t, -4, 47, 30, 0.6, 42, -7, 6, 100, easeInOut(l / 3.4));
      return {};
    }, over(t) { drawChip(E.ctx, t, { a: 103.3, b: 104.5, text: '≈ 1.900 km vor der Küste Afrikas', y: 450 }); } },
  { a: 104.55, b: 108.37, place: 'ST. HELENA · 1821', run(t, l) {
      const s = S.stu; only(s.scene, P.napOH); s.code.visible = false; s.news.visible = false; s.paper.visible = false;
      s.chair.position.set(-2.6, 0, 1.2); s.chair.rotation.y = -0.93;
      const n = P.napOH; n.root.position.set(-2.6 - 0.08 * Math.sin(-0.93), 0.03, 1.2 - 0.08 * Math.cos(-0.93)); n.root.rotation.y = -0.93; sit(n); idle(n, t, 0.3); n.expr('frown', 0.2); n.look(0, 0);
      n.armL.sh.rotation.set(-0.7, 0, -0.1); n.armL.el.rotation.set(-0.7, 0, 0); n.armR.sh.rotation.set(-0.7, 0, 0.1); n.armR.el.rotation.set(-0.7, 0, 0);
      const k = easeInOut(l / 3.8);
      placeCamera(E.camera, v3(lerp(-3.2, -2.9, k), 1.6, lerp(4.2, 3.6, k)), v3(-2.5, 1.15, 1.0), 42, t, 0.3);
      return { exposure: 1.1, sat: 0.8, warm: 0.2 };
    }, after() { S.stu.chair.position.set(0, 0, -0.95); S.stu.chair.rotation.y = 0; },
    over(t) { drawDateCard(E.ctx, t, { a: 104.65, b: 108.3, place: 'St. Helena', date: '5.5.1821' }); drawTimeline(E.ctx, t, { a: 105.0, b: 108.3, years: YEARS, hi: 1821 }); } },
  { a: 108.37, b: 110.3, place: 'VERMÄCHTNIS', run(t, l) {
      const s = S.stu; only(s.scene); s.code.visible = true; s.news.visible = false; s.paper.visible = false; s.chair.position.set(0, 0, -0.95); s.chair.rotation.y = 0;
      placeCamera(E.camera, v3(0.5 + l * 0.05, 1.75 - l * 0.1, 1.3), v3(0.12, 0.93, 0.0), 40, t, 0.2);
      return { exposure: 1.2, bloom: 0.6, bloomTh: 0.7, warm: 0.6 };
    } },
  { a: 110.3, b: 113.1, place: 'NAPOLEONISCHE KRIEGE', run(t, l) {
      const s = S.dark; only(s.scene); props.candles.forEach((c, i) => { const f = c.userData.flame; f.scale.set(0.018, 0.04 * (1 + Math.sin(t * 11 + i) * 0.15), 0.018); });
      placeCamera(E.camera, v3(0, 3.6 - l * 0.3, 6.5 - l * 0.4), v3(0, 0.0, -0.5), 40, t, 0.3);
      return { exposure: 0.85, bloom: 0.6, bloomTh: 0.8, warm: 0.5 };
    }, over(t) { drawStat(E.ctx, t, { a: 110.45, b: 113.05, value: '3 – 6 MIO.', label: 'Tote in den Napoleonischen Kriegen', source: 'Schätzungen für 1803 – 1815', y: 600, color: '#f2f2f2' }); } },
  { a: 113.1, b: END, place: 'MYTHOS · GRÖSSE', run(t, l) {
      const s = S.stud; only(s.scene, P.napG); const n = P.napG; props.ruler.visible = true; props.hline.visible = l > 2.93;
      n.setHat(null); n.root.position.set(0.05, 0, -0.35); idle(n, t); handInVest(n); n.expr(l > 1.2 ? 'smile' : 'frown', l > 1.2 ? 0.3 : -0.6); n.look(l > 1.2 ? -0.5 : 0, 0);
      props.hline.scale.x = Math.max(0.01, smooth(2.9, 3.4, l));
      const k = easeInOut(l / 6.5);
      placeCamera(E.camera, v3(lerp(0.2, -0.1, k), 1.25, lerp(4.6, 4.0, k)), v3(-0.25, 1.05, -0.4), 40, t, 0.25);
      return { exposure: 1.05, flash: Math.max(0, 1 - l / 0.2) * 0.4 };
    }, after() { P.napG.setHat('bicorne'); },
    over(t) { drawStamp(E.ctx, t, { a: 114.25, b: 116.0, text: 'MYTHOS: KLEIN', y: 520, size: 110 }); drawStat(E.ctx, t, { a: 116.0, b: END, value: '1,69 m', label: 'Napoleons Größe (ca.)', source: 'für seine Zeit durchschnittlich', y: 520, color: C.gold });
      drawChip(E.ctx, t, { a: 117.3, b: END, text: 'Der Mythos stammt u. a. aus britischen Karikaturen', y: 1560, size: 28 }); } },
];

export function renderFrame(t, type = 'image/jpeg') {
  const ctx = E.ctx;
  if (t >= END) { const sh = shots[shots.length - 1]; sh.run(END - 0.001, END - 0.001 - sh.a); E.render(currentScene(sh), t, {}); drawEndCard(ctx, t, { a: END }); return E.out.toDataURL(type, 0.93); }
  const i = shots.findIndex((s) => t >= s.a && t < s.b); const sh = shots[i];
  for (const o of shots) if (o !== sh && o.after) o.after();
  const post = sh.run(t, t - sh.a) || {};
  E.render(currentScene(sh), t, post);
  drawHeader(ctx, t, { place: sh.place, a: sh.a });
  if (sh.over) sh.over(t);
  drawSubtitles(ctx, chunks, t);
  return E.out.toDataURL(type, 0.93);
}
// Szene des Shots bestimmen: die zuletzt per only()/use() belegte Szene
const sceneOf = new Map();
function currentScene(sh) {
  if (sh.map) return mp.scene;
  if (!sceneOf.has(sh)) {
    const src = sh.run.toString(); const m = src.match(/S\.(\w+)/); sceneOf.set(sh, S[m[1]].scene);
  }
  return sceneOf.get(sh);
}
export function renderCover() {
  const t = 2.6; const sh = shots[0]; sh.run(t, t);
  E.render(S.cat.scene, t, { exposure: 1.05, bloom: 0.45, bloomTh: 0.8, warm: 0.5 });
  const ctx = E.ctx; drawHeader(ctx, t, { place: 'FOLGE 1' });
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = '170px Anton'; ctx.lineWidth = 22; ctx.strokeStyle = C.stroke; ctx.strokeText('NAPOLEON', CX, 1240); ctx.fillStyle = '#fff'; ctx.fillText('NAPOLEON', CX, 1240);
  ctx.font = '700 70px Oswald'; ctx.lineWidth = 12; ctx.strokeText('VOM AUSSENSEITER', CX, 1385); ctx.fillStyle = C.gold; ctx.fillText('VOM AUSSENSEITER', CX, 1385);
  ctx.strokeText('ZUM KAISER', CX, 1470); ctx.fillText('ZUM KAISER', CX, 1470); ctx.restore();
  return E.out.toDataURL('image/png');
}

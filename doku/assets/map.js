// Animierte 3D-Landkarte (Mercator) aus Natural-Earth-Küstenlinien (world-atlas, land-10m).
// Keine modernen Grenzen: nur Küsten, Meere, Orte, Pfeile und Fahnen.
import * as THREE from 'three';
import { feature } from '/node_modules/topojson-client/src/index.js';
import { createStage, canvasTex, M, CYL, SPH, flagPole } from '/assets/stage.js';
import { mat } from '/assets/chibi.js';
import { rng, fbm } from '/assets/lib.js';

const D2R = Math.PI / 180;
const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * D2R) / 2)) / D2R;
// Weltkoordinaten: 1 Einheit = 1 Längengrad
export const geo = (lon, lat, y = 0) => new THREE.Vector3(lon - 10, y, -(merc(lat) - merc(46)));

async function drawLand(g, land, box, W, H, style) {
  const [lon0, lon1, lat0, lat1] = box; const y0 = merc(lat1), y1 = merc(lat0);
  const P = (lon, lat) => [((lon - lon0) / (lon1 - lon0)) * W, ((y0 - merc(Math.max(-80, Math.min(80, lat)))) / (y0 - y1)) * H];
  // Meer
  const sg = g.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, style.sea1); sg.addColorStop(1, style.sea2); g.fillStyle = sg; g.fillRect(0, 0, W, H);
  // feines Gitter
  g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 2;
  for (let lo = Math.ceil(lon0 / 10) * 10; lo <= lon1; lo += 10) { const [x] = P(lo, 0); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let la = Math.ceil(lat0 / 10) * 10; la <= lat1; la += 10) { const [, y] = P(0, la); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  const path = new Path2D();
  for (const f of land.features) {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const poly of polys) for (const ring of poly) {
      let minLon = 999, maxLon = -999, minLat = 999, maxLat = -999; for (const [lo, la] of ring) { minLon = Math.min(minLon, lo); maxLon = Math.max(maxLon, lo); minLat = Math.min(minLat, la); maxLat = Math.max(maxLat, la); }
      if (maxLon < lon0 - 2 || minLon > lon1 + 2 || maxLat < lat0 - 2 || minLat > lat1 + 2) continue;
      ring.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? path.lineTo(x, y) : path.moveTo(x, y); }); path.closePath();
    }
  }
  // Flachwasser-Saum
  g.save(); g.strokeStyle = style.shallow; g.lineWidth = style.shallowW; g.lineJoin = 'round'; g.stroke(path); g.restore();
  g.save(); g.strokeStyle = style.shallow2; g.lineWidth = style.shallowW * 0.45; g.lineJoin = 'round'; g.stroke(path); g.restore();
  g.fillStyle = style.land; g.fill(path, 'evenodd');
  // Relief-Rauschen nur auf Land
  g.save(); g.clip(path, 'evenodd');
  const img = g.getImageData(0, 0, W, H); const d = img.data; const r = rng(4);
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
    const i = (y * W + x) * 4; if (d[i + 2] > d[i] + 10) continue; // Meer überspringen
    const n = fbm(x / W * 40, y / H * 40, 3) * 26 + fbm(x / W * 160, y / H * 160, 2) * 8;
    d[i] += n; d[i + 1] += n * 0.95; d[i + 2] += n * 0.7;
  }
  g.putImageData(img, 0, 0); g.restore();
  g.strokeStyle = style.coast; g.lineWidth = style.coastW; g.lineJoin = 'round'; g.stroke(path);
  return P;
}

export async function createMap() {
  const topo = await (await fetch('/node_modules/world-atlas/land-10m.json')).json();
  const land = feature(topo, topo.objects.land);
  const st = createStage({ noSky: true, top: '#20374f', sun: [-6, 20, 10], sunI: 2.6, hemiI: 1.6, hemiSky: '#ffffff', hemiGround: '#88a', shadowSize: 30 });
  const scene = st.scene;
  const style = { sea1: '#4f86a8', sea2: '#3f7397', land: '#ead9ad', coast: '#7b6a4a', coastW: 3, shallow: 'rgba(160,210,225,0.55)', shallowW: 22, shallow2: 'rgba(190,230,238,0.6)' };
  // Welt (grob) + Europa (fein)
  const mk = async (box, W, H, y, st2) => {
    const tex = canvasTex(W, H, () => {}); const c = tex.image; const g = c.getContext('2d');
    await drawLand(g, land, box, W, H, st2); tex.needsUpdate = true; tex.anisotropy = 8;
    const a = geo(box[0], box[3]), b = geo(box[1], box[2]);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(b.x - a.x, b.z - a.z), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }));
    pl.rotation.x = -Math.PI / 2; pl.position.set((a.x + b.x) / 2, y, (a.z + b.z) / 2); pl.receiveShadow = true; scene.add(pl); return pl;
  };
  await mk([-45, 60, -30, 68], 2048, 2048, -0.02, { ...style, shallowW: 10, coastW: 2 });
  await mk([-13, 48, 33, 62], 4096, 2960, 0, style);
  // Meeresnamen
  const seaLabel = (txt, lon, lat, s = 1) => { const p = label(txt, { color: 'rgba(225,240,250,0.85)', font: 'italic 600 64px Montserrat', bg: null, w: 4.2 * s, h: 0.9 * s }); p.position.copy(geo(lon, lat, 0.03)); p.rotation.x = -Math.PI / 2; scene.add(p); return p; };
  const landLabel = (txt, lon, lat, s = 1) => { const p = label(txt, { color: 'rgba(110,84,48,0.6)', font: '700 80px Oswald', bg: null, w: 4.2 * s, h: 0.9 * s }); p.position.copy(geo(lon, lat, 0.03)); p.rotation.x = -Math.PI / 2; scene.add(p); return p; };
  landLabel('FRANKREICH', 2.4, 46.6, 1.3); landLabel('RUSSLAND', 40, 57.5, 2.2); landLabel('AFRIKA', 18, 8, 4);
  seaLabel('MITTELMEER', 17, 35.3, 1.1); seaLabel('ATLANTIK', -22, 44, 1.6); seaLabel('NORDSEE', 3.5, 56, 0.8); seaLabel('OSTSEE', 19.5, 56.3, 0.7); seaLabel('SÜDATLANTIK', -18, -8, 2.2);

  // ---- Elemente
  const pins = {}; const arrows = []; const flags = [];
  function pin(id, lon, lat, text, { color = '#d8392f', size = 1, side = 1, labelOn = true } = {}) {
    const g = new THREE.Group(); g.position.copy(geo(lon, lat)); scene.add(g);
    const stem = M(g, CYL, '#2a2a2a', [0, 0.35 * size, 0], [0, 0, 0], [0.03 * size, 0.7 * size, 0.03 * size]);
    const head = M(g, SPH, mat(color, { rough: 0.35 }), [0, 0.75 * size, 0], [0, 0, 0], 0.16 * size);
    const ring = M(g, new THREE.RingGeometry(0.2, 0.28, 32), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false }), [0, 0.02, 0], [-Math.PI / 2, 0, 0], size, false);
    let lb = null; if (labelOn) { lb = label(text, { w: 2.3 * size, h: 0.6 * size, font: '700 150px Oswald' }); lb.position.set(side * 1.4 * size, 0.98 * size, 0); g.add(lb); }
    pins[id] = { g, head, ring, lb, base: size }; g.visible = false; return pins[id];
  }
  // Pfeil entlang Punktliste [[lon,lat],...]
  function arrow(id, pts, { color = '#d8392f', width = 0.35, y = 0.06, head = 0.9 } = {}) {
    const curve = new THREE.CatmullRomCurve3(pts.map(([lo, la]) => geo(lo, la, y)), false, 'centripetal');
    const N = 120; const geoR = new THREE.BufferGeometry(); const pos = new Float32Array((N + 1) * 2 * 3); geoR.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const idx = []; for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geoR.setIndex(idx);
    const m = new THREE.Mesh(geoR, new THREE.MeshStandardMaterial({ color, roughness: 0.5, side: THREE.DoubleSide, emissive: color, emissiveIntensity: 0.15 }));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(width * 1.3, head, 3), m.material); tip.castShadow = true; m.castShadow = true;
    scene.add(m, tip);
    const a = { id, m, tip, curve, set(p) {
      p = Math.max(0.0001, Math.min(1, p)); m.visible = tip.visible = p > 0.002;
      for (let i = 0; i <= N; i++) {
        const u = (i / N) * p; const c = curve.getPointAt(u); const tg = curve.getTangentAt(u); const nx = -tg.z, nz = tg.x; const l = Math.hypot(nx, nz) || 1;
        const w = width * (0.55 + 0.45 * Math.min(1, i / N * 4));
        pos[i * 6] = c.x + nx / l * w; pos[i * 6 + 1] = c.y; pos[i * 6 + 2] = c.z + nz / l * w; pos[i * 6 + 3] = c.x - nx / l * w; pos[i * 6 + 4] = c.y; pos[i * 6 + 5] = c.z - nz / l * w;
      }
      geoR.attributes.position.needsUpdate = true; geoR.computeVertexNormals();
      const e = curve.getPointAt(p), tg = curve.getTangentAt(p); tip.position.copy(e).addScaledVector(tg, head * 0.35); tip.position.y = y + 0.02;
      tip.rotation.set(0, 0, 0); tip.lookAt(e.clone().add(tg)); tip.rotateX(Math.PI / 2);
    } };
    a.set(0); m.visible = tip.visible = false; arrows.push(a); return a;
  }
  function flag(lon, lat, kind = 'fr', s = 1) { const f = flagPole(kind, { h: 1.6 * s, w: 0.75 * s, fh: 0.48 * s }); f.position.copy(geo(lon, lat)); f.visible = false; scene.add(f); flags.push(f); return f; }
  function hideAll() { for (const p of Object.values(pins)) p.g.visible = false; for (const a of arrows) a.m.visible = a.tip.visible = false; for (const f of flags) f.visible = false; }
  // Pin „aufploppen“ (k 0..1)
  function showPin(p, k, t) { p.g.visible = k > 0; const s = k <= 0 ? 0 : 1 + 0.25 * Math.sin(Math.min(1, k) * Math.PI) ; p.g.scale.setScalar(Math.min(1, k * 1.6) * s); p.ring.scale.setScalar(1 + ((t * 0.8) % 1) * 1.6); p.ring.material.opacity = 0.8 * (1 - ((t * 0.8) % 1)); }
  return { scene, st, pin, arrow, flag, pins, arrows, flags, hideAll, showPin, geo };
}

// Beschriftungs-Schild (immer flach zur Kamera gedreht, wenn gewünscht)
export function label(text, { w = 2.6, h = 0.62, font = '700 92px Oswald', color = '#ffffff', bg = '#14203a', border = '#ffc83a' } = {}) {
  const tex = canvasTex(512 * 2, Math.round(512 * 2 * h / w), (g, W, H) => {
    if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(6, 6, W - 12, H - 12, H * 0.25); g.fill(); if (border) { g.lineWidth = 10; g.strokeStyle = border; g.stroke(); } }
    g.fillStyle = color; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = parseInt(font.match(/(\d+)px/)[1]);
    while (g.measureText(text).width > W * 0.86 && fs > 10) { fs -= 4; g.font = font.replace(/\d+px/, fs + 'px'); } g.fillText(text, W / 2, H / 2 + 4);
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: !!bg ? true : true, transparent: true })); sp.scale.set(w, h, 1);
  if (!bg) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); return pl; }
  return sp;
}

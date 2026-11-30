// FROM ZERO TO LEGEND – parametric character (stylised realistic 3D figure)
// Head: own ring-based mesh (profile curves + facial features), facial expressions as morph targets,
// eyes with iris texture and clearcoat gloss, procedural hairstyles, kits with number/name.
// Skeleton: hips -> spine -> chest -> neck -> head, shoulder/elbow/wrist, hip/knee/ankle.
import * as THREE from 'three';
import { rng, noise2, fbm, clamp01, lerp, smooth } from './lib.js';

const G = (x, s) => Math.exp(-(x * x) / (2 * s * s));
const interp = (pts, y) => { // pts: [[y, v], ...] descending y; Catmull-Rom (smooth, no terraces)
  if (y >= pts[0][0]) return pts[0][1];
  const n = pts.length; if (y <= pts[n - 1][0]) return pts[n - 1][1];
  let i = 1; while (y < pts[i][0]) i++;
  const [y0, v0] = pts[i - 1], [y1, v1] = pts[i];
  const tan = (k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); };
  const h = y1 - y0, t = (y - y0) / h, m0 = tan(i - 1) * h, m1 = tan(i) * h;
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * v0 + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * v1 + (t3 - t2) * m1;
};

// ------------------------------------------------------------ Head profile (unit: head height ≈ 1.13)
const YTOP = 0.5, YBOT = -0.52;
const PROF = {
  man: {
    a: [[0.5, 0], [0.45, 0.2], [0.38, 0.305], [0.24, 0.35], [0.1, 0.36], [0.0, 0.355], [-0.08, 0.36], [-0.18, 0.342], [-0.28, 0.318], [-0.36, 0.288], [-0.42, 0.235], [-0.47, 0.16], [-0.5, 0.09], [-0.52, 0]],
    zf: [[0.5, 0], [0.45, 0.2], [0.38, 0.32], [0.26, 0.41], [0.14, 0.445], [0.08, 0.46], [0.0, 0.44], [-0.12, 0.45], [-0.26, 0.455], [-0.36, 0.445], [-0.44, 0.42], [-0.49, 0.35], [-0.51, 0.24], [-0.52, 0]],
    zb: [[0.5, 0], [0.45, 0.26], [0.36, 0.42], [0.2, 0.52], [0.05, 0.52], [-0.08, 0.46], [-0.2, 0.34], [-0.3, 0.2], [-0.4, 0.07], [-0.48, 0.01], [-0.52, 0]],
    n: [[0.5, 2.1], [0.2, 2.25], [-0.1, 2.45], [-0.32, 2.9], [-0.45, 2.4], [-0.52, 2.0]],
  },
  child: { // larger cranium, small rounded lower face
    a: [[0.5, 0], [0.45, 0.24], [0.38, 0.35], [0.24, 0.4], [0.1, 0.405], [-0.02, 0.4], [-0.12, 0.39], [-0.22, 0.362], [-0.32, 0.31], [-0.4, 0.24], [-0.46, 0.16], [-0.5, 0.075], [-0.52, 0]],
    zf: [[0.5, 0], [0.45, 0.24], [0.38, 0.36], [0.26, 0.44], [0.12, 0.47], [0.02, 0.46], [-0.08, 0.45], [-0.2, 0.46], [-0.3, 0.44], [-0.4, 0.4], [-0.47, 0.32], [-0.51, 0.2], [-0.52, 0]],
    zb: [[0.5, 0], [0.45, 0.3], [0.36, 0.46], [0.2, 0.55], [0.05, 0.55], [-0.1, 0.47], [-0.22, 0.34], [-0.32, 0.18], [-0.42, 0.06], [-0.48, 0.01], [-0.52, 0]],
    n: [[0.5, 2.0], [-0.52, 2.05]],
  },
};

function headShape(f, ex) {
  // f: face params, ex: expression {smile, open, sad, frown}
  const ch = f.child || 0, fem = f.female || 0;
  const P = (key, y) => lerp(interp(PROF.man[key], y), interp(PROF.child[key], y), ch);
  const fy = (y0) => y0 * lerp(1, 0.84, ch) - 0.065 * ch;     // feature height: children's face sits lower/smaller
  const fx = lerp(1, 0.86, ch);
  const eyeY = fy(0.0), browY = fy(0.085), noseTip = fy(-0.15), mouthY = fy(-0.27), chinY = fy(-0.43);
  return (theta, y) => {
    const s = Math.sin(theta), c = Math.cos(theta);
    let a = P('a', y), zf = P('zf', y), zb = P('zb', y), n = P('n', y);
    // jaw: wider/narrower, square (jaw parameter), softer for women
    const jawBand = G((y - fy(-0.35)) / (0.09), 1);
    a *= 1 + (f.jaw - 1) * 0.6 * jawBand - fem * 0.07 * jawBand;
    n += (f.jaw - 1) * 1.2 * jawBand - fem * 0.5 * jawBand;
    // cheekbones
    a *= 1 + 0.03 * (f.cheek ?? 1) * G((y - fy(-0.06)) / 0.08, 1);
    const pw = 2 / n;
    let x = a * Math.sign(s) * Math.pow(Math.abs(s), pw);
    let z = (c >= 0 ? zf : zb) * Math.sign(c) * Math.pow(Math.abs(c), pw);
    if (c > 0) {
      const front = Math.pow(c, 3);
      const X = x / fx;
      let dz = 0;
      // brow ridge + forehead
      dz += 0.022 * (f.brow ?? 1) * G((y - browY) / 0.03, 1) * G(X / 0.26, 1);
      // eye sockets
      dz -= 0.05 * G((Math.abs(X) - 0.15) / 0.08, 1) * G((y - eyeY) / 0.055, 1);
      // nose: bridge -> tip, with nose wings
      const nb = f.nose ?? 1;
      const along = clamp01((browY - 0.02 - y) / (browY - 0.02 - noseTip));
      const under = y < noseTip ? G((y - noseTip) / 0.035, 1) : 1;
      const nW = lerp(0.03, 0.05, along) * (1 + ch * 0.2);
      dz += nb * lerp(0.02, 0.13 * lerp(1, 0.55, ch), Math.pow(along, 1.4)) * G(X / nW, 1) * (y < noseTip ? under : 1) * (y > browY ? 0 : 1);
      dz += nb * 0.035 * G((Math.abs(X) - 0.058) / 0.025, 1) * G((y - (noseTip - 0.02)) / 0.03, 1);
      // nasolabial folds / cheek hollows
      dz -= 0.012 * G((Math.abs(X) - 0.23) / 0.05, 1) * G((y - fy(-0.2)) / 0.07, 1) * (1 - ch);
      dz += 0.02 * ch * G((Math.abs(X) - 0.25) / 0.09, 1) * G((y - fy(-0.18)) / 0.08, 1); // chubby cheeks
      // mouth (muzzle + lips) incl. expressions
      const sm = ex.smile || 0, op = ex.open || 0, sad = ex.sad || 0;
      const mw = 0.105 * (f.lips ?? 1) * (1 + 0.2 * sm * (f.smileK ?? 1) - 0.05 * op);
      const corner = clamp01(Math.abs(X) / mw);
      const curve = (sm * 0.035 * (f.smileK ?? 1) - sad * 0.025) * corner * corner;       // corners up/down
      const upY = mouthY + 0.03 + curve + op * 0.03, loY = mouthY - 0.028 + curve - op * 0.11;
      dz += 0.04 * G(X / 0.2, 1) * G((y - mouthY) / 0.09, 1);           // muzzle
      const lipMask = G(X / mw, 1) ** 0.6 * (Math.abs(X) < mw * 1.25 ? 1 : 0);
      const lipFull = f.lipFull ?? 1;
      const bow = 1 - 0.35 * G(X / 0.025, 1) + 0.15 * G((Math.abs(X) - 0.035) / 0.02, 1);
      dz += 0.03 * lipFull * lipMask * G((y - upY * 1 - 0.004 * bow) / 0.02, 1) * bow;
      dz += 0.036 * lipFull * lipMask * G((y - loY) / 0.024, 1);
      // gap between the lips (dark cavity; opening = jaw moves down)
      const gapC = (upY + loY) / 2 + 0.008, gapH = 0.004 + op * 0.06;
      if (Math.abs(X) < mw * 1.05 && Math.abs(y - gapC) < gapH + 0.006) dz -= (0.05 + op * 0.12) * G(X / (mw * 0.85), 1) * (1 - clamp01((Math.abs(y - gapC) - gapH) / 0.006));
      // chin
      dz += 0.025 * (f.chin ?? 1) * G(X / 0.1, 1) * G((y - chinY) / 0.05, 1);
      dz -= 0.008 * G(X / 0.03, 1) * G((y - chinY - 0.01) / 0.02, 1) * (f.dimple ?? 0);
      // jaw drops when the mouth opens: everything below the mouth moves down
      if (op > 0 && y < mouthY) { const k = clamp01((mouthY - y) / 0.08) * op; z -= 0.0; y = y - 0.07 * k; }
      z += dz * front;
      // brow movement: inner brows up when sad
      if (sad > 0) z += 0;
    }
    return [x, y, z];
  };
}

function buildHeadGeometry(f) {
  const RINGS = 170, SEG = 104;
  const pos = [], uv = [], idx = [];
  const shapes = { base: headShape(f, {}), smile: headShape(f, { smile: 1 }), open: headShape(f, { open: 1 }), sad: headShape(f, { sad: 1 }) };
  const arr = { base: [], smile: [], open: [], sad: [] };
  for (let r = 0; r <= RINGS; r++) {
    const v = r / RINGS; const y = lerp(YTOP, YBOT, v);
    for (let s = 0; s <= SEG; s++) {
      const u = s / SEG; const th = u * Math.PI * 2 + Math.PI;
      for (const k in shapes) arr[k].push(...shapes[k](th, y));
      uv.push(u, 1 - v);
    }
  }
  for (let r = 0; r < RINGS; r++) for (let s = 0; s < SEG; s++) {
    const a = r * (SEG + 1) + s, b = a + SEG + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(arr.base, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.morphAttributes.position = ['smile', 'open', 'sad'].map((k) => new THREE.Float32BufferAttribute(arr[k].map((v, i) => v - arr.base[i]), 3));
  g.morphTargetsRelative = true;
  g.computeVertexNormals();
  return { geo: g, shape: shapes.base };
}

// ------------------------------------------------------------ Textures
function hex(c) { const k = new THREE.Color(c); const o = {}; k.getRGB(o, THREE.SRGBColorSpace); return [o.r * 255, o.g * 255, o.b * 255]; }

function skinTexture(f, hair, shape) {
  const Wt = 1024 * (f.texRes || 1), Ht = 512 * (f.texRes || 1); const cv = document.createElement('canvas'); cv.width = Wt; cv.height = Ht;
  const g = cv.getContext('2d'); const img = g.createImageData(Wt, Ht); const d = img.data;
  const base = hex(f.skin), lip = hex(f.lipColor || '#a8605a'), blush = hex('#c8685a'), stub = hex(hair.color || '#1a120d');
  const ch = f.child || 0; const fy = (y0) => y0 * lerp(1, 0.84, ch) - 0.065 * ch; const fx = lerp(1, 0.86, ch);
  const mouthY = fy(-0.27), eyeY = fy(0.0);
  const hl = hairline(hair, ch);
  for (let py = 0; py < Ht; py++) {
    const y = lerp(YTOP, YBOT, py / (Ht - 1));
    for (let px = 0; px < Wt; px++) {
      const th = (px / Wt) * Math.PI * 2 + Math.PI; const s = Math.sin(th), c = Math.cos(th);
      const [x] = shape(th, y); const X = x / fx;
      let col = [...base];
      const tr = f.texRes || 1; const n = fbm(px / (40 * tr), py / (40 * tr), 3) * 10 + fbm(px / (6 * tr), py / (6 * tr), 2) * 5;  // pores/irregularity
      col = col.map((v) => v + n);
      if (c > 0) {
        // blush on cheeks/nose, warmer lips
        const bl = G((Math.abs(X) - 0.22) / 0.08, 1) * G((y - fy(-0.1)) / 0.07, 1) * 0.12 + G(X / 0.04, 1) * G((y - fy(-0.14)) / 0.04, 1) * 0.05;
        col = col.map((v, i) => lerp(v, blush[i], bl * c));
        const mw = 0.105 * (f.lips ?? 1);
        const dy = y - mouthY - 0.006; const bowT = dy > 0 ? 0.034 * (1 - 0.25 * G(X / 0.02, 1)) : 0.04;
        const dd = (X / mw) ** 2 + (dy / bowT) ** 2;
        const lm = (1 - smooth(0.75, 1.0, dd)) * c;
        col = col.map((v, i) => lerp(v, lip[i] * (dy > 0 ? 0.92 : 1.05), lm * 0.8));
        // dark mouth line
        const cav = (1 - smooth(0.0025, 0.006, Math.abs(dy))) * (1 - smooth(0.85, 1.0, Math.abs(X) / mw)) * c;
        col = col.map((v, i) => lerp(v, [52, 22, 20][i], cav * 0.85));
        // eye area: slightly darker, lash line
        const eyeA = G((Math.abs(X) - 0.15) / 0.085, 1) * G((y - eyeY) / 0.06, 1);
        col = col.map((v) => v * (1 - 0.12 * eyeA * c));
        // stubble / beard shadow (adults)
        if (f.stubble) {
          const jaw = clamp01((fy(-0.15) - y) / 0.08) * (1 - G(X / 0.06, 1) * G((y - mouthY) / 0.03, 1) * 0.6) * (1 - G((y - mouthY) / 0.02, 1) * G(X / mw, 1));
          const upper = G((y - (mouthY + 0.06)) / 0.025, 1) * G(X / 0.12, 1);
          const m = clamp01(Math.max(jaw * clamp01((0.38 - Math.abs(X)) / 0.1 + 0.3), upper)) * f.stubble * (0.6 + 0.4 * noise2(px / 3, py / 3));
          col = col.map((v, i) => lerp(v, stub[i] * 0.6 + v * 0.4, m * 0.5));
        }
      }
      // short hair / fade on the scalp (region above the hairline)
      const hm = hairMask(hl, th, y);
      if (hm > 0) { const hn = 0.6 + 0.4 * Math.abs(noise2(px / 1.3, py / 1.3)); const fadeK = hair.style === 'quiff' ? 0.8 + 0.2 * smooth(-0.05, 0.25, y) : 1; const fc = [48 * hn + stub[0] * 0.3, 46 * hn + stub[1] * 0.3, 48 * hn + stub[2] * 0.3]; col = col.map((v, i) => lerp(v, fc[i], hm * fadeK * (hair.fadeDark ?? 0.9))); }
      const i = (py * Wt + px) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function hairline(hair, ch) {
  // y of the hairline as a function of the angle (0 = front)
  const front = hair.front ?? 0.31 - ch * 0.04, temple = hair.temple ?? 0.24, side = hair.side ?? 0.06, back = hair.back ?? -0.32;
  return (th) => {
    const c = Math.cos(th); const a = Math.acos(c); // 0 front .. π back
    if (a < 0.5) return lerp(front, temple, smooth(0.1, 0.5, a));
    if (a < 1.35) return lerp(temple, side + 0.1, smooth(0.5, 1.0, a)) - 0.1 * smooth(1.0, 1.35, a);
    return lerp(side, back, smooth(1.35, 2.4, a));
  };
}
function hairMask(hl, th, y) { if (!hl) return 0; const h = hl(th); return clamp01((y - h) / 0.025); }

function eyeTexture(color) {
  const S = 256; const cv = document.createElement('canvas'); cv.width = S * 2; cv.height = S;
  const g = cv.getContext('2d'); const img = g.createImageData(S * 2, S); const d = img.data; const ic = hex(color);
  for (let py = 0; py < S; py++) for (let px = 0; px < S * 2; px++) {
    const u = px / (S * 2), v = py / S; const phi = u * Math.PI * 2, the = v * Math.PI;
    const x = -Math.cos(phi) * Math.sin(the), y = Math.cos(the), z = Math.sin(phi) * Math.sin(the);
    const ang = Math.acos(Math.max(-1, Math.min(1, z))); const rad = Math.atan2(y, x);
    let col;
    if (ang < 0.2) col = [6, 5, 5];
    else if (ang < 0.5) {
      const k = (ang - 0.2) / 0.3; const str = 0.75 + 0.25 * Math.sin(rad * 37 + noise2(rad * 6, k * 4) * 3);
      col = ic.map((c) => c * str * (0.65 + 0.6 * k) * (1 - 0.6 * Math.pow(k, 6)));
    } else { const veins = 1 - 0.06 * Math.max(0, noise2(px / 10, py / 10)); col = [236 * veins, 226 * veins, 218 * veins]; const sh = smooth(0.5, 1.6, ang); col = col.map((c) => c * (1 - 0.25 * sh)); }
    const i = (py * S * 2 + px) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Kit texture (cylinder UV: u=0 front, 0.5 back; v=0 bottom)
export function kitTexture(o) {
  const Wt = 1024, Ht = 512; const cv = document.createElement('canvas'); cv.width = Wt; cv.height = Ht; const g = cv.getContext('2d');
  g.fillStyle = o.shirt; g.fillRect(0, 0, Wt, Ht);
  if (o.pattern === 'hoops') { g.fillStyle = o.shirt2; const n = 7; for (let i = 0; i < n; i++) if (i % 2) g.fillRect(0, Ht * (i / n), Wt, Ht / n); }
  if (o.pattern === 'stripes') { g.fillStyle = o.shirt2; for (let i = 0; i < 14; i++) if (i % 2) g.fillRect(Wt * (i / 14), 0, Wt / 14, Ht); }
  if (o.pattern === 'sash') { g.fillStyle = o.shirt2; g.save(); g.translate(Wt * 0.0, Ht * 0.5); g.rotate(-0.5); g.fillRect(-120, -40, 260, 80); g.restore(); }
  if (o.trim) { g.fillStyle = o.trim; g.fillRect(0, Ht - 26, Wt, 26); g.fillRect(0, 0, Wt, 10); }
  // subtle fabric texture + folds
  const img = g.getImageData(0, 0, Wt, Ht); const d = img.data;
  for (let y = 0; y < Ht; y++) for (let x = 0; x < Wt; x++) { const i = (y * Wt + x) * 4; const n = (x + y) % 3 === 0 ? -6 : 3; const fold = fbm(x / 120, y / 70, 3) * 26; for (let c = 0; c < 3; c++) d[i + c] = Math.max(0, Math.min(255, d[i + c] + n + fold)); }
  g.putImageData(img, 0, 0);
  const num = (txt, cx, cy, size) => { g.save(); g.font = `${size}px Anton`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = size * 0.06; g.strokeStyle = o.numStroke || 'rgba(0,0,0,0.35)'; g.fillStyle = o.numColor || '#fff'; g.scale(0.55, 1); g.strokeText(txt, cx / 0.55, cy); g.fillText(txt, cx / 0.55, cy); g.restore(); };
  if (o.number) { num(o.number, Wt * 0.5, Ht * 0.52, 300); }
  if (o.name) { g.save(); g.font = '56px Anton'; g.textAlign = 'center'; g.fillStyle = o.numColor || '#fff'; g.scale(0.6, 1); g.letterSpacing = '6px'; g.fillText(o.name, Wt * 0.5 / 0.6, Ht * 0.17); g.restore(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ------------------------------------------------------------ Geometry helpers
function limbGeo(len, r0, r1, bulge = 0, bpos = 0.35, seg = 18) {
  const pts = []; const N = 22;
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; pts.push(new THREE.Vector2(Math.sin(a) * r0, Math.cos(a) * r0 * 0.6)); }
  for (let i = 1; i < N; i++) { const t = i / N; const r = lerp(r0, r1, t) + bulge * Math.sin(Math.PI * clamp01((t - bpos + 0.35) / 0.7)) ** 2; pts.push(new THREE.Vector2(r, -t * len)); }
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * r1, -len - Math.sin(a) * r1 * 0.6)); }
  return new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(Math.max(0.0001, p.x), p.y)).reverse(), seg);
}
function mesh(geo, mat, shadow = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = shadow; return m; }

function torsoGeo(len, sw, ww, hw, cd, wd, female, muscle = 1, neckR = 0.06) {
  // y 0 (hip) .. len (neck base). Superellipse cross-section, closed top shoulders.
  const RS = 48, SEG = 56; const g = new THREE.CylinderGeometry(1, 1, 1, SEG, RS, true);
  const p = g.attributes.position; const v = new THREE.Vector3();
  const W = [[1.0, 0.0], [0.997, neckR * 1.05], [0.985, neckR * 1.25], [0.965, sw * 0.62], [0.94, sw * 0.9], [0.9, sw], [0.82, sw * 0.98], [0.68, sw * 0.9], [0.5, (sw + ww) / 2 * 0.96], [0.32, ww], [0.14, hw * 0.97], [0.0, hw]];
  const D = [[1.0, 0.0], [0.997, neckR * 1.0], [0.985, neckR * 1.15], [0.96, cd * 0.7], [0.9, cd * 0.95], [0.8, cd], [0.62, cd * 0.95], [0.42, wd], [0.15, wd * 1.03], [0.0, wd * 1.06]];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const t = v.y + 0.5; const th = Math.atan2(v.x, v.z); const s = Math.sin(th), c = Math.cos(th);
    const w = interp(W, t), dz = interp(D, t);
    const n = interp([[1, 2.0], [0.9, 2.7], [0.5, 2.3], [0, 2.4]], t); const pw = 2 / n;
    let x = w * Math.sign(s) * Math.pow(Math.abs(s), pw); let z = dz * Math.sign(c) * Math.pow(Math.abs(c), pw);
    let y = t * len;
    if (t > 0.94) y -= (t - 0.94) / 0.06 * len * 0.035 * (1 - Math.abs(c)) ; // shoulders slope
    if (c > 0) {
      z += 0.016 * muscle * G((Math.abs(x) - sw * 0.42) / (sw * 0.3), 1) * G((t - 0.78) / 0.08, 1) * c;   // chest
      if (female) z += 0.045 * G((Math.abs(x) - sw * 0.4) / (sw * 0.26), 1) * G((t - 0.7) / 0.08, 1) * c;
    } else z -= 0.01 * G((Math.abs(x) - sw * 0.45) / (sw * 0.25), 1) * G((t - 0.8) / 0.1, 1) * c;   // shoulder blades
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals(); return g;
}

// ------------------------------------------------------------ Hair
function hairGeo(shape, hair, ch, seed = 3) {
  const st = hair.style; if (st === 'bald' || st === 'none') return null;
  const hl = hairline(hair, ch); const R = rng(seed);
  const RINGS = 150, SEG = 160; const pos = [], col = [], idx = [], wgt = [];
  const base = new THREE.Color(hair.color), tips = new THREE.Color(hair.tips || hair.color);
  const yMin = (hair.back ?? -0.32) - 0.05;
  for (let r = 0; r <= RINGS; r++) {
    const y = lerp(YTOP + 0.001, yMin, r / RINGS);
    for (let s = 0; s <= SEG; s++) {
      const th = (s / SEG) * Math.PI * 2 + Math.PI; const c = Math.cos(th);
      const [x, yy, z] = shape(th, y); const len = Math.hypot(x, z) || 1;
      const nx = x / len, nz = z / len; const up = clamp01((y - 0.0) / 0.5);
      const m = clamp01((y - hl(th)) / 0.02);
      let h = 0, lift = 0, fwd = 0, T = 1;
      if (st === 'quiff') {
        // short sides (only texture/fade), longer top, lifted upward at the front, fine strand grooves
        const sideK = Math.abs(Math.sin(th));
        T = smooth(0.1, 0.32, y) * (1 - smooth(0.58, 0.97, sideK)) * (c < -0.2 ? smooth(0.22, 0.42, y) : 1);
        const frontK = clamp01(c) ** 2;
        h = T * (0.025 + 0.045 * frontK + 0.012 * smooth(0.3, 0.5, y));
        lift = T * frontK * 0.05; fwd = T * frontK * 0.012;
        h += 0.007 * T * Math.sin(x * 120 + noise2(x * 9, y * 6) * 3.5);
      } else if (st === 'curly' || st === 'curlyTips') {
        const crown = smooth(-0.1, 0.3, y);
        h = 0.02 + crown * (hair.volume ?? 0.07);
        const curl = Math.abs(noise2(th * 16, y * 40)) * 0.035 + Math.abs(noise2(th * 30 + 3, y * 70)) * 0.018;
        h += curl * (0.4 + crown);
        lift = clamp01(c) ** 2 * crown * 0.02;
      } else if (st === 'short') {
        h = 0.012 + smooth(0.05, 0.4, y) * (hair.volume ?? 0.035) + Math.abs(noise2(th * 20, y * 30)) * 0.01;
      } else if (st === 'bun' || st === 'long') {
        h = 0.02 + smooth(0, 0.4, y) * 0.035 + 0.006 * Math.sin(th * 60 + y * 12);
      } else if (st === 'baby') {
        h = 0.006 + smooth(0.2, 0.45, y) * 0.02 + Math.abs(noise2(th * 14, y * 20)) * 0.012;
      }
      h *= m; const out = lerp(-0.02, h + 0.004, smooth(0.0, 0.35, m * T)); wgt.push(m * T);
      pos.push(x + nx * out, yy + lift * m + out * up * 0.6, z + nz * out + fwd * m);
      const tk = st === 'curlyTips' ? clamp01((h - 0.088) / 0.015) * smooth(0.2, 0.42, y) * 0.55 : 0;
      const shade = st === 'quiff' ? 0.7 + 0.3 * (0.5 + 0.5 * Math.sin(x * 120 + noise2(x * 9, y * 6) * 3.5)) : 0.75 + 0.25 * noise2(th * 30, y * 50);
      const k = base.clone().lerp(tips, tk).multiplyScalar(shade);
      col.push(k.r, k.g, k.b);
    }
  }
  for (let r = 0; r < RINGS; r++) for (let s = 0; s < SEG; s++) { const a = r * (SEG + 1) + s, b = a + SEG + 1; if (Math.max(wgt[a], wgt[b], wgt[a + 1], wgt[b + 1]) < 0.01) continue; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// ------------------------------------------------------------ Person
// spec: see character_design/*.js
export function createPerson(spec, envMap = null) {
  const H = spec.height, headH = spec.headH; const unit = headH / 1.02; // unit -> meters
  const f = { jaw: 1, chin: 1, cheek: 1, nose: 1, brow: 1, lips: 1, child: 0, female: 0, ...spec.face, skin: spec.skin };
  const hair = { style: 'short', color: '#1b130e', ...spec.hair };
  const ch = f.child;
  const o = spec.outfit || {};
  const R = rng(spec.seed || 7);

  // ---- Materials
  const skinCol = new THREE.Color(spec.skin);
  const skinBody = new THREE.MeshPhysicalMaterial({ color: skinCol, roughness: 0.55, sheen: 0.35, sheenColor: new THREE.Color('#ff9474'), sheenRoughness: 0.55, envMap, envMapIntensity: 0.6 });
  const { geo: headGeo, shape } = buildHeadGeometry(f);
  const skinTex = skinTexture(f, hair, shape);
  const skinHead = new THREE.MeshPhysicalMaterial({ map: skinTex, roughness: 0.5, sheen: 0.35, sheenColor: new THREE.Color('#ff9474'), sheenRoughness: 0.55, clearcoat: 0.06, clearcoatRoughness: 0.5, envMap, envMapIntensity: 0.6 });
  const hairMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, sheen: 0.6, sheenColor: new THREE.Color('#8a7060'), sheenRoughness: 0.35, envMap, envMapIntensity: 0.5 });
  const fabric = (c, map = null, rough = 0.78) => new THREE.MeshPhysicalMaterial({ color: map ? 0xffffff : new THREE.Color(c).multiplyScalar(0.92), map, roughness: Math.max(rough, 0.72), sheen: 0.12, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.8, envMap, envMapIntensity: 0.3 });

  const root = new THREE.Group(); root.name = spec.name || 'person';
  const legLen = (H - headH * 0.9) * (spec.legRatio ?? lerp(0.6, 0.53, ch));
  const torsoLen = H - headH * 0.9 - legLen - headH * 0.17;
  const S = spec.build || {};
  const sw = (S.shoulder ?? 0.215) * H / 1.87, ww = (S.waist ?? 0.15) * H / 1.87, hw = (S.hip ?? 0.165) * H / 1.87;
  const cd = (S.chest ?? 0.125) * H / 1.87, wd = (S.belly ?? 0.105) * H / 1.87; const mus = S.muscle ?? 1;
  const limbK = H / 1.87 * (S.limb ?? 1);

  const hips = new THREE.Group(); hips.position.y = legLen; root.add(hips);
  const spine = new THREE.Group(); hips.add(spine);
  const chest = new THREE.Group(); chest.position.y = torsoLen * 0.45; spine.add(chest);

  // ---- Torso / top
  let shirtTex = null, topMat;
  const kit = o.type === 'kit' || o.type === 'tshirt';
  if (o.type === 'kit') { shirtTex = kitTexture(o); topMat = fabric(0xffffff, shirtTex, 0.62); }
  else topMat = fabric(o.shirt || '#d8d2c4', null, 0.85);
  if (o.shirtMap) { topMat = fabric(0xffffff, o.shirtMap, 0.85); }
  if (o.type === 'none') { // bare torso: skin with painted muscle definition (pecs, abs) – cylinder UV, u=0 front
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d');
    g.fillStyle = spec.skin; g.fillRect(0, 0, 1024, 512);
    const sh = (x, y, rx, ry, a) => { const gr = g.createRadialGradient(x, y, 1, x, y, Math.max(rx, ry)); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.translate(x, y); g.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry)); g.translate(-x, -y); g.fillStyle = gr; g.fillRect(x - rx * 2, y - ry * 2, rx * 4, ry * 4); g.restore(); };
    const hl = (x, y, rx, ry, a) => { const gr = g.createRadialGradient(x, y, 1, x, y, Math.max(rx, ry)); gr.addColorStop(0, `rgba(255,220,190,${a})`); gr.addColorStop(1, 'rgba(255,220,190,0)'); g.save(); g.translate(x, y); g.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry)); g.translate(-x, -y); g.fillStyle = gr; g.fillRect(x - rx * 2, y - ry * 2, rx * 4, ry * 4); g.restore(); };
    for (const cx of [0, 1024]) { // front seam sits at u=0 / u=1
      for (const sd of [-1, 1]) { const x = cx + sd * 70; hl(x, 130, 70, 40, 0.18); sh(x, 175, 80, 14, 0.22); }  // pecs + lower pec line
      sh(cx, 300, 8, 150, 0.22);                                                                                       // linea alba
      for (let r = 0; r < 3; r++) for (const sd of [-1, 1]) { hl(cx + sd * 34, 235 + r * 50, 28, 18, 0.1); sh(cx + sd * 34, 258 + r * 50, 30, 5, 0.14); } // abs
      for (const sd of [-1, 1]) sh(cx + sd * 150, 300, 20, 120, 0.12);                                                 // obliques
    }
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.025})`; g.fillRect(Math.random() * 1024, Math.random() * 512, 2, 2); }
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    topMat = new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.5, sheen: 0.35, sheenColor: new THREE.Color('#ff9474'), sheenRoughness: 0.55, clearcoat: 0.12, clearcoatRoughness: 0.45, envMap, envMapIntensity: 0.7 });
  }
  const neckR0 = (f.female ? 0.05 : 0.062) * H / 1.87 * lerp(1, 1.1, ch);
  const tg = torsoGeo(torsoLen, sw, ww, hw, cd, wd, f.female, mus, neckR0);
  // split into lower (spine) and upper (chest) part: one mesh on spine, enough for bending
  const torso = mesh(tg, topMat); spine.add(torso);
  // fill the shirt opening at the bottom (hips)
  const pelvisMat = o.type === 'dress' ? topMat : fabric(o.shorts || '#222', null, 0.8);
  const pelvis = mesh(new THREE.SphereGeometry(1, 28, 16), pelvisMat); pelvis.scale.set(hw * 1.12, 0.12 * H / 1.87, wd * 1.18); pelvis.position.y = 0.03; hips.add(pelvis);
  // collar
  if (o.type === 'kit' || o.type === 'tshirt') { const col = mesh(new THREE.TorusGeometry(0.075 * H / 1.87, 0.012 * H / 1.87, 8, 24), fabric(o.collar || o.shirt, null, 0.7)); col.rotation.x = Math.PI / 2 + 0.25; col.position.set(0, torsoLen * 0.985, 0.005); spine.add(col); }

  // ---- Neck + head
  const neck = new THREE.Group(); neck.position.y = torsoLen * 0.97; spine.add(neck);
  const neckR = (f.female ? 0.05 : 0.062) * H / 1.87 * lerp(1, 1.1, ch);
  const neckM = mesh(new THREE.CylinderGeometry(neckR * 0.95, neckR * 1.12, headH * 0.6, 20), skinBody); neckM.position.y = headH * 0.2; neck.add(neckM);
  const head = new THREE.Group(); head.position.y = headH * 0.66; neck.add(head);
  const face = new THREE.Group(); face.scale.setScalar(unit); face.position.y = 0.02 * unit; head.add(face);
  const headM = mesh(headGeo, skinHead); face.add(headM); headM.morphTargetInfluences = [0, 0, 0];
  // eyes
  const fy = (y0) => y0 * lerp(1, 0.84, ch) - 0.065 * ch; const fx = lerp(1, 0.86, ch);
  const eyeY = fy(0.005), eyeX = 0.15 * fx; const eyeR = 0.064 * lerp(1, 1.12, ch);
  const eyeMat = new THREE.MeshPhysicalMaterial({ map: eyeTexture(f.eyeColor || '#4a2c18'), roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03, envMap, envMapIntensity: 1.2 });
  const lidMat = skinHead.clone(); lidMat.map = null; lidMat.color = skinCol.clone().multiplyScalar(0.95);
  const lashMat = new THREE.MeshStandardMaterial({ color: 0x0d0907, roughness: 0.8 });
  const eyes = [], lids = [];
  for (const sd of [-1, 1]) {
    const sock = shape(Math.atan2(eyeX * sd, 0.4), eyeY); const ez = sock[2] - eyeR * 0.62;
    const eg = new THREE.Group(); eg.position.set(eyeX * sd, eyeY, ez); face.add(eg);
    const eye = mesh(new THREE.SphereGeometry(eyeR, 32, 20), eyeMat, false); eg.add(eye); eyes.push(eye);
    // upper lid (rotatable), lower lid fixed, lash line
    const up = new THREE.Group(); eg.add(up);
    const ul = mesh(new THREE.SphereGeometry(eyeR * 1.09, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), lidMat, false); ul.rotation.x = -0.12; up.add(ul);
    const lash = mesh(new THREE.TorusGeometry(eyeR * 1.08, eyeR * 0.075, 6, 28, Math.PI), lashMat, false); lash.rotation.set(-0.12, 0, 0); lash.rotation.order = 'YXZ'; lash.rotateX(Math.PI / 2); lash.rotation.z = 0; up.add(lash);
    lash.rotation.set(Math.PI / 2 - 0.12 + Math.PI / 2 * 0 , 0, 0); lash.position.set(0, 0, 0);
    const lo = mesh(new THREE.SphereGeometry(eyeR * 1.06, 28, 10, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), lidMat, false); eg.add(lo);
    lids.push(up);
  }
  // eyebrows (tubes over the brow ridge)
  const browMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(hair.brow || '#2a1d15'), roughness: 0.95 });
  const brows = [];
  for (const sd of [-1, 1]) {
    const bg = new THREE.Group(); face.add(bg);
    const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; const X = (0.055 + t * 0.19) * fx * sd; const Y = fy(0.09) + Math.sin(t * Math.PI * 0.85) * 0.025 * (f.browArch ?? 1) - t * 0.012; const sp = shape(Math.atan2(X, 0.45), Y); pts.push(new THREE.Vector3(X, Y, sp[2] + 0.025)); }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.TubeGeometry(curve, 16, 0.0105 * (f.browThick ?? 1) * lerp(1, 0.7, ch) * (f.female ? 0.6 : 1), 6, false);
    const tp = tube.attributes.position; // flatten (wider than tall), taper toward the outside
    for (let i = 0; i < tp.count; i++) { /* keep */ }
    const bm = mesh(tube, browMat, false); bm.scale.set(1, (f.browThick ?? 1) > 2 ? 0.95 : 0.7, (f.browThick ?? 1) > 2 ? 0.6 : 0.45); bm.position.z = pts[4].z * 0.55; bg.add(bm); brows.push(bg);
  }
  // ears
  for (const sd of [-1, 1]) {
    const ear = mesh(new THREE.SphereGeometry(1, 16, 12), skinBody); const ea = shape(Math.PI / 2 * sd, fy(-0.04));
    ear.scale.set(0.035, 0.115 * lerp(1, 0.9, ch), 0.075); ear.position.set(ea[0] + sd * 0.012, fy(-0.05), -0.04); ear.rotation.set(0, -sd * 0.35, sd * 0.08); face.add(ear);
    const rim = mesh(new THREE.TorusGeometry(0.075, 0.016, 6, 16, Math.PI * 1.4), skinBody); rim.scale.set(0.75, 1.45, 1); rim.position.copy(ear.position).add(new THREE.Vector3(sd * 0.012, 0.01, 0)); rim.rotation.set(0, Math.PI / 2 * sd - sd * 0.35, -Math.PI * 0.2); face.add(rim);
  }
  // hair
  const hg = hairGeo(shape, hair, ch, spec.seed || 3); let hairM = null;
  if (hg) { hairM = mesh(hg, hairMat); face.add(hairM); }
  if (hair.style === 'bun') { const bun = mesh(new THREE.SphereGeometry(0.14, 20, 14), hairMat); bun.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(bun.geometry.attributes.position.count * 3).fill(0).map((_, i) => new THREE.Color(hair.color).toArray()[i % 3]), 3)); bun.position.set(0, 0.18, -0.55); face.add(bun); }
  if (hair.style === 'long') { const back = mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.7, 24, 1, true, Math.PI * 0.55, Math.PI * 0.9), hairMat); back.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(back.geometry.attributes.position.count * 3).fill(0).map((_, i) => new THREE.Color(hair.color).toArray()[i % 3]), 3)); back.position.set(0, -0.2, -0.08); back.rotation.y = Math.PI; face.add(back); }

  // ---- Arms
  const sleeveMat = o.type === 'kit' ? fabric(o.sleeve || o.shirt, null, 0.62) : topMat;
  const longSleeve = o.longSleeve;
  const upLen = 0.18 * H * (S.armLen ?? 1), loLen = 0.152 * H * (S.armLen ?? 1);
  const mkArm = (sd) => {
    const sh = new THREE.Group(); sh.position.set(sd * sw * 0.8, torsoLen * 0.9, -0.005); spine.add(sh);
    const ua = mesh(limbGeo(upLen, 0.05 * limbK * lerp(1, 0.85, f.female), 0.038 * limbK, 0.012 * mus * limbK, 0.3), skinBody); sh.add(ua);
    const delt = mesh(new THREE.SphereGeometry(0.062 * limbK, 18, 12), sleeveMat); delt.scale.set(1, 0.9, 1); delt.position.y = -0.01; sh.add(delt);
    if (o.type !== 'none' && o.type !== 'swaddle') { const sl = mesh(limbGeo(upLen * (longSleeve ? 1.02 : 0.48), 0.064 * limbK, 0.055 * limbK, 0, 0.3, 18), sleeveMat); sl.position.y = 0.01; sh.add(sl); }
    const el = new THREE.Group(); el.position.y = -upLen; sh.add(el);
    const fa = mesh(limbGeo(loLen, 0.038 * limbK, 0.027 * limbK, 0.01 * mus * limbK, 0.25), longSleeve ? sleeveMat : skinBody); el.add(fa);
    const wr = new THREE.Group(); wr.position.y = -loLen; el.add(wr);
    const palm = mesh(new THREE.SphereGeometry(1, 16, 12), skinBody); palm.scale.set(0.038 * limbK, 0.055 * limbK, 0.02 * limbK); palm.position.y = -0.05 * limbK; wr.add(palm);
    const fing = mesh(new THREE.SphereGeometry(1, 14, 10), skinBody); fing.scale.set(0.034 * limbK, 0.04 * limbK, 0.017 * limbK); fing.position.set(0, -0.1 * limbK, 0.008 * limbK); fing.rotation.x = 0.3; wr.add(fing);
    const thumb = mesh(limbGeo(0.045 * limbK, 0.011 * limbK, 0.009 * limbK), skinBody); thumb.position.set(-sd * 0.025 * limbK, -0.03 * limbK, 0.015 * limbK); thumb.rotation.set(0.4, 0, sd * 0.6); wr.add(thumb);
    return { sh, el, wr };
  };
  const armL = mkArm(1), armR = mkArm(-1); // L = character's left (+x)

  // ---- Legs
  const thLen = legLen * 0.5, shLen = legLen * 0.47;
  const shortsMat = fabric(o.shorts || '#20232a', null, 0.7), sockMat = fabric(o.socks || '#eee', null, 0.75);
  const bootMat = new THREE.MeshPhysicalMaterial({ color: o.boots || '#151515', roughness: 0.35, clearcoat: 0.6, envMap, envMapIntensity: 0.8 });
  const pants = o.pants; // long trousers
  const mkLeg = (sd) => {
    const th = new THREE.Group(); th.position.set(sd * hw * 0.52, 0, 0); hips.add(th);
    const tl = mesh(limbGeo(thLen, 0.078 * limbK, 0.05 * limbK, 0.012 * mus * limbK, 0.3), pants ? fabric(pants, null, 0.85) : skinBody); th.add(tl);
    if (!pants && o.type !== 'dress' && o.type !== 'swaddle') { const sh = mesh(limbGeo(thLen * (o.shortLen ?? 0.66), 0.112 * limbK, 0.1 * limbK, 0.008 * limbK, 0.3, 22), shortsMat); sh.position.y = 0.05; th.add(sh); }
    if (o.type === 'dress') { const sk = mesh(limbGeo(thLen * 1.1, 0.1 * limbK, 0.1 * limbK), topMat); th.add(sk); }
    const kn = new THREE.Group(); kn.position.y = -thLen; th.add(kn);
    const sl = mesh(limbGeo(shLen, 0.05 * limbK, 0.03 * limbK, 0.014 * mus * limbK, 0.22), pants ? fabric(pants, null, 0.85) : skinBody); kn.add(sl);
    if (o.type === 'kit') { const sock = mesh(limbGeo(shLen * 0.82, 0.062 * limbK, 0.04 * limbK, 0.018 * mus * limbK + 0.002, 0.22), sockMat); sock.position.y = -shLen * 0.16; kn.add(sock); }
    if (spec.knee && sd === spec.knee) { const band = mesh(new THREE.CylinderGeometry(0.062 * limbK, 0.06 * limbK, 0.12 * limbK, 16), fabric('#f2f2f2', null, 0.9)); band.position.y = -0.02; kn.add(band); }
    const an = new THREE.Group(); an.position.y = -shLen; kn.add(an);
    const foot = mesh(new THREE.SphereGeometry(1, 18, 12), o.barefoot ? skinBody : bootMat); foot.scale.set(0.045 * limbK, 0.04 * limbK, 0.13 * limbK); foot.position.set(0, -0.03 * limbK, 0.055 * limbK); an.add(foot);
    return { th, kn, an };
  };
  const legL = mkLeg(1), legR = mkLeg(-1);

  const P = { root, hips, spine, chest, neck, head, armL, armR, legL, legR, headM, eyes, lids, brows, hairM, legLen, torsoLen, headH, height: H, shirtTex, unit };

  // ---- Poses
  const J = { hips, spine, neck, head, shL: armL.sh, elL: armL.el, wrL: armL.wr, shR: armR.sh, elR: armR.el, wrR: armR.wr, thL: legL.th, knL: legL.kn, anL: legL.an, thR: legR.th, knR: legR.kn, anR: legR.an };
  P.J = J;
  P.rest = () => {
    for (const k in J) J[k].rotation.set(0, 0, 0);
    hips.position.set(0, legLen, 0);
    J.shL.rotation.z = 0.12; J.shR.rotation.z = -0.12; J.elL.rotation.x = -0.12; J.elR.rotation.x = -0.12;
  };
  // pose: {joint: [x,y,z]}, y: hip height offset, k: blend
  P.pose = (p, k = 1) => {
    for (const key in p) {
      if (key === 'dy' || key === 'dz' || key === 'dx') continue;
      const j = J[key]; if (!j) continue; const v = p[key];
      j.rotation.x = lerp(j.rotation.x, v[0] || 0, k); j.rotation.y = lerp(j.rotation.y, v[1] || 0, k); j.rotation.z = lerp(j.rotation.z, v[2] || 0, k);
    }
    if (p.dy !== undefined) hips.position.y = lerp(hips.position.y, legLen + p.dy, k);
    if (p.dz !== undefined) hips.position.z = lerp(hips.position.z, p.dz, k);
    if (p.dx !== undefined) hips.position.x = lerp(hips.position.x, p.dx, k);
  };
  P.idle = (t, k = 1) => {
    const b = Math.sin(t * 1.6) * 0.012;
    P.pose({ spine: [0.02 + b, 0, 0], neck: [-0.02 - b, 0, 0], head: [0.02, Math.sin(t * 0.4) * 0.05, 0], shL: [0.03, 0, 0.1 + b], shR: [0.03, 0, -0.1 - b], elL: [-0.18, 0, 0], elR: [-0.18, 0, 0], thL: [0, 0, 0.03], thR: [0, 0, -0.03], knL: [0.02, 0, 0], knR: [0.02, 0, 0], dy: -0.005 }, k);
  };
  P.walk = (t, speed = 1, amp = 1, k = 1) => {
    const ph = t * 5.4 * speed; const s = Math.sin(ph);
    P.pose({
      thL: [-s * 0.42 * amp, 0, 0.02], thR: [s * 0.42 * amp, 0, -0.02],
      knL: [Math.max(0, Math.sin(ph + 1.2)) * 0.75 * amp + 0.05, 0, 0], knR: [Math.max(0, Math.sin(ph + 1.2 + Math.PI)) * 0.75 * amp + 0.05, 0, 0],
      anL: [-0.1 * s * amp, 0, 0], anR: [0.1 * s * amp, 0, 0],
      shL: [s * 0.38 * amp, 0, 0.1], shR: [-s * 0.38 * amp, 0, -0.1], elL: [-0.25 - Math.max(0, s) * 0.2, 0, 0], elR: [-0.25 - Math.max(0, -s) * 0.2, 0, 0],
      spine: [0.04, s * 0.06 * amp, 0], neck: [-0.03, -s * 0.04, 0], head: [0, 0, 0],
      dy: -Math.abs(Math.cos(ph)) * 0.03 * amp + 0.005,
    }, k);
  };
  P.run = (t, speed = 1, amp = 1, k = 1, lean = 0.22) => {
    const ph = t * 8.6 * speed; const s = Math.sin(ph); const c = Math.cos(ph);
    P.pose({
      thL: [-s * 0.85 * amp - 0.2, 0, 0.02], thR: [s * 0.85 * amp - 0.2, 0, -0.02],
      knL: [(0.35 + Math.max(0, Math.sin(ph + 1.4)) * 1.5) * amp, 0, 0], knR: [(0.35 + Math.max(0, Math.sin(ph + 1.4 + Math.PI)) * 1.5) * amp, 0, 0],
      anL: [-0.25 * s, 0, 0], anR: [0.25 * s, 0, 0],
      shL: [s * 0.95 * amp, 0, 0.12], shR: [-s * 0.95 * amp, 0, -0.12], elL: [-1.35, 0, 0], elR: [-1.35, 0, 0],
      spine: [lean, s * 0.12 * amp, 0], neck: [-lean * 0.7, -s * 0.06, 0], head: [-0.05, 0, 0],
      dy: -0.07 * amp + Math.abs(c) * 0.06 * amp,
    }, k);
  };
  // Dribbling: shorter steps, upper body over the ball, head down
  P.dribble = (t, speed = 1, k = 1) => { P.run(t, speed, 0.7, k, 0.3); P.pose({ neck: [0.1, 0, 0], head: [0.25, 0, 0] }, k); };
  P.sit = (k = 1, seat = 0.45) => P.pose({ thL: [-1.5, 0, 0.12], thR: [-1.5, 0, -0.12], knL: [1.45, 0, 0], knR: [1.45, 0, 0], dy: seat - legLen + 0.06, spine: [0.15, 0, 0] }, k);
  // "Siu": k 0..1 -> crouch, jump with half turn, land in a wide stance, arms out
  P.siu = (k) => {
    const out = { rotY: 0, lift: 0 };
    if (k < 0.18) { const q = k / 0.18; P.pose({ thL: [-0.6 * q, 0, 0.05], thR: [-0.6 * q, 0, -0.05], knL: [1.0 * q, 0, 0], knR: [1.0 * q, 0, 0], anL: [-0.4 * q, 0, 0], anR: [-0.4 * q, 0, 0], spine: [0.3 * q, 0, 0], shL: [0.6 * q, 0, 0.2], shR: [0.6 * q, 0, -0.2], elL: [-0.4, 0, 0], elR: [-0.4, 0, 0], dy: -0.18 * q }); }
    else if (k < 0.58) { const q = (k - 0.18) / 0.4; const a = Math.sin(q * Math.PI);
      out.lift = a * 0.55 * (H / 1.87); out.rotY = smooth(0, 1, q) * Math.PI;
      P.pose({ thL: [-0.3 + 0.5 * q, 0, 0.1], thR: [-0.3 + 0.5 * q, 0, -0.1], knL: [0.6 - 0.4 * a, 0, 0], knR: [0.6 - 0.4 * a, 0, 0], spine: [-0.15 * a, 0, 0], shL: [-1.2 * a, 0, 0.9 * a + 0.2], shR: [-1.2 * a, 0, -0.9 * a - 0.2], elL: [-0.3, 0, 0], elR: [-0.3, 0, 0], neck: [-0.3 * a, 0, 0], dy: 0 }); }
    else { const q = clamp01((k - 0.58) / 0.12); const hold = clamp01((k - 0.7) / 0.3);
      out.rotY = Math.PI;
      P.pose({ thL: [-0.35, 0, 0.42], thR: [-0.35, 0, -0.42], knL: [0.75 - 0.2 * hold, 0, 0], knR: [0.75 - 0.2 * hold, 0, 0], anL: [-0.35, 0, -0.35], anR: [-0.35, 0, 0.35], spine: [-0.18 - 0.08 * hold, 0, 0], neck: [-0.35, 0, 0], head: [-0.15, 0, 0],
        shL: [0.55, 0, 0.75], shR: [0.55, 0, -0.75], elL: [-0.05, 0, 0], elR: [-0.05, 0, 0], wrL: [0, 0, 0.4], wrR: [0, 0, -0.4], dy: -0.23 * (H / 1.87) + 0.03 * hold }, 1);
      void q; }
    return out;
  };
  P.pointSky = (k = 1, t = 0) => P.pose({ shL: [-2.75, 0, 0.25], shR: [-2.75, 0, -0.25], elL: [-0.15, 0, 0], elR: [-0.15, 0, 0], neck: [-0.35, 0, 0], head: [-0.35, 0, 0], spine: [-0.08, 0, 0] }, k);
  P.liftTrophy = (k = 1, shake = 0) => P.pose({ shL: [-2.9 + shake, 0, -0.38], shR: [-2.9 + shake, 0, 0.38], elL: [-0.55, 0, 0], elR: [-0.55, 0, 0], wrL: [0.3, 0, 0], wrR: [0.3, 0, 0], neck: [-0.3, 0, 0], head: [-0.25, 0, 0], spine: [-0.1, 0, 0] }, k);
  P.cry = (k = 1) => P.pose({ spine: [0.45, 0, 0], neck: [0.35, 0, 0], head: [0.25, 0, 0], shL: [-1.3, 0.2, 0.25], shR: [-1.3, -0.2, -0.25], elL: [-2.2, 0, 0], elR: [-2.2, 0, 0], wrL: [0.4, 0, 0], wrR: [0.4, 0, 0] }, k);
  P.holdBaby = (k = 1, rock = 0) => P.pose({ shL: [-0.75, 0.3, 0.05], shR: [-0.5, -0.4, -0.15], elL: [-1.55, 0, -0.3 + rock], elR: [-1.35, 0, 0.5], wrL: [0, 0, 0], neck: [0.32, 0, 0], head: [0.25, 0.1, 0], spine: [0.06, rock * 0.4, 0] }, k);
  P.freeKick = (k = 1, breath = 0) => P.pose({ thL: [0, 0, 0.3], thR: [0, 0, -0.3], anL: [0, 0, -0.3], anR: [0, 0, 0.3], knL: [0.08, 0, 0], knR: [0.08, 0, 0], spine: [-0.06 - breath * 0.04, 0, 0], neck: [0.05, 0, 0], shL: [0.05, 0, 0.32], shR: [0.05, 0, -0.32], elL: [-0.2, 0, 0], elR: [-0.2, 0, 0], dy: -0.06 }, k);
  // kick with the right leg (k 0..1)
  P.kick = (k) => { const back = smooth(0, 0.45, k), fwd = smooth(0.45, 0.7, k), fol = smooth(0.7, 1, k);
    P.pose({ thR: [0.7 * back - 1.6 * fwd + 0.3 * fol, 0, -0.05], knR: [1.6 * back - 1.5 * fwd + 0.1, 0, 0], thL: [-0.25, 0, 0.05], knL: [0.35, 0, 0], spine: [0.1 - 0.25 * fwd, 0.35 * fwd, 0], shL: [-0.6 * fwd, 0, 0.7], shR: [0.6 * fwd, 0, -0.5], elL: [-0.4, 0, 0], elR: [-0.4, 0, 0], neck: [0.2, 0, 0], dy: -0.05 }); };

  // ---- Face expressions
  P.face = ({ smile = 0, open = 0, sad = 0, blink = 0, brow = 0, gazeX = 0, gazeY = 0 } = {}) => {
    headM.morphTargetInfluences[0] = smile; headM.morphTargetInfluences[1] = open; headM.morphTargetInfluences[2] = sad;
    lids.forEach((l) => { l.rotation.x = -0.22 + blink * 1.35 + sad * 0.12; });
    brows.forEach((b, i) => { const sd = i === 0 ? -1 : 1; b.position.y = 0.012 * brow + sad * 0.008; b.rotation.z = sd * (sad * 0.12 - Math.max(0, -brow) * 0.15); });
    eyes.forEach((e) => { e.rotation.set(-gazeY, gazeX, 0); });
  };
  P.rest(); P.face({});
  return P;
}

// Football with pentagon panels (generic, no brand)
export function createBall(r = 0.11, envMap = null, worn = 0) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = worn ? '#e9e2d0' : '#f6f6f4'; g.fillRect(0, 0, 512, 256);
  const R = rng(11);
  for (let i = 0; i < 12; i++) { const x = (i % 6) * 85 + (i > 5 ? 42 : 0), y = i > 5 ? 175 : 75; g.fillStyle = '#16181c'; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 - Math.PI / 2; g.lineTo(x + Math.cos(a) * 26 * (y === 75 ? 1 : 1), y + Math.sin(a) * 30); } g.fill(); }
  if (worn) { for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(90,70,50,${R() * 0.25})`; g.fillRect(R() * 512, R() * 256, 2 + R() * 8, 1 + R() * 4); } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const m = mesh(new THREE.SphereGeometry(r, 32, 20), new THREE.MeshPhysicalMaterial({ map: t, roughness: worn ? 0.7 : 0.35, clearcoat: worn ? 0 : 0.6, envMap, envMapIntensity: 0.7 }));
  return m;
}

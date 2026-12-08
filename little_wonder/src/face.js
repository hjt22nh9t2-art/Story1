// Wiederverwendbare Gesichtsteile: Augen (Blick, Lider, Glanzpunkte), Mund (gezeichnete Form), Brauen.
import * as THREE from 'three';
import { mat } from './mat.js';
import { clamp } from './lib.js';

const cap = (r, ang, seg = 32) => { const g = new THREE.SphereGeometry(r, seg, 12, 0, Math.PI * 2, 0, ang); g.rotateX(Math.PI / 2); return g; };

export function createEye(r, { iris = 0x6b4226, lidMat }) {
  const eye = new THREE.Group();
  const ball = new THREE.Group(); eye.add(ball);
  ball.add(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, emissive: 0xffffff, emissiveIntensity: 0.22 })));
  // Iris mit hellem Rand nach innen: zwei Kappen + Pupille
  ball.add(new THREE.Mesh(cap(r * 1.004, 0.62), mat(iris, { rough: 0.2, clearcoat: 1 })));
  const inner = new THREE.Mesh(cap(r * 1.007, 0.45), mat(new THREE.Color(iris).offsetHSL(0, 0.05, 0.12), { rough: 0.2, clearcoat: 1 })); ball.add(inner);
  const pupil = new THREE.Mesh(cap(r * 1.01, 0.3), mat(0x140b08, { rough: 0.1, clearcoat: 1 })); ball.add(pupil);
  // Glanzpunkte (fest zum Kopf, ungerendert vom Licht -> immer lebendig)
  const hl = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const h1 = new THREE.Mesh(new THREE.SphereGeometry(r * 0.2, 12, 8), hl); h1.position.set(r * 0.32, r * 0.36, r * 0.88); eye.add(h1);
  const h2 = new THREE.Mesh(new THREE.SphereGeometry(r * 0.09, 10, 6), hl); h2.position.set(-r * 0.3, -r * 0.3, r * 0.92); eye.add(h2);
  // Lider (Halbkugeln, drehen sich über das Auge)
  const up = new THREE.Mesh(new THREE.SphereGeometry(r * 1.07, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), lidMat); eye.add(up);
  const lo = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lidMat); eye.add(lo);
  const lash = new THREE.Mesh(new THREE.TorusGeometry(r * 1.075, r * 0.06, 6, 32, Math.PI), mat(0x2a1810)); up.add(lash); lash.rotation.x = Math.PI / 2;
  const highlights = [h1, h2];
  /** gaze [-1..1], lid 0 offen..1 zu, squint 0..1 (Unterlid hoch), wide 0..1 */
  eye.userData.set = ({ gx = 0, gy = 0, lid = 0, squint = 0, wide = 0 }) => {
    ball.rotation.y = gx * 0.45; ball.rotation.x = -gy * 0.35;
    const open = -1.05 - wide * 0.35;
    up.rotation.x = open + (1.62 - open) * clamp(lid, 0, 1);
    lo.rotation.x = 1.0 - clamp(squint, 0, 1) * 1.05 - clamp(lid, 0, 1) * 0.2;
    lash.visible = lid < 0.97;
    const show = lid < 0.6; highlights.forEach((h) => (h.visible = show));
    pupil.scale.setScalar(1 - wide * 0.18);
  };
  eye.userData.set({});
  return eye;
}

/** Mund als gezeichnete Form auf einer Kugel-Kappe vor dem Gesicht. parent = (skalierte) Kopf-Mesh mit Radius r */
export function createMouth(parent, r, { yAngle = 0.36, width = 1.1, height = 0.62, lip = '#4a1a18' } = {}) {
  const cv = document.createElement('canvas'); cv.width = 320; cv.height = 180; const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const g = new THREE.SphereGeometry(r * 1.008, 32, 16, Math.PI / 2 - width / 2, width, Math.PI / 2 + yAngle - height / 2, height);
  const m = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  const mesh = new THREE.Mesh(g, m); parent.add(mesh);
  let last = '';
  function draw({ open = 0, smile = 0.4, wide = 1 }) {
    const key = [open, smile, wide].map((v) => v.toFixed(3)).join(); if (key === last) return; last = key;
    ctx.clearRect(0, 0, cv.width, cv.height);
    const cx = 160, cy = 72, w = 82 * wide * (1 - open * 0.25), s = smile;
    const lx = cx - w, rx = cx + w, cyC = cy - s * 16;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (open < 0.06) {
      ctx.beginPath(); ctx.moveTo(lx, cyC); ctx.quadraticCurveTo(cx, cy + s * 34, rx, cyC);
      ctx.strokeStyle = lip; ctx.lineWidth = 11; ctx.stroke();
    } else {
      const top = cy + s * 8 - open * 6, bot = cy + s * 26 + open * 96;
      ctx.beginPath(); ctx.moveTo(lx, cyC); ctx.quadraticCurveTo(cx, top, rx, cyC); ctx.quadraticCurveTo(cx, bot, lx, cyC); ctx.closePath();
      ctx.fillStyle = '#7a1f2b'; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = '#ff7f95'; ctx.beginPath(); ctx.ellipse(cx + 6, bot - 8, w * 0.55, 22 + open * 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(cx, top - 4, w * 0.62, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = lip; ctx.lineWidth = 8; ctx.stroke();
    }
    tex.needsUpdate = true;
  }
  draw({});
  return { mesh, draw };
}

export function createBrow(color = 0x5a3420, len = 0.06, rad = 0.012) {
  const g = new THREE.CapsuleGeometry(rad, len, 4, 10); g.rotateZ(Math.PI / 2);
  return new THREE.Mesh(g, mat(color, { rough: 0.8 }));
}

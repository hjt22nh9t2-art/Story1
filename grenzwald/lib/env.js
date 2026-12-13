// Umgebungen & Requisiten im flächigen 2D-Cartoon-Stil.
import { LINE, blob, fillStroke, ellipse, tube, glow, rng, noise, fbm, hash, lerp, clamp } from './core.js';

export const C = {
  skyTop: '#5fb7e6', skyBot: '#cdeef5', sand: '#f0d59a', sandSh: '#d8b678', wet: '#c9a970', sea1: '#1d6f9a', sea2: '#2a9bc0', sea3: '#57c8cf', foam: '#ffffff',
  j0: '#0e2d22', j1: '#164a33', j2: '#1f6440', j3: '#2f8248', jHi: '#58a85a', trunk: '#7b5233', trunkSh: '#5a3a22', rock: '#8a8f95', rockSh: '#62676d', palmLeaf: '#2f8a47', palmLeafSh: '#1e6234',
};
const BIG = { x0: -2200, y0: -3200, x1: 3200, y1: 2600 };

export function sky(ctx, kind = 'day', t = 0, o = {}) {
  const B = o.B || BIG; const hy = o.horizon ?? 0;
  const g = ctx.createLinearGradient(0, hy - 2000, 0, hy);
  const pal = {
    day: ['#4aa8e0', '#bfe8f5'], hot: ['#f5b04a', '#fde4a6'], sunset: ['#3b3f86', '#ff9a5a'], dusk: ['#24305e', '#d77a6a'],
    night: ['#060d22', '#1c2f5a'], storm: ['#151b24', '#4b5867'], morning: ['#86c2e8', '#fde7c8'],
  }[kind];
  g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
  ctx.fillStyle = g; ctx.fillRect(B.x0, B.y0, B.x1 - B.x0, hy - B.y0 + 4);
  if (kind === 'sunset') { const g2 = ctx.createLinearGradient(0, hy - 500, 0, hy); g2.addColorStop(0, 'rgba(255,200,120,0)'); g2.addColorStop(1, 'rgba(255,214,140,0.9)'); ctx.fillStyle = g2; ctx.fillRect(B.x0, hy - 500, B.x1 - B.x0, 504); }
  if (kind === 'night' || kind === 'dusk') stars(ctx, t, B, hy, kind === 'dusk' ? 0.4 : 1);
}
export function stars(ctx, t, B, hy, a = 1) {
  const r = rng(77);
  for (let i = 0; i < 220; i++) {
    const x = lerp(B.x0, B.x1, r()), y = lerp(B.y0, hy - 100, r()), s = 1.5 + r() * 3, tw = 0.5 + 0.5 * Math.sin(t * (1 + r() * 3) + i);
    ctx.fillStyle = `rgba(255,250,230,${a * (0.35 + 0.65 * tw) * (r() * 0.6 + 0.4)})`; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
  }
}
export function sun(ctx, x, y, r, color = '#fff3c0', a = 1) {
  glow(ctx, x, y, r * 4, 'rgba(255,230,160,0.55)', a);
  ellipse(ctx, x, y, r, r); ctx.fillStyle = color; ctx.globalAlpha = a; ctx.fill(); ctx.globalAlpha = 1;
}
export function moon(ctx, x, y, r) {
  glow(ctx, x, y, r * 4, 'rgba(180,200,255,0.35)');
  ellipse(ctx, x, y, r, r); ctx.fillStyle = '#f4f1dc'; ctx.fill();
  ctx.fillStyle = 'rgba(180,175,150,0.5)'; ellipse(ctx, x - r * 0.3, y - r * 0.2, r * 0.2, r * 0.17); ctx.fill(); ellipse(ctx, x + r * 0.25, y + r * 0.3, r * 0.14, r * 0.12); ctx.fill();
}
export function clouds(ctx, t, y, o = {}) {
  const r = rng(o.seed || 3), n = o.n || 6, col = o.color || 'rgba(255,255,255,0.92)', sh = o.shade || 'rgba(200,220,235,0.9)';
  for (let i = 0; i < n; i++) {
    const w = 180 + r() * 260, x = ((r() * 4400 + t * (o.speed ?? 14) * (0.6 + r())) % 4400) - 1800, yy = y + r() * (o.spread || 500);
    ctx.fillStyle = sh; cloudShape(ctx, x, yy + 12, w); ctx.fill();
    ctx.fillStyle = col; cloudShape(ctx, x, yy, w); ctx.fill();
  }
}
function cloudShape(ctx, x, y, w) {
  ctx.beginPath(); ctx.moveTo(x - w / 2, y);
  ctx.arc(x - w * 0.25, y - w * 0.05, w * 0.22, Math.PI, Math.PI * 1.9);
  ctx.arc(x + w * 0.05, y - w * 0.12, w * 0.28, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(x + w * 0.32, y - w * 0.02, w * 0.18, Math.PI * 1.2, Math.PI * 2.05);
  ctx.lineTo(x + w / 2, y); ctx.closePath();
}

// Meer vom Horizont (hy) bis zur Küste (sy)
export function sea(ctx, t, hy, sy, o = {}) {
  const B = o.B || BIG;
  const g = ctx.createLinearGradient(0, hy, 0, sy);
  g.addColorStop(0, o.far || C.sea1); g.addColorStop(0.55, o.mid || C.sea2); g.addColorStop(1, o.near || C.sea3);
  ctx.fillStyle = g; ctx.fillRect(B.x0, hy, B.x1 - B.x0, sy - hy + 60);
  // Wellenlinien
  const r = rng(o.seed || 12);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineCap = 'round';
  for (let i = 0; i < (o.lines || 70); i++) {
    const d = r(), y = lerp(hy + 6, sy - 10, d * d), w = lerp(14, 90, d * d), x = lerp(B.x0, B.x1, r()) + Math.sin(t * 0.8 + i) * 20 * d;
    const ph = Math.sin(t * 1.6 + i * 1.7);
    ctx.globalAlpha = 0.25 + 0.4 * (0.5 + 0.5 * ph); ctx.lineWidth = lerp(2, 6, d);
    ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x, y - 6 * d, x + w / 2, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (o.glint) { // Sonnenglitzern
    for (let i = 0; i < 40; i++) { const x = o.glint + (hash(i) - 0.5) * 300 * (1 + hash(i + 3)), y = lerp(hy + 4, hy + 400, hash(i + 9)); const a = 0.5 + 0.5 * Math.sin(t * 3 + i * 2.1); ctx.fillStyle = `rgba(255,250,220,${a})`; ctx.fillRect(x - 14, y, 28, 3); }
  }
}
// Strand ab Küstenlinie sy nach unten, mit Schaumkante die hin- und herläuft
export function beach(ctx, t, sy, o = {}) {
  const B = o.B || BIG, wave = Math.sin(t * (o.waveSpeed || 0.9)) * (o.waveAmp ?? 26);
  ctx.fillStyle = o.sand || C.sand; ctx.fillRect(B.x0, sy, B.x1 - B.x0, B.y1 - sy);
  // nasser Sand
  ctx.fillStyle = C.wet; ctx.beginPath(); ctx.moveTo(B.x0, sy - 10);
  for (let x = B.x0; x <= B.x1; x += 40) ctx.lineTo(x, sy + 46 + Math.sin(x * 0.01) * 14 + Math.max(wave, 0) * 0.6);
  ctx.lineTo(B.x1, sy - 10); ctx.fill();
  // Schaum
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.moveTo(B.x0, sy - 30);
  for (let x = B.x0; x <= B.x1; x += 24) ctx.lineTo(x, sy + wave + Math.sin(x * 0.03 + t * 2) * 7 + Math.sin(x * 0.007) * 12);
  for (let x = B.x1; x >= B.x0; x -= 24) ctx.lineTo(x, sy + wave - 16 + Math.sin(x * 0.02 - t) * 6 + Math.sin(x * 0.007) * 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(87,200,207,0.55)'; ctx.beginPath(); ctx.moveTo(B.x0, sy - 40);
  for (let x = B.x0; x <= B.x1; x += 24) ctx.lineTo(x, sy + wave - 16 + Math.sin(x * 0.02 - t) * 6 + Math.sin(x * 0.007) * 12);
  ctx.lineTo(B.x1, sy - 40); ctx.fill();
  // Sandkörner / Muscheln
  const r = rng(o.seed || 31);
  for (let i = 0; i < 260; i++) { const x = lerp(B.x0, B.x1, r()), y = sy + 60 + r() * (B.y1 - sy); ctx.fillStyle = r() < 0.5 ? C.sandSh : '#f8e4b4'; ctx.globalAlpha = 0.7; ctx.fillRect(x, y, 4 + r() * 6, 3); }
  ctx.globalAlpha = 1;
  if (o.shells) for (let i = 0; i < 8; i++) { const x = lerp(B.x0 + 400, B.x1 - 400, r()), y = sy + 160 + r() * 900; shell(ctx, x, y, 14 + r() * 10, r() * 3); }
}
export function shell(ctx, x, y, s, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); blob(ctx, [[-s, s * 0.4], [-s * 0.8, -s * 0.6], [0, -s], [s * 0.8, -s * 0.6], [s, s * 0.4], [0, s * 0.6]]); fillStroke(ctx, '#f7d9c4', 2.5); ctx.restore(); }

export function rock(ctx, x, y, w, h, o = {}) {
  blob(ctx, [[x - w / 2, y], [x - w * 0.46, y - h * 0.6], [x - w * 0.15, y - h], [x + w * 0.25, y - h * 0.92], [x + w / 2, y - h * 0.4], [x + w * 0.5, y]]);
  fillStroke(ctx, o.col || C.rock, o.lw ?? 4);
  ctx.save(); ctx.clip(); ctx.fillStyle = o.sh || C.rockSh; ctx.beginPath(); ctx.moveTo(x + w * 0.05, y - h); ctx.lineTo(x + w, y - h); ctx.lineTo(x + w, y); ctx.lineTo(x - w * 0.1, y); ctx.quadraticCurveTo(x + w * 0.15, y - h * 0.5, x + w * 0.05, y - h); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ellipse(ctx, x - w * 0.2, y - h * 0.7, w * 0.12, h * 0.08, -0.4); ctx.fill(); ctx.restore();
}

// Palme: Fuß bei (x,y), Höhe h, Neigung lean (rad), Wind = Ausschlag
export function palm(ctx, x, y, h, lean, t, o = {}) {
  const seed = o.seed || 1, wind = o.wind ?? 1, lw = o.lw ?? 4;
  const sway = (Math.sin(t * 0.9 + seed) * 0.03 + fbm(t * 0.6, seed) * 0.03) * wind;
  const top = [x + Math.sin(lean + sway) * h, y - Math.cos(lean + sway) * h];
  const ctrl = [x + Math.sin(lean) * h * 0.2 + h * 0.12 * Math.sign(lean || 1), y - h * 0.55];
  // Stamm in Segmenten
  const N = 14;
  for (let i = N - 1; i >= 0; i--) {
    const u = i / N, u2 = (i + 1) / N;
    const p = (u) => [(1 - u) * (1 - u) * x + 2 * (1 - u) * u * ctrl[0] + u * u * top[0], (1 - u) * (1 - u) * y + 2 * (1 - u) * u * ctrl[1] + u * u * top[1]];
    const a = p(u), b = p(u2), w = lerp(46, 26, u) * (h / 900);
    tube(ctx, [a, b], w, i % 2 ? (o.trunk || C.trunk) : (o.trunkSh || '#6a4529'), lw);
  }
  // Kokosnüsse
  if (o.coconuts !== false) for (const [dx, dy] of [[-16, 18], [14, 22], [0, 30]]) { ellipse(ctx, top[0] + dx * (h / 900), top[1] + dy * (h / 900), 20 * (h / 900), 20 * (h / 900)); fillStroke(ctx, '#5b3b1f', lw * 0.8); }
  // Wedel: fächern seitlich aus und hängen nach unten
  const n = 10, L = h * 0.55;
  for (let i = 0; i < n; i++) {
    const base = -Math.PI - 0.35 + (i / (n - 1)) * (Math.PI + 0.7) + (hash(seed * 9 + i) - 0.5) * 0.25;
    const fl = Math.sin(t * 2.2 + i * 1.3 + seed) * 0.05 * wind + fbm(t + i, seed) * 0.07 * wind + (o.gust || 0) * (0.5 + hash(i) * 0.3);
    frond(ctx, top[0], top[1], base + fl, L * (0.8 + hash(seed + i) * 0.35), i % 2 ? (o.leaf || C.palmLeaf) : (o.leafSh || C.palmLeafSh), lw * 0.8);
  }
  return top;
}
function frond(ctx, x, y, ang, L, col, lw) {
  // Mittelrippe: Bogen, der unter seinem eigenen Gewicht nach unten hängt
  const dx = Math.cos(ang), dy = Math.sin(ang);
  const up = Math.max(0, -dy);
  const pt = (u) => [x + dx * L * u, y + dy * L * u * 0.9 + L * (0.55 - up * 0.25) * u * u];
  const N = 14, pts = []; for (let i = 0; i <= N; i++) pts.push(pt(i / N));
  const left = [], right = [];
  for (let i = 1; i <= N; i++) {
    const u = i / N, [px, py] = pts[i], [qx, qy] = pts[i - 1], ex = px - qx, ey = py - qy, l = Math.hypot(ex, ey) || 1;
    const tx = ex / l, ty = ey / l, w = Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.9) * L * 0.2 * (1 - u * 0.4);
    // Fiedern zeigen nach vorne und hängen nach unten
    left.push([px + (-ty) * w * 0.6 + tx * w * 0.7, py + tx * w * 0.6 + ty * w * 0.7 + w * 0.6]);
    right.push([px + ty * w * 0.6 + tx * w * 0.7, py - tx * w * 0.6 + ty * w * 0.7 + w * 0.6]);
  }
  ctx.fillStyle = col; ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x, y);
  left.forEach((p, i) => { ctx.lineTo(p[0], p[1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); });
  for (let i = right.length - 1; i >= 0; i--) { ctx.lineTo(right[i][0], right[i][1]); ctx.lineTo(pts[i][0], pts[i][1]); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y); for (const p of pts) ctx.lineTo(p[0], p[1]); ctx.strokeStyle = 'rgba(20,50,20,0.7)'; ctx.lineWidth = lw * 1.1; ctx.stroke();
}

// Buschiges Blattwerk (Kreisbögen mit gezackter Kante)
export function bush(ctx, x, y, s, col, t = 0, o = {}) {
  const r = rng(o.seed || 5), n = o.n || 7;
  const lw = o.lw ?? 4;
  const sw = Math.sin(t * 1.2 + (o.seed || 0)) * 4 * (o.wind ?? 1);
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = Math.PI + (i / (n - 1)) * Math.PI, rr = s * (0.55 + r() * 0.35);
    const cx = x + Math.cos(a) * s * 0.7 + sw * (1 - Math.sin(a + Math.PI)), cy = y + Math.sin(a) * s * 0.65;
    ctx.moveTo(cx + rr, cy); ctx.arc(cx, cy, rr, 0, Math.PI * 2);
  }
  ctx.moveTo(x + s * 1.1, y); ctx.rect(x - s * 1.1, y - s * 0.3, s * 2.2, s * 0.5);
  ctx.fillStyle = col; ctx.fill();
  if (o.hi) { ctx.fillStyle = o.hi; for (let i = 0; i < n; i++) { const a = Math.PI + (i / (n - 1)) * Math.PI; ellipse(ctx, x + Math.cos(a) * s * 0.6 - s * 0.1 + sw, y + Math.sin(a) * s * 0.6 - s * 0.15, s * 0.22, s * 0.12, -0.5); ctx.fill(); } }
}
// großes Dschungelblatt (Monstera/Banane)
export function leaf(ctx, x, y, L, ang, col, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const w = L * (o.w || 0.42);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(w, -L * 0.2, w * 1.1, -L * 0.8, 0, -L); ctx.bezierCurveTo(-w * 1.1, -L * 0.8, -w, -L * 0.2, 0, 0);
  fillStroke(ctx, col, o.lw ?? 4);
  ctx.strokeStyle = o.vein || 'rgba(0,0,0,0.25)'; ctx.lineWidth = (o.lw ?? 4) * 0.8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -L * 0.95);
  for (let i = 1; i < 6; i++) { const yy = -L * i / 6.5; ctx.moveTo(0, yy); ctx.lineTo(w * 0.7, yy - L * 0.1); ctx.moveTo(0, yy); ctx.lineTo(-w * 0.7, yy - L * 0.1); }
  ctx.stroke(); ctx.restore();
}
// dichter Dschungel-Hintergrund in Schichten
export function jungle(ctx, t, groundY, o = {}) {
  const B = o.B || BIG, dark = o.dark || 0;
  const cols = ['#174a33', '#1f6141', '#2a7a4a', '#3a9455'];
  const bg = ctx.createLinearGradient(0, B.y0, 0, groundY); bg.addColorStop(0, o.back || '#123a2a'); bg.addColorStop(1, o.back ? o.back : '#1e5a3a'); ctx.fillStyle = bg; ctx.fillRect(B.x0, B.y0, B.x1 - B.x0, groundY - B.y0);
  // Baumstämme hinten
  const r = rng(o.seed || 21);
  for (let i = 0; i < 16; i++) { const x = lerp(B.x0, B.x1, r()), w = 30 + r() * 70; ctx.fillStyle = i % 2 ? '#3a4a2e' : '#2c3d26'; ctx.fillRect(x, B.y0, w, groundY - B.y0); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x + w * 0.65, B.y0, w * 0.35, groundY - B.y0); }
  // große Blätter im Mittelgrund
  const r3 = rng((o.seed || 21) + 7);
  for (let i = 0; i < 10; i++) leaf(ctx, lerp(B.x0, B.x1, r3()), groundY - 420 + r3() * 200, 260 + r3() * 220, (r3() - 0.5) * 1.6 + Math.sin(t * 0.8 + i) * 0.03, r3() < 0.5 ? '#2f7d47' : '#3d9152', { lw: 3 });
  // Lianen
  ctx.strokeStyle = '#2a5a30'; ctx.lineWidth = 6;
  for (let i = 0; i < 12; i++) { const x = lerp(B.x0, B.x1, r()), l = 400 + r() * 900; ctx.beginPath(); ctx.moveTo(x, B.y0); ctx.quadraticCurveTo(x + 40 + Math.sin(t + i) * 10, B.y0 + l * 0.6 + (groundY - B.y0) * 0.3, x + 10, B.y0 + l + (groundY - B.y0) * 0.3); ctx.stroke(); }
  // Busch-Reihen
  for (let layer = 0; layer < 4; layer++) {
    const yy = groundY - 520 + layer * 150, s = 160 + layer * 40;
    for (let x = B.x0; x < B.x1; x += s * 1.3) bush(ctx, x + hash(layer * 31 + x) * 80, yy + hash(x + layer) * 60, s, cols[layer], t, { seed: layer * 100 + Math.floor(x), hi: '#6fbf6a44', wind: 0.6 });
  }
  ctx.fillStyle = o.ground || '#3d4f22'; ctx.fillRect(B.x0, groundY, B.x1 - B.x0, B.y1 - groundY);
  const r2 = rng(5); for (let i = 0; i < 120; i++) { ctx.fillStyle = r2() < 0.5 ? '#4d6328' : '#2f3e1b'; ellipse(ctx, lerp(B.x0, B.x1, r2()), groundY + 20 + r2() * (B.y1 - groundY), 20 + r2() * 30, 6); ctx.fill(); }
}
export function lightRays(ctx, t, x, y, o = {}) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < (o.n || 5); i++) {
    const a = 0.12 + 0.08 * Math.sin(t * 0.7 + i * 2), dx = (i - 2) * 160 + Math.sin(t * 0.3 + i) * 20;
    const g = ctx.createLinearGradient(x + dx, y, x + dx + 300, y + 1800); g.addColorStop(0, `rgba(255,240,180,${a})`); g.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + dx, y); ctx.lineTo(x + dx + 70, y); ctx.lineTo(x + dx + 480, y + 1800); ctx.lineTo(x + dx + 240, y + 1800); ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- Feuer & Effekte
export function fire(ctx, x, y, s, t, o = {}) {
  glow(ctx, x, y - s * 0.6, s * (o.glow || 5), 'rgba(255,140,40,0.55)', 0.8 + 0.2 * Math.sin(t * 17));
  if (o.logs !== false) { tube(ctx, [[x - s * 0.9, y + s * 0.1], [x + s * 0.8, y - s * 0.15]], s * 0.25, '#5a3a22', 4); tube(ctx, [[x + s * 0.9, y + s * 0.12], [x - s * 0.7, y - s * 0.12]], s * 0.25, '#6b4428', 4); }
  const layers = [['#e8412a', 1], ['#ff8a1f', 0.75], ['#ffd34a', 0.5], ['#fff6c0', 0.25]];
  for (const [col, k] of layers) {
    ctx.beginPath(); const n = 7, w = s * 0.9 * k + s * 0.1;
    ctx.moveTo(x - w, y);
    for (let i = 0; i <= n; i++) {
      const u = i / n, xx = x - w + 2 * w * u, hgt = s * (1.2 + 1.3 * k) * (0.6 + 0.4 * Math.sin(u * Math.PI)) * (0.8 + 0.35 * noise(t * 8 + i * 3.1, k * 10));
      ctx.lineTo(xx + noise(t * 6 + i, 3) * s * 0.15, y - hgt * (i % 2 ? 1 : 0.62));
    }
    ctx.lineTo(x + w, y); ctx.quadraticCurveTo(x, y + s * 0.25, x - w, y); ctx.fillStyle = col; ctx.fill();
  }
  // Funken
  for (let i = 0; i < (o.sparks ?? 10); i++) {
    const ph = (t * 0.8 + hash(i)) % 1, sx = x + (hash(i + 4) - 0.5) * s * 1.2 + Math.sin(t * 3 + i) * s * 0.3 * ph, sy = y - s * 1.2 - ph * s * 4;
    ctx.fillStyle = `rgba(255,${180 + 60 * (1 - ph)},80,${1 - ph})`; ctx.fillRect(sx, sy, 5, 5);
  }
}
export function smoke(ctx, x, y, t, s, o = {}) {
  for (let i = 0; i < (o.n || 10); i++) {
    const ph = (t * (o.speed || 0.25) + i / (o.n || 10)) % 1;
    const px = x + Math.sin(ph * 5 + i) * s * 0.5 * ph + (o.drift || 0) * ph * s * 3, py = y - ph * s * (o.h || 6);
    ctx.fillStyle = o.col || `rgba(200,200,205,${0.45 * (1 - ph) * (o.a ?? 1)})`;
    if (o.col) ctx.globalAlpha = 0.45 * (1 - ph) * (o.a ?? 1);
    ellipse(ctx, px, py, s * (0.3 + ph * 0.9), s * (0.3 + ph * 0.8)); ctx.fill(); ctx.globalAlpha = 1;
  }
}
export function rain(ctx, t, k = 1, o = {}) {
  const B = o.B || { x0: -400, y0: -400, x1: 1480, y1: 2300 };
  ctx.strokeStyle = o.col || 'rgba(200,215,240,0.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  const slant = o.slant ?? 0.35, n = Math.floor(260 * k);
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const sp = 2400 + hash(i) * 900, L = 50 + hash(i + 2) * 50;
    const y = ((hash(i + 5) * 3000 + t * sp) % (B.y1 - B.y0 + 300)) + B.y0 - 150, x = lerp(B.x0, B.x1, hash(i + 9)) + (y - B.y0) * slant * 0.3;
    ctx.moveTo(x, y); ctx.lineTo(x - L * slant, y - L);
  }
  ctx.stroke();
}
export function splash(ctx, x, y, t, s = 1, o = {}) { // t = Zeit seit Aufprall
  if (t < 0 || t > 0.9) return;
  const k = t / 0.9;
  ctx.fillStyle = o.col || 'rgba(230,250,255,0.95)';
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI / 2 + (hash(i) - 0.5) * 2.4, v = (300 + hash(i + 3) * 500) * s;
    const px = x + Math.cos(a) * v * t, py = y + Math.sin(a) * v * t + 1400 * t * t * s;
    ellipse(ctx, px, py, 9 * s * (1 - k), 12 * s * (1 - k)); ctx.fill();
  }
  ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 6 * s; ellipse(ctx, x, y, 60 * s + 200 * s * k, 16 * s + 40 * s * k); ctx.stroke();
}
export function lightning(ctx, x, y, t, seed = 1, o = {}) {
  ctx.save(); ctx.strokeStyle = '#f4f7ff'; ctx.lineWidth = o.w || 10; ctx.shadowColor = '#9fb8ff'; ctx.shadowBlur = 40; ctx.beginPath(); ctx.moveTo(x, y);
  const r = rng(seed); let px = x, py = y;
  for (let i = 0; i < 10; i++) { px += (r() - 0.5) * 160; py += 110 + r() * 60; ctx.lineTo(px, py); }
  ctx.stroke(); ctx.restore();
}

// ---------------------------------------------------------------- Requisiten
export function footprint(ctx, x, y, ang, s, side = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(side, 1);
  ctx.fillStyle = o.col || 'rgba(150,110,60,0.6)';
  blob(ctx, [[-14 * s, 30 * s], [-18 * s, 0], [-14 * s, -26 * s], [2 * s, -34 * s], [14 * s, -24 * s], [10 * s, 4 * s], [12 * s, 30 * s], [0, 40 * s]]); ctx.fill();
  for (let i = 0; i < 5; i++) { ellipse(ctx, (-12 + i * 6.5) * s, (-44 + Math.abs(i - 1.5) * 3) * s, (5 - i * 0.5) * s, (6 - i * 0.5) * s); ctx.fill(); }
  ctx.restore();
}
export function coconut(ctx, x, y, r, o = {}) {
  if (o.cracked) {
    const sp = o.cracked;
    for (const s of [-1, 1]) { ctx.save(); ctx.translate(x + s * sp * r * 0.6, y); ctx.rotate(s * sp * 0.5); ctx.beginPath(); ctx.arc(0, 0, r, s < 0 ? Math.PI / 2 : -Math.PI / 2, s < 0 ? Math.PI * 1.5 : Math.PI / 2); ctx.closePath(); fillStroke(ctx, '#6b4422', 4); ctx.beginPath(); ctx.arc(0, 0, r * 0.8, s < 0 ? Math.PI / 2 : -Math.PI / 2, s < 0 ? Math.PI * 1.5 : Math.PI / 2); ctx.closePath(); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.restore(); }
    return;
  }
  ellipse(ctx, x, y, r, r * 0.95); fillStroke(ctx, o.green ? '#6a9a3a' : '#6b4422', 4);
  ctx.strokeStyle = 'rgba(40,20,5,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x, y, r * (0.4 + i * 0.12), -2.6, -1.9); ctx.stroke(); }
  for (const [dx, dy] of [[-0.2, -0.3], [0.15, -0.35], [0, -0.15]]) { ellipse(ctx, x + dx * r, y + dy * r, r * 0.07, r * 0.07); ctx.fillStyle = '#2a1608'; ctx.fill(); }
}
export function fish(ctx, x, y, s, ang = 0, t = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  const w = Math.sin(t * 12) * 0.25 * (o.wiggle ?? 1);
  ctx.save(); ctx.translate(-60, 0); ctx.rotate(w); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, -28); ctx.lineTo(-34, 0); ctx.lineTo(-40, 28); ctx.closePath(); fillStroke(ctx, o.fin || '#e08a3a', 4); ctx.restore();
  ellipse(ctx, 0, 0, 70, 32); fillStroke(ctx, o.col || '#f0a64a', 4);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ellipse(ctx, 6, -10, 40, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(120,60,10,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-14 + i * 16, 0, 24, -0.6, 0.6); ctx.stroke(); }
  ellipse(ctx, 40, -6, 7, 7); fillStroke(ctx, '#fff', 2.5); ellipse(ctx, 42, -6, 3.5, 3.5); ctx.fillStyle = '#111'; ctx.fill();
  if (o.x) { ctx.strokeStyle = LINE; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(36, -12); ctx.lineTo(48, 0); ctx.moveTo(48, -12); ctx.lineTo(36, 0); ctx.stroke(); }
  ctx.restore();
}
export function stick(ctx, a, b, w = 14, col = '#8a5a30') { tube(ctx, [a, b], w, col, 4); }
// Hütte (A-Rahmen aus Stöcken, Dach aus Palmwedeln), damage 0..1 lässt Wedel wegfliegen
export function hut(ctx, x, y, s, t, o = {}) {
  const dmg = o.damage || 0, lw = o.lw ?? 4;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (dmg < 1) {
    // dunkles Inneres
    ctx.beginPath(); ctx.moveTo(-200, 0); ctx.lineTo(0, -300); ctx.lineTo(200, 0); ctx.closePath(); ctx.fillStyle = '#2a1e14'; ctx.fill();
    // Rahmen
    tube(ctx, [[-230, 10], [20, -340]], 18, '#8a5a34', lw); tube(ctx, [[230, 10], [-20, -340]], 18, '#7a5030', lw);
    tube(ctx, [[-120, -150], [120, -150]], 12, '#6a4428', lw);
  } else { tube(ctx, [[-240, -10], [60, -40]], 18, '#8a5a34', lw); tube(ctx, [[-60, 0], [210, -30]], 16, '#7a5030', lw); }
  // Dachwedel: liegen schräg auf beiden Dachseiten
  const rows = 5;
  for (let side = -1; side <= 1; side += 2) for (let i = 0; i < rows; i++) {
    const k = side < 0 ? i : i + rows, fly = clamp(dmg * 1.7 - hash(k) * 0.7);
    const u = (i + 0.5) / rows, bx = side * lerp(25, 185, u), by = lerp(-290, -25, u);
    if (dmg >= 1 && hash(k + 1) > 0.35) continue;
    const fx = bx + fly * (900 + hash(k + 2) * 900), fy = by - fly * (600 + hash(k + 5) * 500) + fly * fly * 300;
    const ang = side * (Math.PI / 2 - 0.55) + fly * (5 + hash(k) * 6) + (o.flutter ? Math.sin(t * 16 + k) * 0.06 * (1 - fly) : 0);
    ctx.save(); ctx.translate(dmg >= 1 ? lerp(-220, 220, hash(k + 7)) : fx, dmg >= 1 ? -12 - hash(k) * 16 : fy); ctx.rotate(dmg >= 1 ? 1.5 + hash(k) * 0.4 : ang);
    frondFlat(ctx, 0, 0, 200, (i + side) % 2 ? C.palmLeaf : C.palmLeafSh, lw); ctx.restore();
  }
  ctx.restore();
}
function frondFlat(ctx, x, y, L, col, lw) {
  ctx.beginPath(); ctx.moveTo(x, y + L / 2);
  for (let i = 0; i <= 10; i++) { const yy = y + L / 2 - i * L / 10, w = Math.sin(i / 10 * Math.PI) * L * 0.22; ctx.lineTo(x - w, yy - L * 0.04); ctx.lineTo(x - w * 0.2, yy - L * 0.05); }
  for (let i = 10; i >= 0; i--) { const yy = y + L / 2 - i * L / 10, w = Math.sin(i / 10 * Math.PI) * L * 0.22; ctx.lineTo(x + w * 0.2, yy - L * 0.05); ctx.lineTo(x + w, yy - L * 0.04); }
  ctx.closePath(); fillStroke(ctx, col, lw * 0.8);
  ctx.beginPath(); ctx.moveTo(x, y + L / 2); ctx.lineTo(x, y - L / 2); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = lw; ctx.stroke();
}
export function ship(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.2) * 3 * s); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.rotate(Math.sin(t * 0.9) * 0.015);
  const lw = o.lw ?? 4;
  // Rumpf
  ctx.beginPath(); ctx.moveTo(-260, -40); ctx.lineTo(280, -40); ctx.lineTo(230, 40); ctx.lineTo(-220, 40); ctx.closePath(); fillStroke(ctx, '#2d3a4f', lw);
  ctx.fillStyle = '#c0392b'; ctx.fillRect(-224, 24, 452, 14);
  ctx.beginPath(); ctx.moveTo(-120, -40); ctx.lineTo(-120, -130); ctx.lineTo(110, -130); ctx.lineTo(140, -40); ctx.closePath(); fillStroke(ctx, '#f2f2ee', lw);
  ctx.beginPath(); ctx.moveTo(-70, -130); ctx.lineTo(-70, -190); ctx.lineTo(60, -190); ctx.lineTo(80, -130); fillStroke(ctx, '#e8e8e2', lw);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = '#4a6a8a'; ctx.fillRect(-100 + i * 44, -110, 26, 20); }
  ctx.beginPath(); ctx.rect(-20, -250, 40, 60); fillStroke(ctx, '#d35400', lw);
  if (o.smoke !== false) smoke(ctx, 0, -260, t, 30, { n: 6, h: 5, drift: 1.2, a: 0.8 });
  ctx.restore();
}
export function boat(ctx, x, y, s, t, o = {}) { // kleines Rettungsboot
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 4 * s); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.6) * 0.02);
  const lw = o.lw ?? 5;
  if (o.inside) o.inside(ctx);
  ctx.beginPath(); ctx.moveTo(-330, -60); ctx.lineTo(330, -60); ctx.quadraticCurveTo(320, 60, 230, 80); ctx.lineTo(-240, 80); ctx.quadraticCurveTo(-320, 40, -330, -60); ctx.closePath(); fillStroke(ctx, '#e8572c', lw);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(-326, -46, 652, 18); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.strokeRect(-326, -46, 652, 18);
  ctx.fillStyle = '#c4431e'; ctx.fillRect(-250, 40, 480, 20);
  ctx.restore();
}
export function tallyMarks(ctx, x, y, w, h, count, o = {}) {
  const k = o.s || 1, gw = 46 * k, rh = 54 * k, cols = Math.max(1, Math.floor(w / gw));
  ctx.strokeStyle = o.col || '#3a2414'; ctx.lineWidth = (o.lw || 6) * Math.sqrt(k); ctx.lineCap = 'round';
  let n = 0; ctx.beginPath();
  for (let r = 0; n < count && r * rh < h; r++) for (let c = 0; c < cols && n < count; c++) {
    const gx = x + c * gw + hash(r * 9 + c) * 6 * k, gy = y + r * rh + hash(r + c * 3) * 6 * k;
    for (let i = 0; i < 4 && n < count; i++, n++) { ctx.moveTo(gx + i * 8 * k, gy); ctx.lineTo(gx + i * 8 * k + 2 * k, gy + 38 * k); }
    if (n < count) { ctx.moveTo(gx - 4 * k, gy + 30 * k); ctx.lineTo(gx + 32 * k, gy + 6 * k); n++; }
  }
  ctx.stroke();
}
export function grass(ctx, x0, x1, y, t, o = {}) {
  ctx.strokeStyle = o.col || '#3f7a33'; ctx.lineWidth = o.lw || 5; ctx.lineCap = 'round'; ctx.beginPath();
  for (let x = x0; x < x1; x += o.step || 14) { const h = (o.h || 50) * (0.5 + hash(x) * 0.8), sw = Math.sin(t * 2 + x * 0.05) * 8; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sw * 0.5, y - h * 0.5, x + sw + (hash(x + 1) - 0.5) * 16, y - h); }
  ctx.stroke();
}
export function eyesInDark(ctx, x, y, s, t, open = 1) {
  if (open <= 0.02) return;
  for (const d of [-1, 1]) { glow(ctx, x + d * 40 * s, y, 70 * s, 'rgba(255,220,80,0.5)'); ctx.fillStyle = '#ffe35a'; ellipse(ctx, x + d * 40 * s, y, 22 * s, 14 * s * open, d * -0.15); ctx.fill(); ctx.fillStyle = '#1a1205'; ellipse(ctx, x + d * 40 * s, y, 5 * s, 11 * s * open); ctx.fill(); }
}
export function net(ctx, x, y, r, t, o = {}) { // hängendes Netz
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.4) * 0.05);
  tube(ctx, [[0, -900], [0, -r * 0.9]], 8, '#9a7a4a', 3);
  if (o.inside) o.inside(ctx);
  ctx.strokeStyle = '#c9a66a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 1.05, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath();
  for (let i = -6; i <= 6; i++) { ctx.moveTo(i * r / 6, -r); ctx.quadraticCurveTo(i * r / 6 * 1.3, 0, i * r / 6 * 0.6, r); }
  for (let j = -5; j <= 5; j++) { const yy = j * r / 6, ww = Math.sqrt(Math.max(0, r * r - yy * yy)); ctx.moveTo(-ww, yy); ctx.quadraticCurveTo(0, yy + 20, ww, yy); }
  ctx.stroke(); ctx.restore();
}

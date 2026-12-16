// Render-Engine „MACHT & FALL“: Renderer + Look, Untertitel, Einblendungen (Badges, Datumskarten, Statistik-Karten, Endtafel).
// Eine Folge (episode.js) liefert Shots; render.mjs ruft window.renderFrame(t) Frame für Frame auf.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export const W = 1080, H = 1920, FPS = 30;
// TikTok/Reels/Shorts: rechts Buttons, unten Beschreibung
export const SAFE = { bottom: 300, right: 150, left: 60, top: 140 };
export const CX = (SAFE.left + (W - SAFE.right)) / 2;
export const C = {
  gold: '#ffc83a', goldDeep: '#e3a21a', navy: '#14203a', navy2: '#1d2d4f', red: '#e4473b', white: '#ffffff', cream: '#fff4dc', stroke: '#0b0f1a',
};

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) },
    uVignette: { value: 1.0 }, uFade: { value: 1.0 }, uFlash: { value: 0 }, uSat: { value: 1.0 }, uWarm: { value: 0 }, uSepia: { value: 0 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime, uVignette, uFade, uFlash, uSat, uWarm, uSepia; uniform vec2 uRes; varying vec2 vUv;
    void main(){
      vec2 c = vUv - 0.5;
      vec3 col = texture2D(tDiffuse, vUv).rgb;
      float l = dot(col, vec3(0.299,0.587,0.114));
      col = mix(vec3(l), col, 1.08 * uSat);                    // Sättigung
      col += uWarm * vec3(0.04, 0.012, -0.03);                  // Wärme
      vec3 sep = vec3(l) * vec3(1.12, 0.98, 0.78);
      col = mix(col, sep, uSepia);
      col = mix(col, col*col*(3.0-2.0*col), 0.18);             // S-Kurve
      float v = smoothstep(0.95, 0.25, length(c*vec2(1.0,0.78))*1.3);
      col *= mix(1.0, v, 0.55*uVignette);
      col = col * uFade + vec3(uFlash);
      gl_FragColor = vec4(col, 1.0);
    }`,
};

export async function loadFonts() {
  const base = '/node_modules/@fontsource';
  const faces = [
    new FontFace('Oswald', `url(${base}/oswald/files/oswald-latin-700-normal.woff2)`, { weight: '700' }),
    new FontFace('Oswald', `url(${base}/oswald/files/oswald-latin-500-normal.woff2)`, { weight: '500' }),
    new FontFace('Anton', `url(${base}/anton/files/anton-latin-400-normal.woff2)`),
    new FontFace('Montserrat', `url(${base}/montserrat/files/montserrat-latin-800-normal.woff2)`, { weight: '800' }),
    new FontFace('Montserrat', `url(${base}/montserrat/files/montserrat-latin-600-normal.woff2)`, { weight: '600' }),
    new FontFace('Montserrat', `url(${base}/montserrat/files/montserrat-latin-900-normal.woff2)`, { weight: '900' }),
  ];
  for (const f of faces) { await f.load(); document.fonts.add(f); }
  await document.fonts.ready;
}

export function createEngine() {
  const glCanvas = document.createElement('canvas'); glCanvas.width = W; glCanvas.height = H;
  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 900);
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  const renderPass = new RenderPass(new THREE.Scene(), camera); composer.addPass(renderPass);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.25, 0.5, 0.9); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GradeShader); composer.addPass(grade);
  const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out);
  const ctx = out.getContext('2d');
  function render(scene, t, post = {}) {
    renderPass.scene = scene; renderPass.camera = post.camera || camera;
    renderer.toneMappingExposure = post.exposure ?? 1.0;
    bloom.strength = post.bloom ?? 0.25; bloom.threshold = post.bloomTh ?? 0.9;
    const u = grade.uniforms; u.uTime.value = t; u.uFade.value = post.fade ?? 1; u.uFlash.value = post.flash ?? 0;
    u.uVignette.value = post.vignette ?? 1; u.uSat.value = post.sat ?? 1; u.uWarm.value = post.warm ?? 0; u.uSepia.value = post.sepia ?? 0;
    composer.render(); ctx.globalAlpha = 1; ctx.drawImage(glCanvas, 0, 0);
  }
  return { renderer, camera, composer, render, ctx, out, glCanvas };
}

// ---------------- Hilfen fürs 2D-Zeichnen
export function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const back = (x) => { x = Math.min(1, Math.max(0, x)); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
function inOut(t, a, b, fi = 0.25, fo = 0.2) { if (t < a || t > b) return 0; const k = Math.min(1, (t - a) / fi, (b - t) / fo); return k < 0.003 ? 0 : k; }

// ---------------- Untertitel (max. 3 Wörter, aktives Wort hervorgehoben, Schlüsselwörter gold)
export function buildChunks(words, maxWords = 3, maxChars = 17) {
  const chunks = []; let cur = [];
  const flush = () => { if (cur.length) chunks.push(cur); cur = []; };
  const ordinal = (s) => /^\d{1,2}\.$/.test(s) || s === 'St.';
  words.forEach((w) => {
    const len = cur.reduce((a, x) => a + x.text.length + 1, 0) + w.text.length;
    if (cur.length && (cur.length >= maxWords || len > maxChars)) flush();
    cur.push(w);
    if (/[.!?:,]$/.test(w.text) && !ordinal(w.text)) flush();
  });
  flush();
  return chunks.map((ws, i) => ({ words: ws, s: ws[0].s - 0.05, e: chunks[i + 1] ? Math.min(ws[ws.length - 1].e + 0.45, chunks[i + 1][0].s - 0.05) : ws[ws.length - 1].e + 0.6 }));
}

export function drawSubtitles(ctx, chunks, t, opts = {}) {
  const ch = chunks.find((c) => t >= c.s && t < c.e); if (!ch) return;
  const size = opts.size ?? 100; const cy = opts.y ?? 1300; const maxW = W - SAFE.left - SAFE.right - 30;
  const pop = back((t - ch.s) / 0.16); const sc = 0.7 + 0.3 * pop;
  ctx.save(); ctx.translate(CX, cy); ctx.scale(sc, sc);
  ctx.font = `700 ${size}px Oswald`; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.textAlign = 'center';
  const up = (s) => s.toUpperCase();
  const space = size * 0.26;
  const lines = [[]]; let lw = 0;
  for (const w of ch.words) { const ww = ctx.measureText(up(w.text)).width; if (lines[lines.length - 1].length && lw + space + ww > maxW) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ w, ww }); lw += (lw ? space : 0) + ww; }
  const lh = size * 1.08; let y = -((lines.length - 1) * lh) / 2;
  let active = -1; ch.words.forEach((w, i) => { if (t >= w.s - 0.03) active = i; });
  let idx = 0;
  for (const line of lines) {
    let sw = line.reduce((a, x) => a + x.ww, 0) + space * (line.length - 1); let x = -sw / 2;
    for (const { w, ww } of line) {
      const isA = idx === active;
      ctx.save(); ctx.translate(x + ww / 2, y + (isA ? -4 : 0)); if (isA) ctx.scale(1.06, 1.06);
      ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
      ctx.lineWidth = size * 0.16; ctx.strokeStyle = C.stroke; ctx.strokeText(up(w.text), 0, 0);
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = w.hi ? C.gold : '#ffffff';
      if (!w.hi && idx > active) ctx.fillStyle = 'rgba(255,255,255,0.93)';
      ctx.fillText(up(w.text), 0, 0);
      ctx.restore(); x += ww + space; idx++;
    }
    y += lh;
  }
  ctx.restore();
}

// ---------------- Kopfzeile: Serien-Badge + Ort/Jahr
export function drawHeader(ctx, t, { series = 'MACHT & FALL', name = 'NAPOLEON', place = '', a = 0 } = {}) {
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const y = 150; ctx.font = '800 30px Montserrat'; ctx.letterSpacing = '3px';
  const txt = `${series}  ·  ${name}`; const w = ctx.measureText(txt).width + 56;
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3;
  rrect(ctx, CX - w / 2, y - 28, w, 56, 28); ctx.fillStyle = C.navy; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3; ctx.strokeStyle = C.gold; ctx.stroke();
  ctx.fillStyle = C.gold; ctx.fillText(series, CX - w / 2 + 28 + ctx.measureText(series).width / 2, y + 1);
  ctx.fillStyle = '#fff'; ctx.fillText(`  ·  ${name}`, CX - w / 2 + 28 + ctx.measureText(series).width + ctx.measureText(`  ·  ${name}`).width / 2, y + 1);
  if (place) {
    const k = ease((t - a) / 0.3);
    ctx.font = '700 25px Montserrat'; ctx.letterSpacing = '2px';
    const pw = ctx.measureText(place).width + 60; const py = y + 54;
    ctx.globalAlpha = k; rrect(ctx, CX - pw / 2, py - 20, pw, 40, 20); ctx.fillStyle = 'rgba(20,32,58,0.82)'; ctx.fill();
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(CX - pw / 2 + 22, py, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e9eefc'; ctx.fillText(place, CX + 8, py + 1);
  }
  ctx.restore();
}

// ---------------- Datumskarte: „TOULON · DEZ. 1793“ (zweifarbig: Ort weiß, Jahr gold)
export function drawDateCard(ctx, t, { a, b, place, date, y = 330 }) {
  const k = inOut(t, a, b, 0.25, 0.2); if (!k) return;
  const s = back((t - a) / 0.3);
  ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.5); ctx.translate(CX, y); ctx.scale(0.6 + 0.4 * s, 0.6 + 0.4 * s);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = '700 48px Oswald'; ctx.letterSpacing = '1px';
  const p = place.toUpperCase(), d = date.toUpperCase(); const sep = place && date ? '  ·  ' : '';
  const w1 = ctx.measureText(p).width, w2 = ctx.measureText(sep).width, w3 = ctx.measureText(d).width; const w = w1 + w2 + w3 + 64;
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  rrect(ctx, -w / 2, -40, w, 80, 14); ctx.fillStyle = C.navy; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 4; ctx.strokeStyle = C.gold; ctx.stroke();
  let x = -w / 2 + 32; ctx.fillStyle = '#fff'; ctx.fillText(p, x, 2); x += w1;
  ctx.fillStyle = '#8fa3c9'; ctx.fillText(sep, x, 2); x += w2; ctx.fillStyle = C.gold; ctx.fillText(d, x, 2);
  ctx.restore();
}

// ---------------- Info-Chip (kleine Einordnung, z. B. „1768: Genua tritt Korsika an Frankreich ab“)
export function drawChip(ctx, t, { a, b, text, y = 430, color = C.cream, bg = 'rgba(11,15,26,0.78)', size = 34 }) {
  const k = inOut(t, a, b, 0.25, 0.2); if (!k) return;
  ctx.save(); ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `600 ${size}px Montserrat`;
  const lines = text.split('\n'); const lh = size * 1.3; const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 50; const h = lines.length * lh + 26;
  const dy = (1 - ease((t - a) / 0.3)) * 20;
  rrect(ctx, CX - w / 2, y - h / 2 + dy, w, h, 12); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = color; lines.forEach((l, i) => ctx.fillText(l, CX, y - ((lines.length - 1) * lh) / 2 + i * lh + dy + 1));
  ctx.restore();
}

// ---------------- Statistik-Karte: große Zahl + Unterzeile + Quelle
export function drawStat(ctx, t, { a, b, value, count = null, label, source, y = 560, color = C.gold, icon = '' }) {
  const k = inOut(t, a, b, 0.2, 0.2); if (!k) return;
  const s = back((t - a) / 0.35);
  ctx.save(); ctx.globalAlpha = k; ctx.translate(CX, y); ctx.scale(0.5 + 0.5 * s, 0.5 + 0.5 * s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let v = value;
  if (count) { const p = ease((t - a - 0.15) / 1.1); v = count.fmt(count.from + (count.to - count.from) * p); }
  ctx.font = '120px Anton'; const vw = ctx.measureText(v).width;
  ctx.font = '700 34px Oswald'; const lw = ctx.measureText(label.toUpperCase()).width;
  const w = Math.max(vw + (icon ? 110 : 0), lw) + 90, h = 250;
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  rrect(ctx, -w / 2, -h / 2, w, h, 20); ctx.fillStyle = 'rgba(14,20,36,0.92)'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 4; ctx.strokeStyle = color; ctx.stroke();
  ctx.font = '120px Anton'; ctx.fillStyle = color; ctx.fillText(v, icon ? 50 : 0, -30);
  if (icon) { ctx.beginPath(); ctx.arc(-vw / 2 - 18, -30, 38, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); ctx.fillStyle = C.navy; ctx.font = '700 50px Oswald'; ctx.fillText(icon, -vw / 2 - 18, -28); }
  ctx.font = '700 34px Oswald'; ctx.fillStyle = '#fff'; ctx.fillText(label.toUpperCase(), 0, 58);
  if (source) { ctx.font = '600 20px Montserrat'; ctx.fillStyle = '#9aa8c4'; ctx.fillText(source, 0, 100); }
  ctx.restore();
}

// ---------------- Stempel (z. B. „ZENSIERT“)
export function drawStamp(ctx, t, { a, b, text, x = CX, y = 800, rot = -0.18, color = C.red, size = 110 }) {
  const k = inOut(t, a, b, 0.05, 0.2); if (!k) return;
  const s = 1 + 1.4 * Math.pow(1 - Math.min(1, (t - a) / 0.14), 2);
  ctx.save(); ctx.globalAlpha = k * 0.92; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.font = `${size}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(text).width + 60;
  ctx.lineWidth = 10; ctx.strokeStyle = color; rrect(ctx, -w / 2, -size * 0.72, w, size * 1.44, 14); ctx.stroke();
  ctx.fillStyle = color; ctx.fillText(text, 0, 6); ctx.restore();
}

// ---------------- Namens-Titel (Hook)
export function drawNameTitle(ctx, t, { a, b, first, last, sub, y = 430 }) {
  const k = inOut(t, a, b, 0.12, 0.25); if (!k) return;
  ctx.save(); ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const s1 = 1 + 0.5 * Math.pow(1 - Math.min(1, (t - a) / 0.2), 3);
  ctx.translate(CX, y); ctx.scale(s1, s1);
  ctx.font = '150px Anton'; ctx.lineJoin = 'round'; ctx.lineWidth = 18; ctx.strokeStyle = C.stroke;
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 24; ctx.strokeText(first, 0, -70); ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.fillText(first, 0, -70);
  const k2 = Math.min(1, Math.max(0, (t - a - 0.18) / 0.15));
  ctx.globalAlpha = k * k2; ctx.strokeText(last, 0, 75); ctx.fillStyle = C.gold; ctx.fillText(last, 0, 75);
  if (sub) { ctx.font = '700 44px Oswald'; ctx.letterSpacing = '4px'; ctx.lineWidth = 9; ctx.strokeText(sub, 0, 185); ctx.fillStyle = '#fff'; ctx.fillText(sub, 0, 185); }
  ctx.restore();
}

// ---------------- Zeitleiste (unten über dem Untertitel): Jahre mit Marker
export function drawTimeline(ctx, t, { a, b, years, hi, y = 1560, fmt = String }) {
  const k = inOut(t, a, b, 0.3, 0.25); if (!k) return;
  ctx.save(); ctx.globalAlpha = k * 0.95; const x0 = SAFE.left + 40, x1 = W - SAFE.right - 40;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  const y0 = years[0], yN = years[years.length - 1]; const X = (yr) => x0 + (x1 - x0) * (yr - y0) / (yN - y0);
  const p = ease((t - a) / 0.9);
  ctx.strokeStyle = C.gold; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + (X(hi) - x0) * p, y); ctx.stroke();
  ctx.textAlign = 'center'; ctx.font = '700 30px Oswald';
  for (const yr of years) {
    const on = yr <= y0 + (hi - y0) * p + 0.01;
    ctx.beginPath(); ctx.arc(X(yr), y, yr === hi ? 13 : 8, 0, Math.PI * 2); ctx.fillStyle = on ? C.gold : '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.stroke; ctx.stroke();
    const ly = years.indexOf(yr) % 2 ? y + 40 : y - 36;
    ctx.lineWidth = 6; ctx.strokeStyle = C.stroke; ctx.strokeText(fmt(yr), X(yr), ly); ctx.fillStyle = yr === hi ? C.gold : '#fff'; ctx.fillText(fmt(yr), X(yr), ly);
  }
  ctx.restore();
}

// ---------------- Endtafel
export function drawEndCard(ctx, t, { a, next = 'FOLGE 2' }) {
  if (t < a) return; const k = ease((t - a) / 0.4);
  ctx.save(); ctx.globalAlpha = k; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a2746'); g.addColorStop(1, '#0a0f1c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const s = back((t - a) / 0.5);
  ctx.save(); ctx.translate(CX, 640); ctx.scale(s, s);
  ctx.font = '170px Anton'; ctx.fillStyle = '#fff'; ctx.fillText('MACHT', 0, -95); ctx.fillStyle = C.gold; ctx.fillText('& FALL', 0, 85);
  ctx.restore();
  ctx.fillStyle = C.gold; ctx.fillRect(CX - 200, 860, 400, 6);
  ctx.font = '700 60px Oswald'; ctx.fillStyle = '#fff'; ctx.fillText('WER KOMMT ALS NÄCHSTES?', CX, 980);
  ctx.font = '600 42px Montserrat'; ctx.fillStyle = '#b8c4de'; ctx.fillText('Schreib’s in die Kommentare', CX, 1065);
  const k2 = ease((t - a - 0.6) / 0.4);
  ctx.globalAlpha = k * k2; rrect(ctx, CX - 250, 1170, 500, 96, 48); ctx.fillStyle = C.gold; ctx.fill();
  ctx.font = '700 46px Oswald'; ctx.fillStyle = C.navy; ctx.fillText('FOLGEN FÜR ' + next, CX, 1219);
  ctx.restore();
}

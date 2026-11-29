// FROM ZERO TO LEGEND – render engine (shared by all episodes)
// Cinematic look: ACES, environment light (PMREM), depth of field (Bokeh), bloom, teal & orange grade,
// vignette, light chromatic aberration. 2D layer: subtitles, lower thirds, counters, logo.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const W = 1080, H = 1920, FPS = 30;
// TikTok/Reels: bottom ~330 px (caption, music), right 140 px (buttons), top 160 px (tabs)
export const SAFE = { bottom: 330, right: 140, left: 60, top: 170 };
export const GOLD = '#ffc94a';

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) },
    uVignette: { value: 1.0 }, uFade: { value: 1.0 }, uFlash: { value: 0 }, uChroma: { value: 1.0 },
    uWarm: { value: 0.0 }, uSat: { value: 1.0 }, uTeal: { value: 1.0 }, uContrast: { value: 1.0 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime, uVignette, uFade, uFlash, uChroma, uWarm, uSat, uTeal, uContrast; uniform vec2 uRes; varying vec2 vUv;
    void main(){
      vec2 c = vUv - 0.5; float r2 = dot(c*vec2(0.5625,1.0), c*vec2(0.5625,1.0));
      vec2 off = c * 0.0025 * uChroma * (0.3 + r2*4.0);
      vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      float l = dot(col, vec3(0.299,0.587,0.114));
      // Teal & orange: shadows cool, highlights/skin warm
      col += vec3(-0.012, 0.018, 0.034) * (1.0 - smoothstep(0.0, 0.5, l)) * uTeal;
      col += vec3(0.030, 0.012, -0.022) * smoothstep(0.35, 0.9, l) * uTeal;
      col *= vec3(1.0 + 0.06*uWarm, 1.0 + 0.015*uWarm, 1.0 - 0.07*uWarm);
      l = dot(col, vec3(0.299,0.587,0.114));
      col = mix(vec3(l), col, uSat);
      col = (col - 0.5) * uContrast + 0.5;
      float v = smoothstep(0.92, 0.2, length(c*vec2(1.0,0.78))*1.2);
      col *= mix(1.0, v, 0.6*uVignette);
      col = max(col, 0.0) * uFade + vec3(uFlash);
      gl_FragColor = vec4(col, 1.0);
    }`,
};

export async function loadFonts() {
  const base = '/node_modules/@fontsource';
  const faces = [
    new FontFace('Anton', `url(${base}/anton/files/anton-latin-400-normal.woff2)`),
    new FontFace('Bebas', `url(${base}/bebas-neue/files/bebas-neue-latin-400-normal.woff2)`),
    new FontFace('Montserrat', `url(${base}/montserrat/files/montserrat-latin-700-normal.woff2)`, { weight: '700' }),
    new FontFace('Montserrat', `url(${base}/montserrat/files/montserrat-latin-800-normal.woff2)`, { weight: '800' }),
    new FontFace('Montserrat', `url(${base}/montserrat/files/montserrat-latin-900-normal.woff2)`, { weight: '900' }),
  ];
  for (const f of faces) { await f.load(); document.fonts.add(f); }
  await document.fonts.ready;
}

export function createEngine() {
  const glCanvas = document.createElement('canvas'); glCanvas.width = W; glCanvas.height = H;
  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 2000);
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  const renderPass = new RenderPass(new THREE.Scene(), camera); composer.addPass(renderPass);
  const bokeh = new BokehPass(new THREE.Scene(), camera, { focus: 3, aperture: 0.002, maxblur: 0.006 }); composer.addPass(bokeh);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.5, 0.6, 0.82); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GradeShader); composer.addPass(grade);

  const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out);
  const ctx = out.getContext('2d');

  function render(scene, t, post = {}) {
    renderPass.scene = scene; bokeh.scene = scene;
    renderer.toneMappingExposure = post.exposure ?? 1.0;
    bloom.strength = (post.bloom ?? 0.5) * 0.5; bloom.threshold = Math.max(0.92, post.bloomThreshold ?? 0.95); bloom.radius = post.bloomRadius ?? 0.55;
    if (post.dof) {
      bokeh.enabled = true; const u = bokeh.uniforms;
      u.focus.value = post.dof.focus; u.aperture.value = post.dof.aperture ?? 0.002; u.maxblur.value = post.dof.maxblur ?? 0.008;
      u.aspect.value = W / H; u.nearClip.value = camera.near; u.farClip.value = camera.far;
    } else bokeh.enabled = false;
    const g = grade.uniforms;
    g.uTime.value = t; g.uFade.value = post.fade ?? 1; g.uFlash.value = post.flash ?? 0; g.uVignette.value = post.vignette ?? 1;
    g.uChroma.value = post.chroma ?? 1; g.uWarm.value = post.warm ?? 0; g.uSat.value = post.sat ?? 1.05; g.uTeal.value = post.teal ?? 1; g.uContrast.value = post.contrast ?? 1.04;
    composer.render();
    ctx.globalAlpha = 1; ctx.drawImage(glCanvas, 0, 0);
  }
  function black() { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
  return { renderer, camera, composer, render, black, ctx, out, glCanvas, envMap };
}

// ---------------------------------------------------------------- Subtitles
// words: [{text, s, e, k}] (k = key word, gold)
export function buildChunks(words, maxWords = 3, maxChars = 18) {
  const chunks = []; let cur = [];
  const flush = () => { if (cur.length) chunks.push(cur); cur = []; };
  for (const w of words) {
    const len = cur.reduce((a, x) => a + x.text.length + 1, 0) + w.text.length;
    if (cur.length && (cur.length >= maxWords || len > maxChars)) flush();
    cur.push(w);
    if (/[.!?,]$/.test(w.text)) flush();
  }
  flush();
  return chunks.map((ws, i) => ({ words: ws, s: ws[0].s - 0.05, e: Math.min(ws[ws.length - 1].e + 0.4, chunks[i + 1] ? chunks[i + 1][0].s - 0.05 : 1e9) }));
}

export function drawSubtitles(ctx, chunks, t, opts = {}) {
  const ch = chunks.find((c) => t >= c.s && t < c.e); if (!ch) return;
  const size = opts.size ?? 82; const cx = (SAFE.left + (W - SAFE.right)) / 2; const maxW = W - SAFE.left - SAFE.right - 30;
  const cy = opts.y ?? 1330;
  const pop = Math.min(1, (t - ch.s) / 0.13); const sc = 0.82 + 0.18 * (1 - Math.pow(1 - pop, 3));
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
  ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.textAlign = 'center';
  const fontOf = (w) => `900 ${w.k ? size * 1.12 : size}px Montserrat`;
  const items = ch.words.map((w) => { ctx.font = fontOf(w); return { w, ww: ctx.measureText(w.text.toUpperCase()).width }; });
  ctx.font = `900 ${size}px Montserrat`; const space = ctx.measureText(' ').width * 1.1;
  const lines = [[]]; let lw = 0;
  for (const it of items) { if (lines[lines.length - 1].length && lw + space + it.ww > maxW) { lines.push([]); lw = 0; } lines[lines.length - 1].push(it); lw += (lw ? space : 0) + it.ww; }
  const lh = size * 1.15; let y = -((lines.length - 1) * lh) / 2;
  let active = -1; ch.words.forEach((w, i) => { if (t >= w.s - 0.03) active = i; });
  let idx = 0;
  for (const line of lines) {
    const total = line.reduce((a, x) => a + x.ww, 0) + space * (line.length - 1); let x = -total / 2;
    for (const { w, ww } of line) {
      const hi = idx === active; const txt = w.text.toUpperCase();
      ctx.save(); ctx.translate(x + ww / 2, y); if (hi) ctx.scale(1.06, 1.06);
      ctx.font = fontOf(w);
      ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 5;
      ctx.lineWidth = size * 0.19; ctx.strokeStyle = '#000'; ctx.strokeText(txt, 0, 0);
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = w.k ? GOLD : (hi ? '#ffffff' : 'rgba(255,255,255,0.88)'); ctx.fillText(txt, 0, 0);
      ctx.restore(); x += ww + space; idx++;
    }
    y += lh;
  }
  ctx.restore();
}

// ---------------------------------------------------------------- Text layers
const k01 = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const eo = (x) => 1 - Math.pow(1 - x, 3);

// Lower third (date / place): gold line + Bebas text, top left
export function drawLowerThird(ctx, t, { a, b, top, bottom, y = 300 }) {
  if (t < a || t > b) return;
  const k = eo(k01(t, a, a + 0.45)) * (1 - k01(t, b - 0.35, b));
  ctx.save(); ctx.globalAlpha = k; const x = SAFE.left + 20;
  ctx.fillStyle = GOLD; ctx.fillRect(x, y - 58, 8, 150 * k);
  ctx.textBaseline = 'alphabetic'; ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 20;
  ctx.font = '96px Bebas'; ctx.fillStyle = '#fff';
  const vis = Math.ceil(top.length * k01(t, a + 0.1, a + 0.7));
  ctx.fillText(top.slice(0, vis), x + 34, y + 20);
  ctx.font = '700 38px Montserrat'; ctx.fillStyle = 'rgba(255,240,210,0.92)'; ctx.letterSpacing = '6px';
  ctx.fillText(bottom, x + 38, y + 78);
  ctx.restore();
}

// Big number / keyword in the middle (e.g. "146", "WORLD RECORD")
export function drawBigText(ctx, t, { a, b, text, sub = '', y = 560, size = 260, color = GOLD }) {
  if (t < a || t > b) return;
  const k = eo(k01(t, a, a + 0.3)) * (1 - k01(t, b - 0.3, b));
  const slam = 1 + 0.35 * Math.pow(1 - k01(t, a, a + 0.25), 3);
  ctx.save(); ctx.globalAlpha = k; ctx.translate((SAFE.left + W - SAFE.right) / 2, y); ctx.scale(slam, slam);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = `${size}px Anton`; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 40;
  ctx.lineWidth = size * 0.07; ctx.strokeStyle = '#000'; ctx.strokeText(text, 0, 0); ctx.shadowBlur = 0;
  const gr = ctx.createLinearGradient(0, -size / 2, 0, size / 2); gr.addColorStop(0, '#fff6d8'); gr.addColorStop(0.45, color); gr.addColorStop(1, '#b07a1c');
  ctx.fillStyle = color === GOLD ? gr : color; ctx.fillText(text, 0, 0);
  if (sub) { ctx.font = '800 44px Montserrat'; ctx.letterSpacing = '8px'; ctx.lineWidth = 10; ctx.strokeText(sub, 0, size * 0.62); ctx.fillStyle = '#fff'; ctx.fillText(sub, 0, size * 0.62); }
  ctx.restore();
}

// Series logo "FROM ZERO TO LEGEND" (opening/ending)
export function drawLogo(ctx, t, { a, b = 1e9, y = 760, sub = 'EVERY LIFE HAS A STORY', cta = '' }) {
  if (t < a || t > b) return;
  const k = eo(k01(t, a, a + 0.6)); const cx = (SAFE.left + W - SAFE.right) / 2;
  ctx.save(); ctx.globalAlpha = 0.55 * k; const vg = ctx.createRadialGradient(cx, y, 50, cx, y, 900); vg.addColorStop(0, 'rgba(0,0,0,0.85)'); vg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = k;
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 40;
  ctx.font = '62px Bebas'; ctx.letterSpacing = '18px'; ctx.fillStyle = '#fff'; ctx.fillText('FROM ZERO', cx + 9, y - 175);
  ctx.letterSpacing = '0px';
  const s = 1.15 - 0.15 * eo(k01(t, a, a + 1.2));
  ctx.save(); ctx.translate(cx, y); ctx.scale(s, s);
  ctx.font = '230px Anton';
  const gr = ctx.createLinearGradient(0, -110, 0, 110); gr.addColorStop(0, '#fff3c4'); gr.addColorStop(0.5, GOLD); gr.addColorStop(1, '#9c6a12');
  ctx.lineWidth = 14; ctx.strokeStyle = '#000'; ctx.strokeText('LEGEND', 0, 0); ctx.shadowBlur = 0; ctx.fillStyle = gr; ctx.fillText('LEGEND', 0, 0);
  // light sweep across the lettering
  const sweep = k01(t, a + 0.4, a + 1.6);
  if (sweep > 0 && sweep < 1) { ctx.globalCompositeOperation = 'source-atop'; const sx = -600 + 1200 * sweep; const g2 = ctx.createLinearGradient(sx - 80, 0, sx + 80, 0); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(0.5, 'rgba(255,255,255,0.85)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g2; ctx.fillText('LEGEND', 0, 0); ctx.globalCompositeOperation = 'source-over'; }
  ctx.restore();
  ctx.font = '62px Bebas'; ctx.letterSpacing = '18px'; ctx.fillStyle = '#fff'; ctx.shadowBlur = 30; ctx.fillText('TO', cx + 9, y + 168);
  ctx.globalAlpha = k * k01(t, a + 0.8, a + 1.3); ctx.letterSpacing = '7px'; ctx.font = '700 34px Montserrat'; ctx.fillStyle = 'rgba(255,236,200,0.9)'; ctx.fillText(sub, cx + 4, y + 240);
  if (cta) { ctx.globalAlpha = k01(t, a + 1.4, a + 1.9); ctx.letterSpacing = '0px'; ctx.font = '800 50px Montserrat'; ctx.fillStyle = '#fff'; ctx.fillText(cta, cx, y + 420); ctx.font = '700 40px Montserrat'; ctx.fillStyle = GOLD; ctx.fillText('Comment below 👇', cx, y + 485); }
  ctx.restore();
}

// Light letterbox bars for cinematic moments (optional)
export function drawBars(ctx, k) { if (k <= 0) return; ctx.fillStyle = '#000'; const h = 110 * k; ctx.fillRect(0, 0, W, h); ctx.fillRect(0, H - h, W, h); }

// Render-Engine: WebGL-Renderer, weiche Schatten, Bloom, Farblook, Vignette. Ausgabe 1080x1920.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export const W = 1080, H = 1920, FPS = 30;

const LookShader = {
  uniforms: { tDiffuse: { value: null }, uVignette: { value: 0.35 }, uFade: { value: 1 }, uFlash: { value: 0 }, uSat: { value: 1.08 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uVignette, uFade, uFlash, uSat; varying vec2 vUv;
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(0.299,0.587,0.114)); c = mix(vec3(l), c, uSat);
      vec2 d = (vUv-0.5)*vec2(0.75,1.0); c *= 1.0 - uVignette*smoothstep(0.25, 0.85, length(d)*1.25);
      c = mix(c, vec3(1.0,0.97,0.9), uFlash); gl_FragColor = vec4(c*uFade, 1.0); }`,
};

export function createEngine() {
  const canvas = document.createElement('canvas'); document.body.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const camera = new THREE.PerspectiveCamera(40, W / H, 0.03, 300);
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  const pass = new RenderPass(new THREE.Scene(), camera); composer.addPass(pass);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.32, 0.6, 0.86); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const look = new ShaderPass(LookShader); composer.addPass(look);
  function render(scene, post = {}) {
    pass.scene = scene;
    bloom.strength = post.bloom ?? 0.32;
    look.uniforms.uFade.value = post.fade ?? 1; look.uniforms.uFlash.value = post.flash ?? 0;
    composer.render();
  }
  return { renderer, camera, render, canvas };
}

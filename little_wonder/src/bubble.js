// Seifenblasen: schillernder Fresnel-Shader (Regenbogenrand, Glanzpunkt, Wabbeln). Dazu der Pustering.
import * as THREE from 'three';
import { mat } from './mat.js';
export function bubbleMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.FrontSide,
    uniforms: { uTime: { value: 0 }, uWob: { value: 0 }, uLight: { value: new THREE.Vector3(0.5, 0.8, 0.4).normalize() } },
    vertexShader: `uniform float uTime, uWob; varying vec3 vN, vV, vP;
      void main(){ vec3 p = position; float w = sin(p.y*9.0 + uTime*7.0)*0.5 + sin(p.x*7.0 - uTime*5.0)*0.5; p += normal * w * uWob * length(position);
        vec4 wp = modelMatrix * vec4(p,1.0); vP = position; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform float uTime; uniform vec3 uLight; varying vec3 vN, vV, vP;
      vec3 hue(float h){ return clamp(abs(mod(h*6.0 + vec3(0.0,4.0,2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
      void main(){ float f = 1.0 - abs(dot(normalize(vN), vV)); float fr = pow(f, 2.2);
        float swirl = sin(vP.y*12.0 + uTime*1.3 + sin(vP.x*9.0 + uTime))*0.5 + 0.5;
        vec3 irid = mix(vec3(1.0), hue(f*1.3 + swirl*0.6 + uTime*0.05), 0.75);
        vec3 r = reflect(-vV, normalize(vN)); float spec = pow(max(dot(r, uLight), 0.0), 60.0) * 2.0 + pow(max(dot(r, normalize(vec3(-0.6,0.3,0.5))), 0.0), 120.0);
        float a = clamp(0.05 + fr * 0.85 + spec, 0.0, 1.0);
        gl_FragColor = vec4(irid * (0.9 + spec), a); }`,
  });
}
export function createBubble(material) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), material); m.renderOrder = 10; return m; }
export function createWand() {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 10), mat(0xffd25a, { rough: 0.4 })); stick.position.y = -0.1; g.add(stick);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 10, 32), mat(0xff6fa8, { rough: 0.3, clearcoat: 0.8 })); ring.position.y = 0.04; g.add(ring);
  g.userData.ring = ring; g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
/** Weicher Kontaktschatten unter Figuren */
export function createContactShadow(r = 0.3) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(20,40,10,0.55)'); gr.addColorStop(1, 'rgba(20,40,10,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m;
}

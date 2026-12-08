// Gemeinsame Materialien im weichen Cartoon-Look (Physical-Material, matte Stoffe, glänzende Augen).
import * as THREE from 'three';
export function mat(color, o = {}) {
  return new THREE.MeshPhysicalMaterial({
    color, roughness: o.rough ?? 0.6, metalness: 0, clearcoat: o.clearcoat ?? 0, clearcoatRoughness: 0.3,
    sheen: o.sheen ?? 0, sheenColor: new THREE.Color(o.sheenColor ?? 0xffffff), sheenRoughness: 0.6,
    emissive: new THREE.Color(o.emissive ?? 0x000000), emissiveIntensity: o.emissiveIntensity ?? 1,
    transparent: !!o.transparent, opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide,
  });
}
export const skinMat = () => mat(0xffbe92, { rough: 0.5, sheen: 0.2, sheenColor: 0xffd9c4, emissive: 0x6a2410, emissiveIntensity: 0.16 });
/** Material, dessen Farbe aus der Objekt-Position berechnet wird (scharfe Stoffkanten ohne Textur). glsl: vec3 col(vec3 p) */
export function patternMat(glsl, o = {}) {
  const m = mat(0xffffff, o);
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPL = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vPL;\n${glsl}`)
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse * col(vPL), opacity );');
  };
  m.customProgramCacheKey = () => glsl;
  return m;
}
export function shadowy(obj) { obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return obj; }

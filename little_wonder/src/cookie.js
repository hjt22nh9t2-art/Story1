// Schoko-Keks aus zwei Hälften (kann zerbrechen). Jede Hälfte ist eine eigene Gruppe.
import * as THREE from 'three';
import { mat, shadowy } from './mat.js';
import { rng } from './lib.js';
export function createCookie(r = 0.065, h = 0.02, seed = 5) {
  const dough = mat(0xd99a4e, { rough: 0.85, sheen: 0.3, sheenColor: 0xffd9a0 }), inner = mat(0xe8b878, { rough: 0.95 }), chip = mat(0x4a2614, { rough: 0.5, clearcoat: 0.3 });
  const rnd = rng(seed), halves = [];
  for (const side of [0, 1]) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.97, h, 28, 1, false, side * Math.PI, Math.PI), dough); g.add(body);
    const cut = new THREE.Mesh(new THREE.PlaneGeometry(2 * r, h), inner); cut.rotation.y = side ? Math.PI / 2 : -Math.PI / 2; g.add(cut);
    for (let i = 0; i < 6; i++) { const a = side * Math.PI + (0.2 + rnd() * 0.6) * Math.PI, d = (0.25 + rnd() * 0.6) * r; const c = new THREE.Mesh(new THREE.SphereGeometry(0.008 + rnd() * 0.004, 10, 8), chip); c.scale.y = 0.6; c.position.set(Math.sin(a) * d, h * 0.45, Math.cos(a) * d); g.add(c); }
    shadowy(g); halves.push(g);
  }
  return halves;
}

// Kleine Helfer: Zeitfunktionen, Easing, Zufall (deterministisch), Keyframe-Spuren.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const smoother = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOutBack = (t, s = 1.7) => { t = clamp(t) - 1; return 1 + t * t * ((s + 1) * t + s); };
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInCubic = (t) => Math.pow(clamp(t), 3);
/** 0→1 zwischen a und b (geglättet) */
export const ramp = (t, a, b) => smooth((t - a) / (b - a));
/** Fenster: blendet bei a..a+fi ein und bei b-fo..b aus */
export const win = (t, a, b, fi = 0.25, fo = 0.25) => Math.min(ramp(t, a, a + fi), 1 - ramp(t, b - fo, b));
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Glattes 1D-Rauschen (für Handkamera, Atmen) */
export function noise1(x, seed = 0) { const i = Math.floor(x), f = x - i; const a = hash(i + seed * 57), b = hash(i + 1 + seed * 57); return lerp(a, b, smooth(f)) * 2 - 1; }
/** Keyframe-Spur: [[t, v], ...], v Zahl oder Array; weiche Übergänge */
export function track(keys, t, ease = smoother) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) { const k = ease((t - t0) / (t1 - t0)); return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], k)) : lerp(v0, v1, k); }
  }
  return keys[keys.length - 1][1];
}

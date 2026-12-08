// Gesichtsausdrücke (gemeinsame Bibliothek für alle Figuren) + Ausdrucks-Spur + Blinzeln.
import { lerp, smooth } from './lib.js';
export const EXPR = {
  neutral: {},
  happy: { mouthSmile: 0.9, mouthOpen: 0.15, browUp: 0.2 },
  joy: { mouthSmile: 1, mouthOpen: 0.45, squint: 0.35, browUp: 0.4 },
  curious: { mouthSmile: 0.15, mouthOpen: 0.05, browUp: 0.5, browTilt: 0.6, wide: 0.2 },
  awe: { mouthSmile: 0.45, mouthOpen: 0.55, mouthWide: 0.75, browUp: 1, wide: 0.6 },
  worried: { mouthSmile: -0.45, mouthOpen: 0.25, mouthWide: 0.8, browUp: 0.8, browTilt: 1, wide: 0.4 },
  startle: { mouthSmile: -0.1, mouthOpen: 0.75, mouthWide: 0.6, browUp: 1.2, wide: 1 },
  think: { mouthSmile: 0.1, mouthOpen: 0, mouthWide: 0.7, browUp: 0.3, browTilt: -0.4, squint: 0.25 },
  idea: { mouthSmile: 1, mouthOpen: 0.5, browUp: 1, wide: 0.6 },
  blow: { mouthSmile: 0, mouthOpen: 0.28, mouthWide: 0.42, browUp: 0.3, squint: 0.2 },
  inhale: { mouthSmile: 0, mouthOpen: 0.35, mouthWide: 0.6, browUp: 0.6, wide: 0.3 },
  bliss: { mouthSmile: 1, mouthOpen: 0.35, mouthWide: 1.1, lid: 0.85, squint: 0.6, browUp: 0.4 },
  laugh: { mouthSmile: 1, mouthOpen: 0.9, mouthWide: 1.15, lid: 0.62, squint: 0.85, browUp: 0.6 },
  beam: { mouthSmile: 1, mouthOpen: 0.5, mouthWide: 1.1, squint: 0.5, browUp: 0.5 },
  sad: { mouthSmile: -0.6, mouthOpen: 0.05, mouthWide: 0.8, browUp: 0.7, browTilt: 1, lid: 0.3, wide: 0 },
  determined: { mouthSmile: 0.35, mouthOpen: 0, mouthWide: 0.9, browUp: -0.2, browTilt: -0.6, squint: 0.35, wide: 0 },
  dizzy: { mouthSmile: 0.2, mouthOpen: 0.3, mouthWide: 0.8, lid: 0.45, squint: 0.3, browUp: 0.5, browTilt: 0.3 },
  hopeful: { mouthSmile: 0.6, mouthOpen: 0.1, browUp: 0.8, browTilt: 0.4, wide: 0.4 },
  careful: { mouthSmile: 0.5, mouthOpen: 0, browUp: 0.3, browTilt: 0.3 },
  squeeze: { mouthSmile: -0.3, mouthOpen: 0, lid: 1, browUp: -0.4, browTilt: -0.5 },
  giggle: { mouthSmile: 1, mouthOpen: 0.6, mouthWide: 1.1, lid: 0.5, squint: 0.8, browUp: 0.5 },
};
const KEYS = ['mouthSmile', 'mouthOpen', 'browUp', 'browTilt', 'wide', 'lid', 'squint', 'mouthWide'];
export function face(keys, t, defaults, dur = 0.22) {
  let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
  const cur = EXPR[keys[i][1]], prev = i ? EXPR[keys[i - 1][1]] : cur, k = smooth((t - keys[i][0]) / dur), out = {};
  for (const p of KEYS) out[p] = lerp(prev[p] ?? defaults[p] ?? 0, cur[p] ?? defaults[p] ?? 0, k);
  return out;
}
export const blink = (t, list, w = 0.075) => list.reduce((m, b) => Math.max(m, 1 - Math.abs(t - b) / w), 0);

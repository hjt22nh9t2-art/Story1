// Character sheet Cristiano Ronaldo – all age stages share the SAME facial features (jaw, nose, eyes,
// brows, skin tone); only the child factor, proportions, hairstyle and clothing change.
// Reference features (research/research.md): square, pronounced jaw, high cheekbones, straight dark
// brows, dark brown eyes, straight nose, full lips, olive-tan skin, 1.87 m, athletic.

export const SKIN = '#bd8461';
export const FACE = { jaw: 1.16, chin: 1.25, cheek: 1.3, nose: 1.05, brow: 1.2, lips: 1.02, lipFull: 1.15, browThick: 1.25, browArch: 0.55, eyeColor: '#3a2214', lipColor: '#a4615a', dimple: 0.6 };
export const HAIR = '#17100b';

export const KITS = {
  street: { type: 'tshirt', shirt: '#5f7d93', shorts: '#2b3440', collar: '#5f7d93', boots: '#d9d4c8' },
  sporting: { type: 'kit', shirt: '#0b7a46', shirt2: '#f4f4f0', pattern: 'hoops', shorts: '#111418', socks: '#0b7a46', number: '28', numColor: '#0b0b0b', numStroke: 'rgba(255,255,255,0.0)', collar: '#0b7a46', boots: '#1a1a1a' },
  sportingYouth: { type: 'kit', shirt: '#0b7a46', shirt2: '#f4f4f0', pattern: 'hoops', shorts: '#f4f4f0', socks: '#0b7a46', collar: '#0b7a46', boots: '#1a1a1a' },
  united: { type: 'kit', shirt: '#c4122f', shorts: '#f5f5f5', socks: '#111111', number: '7', name: 'RONALDO', collar: '#ffffff', numColor: '#ffffff', boots: '#e8e8e8' },
  madrid: { type: 'kit', shirt: '#f7f7f5', shorts: '#f7f7f5', socks: '#f7f7f5', number: '7', name: 'RONALDO', collar: '#d6b25e', numColor: '#1c1c3a', numStroke: 'rgba(214,178,94,0.9)', trim: '#d6b25e', boots: '#ff5a1f' },
  portugal: { type: 'kit', shirt: '#b5121b', shorts: '#0f5132', socks: '#b5121b', number: '7', name: 'RONALDO', collar: '#0f5132', numColor: '#e9c46a', trim: '#0f5132', boots: '#f0f0f0' },
  training: { type: 'tshirt', shirt: '#1d2a35', shorts: '#1d2a35', collar: '#1d2a35', socks: '#eeeeee', boots: '#151515' },
  gown: { type: 'tshirt', shirt: '#9fc3d6', shorts: '#9fc3d6', collar: '#9fc3d6', pants: '#9fc3d6', barefoot: true },
  baby: { type: 'swaddle', shirt: '#f1ede4' },
};

// Age stages: height, head size, child factor, hair
export const AGES = {
  baby: { height: 0.55, headH: 0.13, child: 1.0, hair: { style: 'baby', color: '#2a1c12' }, build: { shoulder: 0.11, waist: 0.1, hip: 0.1, chest: 0.08, belly: 0.085, muscle: 0, limb: 1.9 }, legRatio: 0.38 },
  toddler: { height: 0.98, headH: 0.18, child: 0.92, hair: { style: 'curly', color: '#1f150e', volume: 0.04 }, build: { shoulder: 0.14, waist: 0.125, hip: 0.13, chest: 0.1, belly: 0.11, muscle: 0, limb: 1.45 }, legRatio: 0.44 },
  kid: { height: 1.3, headH: 0.205, child: 0.72, hair: { style: 'curly', color: '#1c130c', volume: 0.05 }, build: { shoulder: 0.165, waist: 0.13, hip: 0.14, chest: 0.1, belly: 0.095, muscle: 0.2, limb: 1.2 }, legRatio: 0.53 },
  boy12: { height: 1.5, headH: 0.215, child: 0.55, hair: { style: 'curly', color: '#1a120b', volume: 0.055 }, build: { shoulder: 0.18, waist: 0.135, hip: 0.145, chest: 0.105, belly: 0.095, muscle: 0.35, limb: 1.1 }, legRatio: 0.56 },
  teen15: { height: 1.72, headH: 0.225, child: 0.32, hair: { style: 'curly', color: '#1a120b', volume: 0.06 }, build: { shoulder: 0.195, waist: 0.14, hip: 0.15, chest: 0.11, belly: 0.098, muscle: 0.6, limb: 1.02 }, legRatio: 0.585 },
  young18: { height: 1.85, headH: 0.232, child: 0.14, hair: { style: 'curlyTips', color: '#1d140d', tips: '#c79a5a', volume: 0.07 }, build: { shoulder: 0.205, waist: 0.145, hip: 0.155, chest: 0.115, belly: 0.1, muscle: 0.8, limb: 1.0 }, legRatio: 0.6 },
  adult: { height: 1.87, headH: 0.235, child: 0, stubble: 0.25, hair: { style: 'quiff', color: HAIR, fadeDark: 0.92 }, build: { shoulder: 0.222, waist: 0.15, hip: 0.16, chest: 0.128, belly: 0.103, muscle: 1.25, limb: 1.04 }, legRatio: 0.6 },
  veteran: { height: 1.87, headH: 0.235, child: 0, stubble: 0.4, hair: { style: 'quiff', color: '#1a1310', fadeDark: 0.95, front: 0.28 }, build: { shoulder: 0.225, waist: 0.155, hip: 0.162, chest: 0.13, belly: 0.106, muscle: 1.3, limb: 1.05 }, legRatio: 0.6 },
};

export function cr7Spec(age, kit, extra = {}) {
  const A = AGES[age];
  return {
    name: 'cr7_' + age, seed: 7, height: A.height, headH: A.headH, skin: SKIN,
    face: { ...FACE, child: A.child, stubble: A.stubble || 0 }, hair: { ...A.hair }, build: A.build, legRatio: A.legRatio,
    outfit: KITS[kit] || kit, ...extra,
  };
}

// Family (generic, partly seen only; no likeness of real private individuals)
export const MOTHER = { name: 'mother', seed: 21, height: 1.6, headH: 0.215, skin: '#c8926c', face: { female: 1, jaw: 0.9, chin: 0.9, nose: 0.95, lips: 1.0, lipFull: 1.1, browThick: 0.8, eyeColor: '#2f1d12', lipColor: '#9e5650' }, hair: { style: 'bun', color: '#1b120c', front: 0.3 }, build: { shoulder: 0.17, waist: 0.135, hip: 0.18, chest: 0.12, belly: 0.11, muscle: 0.1 }, outfit: { type: 'dress', shirt: '#7a4a52', pants: null } };
export const FATHER = { name: 'father', seed: 33, height: 1.74, headH: 0.228, skin: '#b9845f', face: { jaw: 1.05, chin: 1.0, nose: 1.15, stubble: 0.55, browThick: 1.1, eyeColor: '#2f1d12' }, hair: { style: 'short', color: '#2a2018', volume: 0.025, front: 0.27 }, build: { shoulder: 0.205, waist: 0.17, hip: 0.17, chest: 0.13, belly: 0.13, muscle: 0.5 }, outfit: { type: 'tshirt', shirt: '#6b6a4a', pants: '#3b3a33', collar: '#6b6a4a', boots: '#3a2a1e' } };

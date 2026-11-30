/**
 * Eminem character design – built with the BOXCLUB rig (same rig as the Mike Tyson episode).
 * Recognisable by: light skin, blue eyes, slim build, short hair (brown -> bleached platinum in the Slim Shady era -> brown),
 * white tank top, grey hoodie (8 Mile), later dark hoodie and glasses.
 */
import type { CharacterLook } from './lib/types';

export interface Figure { name: string; heightCm: number; look: CharacterLook }

const base = (o: Partial<CharacterLook> & Pick<CharacterLook, 'skin' | 'build' | 'ageLook' | 'top' | 'bottom'>): CharacterLook => ({
  hair: { style: 'kurz', color: '#141010' }, facialHair: { style: 'keiner', color: '#141010' },
  brows: 'streng', eyeColor: '#2a1e14', nose: 'klein', cauliflowerEar: false, shoes: '#e9e9e9', gloves: '#8c1d2c', accessories: [], ...o,
});

const SKIN = '#efc6a4', EYES = '#4a7fb0', BROWN = '#5a3b24', PLATIN = '#f3ecc8';
const JEANS = { type: 'jeans' as const, color: '#3d5a87', accent: '#2f476c' };

export const CAST: Record<string, Figure> = {
  // 1) child (St. Joseph / Detroit)
  emKind: { name: 'Marshall (Kind)', heightCm: 140, look: base({ skin: SKIN, eyeColor: EYES, build: 'schmal', ageLook: 'jung', hair: { style: 'kurz', color: BROWN }, brows: 'dünn',
    top: { type: 'tshirt', color: '#a8473a', accent: '#8a3a30', print: '' }, bottom: JEANS }) },
  // 2) teenager in Detroit (headphones, writing rhymes)
  emTeen: { name: 'Marshall (Jugendlicher)', heightCm: 165, look: base({ skin: SKIN, eyeColor: EYES, build: 'schmal', ageLook: 'jung', hair: { style: 'kurz', color: BROWN }, brows: 'dünn',
    top: { type: 'hoodie', color: '#5a5f66', accent: '#c8302a', print: '' }, bottom: JEANS, accessories: ['kopfhoerer'] }) },
  // 3) young rapper in the underground scene (1996/97)
  emRapper: { name: 'Marshall (Underground)', heightCm: 173, look: base({ skin: SKIN, eyeColor: EYES, build: 'schmal', ageLook: 'jung', hair: { style: 'stoppel', color: BROWN },
    top: { type: 'hoodie', color: '#1e1f24', accent: '#d9a63a', print: '' }, bottom: { type: 'jeans', color: '#2a3346', accent: '#222a3a' } }) },
  // 4) Slim Shady era (1999/2000): bleached platinum, white tank top
  emShady: { name: 'Slim Shady', heightCm: 173, look: base({ skin: SKIN, eyeColor: EYES, build: 'athletisch', ageLook: 'jung', hair: { style: 'stoppel', color: PLATIN }, brows: 'dünn',
    top: { type: 'tanktop', color: '#f4f4f4', accent: '#f4f4f4', print: '' }, bottom: JEANS, accessories: ['goldkette'] }) },
  // 5) peak / 8 Mile (2002): grey hoodie
  emPeak: { name: 'Eminem', heightCm: 173, look: base({ skin: SKIN, eyeColor: EYES, build: 'athletisch', ageLook: 'jung', hair: { style: 'stoppel', color: BROWN },
    top: { type: 'hoodie', color: '#7a7e85', accent: '#5a5e65', print: '' }, bottom: { type: 'jeans', color: '#2a3346', accent: '#222a3a' } }) },
  // 6) personal crisis (2006/07): heavier, stubble, tired
  emKrise: { name: 'Eminem', heightCm: 173, look: base({ skin: '#e6bc9c', eyeColor: EYES, build: 'schwer', ageLook: 'erwachsen', hair: { style: 'kurz', color: BROWN },
    facialHair: { style: 'stoppeln', color: BROWN }, top: { type: 'tshirt', color: '#2a2c30', accent: '#1e2024', print: '' }, bottom: { type: 'trainingshose', color: '#2a2c30', accent: '#5a5e65' } }) },
  // 6b) recovery – running at dawn
  emLauf: { name: 'Eminem', heightCm: 173, look: base({ skin: SKIN, eyeColor: EYES, build: 'athletisch', ageLook: 'erwachsen', hair: { style: 'stoppel', color: BROWN },
    top: { type: 'tshirt', color: '#3a3d42', accent: '#2a2c30', print: '' }, bottom: { type: 'trainingshose', color: '#1e1f24', accent: '#e9e9e9' } }) },
  // 7) mature artist today: dark hoodie, glasses, stubble
  emHeute: { name: 'Eminem', heightCm: 173, look: base({ skin: SKIN, eyeColor: EYES, build: 'athletisch', ageLook: 'erwachsen', hair: { style: 'stoppel', color: '#6a4a30' },
    facialHair: { style: 'stoppeln', color: '#7a5a3a' }, top: { type: 'hoodie', color: '#141416', accent: '#2a2a2e', print: '' }, bottom: { type: 'jeans', color: '#22252c', accent: '#1b1d22' },
    shoes: '#141416', accessories: ['brille'] }) },

  mutter: { name: 'Mutter', heightCm: 163, look: base({ skin: '#ecc0a0', eyeColor: '#4a6b8a', build: 'schmal', ageLook: 'erwachsen', hair: { style: 'locken', color: '#b8904a' }, brows: 'dünn',
    top: { type: 'strickjacke', color: '#6e5a7a', accent: '#584866', print: '' }, bottom: { type: 'jeans', color: '#4a5a7a', accent: '#3a4a66' }, shoes: '#3b2c22' }) },
  bully1: { name: 'Junge', heightCm: 158, look: base({ skin: '#c99a74', build: 'stämmig', ageLook: 'jung', hair: { style: 'kurz', color: '#3a2a1e' },
    top: { type: 'trainingsjacke', color: '#2f4d6a', accent: '#e9e9e9', print: '' }, bottom: JEANS }) },
  bully2: { name: 'Junge', heightCm: 162, look: base({ skin: '#e8b996', build: 'athletisch', ageLook: 'jung', hair: { style: 'seitenscheitel', color: '#d9b66a' },
    top: { type: 'tshirt', color: '#4a3a2a', accent: '#d9a63a', print: '' }, bottom: JEANS }) },
  gegner: { name: 'Battle-Gegner', heightCm: 180, look: base({ skin: '#7a5038', build: 'athletisch', ageLook: 'jung', hair: { style: 'kurz', color: '#141010' }, facialHair: { style: 'kinnbart', color: '#141010' },
    top: { type: 'hoodie', color: '#8c1d2c', accent: '#f4ead2', print: '' }, bottom: { type: 'jeans', color: '#22252c', accent: '#1b1d22' }, accessories: ['goldkette'] }) },
  dre: { name: 'Dr. Dre', heightCm: 185, look: base({ skin: '#5a3a28', build: 'muskulös', ageLook: 'erwachsen', hair: { style: 'glatze', color: '#141010' }, facialHair: { style: 'kinnbart', color: '#141010' },
    top: { type: 'tshirt', color: '#141416', accent: '#2a2a2e', print: '' }, bottom: { type: 'jeans', color: '#22252c', accent: '#1b1d22' }, shoes: '#141416', accessories: ['kopfhoerer'] }) },
  proof: { name: 'Proof', heightCm: 178, look: base({ skin: '#5a3a28', build: 'athletisch', ageLook: 'jung', hair: { style: 'kurz', color: '#141010' }, facialHair: { style: 'kinnbart', color: '#141010' },
    top: { type: 'hoodie', color: '#2a54b8', accent: '#e9e9e9', print: '' }, bottom: { type: 'jeans', color: '#22252c', accent: '#1b1d22' } }) },
};

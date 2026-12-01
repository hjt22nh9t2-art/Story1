/**
 * Elvis Presley character design – BOXCLUB comic rig (same style as the Tyson and Eminem episodes).
 * Recognisable by: pompadour ("Tolle"), sideburns, blue eyes; hair dark blond as a child -> brown -> dyed black from 1956;
 * guitar (1950s), black leather (1968), white jumpsuit with high collar, gold studs and wide belt (1970s).
 */
import type { CharacterLook } from './lib/types';

export interface Figure { name: string; heightCm: number; look: CharacterLook }

const base = (o: Partial<CharacterLook> & Pick<CharacterLook, 'skin' | 'build' | 'ageLook' | 'top' | 'bottom'>): CharacterLook => ({
  hair: { style: 'kurz', color: '#141010' }, facialHair: { style: 'keiner', color: '#141010' },
  brows: 'streng', eyeColor: '#2a1e14', nose: 'klein', cauliflowerEar: false, shoes: '#2a2224', gloves: '#8c1d2c', accessories: [], ...o,
});

const SKIN = '#f0c8a6', EYES = '#4a78a8';
const BLOND = '#8a6a42', BROWN = '#4a3424', BLACK = '#17141c';
const tolle = (c: string) => ({ hair: { style: 'tolle' as const, color: c }, facialHair: { style: 'koteletten' as const, color: c } });

export const CAST: Record<string, Figure> = {
  // 1) child in Tupelo (overalls)
  elKind: { name: 'Elvis (Kind)', heightCm: 140, look: base({ skin: SKIN, eyeColor: EYES, build: 'schmal', ageLook: 'jung', hair: { style: 'kurz', color: BLOND }, brows: 'dünn',
    top: { type: 'hemd', color: '#e9e2cf', accent: '#c9bfa6', print: '' }, bottom: { type: 'latzhose', color: '#4a6a9a', accent: '#3a5682' }, shoes: '#5a3a24' }) },
  // 2) teenager in Memphis / truck driver (work shirt, first pompadour)
  elTeen: { name: 'Elvis (Memphis)', heightCm: 182, look: base({ skin: SKIN, eyeColor: EYES, build: 'schmal', ageLook: 'jung', ...tolle(BROWN),
    top: { type: 'hemd', color: '#5a7a9a', accent: '#4a6a88', print: '' }, bottom: { type: 'jeans', color: '#3d5a87', accent: '#2f476c' } }) },
  // 3) Sun Records 1953/54: pink shirt, black trousers
  elSun: { name: 'Elvis (Sun)', heightCm: 182, look: base({ skin: SKIN, eyeColor: EYES, build: 'schmal', ageLook: 'jung', ...tolle(BROWN),
    top: { type: 'hemd', color: '#e48aa6', accent: '#c96a88', print: '' }, bottom: { type: 'stoffhose', color: '#1e1c22', accent: '#141216' }, shoes: '#f0ece2' }) },
  // 4) breakthrough 1956: black hair, dark jacket
  el56: { name: 'Elvis (1956)', heightCm: 182, look: base({ skin: SKIN, eyeColor: EYES, build: 'athletisch', ageLook: 'jung', ...tolle(BLACK),
    top: { type: 'sakko', color: '#3a3346', accent: '#e48aa6', print: '' }, bottom: { type: 'stoffhose', color: '#1e1c22', accent: '#141216' }, shoes: '#f0ece2' }) },
  // 5) US Army 1958
  elArmy: { name: 'Elvis (Army)', heightCm: 182, look: base({ skin: SKIN, eyeColor: EYES, build: 'athletisch', ageLook: 'jung', hair: { style: 'kurz', color: BROWN },
    top: { type: 'uniform', color: '#6b7046', accent: '#c9b98a', print: '' }, bottom: { type: 'stoffhose', color: '#5e6340', accent: '#4a4f32' }, shoes: '#2a1e16', accessories: ['armymuetze'] }) },
  // 6) film star of the 1960s: light jacket
  el60: { name: 'Elvis (Filmstar)', heightCm: 182, look: base({ skin: SKIN, eyeColor: EYES, build: 'athletisch', ageLook: 'erwachsen', ...tolle(BLACK),
    top: { type: 'sakko', color: '#7aa6c8', accent: '#f4f0e6', print: '' }, bottom: { type: 'stoffhose', color: '#e9e2cf', accent: '#c9bfa6' }, shoes: '#f0ece2' }) },
  // 7) '68 comeback: black leather
  el68: { name: 'Elvis (1968)', heightCm: 182, look: base({ skin: SKIN, eyeColor: EYES, build: 'athletisch', ageLook: 'erwachsen', ...tolle(BLACK),
    top: { type: 'lederjacke', color: '#18161c', accent: '#2a2630', print: '' }, bottom: { type: 'stoffhose', color: '#18161c', accent: '#2a2630' }, shoes: '#18161c' }) },
  // 8) 1970s: white jumpsuit, gold studs, wide belt
  el73: { name: 'Elvis (1973)', heightCm: 182, look: base({ skin: SKIN, eyeColor: EYES, build: 'athletisch', ageLook: 'erwachsen', ...tolle(BLACK),
    top: { type: 'jumpsuit', color: '#f6f3ea', accent: '#e0b54a', print: '' }, bottom: { type: 'schlaghose', color: '#f6f3ea', accent: '#e0b54a' }, shoes: '#f6f3ea' }) },

  // family and companions (stylised, no dialogue)
  vater: { name: 'Vernon (Vater)', heightCm: 180, look: base({ skin: '#ecc2a0', eyeColor: '#4a6b8a', build: 'schmal', ageLook: 'erwachsen', hair: { style: 'zurueckgegelt', color: '#5a4030' },
    top: { type: 'hemd', color: '#c9bfa6', accent: '#a89c80', print: '' }, bottom: { type: 'latzhose', color: '#5a5040', accent: '#4a4234' }, shoes: '#3b2c22' }) },
  mutter: { name: 'Gladys (Mutter)', heightCm: 163, look: base({ skin: '#ecc2a0', eyeColor: '#4a5a6a', build: 'stämmig', ageLook: 'erwachsen', hair: { style: 'dutt', color: '#2a1e18' }, brows: 'dünn',
    top: { type: 'strickjacke', color: '#7a5a6e', accent: '#e9e2cf', print: '' }, bottom: { type: 'rock', color: '#4a5a7a', accent: '#3a4a66' }, shoes: '#3b2c22' }) },
  sam: { name: 'Sam Phillips', heightCm: 178, look: base({ skin: '#ecc2a0', eyeColor: '#4a5a6a', build: 'schmal', ageLook: 'erwachsen', hair: { style: 'zurueckgegelt', color: '#6a4a30' },
    top: { type: 'hemd', color: '#f2efe6', accent: '#c9c2b0', print: '' }, bottom: { type: 'stoffhose', color: '#5a5a62', accent: '#4a4a52' }, shoes: '#3b2c22' }) },
};

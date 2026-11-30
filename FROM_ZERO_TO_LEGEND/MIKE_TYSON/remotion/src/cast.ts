/**
 * Mike Tyson character design – built with the BOXCLUB rig (src/boxclub/Character.tsx),
 * so it has exactly the same look as the series. Same data -> same image in every shot.
 */
import type { CharacterLook } from './lib/types';

export interface Figure { name: string; heightCm: number; look: CharacterLook }

const base = (o: Partial<CharacterLook> & Pick<CharacterLook, 'skin' | 'build' | 'ageLook' | 'top' | 'bottom'>): CharacterLook => ({
  hair: { style: 'kurz', color: '#141010' },
  facialHair: { style: 'keiner', color: '#141010' },
  brows: 'streng', eyeColor: '#2a1e14', nose: 'breit', cauliflowerEar: false,
  shoes: '#121212', gloves: '#8c1d2c', accessories: [], ...o,
});

const SKIN = '#5e3d2a';          // Tyson – same skin tone in every phase
const TRUNKS = { type: 'boxershorts' as const, color: '#121212', accent: '#2a2a2a' };
const BARE = { type: 'tanktop' as const, color: SKIN, accent: SKIN, print: '' };   // tank top in skin colour = bare chest

export const CAST: Record<string, Figure> = {
  // 1) child in Brooklyn (glasses, chubby, shy)
  mikeKind: { name: 'Mike (Kind)', heightCm: 140, look: base({ skin: SKIN, build: 'stämmig', ageLook: 'jung', brows: 'dünn', nose: 'breit',
    top: { type: 'tshirt', color: '#b89a5e', accent: '#8c6f3a', print: '' }, bottom: { type: 'jeans', color: '#3d5a87', accent: '#2f476c' },
    shoes: '#d8d2c4', accessories: ['brille'] }) },
  // 2) teenager on the street (≈12)
  mikeTeen: { name: 'Mike (Jugendlicher)', heightCm: 162, look: base({ skin: SKIN, build: 'stämmig', ageLook: 'jung',
    top: { type: 'hoodie', color: '#3e434d', accent: '#c8302a', print: '' }, bottom: { type: 'jeans', color: '#33465f', accent: '#2a3a50' }, shoes: '#d8d2c4' }) },
  // 3) young boxer in training (13–18)
  mikeTraining: { name: 'Mike (Training)', heightCm: 172, look: base({ skin: SKIN, build: 'muskulös', ageLook: 'jung',
    top: { type: 'tanktop', color: '#9b9a96', accent: '#7c7b78', print: '' }, bottom: { type: 'trainingshose', color: '#26272b', accent: '#8c1d2c' }, accessories: ['rasurlinie'] }) },
  // 4) professional / peak (1985–1990, 1996) – black trunks, black shoes
  mikePro: { name: 'Mike Tyson', heightCm: 178, look: base({ skin: SKIN, build: 'muskulös', ageLook: 'jung', top: BARE, bottom: TRUNKS, accessories: ['rasurlinie'] }) },
  mikeProTowel: { name: 'Mike Tyson', heightCm: 178, look: base({ skin: SKIN, build: 'muskulös', ageLook: 'jung', top: BARE, bottom: TRUNKS, accessories: ['handtuch', 'rasurlinie'] }) },
  mikeSuit: { name: 'Mike Tyson', heightCm: 178, look: base({ skin: SKIN, build: 'muskulös', ageLook: 'erwachsen',
    top: { type: 'sakko', color: '#22252c', accent: '#e9e9ef', print: '' }, bottom: { type: 'stoffhose', color: '#22252c', accent: '#1b1d22' } }) },
  mikePrison: { name: 'Mike Tyson', heightCm: 178, look: base({ skin: SKIN, build: 'muskulös', ageLook: 'erwachsen',
    top: { type: 'tshirt', color: '#8a8f96', accent: '#6d7279', print: '' }, bottom: { type: 'stoffhose', color: '#5d636b', accent: '#4c5158' } }) },
  // 5) later career (2005) – face tattoo since 2003
  mike2005: { name: 'Mike Tyson', heightCm: 178, look: base({ skin: SKIN, build: 'stämmig', ageLook: 'erwachsen', top: BARE, bottom: TRUNKS,
    facialHair: { style: 'stoppeln', color: '#141010' }, accessories: ['tattoo'] }) },
  // 6) older man today – bald, grey goatee, tattoo
  mikeAlt: { name: 'Mike Tyson', heightCm: 178, look: base({ skin: SKIN, build: 'stämmig', ageLook: 'alt', hair: { style: 'glatze', color: '#141010' },
    facialHair: { style: 'kinnbart', color: '#a39d93' }, top: { type: 'tshirt', color: '#1c1c1f', accent: '#2a2a2e', print: '' },
    bottom: { type: 'jeans', color: '#2a3346', accent: '#222a3a' }, accessories: ['tattoo'] }) },

  mutter: { name: 'Mutter', heightCm: 165, look: base({ skin: '#6a4531', build: 'schmal', ageLook: 'erwachsen', hair: { style: 'dutt', color: '#1b1612' },
    brows: 'dünn', nose: 'klein', top: { type: 'strickjacke', color: '#7a5c6e', accent: '#5f4656', print: '' }, bottom: { type: 'stoffhose', color: '#3b3d42', accent: '#2e3034' }, shoes: '#3b2c22' }) },
  geschwister: { name: 'Geschwister', heightCm: 150, look: base({ skin: '#5e3d2a', build: 'schmal', ageLook: 'jung', hair: { style: 'zopf', color: '#1b1612' }, brows: 'dünn', nose: 'klein',
    top: { type: 'tshirt', color: '#5f7d8c', accent: '#4a6370', print: '' }, bottom: { type: 'jeans', color: '#3d5a87', accent: '#2f476c' }, shoes: '#d8d2c4' }) },
  bully1: { name: 'Junge', heightCm: 168, look: base({ skin: '#7a5038', build: 'athletisch', ageLook: 'jung', hair: { style: 'afro', color: '#141010' },
    top: { type: 'hoodie', color: '#2b2f3a', accent: '#c8302a', print: '' }, bottom: { type: 'jeans', color: '#2a3346', accent: '#222a3a' }, shoes: '#e9e9e9' }) },
  bully2: { name: 'Junge', heightCm: 172, look: base({ skin: '#c99a74', build: 'stämmig', ageLook: 'jung', hair: { style: 'kurz', color: '#3a2a1e' },
    top: { type: 'trainingsjacke', color: '#4a3a2a', accent: '#d9a63a', print: '' }, bottom: { type: 'jeans', color: '#2a3346', accent: '#222a3a' }, shoes: '#e9e9e9' }) },
  bobby: { name: 'Bobby Stewart', heightCm: 183, look: base({ skin: '#e8b996', build: 'muskulös', ageLook: 'erwachsen', hair: { style: 'kurz', color: '#7a4a2a' },
    brows: 'buschig', nose: 'krumm', cauliflowerEar: true, eyeColor: '#4a6b8a',
    top: { type: 'trainingsjacke', color: '#2f4d6a', accent: '#e9e9e9', print: '' }, bottom: { type: 'trainingshose', color: '#2f4d6a', accent: '#e9e9e9' }, shoes: '#e9e9e9', gloves: '#c8302a' }) },
  cus: { name: "Cus D'Amato", heightCm: 170, look: base({ skin: '#efc6a4', build: 'stämmig', ageLook: 'alt', hair: { style: 'haarkranz', color: '#e8e6e0' },
    brows: 'buschig', nose: 'rund', eyeColor: '#4a5a6a', top: { type: 'strickjacke', color: '#4d535c', accent: '#3d424a', print: '' },
    bottom: { type: 'stoffhose', color: '#2f3238', accent: '#26282d' }, shoes: '#2b2118' }) },
  gegner: { name: 'Gegner', heightCm: 185, look: base({ skin: '#e3b08c', build: 'athletisch', ageLook: 'erwachsen', hair: { style: 'kurz', color: '#5a3a22' }, nose: 'spitz', eyeColor: '#3d6e8a',
    top: { type: 'tanktop', color: '#e3b08c', accent: '#e3b08c', print: '' }, bottom: { type: 'boxershorts', color: '#2a54b8', accent: '#f2f2f2' }, shoes: '#f2f2f2', gloves: '#2a54b8' }) },
  berbick: { name: 'Trevor Berbick', heightCm: 188, look: base({ skin: '#4a2f22', build: 'muskulös', ageLook: 'erwachsen', facialHair: { style: 'schnurrbart', color: '#141010' },
    top: { type: 'tanktop', color: '#4a2f22', accent: '#4a2f22', print: '' }, bottom: { type: 'boxershorts', color: '#e9e5da', accent: '#2a54b8' }, shoes: '#e9e5da', gloves: '#2a54b8' }) },
  douglas: { name: 'Buster Douglas', heightCm: 193, look: base({ skin: '#5a3a28', build: 'athletisch', ageLook: 'erwachsen', facialHair: { style: 'schnurrbart', color: '#141010' },
    top: { type: 'tanktop', color: '#5a3a28', accent: '#5a3a28', print: '' }, bottom: { type: 'boxershorts', color: '#d9d4cc', accent: '#c8302a' }, shoes: '#d9d4cc', gloves: '#c8302a' }) },
  holyfield: { name: 'Evander Holyfield', heightCm: 189, look: base({ skin: '#4e3324', build: 'muskulös', ageLook: 'erwachsen', hair: { style: 'stoppel', color: '#141010' },
    top: { type: 'tanktop', color: '#4e3324', accent: '#4e3324', print: '' }, bottom: { type: 'boxershorts', color: '#5b3a8c', accent: '#e9e9e9' }, shoes: '#e9e9e9', gloves: '#c8302a' }) },
};

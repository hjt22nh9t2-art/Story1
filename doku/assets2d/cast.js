// Feste Besetzung (Character-Sheet). Aussehen hier zentral, damit jede Figur in allen Szenen gleich bleibt.
import { createChar } from './rig.js';

export const NAP_SKIN = '#f2c7a0', NAP_HAIR = '#3b2418', NAP_EYE = '#5a4632';
const napBase = { skin: NAP_SKIN, hair: NAP_HAIR, eye: NAP_EYE, nose: 'small', seed: 7 };

export function makeCast() {
  return {
    // Napoleon in seinen Lebensphasen – gleiches Gesicht, gleiche Haarfarbe, gleiche Augen
    napKid: createChar({ ...napBase, build: 'child', hairStyle: 'kid', outfit: 'cadet', coat: '#2a4a96', coat2: '#c4202e', vest: '#f4f1e8', pants: '#f4f1e8', boots: '#1f1b22', blush: 0.45 }),
    napYoung: createChar({ ...napBase, hairStyle: 'napLong', outfit: 'officer', coat: '#28479a', coat2: '#c4202e', epaulettes: true, hat: 'bicorne', blush: 0.25 }),
    nap: createChar({ ...napBase, hairStyle: 'napoleon', outfit: 'general', coat: '#28479a', coat2: '#c4202e', epaulettes: true, hat: 'bicorne', blush: 0.25 }),
    napEmp: createChar({ ...napBase, hairStyle: 'napoleon', outfit: 'robe', hat: 'laurel', blush: 0.25 }),
    napOld: createChar({ ...napBase, hairStyle: 'napoleon', hair: '#4a3426', outfit: 'greycoat', coat: '#8a8f99', hat: 'bicorne', age: 0.6, blush: 0.12, build: 'stout' }),
    // Familie
    carlo: createChar({ skin: '#eec4a0', hair: '#f1ede4', brows: '#5a4030', hairStyle: 'wig', outfit: 'civil', coat: '#7a4a2a', vest: '#e9d9b0', pants: '#7a4a2a', stockings: '#f1ede4', shoes: '#2a2026', boots: '#2a2026', hat: 'tricorne', nose: 'long', seed: 2 }),
    letizia: createChar({ skin: '#f0c49c', hair: '#2a1a14', hairStyle: 'bun', outfit: 'dress', coat: '#8e2c3a', coat2: '#f1e6d0', seed: 3, blush: 0.4 }),
    pope: createChar({ skin: '#efc6a6', hair: '#d9d6d0', brows: '#cfcac0', hairStyle: 'grey', outfit: 'cassock', hat: 'zucchetto', age: 0.8, nose: 'long', seed: 4, blush: 0.2 }),
    officer: createChar({ skin: '#e9bd98', hair: '#7a5232', hairStyle: 'short', outfit: 'officer', coat: '#28479a', coat2: '#c4202e', epaulettes: true, hat: 'bicorne', mustache: true, nose: 'round', seed: 5 }),
    spy: createChar({ skin: '#e2b896', hair: '#2b2426', hairStyle: 'short', outfit: 'spy', coat: '#2f2c36', vest: '#4a4552', pants: '#2f2c36', boots: '#1f1b22', hat: 'tophat', nose: 'long', seed: 6 }),
  };
}
// Variationen für Statisten (Kadetten, Menge, Soldaten, Abgeordnete)
const SKINS = ['#f3cba6', '#e9bb93', '#d9a57e', '#f6d3b4', '#c98e68', '#eec2a0'];
const HAIRS = ['#3a2418', '#7a5232', '#c9963d', '#1e1716', '#a2532c', '#5d4330'];
export function extra(kind, i) {
  const skin = SKINS[i % SKINS.length], hair = HAIRS[(i * 3 + 1) % HAIRS.length], seed = 20 + i;
  const nose = ['small', 'round', 'long'][i % 3];
  if (kind === 'cadet') return createChar({ skin, hair, build: 'child', hairStyle: ['short', 'curly', 'kid'][i % 3], outfit: 'cadet', coat: '#2a4a96', coat2: '#c4202e', nose, seed, blush: 0.45 });
  if (kind === 'crowd') {
    const outfits = ['sansculotte', 'civil', 'sansculotte', 'dress', 'civil'];
    const o = outfits[i % outfits.length];
    return createChar({ skin, hair, hairStyle: o === 'dress' ? 'bun' : ['short', 'curly', 'long'][i % 3], outfit: o, coat: ['#6a4a8a', '#3d6a4a', '#8a5a2a', '#a33a3a', '#3a5a8a'][i % 5], vest: '#e8dcc0', pants: ['#3d4a6a', '#6a5a4a', '#e8dcc0'][i % 3], stockings: '#efe8da', shoes: '#2a2026', boots: '#3a2a20', hat: o === 'dress' ? 'bonnet' : ['phrygian', 'cap', 'phrygian', null][i % 4], nose, seed, mustache: i % 5 === 1 });
  }
  if (kind === 'soldier') return createChar({ skin, hair, hairStyle: 'short', outfit: 'soldier', coat: '#28479a', coat2: '#c4202e', hat: 'shako', nose, seed, mustache: i % 3 === 0 });
  if (kind === 'grenadier') return createChar({ skin, hair, hairStyle: 'short', outfit: 'grenadier', coat: '#28479a', coat2: '#c4202e', hat: 'bearskin', nose, seed, mustache: true });
  if (kind === 'deputy') return createChar({ skin, hair: i % 2 ? '#e8e4da' : hair, hairStyle: i % 2 ? 'wig' : 'short', outfit: 'toga', hat: 'toque', nose, seed, age: i % 3 === 0 ? 0.4 : 0 });
  if (kind === 'british') return createChar({ skin, hair, hairStyle: 'short', outfit: 'soldier', coat: '#b3242c', coat2: '#2a3c78', hat: 'shako', plume: '#f2f2f2', nose, seed });
  return createChar({ skin, hair, seed });
}

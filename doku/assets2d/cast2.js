// Besetzung Folge 2: Gaius Julius Caesar. Gleiches Gesicht in allen Lebensphasen.
import { createChar } from './rig.js';

export const CAE_SKIN = '#ecc29c', CAE_HAIR = '#5e4a38', CAE_EYE = '#4a4a3a';
const cae = { skin: CAE_SKIN, hair: CAE_HAIR, eye: CAE_EYE, nose: 'long', seed: 11, boots: '#6a4228' };
const PURPLE = '#6a2a72';

export function makeCast2() {
  return {
    caeKid: createChar({ ...cae, build: 'child', hairStyle: 'roman', outfit: 'tunic', coat: '#efe6d2', clavi: '#9a3a3a', blush: 0.45 }),
    caeYoung: createChar({ ...cae, hairStyle: 'roman', outfit: 'tunic', coat: '#e8dcc0', clavi: '#9a3a3a', blush: 0.3 }),
    cae: createChar({ ...cae, hairStyle: 'caesar', outfit: 'romanToga', coat: '#f3eee2', stripe: PURPLE, tunic: '#efe8da', blush: 0.2, age: 0.25 }),
    caeGen: createChar({ ...cae, hairStyle: 'caesar', outfit: 'legionary', coat: '#b3262c', cloak: '#b3262c', cloakLen: 0.85, blush: 0.2, age: 0.35 }),
    caeDict: createChar({ ...cae, hairStyle: 'caesar', outfit: 'romanToga', coat: '#6a2a72', stripe: '#e2b24a', tunic: '#efe8da', hat: 'laurel', blush: 0.15, age: 0.5 }),
    aurelia: createChar({ skin: '#efc6a2', hair: '#3a2a20', hairStyle: 'bun', outfit: 'dress', coat: '#7a5a8a', coat2: '#efe4cc', seed: 12, blush: 0.35, age: 0.2 }),
    sulla: createChar({ skin: '#e8b898', hair: '#d8d2c6', brows: '#b8b0a2', hairStyle: 'roman', outfit: 'romanToga', coat: '#f3eee2', stripe: PURPLE, age: 0.8, nose: 'round', seed: 13, blush: 0.5 }),
    pompeius: createChar({ skin: '#eec7a4', hair: '#7a5a3a', hairStyle: 'roman', outfit: 'romanToga', coat: '#f3eee2', stripe: PURPLE, nose: 'round', jaw: 1.15, seed: 14, blush: 0.4 }),
    crassus: createChar({ skin: '#e9bf9a', hair: '#8a7a6a', hairStyle: 'bald', outfit: 'romanToga', coat: '#f3eee2', stripe: PURPLE, build: 'stout', nose: 'round', age: 0.6, seed: 15 }),
    verc: createChar({ skin: '#f0c8a4', hair: '#c9963d', hairStyle: 'gaul', outfit: 'gaul', coat: '#5a7a4a', coat2: '#2a4a2a', pants: '#8a5a3a', boots: '#4a3020', cloak: '#3a5a8a', cloakLen: 0.8, mustache: 'big', nose: 'small', seed: 16, blush: 0.3 }),
    cleo: createChar({ skin: '#d9a57e', hair: '#16121a', hairStyle: 'cleo', outfit: 'gown', coat: '#f6f1e4', hat: 'diadem', bracelet: true, eye: '#3a2a1e', seed: 17, blush: 0.25 }),
    brutus: createChar({ skin: '#eec4a0', hair: '#2e2420', hairStyle: 'roman', outfit: 'romanToga', coat: '#f3eee2', stripe: PURPLE, nose: 'small', seed: 18, blush: 0.25 }),
    octavian: createChar({ skin: '#f0c9a6', hair: '#a8783a', hairStyle: 'roman', outfit: 'romanToga', coat: '#f3eee2', stripe: PURPLE, nose: 'small', seed: 19, blush: 0.35 }),
  };
}
const SKINS = ['#f3cba6', '#e9bb93', '#d9a57e', '#f6d3b4', '#c98e68', '#eec2a0'];
const HAIRS = ['#3a2418', '#7a5232', '#c9963d', '#1e1716', '#a2532c', '#5d4330'];
const TUNICS = ['#b8674a', '#7a8a5a', '#c9a24a', '#5a7a9a', '#a8584a', '#d8cbb0'];
export function extra2(kind, i) {
  const skin = SKINS[i % SKINS.length], hair = HAIRS[(i * 3 + 1) % HAIRS.length], seed = 40 + i;
  const nose = ['small', 'round', 'long'][i % 3];
  if (kind === 'legionary') return createChar({ skin, hair, hairStyle: 'roman', outfit: 'legionary', coat: '#b3262c', hat: 'galea', boots: '#6a4228', nose, seed, mustache: i % 4 === 3 });
  if (kind === 'senator') return createChar({ skin, hair: i % 3 === 0 ? '#d8d2c6' : hair, hairStyle: ['roman', 'bald', 'roman', 'grey'][i % 4], outfit: 'romanToga', coat: '#f3eee2', stripe: '#6a2a72', nose, seed, age: [0.6, 0.3, 0, 0.8][i % 4], build: i % 5 === 2 ? 'stout' : 'adult' });
  if (kind === 'pleb') { const f = i % 4 === 1; return createChar({ skin, hair, hairStyle: f ? 'bun' : ['roman', 'curly', 'short'][i % 3], outfit: f ? 'dress' : 'tunic', coat: TUNICS[i % TUNICS.length], coat2: '#efe4cc', boots: '#6a4228', nose, seed }); }
  if (kind === 'pirate') return createChar({ skin, hair, hairStyle: ['curly', 'gaul', 'short'][i % 3], outfit: 'pirate', coat: ['#6a5a4a', '#8a3a2a', '#4a5a6a'][i % 3], hat: 'bandana', band: ['#b8302e', '#2a4a8a', '#c9963d'][i % 3], boots: '#4a3020', mustache: i % 2 ? 'big' : true, nose, seed });
  if (kind === 'gaul') return createChar({ skin, hair: ['#c9963d', '#a2532c', '#7a5232'][i % 3], hairStyle: 'gaul', outfit: 'gaul', coat: ['#5a7a4a', '#8a5a3a', '#4a5a8a'][i % 3], coat2: '#2a3a2a', pants: ['#8a5a3a', '#5a4a3a', '#6a6a4a'][i % 3], boots: '#4a3020', mustache: 'big', hat: i % 2 ? 'gaulHelm' : null, nose, seed });
  return createChar({ skin, hair, seed });
}

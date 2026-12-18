// Besetzung Folge 3: Kleopatra VII. Gleiches Gesicht in allen Lebensphasen.
import { createChar } from './rig.js';
import { makeCast2 } from './cast2.js';

const cleo = { skin: '#d9a57e', hair: '#16121a', hairStyle: 'cleo', eye: '#3a2a1e', seed: 17, bracelet: true };
export function makeCast3() {
  const k2 = makeCast2();
  return {
    cae: k2.caeGen, caeDict: k2.caeDict, octavian: k2.octavian, brutus: k2.brutus,
    cleoKid: createChar({ ...cleo, build: 'child', outfit: 'gown', coat: '#f6f1e4', blush: 0.4, bracelet: false }),
    cleoYoung: createChar({ ...cleo, outfit: 'gown', coat: '#f6f1e4', hat: 'diadem', blush: 0.3 }),
    cleo: createChar({ ...cleo, outfit: 'gown', coat: '#f6f1e4', hat: 'diadem', blush: 0.25 }),
    cleoNemes: createChar({ ...cleo, outfit: 'gown', coat: '#f6f1e4', hat: 'nemes', blush: 0.25 }),
    cleoDark: createChar({ ...cleo, outfit: 'gown', coat: '#3a2a4a', hat: 'diadem', blush: 0.1, age: 0.15 }),
    ptolemy: createChar({ skin: '#dcaa82', hair: '#2a1e1a', hairStyle: 'short', build: 'child', outfit: 'tunic', coat: '#f6f1e4', clavi: '#c9963d', hat: 'nemes', nose: 'small', seed: 21, blush: 0.35 }),
    pothinus: createChar({ skin: '#d6a07a', hair: '#8a8078', hairStyle: 'bald', outfit: 'gown', coat: '#2f5f8a', nose: 'long', age: 0.6, build: 'stout', seed: 22, blush: 0.2 }),
    achillas: createChar({ skin: '#cf9a74', hair: '#2a1e1a', hairStyle: 'short', outfit: 'legionary', coat: '#2f5f8a', hat: 'galea', helm: '#c9a24a', crestCol: '#2f5f8a', nose: 'round', mustache: true, seed: 23 }),
    apollo: createChar({ skin: '#c98e68', hair: '#2a1e1a', hairStyle: 'curly', outfit: 'tunic', coat: '#c9a24a', nose: 'round', build: 'adult', seed: 24, mustache: 'big' }),
    antonius: createChar({ skin: '#e6b48e', hair: '#3a2618', hairStyle: 'curly', beard: true, outfit: 'legionary', coat: '#8e1c2a', cloak: '#6a2a72', cloakLen: 0.85, nose: 'round', jaw: 1.2, seed: 25, blush: 0.4 }),
    caesarion: createChar({ skin: '#e2b08a', hair: '#3a2a20', hairStyle: 'kid', build: 'child', outfit: 'tunic', coat: '#f6f1e4', clavi: '#c9963d', nose: 'long', seed: 26, blush: 0.4 }),
  };
}
const SK = ['#d9a57e', '#c98e68', '#e0b08a', '#b87a58', '#d6a07a', '#cf9a74'];
export function extra3(kind, i) {
  const skin = SK[i % SK.length], seed = 60 + i, nose = ['small', 'round', 'long'][i % 3];
  if (kind === 'priest') return createChar({ skin, hair: '#2a1e1a', hairStyle: 'bald', outfit: 'gown', coat: '#f6f1e4', nose, seed, age: [0.2, 0.6, 0][i % 3] });
  if (kind === 'servant') return createChar({ skin, hair: '#1e1716', hairStyle: i % 2 ? 'cleo' : 'short', outfit: i % 2 ? 'gown' : 'tunic', coat: ['#f6f1e4', '#d8c8a0', '#efe4cc'][i % 3], nose, seed });
  if (kind === 'egSoldier') return createChar({ skin, hair: '#2a1e1a', hairStyle: 'short', outfit: 'legionary', coat: '#2f5f8a', hat: 'galea', helm: '#c9a24a', crestCol: '#2f5f8a', nose, seed, mustache: i % 3 === 1 });
  return createChar({ skin, seed });
}

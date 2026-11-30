/**
 * MIKE TYSON – FROM ZERO TO LEGEND (BOXCLUB-Legenden-Spezial)
 * 1080 × 1920, 30 fps. Gleiche Bildsprache wie die BOXCLUB-Folgen:
 * Figuren aus dem BOXCLUB-Rig, Kulissen in 3 Ebenen (Parallaxe), Wischschnitt + Weißblitz,
 * Handkamera-Wackler, Stempel-Einblendungen, große Untertitel mit Sprecher-Badge.
 */
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { CharacterRig, type Action, type Emotion } from './boxclub/Character';
import { FLOOR, Sandbag, SetDefs } from './boxclub/Sets';
import { CAST } from './cast';
import { SpotCone, getTysonSet, type TOpts } from './sets';
import SUBS from '../../subtitles/subs_de.json';

export const FPS = 30;
export const DURATION = 98; // Sekunden
const END_CARD = 94.6;

type Vec = [number, number, number];
interface Act {
  who: string; x: number; x2?: number; mt?: [number, number]; s?: number; s2?: number; face?: 'links' | 'rechts';
  emo?: Emotion; act?: Action; acts?: [number, Action, number][]; fall?: { at: number; dur: number; dir: 1 | -1 };
  dim?: boolean; belt?: 'oben' | 'huefte' | 'beide'; talk?: boolean; appear?: number; label?: string; spot?: boolean; hop?: [number, number]; y?: number;
}
interface Shot {
  a: number; b: number; set: string; o?: TOpts; cam: [Vec, Vec]; ease?: 'lin' | 'io' | 'out'; cast: Act[];
  stamp?: string; stampAt?: number; flash?: number[]; speed?: number; dark?: number; fx?: 'konfetti' | 'guertel3' | 'sandsack' | 'titel'; fence?: [number, number];
  noWipe?: boolean;
}

const C = (x: number, y: number, z: number): Vec => [x, y, z];

/* ------------------------------------------------------------ Drehplan */
const SHOTS: Shot[] = [
  // 1 HOOK – dunkler Ring, ein Spot, Kamera fährt aufs Gesicht
  { a: 0, b: 4.0, set: 'nachtring', o: { seats: 55, flashes: 6 }, cam: [C(540, 960, 1.0), C(540, 1010, 1.85)], ease: 'io', dark: 0.15, noWipe: true,
    cast: [{ who: 'mikePro', x: 540, emo: 'entschlossen', act: 'deckung' }], fx: 'titel' },
  // 2 Harter Schnitt: Brooklyn, kleiner Junge geht durch die Nacht
  { a: 4.0, b: 6.85, set: 'brooklyn', cam: [C(380, 1100, 1.12), C(620, 1110, 1.2)], ease: 'lin',
    cast: [{ who: 'mikeKind', x: 260, x2: 640, mt: [0, 2.85], s: 0.9, act: 'auftritt', face: 'rechts' }] },
  // 3 Geburt 1966 – Kran von der Skyline auf den Hauseingang
  { a: 6.85, b: 11.42, set: 'brooklyn', cam: [C(560, 560, 1.25), C(520, 1180, 1.2)], ease: 'io', stamp: '30. JUNI 1966\nBROOKLYN, NEW YORK', stampAt: 0.2,
    cast: [{ who: 'mutter', x: 505, s: 0.82, emo: 'froh', appear: 2.4 }] },
  // 4 Vater weg, Mutter allein – Küche, leerer Stuhl
  { a: 11.42, b: 14.88, set: 'kueche', cam: [C(560, 1080, 1.12), C(720, 1100, 1.32)], ease: 'io',
    cast: [{ who: 'mutter', x: 330, emo: 'traurig', act: 'seufzen', face: 'rechts' }, { who: 'geschwister', x: 520, s: 0.95, emo: 'traurig', face: 'rechts' },
      { who: 'mikeKind', x: 700, emo: 'traurig', face: 'rechts' }] },
  // 5 Brownsville – der schüchterne Junge wird gemobbt
  { a: 14.88, b: 17.75, set: 'brooklyn', cam: [C(560, 1060, 1.2), C(600, 1060, 1.3)], stamp: 'BROWNSVILLE\nBROOKLYN', stampAt: 0.15,
    cast: [{ who: 'bully1', x: 290, act: 'zeigen', emo: 'froh', face: 'rechts', talk: true }, { who: 'bully2', x: 480, act: 'arme_verschraenkt', emo: 'stolz', face: 'rechts' },
      { who: 'mikeKind', x: 790, x2: 830, mt: [0.4, 1.2], emo: 'traurig', face: 'links' }] },
  // 6 Er wehrt sich
  { a: 17.75, b: 19.48, set: 'brooklyn', cam: [C(540, 930, 1.55), C(540, 900, 1.75)], ease: 'out',
    cast: [{ who: 'mikeTeen', x: 540, emo: 'wuetend', acts: [[0, 'deckung', 1], [0.9, 'faust_heben', 0.6]] }] },
  // 7 Festnahmen – Blaulicht an der Hauswand
  { a: 19.48, b: 22.92, set: 'brooklyn', o: { police: true }, cam: [C(540, 1080, 1.15), C(560, 1020, 1.4)], ease: 'io', dark: 0.12,
    cast: [{ who: 'mikeTeen', x: 560, emo: 'traurig', act: 'seufzen', face: 'links' }] },
  // 8 Tryon – Bobby Stewart bringt ihm das Boxen bei
  { a: 22.92, b: 26.18, set: 'tryon', o: { banner: 'TRYON SCHOOL FOR BOYS' }, cam: [C(420, 1060, 1.2), C(660, 1060, 1.25)], ease: 'lin',
    stamp: 'TRYON SCHOOL FOR BOYS\nBOBBY STEWART', stampAt: 0.2,
    cast: [{ who: 'mikeTraining', x: 400, act: 'schlagen', emo: 'entschlossen', face: 'rechts' }, { who: 'bobby', x: 720, act: 'pratzen', emo: 'entschlossen', face: 'links' }] },
  // 9 Cus D'Amato
  { a: 26.18, b: 29.32, set: 'catskill', o: { banner: 'CATSKILL BOXING CLUB' }, cam: [C(560, 1040, 1.15), C(640, 1000, 1.32)], ease: 'io',
    stamp: "CUS D'AMATO\nCATSKILL, NEW YORK", stampAt: 0.2,
    cast: [{ who: 'bobby', x: 150, emo: 'froh', act: 'zeigen', face: 'rechts', dim: true }, { who: 'mikeTraining', x: 420, emo: 'ueberrascht', face: 'rechts' },
      { who: 'cus', x: 760, emo: 'stolz', act: 'nicken', face: 'links' }] },
  // 10 Training: Trainer, Vormund, Vaterfigur
  { a: 29.32, b: 33.32, set: 'catskill', o: { banner: 'CATSKILL BOXING CLUB' }, cam: [C(500, 1060, 1.2), C(560, 1020, 1.38)], ease: 'io', fx: 'sandsack',
    cast: [{ who: 'cus', x: 220, emo: 'stolz', act: 'arme_verschraenkt', face: 'rechts', dim: true }, { who: 'mikeTraining', x: 560, emo: 'entschlossen', act: 'schlagen', face: 'rechts' }] },
  // 11 1985 Profidebüt – Einmarsch mit Handtuch
  { a: 33.32, b: 36.12, set: 'arena', o: { seats: 70 }, cam: [C(420, 1060, 1.05), C(520, 1100, 1.25)], ease: 'io',
    stamp: '6. MÄRZ 1985 · ALBANY\nPROFIDEBÜT', stampAt: 0.6,
    cast: [{ who: 'mikeProTowel', x: -120, x2: 480, mt: [0, 1.9], act: 'auftritt', emo: 'entschlossen', face: 'rechts' }] },
  // 12 Kombinationen – Treffer
  { a: 36.12, b: 37.72, set: 'ringkampf', cam: [C(560, 1020, 1.3), C(600, 1000, 1.45)], ease: 'out', flash: [0.62],
    cast: [{ who: 'mikePro', x: 400, face: 'rechts', emo: 'wuetend', acts: [[0, 'deckung', 1], [0.3, 'treffer', 0.65], [0.95, 'deckung', 1]] },
      { who: 'gegner', x: 720, face: 'links', emo: 'entschlossen', acts: [[0, 'deckung', 1], [0.6, 'getroffen', 0.8]] }] },
  // 13 … Knockout
  { a: 37.72, b: 39.32, set: 'ringkampf', cam: [C(600, 1080, 1.15), C(640, 1080, 1.22)], speed: 0.6,
    cast: [{ who: 'mikePro', x: 380, face: 'rechts', emo: 'entschlossen', act: 'deckung' },
      { who: 'gegner', x: 700, face: 'links', emo: 'ueberrascht', act: 'getroffen', fall: { at: 0.05, dur: 0.7, dir: 1 } }] },
  // 14 22. November 1986 – Tyson vs. Berbick (Totale)
  { a: 39.32, b: 41.82, set: 'arena', o: { seats: 100, flashes: 50, title: true },
    cam: [C(540, 1180, 1.0), C(540, 1230, 1.18)], ease: 'io', stamp: '22.11.1986 · LAS VEGAS\nTYSON vs. BERBICK', stampAt: 0.15,
    cast: [{ who: 'mikePro', x: 430, s: 0.4, y: 1300, face: 'rechts', act: 'deckung', emo: 'entschlossen' }, { who: 'berbick', x: 650, s: 0.4, y: 1300, face: 'links', act: 'deckung' }] },
  // 15 Runde zwei
  { a: 41.82, b: 42.82, set: 'ringkampf', o: { banner: 'LAS VEGAS' }, cam: [C(560, 990, 1.4), C(600, 990, 1.5)], stamp: 'RUNDE 2', stampAt: 0.0, flash: [0.5],
    cast: [{ who: 'mikePro', x: 400, face: 'rechts', emo: 'wuetend', acts: [[0, 'deckung', 1], [0.15, 'treffer', 0.6]] },
      { who: 'berbick', x: 720, face: 'links', emo: 'entschlossen', acts: [[0, 'deckung', 1], [0.45, 'getroffen', 0.6]] }] },
  // 16 Es ist vorbei (Zeitlupe)
  { a: 42.82, b: 44.02, set: 'ringkampf', o: { banner: 'LAS VEGAS' }, cam: [C(640, 1120, 1.1), C(640, 1120, 1.18)], speed: 0.45, flash: [0],
    cast: [{ who: 'mikePro', x: 360, face: 'rechts', emo: 'entschlossen', act: 'deckung' },
      { who: 'berbick', x: 690, face: 'links', emo: 'ueberrascht', act: 'getroffen', fall: { at: 0, dur: 0.55, dir: 1 } }] },
  // 17 Weltmeister mit 20 – Gürtel, Konfetti, Jubel
  { a: 44.02, b: 49.42, set: 'arena', o: { seats: 100, flashes: 70, title: true },
    cam: [C(540, 1060, 1.05), C(540, 860, 1.42)], ease: 'io', fx: 'konfetti', stamp: 'JÜNGSTER SCHWERGEWICHTS-\nWELTMEISTER · 20 JAHRE', stampAt: 0.5,
    cast: [{ who: 'mikePro', x: 540, emo: 'stolz', act: 'jubeln', belt: 'oben' }] },
  // 18 Iron Mike – alle drei Gürtel
  { a: 49.42, b: 51.82, set: 'nachtring', o: { seats: 80, flashes: 20 }, cam: [C(540, 980, 1.2), C(540, 960, 1.4)], ease: 'io', fx: 'guertel3', stamp: 'IRON MIKE', stampAt: 0.6,
    cast: [{ who: 'mikePro', x: 540, emo: 'stolz', act: 'arme_verschraenkt', belt: 'huefte' }] },
  // 19 Tokio 1990 (Totale)
  { a: 51.82, b: 53.52, set: 'arena', o: { seats: 100, flashes: 40, title: true }, cam: [C(540, 1190, 1.02), C(540, 1230, 1.22)], dark: 0.1, stamp: '11.2.1990 · TOKIO\nTYSON vs. DOUGLAS', stampAt: 0.1,
    cast: [{ who: 'mikePro', x: 440, s: 0.4, y: 1300, face: 'rechts', act: 'deckung' }, { who: 'douglas', x: 650, s: 0.4, y: 1300, face: 'links', act: 'deckung' }] },
  // 20 Douglas schlägt ihn K.o. (Zeitlupe)
  { a: 53.52, b: 56.92, set: 'ringkampf', o: { banner: 'TOKYO' }, cam: [C(520, 1000, 1.35), C(460, 1150, 1.15)], ease: 'io', speed: 0.55, dark: 0.15, flash: [0.55],
    stamp: 'K.O. IN RUNDE 10', stampAt: 1.9,
    cast: [{ who: 'mikePro', x: 420, face: 'rechts', emo: 'ueberrascht', acts: [[0, 'deckung', 1], [0.5, 'getroffen', 0.8]], fall: { at: 0.95, dur: 0.8, dir: -1 } },
      { who: 'douglas', x: 740, face: 'links', emo: 'entschlossen', acts: [[0, 'deckung', 1], [0.2, 'treffer', 0.7], [0.9, 'deckung', 1]] }] },
  // 21 1992 – Gericht
  { a: 56.92, b: 61.72, set: 'gericht', cam: [C(540, 1080, 1.05), C(540, 980, 1.35)], ease: 'io', dark: 0.18, stamp: '1992 · VERURTEILT\n6 JAHRE HAFT', stampAt: 0.4,
    cast: [{ who: 'mikeSuit', x: 540, emo: 'neutral' }] },
  // 22 Zelle
  { a: 61.72, b: 63.62, set: 'zelle', cam: [C(540, 1060, 1.15), C(540, 1020, 1.28)], ease: 'io', dark: 0.2, stamp: '1992 – 1995', stampAt: 0.2,
    cast: [{ who: 'mikePrison', x: 540, emo: 'traurig', act: 'seufzen' }] },
  // 23 Entlassung – das Tor öffnet sich
  { a: 63.62, b: 65.32, set: 'tor', fence: [0.1, 1.4], cam: [C(540, 1060, 1.1), C(540, 1060, 1.2)], ease: 'io',
    cast: [{ who: 'mikePrison', x: 540, s: 0.78, s2: 1.0, mt: [0.3, 1.7], emo: 'entschlossen', act: 'auftritt' }] },
  // 24 Zwei WM-Titel zurück
  { a: 65.32, b: 66.92, set: 'arena', o: { seats: 100, flashes: 60, title: true }, cam: [C(540, 980, 1.25), C(540, 940, 1.35)], fx: 'konfetti',
    stamp: '1996\nWBC & WBA ZURÜCK', stampAt: 0.2,
    cast: [{ who: 'mikePro', x: 540, emo: 'stolz', act: 'jubeln', belt: 'beide' }] },
  // 25 1997 – Rückkampf gegen Holyfield (Totale)
  { a: 66.92, b: 69.22, set: 'arena', o: { seats: 100, flashes: 40, title: true }, cam: [C(540, 1190, 1.02), C(540, 1230, 1.16)],
    stamp: '28.6.1997 · LAS VEGAS\nTYSON vs. HOLYFIELD', stampAt: 0.2,
    cast: [{ who: 'mikePro', x: 445, s: 0.4, y: 1300, face: 'rechts', act: 'deckung' }, { who: 'holyfield', x: 640, s: 0.4, y: 1300, face: 'links', act: 'deckung' }] },
  // 26 Clinch – Holyfield springt zurück (keine Detaildarstellung)
  { a: 69.22, b: 72.02, set: 'ringkampf', o: { banner: 'LAS VEGAS' }, cam: [C(540, 960, 1.55), C(560, 1000, 1.4)], ease: 'io', flash: [1.75],
    cast: [{ who: 'mikePro', x: 470, face: 'rechts', emo: 'wuetend', act: 'deckung' },
      { who: 'holyfield', x: 640, x2: 840, mt: [1.7, 2.2], face: 'links', emo: 'ueberrascht', acts: [[0, 'deckung', 1], [1.7, 'getroffen', 0.6]], hop: [1.7, 2.3] }] },
  // 27 Disqualifiziert
  { a: 72.02, b: 74.42, set: 'ringkampf', o: { banner: 'LAS VEGAS' }, cam: [C(540, 960, 1.5), C(540, 940, 1.65)], ease: 'io', dark: 0.1, stamp: 'DISQUALIFIZIERT', stampAt: 0.3,
    cast: [{ who: 'mikePro', x: 540, emo: 'wuetend', act: 'kopfschuetteln' }] },
  // 28 2005 – allein im leeren Ring
  { a: 74.42, b: 78.32, set: 'nachtring', o: { seats: 0, spot: 0.75 }, cam: [C(600, 980, 1.5), C(560, 1020, 1.1)], ease: 'io', dark: 0.2, stamp: '2005\nLETZTER PROFIKAMPF', stampAt: 0.3,
    cast: [{ who: 'mike2005', x: 600, emo: 'traurig', act: 'seufzen', face: 'links' }] },
  // 29 Später: offen über Fehler sprechen (Bühne)
  { a: 78.32, b: 81.02, set: 'buehne', cam: [C(520, 1000, 1.25), C(520, 960, 1.4)], ease: 'io', stamp: 'BÜHNE · FILM · PODCAST', stampAt: 0.2,
    cast: [{ who: 'mikeAlt', x: 520, emo: 'neutral', act: 'achselzucken', talk: true, face: 'rechts' }] },
  // 30 Sieg, Fehler, Kontroversen – alle Lebensphasen nebeneinander
  { a: 81.02, b: 86.68, set: 'lebenslinie', cam: [C(540, 1080, 1.0), C(540, 1060, 1.06)], ease: 'io',
    cast: [
      { who: 'mikeKind', x: 130, s: 0.62, emo: 'neutral', appear: 0.0, label: '1966', spot: true },
      { who: 'mikeTraining', x: 330, s: 0.62, emo: 'entschlossen', appear: 0.7, label: '1980', spot: true },
      { who: 'mikePro', x: 540, s: 0.62, emo: 'stolz', appear: 1.4, label: '1986', spot: true, belt: 'huefte' },
      { who: 'mike2005', x: 750, s: 0.62, emo: 'traurig', appear: 2.1, label: '2005', spot: true },
      { who: 'mikeAlt', x: 950, s: 0.62, emo: 'neutral', appear: 2.8, label: 'HEUTE', spot: true },
    ] },
  // 31 Finale – Kamera fährt langsam zurück
  { a: 86.68, b: 98, set: 'nachtring', o: { seats: 70, flashes: 10 }, cam: [C(540, 900, 1.9), C(540, 1080, 0.98)], ease: 'io', dark: 0.12,
    cast: [{ who: 'mikeAlt', x: 540, emo: 'stolz', act: 'nicken' }] },
];

/* ------------------------------------------------------------ Hilfen */
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Gürtel (WBC grün, WBA schwarz, IBF rot) */
const Belt: React.FC<{ x: number; y: number; w: number; kind?: 'WBC' | 'WBA' | 'IBF'; rot?: number }> = ({ x, y, w, kind = 'WBC', rot = 0 }) => {
  const col = kind === 'WBC' ? '#1f7a4a' : kind === 'WBA' ? '#1b1b1d' : '#a8262c';
  const h = w * 0.2;
  return (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h * 0.4} fill={col} stroke="#1a1410" strokeWidth={5} />
      {[-0.36, 0.36].map((k) => <circle key={k} cx={x + k * w} cy={y} r={h * 0.28} fill="#d9a63a" stroke="#1a1410" strokeWidth={3} />)}
      <ellipse cx={x} cy={y} rx={w * 0.2} ry={h * 0.95} fill="#e2b24a" stroke="#1a1410" strokeWidth={5} />
      <ellipse cx={x} cy={y} rx={w * 0.14} ry={h * 0.66} fill="#f2d27a" stroke="#8a6a24" strokeWidth={3} />
      <text x={x} y={y + h * 0.22} fontFamily="Anton, Impact, sans-serif" fontSize={h * 0.6} textAnchor="middle" fill="#7a5a14">{kind}</text>
    </g>
  );
};

const Confetti: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {Array.from({ length: 70 }).map((_, i) => {
      const x = -100 + rnd(i) * 1280 + Math.sin(f * 0.08 + i) * 30;
      const y = ((rnd(i + 30) * 2000 + f * (6 + rnd(i + 4) * 6)) % 2100) - 150;
      const c = ['#ffd23f', '#c8302a', '#f4ead2', '#2a54b8', '#d9a63a'][i % 5];
      return <rect key={i} x={x} y={y} width={18} height={10} fill={c} transform={`rotate(${f * 6 + i * 40} ${x + 9} ${y + 5})`} />;
    })}
  </g>
);

/* ------------------------------------------------------------ Szene */
const ShotView: React.FC<{ sh: Shot; idx: number; gf: number }> = ({ sh, idx, gf }) => {
  const t = gf / FPS - sh.a;               // lokale Zeit (s)
  const f = Math.round(t * FPS);            // lokaler Frame
  const dur = sh.b - sh.a;
  const sp = sh.speed ?? 1;
  const ta = t * sp;                        // Animationszeit (Zeitlupe)
  const af = Math.round(sh.a * FPS + ta * FPS); // Animations-Frame für Atmen/Blinzeln
  const easing = sh.ease === 'lin' ? (x: number) => x : sh.ease === 'out' ? Easing.out(Easing.cubic) : Easing.inOut(Easing.cubic);
  const p = easing(clamp01(t / Math.min(dur, 12)));
  const [c0, c1] = sh.cam;
  const cam = { x: c0[0] + (c1[0] - c0[0]) * p, y: c0[1] + (c1[1] - c0[1]) * p, z: c0[2] + (c1[2] - c0[2]) * p };
  // Wischschwenk beim Schnitt (wie BOXCLUB)
  if (!sh.noWipe) cam.x += interpolate(f, [0, 9], [1, 0], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }) * 260 * (idx % 2 ? -1 : 1);
  // Handkamera
  cam.x += Math.sin(gf * 0.037) * 4 + Math.sin(gf * 0.11) * 1.5;
  cam.y += Math.cos(gf * 0.029) * 3;
  const flashHit = (sh.flash ?? []).some((ft) => t >= ft && t < ft + 0.12);
  if (flashHit) { cam.x += Math.sin(gf * 2.1) * 12; cam.y += Math.cos(gf * 1.7) * 10; }

  const layer = (k: number) => {
    const z = 1 + (cam.z - 1) * k;
    const fx = 540 + (cam.x - 540) * k;
    const fy = 960 + (cam.y - 960) * k;
    return `translate(540 960) scale(${z}) translate(${-fx} ${-fy})`;
  };
  const o: TOpts = { ...(sh.o ?? {}) };
  if (sh.fence) o.fence = interpolate(t, sh.fence, [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const set = getTysonSet(sh.set, af, o);

  const actors = sh.cast.map((c, i) => {
    const fig = CAST[c.who];
    if (c.appear !== undefined && t < c.appear) return null;
    const appearK = c.appear !== undefined ? clamp01((t - c.appear) / 0.35) : 1;
    // Position / Skalierung über die Zeit
    const mk = c.mt ? clamp01((ta - c.mt[0]) / (c.mt[1] - c.mt[0])) : 0;
    const me = Easing.inOut(Easing.quad)(mk);
    const x = c.x2 !== undefined ? c.x + (c.x2 - c.x) * me : c.x;
    const s = (c.s ?? 1) * (c.s2 !== undefined ? 1 : 1) + (c.s2 !== undefined ? (c.s2 - (c.s ?? 1)) * me : 0);
    // Aktion
    let action: Action = c.act ?? 'keine';
    let actionT = action === 'auftritt' ? 0.7 : Math.min(1, ta / 1.2);
    if (c.acts) {
      const cur = [...c.acts].reverse().find(([st]) => ta >= st) ?? c.acts[0];
      action = cur[1]; actionT = clamp01((ta - cur[0]) / cur[2]);
    }
    let mouth = 0;
    if (c.talk) mouth = Math.abs(Math.sin(af * 0.85 + i)) * (0.45 + 0.55 * rnd(Math.floor(af / 4) + i * 13));
    // Sturz (Knockout)
    let rot = 0, dy = 0;
    if (c.fall && ta >= c.fall.at) {
      const k = clamp01((ta - c.fall.at) / c.fall.dur);
      const e = Easing.in(Easing.quad)(k);
      rot = c.fall.dir * 84 * e + (k >= 1 ? c.fall.dir * Math.sin(Math.min(1, (ta - c.fall.at - c.fall.dur) * 4) * Math.PI) * -4 : 0);
      dy = -Math.sin(k * Math.PI) * 18;
    }
    let hop = 0;
    if (c.hop && ta >= c.hop[0] && ta <= c.hop[1]) hop = -Math.sin(((ta - c.hop[0]) / (c.hop[1] - c.hop[0])) * Math.PI) * 60;
    const H = fig.heightCm * 4.2;
    const bob = action === 'auftritt' ? -Math.abs(Math.sin(af * 0.35)) * 10 : 0;
    const beltOben = c.belt === 'oben' || c.belt === 'beide';
    const beltHuefte = c.belt === 'huefte' || c.belt === 'beide';
    return (
      <g key={i} opacity={appearK}>
        {c.spot && <SpotCone x={x} y={FLOOR} w={260} o={0.2 * appearK} />}
        <g transform={`translate(${x} ${(c.y ?? FLOOR) + dy + hop + bob}) scale(${s}) rotate(${rot})`}>
          <CharacterRig look={fig.look} heightCm={fig.heightCm} frame={af} seed={i + 1} emotion={c.emo ?? 'neutral'} action={action} actionT={actionT} mouth={mouth} facing={c.face ?? 'rechts'} dim={c.dim} />
          {beltHuefte && <Belt x={0} y={-H * 0.47 - 6} w={H * 0.36} kind="WBC" />}
          {beltOben && <Belt x={0} y={-H * 1.1} w={H * 0.42} kind={c.belt === 'beide' ? 'WBA' : 'WBC'} />}
        </g>
        {c.label && (
          <g opacity={appearK}>
            <rect x={x - 70} y={1610} width={140} height={56} rx={8} fill="#f4ead2" stroke="#1a1410" strokeWidth={4} transform={`rotate(-3 ${x} 1638)`} />
            <text x={x} y={1652} fontFamily="Anton, Impact, sans-serif" fontSize={40} textAnchor="middle" fill="#8c1d2c" transform={`rotate(-3 ${x} 1638)`}>{c.label}</text>
          </g>
        )}
      </g>
    );
  });

  const darkness = sh.dark ?? 0;
  const stampF = sh.stamp ? f - Math.round((sh.stampAt ?? 0.3) * FPS) : -1;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
        <SetDefs />
        <g transform={layer(0.72)}>{set.back}</g>
        <g transform={layer(1)}>
          {set.mid}
          {sh.fx === 'sandsack' && (
            <g transform={`rotate(${Math.max(0, Math.sin(af * 0.52)) * 5} 790 0)`}><Sandbag x={790} frame={af} color="#7c2b26" top={560} /></g>
          )}
          {actors}
        </g>
        <g transform={layer(1.3)}>{set.front}</g>
        {sh.fx === 'konfetti' && <Confetti f={f} />}
        {sh.fx === 'guertel3' && (
          <g>
            {(['WBA', 'WBC', 'IBF'] as const).map((k, i) => {
              const s = interpolate(t, [0.2 + i * 0.25, 0.45 + i * 0.25], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) });
              return <g key={k} transform={`translate(${220 + i * 320} 560) scale(${s}) translate(${-(220 + i * 320)} -560)`}><Belt x={220 + i * 320} y={560} w={280} kind={k} rot={(i - 1) * 6} /></g>;
            })}
          </g>
        )}
      </svg>
      <AbsoluteFill style={{ background: set.tint, mixBlendMode: 'soft-light' }} />
      {darkness > 0 && <AbsoluteFill style={{ background: `rgba(5,6,12,${darkness})` }} />}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.62) 100%)' }} />
      <AbsoluteFill style={{ background: '#fff', opacity: Math.max(interpolate(f, [0, 5], [idx === 0 ? 0 : 0.35, 0], { extrapolateRight: 'clamp' }),
        ...(sh.flash ?? []).map((ft) => interpolate(t, [ft, ft + 0.04, ft + 0.25], [0, 0.85, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }))) }} />
      {sh.stamp && <OverlayStamp text={sh.stamp} f={stampF} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ Einblendungen (BOXCLUB-Stil) */
const OverlayStamp: React.FC<{ text: string; f: number }> = ({ text, f }) => {
  if (f < 0) return null;
  const s = interpolate(f, [0, 6, 10], [2.2, 0.92, 1], { extrapolateRight: 'clamp' });
  const o = interpolate(f, [0, 4], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ transform: `scale(${s}) rotate(-3deg)`, background: '#f4ead2', color: '#8c1d2c', border: '8px solid #8c1d2c', borderRadius: 14, padding: '14px 34px', fontFamily: 'Anton, Impact, sans-serif', fontSize: 62, letterSpacing: 3, boxShadow: '0 10px 0 rgba(0,0,0,0.35)', maxWidth: 900, textAlign: 'center', lineHeight: 1.1, whiteSpace: 'pre-line' }}>
        {text}
      </div>
    </div>
  );
};

const Bug: React.FC = () => (
  <div style={{ position: 'absolute', top: 150, left: 48, display: 'flex', alignItems: 'center', gap: 14, fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 30, color: '#fff', textShadow: '0 3px 8px rgba(0,0,0,0.7)' }}>
    <div style={{ background: '#8c1d2c', border: '4px solid #f4ead2', borderRadius: 12, padding: '4px 14px', fontFamily: 'Anton, Impact, sans-serif', fontWeight: 400, fontSize: 34, letterSpacing: 2 }}>BOXCLUB</div>
    <div>LEGENDEN · MIKE TYSON</div>
  </div>
);

const TitleCard: React.FC<{ f: number }> = ({ f }) => {
  const o = interpolate(f, [0, 6, 92, 106], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const y = interpolate(f, [0, 10], [-40, 0], { extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) });
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center', opacity: o, transform: `translateY(${y}px)` }}>
      <div style={{ display: 'inline-block', background: '#f4ead2', color: '#1a1410', fontFamily: 'Anton, Impact, sans-serif', fontSize: 46, padding: '4px 24px', letterSpacing: 6, transform: 'rotate(-2deg)' }}>FROM ZERO TO LEGEND</div>
      <div style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: 150, color: '#fff', lineHeight: 1.05, marginTop: 10, textTransform: 'uppercase', WebkitTextStroke: '10px #1a1410', paintOrder: 'stroke fill', textShadow: '0 12px 0 rgba(0,0,0,0.35)', padding: '0 60px' }}>MIKE TYSON</div>
    </div>
  );
};

/** K.o.-Serie – Zähler im Stil der BOXCLUB-Vereinskasse */
const KoHud: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < 36.12 || sec >= 39.32) return null;
  const n = Math.round(interpolate(sec, [36.3, 39.0], [1, 19], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad) }));
  const s = interpolate(sec, [36.12, 36.3], [0.6, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) });
  return (
    <div style={{ position: 'absolute', top: 470, right: 150, transform: `scale(${s}) rotate(2deg)`, transformOrigin: 'right top', background: '#f4ead2', border: '6px solid #1a1410', borderRadius: 16, padding: '10px 26px', textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.35)' }}>
      <div style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: 34, color: '#8c1d2c', letterSpacing: 3 }}>K.O.-SERIE</div>
      <div style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: 110, color: '#1a1410', lineHeight: 1 }}>{n}</div>
      <div style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 26, color: '#1a1410' }}>SIEGE IN FOLGE</div>
    </div>
  );
};

interface Chunk { s: number; e: number; words: { t: string; k: number }[] }
const Subtitles: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec >= END_CARD) return null;
  const ch = (SUBS as Chunk[]).find((c) => sec >= c.s && sec < c.e);
  if (!ch) return null;
  const pop = interpolate(sec - ch.s, [0, 0.08], [0.85, 1], { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' });
  return (
    <div style={{ position: 'absolute', left: 60, right: 140, top: 1255, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 30, color: '#1a1410', background: '#ffd23f', padding: '4px 16px', borderRadius: 10, marginBottom: 12, transform: 'rotate(-1.5deg)' }}>Erzähler</div>
      <div style={{ transform: `scale(${pop})`, fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 76, lineHeight: 1.12, color: '#fff', WebkitTextStroke: '13px #111', paintOrder: 'stroke fill', textTransform: 'uppercase' }}>
        {ch.words.map((w, i) => <span key={i} style={{ color: w.k ? '#ffd23f' : '#fff' }}>{w.t}{i < ch.words.length - 1 ? ' ' : ''}</span>)}
      </div>
    </div>
  );
};

const FinalTitle: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < 91.3 || sec >= END_CARD) return null;
  const f = (sec - 91.3) * FPS;
  const s = interpolate(f, [0, 8, 12], [1.8, 0.95, 1], { extrapolateRight: 'clamp' });
  const o = interpolate(f, [0, 5], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center', opacity: o, transform: `scale(${s})` }}>
      <div style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: 150, color: '#fff', lineHeight: 1.0, WebkitTextStroke: '10px #1a1410', paintOrder: 'stroke fill', textShadow: '0 12px 0 rgba(0,0,0,0.35)' }}>MIKE TYSON</div>
      {f > 30 && <div style={{ display: 'inline-block', marginTop: 16, background: '#f4ead2', color: '#8c1d2c', border: '6px solid #8c1d2c', borderRadius: 12, fontFamily: 'Anton, Impact, sans-serif', fontSize: 60, padding: '6px 28px', letterSpacing: 4, transform: `rotate(-3deg) scale(${interpolate(f, [30, 36, 40], [2, 0.92, 1], { extrapolateRight: 'clamp' })})` }}>FROM ZERO TO LEGEND</div>}
    </div>
  );
};

const EndCard: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < END_CARD) return null;
  const f = (sec - END_CARD) * FPS;
  const o = interpolate(f, [0, 8], [0, 1], { extrapolateRight: 'clamp' });
  const pop = (d: number) => interpolate(f, [d, d + 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.8)) });
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: 'rgba(10,8,8,0.93)' }} />
      <div style={{ position: 'absolute', top: 430, left: 70, right: 150, fontFamily: 'Montserrat, sans-serif', color: '#fff', textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: '#8c1d2c', border: '4px solid #f4ead2', borderRadius: 12, padding: '4px 18px', fontFamily: 'Anton, Impact, sans-serif', fontSize: 40, letterSpacing: 3 }}>BOXCLUB · LEGENDEN</div>
        <div style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: 140, lineHeight: 1.0, marginTop: 24, WebkitTextStroke: '8px #1a1410', paintOrder: 'stroke fill', transform: `scale(${pop(2)})` }}>MIKE TYSON</div>
        <div style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: 64, color: '#ffd23f', letterSpacing: 4, marginTop: 6, transform: `scale(${pop(8)})` }}>FROM ZERO TO LEGEND</div>
        <div style={{ fontWeight: 900, fontSize: 56, lineHeight: 1.1, marginTop: 80, transform: `scale(${pop(16)})` }}>Wer soll die nächste Legende sein?</div>
        <div style={{ marginTop: 22, fontWeight: 800, fontSize: 40, color: '#f4ead2', transform: `scale(${pop(22)})` }}>Schreib's in die Kommentare 👇</div>
      </div>
    </AbsoluteFill>
  );
};

export const TysonEpisode: React.FC = () => {
  const gf = useCurrentFrame();
  const sec = gf / FPS;
  const idx = Math.max(0, SHOTS.findIndex((s) => sec >= s.a && sec < s.b));
  const sh = SHOTS[idx] ?? SHOTS[SHOTS.length - 1];
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <ShotView sh={sh} idx={idx} gf={gf} />
      <Bug />
      {sec < 4 && <TitleCard f={gf} />}
      <KoHud sec={sec} />
      <FinalTitle sec={sec} />
      <Subtitles sec={sec} />
      <EndCard sec={sec} />
    </AbsoluteFill>
  );
};

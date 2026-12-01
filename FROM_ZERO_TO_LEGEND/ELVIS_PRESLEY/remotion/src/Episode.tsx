/**
 * ELVIS PRESLEY – FROM ZERO TO LEGEND (comic variant, same style as the Tyson and Eminem episodes)
 * 1080 × 1920, 30 fps. BOXCLUB rig figures, sets in 3 layers (parallax), wipe cut + white flash,
 * handheld wobble, stamp overlays, large subtitles with narrator badge.
 */
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { CharacterRig, type Action, type Emotion } from './boxclub/Character';
import { FLOOR, Sandbag, SetDefs } from './boxclub/Sets';
import { CAST } from './cast';
import { SpotCone, getTysonSet, type TOpts } from './sets';
import SUBS from '../../subtitles/subs_de.json';

export const FPS = 30;
export const DURATION = 97.5; // Sekunden
const END_CARD = 94.2;

type Vec = [number, number, number];
interface Act {
  who: string; x: number; x2?: number; mt?: [number, number]; s?: number; s2?: number; face?: 'links' | 'rechts';
  emo?: Emotion; act?: Action; acts?: [number, Action, number][]; fall?: { at: number; dur: number; dir: 1 | -1 };
  dim?: boolean; belt?: 'oben' | 'huefte' | 'beide'; talk?: boolean; appear?: number; label?: string; spot?: boolean; hop?: [number, number]; y?: number; prop?: 'pokal'; prop2?: 'oscar'; propAt?: number; stand?: boolean;
}
interface Shot {
  a: number; b: number; set: string; o?: TOpts; cam: [Vec, Vec]; ease?: 'lin' | 'io' | 'out'; cast: Act[];
  stamp?: string; stampAt?: number; flash?: number[]; speed?: number; dark?: number; fx?: 'konfetti' | 'guertel3' | 'sandsack' | 'titel' | 'platin' | 'abblende' | 'satellit'; fence?: [number, number];
  noWipe?: boolean;
}

const C = (x: number, y: number, z: number): Vec => [x, y, z];

/* ------------------------------------------------------------ Drehplan */
const SHOTS: Shot[] = [
  // 1 HOOK – der King auf der Bühne (Jumpsuit), Titel
  { a: 0, b: 3.2, set: 'konzert', o: { led: '', flashes: 60 }, cam: [C(540, 960, 1.05), C(540, 1000, 1.35)], ease: 'io', noWipe: true, fx: 'titel',
    cast: [{ who: 'el73', x: 540, emo: 'stolz', act: 'singen', talk: true }] },
  // 2 … aber er begann als armer, schüchterner Junge
  { a: 3.2, b: 7.24, set: 'tupelo', o: { evening: true }, cam: [C(540, 1080, 1.1), C(600, 1180, 1.5)], ease: 'io', dark: 0.08,
    cast: [{ who: 'elKind', x: 640, emo: 'verlegen', act: 'seufzen', face: 'links' }] },
  // 3 8. Januar 1935 – Tupelo, Mississippi (Kran nach unten)
  { a: 7.24, b: 13.74, set: 'tupelo', cam: [C(540, 520, 1.15), C(540, 1150, 1.15)], ease: 'io', stamp: '8. JANUAR 1935\nTUPELO, MISSISSIPPI', stampAt: 0.2,
    cast: [{ who: 'vater', x: 300, emo: 'froh', appear: 2.4, face: 'rechts' }, { who: 'mutter', x: 820, emo: 'froh', appear: 2.7, face: 'links' }] },
  // 4 Der Zwillingsbruder überlebt nicht – Kerze, leere Wiege
  { a: 13.74, b: 15.87, set: 'huette', o: { candle: true, cradle: true }, cam: [C(440, 1100, 1.15), C(480, 1080, 1.3)], ease: 'io', dark: 0.18,
    cast: [{ who: 'mutter', x: 760, emo: 'traurig', act: 'seufzen', face: 'links' }] },
  // 5 1938 – der Vater muss ins Gefängnis (geht weg)
  { a: 15.87, b: 18.42, set: 'tupelo', o: { evening: true }, cam: [C(540, 1080, 1.12), C(620, 1080, 1.2)], ease: 'io', stamp: '1938', stampAt: 0.2,
    cast: [{ who: 'vater', x: 620, x2: 1250, mt: [0.5, 2.5], act: 'auftritt', emo: 'traurig', face: 'rechts' },
      { who: 'mutter', x: 260, emo: 'traurig', face: 'rechts' }, { who: 'elKind', x: 400, s: 0.72, emo: 'traurig', face: 'rechts' }] },
  // 6 Die Familie verliert das Haus
  { a: 18.42, b: 20.28, set: 'tupelo', o: { night: true, dim: 0.45 }, cam: [C(540, 1080, 1.1), C(470, 1080, 1.18)], ease: 'io',
    cast: [{ who: 'mutter', x: 760, x2: 200, mt: [0, 1.86], act: 'auftritt', emo: 'traurig', face: 'links' }, { who: 'elKind', x: 900, x2: 340, mt: [0, 1.86], s: 0.72, act: 'auftritt', emo: 'traurig', face: 'links' }] },
  // 7 Mit 11 die erste Gitarre
  { a: 20.28, b: 22.7, set: 'laden', cam: [C(560, 1080, 1.15), C(560, 1040, 1.35)], ease: 'io', stamp: '1946\nDIE ERSTE GITARRE', stampAt: 0.2,
    cast: [{ who: 'elKind', x: 600, emo: 'froh', act: 'gitarre' }] },
  // 8 1948 – Umzug nach Memphis
  { a: 22.7, b: 25.43, set: 'memphis', cam: [C(480, 1080, 1.12), C(620, 1080, 1.2)], ease: 'io', stamp: '1948 · MEMPHIS', stampAt: 0.2,
    cast: [{ who: 'elTeen', x: 200, x2: 700, mt: [0, 2.7], act: 'auftritt', emo: 'verlegen', face: 'rechts' }] },
  // 9 Nach der Schule fährt er Lastwagen
  { a: 25.43, b: 27.46, set: 'memphis', o: { truck: true }, cam: [C(540, 1100, 1.1), C(600, 1080, 1.2)], ease: 'io',
    cast: [{ who: 'elTeen', x: 820, emo: 'entschlossen', act: 'nicken', face: 'links' }] },
  // 10 1953 – eine Platte für die Mutter
  { a: 27.46, b: 31.85, set: 'sun', cam: [C(640, 1080, 1.12), C(700, 1000, 1.4)], ease: 'io', stamp: '1953\nEIN LIED FÜR SEINE MUTTER', stampAt: 0.3,
    cast: [{ who: 'elSun', x: 760, emo: 'verlegen', act: 'gitarre', talk: true, stand: true, face: 'rechts' }] },
  // 11 1954 – Sam Phillips gibt ihm eine Chance
  { a: 31.85, b: 35.36, set: 'sun', cam: [C(480, 1080, 1.08), C(540, 1060, 1.2)], ease: 'io', stamp: '1954 · SUN RECORDS\nSAM PHILLIPS', stampAt: 0.3,
    cast: [{ who: 'sam', x: 330, y: 1240, s: 0.62, emo: 'froh', act: 'nicken', face: 'rechts' }, { who: 'elSun', x: 760, emo: 'froh', act: 'gitarre', talk: true, stand: true, face: 'links' }] },
  // 12 Grand Ole Opry – das Publikum bleibt kalt, nie wieder eingeladen
  { a: 35.36, b: 39.95, set: 'opry', cam: [C(540, 1000, 1.25), C(540, 1080, 1.05)], ease: 'io', stamp: '2. OKTOBER 1954\nGRAND OLE OPRY', stampAt: 0.3,
    cast: [{ who: 'elSun', x: 540, emo: 'verlegen', acts: [[0, 'gitarre', 1], [2.9, 'seufzen', 1]], talk: true, stand: true }] },
  // 13 Er gibt nicht auf
  { a: 39.95, b: 40.94, set: 'memphis', o: { night: true }, cam: [C(540, 900, 1.55), C(540, 890, 1.65)],
    cast: [{ who: 'elSun', x: 540, emo: 'entschlossen', act: 'faust_heben' }] },
  // 14 1955 – RCA kauft den Vertrag für 40.000 Dollar
  { a: 40.94, b: 45.94, set: 'buero50', cam: [C(540, 1080, 1.08), C(560, 1040, 1.22)], ease: 'io',
    cast: [{ who: 'elSun', x: 640, emo: 'froh', acts: [[0, 'schreiben', 1], [2.6, 'jubeln', 0.8]] }] },
  // 15 1956 – Heartbreak Hotel auf Platz 1
  { a: 45.94, b: 50.23, set: 'buehne', cam: [C(540, 1040, 1.1), C(540, 980, 1.35)], ease: 'io', fx: 'platin', stamp: '1956\n„HEARTBREAK HOTEL“', stampAt: 0.3,
    cast: [{ who: 'el56', x: 540, emo: 'stolz', act: 'singen', talk: true }] },
  // 16 The Ed Sullivan Show – ganz Amerika schaut zu
  { a: 50.23, b: 53.66, set: 'tvstudio', cam: [C(540, 1060, 1.05), C(540, 1000, 1.28)], ease: 'io', stamp: '9. SEPTEMBER 1956\nTHE ED SULLIVAN SHOW', stampAt: 0.3,
    cast: [{ who: 'el56', x: 540, emo: 'froh', act: 'gitarre', talk: true, stand: true }] },
  // 17 1958 – eingezogen zur Armee
  { a: 53.66, b: 56.73, set: 'kaserne', cam: [C(540, 1060, 1.1), C(540, 1000, 1.3)], ease: 'io', stamp: '1958 · US ARMY', stampAt: 0.3,
    cast: [{ who: 'elArmy', x: 540, emo: 'entschlossen', act: 'keine' }] },
  // 18 Im selben Jahr stirbt seine Mutter
  { a: 56.73, b: 58.98, set: 'kaserne', o: { rain: true }, cam: [C(540, 1000, 1.3), C(540, 960, 1.45)], ease: 'io', dark: 0.22, stamp: 'GLADYS PRESLEY\n1912 – 1958', stampAt: 0.3,
    cast: [{ who: 'elArmy', x: 540, emo: 'traurig', act: 'seufzen' }] },
  // 19 Die 60er – keine Tourneen, Film um Film
  { a: 58.98, b: 62.49, set: 'filmset', cam: [C(540, 1080, 1.05), C(560, 1040, 1.25)], ease: 'io', stamp: '1960ER\n31 SPIELFILME', stampAt: 0.3,
    cast: [{ who: 'el60', x: 560, emo: 'froh', act: 'zeigen', face: 'rechts' }] },
  // 20 1968 – in schwarzem Leder zurück auf die Bühne
  { a: 62.49, b: 67.7, set: 'comeback', o: { letters: 'ELVIS' }, cam: [C(540, 1080, 1.0), C(540, 980, 1.35)], ease: 'io', stamp: '1968\nDAS COMEBACK', stampAt: 0.3, flash: [3.2],
    cast: [{ who: 'el68', x: 540, emo: 'entschlossen', acts: [[0, 'gitarre', 1], [3.2, 'singen', 1]], talk: true }] },
  // 21 1973 – Aloha from Hawaii per Satellit in über 40 Länder
  { a: 67.7, b: 73.94, set: 'konzert', o: { led: 'ALOHA FROM HAWAII', flashes: 90 }, cam: [C(540, 1060, 1.0), C(540, 980, 1.3)], ease: 'io', fx: 'satellit', stamp: '14. JANUAR 1973\nÜBER 40 LÄNDER', stampAt: 0.4,
    cast: [{ who: 'el73', x: 540, emo: 'stolz', act: 'singen', talk: true }] },
  // 22 16. August 1977 – leere Bühne, ein Spot, der Schal am Mikrofon
  { a: 73.94, b: 78.96, set: 'leerebuehne', o: { scarf: true }, cam: [C(540, 1200, 1.0), C(540, 1060, 1.35)], ease: 'io', dark: 0.12, stamp: '16. AUGUST 1977', stampAt: 0.6,
    cast: [] },
  // 23 Seine Stimme bleibt – einer der meistverkauften Solokünstler
  { a: 78.96, b: 83.85, set: 'konzert', o: { led: 'ELVIS', flashes: 100 }, cam: [C(540, 1040, 1.08), C(540, 1000, 1.3)], ease: 'io', fx: 'platin',
    cast: [{ who: 'el56', x: 540, emo: 'stolz', act: 'singen', talk: true }] },
  // 24 Alle Lebensphasen nebeneinander
  { a: 83.85, b: 90.59, set: 'lebenslinie', cam: [C(540, 1000, 0.98), C(540, 990, 1.02)], ease: 'io',
    cast: [
      { who: 'elKind', x: 82, s: 0.46, y: 1170, appear: 0.0, label: '1946', spot: true, emo: 'froh' },
      { who: 'elTeen', x: 213, s: 0.46, y: 1170, appear: 0.4, label: '1948', spot: true },
      { who: 'elSun', x: 344, s: 0.46, y: 1170, appear: 0.8, label: '1954', spot: true, emo: 'froh' },
      { who: 'el56', x: 475, s: 0.46, y: 1170, appear: 1.2, label: '1956', spot: true, emo: 'stolz' },
      { who: 'elArmy', x: 606, s: 0.46, y: 1170, appear: 1.6, label: '1958', spot: true, emo: 'entschlossen' },
      { who: 'el60', x: 737, s: 0.46, y: 1170, appear: 2.0, label: '1960ER', spot: true, emo: 'froh' },
      { who: 'el68', x: 868, s: 0.46, y: 1170, appear: 2.4, label: '1968', spot: true, emo: 'entschlossen' },
      { who: 'el73', x: 999, s: 0.46, y: 1170, appear: 2.8, label: '1973', spot: true, emo: 'stolz' },
    ] },
  // 25 Finale – der King auf der Bühne, Kamera fährt zurück
  { a: 90.59, b: 97.5, set: 'comeback', o: { letters: '' }, cam: [C(540, 900, 1.6), C(540, 1080, 0.98)], ease: 'io', dark: 0.06,
    cast: [{ who: 'el73', x: 540, emo: 'stolz', act: 'jubeln' }] },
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


/** Generischer goldener Preis (keine Markenfigur): Grammophon-Pokal oder Statuette */
const Trophy: React.FC<{ x: number; y: number; s: number; kind: 'grammo' | 'statue' }> = ({ x, y, s, kind }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-60} y={40} width={120} height={36} rx={6} fill="#6b4a2e" stroke="#1a1410" strokeWidth={5} />
    <rect x={-40} y={10} width={80} height={34} rx={6} fill="#d9a63a" stroke="#1a1410" strokeWidth={5} />
    {kind === 'grammo' ? (
      <g>
        <path d="M0,10 V-40" stroke="#1a1410" strokeWidth={14} /><path d="M0,10 V-40" stroke="#e2b24a" strokeWidth={8} />
        <path d="M0,-40 L-70,-130 Q0,-170 70,-130 Z" fill="#f2d27a" stroke="#1a1410" strokeWidth={5} strokeLinejoin="round" />
        <ellipse cx={0} cy={-142} rx={72} ry={20} fill="#e2b24a" stroke="#1a1410" strokeWidth={5} />
      </g>
    ) : (
      <g>
        <path d="M-18,10 L-14,-90 Q0,-104 14,-90 L18,10 Z" fill="#f2d27a" stroke="#1a1410" strokeWidth={5} />
        <circle cx={0} cy={-112} r={18} fill="#f2d27a" stroke="#1a1410" strokeWidth={5} />
        <path d="M-14,-70 L14,-70" stroke="#c9952a" strokeWidth={5} />
      </g>
    )}
  </g>
);

/** Mikrofonständer der 50er (vor der Figur) */
const MicStand: React.FC<{ x: number; H: number }> = ({ x, H }) => (
  <g>
    <path d={`M${x},0 V${-H * 0.83}`} stroke="#1a1410" strokeWidth={14} />
    <path d={`M${x},0 V${-H * 0.83}`} stroke="#8a9098" strokeWidth={7} />
    <path d={`M${x - 60},4 L${x},-14 L${x + 60},4`} stroke="#3a3a42" strokeWidth={10} fill="none" strokeLinecap="round" />
    <rect x={x - 20} y={-H * 0.9} width={40} height={H * 0.075} rx={10} fill="#c9ced6" stroke="#1a1410" strokeWidth={5} />
    {[0, 1, 2].map((k) => <path key={k} d={`M${x - 14},${-H * 0.88 + k * 9} h28`} stroke="#6a6e78" strokeWidth={3} />)}
  </g>
);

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
        {c.spot && <SpotCone x={x} y={c.y ?? FLOOR} w={c.y ? 150 : 260} o={0.2 * appearK} />}
        <g transform={`translate(${x} ${(c.y ?? FLOOR) + dy + hop + bob}) scale(${s}) rotate(${rot})`}>
          <CharacterRig look={fig.look} heightCm={fig.heightCm} frame={af} seed={i + 1} emotion={c.emo ?? 'neutral'} action={action} actionT={actionT} mouth={mouth} facing={c.face ?? 'rechts'} dim={c.dim} />
          {beltHuefte && <Belt x={0} y={-H * 0.47 - 6} w={H * 0.36} kind="WBC" />}
          {(c.prop === 'pokal' || (c.prop2 && ta >= (c.propAt ?? 0))) && <Trophy x={0} y={-H * 1.12} s={H * 0.0016} kind={c.prop2 ? 'statue' : 'grammo'} />}
          {beltOben && <Belt x={0} y={-H * 1.1} w={H * 0.42} kind={c.belt === 'beide' ? 'WBA' : 'WBC'} />}
          {c.stand && <MicStand x={(c.face === 'links' ? -1 : 1) * H * 0.2} H={H} />}
        </g>
        {c.label && (
          <g opacity={appearK}>
            <rect x={x - 60} y={(c.y ?? FLOOR) + 30} width={120} height={52} rx={8} fill="#f4ead2" stroke="#1a1410" strokeWidth={4} transform={`rotate(-3 ${x} ${(c.y ?? FLOOR) + 56})`} />
            <text x={x} y={(c.y ?? FLOOR) + 70} fontFamily="Anton, Impact, sans-serif" fontSize={34} textAnchor="middle" fill="#8c1d2c" transform={`rotate(-3 ${x} ${(c.y ?? FLOOR) + 56})`}>{c.label}</text>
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
        {sh.fx === 'platin' && (
          <g>
            {[0, 2].map((i) => {
              const k = interpolate(t, [0.6 + i * 0.35, 0.95 + i * 0.35], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) });
              const x = i === 0 ? 170 : 910, y = 760;
              return (
                <g key={i} transform={`translate(${x} ${y}) scale(${k * 0.8}) rotate(${(i - 1) * 8})`}>
                  <rect x={-120} y={-150} width={240} height={300} rx={10} fill="#1a1c24" stroke="#1a1410" strokeWidth={6} />
                  <circle cx={0} cy={-10} r={100} fill="#dfe3ea" stroke="#1a1410" strokeWidth={6} />
                  <circle cx={0} cy={-10} r={70} fill="none" stroke="#b4bac4" strokeWidth={4} />
                  <circle cx={0} cy={-10} r={22} fill="#c8302a" stroke="#1a1410" strokeWidth={4} />
                  <rect x={-80} y={110} width={160} height={24} fill="#dfe3ea" />
                </g>
              );
            })}
          </g>
        )}
        {sh.fx === 'satellit' && (
          <g>
            {(() => {
              const k = interpolate(t, [0.2, 1.2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
              const sx = 900, sy = 500 + Math.sin(f * 0.05) * 10;
              return (
                <g opacity={k}>
                  {[0, 1, 2].map((r) => <circle key={r} cx={sx} cy={sy} r={((f * 3 + r * 60) % 180) + 40} fill="none" stroke="#9fd8ff" strokeWidth={4} opacity={1 - (((f * 3 + r * 60) % 180) / 180)} />)}
                  <g transform={`translate(${sx} ${sy}) rotate(-18) scale(${0.45 + 0.3 * k})`}>
                    <rect x={-150} y={-34} width={110} height={68} fill="#2a54b8" stroke="#1a1410" strokeWidth={5} />
                    <rect x={40} y={-34} width={110} height={68} fill="#2a54b8" stroke="#1a1410" strokeWidth={5} />
                    {[-1, 1].map((sd) => [0, 1, 2].map((q) => <path key={`${sd}${q}`} d={`M${sd * (40 + q * 36) + (sd < 0 ? -36 : 0)},-34 v68`} stroke="#1a1410" strokeWidth={2} />))}
                    <rect x={-40} y={-46} width={80} height={92} rx={10} fill="#d9d4cc" stroke="#1a1410" strokeWidth={5} />
                    <path d="M0,46 L0,80 M-30,96 Q0,70 30,96" stroke="#1a1410" strokeWidth={6} fill="none" />
                  </g>
                </g>
              );
            })()}
          </g>
        )}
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
      {sh.fx === 'abblende' && <AbsoluteFill style={{ background: '#000', opacity: interpolate(t, [0.8, dur - 0.3], [0, 0.88], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }} />}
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
    <div>LEGENDEN · ELVIS PRESLEY</div>
  </div>
);

const TitleCard: React.FC<{ f: number }> = ({ f }) => {
  const o = interpolate(f, [0, 6, 80, 94], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const y = interpolate(f, [0, 10], [-40, 0], { extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) });
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center', opacity: o, transform: `translateY(${y}px)` }}>
      <div style={{ display: 'inline-block', background: '#f4ead2', color: '#1a1410', fontFamily: 'Anton, Impact, sans-serif', fontSize: 46, padding: '4px 24px', letterSpacing: 6, transform: 'rotate(-2deg)' }}>FROM ZERO TO LEGEND</div>
      <div style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: 128, color: '#fff', lineHeight: 1.0, marginTop: 10, textTransform: 'uppercase', WebkitTextStroke: '10px #1a1410', paintOrder: 'stroke fill', textShadow: '0 12px 0 rgba(0,0,0,0.35)', padding: '0 60px' }}>ELVIS<br />PRESLEY</div>
    </div>
  );
};

/** Vertragssumme 1955 – im Stil der BOXCLUB-Vereinskasse */
const SalesHud: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < 41.3 || sec >= 45.94) return null;
  const v = interpolate(sec, [41.5, 44.2], [0, 40000], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const s = interpolate(sec, [41.3, 41.5], [0.6, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) });
  return (
    <div style={{ position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ transform: `scale(${s}) rotate(-2deg)`, background: '#f4ead2', border: '6px solid #1a1410', borderRadius: 16, padding: '10px 30px', textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.35)' }}>
        <div style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: 34, color: '#8c1d2c', letterSpacing: 3 }}>1955 · RCA VICTOR</div>
        <div style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: 110, color: '#1a1410', lineHeight: 1 }}>{Math.round(v / 100) * 100 >= 1000 ? Math.round(v).toLocaleString('de-DE') : Math.round(v)} $</div>
        <div style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 26, color: '#1a1410' }}>FÜR SEINEN VERTRAG</div>
      </div>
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
  if (sec < 90.6 || sec >= END_CARD) return null;
  const f = (sec - 90.6) * FPS;
  const s = interpolate(f, [0, 8, 12], [1.8, 0.95, 1], { extrapolateRight: 'clamp' });
  const o = interpolate(f, [0, 5], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center', opacity: o, transform: `scale(${s})` }}>
      <div style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: 132, color: '#fff', lineHeight: 1.0, WebkitTextStroke: '10px #1a1410', paintOrder: 'stroke fill', textShadow: '0 12px 0 rgba(0,0,0,0.35)' }}>ELVIS PRESLEY</div>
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
        <div style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: 120, lineHeight: 1.0, marginTop: 24, WebkitTextStroke: '8px #1a1410', paintOrder: 'stroke fill', transform: `scale(${pop(2)})` }}>ELVIS<br />PRESLEY</div>
        <div style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: 64, color: '#ffd23f', letterSpacing: 4, marginTop: 6, transform: `scale(${pop(8)})` }}>FROM ZERO TO LEGEND</div>
        <div style={{ fontWeight: 900, fontSize: 56, lineHeight: 1.1, marginTop: 80, transform: `scale(${pop(16)})` }}>Wer soll die nächste Legende sein?</div>
        <div style={{ marginTop: 22, fontWeight: 800, fontSize: 40, color: '#f4ead2', transform: `scale(${pop(22)})` }}>Schreib's in die Kommentare 👇</div>
      </div>
    </AbsoluteFill>
  );
};

export const EpisodeComp: React.FC = () => {
  const gf = useCurrentFrame();
  const sec = gf / FPS;
  const idx = Math.max(0, SHOTS.findIndex((s) => sec >= s.a && sec < s.b));
  const sh = SHOTS[idx] ?? SHOTS[SHOTS.length - 1];
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <ShotView sh={sh} idx={idx} gf={gf} />
      <Bug />
      {sec < 3.2 && <TitleCard f={gf} />}
      <SalesHud sec={sec} />
      <FinalTitle sec={sec} />
      <Subtitles sec={sec} />
      <EndCard sec={sec} />
    </AbsoluteFill>
  );
};

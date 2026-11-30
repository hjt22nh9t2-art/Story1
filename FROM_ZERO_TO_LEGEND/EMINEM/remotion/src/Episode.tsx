/**
 * EMINEM – FROM ZERO TO LEGEND (Legenden-Folge, gleicher Stil wie die Tyson-Folge)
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
export const DURATION = 99.5; // Sekunden
const END_CARD = 96.2;

type Vec = [number, number, number];
interface Act {
  who: string; x: number; x2?: number; mt?: [number, number]; s?: number; s2?: number; face?: 'links' | 'rechts';
  emo?: Emotion; act?: Action; acts?: [number, Action, number][]; fall?: { at: number; dur: number; dir: 1 | -1 };
  dim?: boolean; belt?: 'oben' | 'huefte' | 'beide'; talk?: boolean; appear?: number; label?: string; spot?: boolean; hop?: [number, number]; y?: number; prop?: 'pokal'; prop2?: 'oscar'; propAt?: number;
}
interface Shot {
  a: number; b: number; set: string; o?: TOpts; cam: [Vec, Vec]; ease?: 'lin' | 'io' | 'out'; cast: Act[];
  stamp?: string; stampAt?: number; flash?: number[]; speed?: number; dark?: number; fx?: 'konfetti' | 'guertel3' | 'sandsack' | 'titel' | 'platin' | 'abblende'; fence?: [number, number];
  noWipe?: boolean;
}

const C = (x: number, y: number, z: number): Vec => [x, y, z];

/* ------------------------------------------------------------ Drehplan */
const SHOTS: Shot[] = [
  // 1 HOOK – kleine Rap-Bühne in Detroit, ein Spot, Kamera aufs Gesicht
  { a: 0, b: 7.0, set: 'battleclub', o: { neon: '' }, cam: [C(540, 960, 1.0), C(540, 1010, 1.8)], ease: 'io', dark: 0.12, noWipe: true, fx: 'titel',
    cast: [{ who: 'emRapper', x: 540, emo: 'entschlossen', act: 'rappen' }] },
  // 2 Geburt 1972 – St. Joseph, Missouri (Kran nach unten)
  { a: 7.0, b: 12.1, set: 'detroit', cam: [C(560, 600, 1.2), C(540, 1150, 1.18)], ease: 'io', stamp: '17. OKTOBER 1972\nST. JOSEPH, MISSOURI', stampAt: 0.2,
    cast: [{ who: 'mutter', x: 300, emo: 'froh', appear: 2.5 }, { who: 'emKind', x: 450, s: 0.8, emo: 'neutral', appear: 2.7 }] },
  // 3 Der Vater geht – Küche, leerer Stuhl
  { a: 12.1, b: 13.4, set: 'kueche', cam: [C(620, 1080, 1.2), C(700, 1100, 1.3)], ease: 'out',
    cast: [{ who: 'emKind', x: 640, emo: 'traurig', face: 'rechts' }] },
  // 4 Ständige Umzüge – Kartons
  { a: 13.4, b: 16.3, set: 'zimmer', o: { boxes: true }, cam: [C(500, 1080, 1.15), C(560, 1060, 1.3)], ease: 'io', stamp: 'MISSOURI ⇄ DETROIT', stampAt: 0.2,
    cast: [{ who: 'mutter', x: 160, x2: 900, mt: [0.1, 2.6], act: 'auftritt', emo: 'traurig', face: 'rechts', dim: true }, { who: 'emKind', x: 520, emo: 'traurig', act: 'seufzen' }] },
  // 5 Gemobbt in der Schule
  { a: 16.3, b: 18.72, set: 'schule', cam: [C(560, 1060, 1.2), C(600, 1060, 1.32)], flash: [1.1],
    cast: [{ who: 'bully1', x: 300, act: 'zeigen', emo: 'wuetend', face: 'rechts', talk: true }, { who: 'bully2', x: 480, act: 'arme_verschraenkt', emo: 'stolz', face: 'rechts' },
      { who: 'emKind', x: 760, x2: 820, mt: [1.0, 1.4], emo: 'traurig', face: 'links', acts: [[0, 'keine', 1], [1.0, 'getroffen', 0.6]] }] },
  // 6 Teenager entdeckt Hip-Hop, schreibt Reime
  { a: 18.72, b: 23.1, set: 'zimmer', o: { desk: true }, cam: [C(700, 1080, 1.15), C(780, 1020, 1.45)], ease: 'io', stamp: 'DETROIT\nEASTSIDE', stampAt: 0.2,
    cast: [{ who: 'emTeen', x: 820, emo: 'entschlossen', act: 'schreiben', face: 'rechts' }] },
  // 7 Battles im Underground-Club
  { a: 23.1, b: 25.85, set: 'battleclub', cam: [C(480, 1060, 1.15), C(560, 1040, 1.3)], ease: 'io',
    cast: [{ who: 'emRapper', x: 360, emo: 'entschlossen', act: 'rappen', talk: true, face: 'rechts' }, { who: 'gegner', x: 760, emo: 'neutral', act: 'arme_verschraenkt', face: 'links' }] },
  // 8 Das Publikum zweifelt
  { a: 25.85, b: 27.05, set: 'battleclub', cam: [C(380, 960, 1.6), C(390, 960, 1.7)],
    cast: [{ who: 'emRapper', x: 380, emo: 'ueberrascht', face: 'rechts' }, { who: 'gegner', x: 760, emo: 'froh', act: 'zeigen', face: 'links', talk: true }] },
  // 9 Er verliert
  { a: 27.05, b: 27.95, set: 'battleclub', cam: [C(560, 1040, 1.2), C(560, 1040, 1.25)],
    cast: [{ who: 'emRapper', x: 340, emo: 'traurig', act: 'seufzen', face: 'rechts' }, { who: 'gegner', x: 740, emo: 'froh', act: 'jubeln', face: 'links' }] },
  // 10 Er macht weiter – geht entschlossen durch Detroit
  { a: 27.95, b: 29.2, set: 'detroit', cam: [C(500, 1100, 1.2), C(640, 1100, 1.25)], ease: 'lin',
    cast: [{ who: 'emRapper', x: 300, x2: 700, mt: [0, 1.25], act: 'auftritt', emo: 'entschlossen', face: 'rechts' }] },
  // 11 1996 – Infinite verkauft sich kaum
  { a: 29.2, b: 33.2, set: 'zimmer', o: { tapes: true }, cam: [C(600, 1080, 1.15), C(700, 1100, 1.35)], ease: 'io', dark: 0.12, stamp: '1996\n„INFINITE“', stampAt: 0.3,
    cast: [{ who: 'emRapper', x: 520, emo: 'traurig', act: 'seufzen', face: 'rechts' }] },
  // 12 1997 – Rap Olympics, 2. Platz
  { a: 33.2, b: 36.5, set: 'battleclub', o: { neon: 'RAP OLYMPICS' }, cam: [C(540, 1000, 1.1), C(540, 980, 1.4)], ease: 'io', stamp: '1997 · LOS ANGELES\n2. PLATZ', stampAt: 0.3,
    cast: [{ who: 'emRapper', x: 540, emo: 'wuetend', act: 'rappen', talk: true }] },
  // 13 Das Tape landet bei Dr. Dre
  { a: 36.5, b: 38.53, set: 'studio', cam: [C(360, 1040, 1.3), C(420, 1000, 1.45)], ease: 'io', stamp: 'DR. DRE', stampAt: 0.3,
    cast: [{ who: 'dre', x: 380, emo: 'neutral', act: 'nicken', face: 'rechts' }] },
  // 14 Dre nimmt ihn unter Vertrag
  { a: 38.53, b: 42.05, set: 'studio', cam: [C(540, 1060, 1.1), C(560, 1040, 1.25)], ease: 'io', stamp: '1998 · AFTERMATH', stampAt: 0.4,
    cast: [{ who: 'dre', x: 300, emo: 'stolz', act: 'zeigen', face: 'rechts' }, { who: 'emRapper', x: 760, emo: 'froh', act: 'nicken', face: 'links' }] },
  // 15 Slim Shady – Verwandlung mit Blitz
  { a: 42.05, b: 43.4, set: 'konzert', o: { led: 'SLIM SHADY', flashes: 30 }, dark: 0.15, cam: [C(540, 960, 1.5), C(540, 940, 1.62)], flash: [0], stamp: 'SLIM SHADY', stampAt: 0.15,
    cast: [{ who: 'emShady', x: 540, emo: 'stolz', act: 'arme_verschraenkt' }] },
  // 16 1999 – Grammy
  { a: 43.4, b: 46.95, set: 'buehne', o: { banner: 'BEST RAP ALBUM' }, cam: [C(540, 1040, 1.1), C(540, 900, 1.4)], ease: 'io', fx: 'konfetti', stamp: '1999\nTHE SLIM SHADY LP', stampAt: 0.3,
    cast: [{ who: 'emShady', x: 540, emo: 'froh', act: 'jubeln', prop: 'pokal' }] },
  // 17 2000 – The Marshall Mathers LP: Riesenkonzert, Platin, Verkaufszähler
  { a: 46.95, b: 52.5, set: 'konzert', o: { led: 'THE MARSHALL MATHERS LP', flashes: 60 }, cam: [C(540, 1000, 1.05), C(540, 1060, 1.3)], ease: 'io', fx: 'platin',
    cast: [{ who: 'emShady', x: 540, emo: 'wuetend', act: 'rappen', talk: true }] },
  // 18 The Eminem Show – Studio
  { a: 52.5, b: 54.15, set: 'studio', cam: [C(760, 900, 1.5), C(760, 920, 1.6)], stamp: '2002\nTHE EMINEM SHOW', stampAt: 0.1,
    cast: [{ who: 'emPeak', x: 760, y: 1080, s: 0.7, emo: 'entschlossen', act: 'rappen', talk: true, face: 'links' }] },
  // 19 8 Mile – Filmset in Detroit, Lose Yourself, Oscar
  { a: 54.15, b: 57.45, set: 'detroit', o: { film: true }, cam: [C(540, 1080, 1.1), C(540, 1000, 1.35)], ease: 'io', stamp: '8 MILE\n„LOSE YOURSELF“ · OSCAR 2003', stampAt: 0.2,
    cast: [{ who: 'emPeak', x: 540, emo: 'entschlossen', acts: [[0, 'rappen', 1], [2.2, 'jubeln', 1]], talk: true, prop2: 'oscar', propAt: 2.2 }] },
  // 20 Einer der größten Namen der Musik
  { a: 57.45, b: 61.47, set: 'konzert', o: { led: 'EMINEM', flashes: 90 }, cam: [C(540, 900, 1.5), C(540, 1060, 1.0)], ease: 'io', fx: 'konfetti',
    cast: [{ who: 'emPeak', x: 540, emo: 'stolz', act: 'rappen', talk: true }] },
  // 21 2006 – Proof wird erschossen: allein im Regen
  { a: 61.47, b: 66.1, set: 'detroit', o: { rain: true }, cam: [C(540, 1080, 1.1), C(540, 1020, 1.35)], ease: 'io', dark: 0.25, stamp: 'PROOF\n1973 – 2006', stampAt: 0.4,
    cast: [{ who: 'emKrise', x: 540, emo: 'traurig', act: 'seufzen', face: 'links' }] },
  // 22 Abhängigkeit – dunkles Zimmer
  { a: 66.1, b: 68.35, set: 'dunkelzimmer', cam: [C(400, 1080, 1.15), C(460, 1060, 1.3)], ease: 'io', dark: 0.2,
    cast: [{ who: 'emKrise', x: 600, emo: 'traurig', act: 'seufzen', face: 'links' }] },
  // 23 2007 – Überdosis: Bild wird dunkel, Herzschlag
  { a: 68.35, b: 71.7, set: 'dunkelzimmer', cam: [C(600, 980, 1.45), C(600, 960, 1.75)], ease: 'io', dark: 0.35, fx: 'abblende', stamp: '2007', stampAt: 0.2,
    cast: [{ who: 'emKrise', x: 600, emo: 'traurig', face: 'links' }] },
  // 24 Er zieht sich zurück und kämpft – Laufen im Morgengrauen
  { a: 71.7, b: 73.68, set: 'detroit', o: { dawn: true }, cam: [C(380, 1080, 1.2), C(700, 1080, 1.2)], ease: 'lin',
    cast: [{ who: 'emLauf', x: 200, x2: 880, mt: [0, 1.98], act: 'laufen', emo: 'entschlossen', face: 'rechts' }] },
  // 25 Seit 2008 clean
  { a: 73.68, b: 75.82, set: 'detroit', o: { dawn: true }, cam: [C(540, 1040, 1.3), C(540, 1000, 1.45)], ease: 'io', stamp: 'SEIT 2008\nCLEAN', stampAt: 0.2,
    cast: [{ who: 'emLauf', x: 540, emo: 'stolz', act: 'faust_heben' }] },
  // 26 2010 – Recovery
  { a: 75.82, b: 80.02, set: 'konzert', o: { led: 'RECOVERY', flashes: 70 }, cam: [C(540, 1060, 1.05), C(540, 980, 1.35)], ease: 'io', stamp: '2010 · „RECOVERY“\nNR. 1 WELTWEIT', stampAt: 0.3,
    cast: [{ who: 'emLauf', x: 540, emo: 'entschlossen', act: 'rappen', talk: true }] },
  // 27 2022 – Rock and Roll Hall of Fame
  { a: 80.02, b: 83.8, set: 'buehne', o: { banner: 'HALL OF FAME' }, cam: [C(540, 1060, 1.1), C(540, 960, 1.38)], ease: 'io', fx: 'konfetti', stamp: '2022\nROCK & ROLL HALL OF FAME', stampAt: 0.3,
    cast: [{ who: 'emHeute', x: 540, emo: 'froh', act: 'faust_heben', talk: false }] },
  // 28 Alle Lebensphasen nebeneinander
  { a: 83.8, b: 88.5, set: 'lebenslinie', cam: [C(540, 1080, 0.92), C(540, 1060, 0.96)], ease: 'io',
    cast: [
      { who: 'emKind', x: 95, s: 0.5, appear: 0.0, label: '1972', spot: true },
      { who: 'emTeen', x: 243, s: 0.5, appear: 0.45, label: '1988', spot: true },
      { who: 'emRapper', x: 391, s: 0.5, appear: 0.9, label: '1996', spot: true, emo: 'entschlossen' },
      { who: 'emShady', x: 539, s: 0.5, appear: 1.35, label: '1999', spot: true, emo: 'stolz' },
      { who: 'emPeak', x: 687, s: 0.5, appear: 1.8, label: '2002', spot: true },
      { who: 'emKrise', x: 835, s: 0.5, appear: 2.25, label: '2007', spot: true, emo: 'traurig' },
      { who: 'emHeute', x: 983, s: 0.5, appear: 2.7, label: 'HEUTE', spot: true, emo: 'stolz' },
    ] },
  // 29 Finale – dieselbe kleine Bühne wie am Anfang, Kamera fährt zurück
  { a: 88.5, b: 99.5, set: 'battleclub', o: { neon: '' }, cam: [C(540, 900, 1.85), C(540, 1080, 0.98)], ease: 'io', dark: 0.08,
    cast: [{ who: 'emHeute', x: 540, emo: 'stolz', act: 'rappen' }] },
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
          {(c.prop === 'pokal' || (c.prop2 && ta >= (c.propAt ?? 0))) && <Trophy x={0} y={-H * 1.12} s={H * 0.0016} kind={c.prop2 ? 'statue' : 'grammo'} />}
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
    <div>LEGENDEN · EMINEM</div>
  </div>
);

const TitleCard: React.FC<{ f: number }> = ({ f }) => {
  const o = interpolate(f, [0, 6, 92, 106], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const y = interpolate(f, [0, 10], [-40, 0], { extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) });
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center', opacity: o, transform: `translateY(${y}px)` }}>
      <div style={{ display: 'inline-block', background: '#f4ead2', color: '#1a1410', fontFamily: 'Anton, Impact, sans-serif', fontSize: 46, padding: '4px 24px', letterSpacing: 6, transform: 'rotate(-2deg)' }}>FROM ZERO TO LEGEND</div>
      <div style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: 150, color: '#fff', lineHeight: 1.05, marginTop: 10, textTransform: 'uppercase', WebkitTextStroke: '10px #1a1410', paintOrder: 'stroke fill', textShadow: '0 12px 0 rgba(0,0,0,0.35)', padding: '0 60px' }}>EMINEM</div>
    </div>
  );
};

/** Verkaufszähler 1. Woche – im Stil der BOXCLUB-Vereinskasse */
const SalesHud: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < 47.6 || sec >= 52.5) return null;
  const v = interpolate(sec, [47.8, 52.0], [0, 1.76], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const s = interpolate(sec, [47.6, 47.8], [0.6, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) });
  return (
    <div style={{ position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ transform: `scale(${s}) rotate(-2deg)`, background: '#f4ead2', border: '6px solid #1a1410', borderRadius: 16, padding: '10px 30px', textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.35)' }}>
        <div style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: 34, color: '#8c1d2c', letterSpacing: 3 }}>2000 · ERSTE WOCHE (USA)</div>
        <div style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: 110, color: '#1a1410', lineHeight: 1 }}>{v.toFixed(2).replace('.', ',')} MIO.</div>
        <div style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 26, color: '#1a1410' }}>VERKAUFTE ALBEN</div>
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
  if (sec < 93.1 || sec >= END_CARD) return null;
  const f = (sec - 93.1) * FPS;
  const s = interpolate(f, [0, 8, 12], [1.8, 0.95, 1], { extrapolateRight: 'clamp' });
  const o = interpolate(f, [0, 5], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center', opacity: o, transform: `scale(${s})` }}>
      <div style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: 150, color: '#fff', lineHeight: 1.0, WebkitTextStroke: '10px #1a1410', paintOrder: 'stroke fill', textShadow: '0 12px 0 rgba(0,0,0,0.35)' }}>EMINEM</div>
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
        <div style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: 140, lineHeight: 1.0, marginTop: 24, WebkitTextStroke: '8px #1a1410', paintOrder: 'stroke fill', transform: `scale(${pop(2)})` }}>EMINEM</div>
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
      {sec < 4.2 && <TitleCard f={gf} />}
      <SalesHud sec={sec} />
      <FinalTitle sec={sec} />
      <Subtitles sec={sec} />
      <EndCard sec={sec} />
    </AbsoluteFill>
  );
};

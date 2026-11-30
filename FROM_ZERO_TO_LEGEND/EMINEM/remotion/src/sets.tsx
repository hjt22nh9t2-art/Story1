/**
 * Kulissen für die Tyson-Spezialfolge – im selben Bauprinzip wie die BOXCLUB-Sets
 * (flache Farbflächen, schwarze Konturlinie, 3 Ebenen für Parallaxe, Staub, Lampen).
 * Nur dunkler gestimmt (Nacht, Arena-Spots), damit die Lebensgeschichte düster wirken kann.
 */
import React from 'react';
import { ArenaSeats, CornerPost, Dust, HangingLamp, Poster, RingRopes, Sandbag, type SetLayers } from './boxclub/Sets';

const INK = '#1a1410';
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export interface TOpts { dawn?: boolean; rain?: boolean; boxes?: boolean; desk?: boolean; led?: string; neon?: string; tapes?: boolean; film?: boolean; title?: boolean; banner?: string; sub?: string; seats?: number; police?: boolean; flashes?: number; spot?: number; crowdLight?: string; fence?: number }

/* --------------------------------------------------------------- Bausteine */

/** Blitzlichter im Publikum */
const Flashes: React.FC<{ frame: number; n: number; y0: number; y1: number; rate?: number }> = ({ frame, n, y0, y1, rate = 0.08 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const per = 40 + Math.floor(rnd(i) * 70);
      const on = (frame + Math.floor(rnd(i + 3) * per)) % per < 3 && rnd(i + Math.floor((frame + rnd(i + 3) * per) / per) * 7) < rate * 8;
      if (!on) return null;
      const x = -300 + rnd(i + 11) * 1700, y = y0 + rnd(i + 17) * (y1 - y0);
      return <g key={i}><circle cx={x} cy={y} r={46} fill="url(#lampGlow)" opacity={0.9} /><circle cx={x} cy={y} r={8} fill="#fff" /></g>;
    })}
  </g>
);

/** Spotlicht von oben auf einen Punkt */
export const SpotCone: React.FC<{ x: number; top?: number; y: number; w?: number; o?: number; color?: string }> = ({ x, top = -100, y, w = 330, o = 0.22, color = '#fff6dc' }) => (
  <g>
    <path d={`M${x - 40},${top} L${x + 40},${top} L${x + w / 2},${y} L${x - w / 2},${y} Z`} fill={color} opacity={o} />
    <ellipse cx={x} cy={y} rx={w * 0.62} ry={58} fill={color} opacity={o * 1.6} />
  </g>
);

/** Ringboden + Seile als Mittelebene (Kampfnahaufnahme) */
function ringMid(dark: boolean): React.ReactNode {
  return (
    <g>
      <CornerPost x={-130} y={760} h={430} color="#c8302a" />
      <CornerPost x={1210} y={760} h={430} color="#2a54b8" />
      <RingRopes x0={-130} x1={1210} y={810} gap={110} colors={dark ? ['#9e2620', '#c9c9c9', '#22438f'] : undefined} />
    </g>
  );
}

/* ------------------------------------------------------------------- Sets */

/** Dunkler Ring, ein Spot – der Hook und das Finale */
function nachtring(frame: number, o: TOpts): SetLayers {
  const spot = o.spot ?? 1;
  return {
    tint: 'rgba(40,60,120,0.10)',
    back: (
      <g>
        <rect x={-600} y={-200} width={2300} height={2400} fill="#08090d" />
        {/* Zuschauer-Silhouetten im Dunkeln */}
        {(o.seats ?? 0) > 0 && <g opacity={0.5}><ArenaSeats filled={o.seats ?? 0} frame={frame} /></g>}
        <rect x={-600} y={300} width={2300} height={900} fill="#08090d" opacity={(o.seats ?? 0) > 0 ? 0.55 : 0} />
        {o.flashes ? <Flashes frame={frame} n={o.flashes} y0={380} y1={1100} /> : null}
        <path d="M-600,1180 L1700,1180 L1700,2200 L-600,2200 Z" fill="#2a2e38" />
        <path d="M-600,1180 L1700,1180" stroke={INK} strokeWidth={6} />
        <ellipse cx={540} cy={1560} rx={620} ry={210} fill="url(#spot)" opacity={0.75 * spot} />
      </g>
    ),
    mid: (
      <g>
        {ringMid(true)}
        <g opacity={spot}><SpotCone x={540} y={1580} w={560} o={0.13} /></g>
      </g>
    ),
    front: (
      <g>
        <Dust frame={frame} n={22} color="#fff6dc" />
        <RingRopes x0={-400} x1={1480} y={1735} gap={95} colors={['#9e2620', '#c9c9c9']} />
      </g>
    ),
  };
}

/** Brooklyn in den 1970ern: Backstein-Wohnblocks, Feuertreppen, Laterne, nasse Straße */
function brooklyn(frame: number, o: TOpts): SetLayers {
  const pol = o.police ? (Math.floor(frame / 7) % 2 === 0 ? '#e0302a' : '#2a54d8') : null;
  const win = (x: number, y: number, i: number, lit: boolean) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={70} height={96} fill={lit ? '#f2c66a' : '#1d2330'} stroke={INK} strokeWidth={4} />
      <path d={`M${x + 35},${y} V${y + 96} M${x},${y + 48} H${x + 70}`} stroke={INK} strokeWidth={3} />
      {lit && rnd(i) > 0.6 && <rect x={x + 6} y={y + 6} width={58} height={20} fill="#c28a3a" opacity={0.6} />}
    </g>
  );
  return {
    tint: 'rgba(60,70,140,0.12)',
    back: (
      <g>
        <defs>
          <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0d1222" />
            <stop offset="0.7" stopColor="#2a2a4a" />
            <stop offset="1" stopColor="#4a3550" />
          </linearGradient>
        </defs>
        <rect x={-600} y={-200} width={2300} height={1600} fill="url(#nightSky)" />
        {/* Skyline Manhattan in der Ferne */}
        <g fill="#1a1c2c">
          {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={-500 + i * 150} y={520 - rnd(i) * 260} width={120} height={900} />)}
        </g>
        <g fill="#e8c46a" opacity={0.35}>
          {Array.from({ length: 50 }).map((_, i) => <rect key={i} x={-480 + rnd(i + 4) * 2000} y={420 + rnd(i + 9) * 400} width={8} height={10} />)}
        </g>
        <circle cx={860} cy={260} r={60} fill="#e9e3cf" opacity={0.85} />
      </g>
    ),
    mid: (
      <g>
        {/* Wohnblocks */}
        {[-520, 60, 640].map((bx, b) => (
          <g key={b}>
            <rect x={bx} y={420 + b * 40} width={560} height={1000} fill={b === 1 ? 'url(#brick)' : '#5a3226'} stroke={INK} strokeWidth={6} />
            {b !== 1 && <rect x={bx} y={420 + b * 40} width={560} height={1000} fill="url(#brick)" opacity={0.6} />}
            <rect x={bx - 10} y={400 + b * 40} width={580} height={30} fill="#3a2a24" stroke={INK} strokeWidth={5} />
            {Array.from({ length: 4 }).map((_, r) => Array.from({ length: 4 }).map((_, c) => win(bx + 40 + c * 130, 480 + b * 40 + r * 190, b * 31 + r * 7 + c, rnd(b * 31 + r * 7 + c) > 0.55)))}
            {/* Feuertreppe */}
            <g stroke="#15161a" strokeWidth={6} fill="none">
              {[0, 1, 2, 3].map((r) => <path key={r} d={`M${bx + 300},${600 + b * 40 + r * 190} h200 M${bx + 300},${570 + b * 40 + r * 190} h200`} />)}
              <path d={`M${bx + 320},${600 + b * 40} L${bx + 480},${790 + b * 40} M${bx + 480},${790 + b * 40} L${bx + 320},${980 + b * 40}`} />
            </g>
          </g>
        ))}
        {/* Hauseingang + Stufen */}
        <rect x={420} y={1180} width={170} height={220} fill="#2a1a14" stroke={INK} strokeWidth={6} />
        <path d="M380,1400 h250 v-20 h-230 Z" fill="#6b6460" stroke={INK} strokeWidth={4} />
        {/* Mülltonnen */}
        {[160, 260].map((x, i) => (
          <g key={i}>
            <path d={`M${x - 45},${1500} L${x - 38},${1380} L${x + 38},${1380} L${x + 45},${1500} Z`} fill="#6f777f" stroke={INK} strokeWidth={5} />
            <ellipse cx={x} cy={1378} rx={48} ry={12} fill="#858d95" stroke={INK} strokeWidth={5} />
          </g>
        ))}
        {/* Straße */}
        <path d="M-600,1400 L1700,1400 L1700,2200 L-600,2200 Z" fill="#23252c" />
        <path d="M-600,1400 L1700,1400" stroke="#4a4a52" strokeWidth={10} />
        <path d="M-600,1760 L1700,1760" stroke="#c9b24a" strokeWidth={8} strokeDasharray="90 70" opacity={0.6} />
        {/* Pfützen-Reflexe */}
        <ellipse cx={780} cy={1660} rx={160} ry={22} fill="#f2c66a" opacity={0.18} />
        <ellipse cx={260} cy={1800} rx={120} ry={18} fill="#8fa0d8" opacity={0.15} />
        {pol && (
          <g>
            <rect x={-600} y={-200} width={2300} height={2400} fill={pol} opacity={0.18} />
            <ellipse cx={540} cy={1640} rx={700} ry={120} fill={pol} opacity={0.25} />
          </g>
        )}
      </g>
    ),
    front: (
      <g>
        <g transform="translate(1180,0)">
          <rect x={-12} y={760} width={24} height={1200} fill="#2c2f33" stroke={INK} strokeWidth={4} />
          <path d="M-60,760 L60,760 L40,700 L-40,700 Z" fill="#2c2f33" stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={780} r={150} fill="url(#lampGlow)" opacity={0.45 + Math.sin(frame * 0.3) * 0.04} />
        </g>
        <Dust frame={frame} n={14} color="#c9d4ff" />
      </g>
    ),
  };
}

/** Kleine Küche bei Nacht: Mutter, Kinder, leerer Stuhl */
function kueche(frame: number): SetLayers {
  return {
    tint: 'rgba(255,170,90,0.08)',
    back: (
      <g>
        <rect x={-600} y={-200} width={2300} height={1500} fill="url(#wallpaper)" />
        <rect x={-600} y={-200} width={2300} height={1500} fill="#1a1420" opacity={0.45} />
        {/* Fenster mit Stadtlichtern */}
        <rect x={640} y={420} width={300} height={380} fill="#141a2e" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={660 + rnd(i) * 250} y={520 + rnd(i + 5) * 260} width={10} height={12} fill="#e8c46a" opacity={0.7} />)}
        <path d="M790,420 V800 M640,610 H940" stroke={INK} strokeWidth={5} />
        <path d="M620,400 h340 v30 h-340 Z" fill="#8c1d2c" stroke={INK} strokeWidth={5} />
        {/* Kühlschrank + Schrank */}
        <rect x={-120} y={640} width={240} height={760} rx={20} fill="#d9d2c2" stroke={INK} strokeWidth={6} />
        <path d="M-120,900 H120 M80,700 V860 M80,940 V1100" stroke={INK} strokeWidth={5} />
        <rect x={150} y={560} width={360} height={200} fill="#7a5a3a" stroke={INK} strokeWidth={6} />
        <path d="M330,560 V760" stroke={INK} strokeWidth={5} />
        <path d="M-600,1300 L1700,1300 L1700,2200 L-600,2200 Z" fill="#5a4a3c" />
        <path d="M-600,1300 L1700,1300" stroke={INK} strokeWidth={6} />
      </g>
    ),
    mid: (
      <g>
        <HangingLamp x={540} y={120} frame={frame} seed={4} />
        {/* Tisch */}
        <rect x={260} y={1260} width={560} height={40} rx={8} fill="#8e6038" stroke={INK} strokeWidth={6} />
        <path d="M300,1300 V1560 M780,1300 V1560" stroke={INK} strokeWidth={14} />
        <path d="M300,1300 V1560 M780,1300 V1560" stroke="#7a5030" strokeWidth={8} />
        {/* leerer Stuhl */}
        <g transform="translate(900,0)">
          <rect x={-60} y={1080} width={18} height={480} fill="#6b4a2e" stroke={INK} strokeWidth={4} />
          <rect x={-60} y={1330} width={130} height={22} fill="#6b4a2e" stroke={INK} strokeWidth={4} />
          <rect x={52} y={1350} width={16} height={210} fill="#6b4a2e" stroke={INK} strokeWidth={4} />
          <path d="M-60,1100 h40 M-60,1180 h40" stroke={INK} strokeWidth={4} />
        </g>
      </g>
    ),
    front: <Dust frame={frame} n={10} color="#ffe2a0" />,
  };
}

/** Halle mit Sandsäcken: Erziehungsanstalt (Tryon) oder Catskill-Gym */
function gym(frame: number, o: TOpts, kind: 'tryon' | 'catskill'): SetLayers {
  const tryon = kind === 'tryon';
  return {
    tint: tryon ? 'rgba(120,150,200,0.10)' : 'rgba(255,190,120,0.08)',
    back: (
      <g>
        <rect x={-600} y={-200} width={2300} height={1500} fill={tryon ? '#3d4350' : 'url(#brick)'} />
        {tryon && <rect x={-600} y={-200} width={2300} height={1500} fill="url(#brick)" opacity={0.25} />}
        {!tryon && <rect x={-600} y={-200} width={2300} height={1500} fill="#1a0f0a" opacity={0.35} />}
        {/* Fenster (Tryon: vergittert) */}
        {[-260, 300, 860].map((x, i) => (
          <g key={i}>
            <rect x={x} y={230} width={240} height={300} fill={tryon ? '#9fb4c9' : '#c9a86a'} stroke={INK} strokeWidth={6} />
            {!tryon && <path d={`M${x},430 q60,-60 120,-10 q60,-50 120,0 V530 H${x} Z`} fill="#3d5a3a" opacity={0.8} />}
            {tryon ? Array.from({ length: 5 }).map((_, k) => <path key={k} d={`M${x + 20 + k * 50},230 V530`} stroke="#2a2e36" strokeWidth={8} />)
              : <path d={`M${x + 120},230 V530 M${x},380 H${x + 240}`} stroke={INK} strokeWidth={5} />}
            <path d={`M${x},530 L${x + 240},530 L${x + 420},1300 L${x + 160},1300 Z`} fill="url(#shaft)" opacity={0.35 + Math.sin(frame * 0.02 + i) * 0.05} />
          </g>
        ))}
        {!tryon && <Poster x={-40} y={600} w={140} title="FIGHT" sub="NIGHT" color="#b8352b" rot={-4} />}
        {!tryon && <Poster x={960} y={620} w={130} title="GOLDEN" sub="GLOVES" color="#d9a63a" rot={5} />}
        <text x={540} y={680} fontFamily="Anton, Impact, sans-serif" fontSize={tryon ? 64 : 70} textAnchor="middle" fill={tryon ? '#c9d2dc' : '#f4ead2'} opacity={0.55} letterSpacing={6}>{o.banner ?? ''}</text>
        {Array.from({ length: tryon ? 2 : 4 }).map((_, i) => <Sandbag key={i} x={(tryon ? 80 : -160) + i * (tryon ? 900 : 440)} frame={frame} color={i % 2 ? '#2f3a4f' : '#7c2b26'} seed={i + 2} top={620} />)}
        <path d="M-600,1300 L1700,1300 L1700,2200 L-600,2200 Z" fill={tryon ? '#4a4e56' : 'url(#planks)'} />
        {!tryon && <path d="M-600,1300 L1700,1300 L1700,2200 L-600,2200 Z" fill="#000" opacity={0.25} />}
        <path d="M-600,1300 L1700,1300" stroke={INK} strokeWidth={6} />
      </g>
    ),
    mid: <HangingLamp x={540} y={40} frame={frame} seed={1} />,
    front: <Dust frame={frame} n={16} color="#fff2c8" />,
  };
}

/** Große Arena mit Ring in der Totale (Las Vegas, Tokio …) */
function arena(frame: number, o: TOpts): SetLayers {
  return {
    tint: 'rgba(90,110,220,0.08)',
    back: (
      <g>
        <rect x={-600} y={-200} width={2300} height={2400} fill="#0c0e18" />
        {[-300, 100, 500, 900, 1300].map((x, i) => <path key={i} d={`M${x},0 L${x + 120},260`} stroke="#1c2032" strokeWidth={22} />)}
        <path d="M-600,140 H1700" stroke="#1c2032" strokeWidth={26} />
        {o.banner && (
          <g>
            <rect x={150} y={215} width={780} height={130} rx={10} fill="#8c1d2c" stroke={INK} strokeWidth={6} />
            <text x={540} y={305} fontFamily="Anton, Impact, sans-serif" fontSize={74} textAnchor="middle" fill="#f4ead2" letterSpacing={6}>{o.banner}</text>
            {o.sub && <text x={540} y={392} fontFamily="Anton, Impact, sans-serif" fontSize={40} textAnchor="middle" fill="#f08a24" letterSpacing={8}>{o.sub}</text>}
          </g>
        )}
        {[-150, 240, 840, 1230].map((x, i) => (
          <path key={i} d={`M${x},250 L${x + 50},250 L${540 + (i - 1.5) * 90},1250 L${540 + (i - 1.5) * 90 - 150},1250 Z`} fill="#fff" opacity={0.06 + Math.sin(frame * 0.05 + i) * 0.02} />
        ))}
        <ArenaSeats filled={o.seats ?? 100} frame={frame} />
        <rect x={-600} y={420} width={2300} height={800} fill="#05060c" opacity={0.35} />
        <Flashes frame={frame} n={o.flashes ?? 30} y0={480} y1={1150} />
        <path d="M-600,1200 L1700,1200 L1700,2200 L-600,2200 Z" fill="#1c1f2c" />
        <ellipse cx={540} cy={1430} rx={720} ry={250} fill="url(#spot)" opacity={0.75} />
      </g>
    ),
    mid: (
      <g>
        <path d="M120,1240 L960,1240 L1010,1330 L70,1330 Z" fill="#e3e7ef" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <rect x={70} y={1330} width={940} height={60} fill="#1f3f8a" stroke={INK} strokeWidth={6} />
        <text x={540} y={1374} fontFamily="Anton, Impact, sans-serif" fontSize={38} textAnchor="middle" fill="#f4ead2" letterSpacing={4}>{o.title ? 'HEAVYWEIGHT CHAMPIONSHIP' : 'BOXING'}</text>
        <CornerPost x={120} y={1030} h={215} color="#c8302a" />
        <CornerPost x={960} y={1030} h={215} color="#2a54b8" />
        <RingRopes x0={120} x1={960} y={1060} gap={58} />
      </g>
    ),
    front: <Dust frame={frame} n={14} color="#dfe6ff" />,
  };
}

/** Kampf-Nahaufnahme im Ring: Publikum + Blitzlicht hinter den Seilen */
function ringkampf(frame: number, o: TOpts): SetLayers {
  return {
    tint: 'rgba(90,110,220,0.06)',
    back: (
      <g>
        <rect x={-600} y={-200} width={2300} height={2400} fill="#0c0e18" />
        <g transform="translate(0,-120)"><ArenaSeats filled={o.seats ?? 100} frame={frame} /></g>
        <rect x={-600} y={300} width={2300} height={900} fill="#05060c" opacity={0.3} />
        <Flashes frame={frame} n={o.flashes ?? 24} y0={360} y1={1080} rate={0.12} />
        {o.banner && <text x={540} y={250} fontFamily="Anton, Impact, sans-serif" fontSize={64} textAnchor="middle" fill="#f4ead2" opacity={0.6} letterSpacing={8}>{o.banner}</text>}
        <path d="M-600,1180 L1700,1180 L1700,2200 L-600,2200 Z" fill="#d6dbe4" />
        <path d="M-600,1180 L1700,1180" stroke={INK} strokeWidth={6} />
        <ellipse cx={540} cy={1560} rx={760} ry={230} fill="#fff" opacity={0.25} />
        <path d="M-600,1180 L1700,1180 L1700,2200 L-600,2200 Z" fill="url(#floorFade)" />
      </g>
    ),
    mid: ringMid(false),
    front: (
      <g>
        <Dust frame={frame} n={16} color="#fff6dc" />
        <RingRopes x0={-400} x1={1480} y={1735} gap={95} colors={['#c8302a', '#f2f2f2']} />
      </g>
    ),
  };
}

/** Gerichtssaal (1992) – keine Nachstellung der Tat, nur der Ort */
function gericht(frame: number): SetLayers {
  return {
    tint: 'rgba(120,140,180,0.10)',
    back: (
      <g>
        <rect x={-600} y={-200} width={2300} height={1500} fill="#3a2a20" />
        {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-560 + i * 260} y={180} width={220} height={1000} fill="#4a3426" stroke={INK} strokeWidth={5} />)}
        {/* hohe Fenster mit kaltem Licht */}
        {[60, 760].map((x, i) => (
          <g key={i}>
            <rect x={x} y={220} width={260} height={420} fill="#aebfd2" stroke={INK} strokeWidth={6} />
            <path d={`M${x + 130},220 V640 M${x},430 H${x + 260}`} stroke={INK} strokeWidth={5} />
            <path d={`M${x},640 L${x + 260},640 L${x + 520},1500 L${x + 200},1500 Z`} fill="url(#shaft)" opacity={0.3} />
          </g>
        ))}
        {/* Siegel */}
        <circle cx={540} cy={420} r={110} fill="#c9a24a" stroke={INK} strokeWidth={6} />
        <circle cx={540} cy={420} r={80} fill="none" stroke="#8a6a24" strokeWidth={6} />
        <path d="M540,360 l20,40 l44,6 l-32,30 l8,44 l-40,-22 l-40,22 l8,-44 l-32,-30 l44,-6 Z" fill="#8a6a24" />
        {/* Richterbank */}
        <rect x={140} y={760} width={800} height={420} fill="#5a3e2c" stroke={INK} strokeWidth={6} />
        <rect x={120} y={740} width={840} height={40} fill="#6b4a34" stroke={INK} strokeWidth={6} />
        {[220, 540, 860].map((x, i) => <rect key={i} x={x - 70} y={830} width={140} height={300} fill="#4a3224" stroke={INK} strokeWidth={4} />)}
        {/* Hammer */}
        <g transform="translate(760,700) rotate(-20)">
          <rect x={-10} y={0} width={20} height={70} fill="#8e6038" stroke={INK} strokeWidth={4} />
          <rect x={-45} y={-30} width={90} height={40} rx={8} fill="#6b4a2e" stroke={INK} strokeWidth={4} />
        </g>
        <path d="M-600,1300 L1700,1300 L1700,2200 L-600,2200 Z" fill="#2e2620" />
        <path d="M-600,1300 L1700,1300" stroke={INK} strokeWidth={6} />
      </g>
    ),
    mid: <g />,
    front: (
      <g>
        {/* Holzbarriere im Vordergrund */}
        <rect x={-600} y={1640} width={2300} height={40} fill="#6b4a34" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-560 + i * 200} y={1680} width={30} height={400} fill="#5a3e2c" stroke={INK} strokeWidth={4} />)}
        <Dust frame={frame} n={10} color="#dfe6ff" />
      </g>
    ),
  };
}

/** Gefängniszelle: Gitter im Vordergrund, Lichtschacht von oben */
function zelle(frame: number): SetLayers {
  return {
    tint: 'rgba(80,110,170,0.14)',
    back: (
      <g>
        <rect x={-600} y={-200} width={2300} height={1500} fill="#3a3f48" />
        {Array.from({ length: 30 }).map((_, i) => <rect key={i} x={-600 + (i % 6) * 400 + (Math.floor(i / 6) % 2) * 200} y={-200 + Math.floor(i / 6) * 120} width={396} height={116} fill="none" stroke="#2e333b" strokeWidth={4} />)}
        <rect x={420} y={300} width={240} height={140} fill="#9fb4c9" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 4 }).map((_, k) => <path key={k} d={`M${450 + k * 60},300 V440`} stroke="#2a2e36" strokeWidth={8} />)}
        <path d="M420,440 L660,440 L860,1400 L300,1400 Z" fill="url(#shaft)" opacity={0.4} />
        {/* Pritsche */}
        <rect x={-200} y={1200} width={560} height={60} fill="#5d636b" stroke={INK} strokeWidth={5} />
        <path d="M-180,1260 V1400 M330,1260 V1400" stroke={INK} strokeWidth={10} />
        <path d="M-600,1400 L1700,1400 L1700,2200 L-600,2200 Z" fill="#2b2f36" />
        <path d="M-600,1400 L1700,1400" stroke={INK} strokeWidth={6} />
      </g>
    ),
    mid: <g />,
    front: (
      <g>
        {Array.from({ length: 12 }).map((_, i) => (
          <g key={i}>
            <rect x={-560 + i * 170} y={-200} width={30} height={2400} fill="#15171b" stroke={INK} strokeWidth={4} />
            <rect x={-556 + i * 170} y={-200} width={6} height={2400} fill="#4a4f58" />
          </g>
        ))}
        <rect x={-600} y={300} width={2300} height={28} fill="#15171b" stroke={INK} strokeWidth={4} />
        <rect x={-600} y={1500} width={2300} height={28} fill="#15171b" stroke={INK} strokeWidth={4} />
      </g>
    ),
  };
}

/** Gefängnistor 1995: Zaun öffnet sich, helles Licht draußen */
function tor(frame: number, o: TOpts): SetLayers {
  const open = o.fence ?? 0;
  return {
    tint: 'rgba(255,240,210,0.08)',
    back: (
      <g>
        <rect x={-600} y={-200} width={2300} height={1500} fill="#f2e6c8" />
        <circle cx={540} cy={620} r={260} fill="#fff8e2" />
        <circle cx={540} cy={620} r={520} fill="url(#lampGlow)" opacity={0.6} />
        <path d="M-600,1300 L1700,1300 L1700,2200 L-600,2200 Z" fill="#8f8a7c" />
        <path d="M-600,1300 L1700,1300" stroke={INK} strokeWidth={6} />
      </g>
    ),
    mid: (
      <g>
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * open * 520},0)`}>
            <rect x={s < 0 ? -600 : 540} y={360} width={1140} height={1000} fill="none" stroke="#3a3f48" strokeWidth={14} />
            <g stroke="#3a3f48" strokeWidth={4} opacity={0.85}>
              {Array.from({ length: 30 }).map((_, k) => <path key={k} d={`M${(s < 0 ? -600 : 540) + k * 40},360 l400,1000`} />)}
              {Array.from({ length: 30 }).map((_, k) => <path key={`b${k}`} d={`M${(s < 0 ? -600 : 540) + k * 40 + 400},360 l-400,1000`} />)}
            </g>
          </g>
        ))}
        {/* Stacheldraht */}
        <path d="M-600,330 q30,-30 60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0" stroke="#3a3f48" strokeWidth={5} fill="none" />
      </g>
    ),
    front: <Dust frame={frame} n={14} color="#fff" />,
  };
}

/** Bühne (Ein-Mann-Show / Talk): roter Vorhang, Spot, Publikum als Silhouetten */
function buehne(frame: number, o: TOpts = {}): SetLayers {
  return {
    tint: 'rgba(255,120,90,0.08)',
    back: (
      <g>
        <rect x={-600} y={-200} width={2300} height={1500} fill="#3a0d12" />
        {Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M${-600 + i * 150},-200 q40,750 0,1500`} stroke="#5a1820" strokeWidth={50} fill="none" />)}
        <rect x={-600} y={-200} width={2300} height={1500} fill="#000" opacity={0.35} />
        <path d="M-600,1300 L1700,1300 L1700,1420 L-600,1420 Z" fill="#3a2a20" stroke={INK} strokeWidth={6} />
        <path d="M-600,1420 L1700,1420 L1700,2200 L-600,2200 Z" fill="#0d0b0c" />
        <ellipse cx={540} cy={1300} rx={420} ry={60} fill="#fff1c8" opacity={0.35} />
        {o.banner && (
          <g>
            <rect x={160} y={520} width={760} height={120} rx={10} fill="#d9a63a" stroke={INK} strokeWidth={6} />
            <text x={540} y={605} fontFamily="Anton, Impact, sans-serif" fontSize={66} textAnchor="middle" fill="#1a1410" letterSpacing={5}>{o.banner}</text>
          </g>
        )}
      </g>
    ),
    mid: (
      <g>
        <SpotCone x={540} y={1300} w={520} o={0.16} />
        {/* Mikrofonständer */}
        <path d="M700,1300 V1000 M640,1300 h120" stroke={INK} strokeWidth={10} />
        <ellipse cx={700} cy={990} rx={16} ry={22} fill="#2a2a2e" stroke={INK} strokeWidth={4} />
      </g>
    ),
    front: (
      <g>
        {/* Publikum (Köpfe) */}
        {Array.from({ length: 14 }).map((_, i) => (
          <g key={i} fill="#08070a">
            <circle cx={-520 + i * 160 + (i % 2) * 40} cy={1760 - (i % 3) * 20 + Math.sin(frame * 0.05 + i) * 3} r={70} />
            <rect x={-600 + i * 160 + (i % 2) * 40} y={1800 - (i % 3) * 20} width={160} height={400} rx={60} />
          </g>
        ))}
        <Dust frame={frame} n={14} color="#ffe2c0" />
      </g>
    ),
  };
}

/** Bühne der Lebensstationen: schwarzer Raum, mehrere Spots nebeneinander */
function lebenslinie(frame: number): SetLayers {
  return {
    tint: 'rgba(60,70,140,0.08)',
    back: (
      <g>
        <rect x={-600} y={-200} width={2300} height={2400} fill="#07080c" />
        <path d="M-600,1580 L1700,1580 L1700,2200 L-600,2200 Z" fill="#14161e" />
        <path d="M-600,1580 L1700,1580" stroke="#2a2e3a" strokeWidth={6} />
      </g>
    ),
    mid: <g />,
    front: <Dust frame={frame} n={20} color="#fff6dc" />,
  };
}


/* ===================================================== EMINEM-Folge: neue Kulissen im selben Stil */

/** Underground-Club: Backstein, niedrige Decke, kleine Bühne, Neon, Publikum als Köpfe im Vordergrund */
function battleclub(frame: number, o: TOpts): SetLayers {
  const neon = o.neon ?? 'OPEN MIC';
  const fl = (frame % 83) > 2 ? 1 : 0.4;
  return {
    tint: 'rgba(150,60,200,0.10)',
    back: (
      <g>
        <rect x={-600} y={-200} width={2300} height={1500} fill="url(#brick)" />
        <rect x={-600} y={-200} width={2300} height={1500} fill="#0d0814" opacity={0.62} />
        <rect x={-600} y={-200} width={2300} height={300} fill="#141016" />
        {[-300, 200, 700, 1200].map((x, i) => <path key={i} d={`M${x},100 V-200`} stroke="#2a2430" strokeWidth={30} />)}
        <text x={540} y={600} fontFamily="Anton, Impact, sans-serif" fontSize={110} textAnchor="middle" fill="none" stroke="#ff4fd8" strokeWidth={6} opacity={0.9 * fl} letterSpacing={8}>{neon}</text>
        <text x={540} y={600} fontFamily="Anton, Impact, sans-serif" fontSize={110} textAnchor="middle" fill="#ff9bf0" opacity={0.25 * fl} letterSpacing={8}>{neon}</text>
        <circle cx={540} cy={560} r={420} fill="url(#lampGlow)" opacity={0.12 * fl} />
        {/* Boxen-Türme */}
        {[-80, 1160].map((x, i) => (
          <g key={i}>
            <rect x={x - 90} y={820} width={180} height={480} fill="#1a1a1e" stroke={INK} strokeWidth={6} />
            {[0, 1].map((k) => <g key={k}><circle cx={x} cy={940 + k * 220} r={70} fill="#2a2a30" stroke={INK} strokeWidth={5} /><circle cx={x} cy={940 + k * 220} r={26 + Math.abs(Math.sin(frame * 0.42 + k)) * 6} fill="#3a3a42" /></g>)}
          </g>
        ))}
        {/* Bühne */}
        <path d="M-600,1300 L1700,1300 L1700,2200 L-600,2200 Z" fill="#141016" />
        <rect x={120} y={1300} width={840} height={60} fill="#3a2a30" stroke={INK} strokeWidth={6} />
      </g>
    ),
    mid: <SpotCone x={540} y={1580} w={460} o={0.16} color="#f6e6ff" />,
    front: (
      <g>
        {Array.from({ length: 13 }).map((_, i) => {
          const up = Math.max(0, Math.sin(frame * 0.2 + i * 1.7)) * 16;
          return (
            <g key={i} fill="#0a080c">
              <circle cx={-520 + i * 170 + (i % 2) * 50} cy={1770 - (i % 3) * 24 - up} r={72} />
              <rect x={-600 + i * 170 + (i % 2) * 50} y={1815 - (i % 3) * 24 - up} width={164} height={420} rx={60} />
              {i % 4 === 1 && <path d={`M${-500 + i * 170},${1760 - up} l-40,-150`} stroke="#0a080c" strokeWidth={34} strokeLinecap="round" />}
            </g>
          );
        })}
        <Dust frame={frame} n={22} color="#f0d8ff" />
      </g>
    ),
  };
}

/** Detroit Eastside: kleine Holzhäuser, Maschendrahtzaun, Fabrikschlote, Straßenschild */
function detroit(frame: number, o: TOpts): SetLayers {
  const dawn = !!o.dawn;
  const house = (x: number, c: string, i: number, lit: boolean) => (
    <g key={i}>
      <rect x={x} y={900} width={360} height={430} fill={c} stroke={INK} strokeWidth={6} />
      {Array.from({ length: 8 }).map((_, k) => <path key={k} d={`M${x},${940 + k * 50} H${x + 360}`} stroke="#000" strokeWidth={3} opacity={0.18} />)}
      <path d={`M${x - 30},900 L${x + 180},740 L${x + 390},900 Z`} fill="#3a3436" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={x + 40} y={1000} width={110} height={120} fill={lit ? '#f2c66a' : '#1d2330'} stroke={INK} strokeWidth={5} />
      <path d={`M${x + 95},1000 V1120 M${x + 40},1060 H${x + 150}`} stroke={INK} strokeWidth={3} />
      <rect x={x + 220} y={1110} width={90} height={220} fill="#4a3a30" stroke={INK} strokeWidth={5} />
    </g>
  );
  return {
    tint: dawn ? 'rgba(255,160,90,0.10)' : 'rgba(60,70,140,0.12)',
    back: (
      <g>
        <defs>
          <linearGradient id="detSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={dawn ? '#3a4a7a' : '#0d1222'} />
            <stop offset="0.65" stopColor={dawn ? '#e08a5a' : '#272a40'} />
            <stop offset="1" stopColor={dawn ? '#f6c48a' : '#3a3046'} />
          </linearGradient>
        </defs>
        <rect x={-600} y={-200} width={2300} height={1600} fill="url(#detSky)" />
        {dawn && <circle cx={760} cy={860} r={120} fill="#ffd9a0" opacity={0.9} />}
        {/* Fabrik + Schlote */}
        <g fill={dawn ? '#4a3a44' : '#16182a'}>
          <rect x={-500} y={620} width={900} height={500} />
          {[-420, -250, -80, 80].map((x, i) => <rect key={i} x={x} y={300 + i * 30} width={70} height={500} />)}
          <rect x={700} y={680} width={900} height={440} />
        </g>
        {[-385, -215, -45, 115].map((x, i) => (
          <circle key={i} cx={x + Math.sin(frame * 0.02 + i) * 20} cy={250 + i * 30 - ((frame * 0.6 + i * 40) % 120)} r={60} fill={dawn ? '#c9b0a0' : '#3a3c50'} opacity={0.35} />
        ))}
      </g>
    ),
    mid: (
      <g>
        {house(-380, '#7a8a8f', 1, true)}
        {house(30, '#8f7a5a', 2, !dawn)}
        {house(440, '#6a7a6a', 3, false)}
        {house(850, '#8a6a6a', 4, true)}
        {/* Maschendrahtzaun */}
        <g stroke="#5d636b" strokeWidth={3} opacity={0.8}>
          {Array.from({ length: 50 }).map((_, k) => <path key={k} d={`M${-600 + k * 50},1240 l90,160`} />)}
          {Array.from({ length: 50 }).map((_, k) => <path key={`b${k}`} d={`M${-510 + k * 50},1240 l-90,160`} />)}
        </g>
        <path d="M-600,1240 H1700" stroke="#3a3f48" strokeWidth={8} />
        <path d="M-600,1400 L1700,1400 L1700,2200 L-600,2200 Z" fill={dawn ? '#4a4448' : '#23252c'} />
        <path d="M-600,1400 L1700,1400" stroke="#4a4a52" strokeWidth={10} />
        <path d="M-600,1760 L1700,1760" stroke="#c9b24a" strokeWidth={8} strokeDasharray="90 70" opacity={0.6} />
        {/* Straßenschild 8 MILE RD */}
        <g transform="translate(980,0)">
          <rect x={-8} y={980} width={16} height={420} fill="#3a3f48" stroke={INK} strokeWidth={3} />
          <rect x={-150} y={960} width={300} height={70} rx={8} fill="#1f6a3a" stroke="#f4f4f4" strokeWidth={5} />
          <text x={0} y={1010} fontFamily="Anton, Impact, sans-serif" fontSize={44} textAnchor="middle" fill="#f4f4f4" letterSpacing={3}>8 MILE RD</text>
        </g>
        {o.film && (
          <g>
            {/* Filmset: Scheinwerfer + Kamera */}
            <g transform="translate(-60,0)"><path d="M0,1400 L40,1060 L80,1400" stroke="#2a2a2e" strokeWidth={10} fill="none" /><rect x={-10} y={980} width={100} height={90} fill="#2a2a2e" stroke={INK} strokeWidth={5} /><path d="M90,990 L700,1500 L60,1500 Z" fill="#fff6dc" opacity={0.12} /></g>
            <g transform="translate(1020,0)"><path d="M0,1400 L30,1150 L60,1400" stroke="#2a2a2e" strokeWidth={10} fill="none" /><rect x={-30} y={1080} width={120} height={80} rx={10} fill="#1a1a1e" stroke={INK} strokeWidth={5} /><circle cx={-30} cy={1120} r={30} fill="#3a3a42" stroke={INK} strokeWidth={5} /></g>
          </g>
        )}
        {o.rain && (
          <g stroke="#a8b8d8" strokeWidth={3} opacity={0.5}>
            {Array.from({ length: 90 }).map((_, k) => { const x = -500 + ((k * 97) % 2100) - (frame * 6) % 60; const y = ((k * 211 + frame * 38) % 2200) - 200; return <path key={k} d={`M${x},${y} l-10,46`} />; })}
          </g>
        )}
      </g>
    ),
    front: (
      <g>
        <g transform="translate(-120,0)">
          <rect x={-12} y={760} width={24} height={1200} fill="#2c2f33" stroke={INK} strokeWidth={4} />
          <path d="M-60,760 L60,760 L40,700 L-40,700 Z" fill="#2c2f33" stroke={INK} strokeWidth={4} />
          {!dawn && <circle cx={0} cy={780} r={150} fill="url(#lampGlow)" opacity={0.45} />}
        </g>
        <Dust frame={frame} n={12} color={dawn ? '#ffe2c0' : '#c9d4ff'} />
      </g>
    ),
  };
}

/** Kleines Zimmer: Matratze, Umzugskartons, Schreibtisch mit Notizbuch, Kassettenrekorder */
function zimmer(frame: number, o: TOpts): SetLayers {
  return {
    tint: 'rgba(255,170,90,0.07)',
    back: (
      <g>
        <rect x={-600} y={-200} width={2300} height={1500} fill="url(#wallpaper)" />
        <rect x={-600} y={-200} width={2300} height={1500} fill="#18121c" opacity={0.5} />
        <rect x={640} y={380} width={300} height={360} fill="#141a2e" stroke={INK} strokeWidth={6} />
        <path d="M790,380 V740 M640,560 H940" stroke={INK} strokeWidth={5} />
        <Poster x={-60} y={420} w={150} title="HIP" sub="HOP" color="#c8302a" rot={-5} />
        <Poster x={190} y={470} w={130} title="BEAT" sub="TAPE" color="#2a54b8" rot={4} />
        <path d="M-600,1300 L1700,1300 L1700,2200 L-600,2200 Z" fill="#4a3c34" />
        <path d="M-600,1300 L1700,1300" stroke={INK} strokeWidth={6} />
      </g>
    ),
    mid: (
      <g>
        <HangingLamp x={540} y={80} frame={frame} seed={3} />
        {o.boxes && [[-260, 1360, 0], [-120, 1400, 1], [-200, 1250, 2], [1010, 1380, 3], [880, 1420, 4]].map(([x, y, i]) => (
          <g key={i}>
            <rect x={x} y={y - 160} width={200} height={160} fill="#b8915a" stroke={INK} strokeWidth={5} />
            <path d={`M${x},${y - 120} H${x + 200} M${x + 100},${y - 160} V${y - 120}`} stroke="#8a6a3a" strokeWidth={5} />
          </g>
        ))}
        {o.desk && (
          <g>
            <rect x={600} y={1290} width={460} height={34} fill="#8e6038" stroke={INK} strokeWidth={6} />
            <path d="M630,1324 V1580 M1030,1324 V1580" stroke={INK} strokeWidth={12} />
            {/* Notizbuch mit Kritzeln (keine echten Texte) */}
            <g transform="rotate(-6 720 1270)">
              <rect x={640} y={1240} width={170} height={56} fill="#f4ead2" stroke={INK} strokeWidth={4} />
              {[0, 1, 2].map((k) => <path key={k} d={`M650,${1254 + k * 13} q20,-6 40,0 t40,0 t40,0`} stroke="#3a3a6a" strokeWidth={2.5} fill="none" opacity={Math.min(1, ((frame / 10) % 6) / (k + 1))} />)}
            </g>
            {/* Kassettenrekorder */}
            <rect x={850} y={1210} width={180} height={84} rx={8} fill="#2a2a2e" stroke={INK} strokeWidth={5} />
            {[0, 1].map((k) => <circle key={k} cx={895 + k * 90} cy={1252} r={26 + Math.abs(Math.sin(frame * 0.42)) * 4} fill="#4a4a52" stroke={INK} strokeWidth={4} />)}
          </g>
        )}
        {o.tapes && (
          <g>
            {Array.from({ length: 24 }).map((_, k) => (
              <rect key={k} x={680 + (k % 6) * 62} y={1500 - Math.floor(k / 6) * 44} width={58} height={40} fill={k % 3 ? '#2a2a2e' : '#c8302a'} stroke={INK} strokeWidth={3} />
            ))}
          </g>
        )}
      </g>
    ),
    front: <Dust frame={frame} n={10} color="#ffe2a0" />,
  };
}

/** Schulflur mit Spinden */
function schule(frame: number): SetLayers {
  return {
    tint: 'rgba(120,160,200,0.08)',
    back: (
      <g>
        <rect x={-600} y={-200} width={2300} height={1500} fill="#c9c2a8" />
        <rect x={-600} y={-200} width={2300} height={1500} fill="#000" opacity={0.25} />
        {Array.from({ length: 16 }).map((_, i) => (
          <g key={i}>
            <rect x={-600 + i * 140} y={560} width={130} height={740} fill="#3d6b8c" stroke={INK} strokeWidth={5} />
            <path d={`M${-580 + i * 140},600 h90 M${-580 + i * 140},615 h90 M${-580 + i * 140},630 h90`} stroke="#2a4a62" strokeWidth={4} />
            <rect x={-500 + i * 140} y={900} width={12} height={40} fill="#c9c9c9" />
          </g>
        ))}
        <rect x={-600} y={-200} width={2300} height={160} fill="#e9e3cf" opacity={0.5} />
        {[0, 1, 2, 3].map((k) => <rect key={k} x={-400 + k * 500} y={-100} width={260} height={30} fill="#fff8e0" opacity={0.6 + (k === 2 && frame % 61 < 4 ? -0.5 : 0)} />)}
        <path d="M-600,1300 L1700,1300 L1700,2200 L-600,2200 Z" fill="#8a8476" />
        <path d="M-600,1300 L1700,1300" stroke={INK} strokeWidth={6} />
      </g>
    ),
    mid: <g />,
    front: <Dust frame={frame} n={8} />,
  };
}

/** Tonstudio: Mischpult vorne, Aufnahmekabine mit Glas, rotes REC-Licht */
function studio(frame: number): SetLayers {
  const rec = Math.floor(frame / 20) % 2 === 0;
  return {
    tint: 'rgba(90,120,220,0.10)',
    back: (
      <g>
        <rect x={-600} y={-200} width={2300} height={1500} fill="#1a1c26" />
        {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={-580 + (i % 11) * 210} y={120 + Math.floor(i / 11) * 210} width={190} height={190} fill="#22252f" stroke="#15171f" strokeWidth={6} />)}
        <rect x={100} y={480} width={880} height={600} fill="#2a3550" stroke={INK} strokeWidth={8} />
        <rect x={100} y={480} width={880} height={600} fill="#9fc0e0" opacity={0.12} />
        <path d="M140,520 L320,700 M700,520 L940,760" stroke="#fff" strokeWidth={10} opacity={0.12} />
        <rect x={430} y={380} width={220} height={70} rx={10} fill={rec ? '#c8302a' : '#5a1a18'} stroke={INK} strokeWidth={5} />
        <text x={540} y={432} fontFamily="Anton, Impact, sans-serif" fontSize={46} textAnchor="middle" fill="#f4ead2">REC</text>
        <path d="M-600,1300 L1700,1300 L1700,2200 L-600,2200 Z" fill="#14161e" />
      </g>
    ),
    mid: (
      <g>
        {/* Mikro in der Kabine */}
        <path d="M760,1080 V780 M700,1080 h120" stroke={INK} strokeWidth={10} />
        <ellipse cx={760} cy={760} rx={34} ry={46} fill="#8a9098" stroke={INK} strokeWidth={5} />
        <circle cx={760} cy={830} r={60} fill="none" stroke="#3a3a42" strokeWidth={6} />
      </g>
    ),
    front: (
      <g>
        {/* Mischpult */}
        <path d="M-600,1640 L1700,1640 L1700,2200 L-600,2200 Z" fill="#2a2a30" stroke={INK} strokeWidth={6} />
        <path d="M-600,1640 L1700,1560 L1700,1640 Z" fill="#3a3a42" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 40 }).map((_, i) => (
          <g key={i}>
            <rect x={-560 + i * 56} y={1680} width={12} height={140} fill="#141416" />
            <rect x={-566 + i * 56} y={1700 + Math.abs(Math.sin(frame * 0.05 + i)) * 100} width={24} height={20} rx={4} fill="#d9d4cc" stroke={INK} strokeWidth={3} />
            <circle cx={-554 + i * 56} cy={1665} r={7} fill={i % 5 === 0 ? '#7fe36a' : '#e8c46a'} opacity={0.4 + Math.abs(Math.sin(frame * 0.3 + i)) * 0.6} />
          </g>
        ))}
      </g>
    ),
  };
}

/** Großes Konzert: LED-Wand, Bühne, Lichtkegel, Publikum mit erhobenen Händen im Vordergrund */
function konzert(frame: number, o: TOpts): SetLayers {
  const led = o.led ?? '';
  const beat = Math.abs(Math.sin(frame * 0.21));
  return {
    tint: 'rgba(90,110,220,0.08)',
    back: (
      <g>
        <rect x={-600} y={-200} width={2300} height={2400} fill="#07080e" />
        <g transform="translate(0,-260)"><ArenaSeats filled={100} frame={frame} /></g>
        <rect x={-600} y={160} width={2300} height={900} fill="#05060c" opacity={0.5} />
        <Flashes frame={frame} n={o.flashes ?? 40} y0={220} y1={900} rate={0.12} />
        {/* LED-Wand */}
        <rect x={60} y={470} width={960} height={520} fill="#1a1020" stroke={INK} strokeWidth={8} />
        <rect x={60} y={470} width={960} height={520} fill="#c8302a" opacity={0.18 + beat * 0.12} />
        <text x={540} y={800} fontFamily="Anton, Impact, sans-serif" fontSize={Math.min(190, 1500 / Math.max(1, led.length))} textAnchor="middle" fill="#f4ead2" opacity={0.85} letterSpacing={10}>{led}</text>
        {[-150, 240, 840, 1230].map((x, i) => (
          <path key={i} d={`M${x},180 L${x + 50},180 L${540 + (i - 1.5) * 120 + Math.sin(frame * 0.05 + i) * 80},1330 L${540 + (i - 1.5) * 120 - 160 + Math.sin(frame * 0.05 + i) * 80},1330 Z`} fill={i % 2 ? '#ff6ad8' : '#7fd8ff'} opacity={0.09} />
        ))}
        <path d="M-600,1300 L1700,1300 L1700,2200 L-600,2200 Z" fill="#14161e" />
        <rect x={-600} y={1300} width={2300} height={40} fill="#2a2a32" stroke={INK} strokeWidth={6} />
        <ellipse cx={540} cy={1560} rx={620} ry={200} fill="url(#spot)" opacity={0.7} />
      </g>
    ),
    mid: <g />,
    front: (
      <g>
        {Array.from({ length: 14 }).map((_, i) => {
          const up = Math.max(0, Math.sin(frame * 0.21 + i * 1.3)) * 20;
          return (
            <g key={i} fill="#05060a">
              <circle cx={-520 + i * 160 + (i % 2) * 40} cy={1790 - (i % 3) * 20 - up} r={70} />
              <rect x={-600 + i * 160 + (i % 2) * 40} y={1830 - (i % 3) * 20 - up} width={160} height={400} rx={60} />
              {i % 2 === 0 && <path d={`M${-480 + i * 160},${1800 - up} l${(i % 4 ? 30 : -30)},-200`} stroke="#05060a" strokeWidth={34} strokeLinecap="round" />}
            </g>
          );
        })}
        <Dust frame={frame} n={18} color="#ffe6ff" />
      </g>
    ),
  };
}

/** Dunkles Schlafzimmer in der Krise: zugezogene Vorhänge, Fernseher-Flimmern, Tablettendosen (ohne Konsum) */
function dunkelzimmer(frame: number): SetLayers {
  const tv = 0.5 + Math.abs(Math.sin(frame * 0.7)) * 0.3 + (frame % 17 < 2 ? 0.2 : 0);
  return {
    tint: 'rgba(60,90,160,0.16)',
    back: (
      <g>
        <rect x={-600} y={-200} width={2300} height={1500} fill="#1a1c24" />
        <rect x={560} y={320} width={420} height={520} fill="#2a2f40" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 7 }).map((_, k) => <path key={k} d={`M${560 + k * 60},320 q20,260 0,520`} stroke="#3a1a22" strokeWidth={50} fill="none" />)}
        <path d="M-600,1300 L1700,1300 L1700,2200 L-600,2200 Z" fill="#14151a" />
        <ellipse cx={200} cy={1500} rx={600} ry={180} fill="#7fa8ff" opacity={0.12 * tv} />
      </g>
    ),
    mid: (
      <g>
        {/* Bett */}
        <rect x={-500} y={1260} width={700} height={140} fill="#3a3f4a" stroke={INK} strokeWidth={6} />
        <rect x={-480} y={1220} width={180} height={60} rx={20} fill="#c9c2b0" stroke={INK} strokeWidth={5} />
        {/* Nachttisch mit Tablettendosen */}
        <rect x={250} y={1240} width={160} height={160} fill="#4a3a30" stroke={INK} strokeWidth={5} />
        {[0, 1, 2].map((k) => (
          <g key={k}>
            <rect x={268 + k * 46} y={1188 - (k % 2) * 8} width={34} height={52} rx={4} fill="#e08a24" stroke={INK} strokeWidth={3} opacity={0.9} />
            <rect x={266 + k * 46} y={1180 - (k % 2) * 8} width={38} height={14} rx={3} fill="#f4f4f4" stroke={INK} strokeWidth={3} />
          </g>
        ))}
        {/* Fernseher */}
        <rect x={880} y={1120} width={260} height={200} rx={16} fill="#1a1a1e" stroke={INK} strokeWidth={6} />
        <rect x={900} y={1140} width={220} height={150} fill="#9fc0ff" opacity={tv} />
        <circle cx={1010} cy={1215} r={300} fill="url(#lampGlow)" opacity={0.15 * tv} />
      </g>
    ),
    front: <Dust frame={frame} n={8} color="#9fb0d8" />,
  };
}

export function getTysonSet(name: string, frame: number, o: TOpts = {}): SetLayers {
  switch (name) {
    case 'nachtring': return nachtring(frame, o);
    case 'brooklyn': return brooklyn(frame, o);
    case 'kueche': return kueche(frame);
    case 'tryon': return gym(frame, o, 'tryon');
    case 'catskill': return gym(frame, o, 'catskill');
    case 'arena': return arena(frame, o);
    case 'ringkampf': return ringkampf(frame, o);
    case 'gericht': return gericht(frame);
    case 'zelle': return zelle(frame);
    case 'tor': return tor(frame, o);
    case 'buehne': return buehne(frame, o);
    case 'battleclub': return battleclub(frame, o);
    case 'detroit': return detroit(frame, o);
    case 'zimmer': return zimmer(frame, o);
    case 'schule': return schule(frame);
    case 'studio': return studio(frame);
    case 'konzert': return konzert(frame, o);
    case 'dunkelzimmer': return dunkelzimmer(frame);
    case 'lebenslinie': default: return lebenslinie(frame);
  }
}

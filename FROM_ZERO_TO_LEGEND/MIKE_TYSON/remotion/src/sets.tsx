/**
 * Kulissen für die Tyson-Spezialfolge – im selben Bauprinzip wie die BOXCLUB-Sets
 * (flache Farbflächen, schwarze Konturlinie, 3 Ebenen für Parallaxe, Staub, Lampen).
 * Nur dunkler gestimmt (Nacht, Arena-Spots), damit die Lebensgeschichte düster wirken kann.
 */
import React from 'react';
import { ArenaSeats, CornerPost, Dust, HangingLamp, Poster, RingRopes, Sandbag, type SetLayers } from './boxclub/Sets';

const INK = '#1a1410';
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export interface TOpts { title?: boolean; banner?: string; sub?: string; seats?: number; police?: boolean; flashes?: number; spot?: number; crowdLight?: string; fence?: number }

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
function buehne(frame: number): SetLayers {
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
    case 'buehne': return buehne(frame);
    case 'lebenslinie': default: return lebenslinie(frame);
  }
}

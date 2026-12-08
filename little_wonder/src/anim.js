// Animations-Werkzeuge: zeitliche Glättung von Posen (weiche Übergänge ohne Ruckler),
// Geschwindigkeit für Nachschwingen (Haare, Ohren, Schwanz), Lippensynchronität aus Audio-Daten.
/** Gauß-gewichteter Mittelwert der Pose um t (nur Zahlenfelder). */
export function smoothPose(fn, t, h = 1 / 60, n = 3, sigma = 1.6) {
  let acc = null, wsum = 0;
  for (let k = -n; k <= n; k++) {
    const w = Math.exp(-(k * k) / (2 * sigma * sigma)), p = fn(t + k * h); wsum += w;
    if (!acc) { acc = {}; for (const key in p) acc[key] = typeof p[key] === 'number' ? 0 : p[key]; }
    for (const key in p) if (typeof p[key] === 'number') acc[key] += w * p[key];
  }
  for (const key in acc) if (typeof acc[key] === 'number') acc[key] /= wsum;
  return acc;
}
/** Nachschwingen: verzögerte Reaktion auf Bewegung eines Pose-Werts (Feder-Näherung). */
export function lag(fn, key, t, { delay = 0.07, gain = 1, damp = 0.5 } = {}) {
  const v0 = fn(t)[key], v1 = fn(t - delay)[key], v2 = fn(t - 2 * delay)[key];
  return gain * ((v1 - v0) + damp * (v2 - v1));
}
/** Lippensynchron-Werte (60 Hz) für Sprecher zur Zeit t. */
export function lipsync(LS, lines, who, t) {
  for (const l of lines) {
    if (l.who !== who) continue; const d = LS[l.id]; if (!d) continue;
    const f = (t - l.at) * 60; if (f < 0 || f >= d.open.length - 1) continue;
    const i = Math.floor(f), k = f - i;
    return { open: d.open[i] * (1 - k) + d.open[i + 1] * k, wide: d.wide[i] * (1 - k) + d.wide[i + 1] * k, talking: true };
  }
  return { open: 0, wide: 1, talking: false };
}

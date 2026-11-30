/** Stummes Video: npx tsx scripts/render.ts [from-to in Sekunden] → out/video_silent.mp4 (oder out/part.mp4) */
import path from 'node:path';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { ROOT, browserExecutable, serve } from './common';
const range = process.argv[2];
const serveUrl = await serve();
const composition = await selectComposition({ serveUrl, id: 'Episode', browserExecutable });
const frameRange = range ? (range.split('-').map((x) => Math.round(Number(x) * 30)) as [number, number]) : null;
let last = -1;
await renderMedia({
  serveUrl, composition, codec: 'h264', crf: 16, pixelFormat: 'yuv420p', browserExecutable, concurrency: 4, muted: true,
  frameRange: frameRange ? [frameRange[0], Math.min(frameRange[1], composition.durationInFrames - 1)] : undefined,
  outputLocation: path.join(ROOT, 'out', range ? `part_${range}.mp4` : 'video_silent.mp4'),
  onProgress: ({ progress }) => { const p = Math.floor(progress * 100); if (p % 5 === 0 && p !== last) { last = p; console.log(`render ${p}%`); } },
});
console.log('fertig');

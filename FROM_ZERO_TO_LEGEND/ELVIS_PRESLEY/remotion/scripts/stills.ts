/** Testbilder: npx tsx scripts/stills.ts 1.5,8,20  [scale]  → out/stills/t<sec>.png */
import fs from 'node:fs';
import path from 'node:path';
import { renderStill, selectComposition } from '@remotion/renderer';
import { ROOT, browserExecutable, serve } from './common';
const [secs = '1,10,20', scale = '0.5'] = process.argv.slice(2);
const serveUrl = await serve();
const composition = await selectComposition({ serveUrl, id: 'Episode', browserExecutable });
const out = path.join(ROOT, 'out', 'stills'); fs.mkdirSync(out, { recursive: true });
for (const s of secs.split(',').map(Number)) {
  await renderStill({ serveUrl, composition, frame: Math.min(composition.durationInFrames - 1, Math.round(s * 30)), output: path.join(out, `t${s}.png`), browserExecutable, scale: Number(scale) });
  console.log('still', s);
}

// Renders still frames of the composition to check the layout, with a single bundle for all of them.
//   node tools/stills.mjs 1.5 6 12.3        (times in SECONDS)  ->  out/stills/still-<seconds>.png
// Use it before a full render: look at the start of every scene, the middle of the title tucks, and the last second.
import path from 'path';
import fs from 'fs';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { ROOT } from './lib/config.mjs';

const seconds = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (!seconds.length) { console.log('Usage: node tools/stills.mjs <seconds> [<seconds> ...]'); process.exit(1); }
const browserExecutable = process.env.CHROME_PATH || null;
const serveUrl = await bundle({ entryPoint: path.join(ROOT, 'src/index.ts') });
const comp = await selectComposition({ serveUrl, id: 'Promo', browserExecutable });
console.log(`Promo: ${comp.durationInFrames} frames = ${(comp.durationInFrames / comp.fps).toFixed(2)} s`);
const outDir = path.join(ROOT, 'out', 'stills');
fs.mkdirSync(outDir, { recursive: true });
for (const s of seconds) {
  const frame = Math.min(comp.durationInFrames - 1, Math.round(Number(s) * comp.fps));
  const output = path.join(outDir, `still-${s}.png`);
  await renderStill({ composition: comp, serveUrl, frame, output, imageFormat: 'png', browserExecutable });
  console.log('ok', path.relative(ROOT, output));
}

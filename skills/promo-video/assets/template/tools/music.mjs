// Background music through Replicate (Google Lyria 2 by default). About 0.06 USD per 30 s clip when this was written.
//   node tools/music.mjs [--count 1] [--force]
// Output: audio/music-a.<ext>, music-b.<ext>... Edit "music.prompt" in promo.config.json to change the style.
import fs from 'fs';
import path from 'path';
import { ROOT, CONFIG, arg, flag } from './lib/config.mjs';
import { runModel, download } from './lib/replicate.mjs';

const m = CONFIG.music;
const count = Number(arg('--count', m.count));
const outDir = path.join(ROOT, 'audio');
fs.mkdirSync(outDir, { recursive: true });

for (let n = 0; n < count; n++) {
  const letter = String.fromCharCode(97 + n);
  const existing = fs.readdirSync(outDir).find((f) => f.startsWith(`music-${letter}.`));
  if (existing && !flag('--force')) { console.log(`music-${letter}: exists (${existing})`); continue; }
  try {
    const url = await runModel(m.model, { prompt: m.prompt, negative_prompt: m.negative, seed: 1000 + n * 7919 });
    const ext = path.extname(new URL(url).pathname) || '.wav';
    const target = path.join(outDir, `music-${letter}${ext}`);
    await download(url, target);
    console.log(`music-${letter}${ext}: ${(fs.statSync(target).size / 1024).toFixed(0)} KB`);
  } catch (e) { console.log('music failed -', e.message); process.exit(1); }
}

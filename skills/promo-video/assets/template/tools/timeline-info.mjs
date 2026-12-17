// Prints where every scene starts and how long the video is: node tools/timeline-info.mjs
import { buildSync } from 'esbuild';
import path from 'path';
import fs from 'fs';
import { ROOT } from './lib/config.mjs';

const out = path.join(ROOT, 'out', 'timeline.bundle.mjs');
buildSync({ entryPoints: [path.join(ROOT, 'src/timeline.ts')], bundle: true, format: 'esm', outfile: out, loader: { '.json': 'json' }, logLevel: 'error' });
const t = await import('file://' + out.replace(/\\/g, '/'));
const sec = (f) => (f / t.FPS).toFixed(2).padStart(6);
for (const s of t.scenes) console.log(`${s.id.padEnd(16)} frames ${String(s.startFrame).padStart(5)}-${String(s.startFrame + s.durationFrames).padEnd(5)}  ${sec(s.startFrame)}s -> ${sec(s.startFrame + s.durationFrames)}s   voice from ${sec(s.voiceStartFrame)}s (${s.voiceSeconds}s)  picture ${s.visualSeconds.toFixed(1)}s`);
console.log(`TOTAL ${t.TOTAL_FRAMES} frames = ${(t.TOTAL_FRAMES / t.FPS).toFixed(1)} s`);
fs.rmSync(out);

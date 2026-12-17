// Renders still frames of the composition to check the layout: node tools/stills.mjs 30 120 400
// Output: out/stills/frame-XXXXX.png
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { ROOT } from './lib/config.mjs';

const out = path.join(ROOT, 'out', 'stills');
fs.mkdirSync(out, { recursive: true });
for (const frame of process.argv.slice(2)) {
  const file = path.join(out, `frame-${String(frame).padStart(5, '0')}.png`);
  try {
    execFileSync(process.execPath, [path.join(ROOT, 'node_modules/@remotion/cli/remotion-cli.js'), 'still', 'src/index.ts', 'Promo', file, `--frame=${frame}`], { cwd: ROOT, stdio: 'pipe' });
    console.log('ok', path.relative(ROOT, file));
  } catch (e) { console.log('FAILED', frame, String(e.stderr || e.message).slice(-400)); }
}

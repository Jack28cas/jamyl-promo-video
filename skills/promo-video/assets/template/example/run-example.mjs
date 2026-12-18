// End-to-end smoke test that needs no Replicate account and no real site:
// it serves a tiny page, records it, makes silent placeholder audio, assembles the project with the camera, spotlight,
// title, captions and sound effects, and renders a few still frames.
//   npm run example
// If it prints "EXAMPLE OK" the recording, the montage, the Mac window and the motion features all work on this machine.
import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { ROOT, FFMPEG } from '../tools/lib/config.mjs';

const PORT = 3199;
process.env.BASE_URL = `http://localhost:${PORT}`;
const { startScene, click, type, goto, sleep } = await import('../tools/rec-lib.mjs');

const html = fs.readFileSync(path.join(import.meta.dirname, 'site', 'index.html'));
const server = http.createServer((_, res) => { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(html); }).listen(PORT);

const run = (args) => {
  const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(String(r.stdout) + String(r.stderr));
  return r.stdout;
};

try {
  // 1. record a scene with marks
  const s = await startScene('demo');
  await goto(s.page, '/');
  s.mark('ready');
  await sleep(600);
  await click(s.page, s.page.locator('#name'));
  await type(s.page, 'Ada');
  s.mark('typed');
  await click(s.page, s.page.locator('#go'));
  s.mark('clicked');
  await sleep(2200);
  await s.finish();
  server.close();

  // 2. silent placeholders instead of paid narration and music
  const voiceDir = path.join(ROOT, 'audio', 'voice-example');
  fs.mkdirSync(voiceDir, { recursive: true });
  const silent = (file, seconds, extra = []) => {
    const r = spawnSync(FFMPEG, ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', String(seconds), ...extra, file], { encoding: 'utf8' });
    if (r.status !== 0) throw new Error('ffmpeg failed: ' + r.stderr);
  };
  silent(path.join(voiceDir, 's1-demo.mp3'), 5, ['-c:a', 'libmp3lame']);
  silent(path.join(voiceDir, 's2-result.mp3'), 2.5, ['-c:a', 'libmp3lame']);
  silent(path.join(ROOT, 'audio', 'music-a.wav'), 20);

  // 3. sound effects, captions, assemble, timeline, stills
  console.log(run(['tools/make-sfx.mjs']));
  console.log(run(['tools/captions.mjs', '--voice', 'example']));
  console.log(run(['tools/prep.mjs', '--voice', 'example']));
  console.log(run(['tools/timeline-info.mjs']));
  // captions are off by default (promo.config.json); turn them on in the assembled data only, to check them here
  const cfgFile = path.join(ROOT, 'src', 'data', 'config.json');
  const cfg = JSON.parse(fs.readFileSync(cfgFile, 'utf8'));
  cfg.captions.enabled = true;
  fs.writeFileSync(cfgFile, JSON.stringify(cfg, null, 2));
  console.log(run(['tools/stills.mjs', '1.2', '3.6', '6.2', '8.0']));
  console.log('EXAMPLE OK: open out/stills/ (the window, the camera, the spotlight, the title and the captions)');
} catch (e) {
  server.close();
  console.log('EXAMPLE FAILED:', String(e.message).slice(-1500));
  process.exit(1);
}

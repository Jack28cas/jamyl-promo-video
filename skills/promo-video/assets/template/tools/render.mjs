// Renders the video and converts it for upload: node tools/render.mjs [name]
//   out/<name>.mp4         the Remotion render (full-range color)
//   out/<name>-web.mp4     converted to standard TV-range BT.709 color, which is what LinkedIn, YouTube and phones expect.
//                          Without this conversion the video looks washed out on some players.
// A render of a minute and a half at 1080p takes 15 to 25 minutes on a laptop. The console shows one progress line
// every 30 seconds and the full log is written to out/render.log, so a terminal with limited output does not break.
import { spawn, spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { ROOT, CONFIG, FFMPEG } from './lib/config.mjs';

const name = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : CONFIG.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const out = path.join(ROOT, 'out');
fs.mkdirSync(out, { recursive: true });
const raw = path.join(out, name + '.mp4');
const web = path.join(out, name + '-web.mp4');
const logFile = path.join(out, 'render.log');
const fd = fs.openSync(logFile, 'w');

const child = spawn(process.execPath, [path.join(ROOT, 'node_modules/@remotion/cli/remotion-cli.js'), 'render', 'src/index.ts', 'Promo', raw,
  '--codec=h264', '--crf=17', '--pixel-format=yuv420p', '--audio-codec=aac', '--audio-bitrate=192k'], { cwd: ROOT, stdio: ['ignore', fd, fd] });
const timer = setInterval(() => {
  const lines = fs.readFileSync(logFile, 'utf8').replace(/\r/g, '\n').split('\n').filter((l) => l.trim());
  console.log(lines[lines.length - 1] || '...');
}, 30000);
const code = await new Promise((resolve) => child.on('exit', resolve));
clearInterval(timer);
if (code !== 0) { console.log('Render failed. See out/render.log'); process.exit(1); }

const r = spawnSync(FFMPEG, ['-y', '-v', 'error', '-i', raw, '-vf', 'scale=in_range=pc:out_range=tv:flags=lanczos,format=yuv420p',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-c:a', 'copy', '-movflags', '+faststart', web], { encoding: 'utf8' });
if (r.status !== 0) { console.log('Color conversion failed:', String(r.stderr).slice(-300)); process.exit(1); }
console.log(`Done: ${path.relative(ROOT, web)} (${(fs.statSync(web).size / 1048576).toFixed(1)} MB)`);

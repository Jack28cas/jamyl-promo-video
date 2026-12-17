// Checks a finished video: decode errors, duration, loudness, true peak and long silences.
//   node tools/verify.mjs [file]      (default: the newest out/*-web.mp4)
// Targets: no decode errors, about -16 LUFS integrated, true peak below -1 dBFS, no silence longer than 1.5 s.
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { ROOT, FFMPEG, durationOf } from './lib/config.mjs';

const out = path.join(ROOT, 'out');
let file = process.argv[2];
if (!file) {
  const candidates = fs.existsSync(out) ? fs.readdirSync(out).filter((f) => f.endsWith('-web.mp4')).map((f) => path.join(out, f)) : [];
  file = candidates.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
}
if (!file) { console.log('No video found. Pass a file path.'); process.exit(1); }

const run = (args) => spawnSync(FFMPEG, ['-hide_banner', '-nostats', ...args], { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });
const decode = run(['-v', 'error', '-i', file, '-f', 'null', '-']);
const errors = String(decode.stderr).split('\n').filter((l) => l.trim()).length;
const loud = String(run(['-i', file, '-af', 'ebur128=peak=true:framelog=quiet,silencedetect=n=-45dB:d=1.5', '-f', 'null', '-']).stderr);
const lufs = /I:\s+(-?[\d.]+) LUFS/.exec(loud.slice(loud.lastIndexOf('Summary')))?.[1];
const peak = /Peak:\s+(-?[\d.]+|-inf) dBFS/.exec(loud.slice(loud.lastIndexOf('Summary')))?.[1];
const silences = [...loud.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]).toFixed(1));

console.log(`file:         ${path.relative(ROOT, file)}`);
console.log(`duration:     ${durationOf(file)?.toFixed(1)} s`);
console.log(`decode:       ${errors === 0 ? 'OK, no errors' : errors + ' error lines'}`);
console.log(`loudness:     ${lufs ?? '?'} LUFS (target about -16)`);
console.log(`true peak:    ${peak ?? '?'} dBFS (keep below -1)`);
console.log(`silences >1.5s: ${silences.length ? 'at ' + silences.join(', ') + ' s' : 'none'}`);

// Two simple sound effects, synthesized with ffmpeg (no download, no license issue):
//   audio/sfx/whoosh.wav  a soft swell for the title transitions
//   audio/sfx/click.wav   a tiny click for button presses
// They are plain on purpose. To use better ones, put files with the same names in audio/sfx/ (check their licenses) and run `npm run prep`.
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { ROOT, FFMPEG } from './lib/config.mjs';

const dir = path.join(ROOT, 'audio', 'sfx');
fs.mkdirSync(dir, { recursive: true });
const make = (file, input, filter) => {
  const r = spawnSync(FFMPEG, ['-y', '-v', 'error', '-f', 'lavfi', '-i', input, '-af', filter, '-ar', '44100', '-ac', '2', path.join(dir, file)], { encoding: 'utf8' });
  if (r.status !== 0) { console.log('ffmpeg failed', file, r.stderr.slice(-300)); process.exit(1); }
  console.log('ok', path.join('audio', 'sfx', file));
};
make('whoosh.wav', 'anoisesrc=d=1.2:c=pink:r=44100:a=0.8', 'highpass=f=350,lowpass=f=6500,afade=t=in:st=0:d=0.5:curve=qsin,afade=t=out:st=0.5:d=0.7:curve=qsin,volume=0.8');
make('click.wav', 'anoisesrc=d=0.06:c=white:r=44100:a=0.7', 'highpass=f=1600,lowpass=f=7000,afade=t=out:st=0.004:d=0.05:curve=exp,volume=0.8');

// Copies the recordings, narration and music into the Remotion project and writes the timing data the montage needs.
//   node tools/prep.mjs [--voice Blondie]
// Run it again after any new recording, new narration or new music.
import fs from 'fs';
import path from 'path';
import { ROOT, CONFIG, arg, durationOf } from './lib/config.mjs';

const pub = path.join(ROOT, 'public');
const data = path.join(ROOT, 'src', 'data');
for (const d of [pub + '/clips', pub + '/voice', pub + '/music', data]) fs.mkdirSync(d, { recursive: true });

const script = JSON.parse(fs.readFileSync(path.join(ROOT, 'narration.json'), 'utf8'));
const voiceName = arg('--voice', CONFIG.voice.name);
const voiceDir = path.join(ROOT, 'audio', 'voice-' + voiceName.toLowerCase());

const voice = {};
for (const s of script.scenes) {
  const src = path.join(voiceDir, s.id + '.mp3');
  if (!fs.existsSync(src)) throw new Error(`Missing narration audio ${path.relative(ROOT, src)}. Run: npm run voice`);
  fs.copyFileSync(src, path.join(pub, 'voice', s.id + '.mp3'));
  voice[s.id] = { seconds: +durationOf(src).toFixed(3), text: s.text };
}
fs.writeFileSync(path.join(data, 'voice.json'), JSON.stringify(voice, null, 2));

const clips = {};
const recDir = path.join(ROOT, 'recordings');
for (const file of fs.existsSync(recDir) ? fs.readdirSync(recDir) : []) {
  if (!file.endsWith('.mp4')) continue;
  const name = file.slice(0, -4);
  const marksFile = path.join(recDir, name + '.marks.json');
  fs.copyFileSync(path.join(recDir, file), path.join(pub, 'clips', file));
  clips[name] = { seconds: +durationOf(path.join(recDir, file)).toFixed(3), marks: fs.existsSync(marksFile) ? JSON.parse(fs.readFileSync(marksFile, 'utf8')).marks : {} };
}
fs.writeFileSync(path.join(data, 'clips.json'), JSON.stringify(clips, null, 2));

const music = [];
const audioDir = path.join(ROOT, 'audio');
for (const file of (fs.existsSync(audioDir) ? fs.readdirSync(audioDir) : []).filter((f) => /^music-.*\.(wav|mp3|m4a)$/.test(f)).sort()) {
  fs.copyFileSync(path.join(audioDir, file), path.join(pub, 'music', file));
  music.push({ file, seconds: +durationOf(path.join(audioDir, file)).toFixed(3) });
}
fs.writeFileSync(path.join(data, 'music.json'), JSON.stringify(music, null, 2));
fs.writeFileSync(path.join(data, 'config.json'), JSON.stringify(CONFIG, null, 2));
// sound effects (optional): audio/sfx/click.wav and audio/sfx/whoosh.wav, made by `npm run sfx` or provided by you
const sfx = { click: false, whoosh: false };
for (const name of Object.keys(sfx)) {
  const src = path.join(ROOT, 'audio', 'sfx', name + '.wav');
  if (fs.existsSync(src)) { fs.mkdirSync(path.join(pub, 'sfx'), { recursive: true }); fs.copyFileSync(src, path.join(pub, 'sfx', name + '.wav')); sfx[name] = true; }
}
fs.writeFileSync(path.join(data, 'sfx.json'), JSON.stringify(sfx));
// captions.json is written by `npm run captions`; make sure the file exists
if (!fs.existsSync(path.join(data, 'captions.json'))) fs.writeFileSync(path.join(data, 'captions.json'), '{}');

console.log('voice used:', voiceName);
console.log('voice:', Object.entries(voice).map(([k, v]) => `${k} ${v.seconds}s`).join(', '));
console.log('clips:', Object.entries(clips).map(([k, v]) => `${k} ${v.seconds}s`).join(', ') || '(none)');
console.log('sfx:', Object.entries(sfx).filter(([, v]) => v).map(([k]) => k).join(', ') || '(none)');
console.log('music:', music.map((m) => `${m.file} ${m.seconds}s`).join(', ') || '(none, the video will have no music)');

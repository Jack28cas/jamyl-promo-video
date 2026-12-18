// Caption cues for short on-screen phrases (optional; turn captions on with "captions.enabled" in promo.config.json).
//   node tools/captions.mjs [--voice Name]     ->  src/data/captions.json  { sceneId: [{ text, start, end }] } (seconds from the start of the audio)
//
// Write the phrases in narration.json, per scene:  "captions": ["Short phrase one,", "short phrase two."]
// Keep each phrase to about 7 words or fewer, in the order they are spoken, covering the whole sentence.
//
// ElevenLabs gives no word timings, so phrases are placed by speech time: the silences of the audio are found with ffmpeg,
// the characters of every phrase are spread over the speaking time (pauses do not count), and each boundary is snapped
// to the nearest pause when one is close. Check the result by looking at stills, and adjust the phrases if a cue is off.
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { ROOT, CONFIG, FFMPEG, arg } from './lib/config.mjs';

const script = JSON.parse(fs.readFileSync(path.join(ROOT, 'narration.json'), 'utf8'));
const voice = arg('--voice', CONFIG.voice.name);
const voiceDir = path.join(ROOT, 'audio', 'voice-' + voice.toLowerCase());
const run = (args) => spawnSync(FFMPEG, ['-hide_banner', '-nostats', ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).stderr;

const out = {};
for (const scene of script.scenes) {
  const list = scene.captions;
  if (!list?.length) continue;
  const file = path.join(voiceDir, scene.id + '.mp3');
  if (!fs.existsSync(file)) { console.log(`${scene.id}: no audio at ${path.relative(ROOT, file)}, run npm run voice first`); process.exit(1); }
  const log = run(['-i', file, '-af', 'silencedetect=n=-34dB:d=0.14', '-f', 'null', '-']);
  const dur = /Duration: (\d+):(\d+):([\d.]+)/.exec(log);
  const total = +dur[1] * 3600 + +dur[2] * 60 + +dur[3];
  // silences, in order; one that never ends lasts until the end of the audio
  const starts = [...log.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Math.max(0, +m[1]));
  const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  const silences = starts.map((s, i) => ({ s, e: ends[i] ?? total }));
  // speaking spans = what is left of the audio once the silences are removed
  const spans = [];
  let cur = 0;
  for (const g of silences) { if (g.s > cur) spans.push([cur, g.s]); cur = Math.max(cur, g.e); }
  if (cur < total) spans.push([cur, total]);
  if (!spans.length) spans.push([0, total]); // all silent (placeholder audio): spread over the whole audio
  const gaps = silences.filter((g) => g.s > 0.3 && g.e < total - 0.05).map((g) => (g.s + g.e) / 2);
  const speech = spans.reduce((n, [a, b]) => n + (b - a), 0);
  const atSpeech = (x) => { let acc = x; for (const [a, b] of spans) { if (acc <= b - a) return a + acc; acc -= b - a; } return spans[spans.length - 1][1]; };
  const chars = list.map((t) => t.length);
  const sum = chars.reduce((a, b) => a + b, 0);
  const bounds = [spans[0][0]];
  let acc = 0;
  for (let i = 0; i < list.length - 1; i++) {
    acc += chars[i];
    let t = atSpeech((acc / sum) * speech);
    const near = [...gaps].sort((a, b) => Math.abs(a - t) - Math.abs(b - t))[0];
    if (near !== undefined && Math.abs(near - t) < 0.8) t = near;
    bounds.push(t);
  }
  bounds.push(spans[spans.length - 1][1]);
  out[scene.id] = list.map((text, i) => ({ text, start: +bounds[i].toFixed(2), end: +bounds[i + 1].toFixed(2) }));
  console.log(`${scene.id}: audio ${total.toFixed(2)}s, speech ${speech.toFixed(2)}s, pauses at ${gaps.map((g) => g.toFixed(2)).join(', ') || 'none'}`);
  for (const c of out[scene.id]) console.log(`   ${c.start.toFixed(2)}-${c.end.toFixed(2)}  ${c.text}`);
}
fs.mkdirSync(path.join(ROOT, 'src', 'data'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'captions.json'), JSON.stringify(out, null, 2));
console.log('wrote src/data/captions.json');

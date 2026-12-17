// Narration through Replicate (ElevenLabs by default), one audio file per scene of narration.json.
//   node tools/voice.mjs [--voice Blondie] [--speed 1.08] [--only s1,s2] [--force]
// Output: audio/voice-<name>/<scene id>.mp3. Existing files are kept unless --force is given.
import fs from 'fs';
import path from 'path';
import { ROOT, CONFIG, arg, flag, durationOf } from './lib/config.mjs';
import { runModel, download } from './lib/replicate.mjs';

const script = JSON.parse(fs.readFileSync(path.join(ROOT, 'narration.json'), 'utf8'));
const v = CONFIG.voice;
const voice = arg('--voice', v.name);
const speed = Number(arg('--speed', v.speed));
const only = arg('--only', '') ? arg('--only', '').split(',') : null;
const outDir = path.join(ROOT, 'audio', 'voice-' + voice.toLowerCase());
fs.mkdirSync(outDir, { recursive: true });

let chars = 0;
const scenes = script.scenes;
for (const [i, scene] of scenes.entries()) {
  if (only && !only.includes(scene.id)) continue;
  const file = path.join(outDir, scene.id + '.mp3');
  if (fs.existsSync(file) && !flag('--force')) { console.log(`${scene.id}: exists (${durationOf(file)?.toFixed(2)} s)`); continue; }
  chars += scene.text.length;
  try {
    // On Replicate the text goes in `prompt`. previous_text / next_text help the voice keep its rhythm between scenes.
    const url = await runModel(v.model, {
      prompt: scene.text, voice, language_code: v.language, speed,
      stability: v.stability, similarity_boost: v.similarityBoost, style: v.style,
      previous_text: scenes[i - 1]?.text ?? '', next_text: scenes[i + 1]?.text ?? '',
    });
    await download(url, file);
  } catch (e) { console.log(`${scene.id}: FAILED - ${e.message}`); process.exit(1); }
  console.log(`${scene.id}: ${durationOf(file)?.toFixed(2)} s (${scene.text.length} characters)`);
}
// Indicative price of elevenlabs/turbo-v2.5 on Replicate when this was written: about 0.05 USD per 1,000 characters. Check the model page.
console.log(`voice=${voice} speed=${speed}  characters generated now: ${chars}  (about ${((chars / 1000) * 0.05).toFixed(3)} USD)`);

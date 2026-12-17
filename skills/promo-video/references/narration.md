# Narration

## Writing the script (`narration.json`)
```json
{ "scenes": [ { "id": "s1-join", "text": "Meet Acme. Joining takes three steps: create your account, choose a plan and step inside." } ] }
```
- One scene per feature. 150 to 300 characters per scene. About 200 words in total for 90 seconds.
- Plain, concrete sentences. Say what the viewer is seeing at that moment: "Post an update, and members react in seconds". Avoid adjectives that sell and nothing else.
- No prices, no promises you cannot show on screen, no claims the product does not back up.
- Names of products and people are read letter by letter by some voices. Test the sample first.
- Keep sentences short enough that the screen can follow. The montage matches picture speed to the voice, not the other way round.
- Use the same `id` in `narration.json` and in `src/story.ts`.

## Voices (ElevenLabs on Replicate, `elevenlabs/turbo-v2.5`)
- `npm run voices` lists the voice names the model accepts. The list is closed and changes over time. Some listed names can still be rejected with a permission error when you use them (this happened with two British voices), so always try a short sample first.
- The text goes in the field `prompt` (not `text`). `previous_text` and `next_text` are sent so the voice keeps its rhythm across scenes.
- `speed` 1.05 to 1.1 sounds natural and keeps the video short. `stability` 0.55 and `style` 0.15 gave a calm, steady read.
- **Voice samples:** `npm run voice -- --voice Jane --only s1-join` writes `audio/voice-jane/s1-join.mp3`. Make two or three samples of the same scene and let the user listen. You cannot judge accent or taste, so say that and wait for the choice.
- Full run: `npm run voice` (existing files are kept, `--force` regenerates). Cost when this was written: about 0.05 USD per 1,000 characters. A 90 second narration is about 0.06 USD.
- To change one scene, edit its text and run `npm run voice -- --only <id> --force`, then `npm run prep` and render again.
- To switch voice later: `npm run voice -- --voice Other` then `npm run prep -- --voice Other`.

## Pronunciation
If a word is read wrongly, respell it in the text (for example "Pree-vay" for a French name) or add punctuation for a pause. Keep the written text and the on-screen words consistent where you can.

## Other speech models
Another model changes the input names. Read its schema first (`modelSchema` in `tools/lib/replicate.mjs`) and adapt `tools/voice.mjs`. Open-source models such as Kokoro can be a fallback if the provider's terms are a problem.

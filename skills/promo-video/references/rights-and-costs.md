# Rights and costs

This is practical guidance, not legal advice. Terms change. Check the model pages before publishing.

## What you are using
| Part | Source | Note |
|---|---|---|
| Picture | Recordings of the user's own product in a demo copy | The user owns it. Make sure no real personal data is visible. |
| Narration | A text-to-speech model on Replicate (default `elevenlabs/turbo-v2.5`) | Commercial rights depend on the model's provider terms. |
| Music | A music model on Replicate (default `google/lyria-2`) | Output may carry an inaudible watermark (SynthID). Follow Google's terms. |
| Software | Remotion, Playwright, ffmpeg | Remotion has its own license: free for individuals and small companies (check the current company-size rules at remotion.dev/license), paid above that. |

## What to tell the user
- Replicate's model pages state that commercial use of generated output is contemplated, and add that Replicate does not guarantee that every use is allowed by the model provider. Read the page of each model you use, and ask the user to confirm that their use (a company promo video) is covered. The statement the authors saw was on the page of `elevenlabs/v3`; check the page of the exact model you run.
- If the terms do not fit, switch the voice to an open-licensed model (for example Kokoro) or the music to a track from a free library with a clear license. The scripts keep audio in `audio/`, so replacing it is a file swap plus `npm run prep`.
- The people, names, companies, QR codes and numbers in the picture are fictitious. Do not present them as real customers. A demo QR code will not scan as valid.
- Do not use someone else's logo, music or footage without permission.

## Costs seen when this was built (Replicate, December 2026; prices change)
- Voice, ElevenLabs turbo-v2.5: about 0.05 USD per 1,000 characters. A 90 second narration costs about 0.06 USD. Samples in two or three voices: a few cents.
- Music, Lyria 2: about 0.06 USD per 30 second clip.
- Whole video, including retries and voice samples: under 0.5 USD.
- Image and AI-video models are optional and cost more. Examples at the time: an image model about 0.02 USD per 2K image, a fast video model about 0.07 USD per second at 480p and 0.15 USD per second at 720p. Always show the user the estimate before running them.
- Failed predictions are usually not billed, but check the account.

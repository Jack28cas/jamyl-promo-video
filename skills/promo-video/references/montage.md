# Montage in Remotion

The montage is code. The files that matter:

| File | What it does |
|---|---|
| `promo.config.json` | Size, fps, window, voice, music and audio settings. |
| `narration.json` | The script, one scene per feature. |
| `src/story.ts` | **The only file you edit for the story**: which parts of which recordings play in each scene, plus optional camera, spotlight, clicks and titles. |
| `src/timeline.ts` | Turns the story into frames. Scene length = the longer of the picture and `delay + voice + tail`. |
| `src/MacWindow.tsx` | The Mac-style window and silver background. |
| `src/Title.tsx` | The short title between scenes. |
| `src/Promo.tsx` | Scenes, voice and music with ducking and looping. |

## `src/story.ts`
```ts
{
  id: 's2-wall', delay: 0.3, tail: 0.35,          // seconds of picture before and after the voice
  segs: [
    { clip: 'wall', from: mk('wall', 'ready'), to: mk('wall', 'typed') - 0.3, rate: 2.8 },                       // fast: waiting
    { clip: 'wall', from: mk('wall', 'typed') - 0.3, to: mk('wall', 'posted') + 0.6, rate: 1.8,
      zoom: { scale: 1.3, ox: 47, oy: 30 } },                                                                     // slower, pushed in
  ],
}
```
- `rate` is playback speed. 1 = real time, 3 = three times faster. Slow where something important happens, fast while moving or waiting.
- `zoom` pushes in slowly towards `(ox, oy)` percent of the frame over the first second. Use it for small details (a typed sentence, a badge), 1.1 to 1.3.
- The picture should land on the moment the narrator names it. Estimate with the voice length: run `npm run timeline`, which prints each scene's picture length and voice length. If picture is shorter than voice, lower the rates or add a segment. If it is much longer, raise the rates.
- The last segment of a scene keeps playing if the scene is longer than the footage, so make sure the recording has some still time at the end.
- Scenes cross-fade over `fadeSeconds` (0.35). The closing fade lasts `outroSeconds`.

## The Mac window
`window.enabled` in `promo.config.json`. The recording is scaled to `window.scale` of the frame width (0.885 leaves a comfortable margin and keeps text readable). The window has a dark title bar with three colored dots, rounded corners and a soft shadow over `window.background`. It fades in at the start and fades out at the end with the last scene still visible. Change the background gradient for another look (a warmer or cooler silver, a brand color).

## Audio
- Voice per scene starts `delay` seconds after the scene starts.
- Music loops with a 2.4 s crossfade, drops to `audio.voiceLevel` (0.17) while the narrator speaks and rises to `audio.openLevel` (0.45) in gaps, fades in at the start and out at the end.
- Without music files the video simply has no music.

## Iterating fast
- `npm run studio` opens Remotion Studio for scrubbing. In a headless agent session use `npm run stills -- 3 6.5 12` (times in seconds) instead, which writes `out/stills/still-<seconds>.png` from a single bundle.
- After any new recording, voice or music: `npm run prep`.
- Check the whole video by stills at the start of each scene (`startFrame` is printed by `npm run timeline`) and in the middle of the fades.

## Camera, spotlight, titles, captions, sound effects
See `motion.md`. They are optional and off unless the story asks for them. An intro or end card with the logo, or a lower-third with a feature name, are not in the template: add them in `src/Promo.tsx` as extra layers above the window only when the user asks, and keep text out of the recordings themselves.

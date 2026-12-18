# Motion: camera, spotlight, titles, captions, sound effects

Optional layer on top of the plain montage. Every item is switched on in `src/story.ts` (per scene) or in `promo.config.json`. Use as little as the story needs. Real footage with a calm camera beats a busy edit.

## What exists

| Feature | Where | What it does |
|---|---|---|
| Camera | `cam` in a scene | Pushes in and moves across the recording to follow the action. Replaces the simple per-piece `zoom`. |
| Spotlight | `spots` in a scene | Dims everything except a circle around a point: a soft "look here". |
| Title | `title` in a scene | A short title before that scene. The window tucks away, the words rise in one by one, the window returns. |
| Captions | `captions` in `narration.json`, `captions.enabled` in the config | Small phrases under the window, one at a time. Off by default. |
| Sound effects | `clicks` in a scene, `sfx` in the config | A click when a button is pressed, a soft whoosh at titles. |

## Style rules (decided by the people who reviewed real results)
- **No boxes, outlines or glow borders around UI elements.** A colored rectangle drawn on the screen looks artificial. Use the camera and the spotlight instead.
- **No decorative lines or shapes under titles.** The words alone. No underline, no bar, no badge.
- **Titles are rare.** One between two scenes that change topic. Not one per scene. Keep them to three to five words.
- **Captions are small and quiet** (about 26 px at 1920 wide, gray, no box), a short phrase at a time, never word by word, never over the interface. Big or fast-changing captions flicker and annoy. Ask first: many videos are better without them.
- **Accent color on a title word** (`titleCard.accentColor`) is off by default. Use it only if the brand needs it.
- **The picture lands on the words.** What the narrator names is on screen while the name is spoken.

## Camera (`cam`)
```ts
cam: [
  { clip: 'ads', at: mk('ads', 'ready'), cx: 960, cy: 540, s: 1 },     // wide at the start
  { clip: 'ads', at: 11.4, cx: 600, cy: 560, s: 1.5 },                 // at 11.4 s of the recording, centered on (600, 560), zoom 1.5
]
```
- Times are **seconds of the recording**, not of the video. The template converts them through each piece's playback speed, so changing a `rate` does not break them.
- `cx, cy` are pixels of the video (1920x1080 by default). `s` is the zoom, 1 to about 1.7. Above that the footage gets soft. The camera never shows beyond the edges of the recording.
- The key is the moment the camera ARRIVES. The camera holds the previous position, then glides over `camera.moveSeconds` (1.1 s) to arrive on time. Give each key a time a little after the cursor reaches the target.
- **Find coordinates by looking.** Make a contact sheet of the recording (see `recording.md`), then read positions off the tiles: with tiles scaled to 640 px wide, multiply tile coordinates by 3. Re-check with stills (`npm run stills -- <seconds>`).
- Typical moves: wide at the start, toward the control the cursor is going to, onto the form being filled, across to the live preview, back to wide for the result.
- Pick the view so the thing the narrator names is inside the frame with some air around it.
- The camera cannot follow the cursor automatically with the current recorder. To get that, log the cursor position while recording and generate the keys from it (future work).

## Spotlight (`spots`)
```ts
spots: [{ clip: 'ads', t0: 7.1, t1: 10.0, x: 579, y: 285, r: 105 }]
```
Fades in at `t0`, out at `t1` (seconds of the recording). Use for the one control that matters in a moment, such as the button the narrator is about to press. Not on every scene.

## Title (`title`)
```ts
{ id: 's7-adwall', title: ['Then', 'it', 'reaches', 'the', 'wall'], ... }
```
The title sits in the gap before the scene (`titleCard.holdSeconds`, 1.8 s). With the window disabled, titles appear over black in white.

## Captions
1. In `narration.json` add `"captions": ["Short phrase one,", "short phrase two."]` to a scene. Phrases are consecutive pieces of the narration text, five to seven words each, split at natural pauses.
2. `npm run captions` finds the pauses of the generated audio and places each phrase (ElevenLabs does not return word timings). It writes `src/data/captions.json`.
3. Set `"captions.enabled": true` in `promo.config.json` and `npm run prep`.
4. Look at stills at several moments. If a cue is off, change where you split the phrases, or move to a speech-to-text model for exact times.
Captions sit on the silver strip under the window (the window moves up a little to make room). Inside the window they cover the interface when the camera zooms in. With `window.enabled: false` they sit at the bottom of the frame with a soft gradient.

## Sound effects
`npm run sfx` synthesizes a plain click and whoosh with ffmpeg (no license issue). They are basic. To use better ones, put files named `click.wav` and `whoosh.wav` in `audio/sfx/` (check their licenses), then `npm run prep`. Clicks play at `clicks: [{ clip, at }]`, the moment the button is pressed. Whoosh plays at each title. Levels: `sfx.clickVolume`, `sfx.whooshVolume`. You cannot hear them as an agent: tell the user so.

## Matching the picture to the voice
After you set cam keys, check the phrases against the picture:
1. `npm run timeline` shows each scene's picture length and voice length.
2. Estimate where each spoken phrase falls (scene start + delay + phrase start from `captions.json`).
3. Look at stills at those times. Adjust `rate` of the pieces so the described action is on screen while it is said. Wait time (loading, typing) is the part to speed up.

## Verify
Before a full render use `npm run stills -- 3 6.5 9 ...` (seconds). Check: the window enters cleanly, each camera position shows what the narrator names, the title is readable, nothing overlaps the captions, the last second is not empty. The agent cannot judge how the motion feels; ask the user to watch a short test render.

# Gotchas (each one cost time once)

## Output and processes
- **Terminal output truncates or hangs.** Long commands and chatty tools can break an agent's terminal. Run long jobs as a background process with output redirected to a file, then read the file. On Windows PowerShell: `Start-Process cmd -ArgumentList '/c','npm run render' -RedirectStandardOutput out.log -RedirectStandardError err.log -PassThru -WindowStyle Hidden`, then `WaitForExit(ms)` or poll. Read logs with a shared-read stream if the writer still has the file open.
- Several tool calls issued in the same turn run in parallel. Do not poll one background job from two calls at once.
- Playwright needs its browser: `npx playwright install chromium` after `npm install` and after every Playwright version bump (error: "Executable doesn't exist").
- Kill stray browser processes after a timeout. A hung recording leaves Chrome running.

## Recording
- A screencast only emits frames when the page changes. A page that sits still produces no frames. That is correct; the last frame is held to the end. (The helper cuts the output with `-t` because the concat demuxer would otherwise hold a long last frame twice.)
- A submit that was never verified: always wait for the success state, then take a still of the last second of the recording.
- Re-recording a scene that creates data needs the data reset first, or the second run shows a different state.
- Hidden prices and banners must be hidden in every scene, not just the first.
- Locale-dependent dates and currency: set `locale` and `timezoneId` in `promo.config.json`.
- Sites with an app shell and animations: wait for `networkidle` (done by `goto`) and then 0.9 s more. Selectors that match several elements need `.first()`, `.nth()` or a narrower role.

## Voice and music on Replicate
- ElevenLabs on Replicate takes the text in `prompt`. Voice names come from a closed list (`npm run voices`). Some names in the list were refused with a permission error when used (Lily, Alice). Test with one scene.
- Music output can be WAV. The scripts and `prep` accept wav, mp3 and m4a.
- Keep the token out of command lines, files and logs. If it appears in output by accident, tell the user so they can rotate it.

## Montage and render
- The Remotion render is full-range color. Convert for upload (done by `npm run render`), or colors look off.
- If the last scene ends with an empty window during the fade, the last scene is shorter than the video. The template extends it under the closing fade; keep that when you change `Promo.tsx`.
- `npm run prep` must be re-run after any change to recordings, narration or music, otherwise Remotion uses old copies in `public/`.
- Windows: paths with square brackets (`[locale]`) need `-LiteralPath` in PowerShell. Editors that preserve CRLF line endings make plain text replacement fail; use a tool that matches exact text.
- Remotion render times are long. Do the layout check with stills before a full render.

## AI video clips (optional extra)
- Some image-to-video models (for example Seedance on Replicate) refuse input images that contain a photorealistic face, with an error naming privacy information or "may contain real person". This applies to generated faces too. Use text-to-video, or images without visible faces (hands, backs, rooms, the interface). Do not try to trick the filter.
- AI video is for atmosphere. Keep the product itself in real recordings. Add any text in Remotion, never inside generated video.
- Start at the lowest resolution and a 5 second clip, and only repeat at higher quality when the motion is right. Turn off generated audio if you add your own voice.

## Motion
- Captions placed inside the window land on top of the interface as soon as the camera zooms in, and the text mixes with the UI. Keep them on the strip under the window.
- Two captions fading at the same time overlap and look garbled. The template fades each phrase out exactly when the next one fades in; keep that if you change the timing.
- Boxes or colored outlines around UI elements and lines under titles were tried and rejected by the reviewers: they look generated. Do not add them back.
- When the picture runs behind the voice (the screen still shows the form being filled while the narrator says the next step), raise the ate of the waiting and typing pieces. Check with stills at the time of each phrase.
- The Remotion Node API (used by 
pm run stills) downloads its own headless Chrome the first time unless CHROME_PATH is set. It is a one-time download of about 130 MB.
- Recording pages that sit still produce few frames, which is fine. Do not set camera keys at times where the recording shows a loading spinner: wait for the content.

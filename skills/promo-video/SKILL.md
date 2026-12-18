---
name: promo-video
description: Make a promo or product-demo video of a real web app. Records the real interface with Playwright (cursor, typing, clicks), adds AI narration and music through Replicate, and assembles it in Remotion, optionally inside a Mac-style window on a light silver background. Use when the user asks for a promo video, product demo, explainer, LinkedIn video or screen-recording montage of their own website or app.
license: MIT
---

# Promo video of a real web product

You produce a 60 to 90 second video that shows the user's real product working: real screens, a visible cursor, real typing and clicks, with an AI voice and background music. Nothing in the picture is invented. Everything is built from recordings of a demo copy of the product.

Pipeline: brief, demo environment, narration, recordings, music, montage, render, verify, deliver.

The working project is the `assets/template/` folder next to this file (in this repository: `skills/promo-video/assets/template`). Copy it into the user's workspace (for example `promo-video/`) and run everything from inside the copy. Never edit the original template.

## Rules that always apply

1. **Never record production or real data.** Use a separate copy of the app with a separate database full of fictitious members (`@example.test` addresses), a demo password, no outgoing email, payments off or in test mode. If you cannot isolate the app, stop and ask. Details: `references/demo-environment.md`.
2. **Never print, log or commit secrets.** The Replicate token lives in `.env` (git-ignored) or in the environment. Do not echo it, do not paste it into commands or files, and tell the user if you ever see it in output.
3. **Ask before spending.** Show an estimate before generating audio or video, and stay under the budget the user gave. Voice and music cost cents. AI video costs more.
4. **No changes to the user's real site, database or production** without explicit permission. All work happens in the copy.
5. **Check every result yourself** before you say it is done: look at contact sheets of each recording, check durations, run `npm run verify`. A scene that records without error can still show the wrong thing (for example a form that was never submitted).
6. **Say what you cannot judge.** You cannot hear audio. Let the user choose voices and approve the sound. Say so.

## Steps

### 0. Set up the project
```
cp -r <this skill>/assets/template promo-video && cd promo-video     # Windows: Copy-Item -Recurse
npm install
npx playwright install chromium
cp .env.example .env                              # then ask the user to put their token in it
npm run example                                   # must print EXAMPLE OK
```
Requirements: Node 20 or newer, `ffmpeg` on PATH (or `FFMPEG` env var), a Replicate account for voice and music. If `npm run example` fails, fix that before anything else.

### 1. Brief
Ask the user once, all questions together (`references/brief.md`): platform and format, length, language and accent of the narrator, what to show and in which order, what must not appear (prices, personal data), brand assets, budget, Mac window or full screen. Write the answers in `docs/brief.md` of the project.

### 2. Demo environment
Build the isolated demo copy and seed it with fictitious data that looks real and varied (`references/demo-environment.md`). Start it on its own port. Put the address in `promo.config.json` (`browser.baseUrl`).

### 3. Narration script and voice
Write `narration.json`: one scene per feature, 150 to 300 characters each, in the order of the story. About 200 words make 90 seconds. Generate a short sample in two or three voices and let the user choose before generating all scenes (`references/narration.md`). Voices are generated per scene, so one scene can be redone cheaply.

### 4. Record
Write one recording script per group of scenes with `tools/rec-lib.mjs`. Each scene sets marks (`ready`, then one per key moment) so the montage can follow the narration. Record one scene at a time with a time limit. Review each result as a contact sheet (`references/recording.md`). Re-record only what is wrong.

### 5. Music
`npm run music`. One 30 second track is enough: the montage loops it with a crossfade and lowers it under the voice. Optional.

### 6. Montage
Edit `src/story.ts` to say, per scene, which parts of which recordings play and how fast, so the picture follows the sentence. Run `npm run prep`, then `npm run timeline` for the total length and `npm run stills -- <seconds>` to look at the layout (`references/montage.md`). For a camera that moves with the action, a spotlight, a short title between scenes, small captions and sound effects, read `references/motion.md`. Use them sparingly and only when they help.

### 7. Render and verify
`npm run render <name>` takes 15 to 25 minutes at 1080p; run it in the background and poll the log (`references/render-and-verify.md`). It writes `out/<name>-web.mp4` with the color range LinkedIn and phones expect. Then `npm run verify`. Look at frames from the start, the middle and the end of the final file.

### 8. Deliver
Tell the user, briefly: the file path and size, length, what each scene shows, the voice used, total spend, and the open rights questions from `references/rights-and-costs.md`. Mention anything fictional in the picture (demo members, demo QR codes).

## Defaults that worked
- 1920x1080, 30 fps, English, one British or neutral voice, slow deliberate cursor.
- No subtitles, no intro, no outro card, no prices. Real footage, voice, quiet music, a short fade out. Add these only if the user asks.
- Never draw boxes, outlines, glow borders or decorative lines on the interface or under titles. They look artificial. Use the camera and the spotlight.
- Scene length follows the narration. Pauses of 0.3 s before and after the voice. Fast playback (2x to 4x) while waiting, normal speed when something important happens.
- Mac-style window at 88.5 percent of the frame width over a light silver gradient.

Known problems and fixes are in `references/gotchas.md`. Read it before you debug anything.

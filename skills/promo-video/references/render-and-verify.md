# Render and verify

## Render
```
npm run render <name>
```
- Writes `out/<name>.mp4` (the Remotion render) and `out/<name>-web.mp4`. **Upload the `-web` file.** It is converted from full range to standard TV range BT.709 color. Without that conversion some players show washed-out or crushed colors.
- A 90 second video at 1080p takes about 15 to 25 minutes on a laptop. Run it as a background process and poll. The command prints one progress line every 30 seconds and writes the full log to `out/render.log`. Do not wait on it with a short timeout.
- Memory or speed: set `RENDER_CONCURRENCY=2` to use less memory.
- The first render downloads Remotion's own Chrome unless `CHROME_PATH` points to one.
- If the render fails, read the end of `out/render.log`. The usual causes are a missing file in `public/` (run `npm run prep`) and a missing mark name in `story.ts`.

## Verify
```
npm run verify              # newest out/*-web.mp4, or pass a path
```
It reports duration, decode errors, integrated loudness, true peak and silences longer than 1.5 seconds. Targets:
- No decode errors.
- About -16 LUFS integrated (a good level for social video). Between -18 and -14 is fine.
- True peak below -1 dBFS.
- No silences longer than 1.5 s inside the video.
- Duration within about 10 percent of what the user asked for. If it is longer than agreed, say so and offer to tighten rates or shorten the script.

Then look at the picture. Extract frames at the start, the middle, each scene change and the last second, and open them:
```
ffmpeg -y -ss 40 -i out/<name>-web.mp4 -frames:v 1 -vf scale=960:-1 out/check-40.png
```
Check: the window, the fade-in and fade-out, no empty or black frames while content should be visible, nothing cut off, no real data.

## Delivery file names
Keep earlier versions (`v1`, `v2`) and give new renders new names, so the user can compare and go back.

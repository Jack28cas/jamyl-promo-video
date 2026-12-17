# Recording the real interface

`tools/rec-lib.mjs` records through the Chrome DevTools screencast. It captures frames at viewport times device scale (1280x720 at 1.5 = 1920x1080) and writes `recordings/<name>.mp4` plus `<name>.marks.json`.

## API
```js
import { startScene, goto, click, type, scrollBy, scrollTo, moveTo, glide, hide, sleep } from './rec-lib.mjs';

const s = await startScene('wall', {
  storage: { 'cookie-notice-dismissed': 'true', theme: 'dark' },      // set before any page script runs
  setup: async (ctx) => { await ctx.request.post(BASE + '/api/login', { data: { email, password } }); },  // sign in
});
const { page } = s;
await goto(page, '/community');
s.mark('ready');                              // every scene starts with 'ready'
await click(page, page.getByPlaceholder('What is on your mind?'));
await type(page, 'Looking for advice on hiring.');
s.mark('typed');
await click(page, page.getByRole('button', { name: 'Post' }));
s.mark('posted');
await sleep(1500);                            // let the result be seen
await s.finish();                             // writes the mp4 and the marks
```
- `click` glides the visible cursor to the element, then presses. A green ripple shows the click.
- `type` types character by character with human jitter.
- `scrollBy(page, dy, ms)` scrolls the page or the inner scrolling area. `scrollTo(page, locator, ms, align)` brings an element to a place in the viewport.
- `hide(page, '.price, .banner')` hides things that must not appear.
- To show another user's side (for example an advertiser's notification) sign in as that user in the same scene: clear cookies and post to the login endpoint again.

## Rules for good recordings
- **Slow and deliberate.** Glide 700 to 1200 ms, type at 35 to 45 ms per character, hold 1 to 2 seconds on results. The montage can speed up boring parts, it cannot slow down a rushed one.
- **Always show the result.** After a submit, wait until the success state is visible (a status badge, a new row) before the scene ends. Wait for the element, not a fixed time: `await page.getByText('Pending').waitFor()`. A recording that ends on a filled but unsent form is a failed recording even though nothing threw an error.
- **Marks.** Set a mark at the start of every moment the narration will refer to. The montage cuts and changes speed at marks, so name them by meaning (`opened`, `sent`, `ad`).
- **One scene per run, with a time limit.** A stuck selector must not hang the session. Run scripts as a child process with a timeout and kill the browser if it expires. Re-record only the scene that failed.
- **Selectors.** Prefer roles, labels and visible text (`getByRole`, `getByPlaceholder`). When the DOM is unfamiliar, write a small probe script that prints what is on the page before writing the scene.
- **State.** If a scene changes data (sends a request, posts), it cannot run twice unchanged. Reset the data it created before a re-record.
- **Clean frame.** No cookie banners, no dev overlays, no spell-check underlines (the library turns spell-check off), no real names.
- Dark and light themes both work. Pick the one that matches the brand and keep it for all scenes.

## Review: contact sheets
Always look at what was recorded. For a clip, make a sheet of frames at fixed intervals:
```
ffmpeg -y -i recordings/wall.mp4 -vf "fps=1/2,scale=640:-1,tile=3x4" -frames:v 1 out/sheet-wall.png
```
Then open the image. Check the first frame, the moment of each mark and the last frame. If you cannot see the image, say so; do not guess.

## Viewport and size
Default viewport 1280x720 at scale 1.5. Pages look right at that size and text stays readable inside the Mac window. For a mobile or vertical video set the viewport to a phone size (for example 430x932) and `width`/`height` of the output to 1080x1920.

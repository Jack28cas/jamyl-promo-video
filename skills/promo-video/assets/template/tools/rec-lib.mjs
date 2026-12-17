// Helpers to record real interactions with a site: a visible cursor, smooth moves, typing and scrolling.
// The picture is captured through the Chrome DevTools screencast and turned into a constant-fps MP4,
// with "marks" (named moments, in seconds) that the montage uses to follow the narration.
import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { spawnSync } from 'child_process';
import { ROOT, CONFIG, FFMPEG } from './lib/config.mjs';

export { ROOT };
export const BASE = process.env.BASE_URL || CONFIG.browser.baseUrl;
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const CURSOR_SCRIPT = () => {
  const install = () => {
    if (document.getElementById('__cur')) return;
    const style = document.createElement('style');
    style.textContent = `
      #__cur{position:fixed;left:0;top:0;width:28px;height:28px;z-index:2147483647;pointer-events:none;transform:translate(-100px,-100px);transition:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.55))}
      .__rip{position:fixed;z-index:2147483646;pointer-events:none;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;border:3px solid #00ff2d;background:rgba(0,255,45,.28);animation:__rip .55s ease-out forwards}
      @keyframes __rip{from{transform:scale(.4);opacity:1}to{transform:scale(3.4);opacity:0}}
      html{scroll-behavior:auto!important}`;
    document.documentElement.appendChild(style);
    const c = document.createElement('div');
    c.id = '__cur';
    c.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28"><path d="M3 2l7.2 18.2 2.4-7.4 7.4-2.4L3 2z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    document.documentElement.appendChild(c);
    document.addEventListener('mousemove', (e) => { c.style.transform = `translate(${e.clientX - 3}px,${e.clientY - 2}px)`; window.__mx = e.clientX; window.__my = e.clientY; }, true);
    document.addEventListener('mousedown', (e) => {
      const r = document.createElement('div');
      r.className = '__rip'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
      document.documentElement.appendChild(r); setTimeout(() => r.remove(), 700);
    }, true);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install); else install();
};

/**
 * Opens a recorded browser session and returns a scene object: { page, ctx, browser, mark(label), finish() }.
 *   storage: key/value pairs written to localStorage before any page script runs (dismiss cookie banners, set a theme...)
 *   setup:   async (ctx) => {} to sign in (for example by posting to the site's login endpoint with ctx.request)
 * Always use demo accounts and demo data, never real customers.
 */
export async function startScene(name, { storage = {}, setup } = {}) {
  const { viewport, deviceScaleFactor, locale, timezoneId } = CONFIG.browser;
  const framesDir = path.join(ROOT, 'recordings', 'raw', name);
  fs.rmSync(framesDir, { recursive: true, force: true });
  fs.mkdirSync(framesDir, { recursive: true });
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  const ctx = await browser.newContext({ viewport, deviceScaleFactor, timezoneId, locale });
  await ctx.addInitScript((entries) => { try { for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, v); } catch { /* storage not available */ } }, storage);
  await ctx.addInitScript(CURSOR_SCRIPT);
  // no red spell-check underlines while typing
  await ctx.addInitScript(() => { document.addEventListener('focusin', (e) => { if (e.target && 'spellcheck' in e.target) e.target.spellcheck = false; }, true); });
  if (setup) await setup(ctx);
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  let counter = 0;
  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    const file = `f${String(++counter).padStart(6, '0')}.jpg`;
    fs.writeFileSync(path.join(framesDir, file), Buffer.from(data, 'base64'));
    frames.push({ file, t: metadata.timestamp });
    try { await cdp.send('Page.screencastFrameAck', { sessionId }); } catch { /* closing */ }
  });
  const startedAt = Date.now() / 1000;
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: Math.round(viewport.width * deviceScaleFactor), maxHeight: Math.round(viewport.height * deviceScaleFactor), everyNthFrame: 1 });
  const marks = {};
  return {
    name, page, ctx, browser, marks,
    mark(label) { marks[label] = +(Date.now() / 1000 - startedAt).toFixed(2); console.log(`  [${name}] ${label} @ ${marks[label]}s`); },
    async finish() {
      await page.waitForTimeout(400);
      const endedAt = Date.now() / 1000;
      await cdp.send('Page.stopScreencast');
      await browser.close();
      if (frames.length === 0) throw new Error('no frames captured');
      // each frame lasts until the next one; the first starts at 0 and the last lasts until the end
      const lines = [];
      frames.forEach((fr, i) => {
        const from = i === 0 ? startedAt : fr.t;
        const to = i + 1 < frames.length ? frames[i + 1].t : endedAt;
        lines.push(`file '${fr.file}'`, `duration ${Math.max(0.001, to - from).toFixed(4)}`);
      });
      // The concat demuxer ignores the duration of the last entry, so the last frame is listed twice. That repeat is held as
      // long as the frame before it (a page that sits still would be held twice), so the output is cut with -t below.
      lines.push(`file '${frames[frames.length - 1].file}'`);
      fs.writeFileSync(path.join(framesDir, 'list.txt'), lines.join('\n'));
      const out = path.join(ROOT, 'recordings', name + '.mp4');
      const r = spawnSync(FFMPEG, ['-hide_banner', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(framesDir, 'list.txt'),
        '-vf', `fps=${CONFIG.fps},scale=${CONFIG.width}:${CONFIG.height}:flags=lanczos,format=yuv420p`,
        '-t', (endedAt - startedAt).toFixed(3), '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-movflags', '+faststart', out], { encoding: 'utf8' });
      if (r.status !== 0) throw new Error('ffmpeg failed: ' + String(r.stderr).slice(-300));
      const seconds = +(endedAt - startedAt).toFixed(2);
      fs.writeFileSync(path.join(ROOT, 'recordings', name + '.marks.json'), JSON.stringify({ marks, seconds, frames: frames.length }, null, 2));
      fs.rmSync(framesDir, { recursive: true, force: true });
      console.log(`  [${name}] saved recordings/${name}.mp4  ${seconds}s, ${frames.length} captured frames, ${Object.keys(marks).length} marks`);
    },
  };
}

export async function glide(page, x, y, ms = 700) {
  const from = await page.evaluate(() => ({ x: window.__mx ?? 1100, y: window.__my ?? 640 }));
  const steps = Math.max(8, Math.round(ms / 16));
  for (let i = 1; i <= steps; i++) {
    const e = ease(i / steps);
    await page.mouse.move(from.x + (x - from.x) * e, from.y + (y - from.y) * e);
    await sleep(ms / steps);
  }
}

export async function centerOf(locator) {
  await locator.waitFor({ state: 'visible', timeout: 15000 });
  const box = await locator.boundingBox();
  if (!box) throw new Error('element has no box');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, box };
}

export async function moveTo(page, locator, ms = 700, dx = 0, dy = 0) {
  const c = await centerOf(locator);
  await glide(page, c.x + dx, c.y + dy, ms);
}

export async function click(page, locator, { ms = 700, pause = 180 } = {}) {
  await moveTo(page, locator, ms);
  await sleep(pause);
  await page.mouse.down();
  await sleep(70);
  await page.mouse.up();
}

export async function type(page, text, delay = 42) {
  for (const ch of text) { await page.keyboard.type(ch); await sleep(delay + Math.random() * 18); }
}

/** Smooth scroll of whatever scrolls in this page (the window or an inner scrolling area). */
export async function scrollBy(page, dy, ms = 1800) {
  await page.evaluate(async ([dy, ms]) => {
    const candidates = [document.scrollingElement, ...document.querySelectorAll('main, [class*="overflow-y"], div')].filter(Boolean);
    const target = candidates.find((el) => el.scrollHeight - el.clientHeight > 40 && (el === document.scrollingElement || /(auto|scroll)/.test(getComputedStyle(el).overflowY))) || document.scrollingElement;
    const start = target.scrollTop; const t0 = performance.now();
    const e = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    await new Promise((resolve) => { const tick = (now) => { const p = Math.min(1, (now - t0) / ms); target.scrollTop = start + dy * e(p); p < 1 ? requestAnimationFrame(tick) : resolve(); }; requestAnimationFrame(tick); });
  }, [dy, ms]);
}

/** Scrolls an element to a position of the viewport (0 = top, 1 = bottom) so the camera can see it. */
export async function scrollTo(page, locator, ms = 1500, align = 0.5) {
  await locator.waitFor({ state: 'visible', timeout: 15000 });
  const box = await locator.boundingBox();
  const vh = CONFIG.browser.viewport.height;
  await scrollBy(page, box.y + box.height / 2 - vh * align, ms);
}

export async function goto(page, p) {
  await page.goto(p.startsWith('http') ? p : BASE + p, { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForTimeout(900);
}

/** Hides parts of the page that should not appear in the video (prices, banners...) with a CSS selector. */
export async function hide(page, cssSelector) {
  await page.addStyleTag({ content: `${cssSelector}{display:none !important}` });
}

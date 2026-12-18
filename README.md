# jamyl-promo-video

An agent skill and a ready project that make a **promo video of your real web app**: real screen recordings with a visible cursor, real typing and clicks, an AI narrator and background music from [Replicate](https://replicate.com), assembled in [Remotion](https://www.remotion.dev), optionally inside a **Mac-style window on a light silver background**.

You ask your AI coding agent for the video. The agent follows `skills/promo-video/SKILL.md`: it asks you a short brief, builds an isolated demo copy of your app with fictitious data, records the scenes, writes the narration, generates voice and music, edits, renders and checks the result.

Nothing in the picture is invented. It is your product, working.

```
brief -> demo copy + fake data -> narration -> recordings -> music -> montage -> render -> verify
```

## What you get
- A 60 to 90 second 1080p video, ready for LinkedIn, your site or YouTube (color range converted for upload).
- Scene-by-scene control: the picture speed follows the narrator, with slow-downs where it matters.
- Optional motion: a camera that moves with the action, a soft spotlight, a short title between scenes, small captions and sound effects (see [motion](skills/promo-video/references/motion.md)). No boxes or decorative lines: they look artificial.
- A cheap pipeline. Voice and music for a 90 second video cost cents on Replicate (see [costs](skills/promo-video/references/rights-and-costs.md)).
- Everything is plain files: edit `narration.json` and `src/story.ts`, run two commands, render again.

## Quick start (by hand)
Requirements: Node 20+, [ffmpeg](https://ffmpeg.org) on your PATH, a Replicate account.

```bash
cp -r skills/promo-video/assets/template promo-video
cd promo-video
npm install
npx playwright install chromium
cp .env.example .env        # put REPLICATE_API_TOKEN=... in .env
npm run example             # records a tiny page and renders stills with the motion features: must print EXAMPLE OK
```
Then: write `narration.json`, write your recording scripts with `tools/rec-lib.mjs`, `npm run voice`, `npm run music`, edit `src/story.ts`, `npm run prep`, `npm run render my-video`, `npm run verify`.

Doing it with an agent is easier: it handles the demo data, the recording scripts and the checks. See below.

## Use it with your AI agent
The skill is a folder: `skills/promo-video/` (a `SKILL.md`, `references/` and the project in `assets/template/`).

| Agent | Install |
|---|---|
| **Kiro** | Copy the folder to `.kiro/skills/promo-video/` in your workspace, or to `~/.kiro/skills/promo-video/` for all projects. Then ask for the video, or type `/promo-video`. |
| **Claude Code** | Copy it to `.claude/skills/promo-video/` (project) or `~/.claude/skills/promo-video/` (user). |
| **Cursor, Codex, others** | Copy the folder anywhere in your workspace and tell the agent: "Read `skills/promo-video/SKILL.md` and follow it." `AGENTS.md` at the root of this repository does the same for tools that read it. |

Then say something like:

> Make a 90 second promo video of my app, narrated in English, in a Mac window on a silver background. Show sign up, the dashboard and the invite flow. No prices.

The agent will ask for the details it needs, and for your Replicate token (in `.env`, never in chat).

## Safety by design
- The agent records a **demo copy** with a **separate database** of fictitious users. Seed scripts refuse to run on a database whose name does not contain `demo`.
- Email, payments and webhooks are off in the copy.
- The token is read from `.env` or the environment and is never printed.
- It asks you before spending, and shows an estimate first.

## What is in the box
```
skills/promo-video/
  SKILL.md                 the workflow the agent follows
  references/              brief, demo environment, recording, narration, montage, render, rights and costs, gotchas
  assets/template/         the Remotion + Playwright project
    promo.config.json      size, window, voice, music, audio levels
    narration.json         the script, one scene per feature
    src/story.ts           which parts of which recordings play in each scene
    src/MacWindow.tsx      the Mac-style window and silver background
    src/Title.tsx          the short title between scenes
    tools/                 rec-lib (recording), voice, music, sfx, captions, prep, render, verify, stills, timeline
    example/               a tiny page and a smoke test that needs no account
```

## Limits (version 0.1)
- Tested with a Next.js app on Windows, with ElevenLabs `turbo-v2.5` (voice) and Google Lyria 2 (music) on Replicate. Other stacks work if the agent can run the app locally and sign in with a demo user.
- Horizontal 16:9 is the tested format. Vertical video (reels) needs a phone viewport and no window; the settings exist in `promo.config.json` but are not yet tested.
- No subtitles, intro or end card by default. Small captions are built in and optional (`captions.enabled`); an intro or end card can be added in `src/Promo.tsx`.
- The camera moves between keys that you set (found by looking at stills). It does not follow the cursor automatically yet.
- The built-in sound effects are plain, made with ffmpeg. Use your own files for better ones.
- The narrator and music models have their own terms. Read [rights and costs](skills/promo-video/references/rights-and-costs.md) before you publish.
- Rendering is slow (15 to 25 minutes for 90 seconds on a laptop).
- You, not the agent, must listen to the voice and approve it.

## License
MIT for the code and documents in this repository. The generated voice, music and any video you make with it follow the terms of the services and models you use. Remotion has its own license; check it for your company size.

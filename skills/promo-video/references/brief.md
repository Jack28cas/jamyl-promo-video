# Brief: what to ask the user

Ask everything in one message and propose a default for each item, so the user can answer "yes" to most of it.

1. **Platform and format.** LinkedIn, website, YouTube, ads? Default: horizontal 16:9, 1920x1080. (Vertical 9:16 reels need a different recording viewport and no Mac window: set `width`, `height`, `browser.viewport` and `window.enabled` in `promo.config.json`.)
2. **Length.** Default 60 to 90 seconds. Short is not always better: if the product has many features, 90 seconds is normal.
3. **Narrator.** Language, accent, male or female, tone. Default: English, one warm professional voice. The user picks from short samples.
4. **What to show, in order.** A list of features, each one a scene. Ask for the main path first (sign up, main screen) and the features that sell the product. Each scene should show one thing happening, not a tour.
5. **What must not appear.** Prices and plans, real names, emails, internal tools, error states, other brands.
6. **Brand.** Logo file (a transparent PNG at least 600 px wide, or an SVG), colors, tagline. By default the video has no intro and no outro card. Ask if they want one.
7. **Window style.** Mac-style window on a light silver background (default), or full screen.
8. **Subtitles.** Default none. Ask if the video will be watched without sound (social feeds); if yes, add short captions in Remotion, not baked into recordings.
9. **Music.** Instrumental, quiet, steady. Style words if they have a preference.
10. **Budget.** A cap for Replicate. A 90 second video with voice and music costs well under 1 USD including retries.
11. **Rights.** Ask who will publish the video and whether commercial use must be confirmed for the voice and music models (see `rights-and-costs.md`).

Save the answers in `docs/brief.md` and refer to them when something is ambiguous later.

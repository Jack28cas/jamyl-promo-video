# Instructions for AI coding agents

If the user asks for a promo video, product demo, explainer or LinkedIn video of a web app, read and follow `skills/promo-video/SKILL.md`. It contains the workflow, the safety rules and the project template (`skills/promo-video/assets/template/`).

Short version of the rules:
- Record only a demo copy of the app with a separate database and fictitious data. Never production, never real customers.
- Never print or commit secrets. The Replicate token lives in `.env`.
- Ask before spending and show an estimate.
- Check the results yourself (contact sheets, `npm run verify`). Say what you cannot judge, such as how a voice sounds.

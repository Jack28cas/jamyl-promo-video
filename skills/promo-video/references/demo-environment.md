# Demo environment

The video is recorded on a **copy** of the product that nobody can confuse with production.

## Rules
- Separate database. Name it with `demo` in it (for example `myapp_demo`). Any seed script must refuse to run unless the connection string contains `demo`. Copy this guard:
  ```js
  if (!/demo/i.test(new URL(process.env.DATABASE_URL).pathname)) throw new Error('Refusing to seed a database that is not a demo one');
  ```
- Separate copy of the code on its own port (for example 3110) with its own `.env`. Do not reuse the real `.env`.
- No side effects: leave SMTP or email provider variables empty so no emails are sent, disable webhooks and analytics, keep payments off or in test mode, and make sure uploads go to a local folder.
- Fictitious people only: `@example.test` or `@example.com` addresses, invented names and companies, a documented demo password. Do not use photos of real people. Generated or neutral avatars are fine.
- Never run migrations or seeds against the real database "just to see". If the product's migration history cannot build an empty database, use the ORM's schema push (`prisma db push`, `rails db:schema:load`, and so on) on the demo database only.
- Do not commit the demo credentials to a public repository.

## How to build it (any stack)
1. Ask where the app lives and how it starts (`package.json` scripts, Docker, README). Read how it connects to its database.
2. Create the demo database and load the schema.
3. Write a seed script that creates what the story needs and nothing else: one main demo user who "records" the video, 5 to 10 other members with varied roles and companies, a few posts, comments, events, messages, notifications and whatever the features need to look alive. Dates should look current.
4. Start the app from the copy, on the demo port. Check it in a normal browser.
5. Write down the demo address, the demo user and how to start and stop it in `docs/demo.md`.

## Look at the data as a viewer will
The recording shows names, avatars, text and numbers. Make them believable: no "test test", no lorem ipsum, no repeated names. Hide what you cannot seed away (prices, real contact data) with `hide(page, 'css selector')` from `rec-lib.mjs` during recording.

## Tear down
When the video is done, stop the demo app and ask the user whether to keep or drop the demo database. Do not delete it unasked.

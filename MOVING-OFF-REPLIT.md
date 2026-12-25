# Moving BuiltEthiopia from Replit to Render

The Replit site stays up until step 5, so visitors see no gap. Don't cancel
Replit or delete the project before step 6: it may own the database and login.

Type passwords and keys straight into Render. Don't put them in this repo, in
chat or in email.

## 1. Find out who owns the database

Sign in at neon.tech.

- **The BuiltEthiopia database is listed:** it is yours. Reset its password and
  use the new connection link in step 3. Update the link in Replit too, or the
  current site loses its data.
- **It is not listed:** Replit most likely manages it. Create a free Neon
  project in AWS US East (N. Virginia), then copy the data across before step 3.
  Changes made on the old site after the copy will not carry over.

## 2. Set up the other accounts

| Service | Needed for | Without it |
|---|---|---|
| Clerk | Signing in to `/admin` | The public site works; nobody can sign in |
| OpenAI | Fantoli and the opportunity analyser | The site works; those two say they are unavailable |
| Resend | Emails from the contact form | The contact form shows an error |

Clerk live keys only work on the real domain. On the temporary Render address,
use the test keys (`pk_test_…`, `sk_test_…`) or leave both blank.

## 3. Create the Render service

In Render choose **New → Blueprint**, pick this repository and its branch, and
Render reads `render.yaml`. It asks for:

| Setting | Value |
|---|---|
| `DATABASE_URL` | The connection link from step 1 |
| `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | From Clerk |
| `OPENAI_API_KEY` | From OpenAI. Set a monthly spending limit there first |
| `RESEND_API_KEY` | From Resend |
| `RESEND_FROM_EMAIL` | A sender on a domain verified in Resend |
| `RESEND_TO_EMAIL` | Where contact messages should arrive |

Changing `CLERK_PUBLISHABLE_KEY` needs a new build, because the website includes
it when it is built.

## 4. Test on the temporary address

The test site uses whichever database you connected. If that is the live one,
forms, chat messages and admin edits made while testing are real.

- Home, Projects, Map and a project page load, including after a refresh.
- `/projects/14` shows "South Ethiopia, Central Ethiopia and Gambella".
- Form limit: seven empty posts to `/api/submissions` within ten minutes should
  return 400 five times, then 429. Empty forms are rejected and save nothing.

## 5. Switch the domain

Sign-in can stay on the Clerk test keys during the switch. They work on any
address; only the "Development mode" label shows. See step 6 for the live keys.

1. Merge `move-to-render` into `main`, and point the Render Blueprint at `main`.
2. Compare the databases from `lib/db`, and copy over anything added to the old one:
   `node --env-file=../../.env --env-file=../../new-database/.env copy-database.mjs verify`
   `crm_users` will differ, because the new database has your new admin login.
3. In Render, add `builtethiopia.com`. Render adds `www` as a redirect to it.
4. In Namecheap, change only the website records for `@` and `www` to the values
   Render shows. Leave every other record alone: they run your email and sign-in.
   Records on 25 December 2026, before the switch (5 minute TTL):
   - A record, `@`, `34.111.179.208`
   - A record, `www`, `34.111.179.208`
5. Wait for Render to issue the certificate, then repeat the checks in step 4.

To undo the switch, put those two records back. Keep Replit published until then.

## 6. Move sign-in to the Clerk live keys

Replit's own Clerk workspace most likely holds `builtethiopia.com`; if so, only it can
release it. Ask Replit Support to release it. Don't delete the Replit-managed
sign-in app to force it: others have found the domain stayed locked afterwards.

Once released: create the production instance in Clerk, add the DNS records it
asks for, put the live keys in Render, and rebuild. Google sign-in then needs your
own Google credentials; email sign-in doesn't. Live accounts start fresh, so sign
up again and set the new `crm_users` row to `admin`.

## 7. Shut down Replit

Wait about a week without problems, and until Replit has released the domain.
Before cancelling, check that the database is in your own Neon account and that
you can sign in to `/admin`.

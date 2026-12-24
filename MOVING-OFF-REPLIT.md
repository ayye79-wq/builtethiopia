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
- Visitor addresses: the AI and form limits count per visitor. In Render's logs
  or with a test, confirm two different networks are counted separately. If
  they are not, raise `TRUST_PROXY_HOPS` by one and test again.

## 5. Switch the domain

1. In Render, add `builtethiopia.com` and `www.builtethiopia.com`.
2. In Namecheap, change only the website records for `@` and `www` to the ones
   Render shows. Leave the MX and TXT records alone: they run your email.
3. Switch to the Clerk live keys, add the DNS records Clerk asks for, and
   redeploy. If Clerk says the domain is taken, the Replit-managed login still
   holds it and has to release it first.
4. Sign in at `/admin`. A new Clerk account gets a new user ID, so you will show
   as "pending" until your row in `crm_users` is set to `admin`.

To undo the switch, put the old Namecheap records back. Write them down first.

## 6. Shut down Replit

Wait about a week without problems. Before cancelling, check that the database
is in your own Neon account and that you can sign in to `/admin`.

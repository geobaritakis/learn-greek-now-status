# learn-greek-now-status

The site-down alarm for the Greek lesson board. Every 15 minutes a GitHub workflow checks that the live site, its server and its database answer. If one doesn't, twice in a row a minute apart, the run fails and GitHub emails the owner.

It is a separate, public repository because public repositories run GitHub's workflows for free, and a check every 15 minutes would use more than the free minutes of a private one. Nothing here is secret: the site's address and the database's public key are in every visitor's browser.

## Setting it up (once)

1. Create an empty public repository named `learn-greek-now-status` on the owner's account.
2. Copy this folder's files into it (`check.mjs` is a copy of the app's `scripts/health.mjs`).
3. In the repository's Settings, Secrets and variables, Actions, Variables, add:
   - `SITE`: `https://app.learn-greek-now.com`
   - `DATABASE`: the `VITE_SUPABASE_URL` in the app's `.env.production`
   - `DATABASE_KEY`: the `VITE_SUPABASE_KEY` in the same file
4. In the owner's GitHub Settings, Notifications, Actions: "Only notify for failed workflows" by email.
5. In Actions, run "Is the site up?" once by hand to see it pass.

## When the email comes

Open the failed run: its last line says which of the three didn't answer. The Supabase and Cloudflare status pages say whether it is on their side.

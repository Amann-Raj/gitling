# Gitling

Interactive prelaunch site built with Next.js, React, TypeScript and Tailwind. The demo simulates repository activity locally. No GitHub credentials are needed.

## Run locally

Use Node 24 and npm. From this directory run the following in PowerShell.

    npm.cmd ci
    npm.cmd run dev -- --hostname 127.0.0.1

Open http://127.0.0.1:3000. For a production preview run npm.cmd run build followed by npm.cmd run start -- --hostname 127.0.0.1.

Without cloud configuration each signup creates one JSON file in .waitlist. Treat that folder as private. New records contain only the lowercased email, original companion name and signup time. An existing email keeps its original record. The custom nickname and animation settings last for the current page session only.

## Live waitlist total

GET /api/waitlist returns only the number of unique signups. It counts the committed JSON records in the active waitlist directory or requests an exact count from Supabase with a HEAD request. No schema change is needed. The counter refreshes immediately after joining, on returning to the tab and every 10 seconds while visible. If the count is unavailable the page hides it and retries. Run `npm.cmd test` on Node 24 to check local storage, the PostgreSQL migration and simulated Supabase and Resend requests. Tests use an isolated database and send no email.

## Adoption cards

Both forms open the card gallery after the waitlist accepts a signup. The selected companion opens first. Each successful response issues a random 12-character serial shared by the three designs. It is purely decorative and has no effect on waitlist position.

The browser keeps the card receipt, including the pet nicknames, selected companion, personality and serial, in session storage. Use My cards to reopen it in the same tab. Download the PNG before closing the tab. Card images are drawn in the browser at 1080 × 1350. They include the chosen pet nickname, so avoid using private details there. The signup email is never passed to the card renderer.

On browsers with Web Share file support, Share opens the system share sheet with the PNG and a plain caption. Some destinations accept only the image. Other browsers offer a caption and a link to compose a post on X. Attach the downloaded PNG manually there.

## Publish without a custom domain

With the Supabase setup complete, the waitlist can run on a [Vercel project URL](https://vercel.com/docs/domains/working-with-domains). No changes to an existing Gitling database are needed. For a new database, run [supabase.sql](supabase.sql) first.

1. Extract the source ZIP. The project root contains `package.json`. Import that folder as a Next.js project from a private Git repository in [Vercel](https://vercel.com/new). Keep `.env.local` and `.waitlist` out of the repository.
2. Add only these server environment variables to Production. Set `WAITLIST_MODE` to `production`. Copy `SUPABASE_URL` and `SUPABASE_SECRET_KEY` from the local server configuration into Vercel. Mark the secret key as sensitive. Keep previews separate from the live signup list.
3. Leave Resend settings and `CRON_SECRET` unset. Skip the scheduler. Deploy and open the assigned `.vercel.app` URL. Check `/api/waitlist` against the existing count. Reuse your own enrolled address to test the adoption card without adding a signup.
4. Before public promotion, set up a traffic limit and publish a privacy contact and retention policy.

Signup-only mode saves the original pet and email, updates the count and opens adoption cards. It releases the new signup's welcome reservation. The retry worker stays idle. If a database interruption prevents reservation cleanup, review any rows with a pending `welcome_next_at` before enabling live delivery. Switching on email later does not automatically send launch announcements.

For local testing, the [Resend test sender](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain) keeps welcome emails off by default. To test a first signup with that sender, set `WAITLIST_TEST_EMAIL` to your Resend account email in `.env.local` and restart. Duplicate signups never send a second welcome.

## Production setup with automatic welcome emails

1. In the intended [Supabase project](https://supabase.com/dashboard), run [supabase.sql](supabase.sql) in the SQL editor, including when upgrading. This installs the private signup table, delivery state, rate limits and service-only database functions. The script can run again without removing signups. Existing rows receive no automated welcome. Local files stay on this machine and are never uploaded automatically.
2. In [Resend Domains](https://resend.com/domains), verify the sending domain and add its DNS records. Create a [sending-only API key](https://resend.com/api-keys) restricted to that domain. Choose a monitored sender such as `Gitling <hello@your-domain.example>` using your own verified domain.
3. Use [.env.example](.env.example) as a template for your hosting provider’s server secrets. For local cloud testing use a private `.env.local` in this directory. Never commit it, share it in chat or use a NEXT_PUBLIC_ prefix. Leave cloud variables unset for a local-only preview with email disabled.
4. Run `npm.cmd run check:waitlist` with the production environment loaded. It checks the settings and queries Supabase column metadata and count without sending emails or creating rows. It cannot verify sender DNS or Resend acceptance. Run `npm.cmd run build` and deploy this directory as a Node.js Next.js app.
5. Schedule the retry endpoint below. Protect the public signup endpoint with a host-level traffic limit. Publish a privacy contact and retention policy before launch.
6. Verify a new signup in a separate staging project with the [Resend test address](https://resend.com/docs/dashboard/emails/send-test-emails) `delivered@resend.dev`. Check the Supabase row and Resend dashboard. Submitting the same email again should leave the count and number of welcome messages unchanged. For an inbox check use a mailbox you control.

### Server settings

| Variable | Purpose |
| --- | --- |
| WAITLIST_MODE | Use `production` on your host to prevent local file fallback. |
| SUPABASE_URL | HTTPS project URL, without /rest/v1. |
| SUPABASE_SECRET_KEY | [Server secret key](https://supabase.com/docs/guides/getting-started/api-keys). For a legacy project set SUPABASE_SERVICE_ROLE_KEY instead. |
| RESEND_API_KEY | Resend sending key for email delivery. Leave both Resend settings empty for signup-only mode. |
| WAITLIST_FROM | Sender on the verified domain for live email. |
| WAITLIST_TEST_EMAIL | Optional recipient for the resend.dev sender only. |
| CRON_SECRET | For retries with a verified sender, generate a separate random secret of at least 32 characters. |
| WAITLIST_IP_HEADER | Outside Vercel, only specify the client IP header if a trusted proxy overwrites it. Without one, enforce rate limits at the host. |

On Vercel the server reads x-vercel-forwarded-for. With a trusted IP header, the database enforces 10 attempts per ten-minute window per hashed IP. It cleans up expired buckets on subsequent signup requests. No raw IP is written by the app. A hidden form field and a 2 KB request limit provide additional filtering.

### Email delivery and retries

The first signup transaction reserves the welcome email. The app sends it immediately through Resend. The personalized email uses the original pet choice, an embedded PNG and a text alternative. The custom nickname stays in the browser. The public API returns a decorative serial and never returns delivery details. A provider failure leaves the signup saved.

For automatic recovery, enable Supabase Cron and pg_net. In Supabase Vault create `gitling_site_url` with the canonical HTTPS origin of your deployed site and `gitling_cron_secret` matching CRON_SECRET. Run [schedule.sql](schedule.sql) after the deployment is available. It [schedules a request](https://supabase.com/docs/guides/functions/schedule-functions) every five minutes when there is pending work. Alternatively configure a trusted scheduler to POST an empty JSON object to `/api/waitlist/retry` every five minutes with the Authorization header set to Bearer followed by a space and CRON_SECRET. Use one scheduler.

Each run claims at most five messages. The database allows six attempts including the original. A stable [Resend idempotency key](https://resend.com/docs/dashboard/emails/idempotency-keys) and a 23-hour retry cutoff protect against duplicate sends. Check welcome_error and welcome_next_at for pending jobs. A populated welcome_accepted_at indicates that Resend accepted the message. Use resend_id to check actual delivery or bounces in Resend. Review unresolved failures with this aggregate query.

```sql
select welcome_error, count(*) as needing_review
from public.waitlist
where welcome_id is not null and welcome_accepted_at is null
  and welcome_next_at is null
group by welcome_error;
```

## Artwork

Edit app/pet.tsx for the three SVG pets and app/style.css for animations. Rebuild the meadow, cabin scenes and bamboo grove from their seeded pixel drawings with npm.cmd run art. The GitHub symbol identifies the simulated repository. Gitling is independent of GitHub.

# Release checks

Run from `Maklach/`: `pnpm install --frozen-lockfile`, `pnpm prisma generate`, `pnpm typecheck`, `pnpm test`, and `pnpm build`. From the root, run `python3 scripts/check-secrets.py` and `git diff --check`.

Before deploying, rotate previously committed credentials as described in [credential incident response](credential-incident.md). Set a fresh session secret and external HTTPS URLs, configure provider callbacks, back up the database, and apply `pnpm prisma migrate deploy`. Never run `prisma db push` against an existing production database as a substitute for migrations.

Smoke-test a fresh signup, login, assistant creation, document upload, browser microphone permission denial and success, incoming and outbound phone calls, call-history ownership, and a Stripe test checkout with a repeated webhook delivery. Verify on desktop and mobile and with keyboard navigation. These require actual provider accounts and browser/platform checks; unit tests do not establish provider compatibility.

## Known limitations

- Campaign execution runs inside a server action. It is not a durable background worker; process restarts or request timeouts can interrupt it. Scheduling, retry, and daily-limit fields are not a reliable job scheduler. Do not promise unattended production campaigns.
- Browser-call duration is reported by the browser. Credit balances are application accounting, not a hardened usage-metering system. Server-side provider reconciliation is required before commercial metered usage.
- Phone credentials are stored in PostgreSQL and returned to the account owner’s number-management UI. Protect database backups and restrict deployment access; this is not end-to-end encrypted storage.
- Call transcripts and uploaded document text are sensitive application data. Establish retention, deletion, and access policies before using real customer data.
- Pricing represents one-time credit packages. The app does not implement the former landing page’s subscription limits, priority support, custom fine-tuning, or uptime promises.
- Google OAuth account linking uses Auth.js defaults. An existing email/password account is not automatically linked solely by a matching email.
- The old migration archive is not deployed. Validate the active migration chain against both a new PostgreSQL database and a backed-up existing database before deployment.
- Repository access is public, but no license text is established in this checkout. The owner must choose a license before describing the project as open source under that license.

No production domain is assumed. Private routes must not be indexed. No publication or deployment is performed as part of the local repack.

## Local verification of this patch

The production build and TypeScript checks passed on Node 22. Four credential-check tests and fourteen application security regression tests passed. Documentation links and `git diff --check` passed; the current-file credential guard reported zero findings.

Local HTTP checks confirmed the public landing page and robots file respond, protected pages redirect to login, anonymous call/checkout requests are rejected, and unsigned Twilio callbacks are rejected. A headless Brave preview could not produce a screenshot in this environment, so responsive appearance and browser interactions remain unverified. PostgreSQL and Docker were unavailable; migrations, container execution, and real provider workflows remain untested. No keys were revoked and no remote changes were published.

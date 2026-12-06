# Maklach AI

A voice assistant workspace built with Next.js, PostgreSQL, Ultravox, and Twilio. Configure an assistant’s prompt and voice, add document knowledge, manage contact lists, and try conversations in the browser before connecting a phone number.

**Status:** self-hosted application under development. External calling and billing require your own service accounts. This repository is not a hosted service or a published npm package.

## Run locally

Use **Node.js 22**, **pnpm 9.15.5**, and **PostgreSQL 16**. Python 3 runs the optional credential check. PDF uploads also need Poppler (`brew install poppler` on macOS or `apt-get install poppler-utils` on Debian/Ubuntu).

```bash
git clone https://github.com/harshcodesdev/MaklachAI.git
cd MaklachAI/Maklach
npm install -g pnpm@9.15.5
pnpm install --frozen-lockfile
cp .env.example .env
openssl rand -base64 32
```

Put the generated value in `AUTH_SECRET` in `.env`. Set `DATABASE_URL` for your database. All commands below run from `Maklach/`.

To use the included database container:

```bash
docker compose up -d db
pnpm prisma generate
pnpm prisma migrate deploy
pnpm dev
```

Open [localhost:3000](http://localhost:3000), choose **Sign Up**, and create an account. In **Assistants**, create an assistant with a prompt, voice, and language. Saving it is the first useful result and does not require Stripe or Twilio. To try a browser call, configure `ULTRAVOX_API_KEY`, restart the server, and allow microphone access. The database assigns new users 20 local application credits; these do not include service-provider credits or waive provider charges.

Stop the development server with Ctrl+C. `docker compose stop db` stops the database while retaining its data.

## What’s implemented

| Area | Behavior |
| --- | --- |
| Assistants | Prompt, voice, language, and model configuration |
| Knowledge | PDF and DOCX text extraction into assistant context; 10 MB per file |
| Browser calls | Ultravox WebRTC conversations with live transcript display |
| Contacts | Contact lists, individual entries, and spreadsheet import |
| Phone calls | Twilio number configuration, incoming call routing, and outbound campaigns |
| History | Stored call details and transcripts where the call path records them |
| Credits | Balance display and Stripe checkout for configured credit packages |

Google login is optional. Set its client ID and secret and register `http://localhost:3000/api/auth/callback/google` as the local callback URL. Email/password signup works without Google credentials.

## Configuration

The authoritative template is [Maklach/.env.example](Maklach/.env.example). Never put real credentials in the template, Compose file, source code, or a public issue.

| Variables | Needed for |
| --- | --- |
| `DATABASE_URL`, `AUTH_SECRET` | Database and signed sessions |
| `NEXTAUTH_URL`, `NEXT_PUBLIC_APP_URL` | Local app URL; set the real external HTTPS URL in deployment |
| `POSTGRES_PASSWORD` | Included Compose database; keep consistent with the local database URL |
| `ULTRAVOX_API_KEY` | Voice calls and remote voice/model lists |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional Google login |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` | Direct-call action; campaigns use credentials from the dashboard’s phone-number settings |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Optional credit checkout and signed payment webhooks |
| `NEXT_PUBLIC_STRIPE_*_PRICE_ID` | Starter, Pro, and Enterprise one-time Stripe prices; server grants 100, 500, or 2,000 credits respectively |

Public price IDs are embedded during the production build. Set them before building. Use Stripe test mode first. Forward Stripe events to `/api/webhooks/stripe` and configure the resulting signing secret. Only paid checkouts grant credits; grants are recorded once per checkout session.

Twilio webhooks require a publicly reachable HTTPS URL matching `NEXT_PUBLIC_APP_URL`. Add the Twilio account SID and auth token to the phone-number settings. Incoming voice webhooks use `/api/incoming-call/<user-id>` as shown in the dashboard; the called number must belong to that user. Requests are checked against Twilio signatures. Localhost alone cannot receive provider callbacks.

## Build and containers

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm start
```

For the included local container setup, copy and configure `.env` first, then run `docker compose up --build`. The image builds the production app, includes Poppler, and applies migrations before starting. To include checkout buttons, supply the three public Stripe price IDs as Docker build arguments. Secrets belong in runtime environment variables, never build arguments. Compose binds the web and database ports to localhost.

See [release checks and known limitations](docs/release.md) before exposing the app publicly. See [credential incident response](docs/credential-incident.md) if you received a secret-scanning alert.

## Development

The app lives in `Maklach/`; the repository root contains documentation and checks. `src/app/` holds routes, `src/actions/` server actions, `src/components/` UI, and `prisma/` the schema and migrations. `prisma/migrationssssl/` is an older archive and is not used by Prisma deploy.

From the repository root, run `python3 scripts/check-secrets.py` before committing. This guard reports common literal credentials without printing their values; it complements GitHub/GitGuardian scanning and cannot prove that no secrets exist.

Troubleshooting:

- **Database connection fails:** verify PostgreSQL is running and `DATABASE_URL` matches its credentials. The hostname is `localhost` for local development and `db` inside Compose.
- **PDF extraction fails:** install Poppler and ensure `pdftotext` is on PATH. Scanned PDFs need OCR outside this app.
- **Calling or checkout fails:** verify the corresponding provider credentials, public callback URL, and provider logs. Blank optional service settings do not enable those features.
- **Migration fails:** inspect the failure and back up existing databases before changes. Do not delete volumes to resolve a production migration error.

No license file is currently included. The existing footer’s “All Rights Reserved” notice is preserved; public repository access alone does not establish an open-source license.

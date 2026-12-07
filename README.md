# RedZaap

Website and service backend for **RedZaap**, AI-powered penetration testing and attack surface discovery delivered as a service.

Visitors submit a target in three steps. RedZaap then:

1. runs **passive attack surface discovery** against it and emails a real report within about a minute,
2. lets them **verify ownership** (DNS record, file, or approval from the domain's admin mailbox),
3. hands off to a **scoping call** and the full engagement.

Built with Next.js 15 (App Router), React 19, TypeScript, PostgreSQL and Resend.

## What's in it

| Path | What it does |
| --- | --- |
| `/` | Home: three-step target wizard, engagement timeline, reports, sample finding, comparison, FAQ |
| `/how-it-works`, `/sample-report`, `/rules-of-engagement`, `/contact` | Service pages; the sample report and contact forms are stored as leads |
| `/verify/[ref]?k=…` | Private page linked from the discovery email: DNS, file or email verification, then scoping |
| `/approve/[ref]?t=…` | Page the domain's admin mailbox lands on to approve testing (button press, so link scanners can't approve) |
| `/admin` | Basic-auth list of engagements and leads |
| `POST /api/engagements` | Validates and stores a target, then runs discovery in the background (`after()`) |
| `GET /api/engagements/[ref]?k=…` | Status, polled by the verify page |
| `POST /api/engagements/[ref]/verify` | Runs a DNS or file check, or sends the approval email |
| `POST /api/engagements/[ref]/approve` | Completes email approval |
| `POST /api/leads` | Contact and sample-report requests |

### Discovery (`lib/discovery.ts`)

Passive only. It never connects to the target's servers, so it is safe before ownership is verified.

- Subdomains from **certificate transparency** (crt.sh) plus a short DNS wordlist, with wildcard-DNS filtering
- A/AAAA/CNAME resolution through public resolvers (1.1.1.1, 8.8.8.8, 9.9.9.9)
- Findings:
  - **possible subdomain takeover**: a dangling CNAME pointing at S3, Heroku, Azure, GitHub Pages and similar services
  - **public staging or test environments**
  - **exposed admin and ops tools**
  - **internal IPs in public DNS**
  - **missing or weak SPF and DMARC**

### Safety

- Targets must be public DNS names. IP literals and internal names (`.local`, `.internal`, …) are refused.
- The file-verification fetch refuses hosts that resolve to private or link-local addresses, doesn't follow redirects and times out after 8 seconds.
- Verify and status endpoints require a per-engagement secret key from the emailed link. Engagement refs alone reveal nothing.
- Rate limits:
  - 5 targets per email or IP per hour (stored in the database)
  - per-IP burst limits on every endpoint
  - 3 approval emails per engagement per hour
- Honeypot field on all forms. Security headers are set in `next.config.ts`.

## Run locally

```sh
cp .env.example .env.local
npm install
npm run dev
```

Without `DATABASE_URL` the app uses an in-memory store, and without `RESEND_API_KEY` emails are printed to the terminal. That's enough to click through the whole flow.

## Configure

All settings are environment variables; see `.env.example`.

| Variable | Required in production | Purpose |
| --- | --- | --- |
| `SITE_URL` | yes | Public URL, used in email links |
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `RESEND_API_KEY`, `EMAIL_FROM` | yes | Email delivery. `EMAIL_FROM` must be on a domain verified in Resend |
| `TEAM_EMAIL` | recommended | Receives new targets, verifications and leads |
| `ADMIN_PASSWORD` | optional | Enables `/admin` (user `admin`) |
| `NEXT_PUBLIC_SCHEDULING_URL` | recommended | Cal.com or Calendly link for scoping calls |
| `SAMPLE_REPORT_URL` | optional | Link emailed to sample-report requests |
| `NEXT_PUBLIC_REPORT_ETA`, `NEXT_PUBLIC_SCOPING_ETA`, `NEXT_PUBLIC_PENTEST_ETA` | yes | Timings shown across the site (currently `[X]` placeholders) |

## Deploy (Vercel)

1. Import this repository in Vercel. It detects Next.js, so no settings are needed.
2. Create a Postgres database (Vercel Postgres, Neon, Supabase, …) and set `DATABASE_URL`.
3. Apply the schema once: `DATABASE_URL=… npm run db:migrate`
4. Set the remaining environment variables and deploy.

Discovery runs after the response via `after()`, and the engagement route allows up to 60 seconds (`maxDuration`). On Vercel's Hobby plan the limit is lower; use Pro, or move `performDiscovery` to a queue if runs get cut off.

Any Node host works too: `npm run build && npm start`.

## Before launch

- Replace the placeholders: `[X]` timings, `[Logo]`, `[Certifications]`, `[Engineer]` and `[Company legal name]`, plus the `redzaap.example` addresses in `lib/config.ts`.
- Have `/privacy` and `/responsible-disclosure` reviewed by counsel; they are marked as drafts.
- Verify your sending domain in Resend so reports don't land in spam.

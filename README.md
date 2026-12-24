# AKSH Systems website — frontend + backend

Single repository with the existing Vite/React company website at the root, the Express/Supabase API in `backend/`, and Nodemailer SMTP. No Resend or other email API. A single npm lockfile covers both workspaces.

## Official website and engineering resources

- [AKSH Systems — official company website](https://akshsystems.com/)
- [Software and web development services](https://akshsystems.com/services)
- [International engagement guide](https://akshsystems.com/international)
- [Free software project brief and editable checklist](https://akshsystems.com/resources/software-project-brief)

AKSH Systems Private Limited is an India-based technology services company. For business enquiries, use the [contact page](https://akshsystems.com/contact).

## Local development

Node.js 24, npm, and an existing Supabase project are required.

1. Run `npm ci` at the repository root.
2. Copy `backend/.env.example` to `backend/.env` and fill in the **existing** Supabase credentials, JWT secret and authenticated mailbox details. Use a Supabase server-only secret/service-role key. Never put any secrets in VITE_ variables.
3. Run `npm run dev:api` and `npm run dev` in separate terminals. Vite proxies /api to localhost:3001.
4. Run `npm test` and `npm run build`. To serve the production SPA and API from one Node process, run `npm start`.

## SMTP and contact flow

The example uses Brevo SMTP relay on port 587 with required STARTTLS. Use your Brevo SMTP login and SMTP key (not the webmail password or an HTTP API key). Verify the sending address/domain in Brevo. Other SMTP providers remain supported with their own confirmed settings. The SMTP username and From address must be authorized by your provider. Set MAIL_NOTIFY_TO to the company inbox and MAIL_REPLY_TO to the address customers should use.

Every contact request first saves a Supabase `contacts` record. It then awaits two independent messages: a fixed acknowledgement to the customer, and an internal enquiry notification to MAIL_NOTIFY_TO, with Reply-To set to the customer's address. A 201 response includes `emailDelivery.customer` and `emailDelivery.company` as accepted/failed. SMTP acceptance is not a guarantee of inbox delivery. Failed mail never erases the stored record. Review failed delivery logs and the admin contacts dashboard; no automatic retry (a timeout can be ambiguous). Public responses never include SMTP credentials or raw errors. A bounded process-local contact submission throttle limits repeated acknowledgements to the same recipient and overall request volume; for a multi-instance or high-traffic site, add a distributed abuse-control service or CAPTCHA.

If SMTP returns 535 at AUTH PLAIN, optionally set MAIL_AUTH_METHOD=LOGIN for a single controlled test (only if the provider supports LOGIN). It is not a bypass for incorrect credentials or a provider restriction; remove the variable to restore automatic selection. Both options require the existing TLS settings. Do not repeatedly retry rejected credentials.

Run `npm run verify:smtp` from the root on the **actual deployment host** to test TCP, TLS and authentication without sending a message. Then submit a clearly labelled test using an inbox you control. Check the Supabase record, both recipients' inboxes/spam, and provider delivery logs. Configure SPF/DKIM/DMARC through your mail provider; preserve current MX records.

## Commercial-compatible VM deployment

A candidate is an Oracle Cloud Infrastructure Always Free VM (subject to eligibility, availability, quotas, inactivity reclamation and provider terms). Use only resources labelled Always Free; do not upgrade or enable paid resources. A personally/company-owned always-on Linux host with TLS and permitted SMTP egress can use the same Docker setup. Neither option guarantees availability or delivery.

### VM deployment (default recommended route)

- Provision a Linux VM with Docker Engine and the Compose v2 plugin, public HTTPS access, and verify outbound connectivity on the configured SMTP port (587 for Brevo). Keep SSH restricted and use key auth. Allocate only eligible free resources.
- Clone the repo to `~/akshweb_frontend`; check out the desired commit. Copy `.env.example` to `.env` and set SITE_DOMAIN to an owned, temporary test subdomain pointing at this machine. Copy and configure `backend/.env` as above; chmod 600 on both env files.
- Start `docker compose up -d --build --wait`. Caddy provides HTTPS when the domain resolves and ports 80/443 are reachable. Only Caddy is exposed; the Node API is private behind it.
- Run `docker compose exec web node backend/scripts/verify-smtp.js` to verify mail. Confirm /api/health and /api/ready over HTTPS. Perform the two-inbox contact test and test admin sign-in.
- Once verified, update only the website A/AAAA/CNAME DNS records and SITE_DOMAIN (for both apex and www, comma-separated). Do not change MX, SPF, DKIM or other mail records. The frontend always calls same-origin /api/; no external API URL is required. Keep the old site/service available until cutover and rollback are verified.

## Vercel-compatible deployment (optional)

The Vite build and one Node function in `api/index.js` are configured in vercel.json; API rewrites precede the SPA fallback. Keep the Vercel project root at this repository root. Deploy only on a Vercel plan that permits commercial websites; Hobby is for personal, non-commercial use. Configure all backend variables in project environment settings, excluding PORT and without VITE_ prefixes. Remove any legacy VITE_API_URL setting; it is no longer read by the client. Verify SMTP, DB readiness, both emails, and deep links before switching DNS. No SMTP on the Edge runtime.

## CI/CD

The single **AkshWeb CI/CD** workflow runs once per pull request update targeting main and once per push to main. It verifies the application, responsive browser behavior, Docker build, npm advisories, exposed secrets, static security analysis, and isolated database migration. Superseded PR runs are cancelled. Weekly scheduled runs perform security checks and Trivy without deploying. Dependabot groups routine npm minor/patch updates weekly and GitHub Actions updates monthly; security updates may arrive independently.

- The connected Vercel Git integration is the only automatic deployment mechanism: human branches retain previews, main deploys to production, and Dependabot branches are excluded in `vercel.json`. Use a commercially permitted Vercel workspace. GitHub Actions no longer invokes the Vercel CLI, and does not require Vercel deployment credentials. Vercel may build in parallel with CI; require successful PR checks and review before merging.
- For optional VM deployment, set repository variable DEPLOY_TARGET=vm, configure environment production and secrets DEPLOY_HOST, DEPLOY_USER, DEPLOY_SSH_KEY, DEPLOY_KNOWN_HOSTS (verify host key), and manually run AkshWeb CI/CD on main with deploy_vm enabled. The deploy user needs Docker access and a clean checkout at ~/akshweb_frontend with backend/.env and root .env. The VM deploys only the exact verified commit and checks readiness. Leave disabled when using Vercel.
- IndexNow submits after successful verification on main only, and validates the exact live production commit and ownership file. It is also available through workflow_dispatch; no deployment or submission occurs during weekly security scans.
- Require the verify, dependencies, source and database jobs from the single workflow in branch protection; replace any legacy required checks from Security scanning after confirming the new run. Roll back by redeploying the previous verified commit. No database changes are performed by CI.

Existing backend API and database schema are preserved in backend/. The original backend repository is left untouched for rollback.

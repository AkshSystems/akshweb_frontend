# AKSH Systems Express API

This source is part of the website npm monorepo. See the [root README](../README.md) for configuration, SMTP verification, deployment and CI/CD. Database initialization and admin seed scripts are unchanged and are explicit commands, never automatic during deployment.

### Administrator MFA and monitoring

Administrator authentication in deployed environments requires a password plus the six-digit code from the enrolled authenticator. Vercel account MFA is separate from this application's MFA. Before publishing, confirm these server-only Vercel **Production** variables:
- `SECURITY_DB_ENABLED=true` (security-hardening migration already applied).
- `ADMIN_TOTP_SECRETS_JSON`: JSON object mapping each administrator's exact lower-case database email to their enrolled Base32 TOTP seed. Keep it sensitive and never commit or expose it via a VITE variable.
- Existing server-only Supabase secret and JWT signing key.

Missing, invalid, or unenrolled MFA configuration denies admin login instead of falling back to passwords. Public pages and forms remain available. Password-only cookies issued before MFA enforcement are rejected. Previously MFA-verified valid sessions remain valid until expiry as long as enrollment is present. For a new verification prompt, log out and sign in again. Test login on the intended deployment before making production changes.

Monitoring uses an authenticated read-only endpoint and refreshes once a minute only while the page is visible. The snapshot reports current DB connectivity and query latency, SMTP/Turnstile configuration (not proof of service delivery), active sessions, 24-hour security counts and recent event types. It does not collect secrets, personal enquiry details or historical uptime. It links to the provider dashboards for detailed history. No new database migrations or service keys are required.

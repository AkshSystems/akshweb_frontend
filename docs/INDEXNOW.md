# IndexNow — AKSH Systems

Production host: https://akshsystems.com. A random 128-bit IndexNow verification key is served as plain text at /indexnow-key.txt (root keyLocation method). This is an intentionally hosted ownership proof, not an account password or API credential. No DNS change, paid service, or new secret is required.

## Automatic submission
The existing CI/CD workflow has a new indexnow job, restricted to main, after the verification job succeeds. It compares changed files on main to identify affected public pages; shared frontend/SEO/public file changes submit the core canonical URLs. Initial installation submitted the original 14 core pages; the current list is generated from STATIC_PATHS. Docs-only changes and analytics-only changes do not submit URLs. It never submits from a feature branch, preview, API, admin or duplicate catalog routes.

Before sending anything, the job waits for https://akshsystems.com/indexnow-release.json to report the EXACT expected Git commit AND verifies the deployed key file. If the expected production version is not live after the timeout, the job fails without notifying IndexNow. Vercel must expose VERCEL_GIT_COMMIT_SHA during build (standard Git integration); the build also supports GitHub SHA or local Git HEAD; the optional VM deployment job passes the commit through a Docker build argument. No change to production hosting settings is made by this code.

HTTP 200 means a notification was accepted. HTTP 202 means received with key validation pending. Other responses fail the job. Neither response guarantees indexing. Check the IndexNow report in Bing Webmaster Tools.

## Dynamic content / manual submission
Supabase blog posts and jobs can change without a Git deployment. This release does not hook their database publication events. To notify IndexNow about a published/updated/deleted public detail URL, run Actions > AkshWeb CI/CD > Run workflow on main with the optional indexnow_urls input (comma/space-separated canonical URLs). Only the current public routes and blog/job detail URL patterns are accepted; ensure any supplied details were publicly published or just removed. A blank manual input submits the current canonical core pages. Avoid repeatedly submitting unchanged URLs. If rapid successive deployments cancel an earlier notification, manually submit any affected URLs from that earlier release.

After deployment open /indexnow-key.txt and /indexnow-release.json and confirm the IndexNow job output. No Google indexing submissions are performed. For Google, use Search Console and the existing sitemaps.

Official protocol: https://www.indexnow.org/documentation

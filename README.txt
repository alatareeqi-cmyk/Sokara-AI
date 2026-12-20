Sokara AI - Brain V6

Contents:
- worker.js: Cloudflare Worker source code from the uploaded worker.js(1).txt.

Validation:
- JavaScript syntax check passed with Node.js --check.

Deployment:
1. Keep a backup of your current worker.js.
2. Replace the repository's worker.js with this worker.js.
3. Confirm the Cloudflare Worker has the existing bindings:
   - DB (D1 database)
   - AI (Workers AI)
   - ASSETS (static assets binding, if used by your project)
4. Deploy the Worker.
5. Open /api/health and verify status, database, AI connection, and newTablesReady.

Important:
- This package does not run SQL migrations or deploy to Cloudflare.
- The D1 tables used by this Worker must already exist. Keep the existing messages and memories tables.
- Scheduled tasks are stored in D1; automatic execution still requires a Cloudflare Cron Trigger implementation/configuration.


Sokara Cyber Lab:
Set CYBER_SCAN_TOKEN as a Worker Secret (at least 24 random characters).
Set CYBER_ALLOWED_HOSTS as a comma-separated exact hostname allowlist.
Only HTTPS passive header checks are performed; no port scans or exploit attempts.
Code analysis is AI-assisted and does not execute submitted code.
See README.md for full setup and API details.

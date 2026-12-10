# V0.9 verification report

The baseline and candidate were built and exercised on loopback with Node 24, npm 11, Chromium and PostgreSQL 17. Synthetic hostnames and records were used. Live mail, analytics reporting, business records and production hosting were outside the fixture.

| Check | Result | Evidence |
| --- | --- | --- |
| Lockfile install | Passed | Fresh working directory, `npm ci`, 623 packages. npm notices the existing ESLint 9 support status and flags Prisma lifecycle scripts for review. |
| Lint, type checking and builds | Passed | Lint and type checking executed. Both non-indexed and production-like builds completed. |
| Unit tests | Passed | 26 tests cover content, SEO, analytics, validation, idempotency, origin, request limits and engineering assembly. |
| PostgreSQL integration | Passed | Seven tests cover durable persistence, rollback, concurrency, replay/conflict, rate limiting and outbox recovery. |
| Enquiry browser journeys | Passed | Real isolated manufacturing and repair confirmations, duplicate clicks, a lost response and page reload, preserved form entries, and saved references. |
| Analytics | Passed with stubbed collection | Browser opt-in, PII exclusion and confirmed deduplication. A separate transport check used a local Google stub and verified request rejection and concurrency caps. |
| SEO and launch policy | Passed on fixture | All 16 public pages, canonical, share art, structured data, sitemap, draft 404s, archived prototype 404s, noindex and production HSTS header. |
| CSP and 3D compatibility | Passed in Chromium | The scene decoded under enforced CSP, recovered after a controlled GLB failure and accepted keyboard controls. |
| Motion and progressive enhancement | Passed in Chromium | Desktop interaction, route history and cleanup, responsive/mobile timeline, reduced motion and dev-only interaction lab. |
| Responsive inspection | Passed in Chromium | 160 route and viewport combinations, including landscape. Automated axe checks through the available WCAG 2.2 AA tags and keyboard tests also ran at desktop, tablet and mobile sizes. |
| Database failure | Passed locally | Missing configuration and a refused PostgreSQL connection yield readiness and enquiry 503. The browser retained form entries and displayed no confirmation for the failed submission. |
| Unexpected route errors | Passed on fixture | A synthetic exception rendered branded recovery, hid the internal message and reset successfully. A missing hero request kept the heading and quote CTA usable. |
| Restore | Passed locally | Custom-format synthetic backup restored into a new PostgreSQL database. All 36 enquiries had corresponding idempotency and notification rows. A test role had neither schema usage nor table read privileges. |
| Native migration CLI in Cloud | Blocked | Prisma's engine checksum endpoint returned HTTP 403. Checked-in migration SQL was applied to isolated PostgreSQL. Run and verify the normal `db:migrate` and `db:status` commands in CI and the selected release environment. |
| Firefox and WebKit | Blocked | Compatible Playwright downloads returned HTTP 403. |
| GitHub Actions | Configured locally | New workflow is on the local branch. Remote Actions execution and protections await GitHub review. |
| Production configuration | Unverified | Approved domain, managed database role, notification worker, provider backup plan and real GA4 configuration require production verification. |

Use the existing stage, SEO and enquiry browser commands with the fixture values documented in [environment configuration](ENVIRONMENT-CONFIGURATION.md). The production browser command validates headers and the 3D path. Use `TEST_READY=false` for the unavailable database scenario. `test:motion-browser` accepts `TEST_DEV_SITE_URL` to test the development-only lab from a separately running development server.

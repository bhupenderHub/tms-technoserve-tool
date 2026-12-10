# V1.0 informational soft launch

## Before the Vercel import

- [ ] Review and publish the approved V1.0 revision to GitHub `main`. Confirm the Vercel account, team, project name and availability of the requested alias.
- [ ] Set `SITE_URL=https://tms-technoserver-tool.vercel.app`, `SITE_INDEXABLE=false`, `ENQUIRY_INTAKE_ENABLED=false`, and the exact Production origin allowlist. Keep Preview and Production credentials separate.
- [ ] Review the text wordmark and credited conceptual engineering illustrations for the informational release. Only approved contacts and photos appear. Workshop photos, logo, business email, founder portrait and customer imagery can be supplied after first publication.
- [ ] Confirm HTTPS, intended public access on the canonical alias, and protection for development or preview deployments as appropriate.

## On the deployed informational site

- [ ] Verify the intended revision and hostname. Check production headers, request quoting links, mobile layout, images and the deferred 3D viewer.
- [ ] Confirm both quote entry points show the pause notice, both response and page metadata are noindex, the sitemap is empty, and draft, admin and prototype pages return 404.
- [ ] Confirm the page source uses the expected canonical and share asset host. Record the URL, revision, screenshots and actual test results. A missing database can return readiness 503 during this phase.

## Before taking real enquiries

- [ ] Verify a hosted, TLS-verified restricted database role, schema and migration status. Verify backup and restore procedures.
- [ ] With an isolated test database, verify both forms, stored references and access by the authorized person responsible for review. Define retention and notifications or an operational private check-in process.
- [ ] Verify the live readiness check and approved controlled smoke plan. Enable intake only after approval of the secure handoff. Keep search indexing off until the official launch review.

**Recommendation.** The informational soft launch is ready for owner review with intake and indexing paused. The public Vercel result and all live intake prerequisites still need verification. [Deployment runbook](VERCEL-DEPLOYMENT.md) · [Official launch gates](PRODUCTION-LAUNCH-CHECKLIST.md)

# Production launch gates

**Live enquiry intake and official indexing remain gated.** Review the [informational soft launch](SOFT-LAUNCH-CHECKLIST.md) separately. V1.0 can publish the credited visual site with both features paused after owner approval and real-host verification. Missing photography and optional contacts can follow later.

## Essential gates before taking real enquiries or enabling indexing

- [ ] Approve the canonical domain, verified workshop address, registered name and contact channels. Confirm business claims, privacy wording and handling of customer drawings.
- [ ] Verify HTTPS, canonical redirects, restricted preview access and public security headers on the real hosting edge. Confirm the intended sitemap state and that labs, drafts and API responses are excluded from indexing.
- [ ] Provision and verify separate database runtime and migration roles, private schema and RLS behaviour. Verify TLS and pool sizing on the actual Supabase deployment. Apply only reviewed migrations.
- [ ] Enable backups on the selected plan and restore to an isolated database within agreed recovery targets.
- [ ] Verify both quote journeys on an isolated environment. Run controlled production smoke enquiries only after separate authorization. Test readiness and safe failure behavior. Confirm a private staff handoff for incoming enquiries and review the actual scheduled notification delivery and backlog alert.
- [ ] Establish a monitored owner, alert destination and incident response procedure. Protect the main branch with the CI verification workflow and required pull-request review.

## Follow-up items

- [ ] Approve the existing credited conceptual artwork or supply rights-cleared tooling/workshop imagery and official logos. Obtain written authorization before using customer project assets or identifiable drawings.
- [ ] Claim and verify Google Business Profile and Search Console. Submit the real sitemap after intentional publication.
- [ ] If enabling GA4, approve collection and retention, configure the live property credentials and verify consent and event types on the deployed origin. Validate rate limiting at ingress.
- [ ] Complete Firefox, WebKit and real-device smoke checks when compatible runtimes are available. Review mobile Core Web Vitals against field data once enough traffic accumulates.

Administration and private attachments are unimplemented. The owner needs an approved private workflow before accepting commercial enquiries. Do not infer readiness from local test success alone. [Audit inventory](PRODUCTION-AUDIT.md) · [Environment configuration](ENVIRONMENT-CONFIGURATION.md) · [Search launch checklist](LAUNCH-CHECKLIST.md)

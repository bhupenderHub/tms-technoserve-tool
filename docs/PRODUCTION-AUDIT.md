# V0.9 production readiness audit

The baseline is the local V0.8 working tree, frozen into a separate production build before changes. The test deployment uses a synthetic domain and disposable PostgreSQL 17. Review covered routes, application boundaries, asset provenance, request and data lifecycles, deployment configuration and the dependency graph.

| Priority | Finding and scope | Business impact | Action and verification | Status |
| --- | --- | --- | --- | --- |
| P0 | Canonical host, verified workshop/contact information and HTTPS hosting settings are pending. | Buyers cannot verify the workshop and search publication cannot be approved. | Confirm owner inputs and verify the actual HTTPS host and redirects before launch. | Owner and hosting action |
| P0 | Production PostgreSQL runtime role, policies, network and restore are unverified. | Accepted customer records could be inaccessible or irrecoverable in a production incident. | Verify restricted database role, TLS, pooler and isolated restore against the chosen plan. | Provider action |
| P0 | Notification scheduler, recipient and private staff handoff are unverified. | Leads can be saved without anyone receiving or reviewing them. | Require owner-approved lead handling and test scheduler delivery, alerting and backlog recovery. | Owner and provider action |
| P1 | Public pages lacked CSP, framing restrictions, a referrer policy and production HSTS. | Browser protections and transport policy were implicit. | Apply response headers, disable the quotation validator’s JIT and verify the form and 3D under enforced CSP. | Resolved locally |
| P1 | Enquiry origin fallback used incoming host information even when a production canonical host was configured. | A proxy configuration mistake could broaden accepted browser origins. | Bind public production to its configured origin and retain explicit and trusted platform origins. Verify existing local and preview paths. | Resolved locally |
| P1 | Pending enquiry keys lived only in component memory. | A reload following an interrupted response could create a second enquiry when the same details were re-entered. | Keep a tab-scoped retry marker and prove a single stored enquiry through the real browser journey. | Resolved locally |
| P1 | Prisma tooling pulls an affected Effect version listed by GHSA-7589-6fvf-x4pw. | Build and CLI environments carry a known dependency risk. | Use the compatible patched dependency, verify a clean install, client generation and re-audit. | Resolved, zero npm findings |
| P1 | The optional analytics proxy lacked an application forwarding budget. | Vendor ingestion could be consumed by burst traffic. | Bound forwarding per process and require ingress controls before enabling GA4. | Local budget verified. Shared ingress pending |
| P1 | No application-level readiness check or branded unexpected-route recovery. | Monitoring or customers have limited information during an outage. | Add a coarse database readiness response, safe route recovery and classified database outage errors. | Resolved locally |
| P1 | Repository lacked CI verification. | Production changes depended on manual test execution. | Add a lockfile-based job with isolated PostgreSQL, tests and dependency audit. | Implemented, remote run pending |
| P2 | Layered engineering concept images ship their full source size on smaller displays. | Additional bytes are transferred during the homepage and technical journey. | Use responsive variants, preserve geometry and compare bytes and visual output. | Implemented |
| P2 | No built-in workforce administration, authentication or attachments. | Staff need an approved private enquiry handoff and must exchange drawings separately. | Maintain a private operational process. Future scope is recorded in the roadmap. | Not implemented by design |
| P2 | Official logo, actual workshop photos, customer project evidence and product CAD are pending. | The launch must distinguish conceptual imagery and actual company work. | Obtain owner approval for credited placeholders or replace with authorized assets. | Owner action |
| P2 | Prototype routes and icon remain accessible by URL under noindex. | Obsolete prototypes can be mistaken for public navigation if shared directly. | Remove prototype access from indexable production and keep the linked engineering lab available under noindex. | Verified locally |
| P3 | Dynamic service detail copy and advanced CSS vary by application. | Legitimate variation needs periodic review as technical content grows. | Maintain editorial review and regression coverage. | Ongoing |

## Content and assets

| Item | Evidence for release |
| --- | --- |
| Founder experience and company operating history | The owner reported more than 30 years of founder experience and approximately eight years of operations. Verify the final public wording. |
| Registered name and workshop identity | The project uses the TMS Technoserve Tool trading name and Nangloi neighbourhood. Confirm the legal name, full street and PIN. |
| Contact and availability | Official phone, email, optional WhatsApp, hours and map pin are pending owner confirmation. These stay conditional in the app. |
| Services and machinery | New custom moulds and existing mould/die repair are confirmed project scope. Existing copy separates conventional in-house work from partner CNC, EDM and wire EDM. |
| Grades and capacity | Material examples use conditional language. Historical weights do not appear as current capacity. Confirm specifics when quoting. |
| Customers, case studies and certifications | No customer logos, actual project comparisons or certifications are published. Any future evidence needs permission and a factual review. |
| Visual ownership | Tooling, workshop, component and CAD illustrations are visibly marked conceptual. The wordmark uses the provisional approved direction. Actual workshop imagery, logo and customer assets remain owner tasks. |

## Architecture and remaining quality work

Public pages and content are server-rendered. Client islands own menus, form state, motion and the optional engineering experience. The public API and worker own persistence and delivery. Labels, service context and purchase journeys reuse the typed content registry. The repository has no deployed authentication, attachment service, administrator workspace or production worker configuration.

Follow-up items are live mobile performance and Core Web Vitals, profiling longer WebGL sessions and real devices, Firefox and WebKit verification, a supported ESLint upgrade compatible with Next, and replacement of provisional imagery after owner approval. The layout sweep found no horizontally overflowing public pages. No schema migrations or redesigned pages were needed for the readiness fixes.

**Release recommendation is NO-GO.** Complete [the launch gates](PRODUCTION-LAUNCH-CHECKLIST.md) before V1.0. Local verification does not attest to the selected production host or external services.

## Supporting reports

- [Security](SECURITY-AUDIT.md) · [Performance](PERFORMANCE-REPORT.md) · [Accessibility](ACCESSIBILITY-REPORT.md) · [QA verification](QA-REPORT.md)
- [Database](DATABASE-AUDIT.md) · [Backup and recovery](BACKUP-RECOVERY.md) · [Monitoring](MONITORING.md) · [Environment configuration](ENVIRONMENT-CONFIGURATION.md)

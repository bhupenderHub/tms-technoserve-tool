# V0.9 security audit

## HTTP and public endpoints

| Surface | Control and verification |
| --- | --- |
| All routes | The production policy uses `nosniff`, strict-origin-when-cross-origin, denied frame embedding and restricted camera, microphone, geolocation and payment permissions. The Next.js server banner is disabled. |
| CSP | Same-origin resources, self-only connections, no object or frame sources, self-only form actions and no base URL changes. Static App Router bootstrapping requires inline scripts. CSS variables and layout styles require inline styles. Meshopt requires the narrow WebAssembly compilation exception. JavaScript eval remains prohibited. Data and blob images support local rendering. Development does not use the production CSP to allow the Next.js development runtime. |
| Transport | HSTS is emitted for a build with a validated HTTPS origin outside development and preview, even when indexing is paused. The approved hosting edge still needs verified HTTPS, redirects and origin protection. No preload or subdomain policy is asserted. |
| `POST /api/v1/enquiries` | Server-side strict schema, fixed field limits, UTF-8 JSON, 12 KiB streaming cap, five-second receive deadline, exact allowed origins, idempotency key, honeypot and PostgreSQL-backed rate counters. Safe error codes and correlation IDs are used. Tests cover ordinary rejected requests and isolated writes. |
| `POST /api/v1/analytics` | Optional production-only route, exact first-party origin, same-origin Fetch Metadata, bounded JSON and explicit field and route allowlists. A process forwards at most 300 events per minute and eight concurrently. Production ingress must provide a shared control if this endpoint is enabled. The Google URL and API secret are excluded from logs. |
| `GET /api/health` | Coarse status code and ready/unavailable JSON. An in-process ten-second cache and coalescing limit duplicate checks. There are no infrastructure names, raw exceptions or DB details in the response. API headers specify no-store and noindex. |
| Admin and attachments | There is no administrative page, auth API, public customer lookup or attachment upload. Admin and login return 404. An approved private handoff is a launch requirement. |

The browser tests validate the production policy through form validation, a refused database connection, the image fallback, and model load and retry. Zod’s browser JIT is disabled for the quotation validator to satisfy the script policy. The compatible inline-script policy should not be treated as a complete XSS barrier. Public copy is rendered through React, published text is treated as text and JSON-LD serialization escapes HTML-sensitive input.

## Data handling

- Business records stay in the private PostgreSQL schema. The public API projects the enquiry reference and confirmation only, and records no raw form text in logs. Zod rejects unexpected properties. Database access uses Prisma and parameterized SQL.
- Browser retry handling keeps an opaque UUID and salted request digest in tab storage after an uncertain response. It stores no form contents or reference there. A confirmed response clears the marker. Analytics never receives this marker or any enquiry details. Opt-in and attribution are described in [analytics and privacy](ANALYTICS.md).
- Enquiry logs include correlation ID, status, safe category and duration. Outbox logs include aggregate outcomes. Platform logging settings must redact request bodies, raw connection strings and outbound provider secrets.
- Repository hygiene checks examined Git history for common credential patterns and tracked dotenv files, using filename-only output. No matches were observed. This is a scoped scan. Keep GitHub secret scanning enabled where available.

## Dependency audit

The baseline reported seven high findings across the Prisma CLI and generator dependency chain, with three still appearing in the omit-dev graph through Prisma's optional peer. They trace to `effect` and GHSA-7589-6fvf-x4pw. The app has no public route using this schema library. The scoped npm override moves Prisma config to Effect 3.22.6 within the same major version while retaining Prisma 7.10.1. A fresh lockfile install and generated-client builds passed. Both npm audit modes reported zero findings. [Advisory](https://github.com/advisories/GHSA-7589-6fvf-x4pw)

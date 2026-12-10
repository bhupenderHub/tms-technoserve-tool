# V0.7A enquiry backend

## Request lifecycle

The detailed quotation page and compact homepage form POST JSON to the same-origin Next.js Node.js route. The browser keeps one UUID v4 for the current payload and reuses it when retrying an uncertain result. If the same details are re-entered after a reload in that tab, a local UUID and salted digest can recover the pending submission. Confirmation clears the marker. A changed payload gets a new key. The form shows the reference only after the server confirms a committed enquiry or a replay of one. Editing an enquiry after a failed attempt can create a new job if the original request reached PostgreSQL, so retry unchanged first to recover the earlier reference.

`src/features/enquiries/` contains the client contract, submission state and feedback. `src/app/api/v1/enquiries/route.ts` handles HTTP responses and safe logs. `src/server/enquiries/` verifies the origin, reads a bounded body, validates and normalizes fields, limits requests and coordinates persistence. `src/server/database/` owns database configuration. Notification delivery lives in `src/server/notifications/` and runs separately.

One PostgreSQL transaction saves the customer, enquiry, service details, initial status, idempotency key and notification event. Each new enquiry gets its own customer record. Shared contact details never trigger a merge. The reference contains 64 random bits, is formatted as `TMS-XXXX-XXXX-XXXX-XXXX` and is protected by a unique index. The repository retries a reference collision and uses the unique idempotency key to resolve concurrent duplicate transactions. No public lookup uses the reference.

A SHA-256 digest of the UUID identifies a submission. A separate fingerprint covers the normalized request, including service and source context. The 24-hour replay window starts at acceptance. An expired key returns a conflict and remains tied to the enquiry until the enquiry is deleted, preventing a later retry from creating a second row. An identical request can represent a different job when the caller provides a fresh key.

## Database and constraints

| Table | Purpose and constraints |
|---|---|
| `customers` | UUID and contact information, with a database check on the normalized E.164 phone format. |
| `enquiries` | UUID, unique public reference, customer link, initial status, source route, industry and tooling description. A check requires repair urgency for repair enquiries. Deleting a linked customer is restricted. |
| `manufacturing_requirements`, `repair_requirements` | One details row per enquiry. Composite foreign keys tie each row to the correct service type. Checks fix each details table to its service. Deletion follows the enquiry. |
| `enquiry_status_history` | Initial `NEW` event, previous state when applicable, actor and timestamp. The centralized state policy describes future transitions. |
| `enquiry_idempotency` | Unique key digest and unique enquiry relationship. The record keeps the fingerprint and replay expiry. |
| `notification_outbox` | Unique event by enquiry and type. Records delivery state, claim/next-attempt time, safe error category and attempt count. |
| `enquiry_rate_windows` | One atomic counter per hashed or shared bucket and minute. |

The enquiry status and creation index supports reviewing open work by status and age. The customer foreign-key index makes customer-linked review and deletion checks efficient. Status history uses enquiry and creation order. Outbox state and scheduling time support polling due work and expired worker claims. Rate-window timestamps support retention cleanup. Unique keys also enforce enquiry references, service links, idempotency and notification deduplication.

All business tables live in the private `tms_enquiries` schema. The migration removes public schema access and enables row-level security on every business table. For managed production, keep this schema out of the Supabase Data API and use a separately provisioned server role with the DML privileges and RLS policies it needs. Use the schema owner for reviewed migrations. The local verification used the owner role in its disposable database. Production role provisioning remains an environment task.

## Runtime and migration setup

1. Install dependencies with `npm ci` on Node 24.x. Copy `.env.example` to your ignored `.env` for local use. Keep database and mail credentials in server-only environment settings.
2. Create an isolated local or managed development database. Set `DATABASE_URL` for application traffic and `DIRECT_URL` for migrations. Both URLs must contain `schema=tms_enquiries`. Percent-encode special characters in passwords.
3. For Supabase, use **Connect → ORM → Prisma**. Use the transaction pooler for `DATABASE_URL` and direct or session-mode PostgreSQL for `DIRECT_URL`. Session mode is useful on IPv4-only hosts. Configure TLS certificate verification for managed connections. The PG adapter uses unnamed statements and a pool of up to four connections per application process, a five-second connection wait and an eight-second client query deadline. The browser needs no Supabase API key.
4. Review `prisma/migrations/`. Apply approved migrations explicitly with `npm run db:migrate` and verify with `npm run db:status`. Both use `DIRECT_URL`. Run migrations only against the intended environment after reviewing the backup/restore path. Application startup and builds do not apply migrations. Commit a new migration for schema changes and exercise it on a development database first.
5. Set `ENQUIRY_ALLOWED_ORIGINS` to the exact public and authorized preview origins for that instance, with comma-separated origins if needed. Start with `npm run dev` for local development. Without an explicit allowlist, GitHub Codespaces can also use its own forwarded HTTPS origin, derived from the environment's Codespace name and port-forwarding domain. The preview defaults to port 3000. Set `PORT` to a different forwarded port if needed. If the Codespaces tunnel omits the browser's Origin header, the API checks the referrer against the same allowlist. For same-origin browser requests, the API maps the observed Codespaces localhost rewrite back to that workspace’s HTTPS preview before checking the allowlist. Origin rejections include a reason in the server log. If PostgreSQL is unavailable or unconfigured, submissions return a 503 and the form retains the entries.

On Vercel, leave `ENQUIRY_ALLOWED_ORIGINS` unset for Preview and keep automatic exposure of system environment variables enabled. The API recognizes the generated deployment URL and branch alias on Preview, and the generated URL and project production URL on Production. The form submits to the API on the hostname where it was opened. If you want to restrict Production to specific custom domains, set an explicit Production-only allowlist with their exact HTTPS origins. An explicit allowlist overrides automatic detection.

The TypeScript client is generated during development, type checking and builds using matching Prisma 7.10.1 generator packages. The local Cloud proxy denies the native schema-engine download. The reviewed migration was generated and applied with the matching Prisma WebAssembly schema engine against PostgreSQL 17, and a second apply reported zero pending migrations. Use the standard Prisma migration commands from an environment that permits the vendor download for normal release operations.

For a fresh, disposable local test database in a PostgreSQL container, the checked-in SQL can also be run directly. Substitute the name of your disposable container. Direct SQL skips Prisma's migration history, so reserve this method for databases you will discard.

```sh
docker exec -i YOUR_TEST_CONTAINER psql -v ON_ERROR_STOP=1 -U postgres -d tms_enquiries_test   < prisma/migrations/20261209000100_enquiry_backend/migration.sql
```

## Security and privacy

- The API accepts JSON up to 12 KiB and requires a first-party `Origin` and a UUID v4 idempotency key. It rejects cross-site browser requests, unsupported encodings, unknown fields, invalid enums, and filled honeypots. Reads are streaming, so a missing `Content-Length` cannot bypass the limit.
- Application traffic shares a PostgreSQL rate limit of 120 validated requests per minute across processes. An optional trusted ingress header and `ENQUIRY_RATE_SECRET` of at least 32 characters add a ten-per-minute client limit. The ingress must overwrite this header with a single client IP. The backend hashes the value with HMAC and holds no raw IP in the database. Keep upstream request controls on the production ingress.
- Request logs carry a generated request ID, route, HTTP status, duration and category. The API returns safe error messages and field names without database details. It serves no customer listing or lookup. Success responses contain only a reference and confirmation. Raw input stays in the current form. Analytics and tab storage receive no raw form fields.
- The form notice explains that TMS uses contact and tooling details for assessment and follow-up. Access by staff should be limited to those handling enquiries. Proposed retention for owner review is 90 days for rejected or abandoned enquiries and 12 months after closure for quotes that did not become orders. Contractual, legal and backup retention needs separate approval. An approved deletion procedure should remove the enquiry and its dependent rows, then remove the customer record after checking for other enquiries. Attachment handling is deferred.

## Notifications

Sending mail is separate from saving the enquiry. Run `npm run enquiries:notify` from a trusted scheduler, for example once a minute, using the server database environment. Each run claims up to 20 due events. Competing workers can claim an event once per lease. Failed deliveries retry with increasing delays, up to five attempts. Expired claims are reclaimed. Use the non-success counts and `FAILED` rows for an operational alert once the worker is commissioned. The same worker removes rate buckets older than one day when it runs.

Leave the notification mode empty to keep pending mail in the outbox. `ENQUIRY_NOTIFICATION_MODE=development` simulates delivery only against a loopback database and records `SIMULATED`. Configure `resend` mode with `RESEND_API_KEY`, a verified `ENQUIRY_NOTIFICATION_FROM`, and an approved `ENQUIRY_NOTIFICATION_TO` for real delivery. Messages contain only the reference and use the provider's idempotency key. Provider failures never reverse the enquiry transaction. Delivery is at least once across worker crashes, subject to the provider's deduplication window.

## Testing

Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. For database checks, create a disposable loopback PostgreSQL database named `tms_enquiries_test` and migrate it. Build and start the production test app at `http://127.0.0.1:3001` with this test database as `DATABASE_URL` and `ENQUIRY_INTAKE_ENABLED=true` set at build and start. Set the same URL as `TEST_DATABASE_URL` for the following test commands.

- `npm run test:integration` checks real persistence, rollback after an injected outbox error, replay and conflicts, request gates, concurrent rate limiting and worker retries with a simulated adapter.
- `npm run test:enquiry-browser` checks real manufacturing and repair submissions, validation feedback, disabled send state, duplicate clicks, replay after a lost response and confirmation against the saved rows. It uses synthetic contact details.
- `npm run test:browser` checks public routes, accessibility, layout, metadata and context links at desktop, tablet and mobile sizes. It checks invalid form states without intentionally persisting enquiries.

Use `CHROMIUM_PATH` when Chromium is installed elsewhere and `SCREENSHOT_DIR` to retain browser captures. Integration tests inject a database fault and adjust a rate bucket, so they are guarded to a loopback database with the exact test name. Keep a real notification provider disabled for tests.

[Enquiry API contract and examples](ENQUIRY-API.md)

Vercel serves the request endpoint while the outbox runs on a separate private scheduler. Hosted intake stays paused until enabled. See [Vercel deployment](VERCEL-DEPLOYMENT.md) for verified TLS, a private staff handoff and the migration operator workflow.

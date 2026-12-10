# V0.9 database and enquiry reliability

## Schema and transactions

The only migration creates the private `tms_enquiries` schema. UUID primary keys, unique public reference and idempotency key, constrained enums, explicit `TIMESTAMPTZ(3)` and service-specific composite foreign keys match the Prisma model. The customer foreign key restricts deletion while linked. Dependent detail, history, idempotency and outbox rows follow the enquiry on deletion. A PostgreSQL check ties each detail row to its corresponding service. The application maps validated fields explicitly and saves customer, enquiry, detail, status, idempotency and outbox in one transaction.

The public path runs a bounded primary-key replay lookup and one transactional write. The outbox limits each batch to 20 and fetches only needed fields with one relational selection. Existing unique indexes support replay and claim identity. Status/history indexes support private reporting, and rate windows use an atomic upsert with compound identity. EXPLAIN ANALYZE on the small fixture used a one-page sequential lookup for an absent idempotency digest and the outbox status/schedule index for due entries. The small fixture is insufficient to justify additional indexes or infer production plans. Use real workload statistics after launch.

## Failure paths

- Same-key concurrent requests converge on one committed enquiry. A changed payload receives a conflict and a committed response can be replayed for 24 hours. A confirmed UI requires a real saved reference. The uncertain retry marker survives tab reloads without carrying raw form values.
- The outbox uses a five-minute lease, five attempts and bounded exponential retry. The delivery provider receives an idempotency key. A worker crash still leaves an at-least-once delivery model bounded by the provider deduplication period.
- Failed outbox writes roll back database persistence. Failed delivery of a previously saved outbox event never reverses the enquiry. Tests verified both behaviours against disposable PostgreSQL.
- The PostgreSQL client permits up to four connections per process, a five-second pool connection wait and an eight-second client query deadline. Use an appropriate server-side statement timeout as a separate guard, since a caller-side deadline does not replace database cancellation. Review available connections for the actual replica count and scheduled worker.
- A refused PostgreSQL connection returned a safe 503 after the Prisma driver error mapping was corrected. The readiness check tests one harmless read against the enquiry table and coalesces checks. The check does not prove writes or scheduler delivery. Run a controlled quote and outbox check on the approved deployment.

## Production verification still required

Use the runtime role for normal traffic and a separate migration role. Confirm database TLS, provider pool limits, actual restricted grants and RLS policies, and the private schema's exclusion from Supabase's public Data API. The local integration fixture uses a disposable owner connection. It does not certify the managed provider's permissions, network or backup.

Use local restore testing before a migration, and an approved retention process for quotes, histories, audit and backup data. [Enquiry backend](ENQUIRY-BACKEND.md) · [Backup and recovery](BACKUP-RECOVERY.md)

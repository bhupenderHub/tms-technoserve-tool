# PostgreSQL backup and recovery

Proposed owner targets are a recovery point of 24 hours and recovery time of four business hours. Confirm these targets and retention with the business owner and data owner before launch. If losing a day of enquiries is unacceptable, select provider point-in-time recovery with a tested tighter recovery point.

## Backup policy

- Enable provider-managed daily backups and confirm retention, restore options and eligibility on the selected Supabase or PostgreSQL plan. A provisional 30-day target depends on the approved privacy and retention policy.
- Use point-in-time recovery when required by the agreed RPO. Record how far back it can restore and where backups are stored.
- Keep pre-migration snapshots or encrypted authorized exports. Restrict access to the backup operator and audit access. Do not place snapshots, dumps or connection strings in the repository.
- Retain a documented location for migration history and role provisioning. A data-only export does not restore managed roles or platform secrets.

## Restore drill

1. Confirm the intended restore point and incident owner. Provision a separate, private recovery database with separate credentials and live notifications off.
2. Restore using the provider recovery feature or the team's approved PostgreSQL tooling. Record elapsed time and the timestamp of the latest recoverable accepted record.
3. Verify schema and migration history, permission boundaries, enquiry/detail/history/idempotency relationships and outbox state. Use row counts and controlled private samples only.
4. Reconcile pending delivery before turning on any worker. Rehearse a private test enquiry. Observe restore checks and compare to the RPO and RTO.
5. For real cutover, coordinate traffic and worker isolation, get owner approval, and retain the original database for investigation. Validate before switching the app and scheduler. Prefer a reviewed corrective migration over an untested reverse migration.

The local drill used a custom-format pg_dump and pg_restore into a separate disposable PostgreSQL 17 database. It restored 36 synthetic enquiries and the matching idempotency and outbox rows. Provider backups are a deployment requirement. Local SQL fixture results do not constitute a managed backup or restore test.

## A missing customers table

Pause intake and the notification worker for the affected database. Record the approximate deletion time and time zone. Keep the database intact and restrict access to the incident operator. If a deletion is still in an open transaction in the original session, roll back that transaction. For a committed deletion, inspect Supabase backups and Point in Time Recovery. Check for an authorized private export or a separate database snapshot if no provider backup is listed.

Run this read-only check in the affected project's SQL Editor. It reports table and constraint presence without returning customer details.

```sql
SELECT
  to_regclass('tms_enquiries.customers') IS NOT NULL AS customers_exists,
  to_regclass('tms_enquiries.enquiries') IS NOT NULL AS enquiries_exists,
  EXISTS (
    SELECT 1
    FROM pg_catalog.pg_constraint
    WHERE conname = 'enquiries_customerId_fkey'
      AND conrelid = to_regclass('tms_enquiries.enquiries')
      AND confrelid = to_regclass('tms_enquiries.customers')
      AND contype = 'f'
      AND convalidated
  ) AS customer_foreign_key_valid;
```

If `enquiries_exists` is true, the following count shows how many enquiry rows reference customers. This works even if the customer table is missing.

```sql
SELECT count(*) AS enquiries_remaining, count(DISTINCT "customerId") AS customer_ids_needed
FROM tms_enquiries.enquiries;
```

If `customers` is missing and enquiries remain, their UUIDs can reconcile genuine restored customer rows. Enquiry rows do not hold names, phone numbers, email addresses or company names. The migration history can supply the table definition, but it cannot supply those rows. PostgreSQL `DROP TABLE … CASCADE` can remove the foreign key and leave the referencing enquiry rows in place.

Restore the last usable pre-deletion snapshot into a separate private environment using a provider-supported recovery option. Reconcile its `customers.id` values with every surviving enquiry on the affected database. Investigate gaps before cutover, including customers created after the snapshot. Rehearse a transaction that recreates the customer table from the checked-in DDL, restores the matched rows with their original IDs, restores its RLS and approved grants and policies, and recreates and validates `enquiries_customerId_fkey`. Take a fresh private snapshot before the reviewed live repair, and verify existing enquiry counts, relationships and both submission flows. If no genuine source covers all missing IDs, keep intake paused and retain the existing enquiries for the incident owner. If a read-only check confirms there are zero enquiries, an operator can separately review an empty-table repair.

An applied Prisma migration can still show as up to date after a manual table deletion. Use the checks above to detect drift. Resetting migration history, rerunning the full initial migration and restoring an older snapshot over the affected database can discard surviving records or fail on existing objects.

## Prevent accidental changes

- Use separate Supabase databases and credentials for development and production. Use synthetic records and a disposable database when testing deletion, resets or migration repairs.
- Use a read-only, non-owning credential for everyday production review. Give the application's intake and worker roles only the specific grants and RLS policies they need. Keep them out of the schema owner's role and grant neither role table ownership, schema creation, nor the ability to truncate the business tables.
- Keep the owner or migration credential in a separate operator workflow for reviewed schema changes. Use a private snapshot and a verified restore path before destructive maintenance. The Supabase SQL Editor can run with elevated privileges, so use the restricted connection for routine review.
- Configure a private alert on the enquiry readiness check once a database is connected. The health endpoint verifies the customer and enquiry relationship without reading customer details. The foreign key restricts customer deletion while a live enquiry references that customer.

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

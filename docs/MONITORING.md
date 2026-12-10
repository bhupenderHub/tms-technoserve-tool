# Production monitoring

| Signal | Suggested initial alert |
| --- | --- |
| Website availability | Three failed homepage probes in five minutes. Check HTTP status, critical image and origin. |
| App readiness | Repeated non-200 from `/api/health`. Use a 30-second probe interval and correlate with PostgreSQL pool and permissions. The check reveals only `ready` or `unavailable`. |
| Enquiry failures | Repeated 5xx responses or a sustained rise in the ratio of server-side failures to attempted submissions. Correlate by `X-Request-Id`. |
| Enquiry latency | Track p50 and p95 and investigate sustained p95 above the agreed service objective. Use load and database wait to set the alert after launch. |
| Outbox backlog | Alert on failed rows, missing scheduler runs or pending/expired processing entries older than ten minutes. Check lease recovery and provider status. |
| Abnormal traffic | Review spikes in 429s, invalid requests and origin rejections. Configure ingress caps across replicas, including the optional analytics endpoint. |

Enquiry logs contain status, timing and request ID. Analytics delivery emits only a safe failure category and ID. The worker logs outcome counts. Browser errors show branded recovery without internal details. Review provider logs for body capture or secret-bearing URLs before launch. Do not send database credentials, drawings, enquiry notes or individual contact details to monitoring services.

Assign a named notification recipient and operational owner. Check readiness, compare safe server logs, verify the restricted DB role and worker schedule, and triage the appropriate provider. Use a private enquiry process if notifications are unavailable. [Recovery plan](BACKUP-RECOVERY.md)

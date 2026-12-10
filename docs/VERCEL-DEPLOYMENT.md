# V1.0 Vercel deployment runbook

The requested Vercel project is **tms-technoserver-tool**. Its requested production URL is **https://tms-technoserver-tool.vercel.app**. The GitHub repository is **bhupenderHub/tms-technoserve-tool**. Verify that your Vercel team controls the exact project alias before treating it as canonical. This workspace prepares a release candidate. Vercel account access, a hosted deployment and its database are outside the local verification.

## 1. Review the release in GitHub

1. Review the local V1.0 candidate and complete the checks in [soft-launch checklist](SOFT-LAUNCH-CHECKLIST.md).
2. After explicit approval to publish the release, commit it to a release branch, push that branch, and open a pull request to `main`. Review the diff and require the **Verify website** workflow. Keep the V0.8 SEO and V0.9 readiness changes in the same release history. Confirm that `main` contains the approved commit before importing the repository. The preparation check found GitHub `main` at `30cd821`, which predates these release safeguards.
3. Because Vercel can build and publish the production branch on import, set the Production environment values in the import screen before clicking **Deploy**. If the repository is already linked, inspect its branch and deployment settings before merging. Use a nonproduction branch to test Git-connected Preview deployments once the project is linked.

## 2. Import into Vercel

Sign in with the TMS account or team. Choose **Add New → Project → Import Git Repository**, connect GitHub if required, then choose **bhupenderHub/tms-technoserve-tool**. If it is missing, configure the Vercel GitHub App’s repository access for that exact repository. Select the intended owner or team.

| Vercel field | Value |
| --- | --- |
| Project Name | `tms-technoserver-tool` |
| Framework Preset | Next.js |
| Root Directory | Repository root |
| Node.js Version | 24.x |
| Package Manager | npm using the checked-in `package-lock.json` |
| Install Command | `npm ci --include=dev` |
| Build Command | `npm run build` |
| Output Directory | Leave the Next.js default |
| Production Branch | `main` |
| Automatically expose System Environment Variables | Enabled |

Next.js handles static pages, the image optimizer, and Node.js Route Handlers using the standard preset. The build generates the Prisma client through `prebuild`. It has no migration or seed step. Readiness and analytics functions declare a 15-second budget and the enquiry handler declares 30 seconds. Check that the selected Vercel plan and region support these settings and place the database and functions close together where the plan allows. The Three.js chunks and model load after visitor activation. Images and models are shipped with the release. There is no upload path or reliance on persistent function storage.

Set these **Production** scope values for the informational soft launch.

| Name | Value |
| --- | --- |
| `SITE_URL` | `https://tms-technoserver-tool.vercel.app` |
| `SITE_INDEXABLE` | `false` |
| `ENQUIRY_INTAKE_ENABLED` | `false` |
| `ENQUIRY_ALLOWED_ORIGINS` | `https://tms-technoserver-tool.vercel.app` |

Leave Production database and analytics values unset if their checks are pending. Leave mail and migration credentials outside Vercel. Supply verified public details as they become available. For Preview set both flags to `false`, leave the production allowlist out of Preview, and leave its database unset unless you provision a separate Preview database. Review Vercel Deployment Protection for Preview and generated deployment URLs. The intended production alias can be public for the informational launch. Environment changes take effect on a new deployment.

Choose **Deploy** only when ready to publish. In **Project → Settings → Domains**, verify that the exact requested hostname belongs to that project and is assigned to Production. If the name is unavailable, stop for owner approval of the actual host and update both URL settings before publication. Verify HTTPS and the actual deployment revision. A successful build alone does not verify the assigned hostname or database.

[Importing from GitHub](https://vercel.com/docs/git/vercel-for-github) · [Vercel system variables](https://vercel.com/docs/environment-variables/system-environment-variables) · [Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

## 3. Prepare PostgreSQL and run reviewed migrations

1. In the selected Supabase project, use the **Connect** panel to identify the transaction pooler and the direct or session pooler endpoints. Use separate Production and Preview projects or separate isolated databases and credentials. Keep the `tms_enquiries` schema outside the Supabase public Data API. The migration revokes public schema access and enables RLS. Have the database operator provision separate authorized migration, intake and staff access, with the required grants and RLS policies. Use a restricted runtime credential and validate it with both enquiry flows before launch. Never expose a database credential to the browser.
2. Use the transaction pooler for Vercel `DATABASE_URL` with `schema=tms_enquiries` and `sslmode=verify-full`. Preserve other required provider parameters and use `&` when adding parameters to an existing query. Verify the hostname and certificate trust. The Node PostgreSQL adapter uses a maximum of four connections per function process, a five-second connection wait and an eight-second client query deadline. Check replica/concurrency capacity with the provider and choose a server-side statement timeout as well. Reject a pooler configuration that only works with certificate verification disabled.
3. Run migrations from the operator release checkout with Node 24, the approved commit, and `DIRECT_URL` supplied through the release environment or its ignored `.env`. This value uses the **direct or session-mode** connection and migration role and contains `schema=tms_enquiries`. Use the TLS options supported by Prisma’s connection URL or provider instructions, such as `sslmode=require&sslaccept=strict` where supported. Use the verified CA if the provider requires it. The migration CLI may require access to download the native Prisma engine. Confirm the target project, database, existing data and backup/restore readiness before connecting. Apply the release first to an isolated nonproduction environment.

```bash
npm ci --include=dev
npm run db:status
npm run db:migrate
npm run db:status
```

The first status can report pending migrations. Review it before running the next command. `db:migrate` runs `prisma migrate deploy` using `DIRECT_URL`. If an existing schema was provisioned outside Prisma, reconcile its schema and migration history with the database operator before applying any migration. Keep `DIRECT_URL` out of Vercel Build, Preview and Runtime scopes.

4. Add the verified restricted `DATABASE_URL` to Vercel Production and redeploy with intake still paused. Verify that `GET /api/health` returns `200` and `{"status":"ready"}`. This proves a limited database read, so test the actual write/read workflow on the isolated Preview database before enabling production intake. If a controlled production write is authorized later, run one manufacturing and one repair smoke enquiry under the agreed operator procedure and record only safe references in the release report.

[Supabase with Prisma](https://supabase.com/docs/guides/database/prisma) · [Prisma migrate deploy](https://www.prisma.io/docs/orm/reference/prisma-cli-reference#migrate-deploy)

## 4. Staff handoff and notifications

Keep `ENQUIRY_INTAKE_ENABLED=false` until someone can retrieve saved enquiries privately and is responsible for follow-up. Give authorized staff a separate access route such as the Supabase SQL Editor under a role confirmed for private review. Do not share the runtime credential with staff. The app has no admin dashboard. Keep enquiry contents inside approved private tools.

An authorized reviewer can list recent references with read-only SQL in the intended database.

```sql
SELECT reference, service, status, "createdAt"
FROM tms_enquiries.enquiries
ORDER BY "createdAt" DESC
LIMIT 25;
```

To read an individual enquiry, filter on its exact reference and join `enquiries."customerId"` to `customers.id`. The related requirement tables key off the enquiry ID. Have the owner verify permitted columns and the reviewer role before relying on this handoff, and agree who checks the queue and how often. If email is unconfigured, enquiry and outbox records remain durable. Monitor the backlog and arrange authorized retention of old rate windows.

For email, run the existing outbox worker as a **private scheduled job** outside ordinary Vercel Functions. Provision the approved Node 24 checkout with `npm ci --include=dev` and `npm run db:generate`. Set the worker's own restricted `DATABASE_URL` and the Resend settings in the scheduler’s secret store. Schedule `npm run enquiries:notify` on the authorized runner at the cadence you can monitor. The job claims a bounded batch, records retry state, recovers expired leases and prunes old rate windows. Monitor failed events, backlog and scheduler failures before relying on mail. Production mail requires a verified sender, approved recipient and a controlled delivery check. There is no public cron endpoint.

Once setup and the private workflow are verified, set `ENQUIRY_INTAKE_ENABLED=true` on Production only and deploy again. Keep indexing off during this controlled intake phase. [Enquiry and worker details](ENQUIRY-BACKEND.md) · [Monitoring](MONITORING.md)

## 5. Verify, promote and roll back

- Check homepage, service and industry routes, Contact, both quotation contexts, mobile navigation, image responses and 3D activation/fallback. Inspect the canonical and Open Graph image host, HTTP headers, and the paused enquiry message. Check the status of the retired preview routes. The linked engineering lab is intentionally available and carries noindex.
- While `SITE_INDEXABLE=false`, confirm a noindex response header and HTML metadata and an empty sitemap. A soft launch is still public access on the intended alias. Use deployment protection where confidentiality is required.
- After content, privacy and functional approval, set `SITE_INDEXABLE=true` and deploy again. Verify the production canonical, indexable pages, Organization/Service schema and sitemap. Submit the sitemap in Search Console once the approved property is available. Add a future custom domain in Vercel and update `SITE_URL` and the production origin allowlist together. Publish redirects and verify absolute links and sharing on the actual domain.
- GitHub changes to `main` can start a Production deployment. Changes to other connected branches can start Preview builds with their own settings. Require CI and PR approval before merging into `main`. Vercel environment updates require a new build when affecting static output. Record the deployment commit, URL and relevant evidence after each release.
- If the app must be rolled back, use **Deployments** to identify the last verified compatible Production deployment, then use **Instant Rollback** where available or promote/redeploy the verified revision. Verify the resulting domain, headers, intake state and health. A rollback can restore older environment snapshots. If intake is unsafe, deploy a known gate-aware build with the flag false or disable intake at ingress. An application rollback does not revert database changes. Pause intake and the worker before any database recovery, and follow the database operator’s repair or restore plan.

[Deployment protection](https://vercel.com/docs/deployment-protection) · [Instant Rollback](https://vercel.com/docs/deployments/instant-rollback) · [Backup and recovery](BACKUP-RECOVERY.md)

## Local verification and open gates

The local checks passed for `npm ci`, lint, TypeScript, the standard, informational and index-enabled builds, 30 unit tests and seven PostgreSQL integration tests. Chromium covered all 16 public routes, both enquiry types, retry after a lost response, the outbox with a simulated provider, the motion and 3D fallback paths and the production-like policies. The soft-launch rehearsal checked the requested canonical and social image host, HSTS while noindex, an empty sitemap, unavailable prototype routes and a 503 before any enquiry write.

npm audit reported zero vulnerabilities. One simulated mobile Lighthouse run for the informational homepage scored 95 for performance and 100 for accessibility. It measured 2.9 s LCP, 0.02 CLS and 60 ms total blocking time. The site deliberately fails the crawlability audit while noindex is enabled. These are loopback laboratory results. [Prior performance and accessibility evidence](PERFORMANCE-REPORT.md)

Cloud denied the native Prisma migration engine checksum download. The checked-in SQL applied to the disposable PostgreSQL database and both live-persistence test journeys passed there. Perform the normal Prisma migration and verify it from the chosen release environment. Vercel project ownership, deployment plan, the public alias, actual hosted database connectivity and staff retrieval or notification delivery remain unverified.

**Release recommendation.** Ready for the owner to authorize an informational deployment after the reviewed revision is on GitHub and the Vercel alias is confirmed. Keep database-backed intake paused until its operational checks pass. [Exact soft-launch gates](SOFT-LAUNCH-CHECKLIST.md)

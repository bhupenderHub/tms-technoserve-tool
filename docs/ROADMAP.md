# Milestones

| Milestone | Scope | Acceptance |
|---|---|---|
| V0.1 (complete) | Scaffold Next.js TS App Router; structure and scripts | Dev server, lint, typecheck, build; no feature creep |
| V0.2 (direction selected) | Three industrial hero prototypes | Owner selected Masterpiece for the hero, Anatomy for the engineering section, and Steel to Product for appliance tooling |
| V0.3 (ready for review) | Complete homepage with a frontend quotation form | Responsive homepage, working navigation, conceptual asset credits and local form validation |
| V0.4 (ready for review) | Cinematic motion and manufacturing storytelling | Natural scroll, reduced motion, stable blueprint states and verified browser interactions |
| V0.5 (ready for review) | Interactive 3D lab and opt-in homepage Anatomy viewer | Metallic, blueprint and exploded modes, technical controls and static fallback |
| V0.6 (ready for review) | B2B pages, responsive navigation, quotation preview and content architecture | 16 routes, approved-claim boundaries, accessible interactions and production checks |
| V0.7A (ready for review) | Enquiry API, PostgreSQL and notification outbox | Validated and idempotent persistence, browser confirmation and isolated database checks |
| V0.7B | Private enquiry administration | Admin authentication, lifecycle operations and private attachment handling |
| V0.7D (ready for review) | Public visual refinement and interaction lab | Six-stage manufacturing chapter, responsive motion, verified public and enquiry flows |
| V0.8 | SEO | Metadata, canonical, sitemap, robots, structured data from verified facts, noindex preview |
| V0.9 (audited, launch gated) | Production readiness, application hardening and QA | Reproducible builds and isolated testing. Owner and hosting gates before V1.0 |
| V1.0 (prepared locally) | Vercel informational soft launch | Verified candidate locally, publish approved GitHub revision and rehearse on the requested host with intake and indexing paused |
| V2.0 | Optional admin / quoting / job tracking | Separate scope after real lead demand |

At each milestone record actual test results, changed files, screenshots if available, remaining gaps and approval status.

## V0.1 — Project Foundation

Implemented the Next.js App Router foundation with npm, TypeScript, and Tailwind CSS. The placeholder uses the approved carbon and blueprint palette, a text wordmark, and a labeled conceptual mould schematic. The official logo and production origin remain pending. The placeholder carries a `noindex, nofollow` directive until launch preparation.

- Created `src/app/`, `src/components/`, `src/content/`, and `src/lib/` for routes and global styles, reusable UI, typed business copy, and shared metadata.
- Added `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, and `eslint.config.mjs`. Updated `.gitignore` for generated Next.js types.
- Verified `npm ci`, `npm run lint`, `npm run typecheck`, and `npm run build`. The development and production servers returned the expected homepage.
- Captured Chromium screenshots at 1440, 768, and 390 px. Each viewport passed checks for layout overflow, local font loading, visible keyboard focus, and page errors.
- ESLint 9 matches the Next.js lint plugins' peer ranges. npm reports that ESLint 9 is deprecated. Revisit the version when those plugins support ESLint 10.
- Local preview command is `npm run dev`.
- V0.1 was ready for owner review at handoff.

## V0.2 — Industrial hero prototypes

Run `npm run dev` and compare `/preview/v3-masterpiece`, `/preview/v3-anatomy`, and `/preview/v3-steel-to-product`. Each route is statically rendered and marked `noindex, nofollow`. The quote button previews the interaction and clearly indicates that submissions are unavailable. The capabilities button describes in-house and partner-supported operations.

- **Masterpiece** uses a full-bleed conceptual steel mould with an asymmetric headline and scene annotations.
- **Anatomy** uses five transparent Blender renders, a component index, and CSS assembly transitions. The exploded view and engineering notes render immediately. Reduced-motion mode changes states without transitions.
- **Steel to Product** pairs a conceptual mould and appliance housing in an annotated side-by-side photograph.
- Added the route and scoped CSS in `src/app/preview/`, shared preview UI in `src/components/preview/`, copy and annotation data in `src/content/hero-previews.ts`, and compressed WebP renders in `public/preview/`. The prototypes use the existing framework dependencies.
- Passed lint, type checking, and the production build. Verified navigation, focus, quote and capabilities dialogs, anatomy controls, image loading, and layout overflow in Chromium at 1440, 768, and 390 px. Automated axe checks for WCAG A and AA returned zero violations in the checked states. Captured and reviewed all nine viewport screenshots plus the assembled view.
- The reference directory contains no approved mould photography or CAD. Masterpiece and Steel to Product use AI-generated concepts. Anatomy uses an illustrative assembly with machined features and no dimensional data.
- For production, source approved studio photos of an actual tool from three-quarter and cavity-side angles, the matching moulded component, and an exploded CAD export with named plates, inserts, guide pillars, and ejectors.

## V0.3 — Complete homepage

Run `npm run dev` and open the root route. The homepage combines the Masterpiece hero, interactive Anatomy visual and Steel to Product comparison with services, company history, industries, toolroom capabilities, material selection, repair assessment, manufacturing steps, FAQs, and quotation and contact information.

- The root page composes reusable server-rendered sections from `src/components/home/` with typed copy in `src/content/home.ts`. The mobile menu, mould interaction and local form validation use small client components. The shared engineering visuals live in `src/components/engineering/` and continue to serve all three V0.2 routes.
- Added locally served, compressed toolroom and mould inspection illustrations. The [asset manifest](ASSETS.md) records source, licensing, and replacement guidance. The repair section describes an inspection. Before-and-after comparisons and case studies await verified material.
- The quotation form includes new mould and repair scopes. It validates locally and requires a damage description for repairs. Browser verification confirmed zero submission requests. Official contact details and the enquiry backend are pending.
- Passed `npm run lint`, `npm run typecheck`, and `npm run build`. Chromium verified the production homepage and all three V0.2 preview routes at 1440, 768, and 390 px. Homepage checks covered images and fonts, layout overflow, navigation and focus, keyboard and touch interactions, reduced motion, FAQs and both quotation scopes. Automated axe checks found zero violations in the checked states.
- Captured and inspected complete homepage screenshots at the three widths. Verified the downloadable HTML review at desktop and mobile widths. The staging homepage carries `noindex, nofollow`.

## V0.4 — Cinematic motion and engineering storytelling

Run `npm run dev` and open the root route. The homepage introduces a restrained hero light pass, editorial entrance and native scroll progress. The blueprint-to-steel interaction uses linework and a metal render aligned to the same model. Anatomy supports inspection and assembly, and the four-stage appliance sequence connects steel stock to tooling and the moulded component.

- Added shared timing tokens, CSS motion and a one-shot observer that loads Motion Mini for eligible section reveals. Added blueprint and workshop gallery components, and supplied the existing anatomy viewer with a typed assembly model. Documented each animation and its mobile and reduced-motion behavior. [Motion inventory](MOTION.md)
- Added lightweight service crops, projected blueprint linework, the aligned steel render and a steel stock illustration. All remain visibly credited conceptual assets. Actual workshop and repair comparisons depend on verified project material. [Asset manifest](ASSETS.md)
- Passed lint, type checking and the production build. Chromium passed homepage and V0.2 route checks at 1440, 768 and 390 px. Verified native scrolling, responsive layout, keyboard and touch controls, stable blueprint states, reduced motion, animation cancellation, CTA navigation and local quote validation. Automated axe checks returned zero violations in the checked states.
- Captured before-and-after screenshots at all three widths, an annotated blueprint detail and a desktop interaction recording. Verified the downloadable offline review on desktop and mobile. The local initial-load measurements are recorded in the motion inventory.

## V0.5 — Interactive engineering experience

Run `npm run dev` and open `/preview/engineering-lab` or choose **Open 3D viewer** in the homepage Anatomy section. The lab was tested before homepage integration. The viewer uses a locally authored conceptual GLB with 14 independently named nodes, three visualization modes, component annotations, camera controls and an illustrative moulding cycle. The homepage adds an optional scroll guide and retains the layered illustration as its static view.

- Added the isolated engineering feature, model-generation source and compressed GLB. Three.js, React Three Fiber and Drei load with the optional scene. Motion uses the existing timing tokens and drives one assembly pose. [Engineering architecture, model preparation and measurements](ENGINEERING.md) · [Asset manifest](ASSETS.md)
- Passed lint, type checking, the production build and all three Node tests. Chromium verified 1440 and 768 px 3D, 390 px static fallback, keyboard and touch controls, reset, natural homepage scrolling, simulated network and GLB failures, context loss, recovery and offscreen inactivity. Captured all three visual modes and recorded the interaction.
- The project-authored GLB is 892 kB. The homepage loads no model before activation. Local software rendering did not reach the desktop frame-rate target. Hardware performance and verified production CAD remain pending. V0.6 awaits owner review.

## V0.6 — B2B website and content architecture

Run `npm run dev` from the repository and open the root route at port 3000. The existing homepage and opt-in engineering experience now link into a 16-route site. About, Services, Capabilities, Contact and Insights have dedicated layouts. The new mould and repair services have separate pages and enquiry paths. Six industry pages include a flagship appliance component breakdown and a static engineering illustration.

- Added App Router pages in `src/app/(site)/`, shared disclosure navigation in `src/components/layout/`, lightweight editorial components in `src/components/site/`, typed content and publication gates in `src/content/`, and local image and SEO configuration. Service and industry detail pages prerender from known slugs; unavailable slugs return 404.
- Added a dedicated client-side quotation preview using React Hook Form and Zod. Service and industry CTAs configure its initial mode. Existing homepage quotation behavior uses native validation. Both experiences validate locally and display their preview status.
- Added five visibly credited conceptual industry images, draft article outlines and the evidence model for future case studies. The sitemap excludes drafts, previews and the preview form. [Page inventory and content verification](SITE-CONTENT.md) · [Asset manifest](ASSETS.md)
- Verified lint, type checking, the production build and eight Node tests. The browser suite checks all 16 routes at 1440, 768 and 390 px, including content, metadata, internal links and fragments, image and font loading, overflow, console errors, navigation and quotation behavior. Automated axe found zero WCAG A and AA violations in tested states. Captured desktop, tablet and mobile screenshots.
- Rechecked the existing 3D lab at desktop and tablet sizes, mobile and reduced-motion fallbacks, model loading and recovery, and homepage activation, scroll guidance and return to the static viewer. Inner pages and the initial homepage request no 3D model.
- Across three cold local Chromium runs at each width, homepage transfer was 561.2 kB on desktop and 493.0 kB on mobile, down about 4.0 kB each from V0.5. Initial JavaScript increased about 1.0 kB to 155.1 kB with the shared navigation. Layout shift held at 0.0043 on desktop and 0 on mobile. These are local production-build measurements. The lab used software rendering, so GPU performance on customer hardware remains unverified.
- Runtime dependencies added are `react-hook-form`, `zod` and `@hookform/resolvers`. Browser tests use the development dependencies `playwright-core` and `axe-core` with system Chromium. After a build, start `npm run start -- --port 3001` and run `npm run test:browser`. Set `CHROMIUM_PATH` for a different browser installation and `SCREENSHOT_DIR` to capture screenshots.
- Owner review remains open for contact details, the production origin, workshop and project photography and technical scope. Enquiry submission remains a V0.7 task. V0.6 is ready for review in the workspace.

## V0.7A — PostgreSQL enquiry backend

The existing homepage and detailed quotation forms submit manufacturing and repair enquiries through `POST /api/v1/enquiries`. The API validates the request, normalizes the phone and commits the customer, enquiry, service details, initial status, idempotency and notification event together. The browser displays the saved reference and retains entered details during a recoverable failure. An unchanged retry receives the original reference.

- Added the Prisma schema and reviewed SQL migration under `prisma/`. Added the Node.js route, typed form contract, server modules and notification worker. The private schema uses row-level security. PostgreSQL backs the shared rate limit, and a trusted-proxy client bucket is optional.
- Used Prisma Client and the PostgreSQL adapter 7.10.1 and `libphonenumber-js`. The pinned Prisma TypeScript generator runs during development, type checking and builds. Native migration CLI downloads were blocked in Cloud, so the matching Prisma WebAssembly schema engine applied the migration on isolated PostgreSQL 17 and confirmed zero pending migrations on a second run.
- Lint, type checking, the production build, 16 unit tests and seven PostgreSQL integration tests passed. Chromium verified all 16 public routes at 1440, 768 and 390 px, with axe checks on the tested states. The live form tests verified manufacturing and repair persistence, required fields, pending and failure states, a replay after a lost response and changed-payload key rotation. The existing interactive 3D lab, mobile fallback and homepage activation passed regression testing.
- Supabase credentials, the production database role and the scheduled notification worker await provider configuration. Real mail was outside this verification. The form notice and draft retention proposal are ready for review. [Backend and setup](ENQUIRY-BACKEND.md) · [API examples](ENQUIRY-API.md)

The enquiry API recognizes the current GitHub Codespaces preview and Vercel deployment origins when no explicit allowlist is configured. Explicit allowlists take precedence. The Codespaces check uses the app port and can verify the referrer when the tunnel omits Origin or normalize the tunnel’s localhost rewrite. Local preview still uses `npm run dev`.

## V0.7D — Advanced CSS and motion

The public website adds layered hero lettering, desktop inspection lighting, responsive navigation feedback, clearer service and industry links, and a six-stage manufacturing chapter. The chapter follows steel stock through machining, tool development, fitting and assembly, the finished mould and its corresponding component. It uses existing conceptual images. Forms gain focus, pending and confirmation cues while retaining the existing submission flow.

Run `npm run dev`. Open the homepage for the public refinements or `/preview/interaction-lab` to inspect the reusable motion patterns. The lab returns 404 in the production build. [Design notes](DESIGN.md) · [Motion audit and changed components](MOTION.md) · [Asset sources](ASSETS.md)

Validation covered lint, type checking, the production build, 18 unit tests, seven PostgreSQL integration tests, and the real enquiry browser journey with synthetic enquiries in isolated PostgreSQL. Chromium checked all 16 public routes at 1440, 768 and 390 px, with automated accessibility and overflow checks. Focused browser checks covered hover, keyboard, touch, back navigation, reduced-motion cleanup and development-only lab access. The engineering regression passed at both interactive widths, including the static fallback and model recovery.

Captured before-and-after Chromium screenshots and a recording of the pointer light, blueprint and manufacturing chapter. Initial homepage transfer increased about 4.5 kB and CLS held steady at both measured widths. Firefox, WebKit and Lighthouse were unavailable locally. Hardware rendering and real-user Core Web Vitals remain unverified. [Measurements](MOTION.md)

## V0.8 — Search visibility and customer acquisition

Implemented in the workspace for owner review. The 16 public routes retain their enquiry and engineering experiences, with centralized production metadata, canonical URLs, indexing controls, structured data, responsive image delivery and branded share cards. The publication gate keeps all ten article outlines in draft. Optional GA4 captures approved attribution fields and records a confirmed enquiry once across retries in the same tab.

- Run `npm run dev` to review locally on port 3000. The build defaults to noindex until the production settings are approved. [Search architecture](SEO-STRATEGY.md) · [Keyword map](KEYWORD-MAPPING.md)
- Validation covers lint, types, the production build, 24 unit tests, seven isolated PostgreSQL tests, Chromium route and SEO checks across desktop, tablet and mobile, and real manufacturing and repair enquiry paths. [Audit and performance measurements](SEO-AUDIT.md)
- To launch, confirm the canonical domain, registered business details and contact channels. Set up the external search profiles and, if collection is approved, a GA4 property and privacy configuration. The article author, technical approvals and genuine imagery remain follow-up content work. [Local SEO](LOCAL-SEO.md) · [Analytics and privacy](ANALYTICS.md) · [Launch checklist](LAUNCH-CHECKLIST.md)

## V0.9 — Production readiness audit

Local readiness fixes include browser security headers, a constrained production origin policy, bounded request reads and analytics forwarding, recoverable enquiry retries, safe PostgreSQL outages, a readiness endpoint and a branded route error boundary. The scoped Effect patch clears the observed npm advisories. Private database schema and approved visual direction are preserved. Responsive engineering layers reduced transfer on the tested mobile scroll path.

- Clean install, lint, typecheck, the staged and indexed build, 26 unit tests, seven isolated PostgreSQL integration tests, completed manufacturing and repair browser flows, SEO checks, AX checks and responsive Chromium tests passed. A synthetic backup restored in a separate database. Managed provider operations and remote GitHub Actions execution await verification.
- **NO-GO for production** until the verified public domain and details, hosted security and database configuration, backup/restore, notification handoff and monitoring gates have passed. Native Prisma downloads and Firefox/WebKit tooling were blocked by Cloud network policy.
- Run `npm run dev` and open port 3000 for local review. [Production audit](PRODUCTION-AUDIT.md) · [QA results](QA-REPORT.md) · [Performance](PERFORMANCE-REPORT.md) · [Launch gates](PRODUCTION-LAUNCH-CHECKLIST.md)

## V1.0 — Vercel preparation

The local release candidate targets the `tms-technoserver-tool` Vercel project. It uses the standard Next.js preset on Node 24.x, build-time Prisma client generation and scope-specific settings. Indexing and intake are separate. The first informational release keeps them paused. Approved business photos and brand assets can be added through the content registry, with the text wordmark and visibly credited visuals ready for the initial release.

- Locally verified clean install, lint, types, builds, 30 unit tests and seven disposable PostgreSQL integration tests. Chromium verified manufacturing and repair submissions against the isolated database, the 16 public routes at 1440, 768 and 390 px, motion, 3D failure recovery, enforced headers, indexed SEO and the paused soft-launch state. npm reported zero vulnerabilities. Cloud denied the native Prisma engine download. The checked-in SQL applied to the disposable database.
- The candidate is ready for an informational soft launch after the owner approves the release revision and verifies the Vercel project and HTTPS. Hosted intake stays gated until the real restricted database, migration history, backups and private staff handoff have been verified. Official indexing awaits separate approval.
- GitHub `main` was still at `30cd821` during preparation. Publish the approved release before linking `main` to Vercel. This milestone stops at preparation.
- Run `npm run dev` on port 3000 for local review. Set `ENQUIRY_INTAKE_ENABLED=false` to preview the paused state. [Vercel runbook](VERCEL-DEPLOYMENT.md) · [Soft-launch checklist](SOFT-LAUNCH-CHECKLIST.md) · [Asset replacement](ASSET-REPLACEMENT-GUIDE.md)

### Enquiry database recovery follow-up

The informational release went live from the reviewed GitHub tree. HTTPS, the homepage, services, quotation, canonical links, noindex and paused intake passed hosted checks. Vercel published the tracked source directly. Automatic deploys await the Vercel account's GitHub login connection. [Live site](https://tms-technoserver-tool.vercel.app)

The readiness endpoint now verifies the customer relation and its validated foreign key. Lint, types, the production build, 30 unit tests and eight disposable PostgreSQL integration tests passed. The new test simulates a dropped customer table and rolls the change back. The recovery runbook covers read-only diagnosis, preserving surviving enquiries, restoring original customer IDs, and restricting everyday access. Recovery of the affected Supabase database awaits confirmation of its schema and a usable customer restore source. [Backup and recovery](BACKUP-RECOVERY.md)

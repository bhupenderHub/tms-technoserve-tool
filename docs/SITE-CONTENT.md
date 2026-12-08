# V0.6 site inventory and content verification

## Route inventory

| Route | Main content and customer action | Delivery |
|---|---|---|
| `/` | Existing industrial homepage, engineering Anatomy, FAQs and compact enquiry form | Static |
| `/about` | Company story, reported founder and company history, tooling approach and contact | Static |
| `/services` | Compare new mould manufacture and repair, then choose a service or quote path | Static |
| `/services/plastic-injection-mould-manufacturing` | Applications, operations, materials, development stages and cost factors. Open a new mould quote | Static slug |
| `/services/mould-die-repair` | Wear and damage, assessment, repair decisions and FAQs. Open a repair assessment | Static slug |
| `/industries` | Lead with appliance tooling and browse five additional applications | Static |
| `/industries/mixer-grinder-juicer` | Appliance component breakdown, annotated engineering context, service paths and contextual quote | Static slug |
| `/industries/household-kitchenware` | Lids, closures, finish and repeatable fitting | Static slug |
| `/industries/toys` | Shells, ribs, finish, release and assembly considerations | Static slug |
| `/industries/medical-healthcare` | Example plastic enclosures and fit considerations with limited application scope | Static slug |
| `/industries/automotive` | Example non-safety-critical trim and covers with limited application scope | Static slug |
| `/industries/custom-plastic-components` | Project drawings, mounts, enclosures and custom interfaces | Static slug |
| `/capabilities` | In-house and partner-supported operations, seven material entries and eight-stage general workflow | Static |
| `/contact` | Known workshop neighbourhood, configured contact channels and enquiry links | Static |
| `/request-quote` | New mould and repair submissions with allowlisted service and industry context | Server-rendered on request, noindex |
| `/insights` | Questions to prepare for a technical discussion and links to existing references | Static |

The engineering lab and three concept previews remain available under `/preview` with noindex and outside the sitemap. The homepage links to the existing engineering lab as part of the Anatomy experience.

## Content inventory

- `src/content/site.ts`, `contact.ts` and `navigation.ts` hold company facts, configured contacts and primary navigation.
- `src/content/routes.ts` is the registry of published routes and valid quotation context. Dynamic service and industry routes use the same slug lists to generate static pages and respond with 404 for unknown slugs.
- `src/content/services.ts`, `industries.ts`, `capabilities.ts` and `site-copy.ts` hold service and application copy, FAQs, materials, workflow, editorial images and metadata.
- `src/content/editorial.ts` defines projects, approval requirements, article categories and draft outlines. Publishing requires approved review or customer permission and supporting content. Image permissions also apply to the two photographs in any repair comparison.
- `src/lib/metadata.ts`, `src/lib/search-settings.ts`, `src/app/sitemap.ts` and `src/app/robots.ts` share the production search settings. An approved bare HTTPS origin in `SITE_URL` enables canonical and social URLs. Set `SITE_INDEXABLE=true` only after production approval. Both are needed for public indexing and a populated sitemap. The quotation preview, historic previews and draft routes are excluded from the sitemap.

## Verification report

| Status | Content |
|---|---|
| Supplied in the business brief | Company name and Rishal Garden, Nangloi, Delhi location. Two core tooling services. Appliance specialization and five additional application areas. Conventional milling, lathe machining, grinding, drilling, fitting and assembly in-house. Partner-supported CNC, EDM and wire EDM. |
| Owner-reported history | More than 30 years of founder experience, approximately eight years of company operations and past mould projects around 250–500 kg. The exact establishment date and present handling limits remain pending. |
| Founder or technical review pending | The company vision wording, application examples and medical and automotive enquiry scope. Review typical assessment and trial steps, contemplated repair operations and the actual tool materials used. Grade notes are general tooling guidance. Final technical specifications depend on the job. |
| Evidence pending | Actual founder, facility and machine photographs, authentic tooling and matching moulded component images, verified customer projects and genuine matched repair comparisons. No certification, customer, tolerance, current capacity or turnaround claims have been published. [Asset manifest](ASSETS.md) |
| Contact details pending | Exact street address and PIN, business phone or WhatsApp, official email, business hours, approved map link and production origin. The contact page shows the confirmed neighbourhood and conditionally displays configured contact fields. |
| Unpublished service | `/services/mould-modification` awaits confirmed commercial availability and scope. |
| Unpublished projects | `/projects` and `/projects/[slug]` await verified work records, evidence and customer authorization. There are no project records. |
| Unpublished articles | Five outlines cover mixer grinder moulds, when to repair, manufacturing cost factors, P20 versus H13, and common mould wear. `/insights/[slug]` awaits completed copy and technical review. |
| Unpublished legal pages | `/privacy-policy` and `/terms` await approved text and the actual enquiry data handling details. |

Place approved contact values in the environment using `.env.example`. The contact page is prerendered, so rebuild after changing the values. V0.7A quotation forms submit to the site API when PostgreSQL is configured. The form notice explains data use. A broader privacy policy awaits owner approval. [Enquiry backend](ENQUIRY-BACKEND.md)

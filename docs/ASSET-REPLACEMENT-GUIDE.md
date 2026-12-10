# V1.0 business assets and replacement

Business identity and founder biography live in `src/content/site.ts`. Public contact details are validated in `src/content/business-information.ts` and supplied through the verified Vercel Production settings. The home quotation address, footer and Contact page share that source. Visual approvals live in `src/content/business-assets.ts`. The project records in `src/content/editorial.ts` remain the authority for customer work and before-and-after permission.

| Planned filename under `public/` | Target size | Use and current fallback | Alternative text and publication |
| --- | --- | --- | --- |
| `brand/tms-official-logo.png` | 768 × 256 px, 3:1 transparent | Header and footer use the copper text wordmark | The link announces the company name. Publish the official logo after owner approval and record the owner or licence. |
| `founder/founder-portrait.webp` | 800 × 1000 px, 4:5 | About founder story. The homepage and About use typography-led biography. | Identify the person and role using owner-approved wording. Written publication permission required. |
| `workshop/workshop-interior.webp` | 1440 × 960 px, 3:2 | About and capabilities heroes, homepage workshop gallery. Fallback is the credited toolroom concept. | Describe what the photograph shows. Verify it depicts the actual TMS location. |
| `machinery/conventional-mill.webp` | 1440 × 960 px, 3:2 | Homepage capability gallery, alongside the existing in-house and partner descriptions | Identify the visible operation and machine only when verified. Require photo rights and ownership/scope verification. |
| `manufacturing/tool-development.webp` | 1440 × 960 px, 3:2 | Six-stage homepage sequence. Built-in fallbacks are conceptual. | Describe the depicted stage and part of the tool. Approve the visual and any discernible technical information. |
| `projects/<approved-slug>/tool-inspection.webp` | 1440 × 960 px, 3:2 | Future approved project record. No public projects or repair comparisons currently appear. | Describe visible evidence. Verify customer authorization, asset rights and technical review. |
| `projects/<approved-slug>/before.webp` and `after.webp` | Matched 1440 × 960 px and framing | Future verified repair comparison | Distinguish the two states with factual alt and published scope. Require approval for both images. |
| `engineering/tms-concept.glb` | Existing ~892 kB model | Engineering visuals remain labelled conceptual. The local model loads after opt-in. | Retain the 2D technical description and review naming, licensing and publishable CAD. |
| `preview/steel.webp` and `preview/masterpiece.webp` | Existing 1536 × 1024 px, 3:2 | Appliance and homepage hero imagery | Continue visible conceptual credits until an approved replacement is reviewed. |

The planned filenames do not refer to files shipped by this milestone. Existing asset attribution and licensing are recorded in [the asset manifest](ASSETS.md).

## Publish an approved asset

1. Obtain release permission and document ownership, permitted subjects and any expiry. Remove private drawings, customer identifiers, serial numbers and sensitive background details. Export a web-ready original with the intended crop. Review mobile and desktop crops.
2. Put the photo in its planned directory and statically import it in `src/content/business-assets.ts`. Use a static image import so Next.js checks the file and supplies dimensions at build time. Fill the entry’s accurate `alt`, displayed `credit`, internal `rights` record and `publication` flag. Workshop and machine photos also need a concise gallery label. Set `publication` to `approved` only after sign-off. Keep confidential originals outside `public/` and Git because an unlinked public file can still be fetched.
3. Put the logo in `businessAssets.logo`, the portrait in `businessAssets.founder`, and genuine workshop and machinery views under those named collections. Use the existing step IDs `steel-stock`, `machining`, `tool-development`, `fitting`, `finished-mould` and `moulded-component` for the manufacturing sequence. Each stage falls back independently. Mixed photo and concept galleries show credits for each displayed stage.
4. For project records, retain the existing authorization and publication gate across project photos and comparisons. Confirm references and testimonials separately before committing publishable content. There is no automatic publication of project records.
5. If replacing the icon or link-share artwork, update the favicon and share images under `public/brand/`, keep share images at 1200 × 630 px and adjust metadata alt or attribution to match. The visible wordmark slot is independent of the favicon.
6. Run the build and browser checks, preview the change and update the asset manifest. Set verified contact fields using the Production environment values and redeploy. When moving to a custom host, update canonical settings separately from artwork.

[Existing asset licensing and credits](ASSETS.md) · [Exact environment settings](ENVIRONMENT-CONFIGURATION.md)

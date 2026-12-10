# Search architecture

The site serves manufacturers evaluating custom plastic injection moulds and existing-tool repairs. The homepage establishes the Nangloi toolroom and its two services. Each service page explains scope and links to a matching quotation context. The appliance page connects mixer-grinder and juicer buyers to both services. Six industry pages answer application-specific tooling questions.

## Canonical URLs and metadata

- Set `SITE_URL` to the approved bare HTTPS origin and `SITE_INDEXABLE=true` for the public production build. Rebuild when canonical or indexing settings change because public pages, headers, robots and the sitemap can be generated at build time. Use the same values at build and start.
- Choose one host, redirect the alternate host and HTTP requests to it at the deployment edge, and preserve the path and query when redirecting. The app uses slashless named paths and Next.js returns a 308 for redundant trailing slashes. The root URL resolves to `/`.
- Canonicals and share URLs omit attribution and quote parameters. The dedicated quotation page remains linkable and noindex. It accepts only known service and industry values.
- There are no confirmed legacy URLs. Keep established URLs when possible. Add individual permanent redirects only after confirming a replacement. Unknown services, industries, articles and private routes that do not exist return 404.
- The metadata helper applies unique titles and descriptions, a brand suffix, canonical and Open Graph URLs, explicit Twitter cards and route-specific share art. The icon and share materials reuse the existing brand and labelled conceptual engineering assets.

## Crawling and structured data

- Production robots permits crawling and advertises the canonical sitemap. The sitemap changes only as page or approved content records change. Static pages omit dates when an editorial modification date is unavailable.
- Preview and development allow a crawler to read `noindex` in response headers and page metadata. The sitemap is empty and unadvertised there. Production excludes quotation, APIs, preview routes and laboratories from indexing or sitemap discovery as appropriate. Use the platform's access protection for staging and authentication for any future administrative routes.
- The homepage uses stable Organization and WebSite identifiers. The organization also qualifies for a LocalBusiness type when the approved street address and postal code are configured. Service pages reference the organization. Visible breadcrumbs and any approved article have matching structured data.
- Separate JSON-LD serialization escapes HTML-sensitive characters. The app leaves out ratings, opening-hours markup, certifications, prices and unverified coordinates. FAQ content is editorial copy. Preview builds omit rich markup.
- Public metadata, headings and links are server-rendered. Motion and WebGL enhance optional content. The quotation form explains that submission requires JavaScript.

## Image delivery

Public editorial images retain explicit dimensions, crop positions, alt text and conceptual credits. The hero uses a responsive preload and secondary images load lazily. Next Image returns resized WebP where supported. The four independent JPEG share cards are 1200 × 630 px. To update the reusable card layout, run `python scripts/build-social-cards.py` with Pillow and DejaVu Sans installed. The script uses the existing WebP concepts.

See [keyword mapping](KEYWORD-MAPPING.md), [local SEO](LOCAL-SEO.md) and [launch checks](LAUNCH-CHECKLIST.md).

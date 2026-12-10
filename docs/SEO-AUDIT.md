# V0.8 rendered SEO audit

The baseline was the V0.7D production build at commit `8ad8aed`. An HTTP audit covered the homepage, about, service hub and both detail pages, industry hub and six detail pages, capabilities, contact, quote and insights. Chromium checked the same 16 routes at 1440, 768 and 390 px with navigation, image decoding, link and fragment validity, no overflow and axe checks. Route probes covered staging directives, preview labs, draft content, unavailable services, slash redirects and private paths.

| Severity | Finding and affected routes | Business impact | V0.8 action and status |
| --- | --- | --- | --- |
| High | Default staging had page noindex and a blanket crawl disallow. Canonicals were absent without a configured origin. | Crawlers could not see the page directive. Accidental indexing or diluted ranking signals needed explicit release safeguards. | Added validated production origin, preview protections, HTTP noindex and environment-specific discovery. Production origin awaits owner approval. |
| High | No business, service, website or breadcrumb schema in rendered pages. | Search engines had limited explicit business and offering data. | Implemented and parsed in browser tests. Complete local markup awaits the verified street address and postal code. |
| High | Contact listed the neighbourhood with optional contact fields. | Buyers lacked a confirmed direct route if details were unset. | Contact and footer share verified configuration. Confirm business details before launch. |
| High | Quotation worked and page source contained no analytics. | Traffic and confirmed conversions could not be measured together. | Optional GA4 pipeline and private attribution added. A live GA4 property and consent review are pending. |
| Medium | Baseline staging supplied unique titles, descriptions, one H1 per page and Open Graph text. No configured absolute share art appeared in this build. | Links in messaging and social apps need a reliable brand image and clear service distinction. | Added explicit Twitter cards, distinct share assets and more specific priority titles. Verify live link unfurling. |
| Medium | Homepage service cards led into quotation journeys. Higher-level and related routes could be easier to reach. | Research-stage buyers can skip a useful service explanation. | Added homepage service and capabilities links, and material review references. Retained existing quote paths. |
| Medium | Editorial and hero images served native WebP assets. | Smaller screens could download excess source pixels. | Responsive optimization, sizes, dimensions and lazy loading. Existing likeness, credits and hero preload preserved. |
| Medium | Insights provided real questions and links. Drafts had no publishable pages and no author or date requirements. | Weak article standards could lead to thin or unreviewed pages. | Ten draft outlines and strict approval gates. No draft URLs are public. |
| Medium | Desktop baseline included optional WebGL, motion and visually layered sections. Core descriptions and links rendered to HTML, no initial GLB downloaded. | Indexable content and enquiry entry points remain important if scripts fail. | Verified core route HTML again with JavaScript disabled. Browser tests cover the live navigation and quote paths separately. |
| Low | No duplicate titles, heading duplication, broken public links, soft 404s or horizontal overflow observed in the baseline check. Slash redirects returned 308. | Stable information architecture. | Existing hierarchy retained. Added automated canonical, sitemap and 404 checks. |
| Low | The engineering lab rendered noindex. The production interaction lab, draft and unavailable service routes, `/admin` and `/login` returned 404. | Development tools and future administrative paths require clear indexing rules. | Kept these routes outside the sitemap and added HTTP noindex for lab and private path prefixes. No authentication surface exists in this revision. |

## Lighthouse and Core Web Vitals

The local comparison uses Chromium and Lighthouse on production builds. Teams should target LCP at most 2.5 s, INP at most 200 ms and CLS at most 0.1 at the 75th percentile in field data. Lighthouse's Total Blocking Time describes load responsiveness in its simulation. INP and field Core Web Vitals require eligible production traffic and are unverified.

The hero preload and local fonts remain active. The tested landing flow defers the GLB and Three.js scene until activation. Analytics adds an optional first-party island on configured production and sends no data before opt-in. The site loads zero vendor analytics scripts.

### Lighthouse 12.8.2 results

The runs used loopback production builds with a synthetic approved HTTPS origin. Homepage mobile results are medians of three simulated-throttling runs per version. The repair page and desktop homepage are representative single runs.

| Route and viewport | Performance before → after | Accessibility and SEO | LCP before → after | TBT before → after | CLS before → after |
| --- | --- | --- | --- | --- | --- |
| Homepage, mobile | 96 → 95 | 100 and 100 | 2.6 s → 2.8 s | 30 ms → 20 ms | 0.025 → 0.025 |
| Repair service, mobile | 96 → 96 | 100 and 100 | 2.7 s → 2.7 s | 40 ms → 30 ms | 0.019 → 0.019 |
| Homepage, desktop | 100 after | 100 and 100 after | 0.8 s after | 0 ms after | 0.005 after |

The homepage and repair mobile LCP remain above 2.5 s in this lab. Final mobile homepage trials ranged from 2.7 to 3.6 s. Check CDN image caching, CSS delivery and the actual field LCP after launch. The current Lighthouse report still flags excess pixels in some layered engineering images and render-blocking CSS.

### Local transfer comparison

Three fresh Chromium page loads per width used unthrottled loopback. The figures are medians based on the resource transfer sizes reported after the initial page became idle. JavaScript includes the production-configured preference control with consent still off. Sizes use decimal kilobytes.

| Width | Initial resource transfer | Initial JavaScript | LCP | CLS |
| --- | --- | --- | --- | --- |
| 1440 px | 567.9 kB → 392.7 kB | 158.4 kB → 160.2 kB | 220 ms → 212 ms | 0.0043 → 0.0043 |
| 390 px | 499.7 kB → 286.6 kB | 158.4 kB → 160.2 kB | 136 ms → 160 ms | 0 → 0 |

The browser verified both enquiry paths against isolated PostgreSQL and checked analytics after a lost response, saved-enquiry replay, reload and opt-out. A temporary approved article record exercised the positive publication path, visible list, schema and sitemap date. Its fixture stayed outside repository content. Structured data was parsed and checked in the lab. Live Google validation and indexing await the production domain.

Focused Chromium 3D checks passed at 1440 and 768 px, along with the 390 px fallback and deferred homepage activation. A broader concurrent software-rendered run timed out focusing a tablet slider. The isolated tablet check subsequently moved the slider by keyboard and selected a component. Hardware frame rates and other browser engines remain unverified.

## Reproducing the checks

- Run `npm run lint`, `npm run typecheck`, `npm run build` and `npm test`.
- Start a production build with indexing off and run `TEST_SITE_URL=http://127.0.0.1:3001 npm run test:browser`. Use `SCREENSHOT_DIR` for captures.
- Start a separate production-like build with a test HTTPS canonical origin and indexing enabled. Run `npm run test:seo-browser` with `TEST_SITE_URL` set to the loopback app and `TEST_CANONICAL_ORIGIN` set to that test canonical. The test verifies the rendered sitemap, schema, social assets and 404s with scripts disabled.
- Run `npm run test:integration` and `npm run test:enquiry-browser` with the loopback app and disposable `TEST_DATABASE_URL`. For `npm run test:analytics-browser` also use the production-like build, synthetic GA4 settings, and `GA4_ALLOWED_CAMPAIGNS=launch-review`. The browser test intercepts analytics transport and writes only synthetic enquiries.

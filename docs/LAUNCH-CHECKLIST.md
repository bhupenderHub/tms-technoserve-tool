# Search and acquisition launch checklist

## Owner inputs

- [ ] Approve the production domain, canonical host and publishing date.
- [ ] Confirm the legal name, workshop street address and PIN, business phone and email, hours, serviced areas, map pin and any approved social or WhatsApp channels.
- [ ] Confirm rights and captions for genuine workshop images and future case studies. Approve authorship and technical details before publishing articles.
- [ ] Review the enquiry and privacy wording, data retention and analytics choice before enabling GA4.

## Hosting and enquiry verification

- [ ] Set the production `SITE_URL` and edge HTTP and alternate-host redirects. Keep previews private and set the indexing flag only for the approved live deployment.
- [ ] Provision the production database and confirm the reviewed migration and runtime credentials. Verify direct and proxy origins with the actual public form. Follow the enquiry runbook for notifications and recovery. [Enquiry backend](ENQUIRY-BACKEND.md)
- [ ] Verify canonical URLs, HTTP status codes, HTTPS redirects, noindex headers, sitemap URLs, the mobile experience, social previews and actual contact links. Check structured data against published business information.
- [ ] Verify a controlled manufacturing and repair submission, database persistence and visible confirmation. Use a test enquiry agreed by the business owner.

## External accounts

- [ ] Claim and verify the Google Business Profile with approved details. [Local SEO](LOCAL-SEO.md)
- [ ] Verify the production domain in Search Console and submit the sitemap. [Search Console](SEARCH-CONSOLE.md)
- [ ] If using analytics, configure the property and API secret, set appropriate ingress rate controls, mark `generate_lead` as a key event and verify the approved live test. [Analytics and privacy](ANALYTICS.md)
- [ ] Review Search Console and GA4 after launch when reports contain eligible data. Compare actual Core Web Vitals and lead quality to the site's targets.

For local review run `npm run dev` and open port 3000. Development remains noindex. See the [search architecture](SEO-STRATEGY.md) for configuration.

# Google Search Console

1. After the canonical host is approved, use an owner-controlled Google account to add a **Domain** property for the domain. Copy Google's displayed TXT value into the domain's DNS records and keep it after verification.
2. Verify ownership and grant team access with appropriate permissions. For platforms without domain DNS access, use an owner-approved URL prefix property and Google's supported verification method.
3. Once the production site is intentionally indexable, submit `/sitemap.xml` for the canonical host. Confirm the fetched sitemap lists production URLs and excludes previews, quotation, APIs and drafts.
4. Inspect the homepage, both service pages and the mixer-grinder and juicer page. Check the live fetch, crawlability, rendered HTML and Google-selected canonical. Request indexing for important new or materially changed URLs once they pass review.
5. Monitor Pages and Sitemaps for blocked, duplicate, soft-404 or crawled-but-not-indexed URLs. Use Performance to review impressions and clicks by page and query. Review Core Web Vitals once eligible field data accumulates.
6. Use Google Rich Results Test for supported visible entities and a Schema.org validator for vocabulary. Service markup aids description without a promised search feature.

No DNS records, Search Console property or verification tokens were created. Crawling and indexing remain dependent on publication and Google's processing. [Search Console setup](https://support.google.com/webmasters/answer/9008080)

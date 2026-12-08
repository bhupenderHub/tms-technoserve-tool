export function getSearchSettings(siteUrl = process.env.SITE_URL, setting = process.env.SITE_INDEXABLE) {
  const parsed = siteUrl && URL.canParse(siteUrl) ? new URL(siteUrl) : undefined;
  const origin = parsed?.protocol === "https:" && parsed.pathname === "/" && !parsed.search && !parsed.hash
    && !parsed.username && !parsed.password ? parsed.origin : undefined;
  return { origin, indexable: Boolean(origin && setting === "true") };
}

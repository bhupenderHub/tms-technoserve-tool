const previewSuffixes = [".app.github.dev", ".githubpreview.dev", ".netlify.app", ".pages.dev", ".trycloudflare.com"];

export function isVercelRuntime(env = process.env) {
  return env.VERCEL === "1" || Boolean(env.VERCEL_ENV || env.VERCEL_TARGET_ENV);
}

export function isPreviewRuntime(env = process.env) {
  return env.NODE_ENV === "development" || env.CODESPACES === "true"
    || (Boolean(env.VERCEL_TARGET_ENV) && env.VERCEL_TARGET_ENV !== "production")
    || (Boolean(env.VERCEL_ENV) && env.VERCEL_ENV !== "production")
    || (isVercelRuntime(env) && !env.VERCEL_ENV && !env.VERCEL_TARGET_ENV);
}

export function getSearchSettings(
  siteUrl = process.env.SITE_URL,
  setting = process.env.SITE_INDEXABLE,
  env = process.env,
) {
  const parsed = siteUrl && URL.canParse(siteUrl) ? new URL(siteUrl) : undefined;
  const host = parsed?.hostname;
  const validHost = host && /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(host) && !/^\d[\d.]*$/.test(host)
    && !host.endsWith(".localhost") && !host.endsWith(".local") && !host.endsWith(".internal")
    && !previewSuffixes.some(suffix => host.endsWith(suffix))
    && (!host.endsWith(".vercel.app") || host === env.VERCEL_PROJECT_PRODUCTION_URL);
  const origin = parsed?.protocol === "https:" && validHost && !parsed.port && parsed.pathname === "/"
    && !parsed.search && !parsed.hash && !parsed.username && !parsed.password ? parsed.origin : undefined;
  return { origin, indexable: Boolean(origin && setting === "true" && !isPreviewRuntime(env)) };
}

export function isPublicDeployment() {
  return !isPreviewRuntime() && (isVercelRuntime() || Boolean(getSearchSettings().origin));
}

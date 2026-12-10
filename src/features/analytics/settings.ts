import { getSearchSettings } from "../../lib/search-settings.ts";
import { campaignNames } from "./attribution.ts";

export function analyticsSettings(env = process.env) {
  const search = getSearchSettings(env.SITE_URL ?? "", env.SITE_INDEXABLE ?? "", env);
  const measurementId = env.GA4_MEASUREMENT_ID?.trim();
  const secret = env.GA4_API_SECRET?.trim();
  if (!search.indexable || !search.origin || !measurementId || !/^G-[A-Z0-9]{6,20}$/.test(measurementId) || !secret) return;
  return { origin: search.origin, measurementId, secret, campaigns: campaignNames(env.GA4_ALLOWED_CAMPAIGNS) };
}

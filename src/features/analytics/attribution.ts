import { industryRoutes, publicRoutes, serviceRoutes, type IndustrySlug, type ServiceKind } from "../../content/routes.ts";


export const analyticsEndpoint = "/api/v1/analytics";
export const events = [
  "quote_form_start", "service_cta_click", "repair_assessment_click", "phone_click",
  "whatsapp_click", "enquiry_submission_error", "generate_lead",
] as const;
export type EventName = typeof events[number];
export const sources = ["google", "bing", "linkedin", "google-business-profile", "newsletter", "whatsapp", "partner"] as const;
export const media = ["organic", "referral", "email", "social", "cpc", "qr", "organic-social"] as const;
export const referringSources = ["direct", "google", "bing", "linkedin", "other"] as const;
const paths = new Set<string>(publicRoutes);

function allowed<T extends string>(value: string | null | undefined, choices: readonly T[]) {
  return choices.find(choice => choice === value);
}

export function allowedPath(path: string, articles: readonly string[] = []) {
  return paths.has(path) || articles.includes(path);
}

export function campaignNames(value?: string) {
  return [...new Set((value ?? "").split(",").map(name => name.trim()).filter(name => /^(?=.*[a-z])[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) && name.length <= 32))].slice(0, 30);
}

function referrerSource(referrer: string, ownOrigin: string) {
  if (!referrer || !URL.canParse(referrer)) return "direct";
  const url = new URL(referrer);
  if (url.origin === ownOrigin) return "direct";
  if (/(^|\.)google\.(com|co\.in|in)$/.test(url.hostname)) return "google";
  if (/(^|\.)bing\.com$/.test(url.hostname)) return "bing";
  if (/(^|\.)linkedin\.com$/.test(url.hostname)) return "linkedin";
  return "other";
}

export function getAttribution(url: URL, referrer: string, campaigns: readonly string[], articles: readonly string[] = []) {
  return {
    landing_page: allowedPath(url.pathname, articles) ? url.pathname : undefined,
    referring_source: referrerSource(referrer, url.origin),
    utm_source: allowed(url.searchParams.get("utm_source"), sources),
    utm_medium: allowed(url.searchParams.get("utm_medium"), media),
    utm_campaign: allowed(url.searchParams.get("utm_campaign"), campaigns),
  };
}

export function industryCategory(value?: string | null): IndustrySlug | undefined {
  return industryRoutes.find(({ slug }) => slug === value)?.slug;
}

export function serviceCategory(value?: string | null): ServiceKind | undefined {
  return value === "new" || value === "repair" ? value : undefined;
}

export function linkEvent(url: URL, origin: string, marker?: string):
  { name: EventName; service?: ServiceKind; industry?: IndustrySlug } | undefined {
  if ((marker === "phone_click" && url.protocol === "tel:")
    || (marker === "whatsapp_click" && url.origin === "https://wa.me")) return { name: marker };
  if (url.origin !== origin) return;
  const service = url.pathname === serviceRoutes.repair.href ? "repair"
    : url.pathname === serviceRoutes.new.href ? "new" : serviceCategory(url.searchParams.get("service"));
  const quote = url.pathname === "/request-quote" || (url.pathname === "/" && url.hash === "#quotation");
  if (!quote && url.pathname !== serviceRoutes.new.href && url.pathname !== serviceRoutes.repair.href) return;
  return {
    name: service === "repair" ? "repair_assessment_click" as const : "service_cta_click" as const,
    service,
    industry: quote ? industryCategory(url.searchParams.get("industry")) : undefined,
  };
}

export function claimLead(referenceDigest: string, storage: Pick<Storage, "getItem" | "setItem">) {
  const key = `tms.analytics.lead.${referenceDigest}`;
  if (storage.getItem(key)) return false;
  storage.setItem(key, "1");
  return true;
}

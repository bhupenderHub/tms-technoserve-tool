import { z } from "zod";
import { articleHref, publishedArticles } from "../../content/editorial.ts";
import { industryRoutes } from "../../content/routes.ts";
import { allowedPath, events, media, referringSources, sources } from "./attribution.ts";

const articlePaths = publishedArticles().map(article => articleHref(article.slug));
const path = z.string().refine(value => allowedPath(value, articlePaths));
const industry = z.string().refine(value => industryRoutes.some(({ slug }) => value === slug));
const schema = z.strictObject({
  client_id: z.string().regex(/^\d{1,10}\.\d{1,10}$/),
  name: z.enum(events),
  params: z.strictObject({
    session_id: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    page_path: path,
    landing_page: path.optional(),
    referring_source: z.enum(referringSources),
    utm_source: z.enum(sources).optional(),
    utm_medium: z.enum(media).optional(),
    utm_campaign: z.string().max(32).optional(),
    service_category: z.enum(["new", "repair"]).optional(),
    industry_category: industry.optional(),
  }),
});

export function validateEvent(body: unknown, campaigns: readonly string[]) {
  const result = schema.safeParse(body);
  if (!result.success) return;
  const campaign = result.data.params.utm_campaign;
  if (campaign !== undefined && !campaigns.includes(campaign)) return;
  return result.data;
}

export function measurementPayload(event: NonNullable<ReturnType<typeof validateEvent>>) {
  const { client_id, name, params } = event;
  return {
    client_id,
    consent: { ad_user_data: "DENIED", ad_personalization: "DENIED" },
    events: [{ name, params: { ...params, engagement_time_msec: 1 } }],
  };
}

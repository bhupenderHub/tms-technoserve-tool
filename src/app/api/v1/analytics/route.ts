import { randomUUID } from "node:crypto";
import { measurementPayload, validateEvent } from "@/features/analytics/payload";
import { analyticsSettings } from "@/features/analytics/settings";
import { EnquiryError } from "@/server/enquiries/errors";
import { readEnquiryJson } from "@/server/enquiries/request";

export const runtime = "nodejs";
export const maxDuration = 15;

const forwardingLimit = 300;
const simultaneousLimit = 8;
let windowEnd = 0;
let forwarded = 0;
let inFlight = 0;

export async function POST(request: Request) {
  const requestId = randomUUID();
  function response(status: number, retryAfter?: number) {
    const headers = new Headers({ "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "X-Request-Id": requestId });
    if (retryAfter) headers.set("Retry-After", String(retryAfter));
    return new Response(null, { status, headers });
  }

  const config = analyticsSettings();
  if (!config) return response(404);
  if (request.headers.get("origin") !== config.origin || request.headers.get("sec-fetch-site") !== "same-origin") return response(403);
  if (request.headers.get("content-type") !== "application/json" || request.headers.has("content-encoding")) return response(415);
  let body: unknown;
  try {
    body = await readEnquiryJson(request);
  } catch (error) {
    return response(error instanceof EnquiryError ? error.status : 400);
  }
  const event = validateEvent(body, config.campaigns);
  if (!event) return response(400);

  const now = Date.now();
  if (now >= windowEnd) {
    windowEnd = now + 60_000;
    forwarded = 0;
  }
  if (forwarded >= forwardingLimit) return response(429, Math.ceil((windowEnd - now) / 1000));
  if (inFlight >= simultaneousLimit) return response(429, 1);

  const collection = new URL("https://www.google-analytics.com/mp/collect");
  collection.search = new URLSearchParams({ measurement_id: config.measurementId, api_secret: config.secret }).toString();
  forwarded++;
  inFlight++;
  try {
    const sent = await fetch(collection, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(measurementPayload(event)),
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(3_000),
    });
    if (sent.ok) return response(204);
  } catch {
    // Suppress provider URLs and errors. The provider URL contains a server-side API secret.
  } finally {
    inFlight--;
  }
  console.warn(JSON.stringify({ event: "analytics_delivery", requestId, category: "provider_unavailable" }));
  return response(503);
}

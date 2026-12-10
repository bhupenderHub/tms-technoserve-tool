import { randomUUID } from "node:crypto";
import { enquiryEndpoint, type EnquiryResponse } from "@/features/enquiries/contract";
import { EnquiryError, safeEnquiryError } from "@/server/enquiries/errors";
import { enquiryIntakeEnabled } from "@/server/enquiries/intake";
import { limitEnquiryRequests } from "@/server/enquiries/rate-limit";
import { checkEnquiryRequest, readEnquiryJson } from "@/server/enquiries/request";
import { submitEnquiry } from "@/server/enquiries/submit";
import { enquirySchema } from "@/server/enquiries/validation";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  const requestId = randomUUID();
  const started = performance.now();
  const headers = new Headers({
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow",
    "X-Request-Id": requestId,
  });

  function respond(status: number, category: string, body: EnquiryResponse, originRejection?: string) {
    const log = JSON.stringify({ event: "enquiry_request", endpoint: enquiryEndpoint, requestId, status, category, originRejection, durationMs: Math.round(performance.now() - started) });
    if (status >= 500) console.error(log);
    else console.info(log);
    return Response.json(body, { status, headers });
  }

  try {
    if (!enquiryIntakeEnabled()) throw new EnquiryError("INTAKE_PAUSED");
    const key = checkEnquiryRequest(request);
    const parsed = enquirySchema.safeParse(await readEnquiryJson(request));
    if (!parsed.success) {
      const fields: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        // Unknown field names are controlled by the caller and are never echoed.
        if (issue.path.length && issue.code !== "unrecognized_keys") fields[issue.path.join(".")] ??= issue.message;
      }
      throw new EnquiryError("INVALID_FIELDS", Object.keys(fields).length ? fields : undefined);
    }
    if (parsed.data.contactWebsite) throw new EnquiryError("INVALID_FIELDS");
    await limitEnquiryRequests(request.headers);
    const { reference, created } = await submitEnquiry(parsed.data, key);
    return respond(created ? 201 : 200, created ? "created" : "replayed", {
      success: true, reference, message: "Your enquiry has been received.",
    });
  } catch (error) {
    const safe = safeEnquiryError(error);
    if (safe.retryAfter) headers.set("Retry-After", String(safe.retryAfter));
    return respond(safe.status, safe.code, {
      success: false, requestId,
      error: { code: safe.code, message: safe.message, fields: safe.fields },
    }, safe.code === "FORBIDDEN_ORIGIN" && typeof safe.cause === "string" ? safe.cause : undefined);
  }
}

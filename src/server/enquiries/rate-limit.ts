import "server-only";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { enquiryDatabase } from "../database/client.ts";
import { EnquiryError } from "./errors.ts";

const windowMs = 60_000;

async function countRequest(bucket: string, limit: number, windowStart: Date) {
  const [result] = await enquiryDatabase().$queryRaw<{ requests: number }[]>`
    INSERT INTO "tms_enquiries"."enquiry_rate_windows" ("bucket", "windowStart", "requests")
    VALUES (${bucket}, ${windowStart}, 1)
    ON CONFLICT ("bucket", "windowStart") DO UPDATE
    SET "requests" = "enquiry_rate_windows"."requests" + 1
    WHERE "enquiry_rate_windows"."requests" < ${limit}
    RETURNING "requests"
  `;
  return Boolean(result);
}

export async function limitEnquiryRequests(headers: Headers) {
  const now = Date.now();
  const windowStart = new Date(Math.floor(now / windowMs) * windowMs);
  const retryAfter = Math.ceil((windowStart.valueOf() + windowMs - now) / 1000);
  const proxyHeader = process.env.ENQUIRY_CLIENT_IP_HEADER;
  const address = proxyHeader ? headers.get(proxyHeader) : undefined;
  const secret = process.env.ENQUIRY_RATE_SECRET;
  if (address && isIP(address) && secret && secret.length >= 32) {
    const bucket = createHmac("sha256", secret).update(address).digest("hex");
    if (!await countRequest(bucket, 10, windowStart)) throw new EnquiryError("RATE_LIMITED", undefined, retryAfter);
  }
  if (!await countRequest("global", 120, windowStart)) throw new EnquiryError("RATE_LIMITED", undefined, retryAfter);
}

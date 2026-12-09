import { EnquiryError } from "./errors.ts";

export const maxEnquiryBytes = 12 * 1024;

function codespacesOrigin(port: string) {
  const { CODESPACES, CODESPACE_NAME, GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN } = process.env;
  if (CODESPACES !== "true" || !CODESPACE_NAME || !GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN) return;
  return `https://${CODESPACE_NAME}-${port || "3000"}.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}`;
}

function vercelOrigins() {
  const { VERCEL, VERCEL_ENV, VERCEL_URL, VERCEL_BRANCH_URL, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
  if (VERCEL !== "1") return [];
  const alias = VERCEL_ENV === "production" ? VERCEL_PROJECT_PRODUCTION_URL : VERCEL_BRANCH_URL;
  return [VERCEL_URL, alias].filter(Boolean).map(host => `https://${host}`);
}

export function checkEnquiryRequest(request: Request) {
  const origin = request.headers.get("origin");
  const configured = process.env.ENQUIRY_ALLOWED_ORIGINS?.split(",").map(value => value.trim()).filter(Boolean);
  const url = new URL(request.url);
  const host = request.headers.get("host");
  const localOrigins = host ? [url.origin, `${url.protocol}//${host}`] : [url.origin];
  const previewOrigin = codespacesOrigin(url.port);
  if (previewOrigin) localOrigins.push(previewOrigin);
  const firstParty = configured?.length ? configured : [...localOrigins, ...vercelOrigins()];
  if (!origin || !firstParty.includes(origin) || ["cross-site", "same-site"].includes(request.headers.get("sec-fetch-site") ?? "")) {
    throw new EnquiryError("FORBIDDEN_ORIGIN");
  }
  const mediaType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  const encoding = request.headers.get("content-encoding")?.toLowerCase();
  if (mediaType !== "application/json" || (encoding && encoding !== "identity")) {
    throw new EnquiryError("UNSUPPORTED_MEDIA");
  }
  const key = request.headers.get("idempotency-key");
  if (!key || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key)) {
    throw new EnquiryError("INVALID_KEY");
  }
  return key.toLowerCase();
}

export async function readEnquiryJson(request: Request): Promise<unknown> {
  const length = request.headers.get("content-length");
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > maxEnquiryBytes)) {
    throw new EnquiryError("PAYLOAD_TOO_LARGE");
  }
  if (!request.body) throw new EnquiryError("INVALID_REQUEST");
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxEnquiryBytes) {
        void reader.cancel().catch(() => {});
        throw new EnquiryError("PAYLOAD_TOO_LARGE");
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch (error) {
    if (error instanceof EnquiryError) throw error;
    throw new EnquiryError("INVALID_REQUEST");
  } finally {
    reader.releaseLock();
  }
}

import { getSearchSettings, isPreviewRuntime } from "../../lib/search-settings.ts";
import { EnquiryError } from "./errors.ts";

export const maxEnquiryBytes = 12 * 1024;

function codespacesOrigin(port: string) {
  const { CODESPACES, CODESPACE_NAME, GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN } = process.env;
  if (CODESPACES !== "true" || !CODESPACE_NAME || !GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN) return;
  return `https://${CODESPACE_NAME}-${port}.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}`;
}

function vercelOrigins() {
  const { VERCEL, VERCEL_ENV, VERCEL_URL, VERCEL_BRANCH_URL, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
  if (VERCEL !== "1") return [];
  const alias = VERCEL_ENV === "production" ? VERCEL_PROJECT_PRODUCTION_URL : VERCEL_BRANCH_URL;
  return [VERCEL_URL, alias].filter(Boolean).map(host => `https://${host}`);
}

const loopbackHosts = new Set(["localhost", "127.0.0.1", "0.0.0.0", "[::1]"]);

function localOrigins(url: URL, host: string | null) {
  if (!loopbackHosts.has(url.hostname)) return [];
  const forwarded = host && URL.canParse(`${url.protocol}//${host}`) ? new URL(`${url.protocol}//${host}`) : undefined;
  return forwarded && loopbackHosts.has(forwarded.hostname) ? [url.origin, forwarded.origin] : [url.origin];
}

export function checkEnquiryRequest(request: Request) {
  const browserOrigin = request.headers.get("origin");
  const configured = process.env.ENQUIRY_ALLOWED_ORIGINS?.split(",").map(value => value.trim()).filter(Boolean);
  const url = new URL(request.url);
  const host = request.headers.get("host");
  const port = process.env.PORT || "3000";
  const previewOrigin = codespacesOrigin(port);
  const canonical = getSearchSettings().origin;
  const platform = vercelOrigins();
  const inferred = canonical && !isPreviewRuntime() ? [canonical, ...platform]
    : [...localOrigins(url, host), ...platform, ...(previewOrigin ? [previewOrigin] : [])];
  const firstParty = configured?.length ? configured : inferred;
  const fetchSite = request.headers.get("sec-fetch-site");
  const referrer = request.headers.get("referer");
  // The Codespaces tunnel can rewrite a same-origin HTTPS browser POST to its local HTTP destination.
  const localHost = `localhost:${port}`;
  const rewrittenByCodespaces = previewOrigin && fetchSite === "same-origin" && url.protocol === "https:"
    && host === localHost && browserOrigin === `http://${localHost}`;
  // A forwarded browser request can lose Origin at the tunnel. Verify its referrer against the same allowlist.
  const origin = rewrittenByCodespaces ? previewOrigin
    : browserOrigin ?? (previewOrigin && referrer && URL.canParse(referrer) ? new URL(referrer).origin : null);
  if (!origin || !firstParty.includes(origin) || fetchSite === "cross-site" || fetchSite === "same-site") {
    const error = new EnquiryError("FORBIDDEN_ORIGIN");
    error.cause = fetchSite === "cross-site" || fetchSite === "same-site" ? "cross_origin_fetch"
      : !origin ? "missing_origin" : "origin_not_allowed";
    throw error;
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

export async function readEnquiryJson(request: Request, timeoutMs = 5_000): Promise<unknown> {
  const length = request.headers.get("content-length");
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > maxEnquiryBytes)) {
    throw new EnquiryError("PAYLOAD_TOO_LARGE");
  }
  if (!request.body) throw new EnquiryError("INVALID_REQUEST");
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    void reader.cancel().catch(() => {});
  }, timeoutMs);
  let bytes = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (timedOut) throw new EnquiryError("BODY_TIMEOUT");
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
    clearTimeout(timer);
    reader.releaseLock();
  }
}

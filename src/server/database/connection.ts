import { isVercelRuntime } from "../../lib/search-settings.ts";

export function enquiryDatabaseUrl(value = process.env.DATABASE_URL) {
  if (!value || !URL.canParse(value)) return undefined;
  const url = new URL(value);
  if (!["postgres:", "postgresql:"].includes(url.protocol) || !url.hostname || url.searchParams.get("schema") !== "tms_enquiries") {
    return undefined;
  }
  return url;
}

export function runtimeEnquiryDatabaseUrl(env = process.env) {
  const url = enquiryDatabaseUrl(env.DATABASE_URL ?? "");
  if (!url || !isVercelRuntime(env)) return url;

  const tlsOptions = url.searchParams.getAll("sslmode");
  const host = url.hostname;
  if (["localhost", "127.0.0.1", "0.0.0.0", "[::1]"].includes(host)
    || tlsOptions.length !== 1 || tlsOptions[0] !== "verify-full" || url.searchParams.has("ssl")) {
    return undefined;
  }
  return url;
}

export function loadEnquiryEnv() {
  try {
    process.loadEnvFile();
  } catch (error) {
    if (!error || typeof error !== "object" || !("code" in error) || error.code !== "ENOENT") throw error;
  }
}

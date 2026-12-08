export function enquiryDatabaseUrl(value = process.env.DATABASE_URL) {
  if (!value || !URL.canParse(value)) return undefined;
  const url = new URL(value);
  if (!["postgres:", "postgresql:"].includes(url.protocol) || !url.hostname || url.searchParams.get("schema") !== "tms_enquiries") {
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

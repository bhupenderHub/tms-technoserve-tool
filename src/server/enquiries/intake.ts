import { isVercelRuntime } from "../../lib/search-settings.ts";

export function enquiryIntakeEnabled(env = process.env) {
  const setting = env.ENQUIRY_INTAKE_ENABLED?.trim();
  if (setting) return setting === "true";
  return env.NODE_ENV !== "production" && !isVercelRuntime(env);
}

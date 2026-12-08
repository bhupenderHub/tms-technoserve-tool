import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { enquiryEndpoint } from "../src/features/enquiries/contract.ts";
import { enquiryDatabaseUrl } from "../src/server/database/connection.ts";
import { createEnquiryClient } from "../src/server/database/create-client.ts";

export const siteOrigin = process.env.TEST_SITE_URL ?? "http://127.0.0.1:3001";
const site = new URL(siteOrigin);
assert.ok(site.protocol === "http:" && ["127.0.0.1", "localhost"].includes(site.hostname) && siteOrigin === site.origin,
  "Start the test app at a bare loopback HTTP origin.");

export function isolatedEnquiryDatabase() {
  assert.ok(process.env.TEST_DATABASE_URL, "Set TEST_DATABASE_URL to a disposable local PostgreSQL database.");
  const url = enquiryDatabaseUrl(process.env.TEST_DATABASE_URL);
  assert.ok(url && ["127.0.0.1", "localhost"].includes(url.hostname) && url.pathname === "/tms_enquiries_test",
    "Test writes require the disposable loopback tms_enquiries_test database.");
  return createEnquiryClient(url);
}

export function fixture(service = "new") {
  const common = {
    customer: { name: `Test Visitor ${randomUUID()}`, phone: "+1 202-555-0101", email: "enquiries@example.test" },
    component: "Sample appliance housing", industry: "mixer-grinder-juicer", sourcePage: "/request-quote",
  };
  return service === "repair" ? {
    ...common, service, repair: { damage: "The part shows flash near the edge.", urgency: "production-stopped", dimensions: "20 × 30 cm", weight: "28 kg" },
  } : {
    ...common, service, requirements: "Review the fit and release of the housing.",
    timeline: "Design review next month", manufacturing: { volume: "Small first run", material: "P20", cavityRequirement: "One cavity" },
  };
}

export function postEnquiry(input, key = randomUUID(), headers = {}) {
  return fetch(`${siteOrigin}${enquiryEndpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: siteOrigin, "Idempotency-Key": key, ...headers },
    body: JSON.stringify(input),
  });
}

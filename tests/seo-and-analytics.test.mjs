import assert from "node:assert/strict";
import { test } from "node:test";
import { businessInformation } from "../src/content/business-information.ts";
import { businessGraph, breadcrumbGraph, serializeJsonLd } from "../src/features/seo/structured-data.ts";
import { campaignNames, claimLead, getAttribution, linkEvent } from "../src/features/analytics/attribution.ts";
import { measurementPayload, validateEvent } from "../src/features/analytics/payload.ts";
import { analyticsSettings } from "../src/features/analytics/settings.ts";
import { confirmedReference } from "../src/features/analytics/submission-signal.ts";
import { getSearchSettings } from "../src/lib/search-settings.ts";

const origin = "https://tooling.example";
const prod = { NODE_ENV: "production" };

test("canonical origin excludes known development and preview domains and prevents environment indexing", () => {
  for (const wrong of ["https://localhost", "https://127.0.0.1", "https://local.internal", "https://demo-3000.app.github.dev", "https://random.vercel.app", "https://preview.pages.dev"]) {
    assert.deepEqual(getSearchSettings(wrong, "true", prod), { origin: undefined, indexable: false });
  }
  for (const env of [{ NODE_ENV: "development" }, { ...prod, CODESPACES: "true" }, { ...prod, VERCEL_ENV: "preview" }, { ...prod, VERCEL_TARGET_ENV: "staging" }]) {
    assert.deepEqual(getSearchSettings(origin, "true", env), { origin, indexable: false });
  }
  assert.deepEqual(getSearchSettings("https://confirmed.vercel.app", "true", {
    ...prod, VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "confirmed.vercel.app",
  }), { origin: "https://confirmed.vercel.app", indexable: true });
});

test("business schema omits unverified fields and upgrades only for a complete verified address", () => {
  const base = businessGraph(origin, businessInformation({ TMS_STREET_ADDRESS: "Partial", TMS_PUBLIC_PHONE: "invalid" }));
  assert.equal(base["@graph"][0]["@type"], "Organization");
  assert.equal(base["@graph"][0].address, undefined);
  assert.equal(base["@graph"][0].telephone, undefined);
  const details = businessInformation({
    TMS_STREET_ADDRESS: "Example workshop fixture", TMS_POSTAL_CODE: "110001",
    TMS_MAP_LATITUDE: "28.5", TMS_MAP_LONGITUDE: "77.1", TMS_PUBLIC_PHONE: "+1 202 555 0101",
  });
  const full = businessGraph(origin, details)["@graph"][0];
  assert.ok(full["@type"].includes("LocalBusiness"));
  assert.equal(full.address.postalCode, "110001");
  assert.equal(full.telephone, "+12025550101");
  assert.equal(full.geo.latitude, 28.5);
  assert.equal(full["@id"], origin + "/#organization");
});

test("JSON-LD serialization round-trips potentially unsafe text and breadcrumb order", () => {
  const value = { headline: "</script><script>unsafe</script>\u2028\u2029" };
  const encoded = serializeJsonLd(value);
  assert.doesNotMatch(encoded, /[<\u2028\u2029]/);
  assert.deepEqual(JSON.parse(encoded), value);
  const breadcrumbs = breadcrumbGraph(origin, [{ label: "Services", href: "/services" }, { label: "Repair" }]).itemListElement;
  assert.deepEqual(breadcrumbs.map(item => item.position), [1, 2, 3]);
  assert.equal(breadcrumbs[1].item, origin + "/services");
});

test("attribution drops arbitrary query values and never retains a referrer URL", () => {
  const allowed = campaignNames("launch-review, launch-review, wrong@address.test, 2025550101");
  assert.deepEqual(allowed, ["launch-review"]);
  const url = new URL("/services?utm_source=google&utm_medium=cpc&utm_campaign=launch-review&email=private@example.test", origin);
  assert.deepEqual(getAttribution(url, "https://www.google.co.in/search?private=yes", allowed), {
    landing_page: "/services", referring_source: "google", utm_source: "google", utm_medium: "cpc", utm_campaign: "launch-review",
  });
  const suspicious = getAttribution(new URL("/unknown?utm_campaign=secret&utm_source=person", origin), "https://bing.com.invalid/ref", allowed);
  assert.equal(suspicious.referring_source, "other");
  for (const key of ["landing_page", "utm_campaign", "utm_source"]) assert.equal(suspicious[key], undefined);
  assert.equal(linkEvent(new URL("/request-quote?service=repair&industry=toys", origin), origin).name, "repair_assessment_click");
  assert.equal(linkEvent(new URL("https://other.example/request-quote"), origin), undefined);
  assert.deepEqual(linkEvent(new URL("tel:+12025550101"), origin, "phone_click"), { name: "phone_click" });
  assert.deepEqual(linkEvent(new URL("https://wa.me/12025550101"), origin, "whatsapp_click"), { name: "whatsapp_click" });
});

test("analytics transport accepts only supported event values and rejects extra data", () => {
  const event = {
    client_id: "12.34", name: "generate_lead",
    params: { session_id: 123, page_path: "/request-quote", referring_source: "direct", service_category: "repair", utm_campaign: "launch-review" },
  };
  const valid = validateEvent(event, ["launch-review"]);
  assert.ok(valid);
  assert.equal(measurementPayload(valid).events[0].name, "generate_lead");
  assert.equal(validateEvent(event, []), undefined);
  for (const extra of [{ phone: "5555555555" }, { reference: "TMS-0000-0000-0000-0000" }, { page_path: "/request-quote?email=a" }, { landing_page: "/insights/common-mould-wear" }]) {
    assert.equal(validateEvent({ ...event, params: { ...event.params, ...extra } }, ["launch-review"]), undefined);
  }
  assert.equal(validateEvent({ ...event, customer: { name: "Private" } }, ["launch-review"]), undefined);
});

test("analytics settings fail closed and a confirmed order reference is counted once per tab", () => {
  const enabled = { ...prod, SITE_URL: origin, SITE_INDEXABLE: "true", GA4_MEASUREMENT_ID: "G-V08TEST9", GA4_API_SECRET: "fixture" };
  assert.ok(analyticsSettings(enabled));
  for (const change of [{ GA4_API_SECRET: "" }, { VERCEL_ENV: "preview" }, { SITE_INDEXABLE: "false" }]) {
    assert.equal(analyticsSettings({ ...enabled, ...change }), undefined);
  }
  const ref = "TMS-ABCD-0123-9876-0408";
  assert.equal(confirmedReference(201, ref), true);
  assert.equal(confirmedReference(200, ref), true);
  assert.equal(confirmedReference(202, ref), false);
  assert.equal(confirmedReference(201, "TMS-invalid"), false);
  const tab = new Map();
  const storage = { getItem: key => tab.get(key), setItem: (key, value) => tab.set(key, value) };
  assert.equal(claimLead("digest-1", storage), true);
  assert.equal(claimLead("digest-1", storage), false);
  assert.equal(claimLead("digest-2", storage), true);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { approvedPhoto } from "../src/content/business-assets.ts";
import { getSearchSettings, isPreviewRuntime } from "../src/lib/search-settings.ts";
import { runtimeEnquiryDatabaseUrl } from "../src/server/database/connection.ts";
import { enquiryIntakeEnabled } from "../src/server/enquiries/intake.ts";

const productionHost = "tms-technoserver-tool.vercel.app";
const origin = `https://${productionHost}`;
const vercel = { NODE_ENV: "production", VERCEL: "1", VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: productionHost };

test("the Vercel production alias stays canonical while soft-launch indexing is off", () => {
  assert.deepEqual(getSearchSettings(origin, "false", vercel), { origin, indexable: false });
  assert.deepEqual(getSearchSettings(origin, "true", vercel), { origin, indexable: true });
  assert.equal(getSearchSettings("https://another-branch.vercel.app", "true", vercel).origin, undefined);
  assert.equal(getSearchSettings(origin, "true", { ...vercel, VERCEL_ENV: "preview" }).indexable, false);
  assert.equal(isPreviewRuntime({ NODE_ENV: "production", VERCEL: "1" }), true);
});

test("production and preview intake require an explicit enable and development can be paused", () => {
  assert.equal(enquiryIntakeEnabled({ NODE_ENV: "development" }), true);
  assert.equal(enquiryIntakeEnabled({ NODE_ENV: "production" }), false);
  assert.equal(enquiryIntakeEnabled(vercel), false);
  assert.equal(enquiryIntakeEnabled({ ...vercel, VERCEL_ENV: "preview" }), false);
  assert.equal(enquiryIntakeEnabled({ NODE_ENV: "development", ENQUIRY_INTAKE_ENABLED: "false" }), false);
  assert.equal(enquiryIntakeEnabled({ ...vercel, ENQUIRY_INTAKE_ENABLED: "yes" }), false);
  assert.equal(enquiryIntakeEnabled({ ...vercel, ENQUIRY_INTAKE_ENABLED: "true" }), true);
});

test("Vercel database configuration requires verified TLS and still uses the private schema", () => {
  const base = "postgresql://pool.example/postgres?schema=tms_enquiries";
  assert.equal(runtimeEnquiryDatabaseUrl({ ...vercel, DATABASE_URL: base }), undefined);
  assert.equal(runtimeEnquiryDatabaseUrl({ ...vercel, DATABASE_URL: base + "&sslmode=require" }), undefined);
  assert.equal(runtimeEnquiryDatabaseUrl({ ...vercel, DATABASE_URL: base + "&sslmode=verify-full&ssl=false" }), undefined);
  assert.equal(runtimeEnquiryDatabaseUrl({ ...vercel, DATABASE_URL: base + "&sslmode=verify-full&sslmode=disable" }), undefined);
  assert.equal(runtimeEnquiryDatabaseUrl({ ...vercel, DATABASE_URL: base.replace("tms_enquiries", "public") + "&sslmode=verify-full" }), undefined);
  assert.ok(runtimeEnquiryDatabaseUrl({ ...vercel, DATABASE_URL: base + "&sslmode=verify-full" }));
  assert.ok(runtimeEnquiryDatabaseUrl({ DATABASE_URL: "postgresql://127.0.0.1/tms_enquiries_test?schema=tms_enquiries" }));
});

test("missing and draft business photography stay omitted and approved images retain dimensions", () => {
  const photo = { image: { src: "/fixture.png", width: 900, height: 600 }, alt: "Fixture", credit: "Fixture credit", rights: "Test only" };
  assert.equal(approvedPhoto(), undefined);
  assert.equal(approvedPhoto({ ...photo, publication: "draft" }), undefined);
  assert.deepEqual(approvedPhoto({ ...photo, publication: "approved" }), {
    src: photo.image.src, width: 900, height: 600, alt: photo.alt, credit: photo.credit, position: undefined,
  });
});

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium } from "playwright-core";
import { analyticsEndpoint } from "../src/features/analytics/attribution.ts";
import { enquiryEndpoint } from "../src/features/enquiries/contract.ts";
import { isolatedEnquiryDatabase, siteOrigin } from "./enquiry-fixtures.mjs";

const db = isolatedEnquiryDatabase();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium" });
const quote = siteOrigin + "/request-quote?service=new&industry=toys&utm_source=google&utm_campaign=launch-review&private=somebody%40example.test";
const samples = [];
const name = `Analytics Test ${randomUUID()}`;
const component = "Private housing sample";
const requirements = "Private quotation detail";
const phone = "+1 202-555-0101";

try {
  const page = await browser.newPage();
  const preference = page.getByRole("button", { name: "Optional analytics" });
  const form = page.locator(".quote-form");
  let attempts = 0;
  let firstKey;

  await page.route(siteOrigin + analyticsEndpoint, async route => {
    const event = route.request();
    assert.equal(event.headers()["origin"], siteOrigin);
    assert.equal(event.headers()["referer"], undefined);
    samples.push(event.postDataJSON());
    // The browser contract is verified locally. Keep the fixture isolated from Google.
    await route.fulfill({ status: 503 });
  });
  await page.route(siteOrigin + enquiryEndpoint, async route => {
    attempts++;
    if (attempts === 1) {
      firstKey = route.request().headers()["idempotency-key"];
      assert.equal((await route.fetch()).status(), 201);
      await route.abort("failed");
      return;
    }
    const response = await route.fetch({ headers: { ...route.request().headers(), "idempotency-key": firstKey } });
    assert.equal(response.status(), 200);
    await route.fulfill({ response });
  });

  async function fill() {
    await form.getByLabel("Name", { exact: true }).fill(name);
    await form.getByLabel("Phone", { exact: true }).fill(phone);
    await form.getByLabel("Component", { exact: true }).fill(component);
    await form.getByLabel("Tooling requirements").fill(requirements);
  }

  function confirmation() {
    return form.getByRole("status").getByText(/Enquiry received/);
  }

  await page.goto(quote);
  assert.equal(await preference.getAttribute("aria-pressed"), "false");
  await fill();
  assert.equal(samples.length, 0);
  assert.equal(await page.evaluate(() => sessionStorage.length), 0);
  await preference.click();
  await page.waitForFunction(() => Boolean(sessionStorage.getItem("tms.analytics.session")));
  await form.getByLabel("Component", { exact: true }).fill(component + " updated");
  await form.getByRole("button", { name: "Send enquiry" }).click();
  await form.getByRole("alert").getByText(/could not confirm/).waitFor();
  assert.deepEqual(samples.map(event => event.name), ["quote_form_start", "enquiry_submission_error"]);
  const lead = page.waitForRequest(request => request.url() === siteOrigin + analyticsEndpoint && request.postDataJSON().name === "generate_lead");
  await form.getByRole("button", { name: "Retry enquiry" }).click();
  await confirmation().waitFor();
  await lead;
  const reference = (await confirmation().innerText()).match(/TMS-(?:[A-F0-9]{4}-){3}[A-F0-9]{4}/)[0];
  assert.equal(await db.enquiry.count({ where: { reference } }), 1);

  await page.reload();
  await page.waitForFunction(() => document.querySelector("button[aria-pressed=true]")?.textContent === "Optional analytics");
  await fill();
  await form.getByLabel("Component", { exact: true }).fill(component + " updated");
  await form.getByRole("button", { name: "Send enquiry" }).click();
  await confirmation().waitFor();
  await page.waitForLoadState("networkidle");
  assert.equal(samples.filter(event => event.name === "generate_lead").length, 1);
  assert.equal(attempts, 3);
  const sample = samples.find(event => event.name === "generate_lead");
  assert.equal(sample.params.service_category, "new");
  assert.equal(sample.params.industry_category, "toys");
  assert.equal(sample.params.utm_campaign, "launch-review");
  assert.equal(sample.params.landing_page, "/request-quote");
  const payload = JSON.stringify(samples);
  for (const sensitive of [name, phone, component, requirements, reference, "example.test", "synthetic-not-a-real-secret"]) {
    assert.ok(!payload.includes(sensitive));
  }
  assert.ok(!JSON.stringify(await page.evaluate(() => ({ ...sessionStorage }))).includes(reference));
  await preference.click();
  await page.waitForFunction(() => !Object.keys(sessionStorage).some(key => key.startsWith("tms.analytics.")));
  console.log("Real PostgreSQL save, lost response, confirmed retry, reload deduplication, opt-out and PII exclusion verified");
} finally {
  await browser.close();
  await db.$disconnect();
}

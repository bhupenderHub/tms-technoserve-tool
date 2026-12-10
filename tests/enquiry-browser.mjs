import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { serviceRoutes } from "../src/content/routes.ts";
import { enquiryEndpoint } from "../src/features/enquiries/contract.ts";
import { isolatedEnquiryDatabase, siteOrigin } from "./enquiry-fixtures.mjs";

const db = isolatedEnquiryDatabase();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium" });
const screenshots = process.env.SCREENSHOT_DIR;
const endpoint = `${siteOrigin}${enquiryEndpoint}`;

async function capture(page, name) {
  if (!screenshots) return;
  await mkdir(screenshots, { recursive: true });
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.screenshot({ path: join(screenshots, `${name}.png`), fullPage: true, animations: "disabled" });
}

async function confirm(form) {
  const confirmation = form.getByRole("status").getByText(/Enquiry received/);
  await confirmation.waitFor();
  const reference = (await confirmation.innerText()).match(/TMS-(?:[A-F0-9]{4}-){3}[A-F0-9]{4}/)?.[0];
  assert.ok(reference);
  return db.enquiry.findUniqueOrThrow({
    where: { reference }, include: { customer: true, manufacturing: true, repair: true },
  });
}

async function completeContact(form) {
  const name = `Browser Tester ${randomUUID()}`;
  await form.getByLabel("Name", { exact: true }).fill(name);
  await form.getByLabel("Phone", { exact: true }).fill("+1 202-555-0101");
  return name;
}

try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await desktop.goto(siteOrigin);
  await desktop.locator(`main a[href="${serviceRoutes.new.href}"]`).click();
  await desktop.getByRole("link", { name: "Explore appliance tooling" }).click();
  await desktop.waitForURL("**/industries/mixer-grinder-juicer");
  await desktop.locator('main a[href*="service=new&industry="]').first().click();
  const form = desktop.locator(".quote-form");
  const button = form.getByRole("button", { name: "Send enquiry" });
  await button.click();
  assert.equal(await form.getByLabel("Name", { exact: true }).getAttribute("aria-invalid"), "true");
  const name = await completeContact(form);
  await form.getByLabel("Component", { exact: true }).fill("Test mixer housing");
  await form.getByLabel("Tooling requirements").fill("Review housing fit and release.");
  await form.getByLabel(/Preferred material/).fill("P20");
  const keys = [];
  let release;
  const held = new Promise(resolve => { release = resolve; });

  await desktop.route(endpoint, async route => {
    keys.push(route.request().headers()["idempotency-key"]);
    if (keys.length === 1) {
      await held;
      const persisted = await route.fetch();
      assert.equal(persisted.status(), 201);
      await route.abort("failed");
    } else {
      const replayed = await route.fetch();
      assert.equal(replayed.status(), 200);
      await route.fulfill({ response: replayed });
    }
  });
  await button.click();
  const sending = form.getByRole("button", { name: "Sending enquiry…" });
  await sending.waitFor();
  assert.equal(await sending.isDisabled(), true);
  assert.equal(await form.getByLabel("Name", { exact: true }).isDisabled(), true);
  await form.dispatchEvent("submit");
  release();
  await form.getByRole("alert").getByText(/could not confirm/).waitFor();
  assert.equal(keys.length, 1);
  assert.equal(await form.getByLabel("Name", { exact: true }).inputValue(), name);
  const pending = await desktop.evaluate(() => sessionStorage.getItem("tms.enquiry.pending./request-quote"));
  assert.deepEqual(Object.keys(JSON.parse(pending)).sort(), ["digest", "key"]);
  assert.ok(!pending.includes(name));

  await desktop.reload();
  await form.getByLabel("Name", { exact: true }).fill(name);
  await form.getByLabel("Phone", { exact: true }).fill("+1 202-555-0101");
  await form.getByLabel("Component", { exact: true }).fill("Test mixer housing");
  await form.getByLabel("Tooling requirements").fill("Review housing fit and release.");
  await form.getByLabel(/Preferred material/).fill("P20");
  await form.getByRole("button", { name: "Send enquiry" }).click();
  const saved = await confirm(form);
  assert.equal(await desktop.evaluate(() => sessionStorage.getItem("tms.enquiry.pending./request-quote")), null);
  assert.equal(saved.industry, "mixer-grinder-juicer");
  assert.equal(saved.manufacturing.preferredMaterial, "P20");
  assert.equal(saved.customer.fullName, name);
  assert.equal(await db.customer.count({ where: { fullName: name } }), 1);
  assert.equal(keys.length, 2);
  assert.equal(keys[0], keys[1]);
  await capture(desktop, "manufacturing-confirmation-desktop");
  await desktop.close();
  console.log("Manufacturing blocked duplicate clicks and recovered the real reference after a lost response and reload");

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await mobile.goto(siteOrigin);
  await mobile.locator(`main a[href="${serviceRoutes.repair.href}"]`).click();
  await mobile.locator(".site-hero").getByRole("link", { name: "Request a repair assessment" }).click();
  const repair = mobile.locator(".quote-form");
  assert.equal(await repair.getByLabel("Service", { exact: true }).inputValue(), "repair");
  await completeContact(repair);
  await repair.getByLabel("Phone", { exact: true }).fill("+1 000 000 0000");
  await repair.getByLabel("Mould or component type").fill("Test tool");
  await repair.getByLabel("Damage or production issue").fill("Flash near the mould closure line.");
  await repair.getByLabel("Urgency").selectOption("soon");
  await repair.getByLabel(/Mould dimensions/).fill("20 × 30 cm");
  await repair.getByLabel(/Approximate mould weight/).fill("28 kg");
  const repairKeys = [];
  mobile.on("request", request => {
    if (request.url() === endpoint) repairKeys.push(request.headers()["idempotency-key"]);
  });
  await repair.getByRole("button", { name: "Send enquiry" }).click();
  await repair.getByText(/Enter a valid phone number/).waitFor();
  assert.equal(await repair.getByLabel("Phone", { exact: true }).getAttribute("aria-invalid"), "true");
  await repair.getByLabel("Phone", { exact: true }).fill("+1 202-555-0101");
  await repair.getByRole("button", { name: /Send enquiry|Retry enquiry/ }).click();
  const repaired = await confirm(repair);
  assert.equal(repaired.industry, null);
  assert.equal(repaired.repair.approximateMouldWeight, "28 kg");
  assert.equal(repaired.urgency, "NEEDED_SOON");
  assert.equal(repairKeys.length, 2);
  assert.notEqual(repairKeys[0], repairKeys[1]);
  await capture(mobile, "repair-confirmation-mobile");

  await mobile.goto(`${siteOrigin}/#quotation`);
  const compact = mobile.locator("#quotation .quote-form");
  await completeContact(compact);
  await compact.getByLabel("Component").fill("Test appliance mould");
  await compact.getByLabel("Service").selectOption("repair");
  await compact.getByLabel("Damage or production issue").fill("The ejector leaves an irregular mark.");
  await compact.getByLabel("Urgency").selectOption("planning");
  await compact.getByRole("button", { name: "Send enquiry" }).click();
  const compactRecord = await confirm(compact);
  assert.equal(compactRecord.sourcePage, "/");
  assert.equal(compactRecord.service, "MOULD_REPAIR");
  await mobile.close();
  console.log("Detailed and compact repair forms persisted requirements, displayed server field errors and returned saved references");
} finally {
  await browser.close();
  await db.$disconnect();
}

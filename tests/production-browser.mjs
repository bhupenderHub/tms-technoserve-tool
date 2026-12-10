import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";

const origin = process.env.TEST_SITE_URL ?? "http://127.0.0.1:3001";
const indexed = process.env.TEST_INDEXABLE === "true";
const hasDatabase = process.env.TEST_READY !== "false";
const artifacts = process.env.SCREENSHOT_DIR;

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const violations = [];
  const errors = [];
  await page.exposeFunction("recordPolicyViolation", directive => violations.push(directive));
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", event => window.recordPolicyViolation(event.effectiveDirective));
  });
  page.on("pageerror", error => errors.push(error.message));

  const response = await page.goto(origin);
  const headers = response.headers();
  assert.match(headers["content-security-policy"], /frame-ancestors 'none'/);
  assert.doesNotMatch(headers["content-security-policy"], /'unsafe-eval'/);
  assert.equal(headers["x-frame-options"], "DENY");
  assert.equal(headers["x-content-type-options"], "nosniff");
  assert.equal(headers["referrer-policy"], "strict-origin-when-cross-origin");
  assert.match(headers["permissions-policy"], /camera=\(\)/);
  assert.equal(headers["strict-transport-security"], indexed ? "max-age=31536000" : undefined);
  assert.equal(headers["x-powered-by"], undefined);

  for (const path of ["/admin", "/login", "/api/admin", "/preview/interaction-lab"]) {
    const missing = await page.request.get(origin + path);
    assert.equal(missing.status(), 404, path);
    if (path !== "/api/admin") assert.match(missing.headers()["x-robots-tag"], /noindex/);
  }
  const concept = await page.request.get(origin + "/preview/v3-masterpiece");
  assert.equal(concept.status(), indexed ? 404 : 200);
  const status = await page.request.get(origin + "/api/health");
  assert.equal(status.status(), hasDatabase ? 200 : 503);
  assert.deepEqual(await status.json(), { status: hasDatabase ? "ready" : "unavailable" });
  assert.equal(status.headers()["cache-control"], "no-store");
  assert.match(status.headers()["x-robots-tag"], /noindex/);
  const wrongMethod = await page.request.get(origin + "/api/v1/enquiries");
  assert.equal(wrongMethod.status(), 405);
  assert.equal(wrongMethod.headers()["cache-control"], "no-store");

  const heroAsset = url => url.pathname === "/_next/image" && url.searchParams.get("url") === "/preview/masterpiece.webp";
  await page.route(heroAsset, route => route.fulfill({ status: 404 }));
  const missingHero = page.waitForResponse(result => heroAsset(new URL(result.url())) && result.status() === 404);
  await page.reload();
  await missingHero;
  assert.ok(await page.getByRole("heading", { name: "Precision in every tool." }).isVisible());
  assert.ok(await page.locator(".home-hero").getByRole("link", { name: "Request a Quote" }).isVisible());
  await page.unroute(heroAsset);

  const lab = await page.goto(origin + "/preview/engineering-lab");
  assert.equal(lab.status(), 200);
  assert.match(lab.headers()["x-robots-tag"], /noindex/);
  const toggle = page.getByRole("button", { name: "Open 3D viewer" });
  await page.route("**/engineering/tms-concept.glb", route => route.fulfill({ status: 503 }));
  await toggle.click();
  await page.getByRole("status").filter({ hasText: /3D model could not load/ }).waitFor();
  assert.equal(await page.locator("canvas").count(), 0);
  await page.unroute("**/engineering/tms-concept.glb");
  await toggle.click();
  await page.locator('.engineering-stage[data-live="true"] canvas').waitFor({ timeout: 35_000 });
  const slider = page.getByRole("slider", { name: "Assembly separation" });
  await slider.press("End");
  assert.equal(await slider.inputValue(), "100");
  await page.getByRole("button", { name: "Blueprint", exact: true }).click();
  assert.equal(await page.locator(".engineering-stage").getAttribute("data-mode"), "blueprint");
  if (artifacts) {
    await mkdir(artifacts, { recursive: true });
    await page.screenshot({ path: join(artifacts, "engineering-blueprint.png"), fullPage: true });
  }
  await page.getByRole("button", { name: "Use static view" }).click();
  assert.equal(await page.locator("canvas").count(), 0);
  await page.goto(origin + "/request-quote");
  const form = page.locator(".quote-form");
  await form.getByRole("button", { name: "Send enquiry" }).click();
  await form.getByText("Enter your name.").waitFor();
  if (!hasDatabase) {
    await form.getByLabel("Name", { exact: true }).fill("Fixture Customer");
    await form.getByLabel("Phone", { exact: true }).fill("+1 202-555-0101");
    await form.getByLabel("Component", { exact: true }).fill("Fixture housing");
    await form.getByLabel("Tooling requirements").fill("Synthetic tooling requirements for readiness.");
    const failure = page.waitForResponse(result => result.url().endsWith("/api/v1/enquiries"));
    await form.getByRole("button", { name: "Send enquiry" }).click();
    assert.equal((await failure).status(), 503);
    await form.getByRole("alert").getByText(/temporarily unavailable/).waitFor();
    assert.equal(await form.getByLabel("Component", { exact: true }).inputValue(), "Fixture housing");
    assert.equal(await form.getByText(/Enquiry received/).count(), 0);
  }
  assert.deepEqual(violations, []);
  assert.deepEqual(errors, []);
  console.log("Production policy, private responses, readiness, model retry, WebAssembly and keyboard viewer controls passed");
} finally {
  await browser.close();
}

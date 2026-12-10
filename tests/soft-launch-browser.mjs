import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";

const local = new URL(process.env.TEST_SITE_URL ?? "http://127.0.0.1:3001");
assert.ok(local.protocol === "http:" && ["127.0.0.1", "localhost"].includes(local.hostname),
  "Run this fixture only against a local soft-launch rehearsal.");
const canonical = new URL(process.env.TEST_CANONICAL_ORIGIN ?? "https://tms-technoserver-tool.vercel.app");
const captures = process.env.SCREENSHOT_DIR;
if (captures) await mkdir(captures, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium" });

try {
  for (const width of [1440, 768, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: width < 900, reducedMotion: "reduce" });
    try {
      for (const route of ["/", "/request-quote?service=repair", "/about", "/contact"]) {
        const result = await page.goto(new URL(route, local).href);
        assert.equal(result.status(), 200);
        assert.match(result.headers()["x-robots-tag"], /noindex/);
        assert.match(result.headers()["strict-transport-security"], /^max-age=/);
        assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
        assert.equal(new URL(await page.locator('link[rel="canonical"]').getAttribute("href")).href,
          new URL(new URL(route, local).pathname, canonical).href);
        assert.equal(new URL(await page.locator('meta[property="og:image"]').getAttribute("content")).origin, canonical.origin);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        if (route === "/" || route.startsWith("/request-quote")) {
          const paused = page.locator(".quote-intake-paused");
          assert.match(await paused.innerText(), /Online enquiries are currently paused/);
          assert.equal(await paused.getByRole("link").getAttribute("href"), "/contact");
          assert.equal(await page.locator("form.quote-form").count(), 0);
          if (captures) {
            if (route !== "/") await paused.scrollIntoViewIfNeeded();
            await page.screenshot({ path: join(captures, `${route === "/" ? "home" : "paused-quote"}-${width}.png`) });
          }
        }
      }
      assert.equal(await page.getByRole("link", { name: "TMS Technoserve Tool", exact: true }).first().locator(".wordmark-symbol").textContent(), "TMS");
      if (width === 1440) {
        const get = path => page.request.get(new URL(path, local).href);
        const robots = await get("/robots.txt");
        assert.doesNotMatch(await robots.text(), /sitemap:/i);
        assert.doesNotMatch(await (await get("/sitemap.xml")).text(), /<loc>/);
        for (const path of ["/preview/interaction-lab", "/preview/v3-masterpiece", "/admin", "/insights/unapproved"]) {
          assert.equal((await get(path)).status(), 404, path);
        }
        assert.match((await get("/preview/engineering-lab")).headers()["x-robots-tag"], /noindex/);
        const response = await page.request.post(new URL("/api/v1/enquiries", local).href, { data: {} });
        assert.equal(response.status(), 503);
        assert.equal((await response.json()).error.code, "INTAKE_PAUSED");
        assert.equal(response.headers()["cache-control"], "no-store");
      }
    } finally {
      await page.close();
    }
  }
  console.log("Vercel-style soft launch passed at 1440, 768, and 390 px with canonical sharing, noindex, HTTPS policy, and paused intake");
} finally {
  await browser.close();
}

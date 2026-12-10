import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { articles, articleHref, publishedArticles } from "../src/content/editorial.ts";
import { publicRoutes, serviceRoutes } from "../src/content/routes.ts";

const local = process.env.TEST_SITE_URL ?? "http://127.0.0.1:3001";
const canonical = process.env.TEST_CANONICAL_ORIGIN;
assert.ok(canonical, "Set TEST_CANONICAL_ORIGIN to the production-like fixture SITE_URL.");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium" });

try {
  const page = await browser.newPage({ javaScriptEnabled: false });
  const titles = new Set();
  const descriptions = new Set();
  const shareImages = new Set();
  const expected = [...publicRoutes, ...publishedArticles().map(article => articleHref(article.slug))];
  for (const path of expected) {
    const response = await page.goto(local + path, { waitUntil: "domcontentloaded" });
    assert.equal(response.status(), 200, path);
    const title = await page.title();
    const description = await page.locator('meta[name="description"]').getAttribute("content");
    assert.ok(title && !titles.has(title), path);
    assert.ok(description && !descriptions.has(description), path);
    titles.add(title);
    descriptions.add(description);
    assert.equal(new URL(await page.locator('link[rel="canonical"]').getAttribute("href")).href, new URL(path, canonical).href);
    assert.equal(new URL(await page.locator('meta[property="og:url"]').getAttribute("content")).href, new URL(path, canonical).href);
    assert.equal(await page.locator('meta[name="twitter:card"]').getAttribute("content"), "summary_large_image");
    assert.equal(await page.locator('meta[property="og:image:width"]').getAttribute("content"), "1200");
    assert.equal(await page.locator('meta[property="og:image:height"]').getAttribute("content"), "630");
    const image = new URL(await page.locator('meta[property="og:image"]').getAttribute("content"));
    assert.equal(image.origin, canonical);
    shareImages.add(image.pathname);
    assert.equal(await page.locator("main h1").count(), 1, path);
    assert.ok(await page.locator("main").innerText());
    const robots = await page.locator('meta[name="robots"]').getAttribute("content");
    const graphs = await page.locator('script[type="application/ld+json"]').allTextContents();
    const types = graphs.map(graph => JSON.parse(graph)["@type"]);
    if (path === "/request-quote") {
      assert.match(robots, /noindex/);
      assert.match(response.headers()["x-robots-tag"], /noindex/);
    } else {
      assert.equal(robots, "index, follow");
      assert.equal(response.headers()["x-robots-tag"], undefined);
    }
    if (path === "/") {
      assert.ok(graphs.some(graph => JSON.parse(graph)["@graph"]?.some(entity => entity["@type"] === "WebSite")));
      for (const service of Object.values(serviceRoutes)) assert.ok(await page.locator(`main a[href="${service.href}"]`).count());
    } else {
      assert.ok(types.includes("BreadcrumbList"), path);
      assert.ok(await page.getByRole("navigation", { name: "Breadcrumb" }).count());
    }
    if (Object.values(serviceRoutes).some(service => service.href === path)) assert.ok(types.includes("Service"), path);
  }
  assert.equal(shareImages.size, 4);
  for (const asset of shareImages) {
    const response = await page.request.get(local + asset);
    assert.equal(response.status(), 200, asset);
    assert.match(response.headers()["content-type"], /^image\/jpeg/);
  }
  const sitemap = await (await page.request.get(local + "/sitemap.xml")).text();
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  assert.deepEqual(locations, expected.filter(path => path !== "/request-quote").map(path => new URL(path, canonical).href));
  const robots = await (await page.request.get(local + "/robots.txt")).text();
  assert.ok(robots.includes("Allow: /"));
  assert.ok(robots.includes(`Sitemap: ${canonical}/sitemap.xml`));
  for (const path of ["/admin", "/login", "/services/unavailable", "/preview/interaction-lab", ...articles.filter(article => article.status === "draft").map(article => articleHref(article.slug))]) {
    const response = await page.request.get(local + path);
    assert.equal(response.status(), 404, path);
  }
  const lab = await page.goto(local + "/preview/engineering-lab");
  assert.match(lab.headers()["x-robots-tag"], /noindex/);
  assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
  const redirect = await page.request.get(local + "/services/", { maxRedirects: 0 });
  assert.equal(redirect.status(), 308);
  assert.equal(new URL(redirect.headers().location, local).pathname, "/services");
  await page.goto(local + "/request-quote?service=repair&utm_source=google");
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), canonical + "/request-quote");
  console.log(`${expected.length} rendered routes, structured data, share images, indexing, canonical sitemap and real 404s verified with JavaScript disabled`);
} finally {
  await browser.close();
}

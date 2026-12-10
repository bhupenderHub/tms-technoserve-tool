import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { getQuoteContext, publicRoutes, serviceRoutes } from "../src/content/routes.ts";

const require = createRequire(import.meta.url);
const axe = require.resolve("axe-core/axe.min.js");
const origin = process.env.TEST_SITE_URL ?? "http://127.0.0.1:3001";
const artifacts = process.env.SCREENSHOT_DIR;
const executablePath = process.env.CHROMIUM_PATH ?? "/usr/bin/chromium";
const viewports = [
  { width: 1440, height: 900, name: "desktop" },
  { width: 768, height: 1024, name: "tablet" },
  { width: 390, height: 844, name: "mobile" },
];
const draftPaths = [
  "/services/mould-modification",
  "/services/unknown",
  "/industries/unknown",
  "/projects",
  "/projects/example",
  "/insights/how-mixer-grinder-moulds-work",
  "/privacy-policy",
  "/terms",
];
const capturedPages = new Set([
  "/", "/about", "/services", serviceRoutes.new.href, serviceRoutes.repair.href,
  "/industries", "/industries/mixer-grinder-juicer", "/capabilities", "/contact", "/request-quote", "/insights",
]);

function watch(page) {
  const errors = [];
  const requests = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("response", response => {
    if (response.status() >= 400 && !response.request().isNavigationRequest()) {
      errors.push(`${response.status()} ${response.url()}`);
    }
  });
  page.on("request", request => requests.push({ method: request.method(), url: request.url() }));
  return { errors, requests };
}

async function audit(page, label) {
  await page.addScriptTag({ path: axe });
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run({ runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] });
    return result.violations.map(v => ({ rule: v.id, nodes: v.nodes.map(n => n.target) }));
  });
  assert.deepEqual(violations, [], label);
}

async function screenshot(page, widthName, name, fullPage = true) {
  if (!artifacts) return;
  const directory = join(artifacts, widthName);
  await mkdir(directory, { recursive: true });
  await page.screenshot({ path: join(directory, `${name}.png`), fullPage, animations: "disabled" });
}

async function inspectPages(browser, { width, height, name }) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width === 390, isMobile: width === 390, reducedMotion: "reduce" });
  const { errors, requests } = watch(page);
  const fragments = new Set();
  const crossPageFragments = [];
  const titles = new Set();
  const descriptions = new Set();
  try {
    for (const path of publicRoutes) {
      const start = requests.length;
      const response = await page.goto(`${origin}${path}`);
      assert.equal(response.status(), 200, path);
      assert.equal(await page.locator("main h1").count(), 1, path);
      assert.equal(await page.locator(".site-breadcrumb").count(), path === "/" ? 0 : 1, path);
      if (path === "/") assert.equal(await page.locator("main > section").count(), 13);
      const title = await page.title();
      const description = await page.locator('meta[name="description"]').getAttribute("content");
      assert.ok(title && description, path);
      assert.ok(!titles.has(title) && !descriptions.has(description), `Duplicated metadata on ${path}`);
      titles.add(title);
      descriptions.add(description);
      for (const property of ["title", "description"]) {
        assert.ok(await page.locator(`meta[property="og:${property}"]`).getAttribute("content"), path);
      }
      assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
      assert.equal(await page.locator('link[rel="canonical"]').count(), 0);

      assert.equal(await page.evaluate(async () => {
        const fonts = await Promise.all([
          '700 32px "Space Grotesk Variable"',
          '400 16px "Manrope Variable"',
          '400 12px "IBM Plex Mono"',
        ].map(font => document.fonts.load(font)));
        return fonts.every(faces => faces.some(face => face.status === "loaded"));
      }), true, `Fonts on ${path}`);
      for (const img of await page.locator("main img").all()) {
        await img.scrollIntoViewIfNeeded();
        await img.evaluate(node => node.decode());
      }
      await page.evaluate(() => scrollTo(0, 0));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Overflow on ${path}`);
      assert.equal(await page.locator("canvas").count(), 0, `Unexpected 3D scene on ${path}`);
      assert.ok(!requests.slice(start).some(({ url }) => /\.glb(?:\?|$)/.test(url)), `Unexpected model request on ${path}`);

      if (name === "desktop") {
        const ids = await page.locator("[id]").evaluateAll(elements => elements.map(element => element.id));
        for (const id of ids) fragments.add(`${path}#${id}`);
        const links = await page.locator("a[href]").evaluateAll(elements => elements.map(element => ({
          href: element.href,
          localFragmentExists: !element.hash || element.pathname !== location.pathname || !!document.getElementById(decodeURIComponent(element.hash.slice(1))),
        })));
        for (const { href, localFragmentExists } of links) {
          const target = new URL(href);
          if (target.origin !== origin) continue;
          assert.ok(publicRoutes.includes(target.pathname) || target.pathname === "/preview/engineering-lab", `Unpublished link ${path} → ${href}`);
          if (target.hash && target.pathname !== path) crossPageFragments.push(`${target.pathname}${target.hash}`);
          assert.ok(localFragmentExists, `Missing local fragment ${path} → ${href}`);
        }
      }

      await audit(page, `${name} ${path}`);
      if (capturedPages.has(path) && (name !== "tablet" || ["/", "/services", "/industries/mixer-grinder-juicer", "/request-quote"].includes(path))) {
        await screenshot(page, name, path.slice(1).replaceAll("/", "-") || "home");
      }
    }
    for (const target of crossPageFragments) assert.ok(fragments.has(target), `Missing cross-page fragment ${target}`);
    assert.deepEqual(errors, [], `${name} console and resource errors`);
    console.log(`${name} ${width}×${height}: 16 routes, metadata, loaded images and fonts, no overflow, no unsolicited GLB, axe passed`);
  } finally {
    await page.close();
  }
}

async function checkNavigation(browser, { width, height, name }) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width === 390 });
  const { errors } = watch(page);
  try {
    await page.goto(origin);
    await page.keyboard.press("Tab");
    assert.equal(await page.locator(":focus-visible").innerText(), "Skip to content");
    await page.keyboard.press("Enter");
    assert.equal(await page.locator("main").evaluate(node => node === document.activeElement), true);

    const mobileToggle = page.getByRole("button", { name: /^(?:Close menu|Menu)$/ });
    const mobile = await mobileToggle.isVisible();
    if (mobile) await mobileToggle.click();
    const nav = page.getByRole("navigation", { name: "Main navigation" });
    for (const label of ["Services", "Industries", "Capabilities"]) {
      const trigger = nav.getByRole("button", { name: label, exact: true });
      await trigger.focus();
      await page.keyboard.press("Enter");
      assert.equal(await trigger.getAttribute("aria-expanded"), "true", label);
      await page.keyboard.press("Tab");
      assert.equal(await page.locator(":focus-visible").evaluate(node => node.closest(".site-mega") !== null), true, label);
      if (label === "Industries") {
        await audit(page, `${name} open navigation`);
        await screenshot(page, name, "industries-menu", false);
      }
      await page.keyboard.press("Escape");
      assert.equal(await trigger.getAttribute("aria-expanded"), "false", label);
      assert.equal(await trigger.evaluate(node => node === document.activeElement), true);
    }
    if (mobile) {
      await page.keyboard.press("Escape");
      assert.equal(await mobileToggle.getAttribute("aria-expanded"), "false");
      assert.equal(await mobileToggle.evaluate(node => node === document.activeElement), true);
      await mobileToggle.click();
    }

    const services = nav.getByRole("button", { name: "Services", exact: true });
    await services.click();
    await nav.getByRole("link", { name: /Mould and die repair/ }).click();
    await page.waitForURL(`**${serviceRoutes.repair.href}`);
    if (mobile) {
      assert.equal(await mobileToggle.getAttribute("aria-expanded"), "false");
      await mobileToggle.click();
    }
    assert.equal(await services.getAttribute("data-active"), "true");
    await services.click();
    assert.equal(await nav.getByRole("link", { name: /Mould and die repair/ }).getAttribute("aria-current"), "page");
    await page.locator(".site-main-header .wordmark").focus();
    assert.equal(await page.locator('[aria-controls="navigation-services"]').getAttribute("aria-expanded"), "false");
    if (mobile) {
      assert.equal(await mobileToggle.getAttribute("aria-expanded"), "false");
      await mobileToggle.click();
    }
    await services.click();
    await page.locator(".site-footer-location address").click();
    assert.equal(await page.locator('[aria-controls="navigation-services"]').getAttribute("aria-expanded"), "false");
    if (mobile) assert.equal(await mobileToggle.getAttribute("aria-expanded"), "false");
    assert.deepEqual(errors, []);
    console.log(`${name}: keyboard disclosures, skip link, Escape focus, active links and responsive close behavior passed`);
  } finally {
    await page.close();
  }
}

async function checkQuote(browser) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const { errors, requests } = watch(page);
  const form = page.getByRole("group", { name: "Quotation details" });
  const submit = form.getByRole("button", { name: "Send enquiry" });
  const service = form.getByLabel("Service", { exact: true });
  try {
    await page.goto(`${origin}${serviceRoutes.repair.href}`);
    await page.locator('main a[href="/request-quote?service=repair"]').first().click();
    await page.waitForURL("**/request-quote?service=repair");
    assert.equal(await service.inputValue(), "repair");
    assert.equal(await form.getByLabel("Urgency").isVisible(), true);
    assert.equal(await form.getByLabel("Expected production volume", { exact: false }).count(), 0);
    await screenshot(page, "mobile", "request-quote-repair");

    await page.goto(`${origin}/industries/mixer-grinder-juicer`);
    await page.locator('main a[href*="service=new&industry="]').first().click();
    await page.waitForURL("**/request-quote?service=new&industry=mixer-grinder-juicer");
    assert.equal(await service.inputValue(), "new");
    assert.match(await form.locator(".quote-context").innerText(), /Mixer grinders & juicers/);
    assert.equal(await form.getByLabel(/Expected production volume/).isVisible(), true);
    await submit.click();
    await form.locator('[aria-invalid="true"]').first().waitFor();
    assert.equal(await form.getByLabel("Name", { exact: true }).getAttribute("aria-invalid"), "true");
    assert.equal(await form.getByLabel("Name", { exact: true }).evaluate(node => node === document.activeElement), true);
    await audit(page, "Invalid quotation fields");
    await form.getByLabel("Name", { exact: true }).fill("Test Visitor");
    await form.getByLabel("Phone", { exact: true }).fill("000");
    await form.getByLabel(/Email/).fill("bad address");
    await form.getByLabel("Component", { exact: true }).fill("Mixer housing");
    await form.getByLabel("Tooling requirements").fill("Review the fit against the mating part.");
    await submit.click();
    assert.equal(await form.getByLabel("Phone", { exact: true }).getAttribute("aria-invalid"), "true");
    assert.equal(await form.getByLabel(/Email/).getAttribute("aria-invalid"), "true");
    await service.selectOption("repair");
    assert.equal(await form.getByLabel("Tooling requirements").count(), 0);
    await submit.click();
    await form.locator('select[aria-invalid="true"]').waitFor();
    assert.equal(await form.getByLabel("Urgency").getAttribute("aria-invalid"), "true");
    await service.selectOption("new");
    assert.equal(await form.getByLabel("Urgency").count(), 0);

    const repairContext = getQuoteContext({ service: "repair", industry: "toys" });
    await page.goto(`${origin}/request-quote?service=${repairContext.service}&industry=${repairContext.industry.slug}`);
    assert.equal(await service.inputValue(), "repair");
    assert.match(await form.locator(".quote-context").innerText(), /Toys/);
    assert.ok(!requests.some(({ method }) => method === "POST"));
    assert.deepEqual(errors, []);
    console.log("Quotation: service and industry CTAs, conditional fields, validation, focus and zero POST requests passed");
  } finally {
    await page.close();
  }
}

async function checkHomepage(browser) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce" });
  const { errors, requests } = watch(page);
  try {
    await page.goto(origin);
    const anatomy = page.locator("#anatomy");
    const assembled = anatomy.getByRole("button", { name: "Assembled", exact: true });
    await assembled.click();
    assert.equal(await assembled.getAttribute("aria-pressed"), "true");
    await anatomy.getByRole("button", { name: /Cavity insert/ }).tap();
    assert.equal(await anatomy.locator('.anatomy-layer[data-dimmed="true"]').count(), 4);
    assert.equal(await anatomy.locator(".anatomy-viewport").getAttribute("data-assembled"), "false");
    assert.equal(await anatomy.locator("canvas").count(), 0);

    const hero = page.locator(".home-hero");
    await hero.getByRole("link", { name: "Request a Quote" }).click();
    await page.waitForURL("**/#quotation");
    const form = page.getByRole("group", { name: "Quotation details" });
    const submit = form.getByRole("button", { name: "Send enquiry" });
    const name = form.getByLabel("Name", { exact: true });
    await submit.click();
    assert.equal(await name.evaluate(field => field.validity.valueMissing), true);
    await name.fill("Test Visitor");
    await form.getByLabel("Phone").fill("+1 202-555-0101");
    await form.getByLabel("Component").fill("Mixer housing");
    await form.getByLabel("Service").selectOption("repair");
    const issue = form.getByLabel("Damage or production issue");
    await submit.click();
    assert.equal(await issue.evaluate(field => field.validity.valueMissing), true);
    assert.equal(await form.getByLabel("Urgency").evaluate(field => field.validity.valueMissing), true);
    assert.ok(!requests.some(({ method, url }) => method === "POST" || /\.glb(?:\?|$)/.test(url)));
    assert.deepEqual(errors, []);
    console.log("Homepage: hero CTA, 2D Anatomy interaction, both compact quote modes and no GLB or POST passed");
  } finally {
    await page.close();
  }

  const staticPage = await browser.newPage({ javaScriptEnabled: false });
  try {
    await staticPage.goto(`${origin}/request-quote?service=repair`);
    assert.equal(await staticPage.getByLabel("Service", { exact: true }).inputValue(), "repair");
    assert.equal(await staticPage.locator(".quote-form fieldset").evaluate(fieldset => fieldset.disabled), true);
    assert.equal(await staticPage.getByRole("heading", { level: 1 }).innerText(), "Request a repair assessment.");
  } finally {
    await staticPage.close();
  }
}

async function checkUnavailable(browser) {
  const page = await browser.newPage();
  try {
    const responses = await Promise.all(draftPaths.map(path => page.request.get(`${origin}${path}`)));
    responses.forEach((response, index) => assert.equal(response.status(), 404, draftPaths[index]));
    const sitemap = await page.request.get(`${origin}/sitemap.xml`);
    assert.equal(sitemap.status(), 200);
    assert.ok(!(await sitemap.text()).includes("<loc>"));
    const robots = await page.request.get(`${origin}/robots.txt`);
    assert.match(await robots.text(), /Allow: \//);
    assert.doesNotMatch(await robots.text(), /Sitemap:/);
    assert.match((await page.request.get(origin)).headers()["x-robots-tag"], /noindex/);
    await page.goto(`${origin}/preview/engineering-lab`);
    assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
    console.log("Unavailable routes return 404, and staging sitemap, robots and lab indexing checks passed");
  } finally {
    await page.close();
  }
}

const browser = await chromium.launch({ executablePath });
try {
  for (const size of viewports) {
    await inspectPages(browser, size);
    await checkNavigation(browser, size);
  }
  await checkQuote(browser);
  await checkHomepage(browser);
  await checkUnavailable(browser);
} finally {
  await browser.close();
}

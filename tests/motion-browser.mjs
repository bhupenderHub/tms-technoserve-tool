import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";

const origin = process.env.TEST_SITE_URL ?? "http://127.0.0.1:3001";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium" });
const output = process.env.SCREENSHOT_DIR;
if (output) await mkdir(output, { recursive: true });

try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  desktop.on("pageerror", error => errors.push(error.message));
  const response = await desktop.goto(origin, { waitUntil: "networkidle" });
  assert.equal(response.status(), 200);
  const light = desktop.locator(".masterpiece-inspection-light");
  await desktop.mouse.move(980, 320, { steps: 10 });
  await desktop.locator(".masterpiece-inspection-light[data-active]").waitFor();
  await desktop.mouse.move(1020, 540);
  assert.notEqual(await light.evaluate(element => element.style.translate), "");
  await desktop.mouse.move(25, 20);
  await desktop.waitForFunction(() => !document.querySelector(".masterpiece-inspection-light").hasAttribute("data-active"));

  const service = desktop.locator(".home-services article").first();
  await service.hover();
  await desktop.waitForFunction(() => getComputedStyle(document.querySelector(".home-services img")).scale !== "1");
  assert.equal(await desktop.locator(".site-main-header").evaluate(node => getComputedStyle(node).position), "sticky");

  const blueprint = desktop.locator(".blueprint-figure");
  await blueprint.getByRole("button", { name: "Annotations" }).click();
  assert.equal(await blueprint.getAttribute("data-stage"), "4");
  assert.equal(await blueprint.locator(".blueprint-notes path").evaluate(node => getComputedStyle(node).animationName), "tms-draw-datum");
  const story = desktop.locator(".home-manufacturing-sequence");
  assert.equal(await story.locator(".manufacturing-stage").count(), 6);
  await story.locator(".manufacturing-stage").nth(2).scrollIntoViewIfNeeded();
  assert.equal(await story.locator(".manufacturing-story-intro").evaluate(node => getComputedStyle(node).position), "sticky");
  if (output) await desktop.screenshot({ path: join(output, "manufacturing-desktop.png") });

  await desktop.locator(".home-material-spec summary").nth(1).focus();
  await desktop.keyboard.press("Enter");
  assert.equal(await desktop.locator(".home-material-spec details[open]").count(), 1);
  assert.match(await desktop.locator(".home-material-spec details[open] summary").innerText(), /Wear/);
  await desktop.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "About" }).click();
  await desktop.waitForURL("**/about");
  await desktop.goBack();
  await desktop.waitForURL(`${origin}/`);

  await desktop.evaluate(() => scrollTo(0, 0));
  await desktop.mouse.move(1000, 280, { steps: 10 });
  await desktop.locator(".masterpiece-inspection-light[data-active]").waitFor();
  await desktop.emulateMedia({ reducedMotion: "reduce" });
  await desktop.waitForFunction(() => !document.querySelector(".masterpiece-inspection-light").hasAttribute("data-active"));
  assert.equal(await desktop.locator(".home-hero-line span").evaluate(node => getComputedStyle(node).animationName), "none");
  assert.equal(await story.locator(".manufacturing-stage").first().evaluate(node => getComputedStyle(node, "::before").animationName), "none");
  assert.deepEqual(errors, []);
  await desktop.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await mobile.goto(origin);
  assert.equal(await mobile.locator(".masterpiece-inspection-light").isVisible(), false);
  const mobileStory = mobile.locator(".home-manufacturing-sequence");
  assert.equal(await mobileStory.locator(".manufacturing-story-intro").evaluate(node => getComputedStyle(node).position), "static");
  assert.equal(await mobileStory.locator(".manufacturing-stage").count(), 6);
  for (const image of await mobileStory.locator("img").all()) {
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(node => node.decode());
  }
  await mobileStory.locator(".manufacturing-stage").first().scrollIntoViewIfNeeded();
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth), 390);
  if (output) await mobile.screenshot({ path: join(output, "manufacturing-mobile.png") });
  await mobile.close();

  const preview = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  assert.equal((await preview.goto(`${origin}/preview/interaction-lab`)).status(), 404);
  if (process.env.TEST_DEV_SITE_URL) {
    assert.equal((await preview.goto(`${process.env.TEST_DEV_SITE_URL}/preview/interaction-lab`)).status(), 200);
    assert.match(await preview.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
    await preview.locator(".interaction-perspective").hover();
    await preview.waitForFunction(() => getComputedStyle(document.querySelector(".interaction-perspective .home-photo-frame")).transform !== "none");
    await preview.getByRole("button", { name: "Annotations" }).click();
    assert.equal(await preview.locator(".blueprint-figure").getAttribute("data-stage"), "4");
    await preview.locator(".blueprint-metal").evaluate(node => Promise.all(node.getAnimations().map(animation => animation.finished)));
    for (const image of await preview.locator("main img").all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate(node => node.decode());
    }
    if (output) {
      await preview.evaluate(() => scrollTo(0, 0));
      await preview.screenshot({ path: join(output, "interaction-lab.png"), fullPage: true });
    }
  }
  await preview.close();
  console.log("Motion, navigation history, responsive timeline, reduced-motion cleanup and interaction lab passed.");
} finally {
  await browser.close();
}

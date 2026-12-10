import assert from "node:assert/strict";
import { test } from "node:test";
import { articles, publishedArticles, publishedProjects } from "../src/content/editorial.ts";
import { siteNavigation } from "../src/content/navigation.ts";
import { getQuoteContext, industryRoutes, publicRoutes, quoteHref, serviceRoutes } from "../src/content/routes.ts";
import { quotationSchema } from "../src/lib/quotation.ts";
import { getSearchSettings } from "../src/lib/search-settings.ts";

test("navigation targets published pages and lists all service and industry slugs", () => {
  assert.equal(new Set(publicRoutes).size, 16);
  const groups = Object.fromEntries(siteNavigation.filter(item => item.kind === "group").map(item => [item.id, item]));
  const links = siteNavigation.flatMap(item => item.kind === "group" ? item.links.map(link => link.href) : [item.href]);
  assert.ok(links.every(href => publicRoutes.includes(href.split("#")[0])));
  for (const service of Object.values(serviceRoutes)) {
    assert.ok(groups.services.links.some(link => link.href === service.href));
  }
  for (const industry of industryRoutes) {
    assert.ok(groups.industries.links.some(link => link.href === `/industries/${industry.slug}`));
  }
});

test("quote context uses only known service and application values", () => {
  const href = quoteHref("repair", "mixer-grinder-juicer");
  assert.equal(href, "/request-quote?service=repair&industry=mixer-grinder-juicer");
  const query = Object.fromEntries(new URL(href, "https://example.test").searchParams);
  assert.equal(getQuoteContext(query).industry?.slug, "mixer-grinder-juicer");
  assert.equal(getQuoteContext(query).service, "repair");
  assert.deepEqual(getQuoteContext({ service: ["repair"], industry: "<script>" }), { service: "new", industry: undefined });
  assert.deepEqual(getQuoteContext({ service: "alteration", industry: ["toys"] }), { service: "new", industry: undefined });
});

test("draft or unapproved content stays outside publication", () => {
  assert.equal(articles.length, 10);
  assert.deepEqual(publishedArticles(), []);
  assert.deepEqual(publishedProjects(), []);
  const reviewed = { ...articles[0], status: "published", technicalReview: "approved", body: "Reviewed copy", author: "Test Author", published: "2026-01-01", modified: "2026-01-01" };
  assert.deepEqual(publishedArticles([reviewed]), [reviewed]);
  assert.deepEqual(publishedArticles([{ ...reviewed, body: " " }, { ...reviewed, technicalReview: "pending" }, { ...reviewed, author: "" }, { ...reviewed, modified: "2026-02-31" }]), []);

  const photo = { path: "/approved.webp", alt: "Evidence", permission: "approved" };
  const project = { status: "published", customerAuthorization: "approved", summary: "Summary", outcome: "Outcome", photos: [photo] };
  assert.deepEqual(publishedProjects([project]), [project]);
  assert.deepEqual(publishedProjects([
    { ...project, status: "draft" },
    { ...project, customerAuthorization: "pending" },
    { ...project, photos: [] },
    { ...project, comparison: { before: photo, after: { ...photo, permission: "pending" } } },
  ]), []);
});

test("search indexing requires an opted-in HTTPS origin", () => {
  assert.deepEqual(getSearchSettings("", "true"), { origin: undefined, indexable: false });
  assert.deepEqual(getSearchSettings("https://example.test/", "false"), { origin: "https://example.test", indexable: false });
  assert.deepEqual(getSearchSettings("https://example.test", "true"), { origin: "https://example.test", indexable: true });
  for (const invalid of ["http://example.test", "https://example.test/preview", "https://user@example.test", "https://example.test?a=1", "https://example.test/#nav"]) {
    assert.deepEqual(getSearchSettings(invalid, "true"), { origin: undefined, indexable: false });
  }
});

test("quotation validates the common fields and requirements specific to each service", () => {
  const common = { name: "Trial Visitor", phone: "+91 00000 00000", component: "Lid housing" };
  const validNew = { ...common, service: "new", requirements: "Check the fit of the mating parts." };
  const validRepair = { ...common, service: "repair", damage: "Flash appears along the mating edge.", urgency: "soon" };
  assert.equal(quotationSchema.safeParse(validNew).success, true);
  assert.equal(quotationSchema.safeParse({ ...validRepair, email: "" }).success, true);
  assert.equal(quotationSchema.safeParse({ ...validNew, phone: "1 2 3", email: "wrong" }).success, false);
  assert.equal(quotationSchema.safeParse({ ...validNew, requirements: "          " }).success, false);
  const { error } = quotationSchema.safeParse({ ...common, service: "repair", requirements: "" });
  assert.deepEqual(error.issues.map(issue => issue.path[0]), ["damage", "urgency"]);
});

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { EnquiryError, safeEnquiryError } from "../src/server/enquiries/errors.ts";
import { canTransitionEnquiry, enquiryFingerprint, enquiryReference, replayDecision } from "../src/server/enquiries/policy.ts";
import { checkEnquiryRequest, maxEnquiryBytes, readEnquiryJson } from "../src/server/enquiries/request.ts";
import { enquirySchema, normalizeEnquiryPhone } from "../src/server/enquiries/validation.ts";

const common = { customer: { name: "Sample Visitor", phone: "+1 202-555-0101" }, component: "Housing" };
const manufacturing = { ...common, service: "new", requirements: "Assess the part fit and release." };

test("manufacturing scopes accept supported optional fields and reject unknown or repair fields", () => {
  const valid = enquirySchema.parse({
    ...manufacturing,
    industry: "mixer-grinder-juicer",
    manufacturing: { volume: "Small first run", material: " P20 " },
  });
  assert.equal(valid.manufacturing.material, "P20");
  assert.equal(valid.customer.phone, "+12025550101");
  for (const input of [
    { ...manufacturing, requirements: " " },
    { ...manufacturing, status: "ACCEPTED" },
    { ...manufacturing, customer: { ...common.customer, email: "wrong address" } },
    { ...manufacturing, repair: { damage: "Mould wear" } },
    { ...manufacturing, industry: "not-a-public-slug" },
    { ...manufacturing, sourcePage: "https://example.test/elsewhere" },
  ]) assert.equal(enquirySchema.safeParse(input).success, false);
});

test("repair scopes require an issue and urgency and preserve distinct dimensions and weight", () => {
  const repair = { ...common, service: "repair", repair: { damage: "Flash near the parting line.", urgency: "soon", dimensions: "20 × 30 cm", weight: "28 kg" } };
  const valid = enquirySchema.parse(repair);
  assert.equal(valid.repair.dimensions, "20 × 30 cm");
  assert.equal(valid.repair.weight, "28 kg");
  for (const input of [
    { ...repair, repair: { ...repair.repair, urgency: "" } },
    { ...repair, repair: { ...repair.repair, damage: " " } },
    { ...repair, service: "unknown" },
    { ...repair, requirements: "\u0000".repeat(20) },
  ]) assert.equal(enquirySchema.safeParse(input).success, false);
});

test("phone numbers normalize with India as the default region", () => {
  assert.equal(normalizeEnquiryPhone("011 2345 6789"), "+911123456789");
  assert.equal(normalizeEnquiryPhone("+1 (202) 555-0101"), "+12025550101");
  assert.equal(normalizeEnquiryPhone("invalid 202-555-0101"), undefined);
  assert.equal(normalizeEnquiryPhone("0000000000"), undefined);
});

test("references are random readable codes and status rules protect terminal states", () => {
  const references = new Set(Array.from({ length: 50 }, enquiryReference));
  assert.equal(references.size, 50);
  for (const reference of references) assert.match(reference, /^TMS-(?:[A-F0-9]{4}-){3}[A-F0-9]{4}$/);
  assert.ok(canTransitionEnquiry("NEW", "UNDER_REVIEW"));
  assert.ok(canTransitionEnquiry("QUOTATION_SENT", "ACCEPTED"));
  assert.ok(!canTransitionEnquiry("NEW", "CONVERTED"));
  assert.ok(!canTransitionEnquiry("CONVERTED", "NEW"));
  assert.ok(!canTransitionEnquiry("NEW", "NEW"));
});

test("idempotency fingerprints normalize phone and whitespace and distinguish altered scope", () => {
  const first = enquiryFingerprint(enquirySchema.parse(manufacturing));
  const reordered = { requirements: ` ${manufacturing.requirements} `, service: "new", component: common.component,
    customer: { phone: "+12025550101", name: common.customer.name } };
  assert.equal(enquiryFingerprint(enquirySchema.parse(reordered)), first);
  const changed = enquiryFingerprint(enquirySchema.parse({ ...manufacturing, component: "Different housing" }));
  assert.notEqual(changed, first);
  const now = new Date(0);
  assert.equal(replayDecision({ fingerprint: first, expiresAt: new Date(1) }, first, now), "replay");
  assert.equal(replayDecision({ fingerprint: first, expiresAt: new Date(1) }, changed, now), "conflict");
  assert.equal(replayDecision({ fingerprint: first, expiresAt: now }, first, now), "expired");
});

test("API error mapping hides database internals", () => {
  const unknown = safeEnquiryError(new Error("confidential details"));
  assert.equal(unknown.status, 500);
  assert.doesNotMatch(unknown.message, /confidential/);
  assert.equal(safeEnquiryError({ code: "P2024" }).status, 503);
  assert.equal(safeEnquiryError({ code: "P2010", meta: { driverAdapterError: { cause: { kind: "DatabaseNotReachable" } } } }).status, 503);
  assert.equal(safeEnquiryError({ code: "P2010", meta: { driverAdapterError: { cause: { kind: "postgres" } } } }).status, 500);
  const validation = new EnquiryError("INVALID_FIELDS", { component: "Required" });
  assert.equal(safeEnquiryError(validation), validation);
});

test("request checks reject foreign origins, unsupported media and invalid idempotency keys", () => {
  const origin = "http://127.0.0.1:3001";
  const key = randomUUID();
  const request = (headers) => new Request(`${origin}/api/v1/enquiries`, {
    method: "POST", headers: { Origin: origin, "Content-Type": "application/json", "Idempotency-Key": key, ...headers },
  });
  assert.equal(checkEnquiryRequest(request({})), key);
  const proxiedLocal = new Request("http://localhost:3001/api/v1/enquiries", {
    method: "POST", headers: { Origin: origin, Host: "127.0.0.1:3001", "Content-Type": "application/json", "Idempotency-Key": key },
  });
  assert.equal(checkEnquiryRequest(proxiedLocal), key);
  assert.throws(() => checkEnquiryRequest(request({ Origin: "https://example.test" })), { status: 403 });
  assert.throws(() => checkEnquiryRequest(request({ "Sec-Fetch-Site": "cross-site" })), { status: 403 });
  assert.throws(() => checkEnquiryRequest(request({ "Content-Type": "text/plain" })), { status: 415 });
  assert.throws(() => checkEnquiryRequest(request({ "Idempotency-Key": "invalid" })), { status: 400 });
});

test("Codespaces accepts its forwarded origin and respects an explicit allowlist", () => {
  const settings = {
    CODESPACES: "true",
    PORT: "3000",
    CODESPACE_NAME: "test-workspace",
    GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: "app.github.dev",
    ENQUIRY_ALLOWED_ORIGINS: "",
  };
  const previous = Object.fromEntries(Object.keys(settings).map(name => [name, process.env[name]]));
  Object.assign(process.env, settings);
  try {
    const key = randomUUID();
    const origin = "https://test-workspace-3000.app.github.dev";
    const request = (origin, site = "same-origin", referer = undefined) => new Request("http://localhost:8080/api/v1/enquiries", {
      method: "POST",
      headers: {
        ...(origin === undefined ? {} : { Origin: origin }),
        ...(referer === undefined ? {} : { Referer: referer }),
        "Sec-Fetch-Site": site, "Content-Type": "application/json", "Idempotency-Key": key,
      },
    });
    assert.equal(checkEnquiryRequest(request(origin)), key);
    assert.equal(checkEnquiryRequest(request(undefined, "same-origin", `${origin}/request-quote`)), key);
    assert.throws(() => checkEnquiryRequest(request(undefined, "same-origin", "https://another-workspace-3000.app.github.dev/request-quote")), { status: 403 });
    assert.throws(() => checkEnquiryRequest(request(undefined, "cross-site", `${origin}/request-quote`)), { status: 403 });
    assert.throws(() => checkEnquiryRequest(request("null", "same-origin", `${origin}/request-quote`)), { status: 403 });
    assert.throws(() => checkEnquiryRequest(request("https://other.example.test", "same-origin", `${origin}/request-quote`)), { status: 403 });
    assert.throws(() => checkEnquiryRequest(request("https://another-workspace-3000.app.github.dev")), { status: 403 });
    assert.throws(() => checkEnquiryRequest(request(origin, "same-site")), { status: 403 });
    const rewritten = (site = "same-origin", host = "localhost:3000", origin = "http://localhost:3000") =>
      new Request("https://0.0.0.0:3000/api/v1/enquiries", {
        method: "POST",
        headers: { Host: host, Origin: origin, "Sec-Fetch-Site": site, "Content-Type": "application/json", "Idempotency-Key": key },
      });
    process.env.ENQUIRY_ALLOWED_ORIGINS = origin;
    assert.equal(checkEnquiryRequest(rewritten()), key);
    assert.throws(() => checkEnquiryRequest(rewritten("same-site")), { status: 403 });
    assert.throws(() => checkEnquiryRequest(rewritten("none")), { status: 403 });
    assert.throws(() => checkEnquiryRequest(rewritten("same-origin", "other.example.test")), { status: 403 });
    assert.throws(() => checkEnquiryRequest(rewritten("same-origin", "localhost:3000", "http://localhost:3001")), { status: 403 });
    process.env.ENQUIRY_ALLOWED_ORIGINS = "https://example.test";
    assert.throws(() => checkEnquiryRequest(rewritten()), { status: 403 });
    assert.throws(() => checkEnquiryRequest(request(origin)), { status: 403 });
    assert.equal(checkEnquiryRequest(request("https://example.test")), key);
  } finally {
    for (const [name, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
});

test("Vercel accepts the current deployment and its environment alias", () => {
  const settings = {
    VERCEL: "1",
    VERCEL_ENV: "preview",
    VERCEL_URL: "tms-deployment.vercel.app",
    VERCEL_BRANCH_URL: "tms-branch.vercel.app",
    VERCEL_PROJECT_PRODUCTION_URL: "tms.example.com",
    ENQUIRY_ALLOWED_ORIGINS: "",
  };
  const previous = Object.fromEntries(Object.keys(settings).map(name => [name, process.env[name]]));
  Object.assign(process.env, settings);
  try {
    const key = randomUUID();
    const request = (host) => new Request("http://localhost:3000/api/v1/enquiries", {
      method: "POST",
      headers: { Origin: `https://${host}`, "Sec-Fetch-Site": "same-origin", "Content-Type": "application/json", "Idempotency-Key": key },
    });
    assert.equal(checkEnquiryRequest(request(settings.VERCEL_URL)), key);
    assert.equal(checkEnquiryRequest(request(settings.VERCEL_BRANCH_URL)), key);
    assert.throws(() => checkEnquiryRequest(request("other.vercel.app")), { status: 403 });
    assert.throws(() => checkEnquiryRequest(request(settings.VERCEL_PROJECT_PRODUCTION_URL)), { status: 403 });
    process.env.VERCEL_ENV = "production";
    assert.equal(checkEnquiryRequest(request(settings.VERCEL_PROJECT_PRODUCTION_URL)), key);
    assert.throws(() => checkEnquiryRequest(request(settings.VERCEL_BRANCH_URL)), { status: 403 });
  } finally {
    for (const [name, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
});

test("JSON body size is enforced for both declared and streamed bodies", async () => {
  const url = "http://127.0.0.1:3001/api/v1/enquiries";
  await assert.rejects(() => readEnquiryJson(new Request(url, {
    method: "POST", headers: { "Content-Length": String(maxEnquiryBytes + 1) }, body: "{}",
  })), { status: 413 });
  const stream = new ReadableStream({ start(controller) {
    controller.enqueue(new Uint8Array(maxEnquiryBytes));
    controller.enqueue(new Uint8Array(1));
    controller.close();
  } });
  await assert.rejects(() => readEnquiryJson(new Request(url, { method: "POST", body: stream, duplex: "half" })), { status: 413 });
  await assert.rejects(() => readEnquiryJson(new Request(url, { method: "POST", body: "{" })), { status: 400 });
  assert.deepEqual(await readEnquiryJson(new Request(url, { method: "POST", body: "{}" })), {});
});

test("configured production canonical origin is accepted independently of the indexing flag", () => {
  const keys = ["SITE_URL", "ENQUIRY_ALLOWED_ORIGINS", "CODESPACES", "VERCEL_ENV", "VERCEL_TARGET_ENV", "NODE_ENV"];
  const previous = new Map(keys.map(name => [name, process.env[name]]));
  const canonical = "https://tooling.example";
  const key = randomUUID();
  try {
    for (const name of keys) delete process.env[name];
    process.env.SITE_URL = canonical;
    process.env.NODE_ENV = "production";
    const browserRequest = new Request("https://127.0.0.1:3000/api/v1/enquiries", {
      method: "POST", headers: { Origin: canonical, "Content-Type": "application/json", "Idempotency-Key": key },
    });
    assert.equal(checkEnquiryRequest(browserRequest), key);
    const unconfiguredOrigin = new Request("http://127.0.0.1:3000/api/v1/enquiries", {
      method: "POST", headers: { Origin: "https://other.example", "Content-Type": "application/json", "Idempotency-Key": key },
    });
    assert.throws(() => checkEnquiryRequest(unconfiguredOrigin), { status: 403 });
  } finally {
    for (const [name, value] of previous) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
});

test("a stalled body times out and releases its reader", async () => {
  let cancelled = false;
  const body = new ReadableStream({ cancel() { cancelled = true; } });
  const request = new Request("http://127.0.0.1/api/v1/enquiries", { method: "POST", body, duplex: "half" });
  await assert.rejects(readEnquiryJson(request, 20), { status: 408 });
  assert.equal(cancelled, true);
  assert.equal(request.body.locked, false);
});

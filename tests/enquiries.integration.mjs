import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import { digest } from "../src/server/enquiries/policy.ts";
import { enquirySchemaReady } from "../src/server/database/readiness.ts";
import { processEnquiryOutbox } from "../src/server/notifications/outbox.ts";
import { developmentNotificationProvider } from "../src/server/notifications/provider.ts";
import { fixture, isolatedEnquiryDatabase, postEnquiry } from "./enquiry-fixtures.mjs";

const db = isolatedEnquiryDatabase();
after(() => db.$disconnect());

async function accept(input, key) {
  const response = await postEnquiry(input, key);
  const body = await response.json();
  assert.equal(response.status, 201, JSON.stringify(body));
  assert.deepEqual(Object.keys(body).sort(), ["message", "reference", "success"]);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.ok(response.headers.get("x-request-id"));
  return body.reference;
}

async function readEnquiry(reference) {
  return db.enquiry.findUniqueOrThrow({
    where: { reference },
    include: { customer: true, manufacturing: true, repair: true, history: true, idempotency: true, notifications: true },
  });
}

test("readiness detects a dropped customers table and its cascading foreign-key removal", async () => {
  assert.equal(await enquirySchemaReady(db), true);
  const rollback = new Error("Roll back isolated schema fault");
  await assert.rejects(db.$transaction(async transaction => {
    await transaction.$executeRaw`DROP TABLE "tms_enquiries"."customers" CASCADE`;
    assert.equal(await enquirySchemaReady(transaction), false);
    assert.ok(Number.isInteger(await transaction.enquiry.count()));
    throw rollback;
  }), error => error === rollback);
  assert.equal(await enquirySchemaReady(db), true);
});

test("manufacturing persists a private customer, details, history, idempotency and notification", async () => {
  const input = fixture();
  const key = randomUUID();
  const reference = await accept(input, key);
  const record = await readEnquiry(reference);
  assert.equal(record.service, "NEW_MOULD_MANUFACTURING");
  assert.equal(record.industry, "mixer-grinder-juicer");
  assert.equal(record.customer.phone, "+12025550101");
  assert.equal(record.customer.email, input.customer.email);
  assert.equal(record.manufacturing.preferredMaterial, "P20");
  assert.equal(record.manufacturing.cavityRequirement, "One cavity");
  assert.equal(record.repair, null);
  assert.deepEqual(record.history.map(({ previousStatus, newStatus, actor }) => [previousStatus, newStatus, actor]),
    [[null, "NEW", "public-enquiry"]]);
  assert.equal(record.idempotency.keyDigest, digest(key));
  assert.equal(record.notifications[0].status, "PENDING");
});

test("repair stores the correct requirements and shared phone numbers never merge customers", async () => {
  const input = fixture("repair");
  const first = await readEnquiry(await accept(input));
  const second = await readEnquiry(await accept(input));
  assert.equal(first.service, "MOULD_REPAIR");
  assert.equal(first.urgency, "PRODUCTION_STOPPED");
  assert.equal(first.manufacturing, null);
  assert.equal(first.repair.mouldDimensions, "20 × 30 cm");
  assert.equal(first.repair.approximateMouldWeight, "28 kg");
  assert.notEqual(first.customerId, second.customerId);
  assert.notEqual(first.reference, second.reference);
});

test("simultaneous requests with one key produce one enquiry and one safe replay", async () => {
  const key = randomUUID();
  const input = fixture("repair");
  const results = await Promise.all([postEnquiry(input, key), postEnquiry(input, key), postEnquiry(input, key)]);
  const bodies = await Promise.all(results.map(response => response.json()));
  assert.deepEqual(results.map(response => response.status).sort(), [200, 200, 201], JSON.stringify(bodies));
  assert.equal(new Set(bodies.map(body => body.reference)).size, 1);
  assert.equal(await db.customer.count({ where: { fullName: input.customer.name } }), 1);
  const sequential = await postEnquiry(input, key);
  assert.equal(sequential.status, 200);
  assert.equal((await sequential.json()).reference, bodies[0].reference);
  const conflict = await postEnquiry({ ...input, component: "Changed component" }, key);
  assert.equal(conflict.status, 409);
  assert.equal((await conflict.json()).error.code, "IDEMPOTENCY_CONFLICT");
  await db.idempotencyRecord.update({ where: { keyDigest: digest(key) }, data: { expiresAt: new Date() } });
  const expired = await postEnquiry(input, key);
  assert.equal(expired.status, 409);
  assert.equal((await expired.json()).error.code, "IDEMPOTENCY_EXPIRED");
  assert.equal(await db.customer.count({ where: { fullName: input.customer.name } }), 1);
});

test("origin controls, honeypot, unknown fields and size limits reject unsafe requests without saving", async () => {
  const input = fixture();
  const results = await Promise.all([
    postEnquiry(input, undefined, { Origin: "https://example.test" }),
    postEnquiry({ ...input, contactWebsite: "example.test" }),
    postEnquiry({ ...input, status: "ACCEPTED" }),
    postEnquiry({ ...input, requirements: "x".repeat(13000) }),
  ]);
  assert.deepEqual(results.map(response => response.status), [403, 422, 422, 413]);
  assert.equal(await db.customer.count({ where: { fullName: input.customer.name } }), 0);
});

test("an outbox insert failure rolls back every write and the same request can be retried", async () => {
  const input = fixture();
  const key = randomUUID();
  // The test database guard runs before this fault injection.
  await db.$executeRawUnsafe(`
    CREATE FUNCTION "tms_enquiries".test_reject_outbox() RETURNS trigger
    LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'test outbox fault'; END $$`);
  try {
    await db.$executeRawUnsafe(`
      CREATE TRIGGER test_outbox_failure BEFORE INSERT ON "tms_enquiries"."notification_outbox"
      FOR EACH ROW EXECUTE FUNCTION "tms_enquiries".test_reject_outbox()`);
    try {
      const response = await postEnquiry(input, key);
      assert.equal(response.status, 500);
      assert.doesNotMatch(JSON.stringify(await response.json()), /test outbox fault/);
      assert.equal(await db.customer.count({ where: { fullName: input.customer.name } }), 0);
      assert.equal(await db.idempotencyRecord.count({ where: { keyDigest: digest(key) } }), 0);
    } finally {
      await db.$executeRawUnsafe('DROP TRIGGER test_outbox_failure ON "tms_enquiries"."notification_outbox"');
    }
  } finally {
    await db.$executeRawUnsafe('DROP FUNCTION "tms_enquiries".test_reject_outbox()');
  }
  await accept(input, key);
});

test("failed notifications stay retryable, concurrent workers claim once, and the enquiry remains saved", async () => {
  const reference = await accept(fixture());
  const record = await readEnquiry(reference);
  const item = record.notifications[0];
  // Give this fixture priority in a run that may already have pending synthetic enquiries.
  await db.notificationOutbox.update({ where: { id: item.id }, data: { nextAttemptAt: new Date(0) } });
  let targetAttempts = 0;
  const provider = { async deliver(notification) {
    if (notification.id === item.id) {
      targetAttempts++;
      throw new Error("test provider fault");
    }
    return { status: "SIMULATED" };
  } };
  await Promise.all([processEnquiryOutbox(db, provider), processEnquiryOutbox(db, provider)]);
  assert.equal(targetAttempts, 1);
  const failedDelivery = await db.notificationOutbox.findUniqueOrThrow({ where: { id: item.id } });
  assert.equal(failedDelivery.status, "RETRY");
  assert.equal(failedDelivery.attemptCount, 1);
  assert.equal(failedDelivery.lastError, "provider_unavailable");
  assert.equal((await readEnquiry(reference)).id, record.id);
  await processEnquiryOutbox(db, developmentNotificationProvider, failedDelivery.nextAttemptAt);
  const delivered = await db.notificationOutbox.findUniqueOrThrow({ where: { id: item.id } });
  assert.equal(delivered.status, "SIMULATED");
  assert.equal(delivered.attemptCount, 2);
});

test("PostgreSQL rate limiting applies across concurrent requests", async () => {
  // Seed the global bucket almost full rather than creating an unnecessary batch of enquiries.
  const time = Date.now();
  if (time % 60000 > 59000) await new Promise(resolve => setTimeout(resolve, 1100));
  const windowStart = new Date(Math.floor(Date.now() / 60000) * 60000);
  await db.enquiryRateWindow.upsert({
    where: { bucket_windowStart: { bucket: "global", windowStart } },
    create: { bucket: "global", windowStart, requests: 119 },
    update: { requests: 119 },
  });
  try {
    const responses = await Promise.all([postEnquiry(fixture()), postEnquiry(fixture())]);
    assert.deepEqual(responses.map(response => response.status).sort(), [201, 429]);
    assert.ok(Number(responses.find(response => response.status === 429).headers.get("retry-after")) > 0);
  } finally {
    await db.enquiryRateWindow.deleteMany({ where: { bucket: "global", windowStart } });
  }
});

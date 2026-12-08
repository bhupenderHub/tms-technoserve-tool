import { createEnquiryClient } from "../src/server/database/create-client.ts";
import { loadEnquiryEnv } from "../src/server/database/connection.ts";
import { enquiryDatabaseUrl } from "../src/server/database/connection.ts";
import { processEnquiryOutbox } from "../src/server/notifications/outbox.ts";
import { configuredNotificationProvider } from "../src/server/notifications/provider.ts";

loadEnquiryEnv();
const database = enquiryDatabaseUrl();
const provider = configuredNotificationProvider();

async function run() {
  if (!database || !provider) {
    console.info(JSON.stringify({ event: "enquiry_outbox", category: "configuration_missing" }));
    process.exitCode = 1;
    return;
  }
  if (process.env.ENQUIRY_NOTIFICATION_MODE === "development" && !["localhost", "127.0.0.1", "[::1]"].includes(database.hostname)) {
    console.error(JSON.stringify({ event: "enquiry_outbox", category: "development_requires_local_database" }));
    process.exitCode = 1;
    return;
  }
  const db = createEnquiryClient(database);
  try {
    const outcomes = await processEnquiryOutbox(db, provider);
    const cutoff = new Date(Date.now() - 24 * 60 * 60_000);
    await db.enquiryRateWindow.deleteMany({ where: { windowStart: { lt: cutoff } } });
    console.info(JSON.stringify({ event: "enquiry_outbox", ...outcomes }));
  } finally {
    await db.$disconnect();
  }
}

run().catch(() => {
  console.error(JSON.stringify({ event: "enquiry_outbox", category: "worker_failure" }));
  process.exitCode = 1;
});

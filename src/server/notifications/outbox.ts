import type { Prisma, PrismaClient } from "../../generated/prisma/client.ts";

type Notification = { id: string; reference: string };
export type DeliveryResult = { status: "SENT" | "SIMULATED" } | { status: "RETRY"; category: "provider_unavailable" | "provider_rejected" };
export type NotificationProvider = { deliver(notification: Notification): Promise<DeliveryResult> };

const maxAttempts = 5;
const leaseMs = 5 * 60_000;

export async function processEnquiryOutbox(db: PrismaClient, provider: NotificationProvider, now = new Date()) {
  const due: Prisma.NotificationOutboxWhereInput = {
    status: { in: ["PENDING", "RETRY", "PROCESSING"] },
    nextAttemptAt: { lte: now },
  };
  const batch = await db.notificationOutbox.findMany({
    where: due, orderBy: { nextAttemptAt: "asc" }, take: 20,
    select: { id: true, attemptCount: true, enquiry: { select: { reference: true } } },
  });
  const outcomes = { sent: 0, simulated: 0, retry: 0, failed: 0 };

  for (const item of batch) {
    const where = { ...due, id: item.id, attemptCount: item.attemptCount };
    if (item.attemptCount >= maxAttempts) {
      const { count } = await db.notificationOutbox.updateMany({
        where, data: { status: "FAILED", lastError: "lease_expired" },
      });
      outcomes.failed += count;
      continue;
    }
    const { count } = await db.notificationOutbox.updateMany({
      where, data: { status: "PROCESSING", attemptCount: { increment: 1 }, nextAttemptAt: new Date(now.valueOf() + leaseMs) },
    });
    if (!count) continue;

    let delivery: DeliveryResult;
    try {
      delivery = await provider.deliver({ id: item.id, reference: item.enquiry.reference });
    } catch {
      delivery = { status: "RETRY", category: "provider_unavailable" };
    }
    const attempt = item.attemptCount + 1;
    const status = delivery.status === "RETRY" && attempt >= maxAttempts ? "FAILED" : delivery.status;
    const nextAttemptAt = status === "RETRY" ? new Date(now.valueOf() + 60_000 * 2 ** (attempt - 1)) : now;
    const result = await db.notificationOutbox.updateMany({
      where: { id: item.id, status: "PROCESSING", attemptCount: attempt },
      data: { status, nextAttemptAt, lastError: delivery.status === "RETRY" ? delivery.category : null },
    });
    if (status === "SENT") outcomes.sent += result.count;
    if (status === "SIMULATED") outcomes.simulated += result.count;
    if (status === "RETRY") outcomes.retry += result.count;
    if (status === "FAILED") outcomes.failed += result.count;
  }
  return outcomes;
}

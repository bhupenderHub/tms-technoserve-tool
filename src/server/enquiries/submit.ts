import { databaseErrorCode, EnquiryError } from "./errors.ts";
import { digest, enquiryFingerprint, enquiryReference, idempotencyLifetimeMs, replayDecision } from "./policy.ts";
import { createStoredEnquiry, findStoredEnquiry } from "./repository.ts";
import type { ValidEnquiry } from "./validation.ts";

function replay(record: NonNullable<Awaited<ReturnType<typeof findStoredEnquiry>>>, fingerprint: string) {
  const result = replayDecision(record, fingerprint, new Date());
  if (result === "conflict") throw new EnquiryError("IDEMPOTENCY_CONFLICT");
  if (result === "expired") throw new EnquiryError("IDEMPOTENCY_EXPIRED");
  return { reference: record.enquiry.reference, created: false };
}

export async function submitEnquiry(input: ValidEnquiry, key: string) {
  const keyDigest = digest(key);
  const fingerprint = enquiryFingerprint(input);
  const existing = await findStoredEnquiry(keyDigest);
  if (existing) return replay(existing, fingerprint);

  const expiresAt = new Date(Date.now() + idempotencyLifetimeMs);
  for (let attempt = 1; ; attempt++) {
    try {
      const enquiry = await createStoredEnquiry(input, enquiryReference(), { keyDigest, fingerprint, expiresAt });
      return { reference: enquiry.reference, created: true };
    } catch (error) {
      if (databaseErrorCode(error) !== "P2002") throw error;
      // PostgreSQL waits for the competing transaction before reporting this unique violation.
      const winner = await findStoredEnquiry(keyDigest);
      if (winner) return replay(winner, fingerprint);
      const target = error && typeof error === "object" && "meta" in error ? error.meta : undefined;
      const referenceCollision = target && typeof target === "object" && "target" in target
        && Array.isArray(target.target) && target.target.includes("reference");
      if (!referenceCollision || attempt === 3) throw error;
    }
  }
}

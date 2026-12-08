import { createHash, randomBytes } from "node:crypto";
import type { EnquiryStatus } from "../../generated/prisma/client.ts";
import type { ValidEnquiry } from "./validation.ts";

const transitions: Record<EnquiryStatus, readonly EnquiryStatus[]> = {
  NEW: ["CONTACTED", "UNDER_REVIEW", "ON_HOLD", "REJECTED", "CANCELLED"],
  CONTACTED: ["UNDER_REVIEW", "QUALIFIED", "ON_HOLD", "REJECTED", "CANCELLED"],
  UNDER_REVIEW: ["CONTACTED", "QUALIFIED", "ON_HOLD", "REJECTED", "CANCELLED"],
  QUALIFIED: ["UNDER_REVIEW", "QUOTATION_SENT", "ON_HOLD", "REJECTED", "CANCELLED"],
  QUOTATION_SENT: ["ACCEPTED", "UNDER_REVIEW", "ON_HOLD", "REJECTED", "CANCELLED"],
  ACCEPTED: ["CONVERTED", "ON_HOLD", "CANCELLED"],
  ON_HOLD: ["CONTACTED", "UNDER_REVIEW", "CANCELLED"],
  CONVERTED: [],
  REJECTED: [],
  CANCELLED: [],
};

export function canTransitionEnquiry(from: EnquiryStatus, to: EnquiryStatus) {
  return transitions[from].includes(to);
}

export function enquiryReference() {
  const groups = randomBytes(8).toString("hex").toUpperCase().match(/.{4}/g)!;
  return `TMS-${groups.join("-")}`;
}

export const idempotencyLifetimeMs = 24 * 60 * 60 * 1000;

export function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function enquiryFingerprint(input: ValidEnquiry) {
  const normalized = { ...input, contactWebsite: undefined };
  return digest(`tms-enquiry-v1:${JSON.stringify(normalized)}`);
}

export function replayDecision(record: { fingerprint: string; expiresAt: Date }, fingerprint: string, now: Date) {
  if (record.fingerprint !== fingerprint) return "conflict";
  return record.expiresAt <= now ? "expired" : "replay";
}

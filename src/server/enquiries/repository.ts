import "server-only";
import type { Prisma } from "../../generated/prisma/client.ts";
import { enquiryDatabase } from "../database/client.ts";
import type { ValidEnquiry } from "./validation.ts";

const urgency = {
  planning: "PLANNING",
  soon: "NEEDED_SOON",
  "production-stopped": "PRODUCTION_STOPPED",
} as const;

export function findStoredEnquiry(keyDigest: string) {
  return enquiryDatabase().idempotencyRecord.findUnique({
    where: { keyDigest },
    select: { fingerprint: true, expiresAt: true, enquiry: { select: { reference: true } } },
  });
}

export function createStoredEnquiry(
  input: ValidEnquiry,
  reference: string,
  idempotency: { keyDigest: string; fingerprint: string; expiresAt: Date },
) {
  const specific: Pick<Prisma.EnquiryCreateInput, "requirementDescription" | "service" | "timeline" | "urgency" | "manufacturing" | "repair"> =
    input.service === "new" ? {
      service: "NEW_MOULD_MANUFACTURING",
      requirementDescription: input.requirements,
      timeline: input.timeline,
      manufacturing: { create: {
        expectedProductionVolume: input.manufacturing?.volume,
        preferredMaterial: input.manufacturing?.material,
        componentDimensions: input.manufacturing?.componentDimensions,
        cavityRequirement: input.manufacturing?.cavityRequirement,
        additionalRequirements: input.manufacturing?.additionalRequirements,
      } },
    } : {
      service: "MOULD_REPAIR",
      requirementDescription: input.repair.damage,
      urgency: urgency[input.repair.urgency],
      repair: { create: {
        existingMouldIssue: input.repair.damage,
        mouldDimensions: input.repair.dimensions,
        approximateMouldWeight: input.repair.weight,
        productionImpact: input.repair.productionImpact,
        additionalRepairDetails: input.repair.additionalDetails,
      } },
    };

  return enquiryDatabase().$transaction(tx => tx.enquiry.create({
    data: {
      ...specific,
      reference,
      component: input.component,
      industry: input.industry,
      sourcePage: input.sourcePage,
      customer: { create: {
        fullName: input.customer.name,
        phone: input.customer.phone,
        email: input.customer.email,
        company: input.customer.company,
      } },
      history: { create: { newStatus: "NEW", actor: "public-enquiry" } },
      notifications: { create: { type: "ENQUIRY_RECEIVED" } },
      idempotency: { create: idempotency },
    },
    select: { reference: true },
  }));
}

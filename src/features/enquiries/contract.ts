import type { IndustrySlug } from "../../content/routes.ts";

export const enquiryEndpoint = "/api/v1/enquiries";
export const repairUrgencies = [
  { value: "planning", label: "Planning an assessment" },
  { value: "soon", label: "Needed soon" },
  { value: "production-stopped", label: "Production stopped" },
] as const;

export type RepairUrgency = (typeof repairUrgencies)[number]["value"];

type EnquiryRequestBase = {
  customer: { name: string; phone: string; email?: string; company?: string };
  component: string;
  industry?: IndustrySlug;
  sourcePage?: string;
  contactWebsite?: string;
};

export type EnquiryRequest = EnquiryRequestBase & (
  | { service: "new"; requirements: string; timeline?: string; manufacturing?: {
      volume?: string; material?: string; componentDimensions?: string; cavityRequirement?: string; additionalRequirements?: string;
    } }
  | { service: "repair"; repair: {
      damage: string; urgency: RepairUrgency; dimensions?: string; weight?: string; productionImpact?: string; additionalDetails?: string;
    } }
);

export type EnquiryResponse =
  | { success: true; reference: string; message: string }
  | { success: false; error: { code: string; message: string; fields?: Record<string, string> }; requestId: string };

import { z } from "zod";
import { isQuotePhone } from "./quote-phone.ts";

// Client validation must work under the production policy without dynamic JavaScript compilation.
z.config({ jitless: true });

export const quotationSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100),
  phone: z.string().trim().max(24).refine(isQuotePhone, "Enter a phone number with 7 to 15 digits. You can include a country code."),
  service: z.enum(["new", "repair"]),
  component: z.string().trim().min(2, "Enter the component or mould name.").max(120),
  requirements: z.string().trim().max(2000).optional(),
  damage: z.string().trim().max(2000).optional(),
  email: z.string().trim().max(160).refine(value => value === "" || z.email().safeParse(value).success, "Enter a valid email address.").optional(),
  company: z.string().trim().max(120).optional(),
  volume: z.string().trim().max(120).optional(),
  material: z.string().trim().max(120).optional(),
  timeline: z.string().trim().max(120).optional(),
  dimensions: z.string().trim().max(120).optional(),
  weight: z.string().trim().max(120).optional(),
  contactWebsite: z.string().max(120).optional(),
  urgency: z.enum(["", "planning", "soon", "production-stopped"]).optional(),
}).superRefine((value, context) => {
  if (value.service === "new" && (value.requirements?.length ?? 0) < 10) {
    context.addIssue({ code: "custom", path: ["requirements"], message: "Describe your tooling requirements in at least 10 characters." });
  }
  if (value.service === "repair") {
    if ((value.damage?.length ?? 0) < 10) {
      context.addIssue({ code: "custom", path: ["damage"], message: "Describe the damage or production issue in at least 10 characters." });
    }
    if (!value.urgency) {
      context.addIssue({ code: "custom", path: ["urgency"], message: "Choose the urgency of the repair." });
    }
  }
});

export type QuotationFields = z.input<typeof quotationSchema>;

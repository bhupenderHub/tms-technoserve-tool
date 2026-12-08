import { parsePhoneNumberFromString } from "libphonenumber-js/min";
import { z } from "zod";
import { industryRoutes, publicRoutes } from "../../content/routes.ts";

export function normalizeEnquiryPhone(value: string) {
  const phone = parsePhoneNumberFromString(value, { defaultCountry: "IN", extract: false });
  return phone?.isValid() ? phone.number : undefined;
}

const requiredText = (min: number, max: number, message: string) =>
  z.string().trim().min(min, message).max(max).refine(value => !value.includes("\0"), "Remove unsupported characters.");
const optionalText = (max: number) => requiredText(0, max, "").optional().transform(value => value || undefined);
const phoneMessage = "Enter a valid phone number. Include the country code for numbers outside India.";
const customer = z.strictObject({
  name: requiredText(2, 100, "Enter your name."),
  phone: requiredText(7, 24, phoneMessage).transform((value, context) => {
    const normalized = normalizeEnquiryPhone(value);
    if (normalized) return normalized;
    context.addIssue({ code: "custom", message: phoneMessage });
    return z.NEVER;
  }),
  email: optionalText(160).refine(value => !value || z.email().safeParse(value).success, "Enter a valid email address."),
  company: optionalText(120),
});

const common = {
  customer,
  industry: z.enum(industryRoutes.map(({ slug }) => slug)).optional(),
  sourcePage: z.enum(publicRoutes).optional(),
  component: requiredText(2, 120, "Enter the component or mould name."),
  contactWebsite: z.string().max(120).optional(),
};

export const enquirySchema = z.discriminatedUnion("service", [
  z.strictObject({
    service: z.literal("new"),
    ...common,
    requirements: requiredText(10, 2000, "Describe your tooling requirements in at least 10 characters."),
    timeline: optionalText(120),
    manufacturing: z.strictObject({
      volume: optionalText(120),
      material: optionalText(120),
      componentDimensions: optionalText(120),
      cavityRequirement: optionalText(120),
      additionalRequirements: optionalText(2000),
    }).optional(),
  }),
  z.strictObject({
    service: z.literal("repair"),
    ...common,
    repair: z.strictObject({
      damage: requiredText(10, 2000, "Describe the damage or production issue in at least 10 characters."),
      urgency: z.enum(["planning", "soon", "production-stopped"], { error: "Choose the urgency of the repair." }),
      dimensions: optionalText(120),
      weight: optionalText(120),
      productionImpact: optionalText(120),
      additionalDetails: optionalText(2000),
    }),
  }),
]);

export type ValidEnquiry = z.output<typeof enquirySchema>;

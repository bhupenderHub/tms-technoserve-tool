export const serviceRoutes = {
  new: { slug: "plastic-injection-mould-manufacturing", href: "/services/plastic-injection-mould-manufacturing", label: "New mould manufacturing" },
  repair: { slug: "mould-die-repair", href: "/services/mould-die-repair", label: "Mould and die repair" },
} as const;

export const industryRoutes = [
  { slug: "mixer-grinder-juicer", label: "Mixer grinders & juicers" },
  { slug: "household-kitchenware", label: "Household & kitchenware" },
  { slug: "toys", label: "Toys" },
  { slug: "medical-healthcare", label: "Medical & healthcare" },
  { slug: "automotive", label: "Automotive" },
  { slug: "custom-plastic-components", label: "Custom plastic components" },
] as const;

export type ServiceKind = keyof typeof serviceRoutes;
export type IndustrySlug = (typeof industryRoutes)[number]["slug"];

export const publicRoutes = [
  "/", "/about", "/services", ...Object.values(serviceRoutes).map(route => route.href),
  "/industries", ...industryRoutes.map(({ slug }) => `/industries/${slug}`),
  "/capabilities", "/contact", "/request-quote", "/insights",
] as const;

export function quoteHref(service: ServiceKind = "new", industry?: IndustrySlug) {
  const params = new URLSearchParams({ service });
  if (industry) params.set("industry", industry);
  return `/request-quote?${params}`;
}

export function getQuoteContext(query: Record<string, string | string[] | undefined>) {
  return {
    service: query.service === "repair" ? "repair" as const : "new" as const,
    industry: industryRoutes.find(({ slug }) => slug === query.industry),
  };
}

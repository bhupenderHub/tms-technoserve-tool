import { industryRoutes, serviceRoutes, type IndustrySlug } from "./routes.ts";

const applicationSummary = {
  "mixer-grinder-juicer": "Housings, jars, lids and drive components.",
  "household-kitchenware": "Lids, closures and household fittings.",
  toys: "Shells, ribs and assembly features.",
  "medical-healthcare": "Plastic equipment housings.",
  automotive: "Non-safety-critical trim and covers.",
  "custom-plastic-components": "Enclosures, mounts and custom fittings.",
} satisfies Record<IndustrySlug, string>;

export const siteNavigation = [
  { kind: "link", label: "Home", href: "/" },
  { kind: "link", label: "About", href: "/about" },
  {
    kind: "group", id: "services", label: "Services", href: "/services",
    description: "Choose a new tool or assess an existing mould.",
    links: [
      { label: "Services overview", href: "/services", description: "Compare tooling and repair." },
      { ...serviceRoutes.new, description: "Scope a custom injection mould around the component." },
      { ...serviceRoutes.repair, description: "Assess wear, damage and fit before defining the repair." },
    ],
  },
  {
    kind: "group", id: "industries", label: "Industries", href: "/industries",
    description: "Explore tooling requirements by application.",
    links: [
      { label: "Industries overview", href: "/industries", description: "See all six application areas." },
      ...industryRoutes.map(({ slug, label }) => ({
        label,
        href: `/industries/${slug}`,
        description: applicationSummary[slug],
      })),
    ],
  },
  {
    kind: "group", id: "capabilities", label: "Capabilities", href: "/capabilities",
    description: "Toolroom operations, partner machining and materials.",
    links: [
      { label: "Toolroom overview", href: "/capabilities", description: "See how the work is scoped and performed." },
      { label: "In-house operations", href: "/capabilities#in-house", description: "Conventional machining, fitting and assembly." },
      { label: "Partner-supported machining", href: "/capabilities#partner-machining", description: "CNC, EDM and wire EDM." },
      { label: "Material considerations", href: "/capabilities#tool-materials", description: "Compare typical tooling steel applications." },
    ],
  },
  { kind: "link", label: "Contact", href: "/contact" },
] as const;

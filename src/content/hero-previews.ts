export const heroPreviews = [
  {
    slug: "v3-masterpiece",
    navLabel: "Masterpiece",
    title: "The Engineering Masterpiece",
    headline: "Precision in",
    accent: "every tool.",
    description: "Plastic injection mould manufacturing and die repair in Nangloi, Delhi.",
  },
  {
    slug: "v3-anatomy",
    navLabel: "Anatomy",
    title: "Anatomy of Precision",
    headline: "Anatomy of",
    accent: "precision.",
    description: "See how an injection mould works. TMS makes new moulds and repairs dies in Nangloi, Delhi.",
  },
  {
    slug: "v3-steel-to-product",
    navLabel: "Steel to Product",
    title: "From Steel to Product",
    headline: "From steel",
    accent: "to product.",
    description: "TMS manufactures injection moulds and repairs dies for mixer grinders, juicers, and other kitchen appliances.",
  },
] as const;

export type HeroPreview = (typeof heroPreviews)[number];

export const founderExperience = "30+ years of founder experience in tool and die work";

type PublicationStatus = "draft" | "published";
type ApprovedImage = { path: string; alt: string; permission: "pending" | "approved" };

export type Project = {
  slug: string;
  title: string;
  industry: string;
  service: "new" | "repair";
  summary: string;
  challenge: string;
  toolingRequirements: string[];
  material?: string;
  dimensions?: string;
  weight?: string;
  workPerformed: string[];
  outcome: string;
  photos: ApprovedImage[];
  comparison?: { before: ApprovedImage; after: ApprovedImage };
  status: PublicationStatus;
  customerAuthorization: "pending" | "approved";
};

export type Article = {
  slug: string;
  title: string;
  category: "technical" | "tooling" | "maintenance" | "materials" | "faq";
  outline: readonly string[];
  body?: string;
  status: PublicationStatus;
  technicalReview: "pending" | "approved";
};

export const projects: readonly Project[] = [];

export const articles: readonly Article[] = [
  { slug: "how-mixer-grinder-moulds-work", title: "How mixer grinder moulds work", category: "tooling", outline: ["Housing features", "Core and cavity", "Release and ejection", "Illustrative diagram"], status: "draft", technicalReview: "pending" },
  { slug: "when-to-repair-injection-mould", title: "When should an injection mould be repaired?", category: "maintenance", outline: ["Document the symptom", "Inspect wear and alignment", "Compare repair and replacement", "Agree trial scope"], status: "draft", technicalReview: "pending" },
  { slug: "mould-manufacturing-cost-factors", title: "Factors affecting mould manufacturing costs", category: "technical", outline: ["Part complexity", "Materials and finish", "Machining and fitting", "Inspection scope"], status: "draft", technicalReview: "pending" },
  { slug: "p20-vs-h13", title: "P20 versus H13 material selection", category: "materials", outline: ["Typical properties", "Resin and thermal duty", "Polishing and wear", "Review the actual specification"], status: "draft", technicalReview: "pending" },
  { slug: "common-mould-wear", title: "Common causes of mould wear", category: "faq", outline: ["What wear looks like", "Guide and ejector symptoms", "Material and use conditions", "When to request inspection"], status: "draft", technicalReview: "pending" },
];

export function publishedProjects(entries: readonly Project[] = projects) {
  return entries.filter(({ status, customerAuthorization, summary, outcome, photos, comparison }) =>
    status === "published" && customerAuthorization === "approved" && Boolean(summary.trim() && outcome.trim())
    && photos.length > 0 && photos.every(photo => photo.permission === "approved")
    && (!comparison || (comparison.before.permission === "approved" && comparison.after.permission === "approved"))
  );
}

export function publishedArticles(entries: readonly Article[] = articles) {
  return entries.filter(({ status, technicalReview, body }) =>
    status === "published" && technicalReview === "approved" && Boolean(body?.trim())
  );
}

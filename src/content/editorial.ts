import type { ServiceKind } from "./routes.ts";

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
  description: string;
  audience: string;
  searchIntent: "learn" | "evaluate" | "prepare";
  services: readonly ServiceKind[];
  author?: string;
  published?: string;
  modified?: string;
  category: "technical" | "tooling" | "maintenance" | "materials" | "faq";
  outline: readonly string[];
  body?: string;
  status: PublicationStatus;
  technicalReview: "pending" | "approved";
};

export const projects: readonly Project[] = [];

const draft = { status: "draft", technicalReview: "pending" } as const;

export const articles: readonly Article[] = [
  {
    ...draft, slug: "how-mixer-grinder-moulds-work", title: "How mixer grinder plastic moulds work",
    description: "Outline the tooling features that shape an appliance housing, from the visible finish to internal mounting points.",
    audience: "Appliance product engineers and tooling buyers", searchIntent: "learn", category: "tooling", services: ["new"],
    outline: ["Map housing surfaces, ribs and bosses", "Explain core and cavity", "Identify release and ejection considerations", "Review a labelled conceptual diagram"],
  },
  {
    ...draft, slug: "mould-manufacturing-cost-factors", title: "Factors affecting plastic mould manufacturing cost",
    description: "Identify the scope and component details that can affect a mould quotation.",
    audience: "Procurement teams comparing new tooling scope", searchIntent: "evaluate", category: "technical", services: ["new"],
    outline: ["Part geometry, finish and fit", "Steel and tool construction", "Machining, fitting and trials", "Compare quotations by scope and exclusions"],
  },
  {
    ...draft, slug: "when-to-repair-injection-mould", title: "When should an injection mould be repaired?",
    description: "Prepare evidence for a decision about repairing, modifying or replacing an existing tool.",
    audience: "Production and maintenance teams", searchIntent: "evaluate", category: "maintenance", services: ["repair", "new"],
    outline: ["Document the symptom", "Inspect wear and alignment", "Compare repair and replacement", "Agree trial scope"],
  },
  {
    ...draft, slug: "p20-vs-h13", title: "P20 and H13 steel selection considerations",
    description: "Prepare a tooling steel discussion around operating conditions, finish and the project specification.",
    audience: "Tool designers and buyers reviewing specifications", searchIntent: "evaluate", category: "materials", services: ["new"],
    outline: ["Compare the grades with cited data", "Review resin and operating conditions", "Discuss polishing, heat treatment and wear", "Confirm the specification with the toolroom"],
  },
  {
    ...draft, slug: "common-mould-wear", title: "Common causes of mould wear",
    description: "List observations that help a toolroom review wear on an existing injection mould.",
    audience: "Toolroom and preventive maintenance teams", searchIntent: "learn", category: "maintenance", services: ["repair"],
    outline: ["Recognize wear at contact points", "Inspect guides, ejectors and parting faces", "Record material and operating history", "Identify what to bring to an assessment"],
  },
  {
    ...draft, slug: "tooling-causes-of-flash", title: "Potential tooling-related causes of flash defects",
    description: "Collect evidence for a flash investigation and outline which tooling features warrant assessment.",
    audience: "Moulding technicians and quality teams", searchIntent: "learn", category: "faq", services: ["repair"],
    outline: ["Record where and when flash occurs", "Review alignment and parting faces", "Separate tool condition from process variables", "Outline inspection and trial questions"],
  },
  {
    ...draft, slug: "prepare-mould-manufacturing-quote", title: "How to prepare a manufacturing quotation request",
    description: "Prepare a component brief with the fit, finish, resin and production details a toolroom needs.",
    audience: "Product teams and procurement owners", searchIntent: "prepare", category: "tooling", services: ["new"],
    outline: ["Identify the part and application", "Mark critical fit and visible surfaces", "Gather material and volume expectations", "Agree how to exchange confidential drawings"],
  },
  {
    ...draft, slug: "appliance-mould-maintenance", title: "How to maintain appliance component moulds",
    description: "Plan documentation and inspection for component-specific wear on appliance tooling.",
    audience: "Appliance production and maintenance teams", searchIntent: "prepare", category: "maintenance", services: ["repair"],
    outline: ["Capture baseline part and tool condition", "Track visible surfaces and mating features", "Follow tool-specific maintenance instructions", "Escalate recurring production symptoms"],
  },
  {
    ...draft, slug: "understanding-core-and-cavity", title: "Understanding core and cavity in injection moulds",
    description: "Explain the two mould features through a conceptual component and its visible and internal faces.",
    audience: "Engineering buyers and product designers new to tooling", searchIntent: "learn", category: "technical", services: ["new", "repair"],
    outline: ["Define core and cavity", "Trace a component through the two sides", "Introduce common release considerations", "Connect the terms to a new mould or repair brief"],
  },
  {
    ...draft, slug: "choosing-mould-manufacturer-delhi", title: "Choosing a mould manufacturer in Delhi",
    description: "Compare tooling providers by capability, assessment scope, trials and handover terms.",
    audience: "Delhi-area manufacturers qualifying toolrooms", searchIntent: "evaluate", category: "tooling", services: ["new", "repair"],
    outline: ["Define the component and tooling scope", "Ask about in-house and partner operations", "Review trial and acceptance criteria", "Compare handover and potential repair support"],
  },
];

export function articleHref(slug: string) {
  return `/insights/${slug}`;
}

export function publishedProjects(entries: readonly Project[] = projects) {
  return entries.filter(({ status, customerAuthorization, summary, outcome, photos, comparison }) =>
    status === "published" && customerAuthorization === "approved" && Boolean(summary.trim() && outcome.trim())
    && photos.length > 0 && photos.every(photo => photo.permission === "approved")
    && (!comparison || (comparison.before.permission === "approved" && comparison.after.permission === "approved"))
  );
}

function validDate(date?: string) {
  return Boolean(date && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date))
    && new Date(date).toISOString().slice(0, 10) === date);
}

export function publishedArticles(entries: readonly Article[] = articles) {
  return entries.filter(({ slug, status, technicalReview, body, author, published, modified }) =>
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && status === "published" && technicalReview === "approved"
    && Boolean(body?.trim() && author?.trim() && published && modified && modified >= published)
    && validDate(published) && validDate(modified)
  );
}

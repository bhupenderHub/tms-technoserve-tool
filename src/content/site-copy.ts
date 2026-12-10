export type EditorialImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
  credit: string;
  position?: string;
};

export type TextItem = { title: string; text: string };
export type Faq = { question: string; answer: string };
export type PageCopy = { title: string; description: string; image?: EditorialImage };

export const images = {
  steel: {
    src: "/preview/steel.webp", width: 1536, height: 1024,
    alt: "Machined injection mould and an illustrative ivory mixer-grinder housing beside it",
    credit: "AI-generated mould and component concept",
  },
  mould: {
    src: "/preview/masterpiece.webp", width: 1536, height: 1024,
    alt: "Brushed steel injection mould with a machined cavity and corner guide pillars",
    credit: "AI-generated tooling concept", position: "68% 50%",
  },
  workshop: {
    src: "/home/toolroom.webp", width: 1280, height: 853,
    alt: "Steel tooling held in a vise on a conventional milling machine",
    credit: "AI-generated toolroom illustration",
  },
  inspection: {
    src: "/home/tool-inspection.webp", width: 1280, height: 853,
    alt: "Dial indicator beside the parting surface of a circular mould insert",
    credit: "AI-generated repair inspection illustration",
  },
} satisfies Record<string, EditorialImage>;

export const pageCopy = {
  about: {
    title: "About TMS Technoserve Tool",
    description: "Meet the founder-led injection mould and die repair toolroom in Nangloi, Delhi, with more than 30 years of founder experience.",
    image: images.workshop,
  },
  services: {
    title: "Injection Mould and Die Services",
    description: "Compare new plastic injection mould manufacturing with assessment and repair of existing moulds at TMS Technoserve Tool in Delhi.",
    image: images.mould,
  },
  industries: {
    title: "Plastic Tooling Industries",
    description: "Explore injection mould tooling for mixer grinders, juicers, kitchenware, toys, enclosures, trim and custom plastic components.",
    image: images.steel,
  },
  capabilities: {
    title: "Mould Toolroom Capabilities and Tool Steels",
    description: "Review TMS in-house milling, turning, grinding, drilling and fitting, partner-supported CNC and EDM, and typical tooling material considerations.",
    image: images.workshop,
  },
  contact: {
    title: "Contact Our Nangloi, Delhi Toolroom",
    description: "Find the TMS Technoserve Tool location in Rishal Garden, Nangloi, Delhi, and start a new mould or repair enquiry.",
  },
  quote: {
    title: "Request a Tooling Quote",
    description: "Prepare a new injection mould brief or document an existing mould repair with the TMS Technoserve Tool quotation form.",
  },
  insights: {
    title: "Tooling Knowledge Centre",
    description: "Find practical questions to ask before starting an injection mould project, assessing an existing tool or discussing material selection.",
  },
} satisfies Record<string, PageCopy>;

const founderYears = "30+";

export const site = {
  name: "TMS Technoserve Tool",
  description: "Plastic injection mould manufacturing and die repair in Nangloi, Delhi.",
  location: "Nangloi, Delhi",
  neighbourhood: "Rishal Garden, Nangloi, Delhi, India",
  founderYears,
  founderExperience: `${founderYears} years`,
  operationsHistory: "About 8 years",
  services: ["Plastic injection mould manufacturing", "Mould and die repair"],
} as const;

export const founderBiography = {
  homepage: [
    "The founder brings more than three decades of practical tool and die experience to TMS. The company has operated for about eight years, building its work around new moulds and repairs for existing tools.",
    "That experience shapes the conversation before machining starts. A review of the part, its use and the condition of any existing tool helps define a practical scope.",
  ],
  about: [
    `TMS operates from ${site.neighbourhood.replace(", India", "")}. The company’s operating history began after the founder had already gained years of practical experience with tooling. Its two core services are new mould manufacturing and repair of existing moulds and dies.`,
    "The founder reports past experience with mould projects weighing roughly 250–500 kg. Handling for a current job is assessed individually.",
  ],
} as const;

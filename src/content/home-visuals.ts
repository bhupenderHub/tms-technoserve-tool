export type ToolingPhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
  framing?: "tool" | "part";
};

const applianceTool = {
  src: "/preview/steel.webp",
  alt: "Conceptual finished steel injection mould with a circular cavity",
  width: 1536,
  height: 1024,
  framing: "tool",
} satisfies ToolingPhoto;

const mill = {
  src: "/home/toolroom.webp",
  alt: "Steel tooling held in a vise on the table of a conventional milling machine",
  width: 1280,
  height: 853,
  label: "Conventional milling",
  caption: "AI-generated toolroom illustration",
} as const;

const inspection = {
  src: "/home/tool-inspection.webp",
  alt: "A dial indicator near the parting surface of a steel mould insert",
  width: 1280,
  height: 853,
  label: "Mould inspection",
  caption: "AI-generated repair inspection illustration",
} as const;

export const workshopViews = [mill, inspection] as const;
export const repairPhoto = inspection;
export const servicePhotos = {
  manufacturing: {
    src: "/home/motion/service-mould.webp",
    width: 840,
    height: 390,
    alt: "Detail of a machined mould cavity and its guide and bolt holes",
    caption: "AI-generated mould illustration",
  },
  repair: { ...inspection, src: "/home/motion/service-inspection.webp", width: 840, height: 368 },
} as const;

export const manufacturingVisuals = [
  {
    id: "steel-stock",
    title: "Tool steel stock",
    detail: "The steel blank is selected to suit the proposed tool and its use.",
    image: {
      src: "/home/motion/steel-stock.webp", width: 800, height: 550,
      alt: "Conceptual unmachined steel billet",
    },
  },
  {
    id: "machining",
    title: "Machining",
    detail: "Milling establishes the working faces and removes material where the part geometry requires it.",
    image: mill,
  },
  {
    id: "tool-development",
    title: "Tool development",
    detail: "The planned core, cavity and plates are machined and fitted around the part geometry.",
    image: {
      src: "/home/motion/blueprint-metal.webp", width: 900, height: 600,
      alt: "Conceptual assembly showing the clamping plates and central locating ring",
    },
  },
  {
    id: "fitting",
    title: "Fitting and assembly",
    detail: "The toolmaker checks mating surfaces and moving parts as the mould is assembled.",
    image: inspection,
  },
  {
    id: "finished-mould",
    title: "Finished mould",
    detail: "The cavity and core define the shape that the tool will impart to the plastic.",
    image: applianceTool,
  },
  {
    id: "moulded-component",
    title: "Moulded component",
    detail: "The illustrative housing shows the ribs and bosses formed by the tooling.",
    image: {
      ...applianceTool,
      alt: "Conceptual ivory plastic appliance housing with moulded ribs and bosses",
      framing: "part",
    },
  },
] as const satisfies readonly { id: string; title: string; detail: string; image: ToolingPhoto }[];

export type ManufacturingStage = (typeof manufacturingVisuals)[number]["id"];

export const blueprintStages = [
  { name: "Blueprint", detail: "The projected outline establishes the shape and position of the tool." },
  { name: "Geometry", detail: "Centre and parting lines locate key features within the assembly." },
  { name: "Surface", detail: "Machined steel resolves over the same projected geometry." },
  { name: "Assembly", detail: "The fixed and moving halves form a complete mould." },
  { name: "Annotations", detail: "The locating ring centres the tool on the press. The moving plate mounts the rear half." },
] as const;

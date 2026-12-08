const mouldParts = [
  { id: "clamp", name: "Fixed clamping plate", function: "Secures the fixed half to the press.", travel: "18.109%" },
  { id: "cavity", name: "Cavity insert", function: "Forms the outside profile of the part.", travel: "8.257%" },
  { id: "core", name: "Core and guide pillars", function: "Forms the inside profile and aligns both halves.", travel: "-0.281%" },
  { id: "ejectors", name: "Ejector mechanism", function: "Pins release the part after the mould opens.", travel: "-9.289%" },
  { id: "base", name: "Moving clamping plate", function: "Mounts the moving half and supports the ejectors.", travel: "-18.109%" },
] as const;

export type MouldAssembly = {
  width: number;
  height: number;
  parts: readonly {
    id: string;
    name: string;
    function: string;
    travel: string;
    image: string;
  }[];
};

export const conceptualMould: MouldAssembly = {
  width: 840,
  height: 800,
  parts: mouldParts.map(part => ({ ...part, image: `/preview/anatomy-${part.id}.webp` })),
};

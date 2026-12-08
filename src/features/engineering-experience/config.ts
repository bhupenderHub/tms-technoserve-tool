export const modelUrl = "/engineering/tms-concept.glb";

const parts = [
  { id: "FixedClamp", name: "Fixed clamping plate", purpose: "Mounts the stationary half of the mould to the press.", travel: 3.05, fixed: true },
  { id: "LocatingRing", name: "Locating ring", purpose: "Centres the tool at the injection nozzle.", travel: 3.66, fixed: true },
  { id: "SprueBushing", name: "Sprue bushing", purpose: "Receives material at the nozzle and leads it toward the cavity.", travel: 2.71, fixed: true },
  { id: "CavityPlate", name: "Cavity plate", purpose: "Carries the cavity insert and the guide bushes.", travel: 1.72, fixed: true },
  { id: "CavityInsert", name: "Cavity insert", purpose: "The recessed face helps define the outside of the moulded housing.", travel: 1.05, fixed: true },
  { id: "GuideBushes", name: "Guide bushes", purpose: "Support and locate the guide pillars as the mould closes.", travel: 1.72, fixed: true },
  { id: "CorePlate", name: "Core plate", purpose: "Supports the core and guides the ejector pins through the moving half.", travel: -.62 },
  { id: "CoreInsert", name: "Core insert", purpose: "The raised surface helps define the inside of the housing.", travel: .14 },
  { id: "GuidePillars", name: "Guide pillars", purpose: "Align the fixed and moving halves as the mould closes.", travel: -.62 },
  { id: "EjectorPlate", name: "Ejector plate", purpose: "Transfers motion from the press ejector to the pins.", travel: -2.12, ejecting: true },
  { id: "EjectorPins", name: "Ejector pins", purpose: "Push the cooled component off the core in the open mould.", travel: -1.62, ejecting: true },
  { id: "SpacerBlocks", name: "Spacer blocks", purpose: "Create space for the ejector assembly to move.", travel: -2.85 },
  { id: "MovingClamp", name: "Moving clamping plate", purpose: "Secures the moving side of the mould to the press platen.", travel: -3.32 },
  { id: "PlasticHousing", name: "Appliance housing", purpose: "An illustrative moulded shell with a centre boss and stiffening ribs.", travel: 0, product: true },
] as const satisfies readonly {
  id: string;
  name: string;
  purpose: string;
  travel: number;
  fixed?: boolean;
  ejecting?: boolean;
  product?: boolean;
}[];

export type PartId = typeof parts[number]["id"];
export type Part = { id: PartId; name: string; purpose: string; travel: number; fixed?: boolean; ejecting?: boolean; product?: boolean };

export const mouldParts: readonly Part[] = parts;

type Point = [number, number, number];
type CameraConfig = { name: string; position: Point; target: Point; span: number; spread: number };
export const cameras = {
  iso: { name: "Isometric", position: [7.6, 5.1, 9.9], target: [0, -.1, 0], span: 5.8, spread: 5.45 },
  front: { name: "Front", position: [0, .55, 12], target: [0, .02, 0], span: 5.8, spread: 4.7 },
  side: { name: "Side", position: [12, .65, 0], target: [0, .02, 0], span: 5.7, spread: 4.7 },
  top: { name: "Top", position: [.02, 11, .12], target: [0, 0, 0], span: 5.65, spread: .45 },
  detail: { name: "Core & cavity", position: [6.65, 1.05, 8.6], target: [0, .27, 0], span: 4.45, spread: 3.05 },
  full: { name: "Full assembly", position: [8.9, 6.4, 12.5], target: [.18, .08, 0], span: 6.8, spread: 4.95 },
} satisfies Record<string, CameraConfig>;
export type CameraView = keyof typeof cameras;

export const surfaceFinishes = [
  { id: "studio", label: "Studio steel", roughness: 0 },
  { id: "brushed", label: "Brushed", roughness: .13 },
  { id: "polished", label: "Polished", roughness: -.075 },
] as const;
export type Finish = typeof surfaceFinishes[number]["id"];
export type ViewMode = "metallic" | "blueprint" | "exploded";

export const injectionCycle = [
  { title: "Mould closing", detail: "The fixed and moving halves meet at the parting plane.", open: 0, eject: 0, reveal: 0 },
  { title: "Injection", detail: "In a real cycle, polymer enters through the sprue bushing and fills the space between core and cavity.", open: 0, eject: 0, reveal: 0 },
  { title: "Cooling", detail: "The mould stays closed while the polymer solidifies enough for removal.", open: 0, eject: 0, reveal: 0 },
  { title: "Mould opening", detail: "The halves separate along their guide axis, exposing the core.", open: 1, eject: 0, reveal: 0 },
  { title: "Component ejection", detail: "The ejector plate moves the pins to release the conceptual housing.", open: 1, eject: 1, reveal: 0 },
  { title: "Finished component", detail: "The example housing is shown clear of the core. Its ribs and bosses illustrate features created by the tooling.", open: 1, eject: 1, reveal: 1 },
] as const;

export const homepageStory = [
  { title: "Complete mould", detail: "See how the fixed and moving halves fit together.", mode: "metallic", separation: 0, part: null, cycle: null },
  { title: "Blueprint", detail: "Read the outline and the parting plane.", mode: "blueprint", separation: 0, part: "FixedClamp", cycle: null },
  { title: "Disassembly", detail: "Follow the independently separated layers along the guide axis.", mode: "exploded", separation: 1, part: null, cycle: null },
  { title: "Core and cavity", detail: "Inspect the shaped tool surfaces that define the part.", mode: "exploded", separation: .8, part: "CavityInsert", cycle: null },
  { title: "Reassembly", detail: "Bring the moving parts back to their fitted positions.", mode: "metallic", separation: 0, part: null, cycle: null },
  { title: "Component reveal", detail: "Lift an illustrative appliance housing away from the core.", mode: "metallic", separation: 0, part: "PlasticHousing", cycle: 5 },
] as const satisfies readonly {
  title: string;
  detail: string;
  mode: ViewMode;
  separation: number;
  part: PartId | null;
  cycle: number | null;
}[];

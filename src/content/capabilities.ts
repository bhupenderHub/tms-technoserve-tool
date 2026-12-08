import type { TextItem } from "./site-copy";

export const inHouse: readonly TextItem[] = [
  { title: "Conventional milling", text: "Machines faces, shoulders and pockets to establish reference surfaces and prepare tool parts for fitting." },
  { title: "Lathe machining", text: "Turns round features such as bushes, sleeves and other tooling details that call for concentric geometry." },
  { title: "Grinding", text: "Refines flat surfaces and fit areas where finish and contact affect tool assembly." },
  { title: "Drilling", text: "Prepares bores and fastening features according to the drawing, setup access and part requirements." },
  { title: "Fitting and assembly", text: "Checks mating surfaces, aligns the tool halves and verifies the movement of accessible guide and ejector parts." },
];

export const partnerMachining: readonly TextItem[] = [
  { title: "CNC machining", text: "Partner-supported machining for contoured geometry and features that benefit from a programmed tool path." },
  { title: "EDM", text: "Electrode-based machining can reach selected recessed details in electrically conductive tool materials." },
  { title: "Wire EDM", text: "Wire cutting can produce internal and external profiles in electrically conductive blanks, subject to access and setup." },
];

export const toolMaterials = [
  { grade: "Mild Steel", use: "Backing plates, spacers or low-wear support pieces where suitable.", review: "Stiffness, wear exposure and any treatment needs." },
  { grade: "P20", use: "Prehardened mould steel commonly considered for cavity or core blocks.", review: "Finish, polishing, section size and resin." },
  { grade: "H13", use: "Hot-work steel considered where toughness and heat resistance matter.", review: "Thermal duty, heat treatment and finish." },
  { grade: "D2", use: "High-wear inserts or tooling features requiring abrasion resistance.", review: "Wear pattern, toughness and grinding allowance." },
  { grade: "D3", use: "Wear-focused tooling and inserts where high abrasion resistance is preferred.", review: "Chipping risk, section geometry and heat treatment." },
  { grade: "EN31", use: "Hardened wear surfaces such as suitable bushes and small tooling components.", review: "Hardening method, load and local wear." },
  { grade: "OHNS", use: "Machined tooling details and gauges where dimensional control during hardening is important.", review: "Section size, distortion allowance and achieved hardness." },
] as const;

export const toolingProcess: readonly TextItem[] = [
  { title: "Customer requirement", text: "Review the part, its intended use, reference drawing and known production needs." },
  { title: "Technical assessment", text: "Identify the functional faces, release direction, fit features and questions to resolve." },
  { title: "Tool planning", text: "Agree the tool layout, machining scope and assembly requirements for quotation." },
  { title: "Material selection", text: "Assess resin, finish, wear and maintenance when choosing tool material." },
  { title: "Machining", text: "Prepare the cavities, inserts and tool components using operations matched to the job." },
  { title: "Fitting and assembly", text: "Fit mating surfaces and verify guiding, alignment and ejector movement." },
  { title: "Inspection and trials", text: "Review the agreed inspection and trial scope where those steps are part of the project." },
  { title: "Delivery and support", text: "Hand over the agreed tooling and discuss operating or maintenance considerations." },
];

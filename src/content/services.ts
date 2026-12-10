import type { ServiceKind } from "./routes";
import { images, type Faq, type PageCopy, type TextItem } from "./site-copy";

type ServicePage = PageCopy & {
  heading: string;
  introduction: string;
  applications: TextItem[];
  scope: TextItem[];
  faqs: Faq[];
};

export const servicePages: Record<ServiceKind, ServicePage> = {
  new: {
    title: "Plastic Injection Mould Manufacturing in Delhi",
    description: "Custom injection mould development in Nangloi, Delhi, for appliance housings and other plastic components. Review tooling scope, materials and quotation inputs.",
    heading: "A mould built around the part.",
    introduction: "TMS develops the tool that forms the plastic component. The work starts with the part geometry, resin, finish and practical manufacturing requirements.",
    image: images.mould,
    applications: [
      {title:"Appliance tooling", text:"Mixer-grinder and juicer housings, covers, suitable jars, lids, couplings and other appliance moulds."},
      {title:"Household and commercial components", text:"Suitable mould projects for closures, organizers, covers and custom plastic parts."},
      {title:"Fit-driven components", text:"Enclosures and components with ribs, bosses, assembly interfaces or other features that shape the tool design."},
    ],
    scope: [
      {title:"Drawings and function", text:"Describe the component, joining faces, wall thickness and the locations that affect assembly or visible finish."},
      {title:"Production use", text:"Discuss the intended resin, expected production volume and how the component will be removed from the mould."},
      {title:"Quotation inputs", text:"Geometry, material, finish, tool features, partner machining and the agreed trial scope all affect cost."},
    ],
    faqs: [
      {question:"What should I provide for a new mould?",answer:"Start with a component drawing or description, intended resin, critical fit surfaces, finish expectations and estimated production volume. If these are undecided, flag them for the technical assessment."},
      {question:"Which operations are in-house?",answer:"Conventional milling, lathe work, grinding, drilling and fitting take place in the toolroom. CNC machining, EDM and wire EDM are partner-supported."},
      {question:"Can tooling cost be estimated from a component name?",answer:"A component name starts the conversation. The geometry, resin, tool material, finish, machining scope and any trials determine what can be quoted."},
      {question:"How is a tooling steel chosen?",answer:"Review resin, finish, wear, heat treatment and maintenance alongside the cost of the tool. Confirm the final material in the project specification."},
    ],
  },
  repair: {
    title: "Plastic Mould and Die Repair in Delhi",
    description: "Request an assessment for cavity damage, guide wear, ejection issues or mating-surface problems in existing plastic injection moulds.",
    heading: "Start with the tool’s condition.",
    introduction: "A useful repair starts with the reported problem and an inspection of the existing mould. TMS assesses the affected features before proposing work.",
    image: images.inspection,
    applications: [
      {title:"Cavity and parting surfaces",text:"Examine dents, local wear, surface damage or irregular contact. A suitable restoration depends on the insert, material and available stock."},
      {title:"Ejectors and guide components",text:"Inspect sticking pins, guide wear and misalignment alongside the reported cycle symptom and tool condition."},
      {title:"Fitting and surface damage",text:"Review interference, fit at shut-offs and signs of damage during opening or closure before deciding what to correct."},
    ],
    scope: [
      {title:"Document the symptom",text:"Identify the part, the location of the defect and when it occurs. Include tool size and weight if known."},
      {title:"Inspect the affected area",text:"Check the hardware and fit in the area of concern, with attention to previous interventions and wear."},
      {title:"Compare repair and replacement",text:"Consider access, remaining material, recurrence, downtime and the usable life of the repaired feature. Agree which checks or trials will follow."},
    ],
    faqs: [
      {question:"What makes a repair brief useful?",answer:"Describe the component, what changed during production, where the issue appears and whether earlier repairs were attempted. Known mould dimensions, weight and urgency help plan an inspection."},
      {question:"Can a damaged cavity always be restored?",answer:"The assessment determines whether a local intervention is appropriate. Geometry, available stock, prior repairs and the cause of the defect affect the recommendation."},
      {question:"When is replacement worth considering?",answer:"Consider replacement when damage is extensive, access is limited, or recurring wear makes the expected benefit of repair uncertain."},
    ],
  },
};

import type { IndustrySlug } from "./routes";
import { images, type EditorialImage, type Faq, type PageCopy, type TextItem } from "./site-copy";

function industryImage(file: string, alt: string): EditorialImage {
  return { src: `/industries/${file}.webp`, width: 1200, height: 800, alt, credit: "AI-generated component concepts" };
}

type IndustryPage = PageCopy & {
  heading: string;
  introduction: string;
  image: EditorialImage;
  applications: readonly TextItem[];
  considerations: readonly TextItem[];
  faqs: readonly Faq[];
  composition: "feature" | "specification" | "editorial";
  scope?: string;
};

export const industriesContent = {
  "mixer-grinder-juicer": {
    title: "Mixer Grinder and Juicer Mould Tooling",
    description: "New moulds and repair assessments for mixer-grinder housings, juicer components, suitable jars, lids, drive components and kitchen appliance tooling.",
    heading: "Tooling for the appliance.",
    introduction: "Mixer grinders and juicers are a core tooling specialization at TMS. The mould has to form visible surfaces, fit features and internal geometry that all affect the appliance assembly.",
    image: images.steel,
    composition: "feature",
    applications: [
      {title:"Grinder bodies and housings",text:"Review the cosmetic faces, ribs, mounting bosses and openings that interface with the appliance assembly."},
      {title:"Juicer components",text:"Discuss the fit between covers, collection components and mating surfaces, including how the part releases from the tool."},
      {title:"Suitable jars and lids",text:"Bring the intended resin, rim or closure details and any finish or transparency requirements to the technical review."},
      {title:"Couplings and drive components",text:"Assess bore geometry, mating interfaces and the application load before scoping a suitable mould."},
      {title:"Custom appliance plastics",text:"Develop a tooling brief around the part’s geometry, fastening, assembly and visible surfaces."},
    ],
    considerations: [
      {title:"Material and finish",text:"Identify resin, visible surfaces and polishing needs so the tool material and finish can be assessed together."},
      {title:"Assembly features",text:"Share how the ribs, bosses, clips and mating parts work so those features can be considered in tool planning."},
      {title:"Existing tool condition",text:"For repair, document where fit, surface or release problems appear and whether guiding or ejection has changed."},
    ],
    faqs: [
      {question:"Which mixer-grinder parts can I discuss?",answer:"Start with a housing, cover, suitable jar, lid or coupling drawing. The team can assess the tooling scope once it has the intended fit, resin and operating details."},
      {question:"Can TMS assess an existing juicer mould?",answer:"Yes. Describe the tool condition, the affected component and where the symptom appears. The repair scope is agreed after assessment."},
      {question:"Will the quotation cover finished appliance parts?",answer:"The quotation covers injection mould tooling or mould repair. Share the component specification so the tool can be assessed against its intended use."},
    ],
  },
  "household-kitchenware": {
    title: "Household and Kitchenware Mould Tooling",
    description: "Explore tooling considerations for household lids, closures, organizers and kitchenware fittings, including fit, release and visible surfaces.",
    heading: "Everyday parts. Deliberate fit.",
    introduction: "A household lid or closure feels right when the fit is repeatable. Start the tooling discussion with what mates, flexes, stacks or stays visible during normal use.",
    image: industryImage("household", "Illustrative household container lids and a ribbed light-coloured organizer"),
    composition: "editorial",
    applications: [
      {title:"Lids and closures",text:"Define the mating rim, retention features and how the user opens or removes the lid."},
      {title:"Organizers and small fittings",text:"Identify stacking surfaces, flatness-sensitive areas and ribs on the hidden side."},
      {title:"Kitchenware fittings",text:"Share where clips, handles or covers engage and the loads they see in normal use."},
    ],
    considerations: [
      {title:"Fit and flexibility",text:"The closure geometry and selected resin affect the feel of a snap or press fit."},
      {title:"Release and finish",text:"Clarify the visible side and likely ejection witness areas. Discuss draft and texture during tool planning."},
    ],
    faqs: [
      {question:"What helps with a snap-fit lid quote?",answer:"Provide the mating component, intended resin and areas that should retain or release. A single lid drawing may leave those interfaces unclear."},
      {question:"Can I discuss a food-contact part?",answer:"Share the intended use and your governing requirements. Material and compliance decisions need confirmation from the responsible product team."},
    ],
  },
  toys: {
    title: "Injection Mould Tooling for Toy Components",
    description: "Tooling discussions for toy shells, ribs and assembly features, with attention to visible seams, appearance and component release.",
    heading: "Toy shells and assembly details.",
    introduction: "Toy tooling often combines an outward-facing finish with hidden bosses, ribs and clips. The drawings should distinguish what a user sees from features that hold the assembly together.",
    image: industryImage("toys", "Illustrative toy shell components with visible fastening bosses and pockets"),
    composition: "editorial",
    applications: [
      {title:"Shells and covers",text:"Mark visible faces, edges and acceptable locations for parting lines and gate remnants."},
      {title:"Fastened halves",text:"Show how screws, bosses, clips or pins engage, and how the assembled halves meet."},
      {title:"Moving housings",text:"Identify adjacent moving components, intended clearance and repeated-use features."},
    ],
    considerations: [
      {title:"Appearance",text:"Agree texture and finish at the tool stage so high-visibility faces can be considered early."},
      {title:"Release",text:"Review undercuts, protrusions and thin details that could affect ejection or the mould layout."},
    ],
    faqs: [
      {question:"Can both shell halves be reviewed together?",answer:"Yes. Provide both drawings and show how the halves are assembled so mating faces and fastening details can be reviewed together."},
      {question:"Does a tooling review address toy safety compliance?",answer:"TMS reviews the proposed tooling. The product team is responsible for the applicable material, testing and safety requirements."},
    ],
  },
  "medical-healthcare": {
    title: "Tooling for Healthcare Equipment Plastic Housings",
    description: "Discuss tooling for eligible external healthcare equipment covers and housings, with documented interfaces and customer-defined requirements.",
    heading: "Tooling discussions for equipment housings.",
    introduction: "Start with the intended application and the requirements already set by the device or equipment team. For external plastic housings, the mould brief can focus on fit, assembly features and surface expectations.",
    image: industryImage("medical", "Illustrative external instrument enclosure halves with an opening and mounting features"),
    composition: "specification",
    scope: "Examples are limited to external covers and enclosure concepts. The customer defines the applicable regulatory, material and validation requirements.",
    applications: [
      {title:"External enclosures",text:"Supply the external envelope and mounting points that locate the enclosure around an existing design."},
      {title:"Instrument covers",text:"Define access openings, removable cover details and what the external surface must withstand during intended use."},
      {title:"Mounting and fascia details",text:"Identify the interfaces that locate the fascia or support non-critical internal mounts."},
    ],
    considerations: [
      {title:"Requirement ownership",text:"Provide product-team requirements for resin, cleaning, finish and handling, and identify any requirement that still needs approval."},
      {title:"Review boundaries",text:"Scope the tool against approved drawings and agreed inspection criteria. Any validation obligations must be reviewed before work is agreed."},
    ],
    faqs: [
      {question:"What should accompany an enclosure drawing?",answer:"Include the intended use, mounting interfaces, resin requirements and any documented acceptance criteria from the product team."},
      {question:"Can I request assessment of an existing enclosure mould?",answer:"Share the mould condition, the affected enclosure feature and the production symptom. Feasibility is confirmed during assessment."},
    ],
  },
  automotive: {
    title: "Automotive Plastic Trim and Cover Tooling",
    description: "Discuss injection mould tooling for suitable non-safety-critical automotive trim, clips and covers, including fit references and visible finish.",
    heading: "Tooling for trim, covers and fit.",
    introduction: "A trim component depends on how it mounts, how it meets surrounding parts and how its visible surface appears. Those relationships shape the tooling brief.",
    image: industryImage("automotive", "Illustrative automotive trim bezel with an elongated clip-on plastic cover"),
    composition: "specification",
    scope: "The examples are non-safety-critical trim and cover concepts. Supplier approvals and part validation requirements belong to the responsible customer team.",
    applications: [
      {title:"Interior trim bezels",text:"Identify the surrounding surfaces, opening geometry and cosmetic boundaries that affect installation."},
      {title:"Clip-on covers",text:"Show mounting clips and the substrate they attach to. Locate any flexing feature on the drawing."},
      {title:"Non-critical brackets or caps",text:"Describe how the component is handled and what clearance it needs around adjacent parts."},
    ],
    considerations: [
      {title:"Installation datums",text:"Agree which surfaces locate the part during inspection and which mating parts define fit."},
      {title:"Surface and release",text:"Separate visible texture requirements from undercuts, ribs and clip geometry that may affect ejection."},
    ],
    faqs: [
      {question:"What information helps with a trim tooling assessment?",answer:"Provide the mating geometry, locating features, visible surfaces and expected resin. Include the customer’s approved criteria for fit and finish when available."},
      {question:"How do I describe an existing fit problem?",answer:"Show which clip, opening or mating edge fails to engage. Describe whether the issue is consistent and when it started."},
    ],
  },
  "custom-plastic-components": {
    title: "Custom Industrial Plastic Component Moulds",
    description: "Develop a custom tooling brief for industrial enclosures, clips, covers and other plastic components.",
    heading: "A tool for your component.",
    introduction: "A custom mould brief starts with the job the plastic part has to do. Bring the component’s dimensions, interfaces and intended use so the tooling discussion starts with its function.",
    image: industryImage("custom", "Illustrative industrial plastic enclosures, a connector cover and a moulded conduit clip"),
    composition: "editorial",
    applications: [
      {title:"Equipment enclosures",text:"Define fasteners, access openings and the items the enclosure must accommodate."},
      {title:"Covers and clips",text:"Identify mating surfaces, retention geometry, flexibility and expected handling."},
      {title:"Mounts and guides",text:"Mark the edges and bores that locate another part in service, plus any relevant wear areas."},
    ],
    considerations: [
      {title:"Part brief",text:"Use a sketch or design drawing to identify the critical interface first. Communicate any unresolved resin or finish decision."},
      {title:"Tool maintenance",text:"Discuss expected use, wear and access for future work before agreeing material and tool scope."},
    ],
    faqs: [
      {question:"Can I start with a sketch?",answer:"Yes. Include representative dimensions, the interface to other parts and the intended use. A detailed drawing or agreed specification is relevant before tooling is committed."},
      {question:"How should I specify estimated volume?",answer:"Share the likely production requirement and whether it is a one-off run or an ongoing need. This helps frame the tooling and maintenance discussion."},
    ],
  },
} as const satisfies Record<IndustrySlug, IndustryPage>;

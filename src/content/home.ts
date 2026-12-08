import { site } from "./site";

export const toolroomLocation = site.neighbourhood;

export const credibility = [
  { value: "30+ years", label: "Founder’s tool and die experience" },
  { value: "About 8 years", label: "Company operating history" },
  { value: "Nangloi, Delhi", label: "Toolroom location" },
] as const;

export const services = [
  {
    id: "manufacturing",
    title: "New mould manufacturing",
    detail: "Injection tooling for new plastic components, from reviewing the part requirements to machining, fitting and assembling the mould.",
    action: "Discuss a new mould",
  },
  {
    id: "repair",
    title: "Mould and die repair",
    detail: "Assessment and repair of existing tooling, with attention to wear, damage and the parts of the tool affecting production.",
    action: "Discuss a repair",
  },
] as const;

export const applianceApplications = ["Mixer grinder components", "Juicer components", "Kitchen appliance tooling"] as const;

export const industries = [
  "Household products",
  "Toys",
  "Medical-device plastic components",
  "Automotive plastic components",
  "Custom industrial plastic components",
] as const;

export const operations = [
  {
    title: "In-house toolroom",
    steps: ["Conventional milling", "Lathe machining", "Grinding", "Drilling", "Toolroom fitting and assembly"],
  },
  {
    title: "Partner-supported machining",
    steps: ["CNC machining", "EDM machining", "Wire EDM"],
  },
] as const;

export const materialConsiderations = [
  { title: "Plastic and finish", detail: "The resin, surface finish and part geometry guide decisions about the cavity and core." },
  { title: "Wear and maintenance", detail: "Likely wear points, repair access and expected use help define material requirements." },
  { title: "Budget and scope", detail: "The tool’s requirements guide where to spend on material and where conventional machining can keep costs practical." },
] as const;

export const repairChecks = ["Cavity and parting surfaces", "Guide alignment and fit", "Ejector movement and wear"] as const;

export const manufacturingProcess = [
  { title: "Review the part", detail: "Discuss the component, intended plastic, finish and how the tool will be used." },
  { title: "Define the scope", detail: "Agree on tooling requirements, machining needs and the work included in the quote." },
  { title: "Machine and fit", detail: "Make and fit the tool parts with in-house operations and partner machining where needed." },
  { title: "Check and hand over", detail: "Review the fitted assembly and agree on any trial or inspection requirements." },
] as const;

export const frequentlyAskedQuestions = [
  {
    question: "What does TMS manufacture?",
    answer: "TMS manufactures injection moulds and repairs moulds and dies. The mould is the tool used to form the plastic component. Production of finished plastic parts is outside this tooling offer.",
  },
  {
    question: "Can TMS assess an existing mould for repair?",
    answer: "Yes. Share what the mould produces, where the issue appears and when it occurs. The repair scope depends on the condition of the tool and the outcome of inspection.",
  },
  {
    question: "What information helps you prepare a quotation?",
    answer: "Start with the component name, its intended use, the service you need and any known material or finish requirements. For repairs, include a description of the damage or the defect you see during production.",
  },
  {
    question: "Which operations are performed in-house?",
    answer: "The toolroom handles conventional milling, lathe machining, grinding, drilling, fitting and assembly. CNC machining, EDM and wire EDM are partner-supported.",
  },
  {
    question: "Do you work on tooling outside kitchen appliances?",
    answer: "Yes. Applications include household products, toys, medical-device plastic components, automotive plastic components and custom industrial parts. TMS reviews each project against its tooling requirements.",
  },
] as const;

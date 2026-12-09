# Precision Engineered — hybrid V2/V3 design

Visual direction: 65% cinematic industrial, 35% technical blueprint (creative preference, not a metric). Avoid generic SaaS cards, excessive round corners, gradients, neon, stock-photo collage, fake industrial claims, heavy 3D loading screens. Treat TMS as a real founder-led toolroom with premium editorial presentation.

Palette: carbon #101820, gunmetal #26343F, steel #A7B3BD, workshop white #F5F4EF, copper #C46A32, blueprint navy #172737. Test actual foreground/background contrast; use darker copper or dark text for accessible buttons. Typography: Space Grotesk headings, Manrope body, IBM Plex Mono technical labels (locally hosted or optimized). Desktop 1440/12 cols/max content 1280; tablet 768; mobile 390/4 cols. 4px spacing scale, strong editorial rhythm, restrained 0–8px radii.

Hero A: cinematic steel mould image or labeled abstract original SVG placeholder, asymmetrical headline 'Precision in every tool.' supporting copy: 'Plastic injection mould manufacturing and die repair in Delhi, backed by 30+ years of practical tooling experience.' Primary CTA Request a quote, secondary Explore capabilities. Hero B: same copy and conversion priorities with blueprint grid, annotated mould schematic, copper technical labels. Build both as local preview variants; select one hero before production. Prefer cinematic A with blueprint details if user approves.

Homepage story: navigation, hero, credibility strip (30+ founder years; ~8 business years), steel-to-component visualization, new manufacture vs repair, appliance specialization, industries, founder/workshop, in-house vs partner-supported capabilities, engineering anatomy, genuine repair comparison if assets exist, real case studies if approved, FAQs, quote/contact/footer. Use narrative layouts, large imagery and readable type. No fake stats, clients, before/after proof or machine ownership. On mobile prioritize copy/CTA over imagery.

Animation: static composition first, then controlled metallic highlight, image reveals, schematic stroke drawing and scroll progress. Avoid scroll hijacking; no motion required to access information. Honor prefers-reduced-motion, keyboard input, touch and non-WebGL fallback. Use SVG/CSS for conceptual mould core, cavity, clamping and ejection with approved engineering labels. A real GLB with separate named plates can be used later if supplied and verified. Lazy load optional 3D after user intent. Performance targets LCP <=2.5s, INP <=200ms, CLS <=0.1 in field data p75; Lighthouse is a lab diagnostic, not a field guarantee.

## V0.6 inner pages

The inner pages use the existing typography, gutters and copper accents. Split photographic heroes introduce company and service pages. The appliance story uses a wide image and a five-part component breakdown, followed by a static mould illustration. Medical and automotive pages foreground the application scope in the blueprint sections. Contact and quotation start with type and keep the forms close to the heading.

Workshop white backgrounds carry readable prose, FAQs and the material table. Blueprint backgrounds carry operations, workflow and technical details. Shared section headings, rule-based specification lists, breadcrumbs, labelled visual credits and contextual links keep the reading order predictable across layouts. Inner pages use CSS interaction states and native FAQ disclosures. The homepage and the lab retain their existing engineering interactions and deferred model loading.

The desktop header uses disclosure buttons for Services, Industries and Capabilities. The same panels appear inside the mobile menu. Tab follows the document order. Escape closes the active panel and restores focus to its trigger. A second Escape closes the mobile menu and restores focus to its toggle. Keyboard focus leaving the navigation, outside clicks and link selection also close the disclosures.

## V0.7D visual refinement

The homepage keeps the approved mould photograph and headline. The photograph has a single directional highlight at entry and a low-intensity inspection light while a desktop pointer moves over the hero. The heading moves by a fraction of a line and remains legible from its first frame. Wider routes use a quieter title entrance.

The services start with the two customer decisions and link directly to their preselected enquiry flows. Manufacturing images emphasize the cavity, while the repair rail and image framing emphasize inspection. The dark six-stage chapter connects raw steel with the corresponding component using credited images and a consistent technical index. Its heading stays in view on desktop. Mobile uses the same order in a static vertical layout. Capability and material treatments keep the machinery categories and selection criteria legible with touch, keyboard and reduced motion.

The interaction lab lives at `/preview/interaction-lab` when running the development server. It demonstrates the same interaction styles alongside the blueprint controls and manufacturing chapter. Production returns HTTP 404 for the lab.

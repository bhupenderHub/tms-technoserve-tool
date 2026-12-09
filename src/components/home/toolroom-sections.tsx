import { SectionHeading } from "@/components/home/section-heading";
import { ToolingPhoto } from "@/components/home/tooling-photo";
import { WorkshopGallery } from "@/components/home/workshop-gallery";
import { manufacturingProcess, materialConsiderations, operations, repairChecks } from "@/content/home";
import { repairPhoto } from "@/content/home-visuals";

export function CapabilitiesSection() {
  return (
    <section id="capabilities" className="home-section home-capabilities" aria-labelledby="capabilities-title">
      <div className="shell">
        <div className="home-intro-row">
          <SectionHeading id="capabilities-title" label="Workshop capabilities">The toolroom.</SectionHeading>
          <p>Conventional machining and fitting underpin the work in Nangloi, with specialist processes available through machining partners when a tool calls for them.</p>
        </div>
        <div className="home-capability-layout">
          <WorkshopGallery />
          <div className="home-operation-spec">
            {operations.map(({ title, steps }) => (
              <div key={title}>
                <h3>{title}</h3>
                <ul>{steps.map((step) => <li key={step}>{step}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FounderSection() {
  return (
    <section id="founder" className="home-section home-founder" aria-labelledby="founder-title">
      <div className="shell home-founder-layout" data-motion-group>
        <div className="home-founder-experience">
          <strong>30+</strong>
          <span>Years in tool and die work</span>
          <span className="home-motion-rule" data-reveal="rule" aria-hidden="true" />
        </div>
        <div className="home-founder-copy">
          <SectionHeading id="founder-title" label="Founder-led in Nangloi">What experience brings.</SectionHeading>
          <p>The founder brings more than three decades of practical tool and die experience to TMS. The company has operated for about eight years, building its work around new moulds and repairs for existing tools.</p>
          <p>That experience shapes the conversation before machining starts. A review of the part, its use and the condition of any existing tool helps define a practical scope.</p>
        </div>
      </div>
    </section>
  );
}

export function MaterialsSection() {
  return (
    <section className="home-section home-paper" aria-labelledby="materials-title">
      <div className="shell home-materials">
        <div>
          <SectionHeading id="materials-title" label="Material selection">The right steel for the job.</SectionHeading>
          <p>Tool material is discussed against the intended application and confirmed for each quotation.</p>
        </div>
        <div className="home-material-spec">
          {materialConsiderations.map(({ title, detail }, index) => (
            <details key={title} name="home-material-review" open={index === 0}>
              <summary>{title}<span aria-hidden="true" /></summary>
              <p>{detail}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function RepairSection() {
  return (
    <section className="home-section home-repair" aria-labelledby="repair-title">
      <div className="shell home-repair-layout">
        <div>
          <SectionHeading id="repair-title" label="Repair & restoration">Start with the tool’s condition.</SectionHeading>
          <p>A repair assessment traces the reported issue back to the tool. The scope depends on what inspection reveals and which surfaces or moving parts need attention.</p>
          <ul className="home-repair-checks">
            {repairChecks.map((check) => <li key={check}>{check}</li>)}
          </ul>
          <a className="home-text-link" href="#quotation">Discuss a mould repair <span aria-hidden="true">→</span></a>
        </div>
        <figure className="home-toolroom-image" data-motion-group>
          <ToolingPhoto photo={repairPhoto} reveal />
          <figcaption>{repairPhoto.caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}

export function ProcessSection() {
  return (
    <section className="home-section home-process" aria-labelledby="process-title">
      <div className="shell">
        <SectionHeading id="process-title" label="New mould manufacturing">From brief to handover.</SectionHeading>
        <ol className="home-process-list">
          {manufacturingProcess.map(({ title, detail }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

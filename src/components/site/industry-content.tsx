import Link from "next/link";
import { industriesContent } from "@/content/industries";
import { industryRoutes, quoteHref, serviceRoutes, type IndustrySlug } from "@/content/routes";
import { Action, ClosingCta, EditorialMedia, Faqs, PageHero, SectionHeading, SpecList } from "./editorial";

export function IndustryContent({ slug }: { slug: IndustrySlug }) {
  const industry = industryRoutes.find(item => item.slug === slug)!;
  const data = industriesContent[slug];
  const flagship = data.composition === "feature";
  const technical = data.composition === "specification";
  const quote = flagship ? "Request an appliance tooling quote" : "Request a tooling quote";

  return (
    <>
      <PageHero title={data.heading} lead={data.introduction} label={industry.label}
        trail={[{ label:"Industries", href:"/industries" }, { label:industry.label }]} image={data.image}
        composition={flagship ? "wide" : "split"}>
        <Action href={quoteHref("new", slug)}>{quote}</Action>
        <Action href={quoteHref("repair", slug)} secondary>Discuss an existing mould</Action>
      </PageHero>

      <section className={`site-section ${technical ? "site-blueprint" : "site-paper"}`}>
        <div className={`shell ${flagship ? "site-feature-layout" : "site-editorial-grid"}`}>
          <div className="site-copy-stack">
            <SectionHeading label={flagship ? "Appliance component breakdown" : "Application examples"}>
              {flagship ? "What the mould has to form." : technical ? "Define the interfaces." : "Where the tool fits."}
            </SectionHeading>
            {"scope" in data && <p className="site-scope">{data.scope}</p>}
          </div>
          {flagship
            ? <div className="site-feature-items">{data.applications.map(({title,text}) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div>
            : <SpecList items={data.applications} />}
        </div>
      </section>

      {flagship && <section className="site-section site-blueprint">
        <div className="shell site-editorial-grid site-engineering-detail">
          <EditorialMedia image={{
            src: "/home/motion/blueprint-metal.webp", width: 900, height: 600,
            alt:"Assembled conceptual mould with distinct clamping plates and locating ring",
            credit:"Procedural tooling model · Conceptual geometry",
          }} />
          <div className="site-copy-stack">
            <SectionHeading label="Core, cavity and release">The tool behind the housing.</SectionHeading>
            <p>The cavity forms the outside profile and the core shapes the inside. Guide pillars align the tool halves, and ejector pins help release the component after opening.</p>
            <Action href="/#anatomy" secondary>Explore the mould anatomy</Action>
          </div>
        </div>
      </section>}

      <section className={`site-section ${technical ? "site-paper" : "site-dark"}`}>
        <div className="shell site-editorial-grid">
          <SectionHeading label="Tooling review">{flagship ? "Fit, finish and tool condition." : "What to review before tooling."}</SectionHeading>
          <div className="site-copy-stack">
            <SpecList items={data.considerations} />
            <Action href="/capabilities#tool-materials" secondary>Review materials and capabilities</Action>
          </div>
        </div>
      </section>

      <section className="site-section site-paper">
        <div className="shell site-editorial-grid">
          <SectionHeading>New tools and existing moulds.</SectionHeading>
          <div className="site-copy-stack">
            <p>TMS manufactures tools that form the plastic component and assesses existing tools for repair. The work starts with an agreed tooling scope.</p>
            <ul className="site-index">
              <li><Link href={serviceRoutes.new.href} prefetch={false}>New mould manufacturing<span aria-hidden="true">→</span></Link></li>
              <li><Link href={serviceRoutes.repair.href} prefetch={false}>Mould and die repair<span aria-hidden="true">→</span></Link></li>
            </ul>
          </div>
        </div>
      </section>

      <Faqs items={data.faqs} />
      <ClosingCta title={flagship ? "Start an appliance tooling brief." : "Discuss the component."}
        text="Share the intended use, requirements and whether you need a new mould or an assessment of an existing tool."
        href={quoteHref("new", slug)} action={quote} secondaryHref={quoteHref("repair", slug)} secondaryLabel="Request a repair assessment" />
    </>
  );
}

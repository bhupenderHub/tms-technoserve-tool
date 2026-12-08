import Link from "next/link";
import { inHouse, partnerMachining } from "@/content/capabilities";
import { industryRoutes, quoteHref, serviceRoutes, type ServiceKind } from "@/content/routes";
import { servicePages } from "@/content/services";
import { Action, ClosingCta, Faqs, PageHero, SectionHeading, SpecList } from "./editorial";
import { ToolingProcess } from "./tooling-process";

export function ServiceContent({ kind }: { kind: ServiceKind }) {
  const data = servicePages[kind];
  const manufacturing = kind === "new";
  const action = manufacturing ? "Request a manufacturing quote" : "Request a repair assessment";

  return (
    <>
      <PageHero title={data.heading} lead={data.introduction} label={serviceRoutes[kind].label} image={data.image}
        trail={[{ label:"Services", href:"/services" }, { label:serviceRoutes[kind].label }]}>
        <Action href={quoteHref(kind)}>{action}</Action>
        <Action href={manufacturing ? "/capabilities" : "#assessment"} secondary>{manufacturing ? "See capabilities" : "See how assessment works"}</Action>
      </PageHero>

      <section className="site-section site-paper">
        <div className="shell site-editorial-grid">
          <SectionHeading label={manufacturing ? "Tool applications" : "Common tooling issues"}>
            {manufacturing ? "Where the mould starts." : "What inspection can reveal."}
          </SectionHeading>
          <SpecList items={data.applications} />
        </div>
      </section>

      {manufacturing ? <>
        <ToolingProcess />
        <section className="site-section site-dark">
          <div className="shell">
            <SectionHeading label="Machining and fitting">Operations matched to the tool.</SectionHeading>
            <div className="site-operation-columns">
              <div><h3>In-house</h3><ul>{inHouse.map(({title}) => <li key={title}>{title}</li>)}</ul></div>
              <div><h3>Partner-supported</h3><ul>{partnerMachining.map(({title}) => <li key={title}>{title}</li>)}</ul></div>
            </div>
            <div className="site-actions">
              <Action href="/capabilities#tool-materials" secondary>Review material considerations</Action>
              <Action href="/industries/mixer-grinder-juicer" secondary>Explore appliance tooling</Action>
            </div>
          </div>
        </section>
      </> : null}

      <section id="assessment" className="site-section site-blueprint">
        <div className="shell site-editorial-grid">
          <SectionHeading label={manufacturing ? "Requirements and costing" : "Assessment process"}>
            {manufacturing ? "Define the work before quoting." : "Repair or replace?"}
          </SectionHeading>
          {manufacturing ? <SpecList items={data.scope} /> : (
            <ol className="site-steps">
              {data.scope.map(({title,text}) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
            </ol>
          )}
        </div>
      </section>

      {manufacturing && <section className="site-section site-paper">
        <div className="shell site-editorial-grid">
          <SectionHeading>Find your application.</SectionHeading>
          <ul className="site-index">
            {industryRoutes.map(({slug,label}) => <li key={slug}><Link href={`/industries/${slug}`} prefetch={false}>{label}<span aria-hidden="true">→</span></Link></li>)}
          </ul>
        </div>
      </section>}

      <Faqs items={data.faqs} />
      <ClosingCta title={manufacturing ? "Tell us about the part." : "Show us where the issue begins."}
        text={manufacturing ? "Bring the component description, intended use and any material or production requirements you already know." : "Start with the affected component, what you see during production and the condition of the existing tool."}
        href={quoteHref(kind)} action={action}
        secondaryHref={manufacturing ? serviceRoutes.repair.href : serviceRoutes.new.href}
        secondaryLabel={manufacturing ? "Existing tool repair" : "New mould manufacturing"} />
    </>
  );
}

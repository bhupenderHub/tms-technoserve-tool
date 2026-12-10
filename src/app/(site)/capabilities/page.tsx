import { Action, ClosingCta, PageHero, SectionHeading, SpecList } from "@/components/site/editorial";
import { approvedPhoto, businessAssets } from "@/content/business-assets";
import { ToolingProcess } from "@/components/site/tooling-process";
import { inHouse, partnerMachining, toolMaterials } from "@/content/capabilities";
import { serviceRoutes } from "@/content/routes";
import { pageCopy } from "@/content/site-copy";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/capabilities", pageCopy.capabilities);

export default function CapabilitiesPage() {
  const workshop = approvedPhoto(businessAssets.workshop?.find(photo => photo.publication === "approved"));
  return (
    <>
      <PageHero title="Inside the toolroom." lead="Conventional machining, grinding and fitting in Nangloi, with partner-supported operations when the tool geometry calls for them."
        label="Technical capabilities" trail={[{ label:"Capabilities" }]} image={workshop ?? pageCopy.capabilities.image}>
        <Action href="#in-house">In-house operations</Action>
        <Action href="#tool-materials" secondary>Tool materials</Action>
      </PageHero>
      <section id="in-house" className="site-section site-paper">
        <div className="shell site-editorial-grid">
          <SectionHeading label="In-house operations">Machining, fitting and assembly.</SectionHeading>
          <SpecList items={inHouse} />
        </div>
      </section>
      <section id="partner-machining" className="site-section site-blueprint">
        <div className="shell site-editorial-grid">
          <SectionHeading label="Partner-supported operations">Processes matched to the feature.</SectionHeading>
          <SpecList items={partnerMachining} />
        </div>
      </section>
      <section id="tool-materials" className="site-section site-paper">
        <div className="shell">
          <SectionHeading label="Material selection">Tooling steel considerations.</SectionHeading>
          <p className="site-section-lead">These grades illustrate typical applications. Confirm availability, suitability and the actual specification during assessment.</p>
          <table className="site-material-table">
            <caption className="sr-only">Tooling material categories, typical applications and project review factors</caption>
            <thead><tr><th scope="col">Grade</th><th scope="col">Typical application</th><th scope="col">What to review</th></tr></thead>
            <tbody>{toolMaterials.map(({grade,use,review}) => <tr key={grade}><th scope="row">{grade}</th><td>{use}</td><td>{review}</td></tr>)}</tbody>
          </table>
          <Action href="/insights" secondary>Prepare for a material review</Action>
        </div>
      </section>
      <ToolingProcess />
      <ClosingCta title="Define what your tool needs." text="Share the component, critical features and any material or finish requirements for technical assessment."
        href="/request-quote" action="Prepare a technical enquiry" secondaryHref={serviceRoutes.new.href} secondaryLabel="Explore the manufacturing service" />
    </>
  );
}

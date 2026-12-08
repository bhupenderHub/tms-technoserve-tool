import { Action, ClosingCta, EditorialMedia, PageHero, SectionHeading } from "@/components/site/editorial";
import { quoteHref, serviceRoutes } from "@/content/routes";
import { images, pageCopy } from "@/content/site-copy";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/services", pageCopy.services);

export default function ServicesPage() {
  return (
    <>
      <PageHero title="New moulds. Working tools." lead="Two tooling paths from the Nangloi toolroom. Develop an injection mould for a new component or assess a tool already in production."
        label="Injection mould services" trail={[{ label:"Services" }]} image={images.mould}>
        <Action href="#new-mould">I need a new mould</Action>
        <Action href="#existing-mould" secondary>I need a repair</Action>
      </PageHero>
      <section id="new-mould" className="site-section site-paper">
        <div className="shell site-editorial-grid">
          <SectionHeading label="New tooling">Start with the component.</SectionHeading>
          <div className="site-copy-stack">
            <p>Bring the part geometry, intended resin and functional requirements. TMS can help scope the mould, the machining and the fitting needed to make the tool.</p>
            <div className="site-actions">
              <Action href={serviceRoutes.new.href}>Explore mould manufacturing</Action>
              <Action href={quoteHref("new")} secondary>Request a new mould quote</Action>
            </div>
          </div>
        </div>
      </section>
      <section id="existing-mould" className="site-section site-blueprint">
        <div className="shell site-editorial-grid site-repair-overview">
          <EditorialMedia image={images.inspection} />
          <div className="site-copy-stack">
            <SectionHeading label="Existing tooling">Start with the production symptom.</SectionHeading>
            <p>Describe what is happening and where it appears. Inspection helps isolate guiding, ejection, fit, wear or surface concerns before deciding whether repair is practical.</p>
            <div className="site-actions">
              <Action href={serviceRoutes.repair.href}>Explore mould and die repair</Action>
              <Action href={quoteHref("repair")} secondary>Request a repair assessment</Action>
            </div>
          </div>
        </div>
      </section>
      <ClosingCta title="Put the scope in writing." text="A short brief about the component or affected tool helps the technical review start in the right place."
        href="/request-quote" action="Prepare a quotation brief" secondaryHref="/capabilities" secondaryLabel="See capabilities" />
    </>
  );
}

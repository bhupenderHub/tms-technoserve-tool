import { Action, ClosingCta, PageHero, SectionHeading, SpecList } from "@/components/site/editorial";
import { site } from "@/content/site";
import { images, pageCopy } from "@/content/site-copy";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/about", pageCopy.about);

export default function AboutPage() {
  return (
    <>
      <PageHero title="Practical toolmaking, from Nangloi." lead="A founder-led toolroom for custom plastic injection moulds and die repair, with a particular focus on mixer grinders and juicers."
        label="About TMS Technoserve Tool" trail={[{ label:"About" }]} image={images.workshop}>
        <Action href="/contact">Contact the toolroom</Action>
      </PageHero>
      <section className="site-section site-paper">
        <div className="shell">
          <dl className="site-history">
            <div><dt>Founder experience in tool and die work</dt><dd>{site.founderExperience}</dd></div>
            <div><dt>Reported company operating history</dt><dd>{site.operationsHistory}</dd></div>
          </dl>
          <div className="site-editorial-grid site-about-story">
            <SectionHeading label="Company and founder">A toolroom built around the work.</SectionHeading>
            <div className="site-copy-stack">
              <p>TMS operates from Rishal Garden, Nangloi, Delhi. The company’s operating history began after the founder had already gained years of practical experience with tooling. Its two core services are new mould manufacturing and repair of existing moulds and dies.</p>
              <p>The founder reports past experience with mould projects weighing roughly 250–500 kg. Handling for a current job is assessed individually.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="site-section site-blueprint">
        <div className="shell site-editorial-grid">
          <SectionHeading label="Toolroom approach">Make the scope fit the part.</SectionHeading>
          <SpecList items={[
            {title:"Plan around the application",text:"Review how the part fits, where it shows and what production use requires before defining the tool."},
            {title:"Spend where the tool needs it",text:"Use conventional machining and fitting where suitable. Draw on partner machining where part geometry or access requires it."},
            {title:"Keep repair practical",text:"Inspect the affected feature and the surrounding tool condition before recommending the scope of work."},
            {title:"Direction",text:"Build on appliance tooling experience and make technical requirements easier for customers to communicate at the start of a project."},
          ]} />
        </div>
      </section>
      <ClosingCta title="Discuss your tooling requirements." text="Start with the component or existing mould, its intended application and the work you need."
        href="/contact" action="Contact TMS" secondaryHref="/services" secondaryLabel="Compare services" />
    </>
  );
}

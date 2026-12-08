import Link from "next/link";
import { Action, ClosingCta, EditorialMedia, PageHero, SectionHeading } from "@/components/site/editorial";
import { industriesContent } from "@/content/industries";
import { industryRoutes, quoteHref } from "@/content/routes";
import { images, pageCopy } from "@/content/site-copy";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/industries", pageCopy.industries);

export default function IndustriesPage() {
  return (
    <>
      <PageHero title="Tools shaped by application." lead="Mixer grinders and juicers are the core specialization. TMS also assesses tooling for a range of other plastic components."
        label="Industries" trail={[{ label:"Industries" }]} image={images.steel} composition="wide">
        <Action href="/industries/mixer-grinder-juicer">Explore appliance tooling</Action>
        <Action href="#other-industries" secondary>Other applications</Action>
      </PageHero>
      <section className="site-section site-blueprint">
        <div className="shell site-editorial-grid">
          <SectionHeading label="Core specialization">Mixer grinders, juicers and kitchen appliances.</SectionHeading>
          <div className="site-copy-stack">
            <p>Housings, lids and drive components each place different demands on fit, finish and release. The mould provides the geometry that gives the plastic part those features.</p>
            <Action href="/industries/mixer-grinder-juicer">See the appliance component breakdown</Action>
          </div>
        </div>
      </section>
      <section id="other-industries" className="site-section site-paper">
        <div className="shell">
          <SectionHeading>Other application areas.</SectionHeading>
          <ul className="site-industry-gallery">
            {industryRoutes.slice(1).map(({ slug, label }) => (
              <li key={slug}>
                <EditorialMedia image={industriesContent[slug].image} />
                <h3><Link href={`/industries/${slug}`} prefetch={false}>{label} <span aria-hidden="true">→</span></Link></h3>
                <p>{industriesContent[slug].introduction}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <ClosingCta title="Start with your part." text="Share what the component does, what it fits and whether you need a new mould or an assessment of an existing tool."
        href={quoteHref("new")} action="Request a tooling quote" secondaryHref="/services" secondaryLabel="Compare services" />
    </>
  );
}

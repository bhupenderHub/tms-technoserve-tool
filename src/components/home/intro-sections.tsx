import Link from "next/link";
import { MouldAnatomy } from "@/components/engineering/mould-anatomy";
import { Masterpiece, SteelToProduct } from "@/components/engineering/tooling-visuals";
import { SectionHeading } from "@/components/home/section-heading";
import { BlueprintSequence } from "@/components/home/blueprint-sequence";
import { ManufacturingStory } from "@/components/home/manufacturing-story";
import { ToolingPhoto } from "@/components/home/tooling-photo";
import { applianceApplications, credibility, services } from "@/content/home";
import { servicePhotos } from "@/content/home-visuals";
import { industryRoutes, quoteHref, serviceRoutes } from "@/content/routes";
import { EngineeringEntry } from "@/features/engineering-experience/engineering-entry";

export function HomeHero() {
  return (
    <section className="home-hero" aria-labelledby="home-title">
      <div className="shell home-hero-layout">
        <div className="home-hero-copy">
          <p className="home-label">Plastic injection mould tooling</p>
          <h1 id="home-title">
            <span className="home-hero-line"><span>Precision in</span></span>{" "}
            <span className="home-hero-line"><em>every tool.</em></span>
          </h1>
          <p>Plastic injection mould manufacturing and die repair in Nangloi, Delhi. Specialists in mixer grinder, juicer and kitchen appliance tooling.</p>
          <div className="home-hero-actions">
            <a className="home-button" href="#quotation">Request a Quote <span aria-hidden="true">→</span></a>
            <a className="home-text-link" href="#capabilities">Explore Capabilities <span aria-hidden="true">↓</span></a>
          </div>
        </div>
      </div>
      <Masterpiece />
    </section>
  );
}

export function CredibilityBand() {
  return (
    <dl className="shell home-credibility" aria-label="Company at a glance">
      {credibility.map(({ value, label }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ServicesSection() {
  return (
    <section id="services" className="home-section home-paper" aria-labelledby="services-title">
      <div className="shell">
        <div className="home-intro-row">
          <SectionHeading id="services-title" label="Toolmaking & repair">New moulds.<br />Working tools.</SectionHeading>
          <p>From the first component brief to a mould that needs attention, TMS scopes the work around the part, the tooling and your production needs.</p>
        </div>
        <div className="home-services" data-motion-group>
          {services.map(({ id, title, detail, action }, index) => {
            const photo = servicePhotos[id];
            return (
              <article key={id} data-service={id}>
                <h3><span aria-hidden="true">0{index + 1}</span>{title}</h3>
                <figure>
                  <ToolingPhoto photo={photo} reveal />
                  <figcaption className="home-visual-credit">{photo.caption}</figcaption>
                </figure>
                <p>{detail}</p>
                <Link className="home-text-link" href={serviceRoutes[id === "repair" ? "repair" : "new"].href} prefetch={false}>
                  {id === "repair" ? "Explore the repair process" : "Explore new mould manufacturing"}
                </Link>
                <Link className="home-text-link" href={quoteHref(id === "repair" ? "repair" : "new")} prefetch={false}>{action} <span aria-hidden="true">→</span></Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function BlueprintSection() {
  return (
    <section className="home-section home-blueprint" aria-labelledby="blueprint-title">
      <div className="shell home-blueprint-layout">
        <div data-motion-group>
          <span className="home-motion-rule" data-reveal="rule" aria-hidden="true" />
          <SectionHeading id="blueprint-title">Blueprint<br />to steel.</SectionHeading>
          <p>Follow the same mould from a projected drawing through machined surfaces to the complete assembly.</p>
        </div>
        <BlueprintSequence />
      </div>
    </section>
  );
}

export function AnatomySection() {
  return (
    <section id="anatomy" className="home-section home-anatomy" aria-labelledby="anatomy-title">
      <div className="shell home-anatomy-layout">
        <div className="home-anatomy-intro">
          <SectionHeading id="anatomy-title" label="Injection mould design">Anatomy of<br />precision.</SectionHeading>
          <p>See how a polished cavity, moving core and ejector assembly work together. Switch views or select a component to inspect it.</p>
          <Link href="/preview/engineering-lab" prefetch={false} className="home-text-link">Engineering lab <span aria-hidden="true">→</span></Link>
        </div>
        <EngineeringEntry guided><MouldAnatomy /></EngineeringEntry>
      </div>
    </section>
  );
}

export function ApplianceSection() {
  return (
    <section id="appliance-tooling" className="home-section home-paper home-appliances" aria-labelledby="appliance-title">
      <div className="shell">
        <div className="home-intro-row">
          <SectionHeading id="appliance-title" label="Appliance tooling">From steel<br />to product.</SectionHeading>
          <p>Mixer grinder and juicer components often depend on ribs, bosses and shaped housings. TMS manufactures the moulds that form these features.</p>
        </div>
        <SteelToProduct />
        <ManufacturingStory />
        <ul className="home-appliance-list" aria-label="Appliance applications">
          {applianceApplications.map((application) => <li key={application}>{application}</li>)}
        </ul>
      </div>
    </section>
  );
}

export function IndustriesSection() {
  return (
    <section id="industries" className="home-industries home-paper" aria-labelledby="industries-title">
      <div className="shell home-industries-layout">
        <div>
          <SectionHeading id="industries-title">Other industries served</SectionHeading>
          <a className="home-text-link" href="#appliance-tooling">Appliance specialization <span aria-hidden="true">↑</span></a>
        </div>
        <ul>
          {industryRoutes.slice(1).map(({ slug, label }) => (
            <li key={slug}><Link href={`/industries/${slug}`} prefetch={false}>{label}<span aria-hidden="true">→</span></Link></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

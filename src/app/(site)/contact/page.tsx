import { Action, PageHero, SectionHeading } from "@/components/site/editorial";
import { contactDetails } from "@/content/contact";
import { quoteHref } from "@/content/routes";
import { site } from "@/content/site";
import { pageCopy } from "@/content/site-copy";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/contact", pageCopy.contact);

export default function ContactPage() {
  const details = contactDetails();
  return (
    <>
      <PageHero title="Contact the toolroom." lead="Speak to TMS about new injection mould tooling or assessment of an existing mould and die."
        label="Nangloi, Delhi" trail={[{ label:"Contact" }]}>
        <Action href="/request-quote">Prepare an enquiry</Action>
      </PageHero>
      <section className="site-section site-paper">
        <div className="shell site-editorial-grid">
          <SectionHeading label="Toolroom location">{site.name}</SectionHeading>
          <div className="site-copy-stack site-contact-lines">
            <address>{details.addressLabel}</address>
            {(details.phone || details.email || details.hours || details.registeredName || details.whatsappHref || details.serviceAreas.length > 0) && <dl className="site-specs">
              {details.registeredName && <div><dt>Registered name</dt><dd>{details.registeredName}</dd></div>}
              {details.phone && <div><dt>Phone</dt><dd><a data-acquisition="phone_click" href={details.phone.href}>{details.phone.label}</a></dd></div>}
              {details.email && <div><dt>Email</dt><dd><a href={`mailto:${details.email}`}>{details.email}</a></dd></div>}
              {details.whatsappHref && <div><dt>WhatsApp</dt><dd><a data-acquisition="whatsapp_click" href={details.whatsappHref}>Message the toolroom</a></dd></div>}
              {details.serviceAreas.length > 0 && <div><dt>Service areas</dt><dd>{details.serviceAreas.join(", ")}</dd></div>}
              {details.hours && <div><dt>Business hours</dt><dd>{details.hours}</dd></div>}
            </dl>}
            {details.mapHref && <a className="site-action site-action-secondary" href={details.mapHref}>View workshop location <span aria-hidden="true">→</span></a>}
            {details.profileHref && <a className="site-action site-action-secondary" href={details.profileHref}>Google Business Profile</a>}
            {details.profiles.length > 0 && <ul className="site-resource-list">
              {details.profiles.map(href => <li key={href}><a href={href}>
                {site.name} profile on {new URL(href).hostname.replace(/^www\./, "")}
              </a></li>)}
            </ul>}
          </div>
        </div>
      </section>
      <section className="site-section site-blueprint">
        <div className="shell">
          <SectionHeading>Choose an enquiry type.</SectionHeading>
          <div className="site-operation-columns">
            <div><h3>Make a new mould</h3><p>Start with the component, its intended use and the requirements you know.</p><Action href={quoteHref("new")}>New mould enquiry</Action></div>
            <div><h3>Assess an existing tool</h3><p>Describe the reported symptom, affected feature and urgency.</p><Action href={quoteHref("repair")}>Repair enquiry</Action></div>
            {details.profileHref && <a className="site-action site-action-secondary" href={details.profileHref}>Google Business Profile</a>}
            {details.profiles.length > 0 && <ul className="site-resource-list">
              {details.profiles.map(href => <li key={href}><a href={href}>
                {site.name} profile on {new URL(href).hostname.replace(/^www\./, "")}
              </a></li>)}
            </ul>}
          </div>
        </div>
      </section>
    </>
  );
}

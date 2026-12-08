import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { EditorialImage, Faq, TextItem } from "@/content/site-copy";

type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items }: { items: readonly Crumb[] }) {
  return (
    <nav className="site-breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li><Link href="/" prefetch={false}>Home</Link></li>
        {items.map(({ label, href }) => <li key={label}>
          {href ? <Link href={href} prefetch={false}>{label}</Link> : <span aria-current="page">{label}</span>}
        </li>)}
      </ol>
    </nav>
  );
}

export function Action({ href, children, secondary = false }: { href: string; children: ReactNode; secondary?: boolean }) {
  return <Link className={secondary ? "site-action site-action-secondary" : "site-action"} href={href} prefetch={false}>
    {children} <span aria-hidden="true">→</span>
  </Link>;
}

export function EditorialMedia({ image, priority = false }: { image: EditorialImage; priority?: boolean }) {
  return (
    <figure className="site-media">
      <div>
        <Image src={image.src} alt={image.alt} width={image.width} height={image.height}
          style={image.position ? { objectPosition: image.position } : undefined}
          preload={priority} unoptimized />
      </div>
      <figcaption>{image.credit}</figcaption>
    </figure>
  );
}

export function PageHero({ title, lead, label, trail, image, composition = "split", children }: {
  title: string; lead: string; label?: string; trail: readonly Crumb[]; image?: EditorialImage;
  composition?: "split" | "wide"; children?: ReactNode;
}) {
  return (
    <section className={`site-hero site-hero-${image ? composition : "type"}`}>
      <div className="shell">
        <Breadcrumbs items={trail} />
        <div className="site-hero-grid">
          <div className="site-hero-copy">
            {label && <p className="site-kicker">{label}</p>}
            <h1>{title}</h1>
            <p className="site-hero-lead">{lead}</p>
            {children && <div className="site-actions">{children}</div>}
          </div>
          {image && <EditorialMedia image={image} priority />}
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({ id, children, label }: { id?: string; children: ReactNode; label?: string }) {
  return (
    <div className="site-section-heading">
      {label && <p className="site-kicker">{label}</p>}
      <h2 id={id}>{children}</h2>
    </div>
  );
}

export function SpecList({ items }: { items: readonly TextItem[] }) {
  return <dl className="site-specs">
    {items.map(({ title, text }) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
  </dl>;
}

export function Faqs({ items }: { items: readonly Faq[] }) {
  return (
    <section className="site-section site-paper" aria-labelledby="page-faqs">
      <div className="shell site-editorial-grid">
        <SectionHeading id="page-faqs">Frequently asked questions.</SectionHeading>
        <div className="site-faqs">
          {items.map(({ question, answer }) => (
            <details key={question}><summary>{question}<span aria-hidden="true" /></summary><p>{answer}</p></details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ClosingCta({ title, text, href, action, secondaryHref, secondaryLabel }: {
  title: string; text: string; href: string; action: string; secondaryHref?: string; secondaryLabel?: string;
}) {
  return (
    <section className="site-section site-cta-band" aria-labelledby="page-next-step">
      <div className="shell site-editorial-grid">
        <SectionHeading id="page-next-step">{title}</SectionHeading>
        <div>
          <p>{text}</p>
          <div className="site-actions">
            <Action href={href}>{action}</Action>
            {secondaryHref && secondaryLabel && <Action href={secondaryHref} secondary>{secondaryLabel}</Action>}
          </div>
        </div>
      </div>
    </section>
  );
}

import { businessInformation } from "../../content/business-information.ts";
import { site } from "../../content/site.ts";

const schema = "https://schema.org";

export function serializeJsonLd(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

export function businessGraph(origin: string, business = businessInformation()) {
  const url = new URL("/", origin).href;
  const id = `${url}#organization`;
  const { address, geo } = business;
  const profiles = [...new Set([...business.profiles, ...(business.profileHref ? [business.profileHref] : [])])];
  return {
    "@context": schema,
    "@graph": [
      {
        "@type": address ? ["Organization", "LocalBusiness"] : "Organization",
        "@id": id,
        url,
        name: business.name,
        description: site.description,
        legalName: business.registeredName,
        location: { "@type": "Place", name: site.neighbourhood },
        telephone: business.phone?.href.slice(4),
        email: business.email,
        hasMap: address ? business.mapHref : undefined,
        sameAs: profiles.length ? profiles : undefined,
        address: address && {
          "@type": "PostalAddress", streetAddress: address.street, addressLocality: address.locality,
          addressRegion: address.region, postalCode: address.postalCode, addressCountry: address.country,
        },
        geo: geo && { "@type": "GeoCoordinates", ...geo },
        areaServed: business.serviceAreas.length ? business.serviceAreas.map(name => ({ "@type": "Place", name })) : undefined,
      },
      {
        "@type": "WebSite", "@id": `${url}#website`, url, name: site.name, inLanguage: "en-IN",
        publisher: { "@id": id },
      },
    ],
  };
}

export type Breadcrumb = { label: string; href?: string };

export function breadcrumbGraph(origin: string, crumbs: readonly Breadcrumb[]) {
  return {
    "@context": schema, "@type": "BreadcrumbList",
    itemListElement: [{ label: "Home", href: "/" }, ...crumbs].map(({ label, href }, index) => ({
      "@type": "ListItem", position: index + 1, name: label, item: href ? new URL(href, origin).href : undefined,
    })),
  };
}

export function serviceGraph(origin: string, path: string, name: string, description: string) {
  const url = new URL(path, origin).href;
  return {
    "@context": schema, "@type": "Service", "@id": `${url}#service`, url, name, serviceType: name, description,
    provider: { "@id": `${new URL("/", origin).href}#organization` },
  };
}

export function articleGraph(origin: string, path: string, article: {
  title: string; description: string; author?: string; published?: string; modified?: string;
}) {
  const url = new URL(path, origin).href;
  return {
    "@context": schema, "@type": "Article", "@id": `${url}#article`, mainEntityOfPage: url,
    headline: article.title, description: article.description, datePublished: article.published, dateModified: article.modified, inLanguage: "en-IN",
    author: { "@type": "Person", name: article.author },
    publisher: { "@id": `${new URL("/", origin).href}#organization` },
    image: new URL("/brand/tms-tooling-share.jpg", origin).href,
  };
}

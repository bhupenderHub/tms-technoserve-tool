import type { Metadata } from "next";
import { site } from "@/content/site";
import { serviceRoutes } from "@/content/routes";
import type { PageCopy } from "@/content/site-copy";
import { getSearchSettings } from "./search-settings";

const search = getSearchSettings();

const openGraph = {
  type: "website" as const, siteName: site.name, locale: "en_IN",
};

const socialCards = {
  [serviceRoutes.new.href]: { path: "/brand/mould-manufacturing-share.jpg", alt: "TMS custom plastic injection mould manufacturing in Delhi, illustrated with a conceptual steel mould" },
  [serviceRoutes.repair.href]: { path: "/brand/mould-repair-share.jpg", alt: "TMS mould and die repair in Delhi, illustrated with a conceptual tooling inspection" },
  "/industries/mixer-grinder-juicer": { path: "/brand/appliance-tooling-share.jpg", alt: "TMS appliance tooling, illustrated with a conceptual steel tool and moulded housing" },
} as const;

function socialMetadata(path: string, title: string, description: string, type: "website" | "article" = "website") {
  const card = socialCards[path as keyof typeof socialCards] ?? {
    path: "/brand/tms-tooling-share.jpg",
    alt: "TMS Technoserve Tool, injection mould tooling and die repair in Delhi with a conceptual steel mould",
  };
  const images = search.origin ? [{ url: new URL(card.path, search.origin).href, width: 1200, height: 630, alt: card.alt }] : undefined;
  return {
    openGraph: { ...openGraph, type, title, description, images, url: search.origin ? new URL(path, search.origin).href : undefined },
    twitter: { card: "summary_large_image" as const, title, description, images },
  };
}

export const siteMetadata: Metadata = {
  title: {
    default: `${site.name} | Mould Manufacturing & Die Repair`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  icons: { icon: { url: "/brand/tms-mark.svg", type: "image/svg+xml" }, apple: "/brand/tms-apple-touch.png" },
  ...(search.origin ? { metadataBase: new URL(search.origin) } : {}),
  ...socialMetadata("/", site.name, site.description),
  robots: { index: search.indexable, follow: search.indexable },
};

export function pageMetadata(path: string, { title, description }: PageCopy, allowIndex = true, type: "website" | "article" = "website"): Metadata {
  const url = search.origin ? new URL(path, search.origin).href : undefined;
  return {
    title,
    description,
    ...(url ? { alternates: { canonical: url } } : {}),
    ...socialMetadata(path, title, description, type),
    robots: { index: search.indexable && allowIndex, follow: search.indexable },
  };
}

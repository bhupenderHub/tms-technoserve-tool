import type { Metadata } from "next";
import { site } from "@/content/site";
import type { PageCopy } from "@/content/site-copy";
import { getSearchSettings } from "./search-settings";

const search = getSearchSettings();

const openGraph = {
  type: "website" as const, siteName: site.name, locale: "en_IN",
};

export const siteMetadata: Metadata = {
  title: {
    default: `${site.name} | Mould Manufacturing & Die Repair`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  icons: { icon: "/preview/icon.svg" },
  ...(search.origin ? { metadataBase: new URL(search.origin) } : {}),
  openGraph: { ...openGraph, title: site.name, description: site.description },
  robots: { index: search.indexable, follow: search.indexable },
};

export function pageMetadata(path: string, copy: PageCopy, allowIndex = true): Metadata {
  const { title, description, image } = copy;
  const url = search.origin ? new URL(path, search.origin).href : undefined;
  return {
    title,
    description,
    ...(url ? { alternates: { canonical: url } } : {}),
    openGraph: {
      ...openGraph, title, description, url,
      ...(search.origin && image ? {
        images: [{ url: new URL(image.src, search.origin).href, width: image.width, height: image.height, alt: image.alt }],
      } : {}),
    },
    robots: { index: search.indexable && allowIndex, follow: search.indexable },
  };
}

import type { MetadataRoute } from "next";
import { getSearchSettings } from "@/lib/search-settings";

export default function robots(): MetadataRoute.Robots {
  const { origin, indexable } = getSearchSettings();
  // Crawlers can read each page's noindex directive, including preview routes.
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(indexable && origin ? { sitemap: new URL("/sitemap.xml", origin).href } : {}),
  };
}

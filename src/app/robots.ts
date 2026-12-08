import type { MetadataRoute } from "next";
import { getSearchSettings } from "@/lib/search-settings";

export default function robots(): MetadataRoute.Robots {
  const { origin, indexable } = getSearchSettings();
  return indexable && origin
    ? { rules: { userAgent: "*", allow: "/" }, sitemap: new URL("/sitemap.xml", origin).href }
    : { rules: { userAgent: "*", disallow: "/" } };
}

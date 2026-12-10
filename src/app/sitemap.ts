import type { MetadataRoute } from "next";
import { articleHref, publishedArticles } from "@/content/editorial";
import { publicRoutes } from "@/content/routes";
import { getSearchSettings } from "@/lib/search-settings";

export default function sitemap(): MetadataRoute.Sitemap {
  const { origin, indexable } = getSearchSettings();
  if (!origin || !indexable) return [];
  return [
    ...publicRoutes.filter(path => path !== "/request-quote").map(path => ({ url: new URL(path, origin).href })),
    ...publishedArticles().map(article => ({ url: new URL(articleHref(article.slug), origin).href, lastModified: article.modified })),
  ];
}

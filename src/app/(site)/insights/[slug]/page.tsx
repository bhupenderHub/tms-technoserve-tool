import { notFound } from "next/navigation";
import { Action, PageHero } from "@/components/site/editorial";
import { articleHref, publishedArticles } from "@/content/editorial";
import { serviceRoutes } from "@/content/routes";
import { JsonLd } from "@/features/seo/json-ld";
import { articleGraph } from "@/features/seo/structured-data";
import { pageMetadata } from "@/lib/metadata";
import { getSearchSettings } from "@/lib/search-settings";

type Props = { params: Promise<{ slug: string }> };

function getArticle(slug: string) {
  return publishedArticles().find(article => article.slug === slug) ?? notFound();
}

export function generateStaticParams() {
  return publishedArticles().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const article = getArticle((await params).slug);
  return pageMetadata(articleHref(article.slug), article, true, "article");
}

export default async function ArticlePage({ params }: Props) {
  const article = getArticle((await params).slug);
  const { origin, indexable } = getSearchSettings();
  return (
    <article>
      {origin && indexable && <JsonLd data={articleGraph(origin, articleHref(article.slug), article)} />}
      <PageHero title={article.title} label="Tooling knowledge centre" lead={article.description}
        trail={[{ label: "Insights", href: "/insights" }, { label: article.title }]} />
      <section className="site-section site-paper">
        <div className="shell site-copy-stack">
          <p>By {article.author} · Updated <time dateTime={article.modified}>{article.modified}</time></p>
          {article.body?.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          <ul className="site-resource-list">
            {article.services.map(service => <li key={service}><Action secondary href={serviceRoutes[service].href}>
              {serviceRoutes[service].label}
            </Action></li>)}
          </ul>
        </div>
      </section>
    </article>
  );
}

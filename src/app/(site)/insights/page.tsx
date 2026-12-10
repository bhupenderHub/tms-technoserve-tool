import { Action, ClosingCta, PageHero, SectionHeading, SpecList } from "@/components/site/editorial";
import { articleHref, publishedArticles } from "@/content/editorial";
import { serviceRoutes } from "@/content/routes";
import { pageCopy } from "@/content/site-copy";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/insights", pageCopy.insights);

export default function InsightsPage() {
  const articles = publishedArticles();
  return (
    <>
      <PageHero title="A better tooling brief." lead="Use these questions to prepare for a new mould discussion, a repair assessment or a planned material review."
        label="Tooling knowledge centre" trail={[{ label:"Insights" }]}>
        <Action href="/request-quote">Prepare a quotation brief</Action>
      </PageHero>
      <section className="site-section site-paper">
        <div className="shell site-editorial-grid">
          <SectionHeading label="Questions for a technical review">What to bring to the discussion.</SectionHeading>
          <SpecList items={[
            { title:"New mould", text:"Which features control fit or finish? Bring the drawing or a description, intended resin, mating features and estimated production needs." },
            { title:"Repair", text:"What changed, and when does the symptom appear? Note the affected surface, previous repair history and whether production has stopped." },
            { title:"Material review", text:"Which conditions affect wear, finish or maintenance? Bring any customer specification, planned resin and unresolved questions for review." },
          ]} />
        </div>
      </section>
      <section className="site-section site-blueprint">
        <div className="shell">
          <SectionHeading>Further technical references.</SectionHeading>
          <ul className="site-resource-list">
            <li><Action href={serviceRoutes.new.href} secondary>Manufacturing quotation inputs and FAQs</Action></li>
            <li><Action href={serviceRoutes.repair.href} secondary>Repair assessment and replacement considerations</Action></li>
            <li><Action href="/capabilities#tool-materials" secondary>Typical tool steel applications</Action></li>
            <li><Action href="/industries/mixer-grinder-juicer" secondary>Appliance component breakdown</Action></li>
          </ul>
        </div>
      </section>
      {articles.length > 0 && <section className="site-section site-paper">
        <div className="shell">
          <SectionHeading>Technical articles.</SectionHeading>
          <ul className="site-resource-list">
            {articles.map(article => <li key={article.slug}>
              <Action secondary href={articleHref(article.slug)}>{article.title}</Action>
              <p>{article.description}</p>
            </li>)}
          </ul>
        </div>
      </section>}
      <ClosingCta title="Discuss a specific tool." text="Use the brief to capture the part, what it needs to do and the operation you want assessed."
        href="/request-quote" action="Request a quote" />
    </>
  );
}

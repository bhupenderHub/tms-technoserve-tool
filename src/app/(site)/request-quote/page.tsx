import { Action, PageHero, SectionHeading, SpecList } from "@/components/site/editorial";
import { DetailedQuotationForm } from "@/components/site/detailed-quotation-form";
import { getQuoteContext } from "@/content/routes";
import { pageCopy } from "@/content/site-copy";
import { EnquiryIntakePaused } from "@/features/enquiries/intake-paused";
import { enquiryIntakeEnabled } from "@/server/enquiries/intake";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/request-quote", pageCopy.quote, false);

export default async function RequestQuotePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { service, industry } = getQuoteContext(await searchParams);
  const repair = service === "repair";
  return (
    <>
      <PageHero title={repair ? "Request a repair assessment." : "Request a tooling quote."}
        lead={repair ? "Tell us where the issue appears and what changed in production." : "Start with the component and the work you need from the toolroom."}
        label="Quotation brief" trail={[{ label:"Request a Quote" }]} />
      <section className="site-section site-blueprint site-quote-section">
        <div className="shell site-quote-layout">
          <div className="site-copy-stack">
            <SectionHeading>Before you begin.</SectionHeading>
            <SpecList items={[
              { title:"New mould", text:"Share the part geometry, intended use and any known volume, material or timing requirements." },
              { title:"Repair", text:"Explain the production issue and urgency. Add the size or weight of the tool if known." },
            ]} />
            <Action href="/services" secondary>Compare services</Action>
          </div>
          {enquiryIntakeEnabled()
            ? <DetailedQuotationForm key={`${service}:${industry?.slug ?? ""}`} initialService={service} application={industry?.label} industry={industry?.slug} />
            : <EnquiryIntakePaused />}
        </div>
      </section>
    </>
  );
}

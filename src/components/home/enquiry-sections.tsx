import { QuotationForm } from "@/components/home/quotation-form";
import { SectionHeading } from "@/components/home/section-heading";
import { contactDetails } from "@/content/contact";
import { EnquiryIntakePaused } from "@/features/enquiries/intake-paused";
import { enquiryIntakeEnabled } from "@/server/enquiries/intake";
import { frequentlyAskedQuestions } from "@/content/home";

export function FaqSection() {
  return (
    <section id="faq" className="home-section home-paper" aria-labelledby="faq-title">
      <div className="shell home-faq-layout">
        <SectionHeading id="faq-title">Frequently asked questions.</SectionHeading>
        <div className="home-faq-list">
          {frequentlyAskedQuestions.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}<span aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function QuotationSection() {
  return (
    <section id="quotation" className="home-section home-quotation" aria-labelledby="quotation-title">
      <div className="shell home-quotation-layout">
        <div>
          <SectionHeading id="quotation-title" label="Quotations & contact">Tell us about your tool.</SectionHeading>
          <p>Start with the component and the work you need. For a repair, describe where the issue appears and what you see during production.</p>
          <address>{contactDetails().addressLabel}</address>
        </div>
        {enquiryIntakeEnabled() ? <QuotationForm /> : <EnquiryIntakePaused />}
      </div>
    </section>
  );
}

"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { repairUrgencies, type EnquiryRequest, type RepairUrgency } from "@/features/enquiries/contract";
import { EnquiryFeedback, EnquiryPrivacy } from "@/features/enquiries/form-feedback";
import { useEnquirySubmission } from "@/features/enquiries/use-enquiry-submission";
import { isQuotePhone } from "@/lib/quote-phone";
import "./quotation-form.css";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

const fieldNames: Record<string, string> = {
  "customer.name": "name", "customer.phone": "phone", component: "component",
  requirements: "requirements", "repair.damage": "damage", "repair.urgency": "urgency",
};

export function QuotationForm() {
  const id = useId();
  const ready = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const [repair, setRepair] = useState(false);
  const { submission, send, clear } = useEnquirySubmission();
  const locked = !ready || submission.status === "sending";
  const errors = submission.status === "error" ? submission.fields : undefined;

  function errorAttributes(path: string) {
    return errors?.[path] ? { "aria-invalid": true, "aria-describedby": `${id}-${fieldNames[path]}-error` } : {};
  }

  function fieldError(path: string) {
    return errors?.[path] && <span className="quote-error" id={`${id}-${fieldNames[path]}-error`}>{errors[path]}</span>;
  }

  return (
    <form className="quote-form" method="post" aria-describedby={`${id}-note`}
      onSubmit={async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const phone = form.elements.namedItem("phone");
        if (phone instanceof HTMLInputElement && !isQuotePhone(phone.value.trim())) {
          phone.setCustomValidity("Enter a valid phone number. Include the country code for numbers outside India.");
          phone.reportValidity();
          return;
        }
        const data = new FormData(form);
        const value = (name: string) => String(data.get(name) ?? "").trim();
        const common = {
          customer: { name: value("name"), phone: value("phone") },
          component: value("component"),
          sourcePage: "/",
          contactWebsite: value("contactWebsite"),
        };
        const input: EnquiryRequest = repair ? {
          ...common, service: "repair",
          repair: { damage: value("damage"), urgency: value("urgency") as RepairUrgency, additionalDetails: value("requirements") },
        } : { ...common, service: "new", requirements: value("requirements") };
        const fieldErrors = await send(input);
        const first = Object.keys(fieldErrors ?? {}).find(path => fieldNames[path]);
        if (first) requestAnimationFrame(() => (form.elements.namedItem(fieldNames[first]) as HTMLElement | null)?.focus());
      }}
      onInput={clear}>
      <EnquiryPrivacy id={`${id}-note`} />
      <noscript><p>Enable JavaScript to send an enquiry.</p></noscript>
      <fieldset disabled={locked}>
        <legend className="sr-only">Quotation details</legend>
        <div aria-hidden="true" className="sr-only">
          <label>Website <input name="contactWebsite" tabIndex={-1} autoComplete="off" maxLength={120} /></label>
        </div>
        <div className="quote-fields">
          <label>Name <input name="name" autoComplete="name" required minLength={2} maxLength={100} {...errorAttributes("customer.name")} />{fieldError("customer.name")}</label>
          <label>Phone <input name="phone" type="tel" autoComplete="tel" required maxLength={24} {...errorAttributes("customer.phone")}
            onInput={event => event.currentTarget.setCustomValidity("")} />{fieldError("customer.phone")}</label>
          <label>Service
            <select name="service" onChange={event => { setRepair(event.target.value === "repair"); clear(); }}>
              <option value="new">New injection mould</option>
              <option value="repair">Mould or die repair</option>
            </select>
          </label>
          <label>Component <input name="component" required minLength={2} maxLength={120} {...errorAttributes("component")} />{fieldError("component")}</label>
          {repair && <>
            <label className="quote-wide">Damage or production issue
              <textarea name="damage" rows={3} required minLength={10} maxLength={2000} {...errorAttributes("repair.damage")} />{fieldError("repair.damage")}
            </label>
            <label>Urgency
              <select name="urgency" required defaultValue="" {...errorAttributes("repair.urgency")}>
                <option value="">Select urgency</option>
                {repairUrgencies.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
              </select>{fieldError("repair.urgency")}
            </label>
          </>}
          <label className="quote-wide">{repair ? "Additional information (optional)" : "Tooling requirements"}
            <textarea name="requirements" rows={3} required={!repair} minLength={repair ? undefined : 10} maxLength={2000} {...errorAttributes("requirements")} />{fieldError("requirements")}
          </label>
        </div>
        <div className="quote-form-actions">
          <button type="submit" className="home-button" disabled={submission.status === "confirmed"} aria-busy={submission.status === "sending"}>
            {submission.status === "sending" ? "Sending enquiry…" : submission.status === "error" ? "Retry enquiry" : "Send enquiry"} <span aria-hidden="true">→</span>
          </button>
        </div>
      </fieldset>
      <div className="quote-feedback"><EnquiryFeedback submission={submission} /></div>
    </form>
  );
}

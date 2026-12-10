"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useSyncExternalStore, type HTMLInputTypeAttribute } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { IndustrySlug, ServiceKind } from "@/content/routes";
import { repairUrgencies, type EnquiryRequest, type RepairUrgency } from "@/features/enquiries/contract";
import { EnquiryFeedback, EnquiryPrivacy } from "@/features/enquiries/form-feedback";
import { useEnquirySubmission } from "@/features/enquiries/use-enquiry-submission";
import { quotationSchema, type QuotationFields } from "@/lib/quotation";
import "../home/quotation-form.css";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

type FieldName = Exclude<keyof QuotationFields, "service" | "urgency" | "contactWebsite">;

const fieldNames: Record<string, keyof QuotationFields> = {
  "customer.name": "name", "customer.phone": "phone", "customer.email": "email", "customer.company": "company",
  component: "component", requirements: "requirements", timeline: "timeline",
  "manufacturing.volume": "volume", "manufacturing.material": "material",
  "repair.damage": "damage", "repair.urgency": "urgency", "repair.dimensions": "dimensions",
  "repair.weight": "weight", "repair.additionalDetails": "requirements",
};

export function DetailedQuotationForm({ initialService, application, industry }: {
  initialService: ServiceKind;
  application?: string;
  industry?: IndustrySlug;
}) {
  const id = useId();
  const ready = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const { submission, send, clear } = useEnquirySubmission();
  const locked = !ready || submission.status === "sending";
  const { register, handleSubmit, setError, setFocus, formState: { errors }, control } = useForm<QuotationFields>({
    resolver: zodResolver(quotationSchema),
    defaultValues: { name: "", phone: "", service: initialService, component: "", requirements: "", damage: "", email: "", company: "", volume: "", material: "", timeline: "", dimensions: "", weight: "", urgency: "", contactWebsite: "" },
    shouldUnregister: true,
  });
  const service = useWatch({ control, name: "service" });
  const repair = service === "repair";

  async function submit(values: QuotationFields) {
    const common = {
      customer: { name: values.name, phone: values.phone, email: values.email, company: values.company },
      component: values.component,
      industry,
      sourcePage: "/request-quote",
      contactWebsite: values.contactWebsite,
    };
    const input: EnquiryRequest = values.service === "repair" ? {
      ...common, service: "repair",
      repair: {
        damage: values.damage ?? "", urgency: values.urgency as RepairUrgency,
        dimensions: values.dimensions, weight: values.weight, additionalDetails: values.requirements,
      },
    } : {
      ...common, service: "new", requirements: values.requirements ?? "", timeline: values.timeline,
      manufacturing: { volume: values.volume, material: values.material },
    };
    const returnedErrors = await send(input);
    const fields = Object.entries(returnedErrors ?? {}).filter(([path]) => fieldNames[path]);
    for (const [path, message] of fields) setError(fieldNames[path], { type: "server", message });
    if (fields.length) requestAnimationFrame(() => setFocus(fieldNames[fields[0][0]]));
  }

  function field(name: FieldName, label: string, options: {
    required?: boolean; max?: number; type?: HTMLInputTypeAttribute; autoComplete?: string; wide?: boolean;
  } = {}) {
    const { required, max = 120, type = "text", autoComplete, wide } = options;
    const fieldId = `${id}-${name}`;
    const error = errors[name]?.message;
    const props = {
      ...register(name),
      id: fieldId, maxLength: max, required,
      "aria-invalid": error ? "true" as const : undefined,
      "aria-describedby": error ? `${fieldId}-error` : undefined,
    };
    return (
      <div className={wide ? "quote-field quote-wide" : "quote-field"}>
        <label htmlFor={fieldId}>{label}{!required && <span className="quote-optional"> (optional)</span>}</label>
        {wide
          ? <textarea {...props} rows={3} />
          : <input {...props} type={type} autoComplete={autoComplete} />}
        {error && <p className="quote-error" id={`${fieldId}-error`}>{error}</p>}
      </div>
    );
  }

  return (
    <form className="quote-form" data-industry={industry} method="post" noValidate aria-describedby={`${id}-note`}
      onSubmit={handleSubmit(submit, clear)} onInput={clear}>
      <EnquiryPrivacy id={`${id}-note`} />
      <noscript><p>Enable JavaScript to send an enquiry.</p></noscript>
      <fieldset disabled={locked}>
        <legend className="sr-only">Quotation details</legend>
        <div aria-hidden="true" className="sr-only">
          <label>Website <input {...register("contactWebsite")} tabIndex={-1} autoComplete="off" maxLength={120} /></label>
        </div>
        {application && <p className="quote-context">Application <strong>{application}</strong></p>}
        <div className="quote-fields">
          {field("name", "Name", { required: true, max: 100, autoComplete: "name" })}
          {field("phone", "Phone", { required: true, max: 24, type: "tel", autoComplete: "tel" })}
          {field("email", "Email", { type: "email", max: 160, autoComplete: "email" })}
          {field("company", "Company", { autoComplete: "organization" })}
          <div className="quote-field">
            <label htmlFor={`${id}-service`}>Service</label>
            <select id={`${id}-service`} defaultValue={initialService} {...register("service", { onChange: clear })}>
              <option value="new">New injection mould</option>
              <option value="repair">Mould or die repair</option>
            </select>
          </div>
          {field("component", repair ? "Mould or component type" : "Component", { required: true })}
          {!repair && field("requirements", "Tooling requirements", { required: true, max: 2000, wide: true })}
          {repair && field("damage", "Damage or production issue", { required: true, max: 2000, wide: true })}
          {repair && <>
            {field("dimensions", "Mould dimensions")}
            {field("weight", "Approximate mould weight")}
            <div className="quote-field">
              <label htmlFor={`${id}-urgency`}>Urgency</label>
              <select id={`${id}-urgency`} {...register("urgency")} required
                aria-invalid={errors.urgency ? "true" : undefined}
                aria-describedby={errors.urgency ? `${id}-urgency-error` : undefined}>
                <option value="">Select urgency</option>
                {repairUrgencies.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
              </select>
              {errors.urgency && <p className="quote-error" id={`${id}-urgency-error`}>{errors.urgency.message}</p>}
            </div>
            {field("requirements", "Additional information", { max: 2000, wide: true })}
          </>}
          {!repair && <>
            {field("volume", "Expected production volume")}
            {field("material", "Preferred material")}
            {field("timeline", "Expected timeline")}
          </>}
        </div>
        <div className="quote-form-actions">
          <button type="submit" className="quote-submit" disabled={submission.status === "confirmed"} aria-busy={submission.status === "sending"}>
            {submission.status === "sending" ? "Sending enquiry…" : submission.status === "error" ? "Retry enquiry" : "Send enquiry"} <span aria-hidden="true">→</span>
          </button>
        </div>
      </fieldset>
      <div className="quote-feedback"><EnquiryFeedback submission={submission} /></div>
    </form>
  );
}

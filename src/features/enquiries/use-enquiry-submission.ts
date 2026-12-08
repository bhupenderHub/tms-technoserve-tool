"use client";

import { useRef, useState } from "react";
import { enquiryEndpoint, type EnquiryRequest, type EnquiryResponse } from "./contract";

type Submission =
  | { status: "idle" | "sending" }
  | { status: "confirmed"; reference: string }
  | { status: "error"; message: string; fields?: Record<string, string> };

const failureMessage = "We could not confirm that the enquiry was received. Try again with the same details.";

export function useEnquirySubmission() {
  const attempt = useRef<{ body: string; key: string } | null>(null);
  const active = useRef(false);
  const [submission, setSubmission] = useState<Submission>({ status: "idle" });

  function clear() {
    setSubmission(current => current.status === "error" || current.status === "confirmed" ? { status: "idle" } : current);
  }

  async function send(input: EnquiryRequest) {
    if (active.current) return;
    active.current = true;
    setSubmission({ status: "sending" });
    try {
      const body = JSON.stringify(input);
      if (attempt.current?.body !== body) attempt.current = { body, key: crypto.randomUUID() };

      const response = await fetch(enquiryEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": attempt.current.key },
        body,
        signal: AbortSignal.timeout(15_000),
      });
      const result = await response.json() as EnquiryResponse;
      if (response.ok && result.success === true && /^TMS-(?:[A-F0-9]{4}-){3}[A-F0-9]{4}$/.test(result.reference)) {
        setSubmission({ status: "confirmed", reference: result.reference });
      } else if (!response.ok && result.success === false && typeof result.error?.message === "string") {
        const { message, fields } = result.error;
        setSubmission({ status: "error", message, fields });
        return fields;
      } else {
        setSubmission({ status: "error", message: failureMessage });
      }
    } catch {
      setSubmission({ status: "error", message: failureMessage });
    } finally {
      active.current = false;
    }
  }
  return { submission, send, clear };
}

"use client";

import { useRef, useState } from "react";
import { confirmedReference, enquiryTrackingEvent } from "../analytics/submission-signal";
import { clearPendingAttempt, pendingEnquiryKey } from "./pending-attempt";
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
    function track(status: number, reference?: string) {
      window.dispatchEvent(new CustomEvent(enquiryTrackingEvent, { detail: { status, reference, service: input.service, industry: input.industry } }));
    }
    try {
      const body = JSON.stringify(input);
      const scope = input.sourcePage ?? location.pathname;
      if (attempt.current?.body !== body) attempt.current = { body, key: await pendingEnquiryKey(scope, body) };

      const response = await fetch(enquiryEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": attempt.current.key },
        body,
        signal: AbortSignal.timeout(15_000),
      });
      const result = await response.json() as EnquiryResponse;
      if (result.success === true && confirmedReference(response.status, result.reference)) {
        clearPendingAttempt(scope, attempt.current.key);
        setSubmission({ status: "confirmed", reference: result.reference });
        track(response.status, result.reference);
      } else if (!response.ok && result.success === false && typeof result.error?.message === "string") {
        track(response.status);
        const { message, fields } = result.error;
        setSubmission({ status: "error", message, fields });
        return fields;
      } else {
        track(response.status);
        setSubmission({ status: "error", message: failureMessage });
      }
    } catch {
      track(0);
      setSubmission({ status: "error", message: failureMessage });
    } finally {
      active.current = false;
    }
  }
  return { submission, send, clear };
}

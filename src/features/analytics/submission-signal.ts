export const enquiryTrackingEvent = "tms:enquiry-result";

export function confirmedReference(status: number, value: unknown): value is string {
  return (status === 200 || status === 201) && typeof value === "string" && /^TMS-(?:[A-F0-9]{4}-){3}[A-F0-9]{4}$/.test(value);
}

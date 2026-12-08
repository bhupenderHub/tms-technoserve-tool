export function EnquiryFeedback({ submission }: {
  submission: { status: "idle" | "sending" } | { status: "confirmed"; reference: string } | { status: "error"; message: string };
}) {
  return (
    <>
      <p role="status" aria-atomic="true">
        {submission.status === "sending" && "Sending your enquiry…"}
        {submission.status === "confirmed" && <>Enquiry received. Your reference is <strong>{submission.reference}</strong>.</>}
      </p>
      <p role="alert" className="quote-error">{submission.status === "error" ? submission.message : ""}</p>
    </>
  );
}

export function EnquiryPrivacy({ id }: { id: string }) {
  return <p className="quote-preview-note" id={id}>TMS uses your contact and tooling details to assess this enquiry and follow up. Please leave out confidential drawings and unnecessary personal details.</p>;
}

const responses = {
  INVALID_REQUEST: [400, "The enquiry request could not be read."],
  BODY_TIMEOUT: [408, "The request took too long to arrive. Try again with the same details."],
  INVALID_KEY: [400, "Reload the form before sending a new enquiry."],
  FORBIDDEN_ORIGIN: [403, "Open the quotation form on the TMS website to send an enquiry."],
  INVALID_FIELDS: [422, "Check the highlighted details and try again."],
  PAYLOAD_TOO_LARGE: [413, "Shorten the enquiry details and try again."],
  UNSUPPORTED_MEDIA: [415, "Send enquiry details as JSON."],
  IDEMPOTENCY_CONFLICT: [409, "These details changed after a submission attempt. Review the details before starting a new request."],
  IDEMPOTENCY_EXPIRED: [409, "This submission reference has expired. Contact TMS to confirm the earlier enquiry before sending it again."],
  RATE_LIMITED: [429, "Too many enquiry requests right now. Wait a moment and try again."],
  INTAKE_PAUSED: [503, "Online enquiries are currently paused. Please check the contact page for workshop information."],
  UNAVAILABLE: [503, "Enquiry submission is temporarily unavailable. Your details remain in the form."],
  INTERNAL: [500, "We could not confirm the enquiry. Try again with the same details."],
} as const;

type ErrorCode = keyof typeof responses;

export class EnquiryError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  readonly fields?: Record<string, string>;
  readonly retryAfter?: number;

  constructor(code: ErrorCode, fields?: Record<string, string>, retryAfter?: number) {
    const [status, message] = responses[code];
    super(message);
    this.code = code;
    this.status = status;
    this.fields = fields;
    this.retryAfter = retryAfter;
  }
}

export function databaseErrorCode(error: unknown) {
  if (error && typeof error === "object") {
    if ("code" in error && typeof error.code === "string") return error.code;
    if ("errorCode" in error && typeof error.errorCode === "string") return error.errorCode;
  }
  return undefined;
}

const unavailableDriverKinds = new Set([
  "DatabaseNotReachable", "DatabaseDoesNotExist", "DatabaseAccessDenied", "AuthenticationFailed",
  "TlsConnectionError", "ConnectionClosed", "SocketTimeout", "TooManyConnections",
]);

function isUnavailableDriverError(error: unknown) {
  const details = error as { meta?: { driverAdapterError?: { cause?: { kind?: unknown } } } } | null | undefined;
  const kind = details?.meta?.driverAdapterError?.cause?.kind;
  return typeof kind === "string" && unavailableDriverKinds.has(kind);
}

export function safeEnquiryError(error: unknown) {
  if (error instanceof EnquiryError) return error;
  const code = databaseErrorCode(error);
  const unavailable = ["ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "P1000", "P1001", "P1002", "P1003", "P1008", "P1010", "P1017", "P2021", "P2022", "P2024", "P2028", "P2034", "P2037"];
  const unavailableCode = code && unavailable.includes(code);
  return new EnquiryError(unavailableCode || (code === "P2010" && isUnavailableDriverError(error)) ? "UNAVAILABLE" : "INTERNAL");
}

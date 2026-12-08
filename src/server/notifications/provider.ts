import { z } from "zod";
import type { NotificationProvider } from "./outbox.ts";

export const developmentNotificationProvider: NotificationProvider = {
  async deliver() {
    return { status: "SIMULATED" };
  },
};

export function configuredNotificationProvider(): NotificationProvider | undefined {
  const mode = process.env.ENQUIRY_NOTIFICATION_MODE;
  if (mode === "development") return developmentNotificationProvider;
  if (mode !== "resend") return undefined;

  const key = process.env.RESEND_API_KEY?.trim();
  const addresses = z.object({ from: z.email(), to: z.email() }).safeParse({
    from: process.env.ENQUIRY_NOTIFICATION_FROM?.trim(),
    to: process.env.ENQUIRY_NOTIFICATION_TO?.trim(),
  });
  if (!key || !addresses.success) return undefined;
  const { from, to } = addresses.data;

  return {
    async deliver({ id, reference }) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(10_000),
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          "Idempotency-Key": `tms-enquiry/${id}`,
        },
        body: JSON.stringify({
          from, to: [to], subject: `New TMS tooling enquiry ${reference}`,
          text: `TMS received a tooling enquiry. Reference ${reference}. Review it through your approved internal process.`,
        }),
      });
      await response.body?.cancel();
      if (response.ok) return { status: "SENT" };
      return { status: "RETRY", category: response.status >= 500 || response.status === 429 ? "provider_unavailable" : "provider_rejected" };
    },
  };
}

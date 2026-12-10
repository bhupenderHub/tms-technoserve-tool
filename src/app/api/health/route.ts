import { enquiryDatabase } from "@/server/database/client";
import { enquirySchemaReady } from "@/server/database/readiness";

export const runtime = "nodejs";
export const maxDuration = 15;

let lastCheck: { ready: boolean; expiresAt: number } | undefined;
let inFlight: Promise<boolean> | undefined;

async function databaseReady() {
  if (lastCheck && lastCheck.expiresAt > Date.now()) return lastCheck.ready;

  inFlight ??= (async () => {
    let ready = false;
    try {
      ready = await enquirySchemaReady(enquiryDatabase());
    } catch {
      // Expose only readiness. Keep database and configuration details private.
    }
    lastCheck = { ready, expiresAt: Date.now() + 10_000 };
    return ready;
  })().finally(() => { inFlight = undefined; });

  return inFlight;
}

export async function GET() {
  const ready = await databaseReady();
  return Response.json({ status: ready ? "ready" : "unavailable" }, {
    status: ready ? 200 : 503,
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" },
  });
}

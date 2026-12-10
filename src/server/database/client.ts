import "server-only";
import type { PrismaClient } from "../../generated/prisma/client.ts";
import { createEnquiryClient } from "./create-client.ts";
import { EnquiryError } from "../enquiries/errors.ts";
import { runtimeEnquiryDatabaseUrl } from "./connection.ts";

const registry = globalThis as typeof globalThis & { tmsEnquiryDatabase?: PrismaClient };

export function enquiryDatabase() {
  if (registry.tmsEnquiryDatabase) return registry.tmsEnquiryDatabase;
  const url = runtimeEnquiryDatabaseUrl();
  if (!url) throw new EnquiryError("UNAVAILABLE");
  registry.tmsEnquiryDatabase = createEnquiryClient(url);
  return registry.tmsEnquiryDatabase;
}

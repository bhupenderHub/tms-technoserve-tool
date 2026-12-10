import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.ts";

export function createEnquiryClient(url: URL) {
  const connection = new URL(url);
  connection.searchParams.delete("schema");
  const adapter = new PrismaPg({
    connectionString: connection.href,
    max: 4,
    connectionTimeoutMillis: 5_000,
    query_timeout: 8_000,
    idleTimeoutMillis: 10_000,
  }, { schema: "tms_enquiries" });
  return new PrismaClient({ adapter });
}

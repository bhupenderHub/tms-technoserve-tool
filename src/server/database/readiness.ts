import type { PrismaClient } from "../../generated/prisma/client.ts";

export async function enquirySchemaReady(database: Pick<PrismaClient, "$queryRaw">) {
  const [status] = await database.$queryRaw<{ ready: boolean }[]>`
    SELECT EXISTS (
      SELECT 1
      FROM pg_catalog.pg_constraint
      WHERE conname = 'enquiries_customerId_fkey'
        AND conrelid = pg_catalog.to_regclass('tms_enquiries.enquiries')
        AND confrelid = pg_catalog.to_regclass('tms_enquiries.customers')
        AND contype = 'f'
        AND convalidated
    ) AND pg_catalog.has_table_privilege(
      pg_catalog.to_regclass('tms_enquiries.enquiries'), 'SELECT'
    ) AND pg_catalog.has_table_privilege(
      pg_catalog.to_regclass('tms_enquiries.customers'), 'SELECT'
    ) AS ready
  `;
  return status?.ready === true;
}

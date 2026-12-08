import { defineConfig } from "prisma/config";
import { enquiryDatabaseUrl, loadEnquiryEnv } from "./src/server/database/connection.ts";

loadEnquiryEnv();
const migrationUrl = process.env.DIRECT_URL && enquiryDatabaseUrl(process.env.DIRECT_URL);

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: migrationUrl ? migrationUrl.href : "" },
});

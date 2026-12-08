import { resolve } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { PrismaClientTsGenerator } = require("@prisma/client-generator-ts");
const { getGenerator } = require("@prisma/internals");

// Prisma's TypeScript client and pg adapter need no native engine at runtime.
const generator = await getGenerator({
  schemaPath: resolve("prisma/schema.prisma"),
  registry: { "prisma-client": { type: "in-process", generator: new PrismaClientTsGenerator() } },
  skipDownload: true,
  cliCommand: "npm run db:generate",
});
try {
  await generator.generate();
} finally {
  generator.stop();
}

// prisma.config.ts
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  // Path to the Prisma schema file relative to this config file
  schema: "./schema.prisma",
  datasource: {
    url: env("DATABASE_URL"),
  },
});

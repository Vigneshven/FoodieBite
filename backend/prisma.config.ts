import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DB_URL"),
  },

  experimental: {
    externalTables: true,
  },

  tables: {
    external: [
      "adk_internal_metadata",
      "app_states",
      "events",
      "sessions",
      "user_states",
    ],
  },
});

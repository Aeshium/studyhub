import { developmentDatabaseUrl } from "./src/db/load-development-environment";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: developmentDatabaseUrl,
  },
});

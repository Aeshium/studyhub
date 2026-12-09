import { loadEnvConfig } from "@next/env";
import { ProductionMigrationSafetyError } from "../src/db/production-migration-safety";
import { runProductionPreflight } from "./db-production-database";

async function main() {
  loadEnvConfig(process.cwd());
  const result = await runProductionPreflight();
  console.log(`Production project reference verified: ${result.target.projectRef}`);
  console.log(`Connected database: ${result.databaseName}`);
  console.log(`Assessment status: ${result.status}`);
  if (result.status === "pending") {
    console.log(`Pending migrations: ${result.pendingMigrations.join(", ")}.`);
    console.log("Preflight passed. No database changes were made.");
  } else {
    console.log("Approved Production migrations are applied and verified. No changes were made.");
  }
}

main().catch((error: unknown) => {
  const reason =
    error instanceof ProductionMigrationSafetyError
      ? error.message
      : "Production read-only database check failed; sensitive details were suppressed.";
  console.error(`Production preflight failed: ${reason}`);
  process.exitCode = 1;
});

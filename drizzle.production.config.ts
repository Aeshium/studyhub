import { resolve } from "node:path";
import {
  resolveProductionTarget,
  type ProductionTarget,
} from "./src/db/production-migration-safety";

export interface ProductionDrizzleConfig {
  target: ProductionTarget;
  migrationsFolder: string;
}

export function getProductionDrizzleConfig(
  env: Readonly<Record<string, string | undefined>> = process.env,
  root = process.cwd(),
): ProductionDrizzleConfig {
  return {
    target: resolveProductionTarget(env),
    migrationsFolder: resolve(root, "drizzle"),
  };
}

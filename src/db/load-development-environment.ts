import { loadEnvConfig } from "@next/env";
import { resolveDevelopmentDatabaseUrl } from "./environment";

loadEnvConfig(process.cwd());

export const developmentDatabaseUrl = resolveDevelopmentDatabaseUrl(process.env);

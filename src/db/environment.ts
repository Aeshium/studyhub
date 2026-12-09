type DatabaseEnvironment = Readonly<Record<string, string | undefined>>;

function requiredDatabaseUrl(value: string | undefined, variableName: string, context: string) {
  const url = value?.trim();
  if (!url) {
    throw new Error(`${variableName} is required ${context}. No database fallback is allowed.`);
  }
  return url;
}

export function resolveDevelopmentDatabaseUrl(env: DatabaseEnvironment = process.env) {
  if (env.VERCEL === "1" && env.VERCEL_ENV !== "development") {
    throw new Error("Development database operations are disabled in deployed Vercel environments.");
  }
  return requiredDatabaseUrl(
    env.DATABASE_URL_DEVELOPMENT,
    "DATABASE_URL_DEVELOPMENT",
    "for local development and Drizzle development commands",
  );
}

export function resolveRuntimeDatabaseUrl(env: DatabaseEnvironment = process.env) {
  if (env.VERCEL !== "1") {
    return resolveDevelopmentDatabaseUrl(env);
  }

  if (env.VERCEL_ENV === "production") {
    return requiredDatabaseUrl(env.DATABASE_URL, "DATABASE_URL", "in Vercel Production");
  }

  if (env.VERCEL_ENV === "preview") {
    return requiredDatabaseUrl(
      env.DATABASE_URL_DEVELOPMENT,
      "DATABASE_URL_DEVELOPMENT",
      "in Vercel Preview",
    );
  }

  if (env.VERCEL_ENV === "development") {
    return resolveDevelopmentDatabaseUrl(env);
  }

  throw new Error(
    "Unrecognized Vercel environment. VERCEL_ENV must be production, preview, or development.",
  );
}

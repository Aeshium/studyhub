import { describe, expect, it } from "vitest";
import {
  resolveDevelopmentDatabaseUrl,
  resolveRuntimeDatabaseUrl,
} from "@/db/environment";

describe("database environment selection", () => {
  it("uses only the development URL outside Vercel, regardless of NODE_ENV", () => {
    expect(
      resolveRuntimeDatabaseUrl({
        DATABASE_URL: "production-url",
        DATABASE_URL_DEVELOPMENT: "development-url",
        NODE_ENV: "production",
      }),
    ).toBe("development-url");
  });

  it("uses the development URL for local Vercel CLI development", () => {
    expect(
      resolveRuntimeDatabaseUrl({
        VERCEL: "1",
        VERCEL_ENV: "development",
        DATABASE_URL: "production-url",
        DATABASE_URL_DEVELOPMENT: "development-url",
      }),
    ).toBe("development-url");
  });

  it("uses the development URL in Vercel Preview even when the production URL exists", () => {
    expect(
      resolveRuntimeDatabaseUrl({
        VERCEL: "1",
        VERCEL_ENV: "preview",
        DATABASE_URL: "production-url",
        DATABASE_URL_DEVELOPMENT: "development-url",
      }),
    ).toBe("development-url");
  });

  it("fails closed in Vercel Preview when its development URL is missing", () => {
    expect(() =>
      resolveRuntimeDatabaseUrl({
        VERCEL: "1",
        VERCEL_ENV: "preview",
        DATABASE_URL: "production-url",
      }),
    ).toThrow("DATABASE_URL_DEVELOPMENT is required");
  });

  it("fails closed when the development URL is missing instead of using production", () => {
    expect(() =>
      resolveRuntimeDatabaseUrl({ DATABASE_URL: "production-url" }),
    ).toThrow("DATABASE_URL_DEVELOPMENT is required");
  });

  it("uses only DATABASE_URL on Vercel without requiring the development URL", () => {
    expect(
      resolveRuntimeDatabaseUrl({
        VERCEL: "1",
        VERCEL_ENV: "production",
        DATABASE_URL: "production-url",
      }),
    ).toBe("production-url");
  });

  it("fails closed when Vercel has no DATABASE_URL", () => {
    expect(() =>
      resolveRuntimeDatabaseUrl({ VERCEL: "1", VERCEL_ENV: "production" }),
    ).toThrow("DATABASE_URL is required");
  });

  it("fails closed for an unrecognized Vercel environment", () => {
    expect(() =>
      resolveRuntimeDatabaseUrl({ VERCEL: "1", VERCEL_ENV: "custom" }),
    ).toThrow("Unrecognized Vercel environment");
  });

  it("blocks development database commands on Vercel", () => {
    expect(() =>
      resolveDevelopmentDatabaseUrl({
        VERCEL: "1",
        VERCEL_ENV: "production",
        DATABASE_URL_DEVELOPMENT: "development-url",
      }),
    ).toThrow("Development database operations are disabled in deployed Vercel environments");
  });

  it("blocks development database commands in Vercel Preview", () => {
    expect(() =>
      resolveDevelopmentDatabaseUrl({
        VERCEL: "1",
        VERCEL_ENV: "preview",
        DATABASE_URL_DEVELOPMENT: "development-url",
      }),
    ).toThrow("Development database operations are disabled in deployed Vercel environments");
  });
});

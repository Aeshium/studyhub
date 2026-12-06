import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextResponse } from "next/server";

const { db, values } = vi.hoisted(() => {
  const values = vi.fn();
  const insert = vi.fn(() => ({ values }));
  return { db: { insert }, values };
});

vi.mock("@/db", () => ({ db }));

import {
  createSession,
  hashToken,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  setSessionCookie,
} from "@/lib/auth";

describe("server session helpers", () => {
  beforeEach(() => {
    values.mockReset().mockResolvedValue([]);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("persists only the token hash and returns the raw session token", async () => {
    const token = await createSession(42);
    const persisted = values.mock.calls[0]?.[0] as {
      userId: number;
      tokenHash: string;
      expiresAt: Date;
    };

    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(persisted.userId).toBe(42);
    expect(persisted.tokenHash).toBe(hashToken(token));
    expect(persisted.tokenHash).not.toBe(token);
    expect(persisted.expiresAt).toBeInstanceOf(Date);
    expect(values).toHaveBeenCalledOnce();
  });

  it("sets the existing session cookie with production security flags", () => {
    vi.stubEnv("NODE_ENV", "production");
    const response = new NextResponse();

    setSessionCookie(response, "sample-session-token");

    const header = response.headers.get("set-cookie") ?? "";
    expect(header).toContain(`${SESSION_COOKIE}=sample-session-token`);
    expect(header).toContain("HttpOnly");
    expect(header).toContain("Secure");
    expect(header).toContain("SameSite=lax");
    expect(header).toContain(`Max-Age=${SESSION_MAX_AGE}`);
  });
});

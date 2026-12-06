import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { getCurrentUser } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
}));

vi.mock("@/db", () => ({ db: {} }));
vi.mock("@/lib/auth", () => ({
  createSession: vi.fn(),
  getCurrentUser,
  hashPassword: vi.fn(),
  setSessionCookie: vi.fn(),
}));

import { GET as getAdminUsers } from "@/app/api/admin/users/route";
import { POST as firebaseLogin } from "@/app/api/auth/firebase/route";

function firebaseRequest(body: string) {
  return new NextRequest("http://localhost/api/auth/firebase", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });
}

describe("admin users API authorization", () => {
  beforeEach(() => {
    getCurrentUser.mockReset();
  });

  it.each([null, { id: 8, role: "student" }])(
    "denies an unauthenticated or student caller without querying the database",
    async (user) => {
      getCurrentUser.mockResolvedValue(user);

      const response = await getAdminUsers();

      expect(response.status).toBe(403);
      expect(await response.json()).toHaveProperty("error");
    }
  );
});

describe("Firebase login API input and verification", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_API_KEY", "unit-test-api-key");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("returns 400 for malformed JSON and does not call Firebase", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const response = await firebaseLogin(firebaseRequest("{"));

    expect(response.status).toBe(400);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("rejects a missing or oversized ID token before contacting Firebase", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const missingToken = await firebaseLogin(firebaseRequest("{}"));
    const oversizedToken = await firebaseLogin(
      firebaseRequest(JSON.stringify({ idToken: "x".repeat(10_001) }))
    );

    expect(missingToken.status).toBe(400);
    expect(oversizedToken.status).toBe(400);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("returns 401 when Firebase rejects a token without reaching the database", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response("{}", { status: 401 }));

    const response = await firebaseLogin(
      firebaseRequest(JSON.stringify({ idToken: "invalid-token" }))
    );

    expect(response.status).toBe(401);
    expect(fetchSpy).toHaveBeenCalledOnce();
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("identitytoolkit.googleapis.com"),
      expect.objectContaining({ method: "POST" })
    );
  });
});

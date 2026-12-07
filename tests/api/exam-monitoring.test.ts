import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { getCurrentUser } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
}));

vi.mock("@/db", () => ({ db: {} }));
vi.mock("@/lib/auth", () => ({ getCurrentUser }));

import { POST as recordExamEvent } from "@/app/api/assignments/[id]/events/route";
import { POST as publishExamResults } from "@/app/api/teacher/assignments/[id]/publish-results/route";

function request(url: string, body: unknown) {
  return new NextRequest(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("online exam monitoring API authorization", () => {
  beforeEach(() => {
    getCurrentUser.mockReset();
  });

  it("denies event logging for unauthenticated callers", async () => {
    getCurrentUser.mockResolvedValue(null);

    const response = await recordExamEvent(
      request("http://localhost/api/assignments/1/events", { sessionId: 2, eventType: "window_blur" }),
      { params: Promise.resolve({ id: "1" }) }
    );

    expect(response.status).toBe(403);
  });

  it("rejects event types outside the recorded activity allowlist", async () => {
    getCurrentUser.mockResolvedValue({ id: 5, role: "student" });

    const response = await recordExamEvent(
      request("http://localhost/api/assignments/1/events", { sessionId: 2, eventType: "cheating_detected" }),
      { params: Promise.resolve({ id: "1" }) }
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toHaveProperty("error");
  });

  it("does not allow students to publish exam results", async () => {
    getCurrentUser.mockResolvedValue({ id: 5, role: "student" });

    const response = await publishExamResults(
      request("http://localhost/api/teacher/assignments/1/publish-results", {}),
      { params: Promise.resolve({ id: "1" }) }
    );

    expect(response.status).toBe(403);
  });
});

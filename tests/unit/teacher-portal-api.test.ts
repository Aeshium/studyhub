import { afterEach, describe, expect, it, vi } from "vitest";
import { sendTeacherMutation } from "@/components/teacher-portal/api";

describe("teacher portal API response handling", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reports the HTTP status when an API error response is empty", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 500 })));

    await expect(sendTeacherMutation("/api/teacher/courses", "POST", {}))
      .rejects.toThrow("Máy chủ gặp lỗi (HTTP 500). Hãy kiểm tra log server.");
  });

  it("preserves a JSON error message returned by the API", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      Response.json({ error: "Không tìm thấy khóa học." }, { status: 404 })
    ));

    await expect(sendTeacherMutation("/api/teacher/courses", "PATCH", {}))
      .rejects.toThrow("Không tìm thấy khóa học.");
  });

  it("rejects malformed or empty JSON on successful responses clearly", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 200 })));

    await expect(sendTeacherMutation("/api/teacher/courses", "POST", {}))
      .rejects.toThrow("Máy chủ trả về phản hồi rỗng.");
  });
});

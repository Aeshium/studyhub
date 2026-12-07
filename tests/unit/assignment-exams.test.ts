import { describe, expect, it } from "vitest";
import {
  getAssignmentAttemptExpiresAt,
  getExamWindowStatus,
} from "@/lib/assignment-exams";

describe("assignment exam timing", () => {
  const opensAt = new Date("2026-03-01T10:00:00.000Z");
  const closesAt = new Date("2026-03-01T11:00:00.000Z");

  it("uses inclusive opening and closing boundaries", () => {
    expect(getExamWindowStatus(new Date(opensAt.getTime() - 1), opensAt, closesAt)).toBe("upcoming");
    expect(getExamWindowStatus(opensAt, opensAt, closesAt)).toBe("open");
    expect(getExamWindowStatus(new Date(closesAt.getTime() - 1), opensAt, closesAt)).toBe("open");
    expect(getExamWindowStatus(closesAt, opensAt, closesAt)).toBe("closed");
  });

  it("uses the earlier of the attempt duration and assignment deadline", () => {
    const startedAt = new Date("2026-03-01T10:30:00.000Z");

    expect(getAssignmentAttemptExpiresAt(startedAt, 1800, closesAt))
      .toEqual(new Date("2026-03-01T11:00:00.000Z"));
    expect(getAssignmentAttemptExpiresAt(startedAt, 600, closesAt))
      .toEqual(new Date("2026-03-01T10:40:00.000Z"));
  });

  it("returns no deadline only when both limits are absent", () => {
    expect(getAssignmentAttemptExpiresAt(opensAt, 0, null)).toBeNull();
    expect(getAssignmentAttemptExpiresAt(opensAt, 60, null))
      .toEqual(new Date(opensAt.getTime() + 60_000));
  });
});

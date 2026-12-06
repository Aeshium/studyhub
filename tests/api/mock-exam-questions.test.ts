import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { getCurrentUser, getRandomQuestions } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  getRandomQuestions: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({ getCurrentUser }));
vi.mock("@/lib/queries", () => ({
  createExamSessionToken: vi.fn(),
  getRandomQuestions,
  getRandomStudyQuestions: vi.fn(),
  storeMockExamSession: vi.fn(),
}));

import { GET } from "@/app/api/questions/route";

describe("mock exam question API", () => {
  beforeEach(() => {
    getCurrentUser.mockReset().mockResolvedValue(null);
    getRandomQuestions.mockReset();
  });

  it("returns 60 unique questions for an English exam", async () => {
    getRandomQuestions.mockImplementation(async (_topic, limit, difficulty) =>
      Array.from({ length: limit }, (_, index) => ({
        id: `${difficulty}-${index}`,
        content: `Question ${index}`,
        options: ["A", "B", "C", "D"],
        difficulty,
      }))
    );

    const response = await GET(
      new NextRequest("http://localhost/api/questions?mode=exam&examId=english-basic&limit=60")
    );
    const questions = await response.json();

    expect(response.status).toBe(200);
    expect(questions).toHaveLength(60);
    expect(new Set(questions.map((question: { id: string }) => question.id)).size).toBe(60);
    expect(getRandomQuestions).toHaveBeenCalledWith(null, 60, "basic", "tieng-anh");
  });

  it("returns 50 unique questions for a Politics exam", async () => {
    getRandomQuestions.mockImplementation(async (_topic, limit, difficulty) =>
      Array.from({ length: limit }, (_, index) => ({
        id: `${difficulty}-${index}`,
        content: `Question ${index}`,
        options: ["A", "B", "C", "D"],
        difficulty,
      }))
    );

    const response = await GET(
      new NextRequest("http://localhost/api/questions?mode=exam&examId=political-main&limit=60")
    );
    const questions = await response.json();

    expect(response.status).toBe(200);
    expect(questions).toHaveLength(50);
    expect(new Set(questions.map((question: { id: string }) => question.id)).size).toBe(50);
    expect(getRandomQuestions).toHaveBeenCalledWith(null, 50, "basic", "ly-luan-chinh-tri");
  });

  it("filters a combined subject practice request by subject", async () => {
    getRandomQuestions.mockResolvedValue([]);

    await GET(
      new NextRequest("http://localhost/api/questions?subjectId=tieng-anh&limit=10")
    );

    expect(getRandomQuestions).toHaveBeenCalledWith(null, 10, undefined, "tieng-anh");
  });
});

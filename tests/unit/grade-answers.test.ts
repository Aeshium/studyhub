import { beforeEach, describe, expect, it, vi } from "vitest";

const { db, where } = vi.hoisted(() => {
  const where = vi.fn();
  const innerJoin = vi.fn(() => ({ where }));
  const from = vi.fn(() => ({ innerJoin }));
  const select = vi.fn(() => ({ from }));
  return { db: { select }, where };
});

vi.mock("@/db", () => ({ db }));
vi.mock("@/lib/auth", () => ({ hashToken: vi.fn() }));

import { gradeAnswers, InvalidAnswerError } from "@/lib/queries";

const questionRows = [
  {
    id: 1,
    content: "Question one",
    options: ["A", "B", "C", "D"],
    correctIndex: 2,
    explanation: "C is correct",
    topicName: "Topic",
    difficulty: "basic",
  },
  {
    id: 2,
    content: "Question two",
    options: ["A", "B", "C", "D"],
    correctIndex: 0,
    explanation: "A is correct",
    topicName: "Topic",
    difficulty: "basic",
  },
];

describe("gradeAnswers", () => {
  beforeEach(() => {
    db.select.mockClear();
    where.mockReset();
  });

  it("counts correct, incorrect and unanswered questions", async () => {
    where.mockResolvedValue(questionRows);

    const result = await gradeAnswers([
      { questionId: 1, selectedIndex: 2 },
      { questionId: 2, selectedIndex: 3 },
      { questionId: 1, selectedIndex: null },
    ]);

    expect(result).toMatchObject({
      correctCount: 1,
      total: 3,
      results: [
        { questionId: 1, selectedIndex: 2, isCorrect: true },
        { questionId: 2, selectedIndex: 3, isCorrect: false },
        { questionId: 1, selectedIndex: null, isCorrect: false },
      ],
    });
  });

  it("rejects an empty submission before querying the database", async () => {
    await expect(gradeAnswers([])).rejects.toBeInstanceOf(InvalidAnswerError);
    expect(db.select).not.toHaveBeenCalled();
  });

  it("rejects submissions containing an unknown question", async () => {
    where.mockResolvedValue([questionRows[0]]);

    await expect(
      gradeAnswers([
        { questionId: 1, selectedIndex: 2 },
        { questionId: 999, selectedIndex: 1 },
      ])
    ).rejects.toBeInstanceOf(InvalidAnswerError);
  });
});

import { describe, expect, it } from "vitest";
import {
  gradeAssignment,
  gradeAssignmentAnswer,
  isValidAssignmentAnswer,
  type AssignmentQuestionForGrading,
} from "@/lib/assignment-questions";

const multipleChoiceQuestion: AssignmentQuestionForGrading = {
  questionType: "multiple_choice",
  options: ["A", "B", "C"],
  correctIndex: 0,
  correctAnswers: [0, 2],
  acceptedAnswers: null,
};

describe("assignment answer validation and grading", () => {
  it("rejects duplicate or out-of-range multiple-choice answers", () => {
    expect(isValidAssignmentAnswer(multipleChoiceQuestion, [0, 2])).toBe(true);
    expect(isValidAssignmentAnswer(multipleChoiceQuestion, [0, 0])).toBe(false);
    expect(isValidAssignmentAnswer(multipleChoiceQuestion, [3])).toBe(false);
  });

  it("awards proportional credit for a partially correct multiple-choice answer", () => {
    expect(gradeAssignmentAnswer(multipleChoiceQuestion, [0])).toMatchObject({
      points: 0.5,
      isCorrect: false,
      correctIndexes: [0, 2],
    });
  });

  it("normalizes whitespace and case for accepted short answers", () => {
    const question: AssignmentQuestionForGrading = {
      questionType: "short_answer",
      options: [],
      correctIndex: 0,
      correctAnswers: null,
      acceptedAnswers: ["Xin chào"],
    };

    expect(gradeAssignmentAnswer(question, "  XIN   CHÀO ")).toMatchObject({
      points: 1,
      isCorrect: true,
    });
    expect(gradeAssignmentAnswer(question, null).isCorrect).toBe(false);
  });

  it("leaves essay grading manual and does not report a final score", () => {
    const result = gradeAssignment(
      [
        { ...multipleChoiceQuestion, questionType: "single_choice", correctAnswers: [0] },
        { ...multipleChoiceQuestion, questionType: "essay" },
      ],
      [0, "A written response"]
    );

    expect(result).toMatchObject({
      score: null,
      correctCount: 1,
      totalQuestions: 2,
      requiresManualGrading: true,
    });
  });
});

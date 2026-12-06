import { describe, expect, it } from "vitest";
import subjectQuestions from "@/db/subject-question-bank-data.json";
import { ENGLISH_WRITTEN_QUESTIONS } from "@/lib/english-written-question-bank";
import { MOCK_EXAMS, SUBJECT_EXAMS } from "@/lib/mock-exams";
import { getAssignmentSkillOptionId } from "@/lib/subjects";

describe("subject mock exams and question-bank additions", () => {
  it("builds a 120-question English bank with valid answer choices", () => {
    const originalEnglishQuestions = subjectQuestions.filter(
      (question) => question.subjectId === "tieng-anh"
    );
    const politicalQuestions = subjectQuestions.filter(
      (question) => question.subjectId === "ly-luan-chinh-tri"
    );
    const allEnglishQuestions = [
      ...originalEnglishQuestions,
      ...ENGLISH_WRITTEN_QUESTIONS,
    ];

    expect(ENGLISH_WRITTEN_QUESTIONS).toHaveLength(30);
    expect(allEnglishQuestions).toHaveLength(120);
    expect(politicalQuestions).toHaveLength(100);
    expect(new Set(allEnglishQuestions.map((question) => question.sourceKey)).size).toBe(120);
    for (const question of ENGLISH_WRITTEN_QUESTIONS) {
      expect(question.options).toHaveLength(4);
      expect(question.options[question.correctIndex]).toBeTruthy();
    }
  });

  it("defines ten 60-question English exams and ten 50-question Politics exams", () => {
    expect(SUBJECT_EXAMS["tieng-anh"]).toHaveLength(10);
    expect(SUBJECT_EXAMS["ly-luan-chinh-tri"]).toHaveLength(10);
    expect(SUBJECT_EXAMS["tieng-anh"].every((exam) => exam.questionCount === 60)).toBe(true);
    expect(SUBJECT_EXAMS["ly-luan-chinh-tri"].every((exam) => exam.questionCount === 50)).toBe(true);

    const ids = MOCK_EXAMS.map((exam) => exam.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(MOCK_EXAMS).toHaveLength(35);
  });

  it("maps existing English essay categories to the combined filter", () => {
    expect(getAssignmentSkillOptionId("english-sentence-writing")).toBe("english-general-writing");
    expect(getAssignmentSkillOptionId("english-question-formation")).toBe("english-general-writing");
    expect(getAssignmentSkillOptionId("english-translation")).toBe("english-general-writing");
    expect(getAssignmentSkillOptionId("political-essay")).toBe("political-essay");
  });
});

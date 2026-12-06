import { describe, expect, it } from "vitest";
import { getLessonHeadings, getLessonContentPreview } from "@/lib/lesson-content";
import {
  createLawLessonContent,
  getLawAssignmentQuestions,
  LAW_QUESTIONS,
} from "@/lib/law-course-content";

describe("Law course content", () => {
  it("stores the ten prompts as essay questions and keeps their outlines in the lesson", () => {
    const assignmentQuestions = getLawAssignmentQuestions();
    const lessonContent = createLawLessonContent();
    const lessonHeadings = getLessonHeadings(lessonContent);
    const lessonPreview = getLessonContentPreview(lessonContent);

    expect(assignmentQuestions).toHaveLength(10);
    expect(assignmentQuestions.every((question) => question.questionType === "essay")).toBe(true);
    expect(assignmentQuestions.every((question) => question.options.length === 0)).toBe(true);
    expect(lessonHeadings.filter((heading) => heading.level === 2)).toHaveLength(10);
    expect(lessonPreview).toContain(LAW_QUESTIONS[0].outline[0]);
    expect(lessonPreview).toContain(LAW_QUESTIONS[9].outline[1]);
  });
});

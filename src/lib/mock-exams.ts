import type { SubjectId } from "@/lib/subjects";

export type MockExamDefinition = {
  id: string;
  name: string;
  subjectId: SubjectId;
  level: "basic" | "advanced" | "mixed";
  description: string;
  questionCount: number;
  durationSec: number;
};

export const MOCK_EXAMS: MockExamDefinition[] = Array.from({ length: 15 }, (_, index) => {
  const level = index < 7 ? "basic" : "advanced";
  const number = index + 1;
  return {
    id: `exam-${String(number).padStart(2, "0")}`,
    name: `Đề ${String(number).padStart(2, "0")}`,
    subjectId: "tin-hoc",
    level,
    description: level === "basic" ? "Mức cơ bản" : "Mức nâng cao",
    questionCount: 40,
    durationSec: 30 * 60,
  };
});

export const TIN_GENERAL_EXAM: MockExamDefinition = {
  id: "tin-general",
  name: "Đề thi thử tổng hợp",
  subjectId: "tin-hoc",
  level: "mixed",
  description: "Cơ bản và nâng cao",
  questionCount: 40,
  durationSec: 30 * 60,
};

export const SUBJECT_EXAMS: Record<SubjectId, MockExamDefinition[]> = {
  "tin-hoc": [TIN_GENERAL_EXAM, ...MOCK_EXAMS],
  "tieng-anh": [{
    id: "english-basic",
    name: "Đề Tiếng Anh cơ bản",
    subjectId: "tieng-anh",
    level: "basic",
    description: "Ngữ pháp, từ vựng và phát âm",
    questionCount: 40,
    durationSec: 30 * 60,
  }],
  "ly-luan-chinh-tri": [{
    id: "political-main",
    name: "Đề Lý luận Chính trị",
    subjectId: "ly-luan-chinh-tri",
    level: "basic",
    description: "30 câu trắc nghiệm",
    questionCount: 30,
    durationSec: 30 * 60,
  }],
};

const ALL_MOCK_EXAMS = Object.values(SUBJECT_EXAMS).flat();

export function getMockExam(examId: string) {
  return ALL_MOCK_EXAMS.find((exam) => exam.id === examId) ?? null;
}

export function getMockExamName(examId: string | null) {
  return (examId ? getMockExam(examId)?.name : null) ?? "Đề thi thử tổng hợp";
}

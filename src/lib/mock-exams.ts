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

const TIN_MOCK_EXAMS: MockExamDefinition[] = Array.from({ length: 15 }, (_, index) => {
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

const ENGLISH_MOCK_EXAMS: MockExamDefinition[] = Array.from({ length: 10 }, (_, index) => ({
  id: index === 0 ? "english-basic" : `english-${String(index + 1).padStart(2, "0")}`,
  name: `Đề ${String(index + 1).padStart(2, "0")}`,
  subjectId: "tieng-anh",
  level: "basic",
  description: "60 câu trắc nghiệm",
  questionCount: 60,
  durationSec: 30 * 60,
}));

const POLITICAL_MOCK_EXAMS: MockExamDefinition[] = Array.from({ length: 10 }, (_, index) => ({
  id: index === 0 ? "political-main" : `political-${String(index + 1).padStart(2, "0")}`,
  name: `Đề ${String(index + 1).padStart(2, "0")}`,
  subjectId: "ly-luan-chinh-tri",
  level: "basic",
  description: "50 câu trắc nghiệm",
  questionCount: 50,
  durationSec: 30 * 60,
}));

export const MOCK_EXAMS: MockExamDefinition[] = [
  ...TIN_MOCK_EXAMS,
  ...ENGLISH_MOCK_EXAMS,
  ...POLITICAL_MOCK_EXAMS,
];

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
  "tin-hoc": [TIN_GENERAL_EXAM, ...TIN_MOCK_EXAMS],
  "tieng-anh": ENGLISH_MOCK_EXAMS,
  "ly-luan-chinh-tri": POLITICAL_MOCK_EXAMS,
};

const ALL_MOCK_EXAMS = Object.values(SUBJECT_EXAMS).flat();

export function getMockExam(examId: string) {
  return ALL_MOCK_EXAMS.find((exam) => exam.id === examId) ?? null;
}

export function getMockExamName(examId: string | null) {
  return (examId ? getMockExam(examId)?.name : null) ?? "Đề thi thử tổng hợp";
}

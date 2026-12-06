import type { TeacherAssignment, TeacherCustomQuestion } from "./types";

export function formatVietnameseDate(value: string | null, includeTime = false) {
  if (!value) return "Chưa có thời hạn";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    ...(includeTime ? { timeStyle: "short" as const } : {}),
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(date);
}

export function formatAssignmentDuration(durationSec: number) {
  if (durationSec === 0) return "Không giới hạn";
  const minutes = Math.round(durationSec / 60);
  return `${minutes} phút`;
}

const QUESTION_TYPE_LABELS: Record<TeacherCustomQuestion["questionType"], string> = {
  single_choice: "Một đáp án",
  multiple_choice: "Nhiều đáp án",
  true_false: "Đúng / Sai",
  short_answer: "Trả lời ngắn",
  essay: "Tự luận",
};

export function getAssignmentQuestionTypeSummary(assignment: TeacherAssignment) {
  const counts = new Map<string, number>();
  if (assignment.questionIds.length > 0) {
    counts.set(QUESTION_TYPE_LABELS.single_choice, assignment.questionIds.length);
  }
  for (const question of assignment.customQuestions) {
    const label = QUESTION_TYPE_LABELS[question.questionType];
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts].map(([label, count]) => `${label}: ${count}`);
}

export function toLocalDateTime(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

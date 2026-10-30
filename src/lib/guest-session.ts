"use client";

const GUEST_ACCESS_KEY = "ontin_guest_access_date";
const GUEST_EXAMS_KEY = "ontin_guest_exams";
const GUEST_PAUSED_EXAM_KEY = "ontin_guest_paused_exam";
const GUEST_EXAMS_EVENT = "ontin-guest-exams-updated";

export type GuestExamResult = {
  id: string;
  correctCount: number;
  totalQuestions: number;
  timeTakenSec: number;
  completedAt: string;
  mode?: "practice" | "study" | "exam";
  topicName?: string;
  reviewItems?: GuestReviewItem[];
  topicBreakdown?: Array<{ topicName: string; correctCount: number; totalQuestions: number }>;
};

export type GuestReviewItem = {
  questionId: number;
  content: string;
  options: string[];
  correctIndex: number;
  selectedIndex: number | null;
  isCorrect: boolean;
  explanation: string;
  topicName?: string | null;
  markedForReview?: boolean;
  difficulty?: string;
};

export type GuestPausedExam = {
  examId: string | null;
  questions: Array<{ id: number; content: string; options: string[]; difficulty: string }>;
  answers: (number | null)[];
  markedForReview: boolean[];
  currentIndex: number;
  elapsedSec: number;
  pausedAt: string;
};

export function getVietnamDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function startGuestSession() {
  sessionStorage.setItem(GUEST_ACCESS_KEY, getVietnamDateKey());
  sessionStorage.removeItem(GUEST_EXAMS_KEY);
  sessionStorage.removeItem(GUEST_PAUSED_EXAM_KEY);
}

export function hasValidGuestSession() {
  const sessionDate = sessionStorage.getItem(GUEST_ACCESS_KEY);
  if (sessionDate === getVietnamDateKey()) return true;
  clearGuestSession();
  return false;
}

export function clearGuestSession() {
  sessionStorage.removeItem(GUEST_ACCESS_KEY);
  sessionStorage.removeItem(GUEST_EXAMS_KEY);
  sessionStorage.removeItem(GUEST_PAUSED_EXAM_KEY);
  window.dispatchEvent(new Event(GUEST_EXAMS_EVENT));
}

export function saveGuestPausedExam(exam: Omit<GuestPausedExam, "pausedAt">) {
  sessionStorage.setItem(
    GUEST_PAUSED_EXAM_KEY,
    JSON.stringify({ ...exam, pausedAt: new Date().toISOString() })
  );
  window.dispatchEvent(new Event(GUEST_EXAMS_EVENT));
}

export function getGuestPausedExamSnapshot() {
  return sessionStorage.getItem(GUEST_PAUSED_EXAM_KEY) ?? "";
}

export function parseGuestPausedExam(value: string): GuestPausedExam | null {
  try {
    const parsed: unknown = JSON.parse(value);
    if (typeof parsed !== "object" || parsed === null) return null;
    const exam = parsed as Record<string, unknown>;
    const isQuestion = (question: unknown): question is GuestPausedExam["questions"][number] =>
      typeof question === "object" &&
      question !== null &&
      Number.isInteger((question as Record<string, unknown>).id) &&
      typeof (question as Record<string, unknown>).content === "string" &&
      Array.isArray((question as Record<string, unknown>).options) &&
      (question as Record<string, unknown>).options instanceof Array &&
      ((question as Record<string, unknown>).options as unknown[]).every((option) => typeof option === "string") &&
      typeof (question as Record<string, unknown>).difficulty === "string";
    const questions = exam.questions;
    const answers = exam.answers;
    const marks = exam.markedForReview;
    if (
      (exam.examId !== null && typeof exam.examId !== "string") ||
      !Array.isArray(questions) ||
      !questions.every(isQuestion) ||
      !Array.isArray(answers) ||
      !answers.every((answer) => answer === null || (Number.isInteger(answer) && Number(answer) >= 0 && Number(answer) <= 3)) ||
      !Array.isArray(marks) ||
      !marks.every((mark) => typeof mark === "boolean") ||
      answers.length !== questions.length ||
      marks.length !== questions.length ||
      !Number.isInteger(exam.currentIndex) ||
      Number(exam.currentIndex) < 0 ||
      Number(exam.currentIndex) >= questions.length ||
      !Number.isInteger(exam.elapsedSec) ||
      Number(exam.elapsedSec) < 0 ||
      Number(exam.elapsedSec) > 30 * 60 ||
      typeof exam.pausedAt !== "string" ||
      Number.isNaN(Date.parse(exam.pausedAt))
    ) return null;
    return {
      examId: exam.examId,
      questions,
      answers: answers as (number | null)[],
      markedForReview: marks as boolean[],
      currentIndex: Number(exam.currentIndex),
      elapsedSec: Number(exam.elapsedSec),
      pausedAt: exam.pausedAt,
    };
  } catch {
    return null;
  }
}

export function clearGuestPausedExam() {
  sessionStorage.removeItem(GUEST_PAUSED_EXAM_KEY);
  window.dispatchEvent(new Event(GUEST_EXAMS_EVENT));
}

export function addGuestExamResult(result: Omit<GuestExamResult, "id" | "completedAt">) {
  const exams = getGuestExamResults();
  const saved = {
    ...result,
    id: crypto.randomUUID(),
    completedAt: new Date().toISOString(),
  };
  exams.unshift(saved);
  sessionStorage.setItem(GUEST_EXAMS_KEY, JSON.stringify(exams.slice(0, 100)));
  window.dispatchEvent(new Event(GUEST_EXAMS_EVENT));
  return saved.id;
}

export function getGuestExamResults(): GuestExamResult[] {
  return parseGuestExamResults(getGuestExamResultsSnapshot());
}

export function getGuestExamResultsSnapshot() {
  return sessionStorage.getItem(GUEST_EXAMS_KEY) ?? "[]";
}

export function getGuestExamResultsForActiveSessionSnapshot() {
  return sessionStorage.getItem(GUEST_ACCESS_KEY) === getVietnamDateKey()
    ? getGuestExamResultsSnapshot()
    : "[]";
}

export function parseGuestExamResults(value: string): GuestExamResult[] {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GuestExamResult =>
        typeof item === "object" &&
        item !== null &&
        typeof item.id === "string" &&
        typeof item.correctCount === "number" &&
        typeof item.totalQuestions === "number" &&
        typeof item.timeTakenSec === "number" &&
        typeof item.completedAt === "string"
    ).map((item) => ({
      ...item,
      mode: item.mode === "practice" || item.mode === "study" || item.mode === "exam" ? item.mode : "exam",
      reviewItems: Array.isArray(item.reviewItems)
        ? item.reviewItems.filter((result): result is GuestReviewItem =>
            typeof result === "object" && result !== null &&
            Number.isInteger(result.questionId) &&
            typeof result.content === "string" &&
            Array.isArray(result.options) && result.options.every((option) => typeof option === "string") &&
            Number.isInteger(result.correctIndex) &&
            (result.selectedIndex === null || Number.isInteger(result.selectedIndex)) &&
            typeof result.isCorrect === "boolean" &&
            typeof result.explanation === "string"
          )
        : [],
      topicBreakdown: Array.isArray(item.topicBreakdown)
        ? item.topicBreakdown.filter((entry) =>
            typeof entry === "object" && entry !== null &&
            typeof entry.topicName === "string" &&
            Number.isInteger(entry.correctCount) &&
            Number.isInteger(entry.totalQuestions) &&
            entry.correctCount >= 0 &&
            entry.totalQuestions > 0 &&
            entry.correctCount <= entry.totalQuestions
          )
        : [],
    }));
  } catch {
    sessionStorage.removeItem(GUEST_EXAMS_KEY);
    return [];
  }
}

export function subscribeGuestExamResults(callback: () => void) {
  window.addEventListener(GUEST_EXAMS_EVENT, callback);
  return () => window.removeEventListener(GUEST_EXAMS_EVENT, callback);
}

export function safeNextPath(value: string | null | undefined) {
  return value &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\") &&
    !/[\r\n]/.test(value)
    ? value
    : "/";
}

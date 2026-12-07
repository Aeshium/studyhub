"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Activity, ClipboardCheck, Search } from "lucide-react";
import { PortalBadge, PortalButton } from "@/components/portal-primitives";
import { formatVietnameseDate } from "./format";
import type { TeacherMutationMethod, TeacherSubmission } from "./types";

type SubmissionFilter = "all" | "ungraded" | "graded";
type GradeDraft = { score: string; feedback: string };
type ActivityEvent = {
  id: number;
  eventType: "visibility_hidden" | "visibility_visible" | "window_blur" | "window_focus" | "fullscreen_enter" | "fullscreen_exit";
  recordedAt: string;
};

const ACTIVITY_LABELS: Record<ActivityEvent["eventType"], string> = {
  visibility_hidden: "Trang thi chuyển sang nền",
  visibility_visible: "Trang thi được mở lại",
  window_blur: "Cửa sổ thi mất tiêu điểm",
  window_focus: "Cửa sổ thi nhận lại tiêu điểm",
  fullscreen_enter: "Bật chế độ toàn màn hình",
  fullscreen_exit: "Thoát chế độ toàn màn hình",
};

function getAnswerText(answer: number | number[] | string | null, options: string[]) {
  if (Array.isArray(answer)) {
    return answer.length
      ? answer.map((index) => `${String.fromCharCode(65 + index)}. ${options[index] ?? ""}`).join(" · ")
      : "Bỏ trống";
  }
  if (typeof answer === "number") return `${String.fromCharCode(65 + answer)}. ${options[answer] ?? ""}`;
  return answer?.trim() || "Bỏ trống";
}

function getCorrectAnswerText(question: TeacherSubmission["reviewQuestions"][number]) {
  if (question.questionType === "short_answer") return question.acceptedAnswers.join(" / ");
  return question.correctIndexes
    .map((index) => `${String.fromCharCode(65 + index)}. ${question.options[index] ?? ""}`)
    .join(" · ");
}

export function TeacherSubmissionManagement({
  submissions,
  loading,
  error,
  busy,
  onMutation,
}: {
  submissions: TeacherSubmission[];
  loading: boolean;
  error: string;
  busy: boolean;
  onMutation: (
    url: string,
    method: TeacherMutationMethod,
    body: Record<string, unknown> | undefined,
    successMessage: string
  ) => Promise<boolean>;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<SubmissionFilter>("ungraded");
  const [gradeDrafts, setGradeDrafts] = useState<Record<number, GradeDraft>>({});
  const [activityOpen, setActivityOpen] = useState<Record<number, boolean>>({});
  const [activityEvents, setActivityEvents] = useState<Record<number, ActivityEvent[]>>({});
  const [activityLoading, setActivityLoading] = useState<Record<number, boolean>>({});
  const [activityErrors, setActivityErrors] = useState<Record<number, string>>({});

  const filteredSubmissions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return submissions.filter((submission) =>
      (filter === "all" || (filter === "graded" ? submission.score !== null : submission.score === null)) &&
      (!normalized || `${submission.studentName} ${submission.studentEmail} ${submission.courseTitle} ${submission.assignmentTitle}`.toLowerCase().includes(normalized))
    );
  }, [submissions, filter, query]);
  const ungradedCount = submissions.filter((submission) => submission.score === null).length;

  function getDraft(submission: TeacherSubmission): GradeDraft {
    return gradeDrafts[submission.id] ?? {
      score: submission.score === null ? "" : String(submission.score),
      feedback: submission.feedback ?? "",
    };
  }

  function updateDraft(id: number, patch: Partial<GradeDraft>, submission: TeacherSubmission) {
    const current = getDraft(submission);
    setGradeDrafts((existing) => ({ ...existing, [id]: { ...current, ...patch } }));
  }

  async function saveGrade(event: FormEvent<HTMLFormElement>, submission: TeacherSubmission) {
    event.preventDefault();
    const grade = getDraft(submission);
    const saved = await onMutation(
      "/api/teacher/submissions",
      "PATCH",
      { id: submission.id, score: Number(grade.score), feedback: grade.feedback },
      "Đã lưu điểm và nhận xét."
    );
    if (saved) setGradeDrafts((current) => ({ ...current, [submission.id]: grade }));
  }

  async function toggleActivity(submission: TeacherSubmission) {
    const opening = !activityOpen[submission.id];
    setActivityOpen((current) => ({ ...current, [submission.id]: opening }));
    if (!opening || activityEvents[submission.id] || activityLoading[submission.id]) return;
    setActivityLoading((current) => ({ ...current, [submission.id]: true }));
    setActivityErrors((current) => ({ ...current, [submission.id]: "" }));
    try {
      const response = await fetch(`/api/teacher/submissions/${submission.id}/events`, { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Không tải được lịch sử hoạt động.");
      setActivityEvents((current) => ({ ...current, [submission.id]: payload }));
    } catch (caught) {
      setActivityErrors((current) => ({
        ...current,
        [submission.id]: caught instanceof Error ? caught.message : "Không tải được lịch sử hoạt động.",
      }));
    } finally {
      setActivityLoading((current) => ({ ...current, [submission.id]: false }));
    }
  }

  return (
    <section aria-labelledby="teacher-submissions-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Chấm và phản hồi</p>
          <h2 id="teacher-submissions-title" className="mt-1.5 text-2xl font-black text-white">Bài nộp</h2>
          <p className="mt-1 text-sm text-slate-400">
            {loading ? "Đang tải dữ liệu..." : `${filteredSubmissions.length} / ${submissions.length} bài nộp · ${ungradedCount} chờ chấm`}
          </p>
        </div>
        <PortalBadge tone={ungradedCount > 0 ? "warning" : "success"}>
          {loading ? "Đang tải" : `${ungradedCount} cần chấm`}
        </PortalBadge>
      </div>

      <div className="portal-panel mt-5 grid gap-3 p-3 sm:grid-cols-[minmax(16rem,1fr)_auto]">
        <label className="relative block min-w-0">
          <span className="sr-only">Tìm học sinh, khóa học hoặc bài tập</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm học sinh, khóa học hoặc bài tập"
            className="portal-control h-11 w-full rounded-lg pr-3 pl-10 text-sm"
          />
        </label>
        <select
          aria-label="Lọc trạng thái chấm bài"
          value={filter}
          onChange={(event) => setFilter(event.target.value as SubmissionFilter)}
          className="portal-control h-11 rounded-lg px-3 text-sm"
        >
          <option value="ungraded">Chưa chấm</option>
          <option value="graded">Đã chấm</option>
          <option value="all">Tất cả bài nộp</option>
        </select>
      </div>

      <div className="mt-4 space-y-3">
        {loading ? (
          <div className="portal-panel p-6">
            <span className="portal-loading-line block max-w-48">Đang tải bài nộp...</span>
          </div>
        ) : filteredSubmissions.length > 0 ? filteredSubmissions.map((submission) => {
          const grade = getDraft(submission);
          const autoGradedQuestions = submission.reviewQuestions.filter((question) => question.questionType !== "essay");
          const correctCount = autoGradedQuestions.filter((question) => question.isCorrect).length;
          return (
            <article key={submission.id} className="portal-panel min-w-0 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="break-words text-xs font-bold text-cyan-200">{submission.courseTitle} · {submission.assignmentTitle}</p>
                  <h3 className="mt-1 break-words font-bold text-white">{submission.studentName}</h3>
                  <p className="mt-1 break-all text-xs text-slate-500">{submission.studentEmail}</p>
                  {submission.submittedAt && (
                    <time className="mt-2 block text-xs text-slate-500" dateTime={submission.submittedAt}>
                      Nộp lúc {formatVietnameseDate(submission.submittedAt, true)}
                    </time>
                  )}
                </div>
                <PortalBadge tone={submission.score === null ? "warning" : "success"}>
                  {submission.score === null ? "Chưa chấm" : `Đã chấm · ${submission.score}/100`}
                </PortalBadge>
              </div>

              {submission.reviewQuestions.length > 0 ? (
                <details className="portal-subpanel mt-4 rounded-xl p-3 sm:p-4">
                  <summary className="cursor-pointer text-sm font-bold text-cyan-100">
                    Xem chi tiết câu trả lời
                    {autoGradedQuestions.length > 0
                      ? ` · ${correctCount}/${autoGradedQuestions.length} câu tự động đúng`
                      : " · Cần giáo viên chấm"}
                  </summary>
                  <div className="mt-3 space-y-3">
                    {submission.reviewQuestions.map((question, index) => (
                      <section key={question.id} className="border-t border-white/[0.08] pt-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h4 className="min-w-0 flex-1 text-sm font-semibold text-white">Câu {index + 1}. {question.content}</h4>
                          {question.questionType !== "essay" && (
                            <PortalBadge tone={question.isCorrect ? "success" : question.points > 0 ? "warning" : "danger"}>
                              {Math.round(question.points * 100)}% điểm
                            </PortalBadge>
                          )}
                        </div>
                        <p className={`mt-2 whitespace-pre-wrap break-words rounded-lg p-3 text-sm leading-6 ${
                          question.questionType === "essay" ? "border border-violet-300/15 bg-violet-300/[0.04] text-violet-100" : "bg-black/15 text-slate-300"
                        }`}>
                          <span className="font-semibold">{question.questionType === "essay" ? "Câu trả lời tự luận" : "Học sinh trả lời"}:</span>{" "}
                          {getAnswerText(question.selectedAnswer, question.options)}
                        </p>
                        {question.questionType !== "essay" && !question.isCorrect && (
                          <p className="mt-2 text-xs text-cyan-100">Đáp án đúng: {getCorrectAnswerText(question)}</p>
                        )}
                        {question.explanation && (
                          <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-400">{question.explanation}</p>
                        )}
                      </section>
                    ))}
                  </div>
                </details>
              ) : (
                <div className="portal-subpanel mt-4 rounded-xl p-3">
                  <p className="text-xs font-semibold text-slate-400">Nội dung bài nộp</p>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-200">{submission.content || "Không có nội dung văn bản."}</p>
                </div>
              )}

              {submission.assessmentType === "exam" && (
                <section className="portal-subpanel mt-3 rounded-xl p-3 sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="inline-flex items-center gap-2 text-sm font-bold text-white">
                        <Activity className="h-4 w-4 text-cyan-200" aria-hidden="true" />
                        Lịch sử hoạt động
                      </h4>
                      <p className="mt-1 text-xs text-slate-500">Các sự kiện chỉ để tham khảo, không tự kết luận gian lận.</p>
                    </div>
                    <PortalButton size="sm" variant="ghost" onClick={() => void toggleActivity(submission)}>
                      {activityOpen[submission.id] ? "Ẩn lịch sử" : "Xem lịch sử"}
                    </PortalButton>
                  </div>
                  {activityOpen[submission.id] && (
                    <div className="mt-3 border-t border-white/[0.08] pt-3">
                      {activityLoading[submission.id] ? (
                        <p className="portal-loading-line">Đang tải sự kiện...</p>
                      ) : activityErrors[submission.id] ? (
                        <p role="alert" className="text-sm text-rose-200">{activityErrors[submission.id]}</p>
                      ) : activityEvents[submission.id]?.length ? (
                        <ol className="space-y-2">
                          {activityEvents[submission.id].map((event) => (
                            <li key={event.id} className="flex flex-wrap justify-between gap-2 text-xs">
                              <span className="text-slate-300">{ACTIVITY_LABELS[event.eventType]}</span>
                              <time className="text-slate-500" dateTime={event.recordedAt}>
                                {formatVietnameseDate(event.recordedAt, true)}
                              </time>
                            </li>
                          ))}
                        </ol>
                      ) : (
                        <p className="text-xs text-slate-500">Không có sự kiện được ghi nhận.</p>
                      )}
                    </div>
                  )}
                </section>
              )}

              <form onSubmit={(event) => void saveGrade(event, submission)} className="mt-4 grid gap-3 border-t border-white/[0.08] pt-4 sm:grid-cols-[8rem_minmax(0,1fr)_auto]">
                <label className="text-xs font-semibold text-slate-400">Điểm (0–100)
                  <input
                    required
                    type="number"
                    min={0}
                    max={100}
                    value={grade.score}
                    onChange={(event) => updateDraft(submission.id, { score: event.target.value }, submission)}
                    className="portal-control mt-1 h-10 w-full rounded-lg px-3 text-sm"
                  />
                </label>
                <label className="text-xs font-semibold text-slate-400">Nhận xét
                  <input
                    maxLength={2000}
                    value={grade.feedback}
                    onChange={(event) => updateDraft(submission.id, { feedback: event.target.value }, submission)}
                    placeholder="Nhận xét dành cho học sinh"
                    className="portal-control mt-1 h-10 w-full rounded-lg px-3 text-sm"
                  />
                </label>
                <PortalButton type="submit" variant="primary" disabled={busy} className="self-end">
                  <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                  Lưu kết quả
                </PortalButton>
              </form>
            </article>
          );
        }) : (
          <div className="portal-empty-state portal-panel px-5 py-12">
            <p className="font-semibold text-slate-200">
              {error && submissions.length === 0
                ? "Không thể tải danh sách bài nộp."
                : submissions.length === 0
                  ? "Chưa có bài nộp nào."
                  : "Không có bài nộp phù hợp bộ lọc."}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {error && submissions.length === 0
                ? "Hãy tải lại trang sau."
                : submissions.length === 0
                  ? "Bài nộp của học sinh sẽ xuất hiện tại đây."
                  : "Thử đổi từ khóa hoặc trạng thái chấm."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

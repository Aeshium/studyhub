"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock3, Send, ShieldCheck } from "lucide-react";
import { PortalBadge, PortalButton } from "@/components/portal-primitives";

type Answer = number | number[] | string | null;
type ExamQuestion = {
  id: number;
  content: string;
  options: string[];
  order: number;
  questionType: "single_choice" | "multiple_choice" | "true_false" | "short_answer" | "essay";
  correctIndex?: number;
  correctAnswers?: number[];
  acceptedAnswers?: string[];
  explanation?: string;
};
type ExamSubmission = {
  id: number;
  score: number | null;
  feedback: string | null;
  startedAt: string | null;
  submittedAt: string | null;
  currentIndex: number;
  selectedAnswers: Answer[] | null;
};
type ExamDetail = {
  id: number;
  title: string;
  description: string;
  courseTitle: string;
  opensAt: string | null;
  dueAt: string | null;
  durationSec: number;
  resultsPublishedAt: string | null;
  questions: ExamQuestion[];
  latestSubmission: ExamSubmission | null;
};
type ExamSession = {
  id: number;
  startedAt: string;
  expiresAt: string;
  serverOffsetMs: number;
};
type ExamActivityEvent =
  | "visibility_hidden"
  | "visibility_visible"
  | "window_blur"
  | "window_focus"
  | "fullscreen_enter"
  | "fullscreen_exit";

function formatDuration(seconds: number) {
  const safe = Math.max(0, seconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const remainingSeconds = safe % 60;
  return [hours, minutes, remainingSeconds].map((value) => String(value).padStart(2, "0")).join(":");
}

function answerText(answer: Answer, options: string[]) {
  if (Array.isArray(answer)) {
    return answer.length
      ? answer.map((index) => `${String.fromCharCode(65 + index)}. ${options[index] ?? ""}`).join(" · ")
      : "Bỏ trống";
  }
  if (typeof answer === "number") return `${String.fromCharCode(65 + answer)}. ${options[answer] ?? ""}`;
  return answer?.trim() || "Bỏ trống";
}

function getCorrectAnswers(question: ExamQuestion) {
  return question.correctAnswers?.length
    ? question.correctAnswers
    : question.correctIndex === undefined ? [] : [question.correctIndex];
}

async function fetchExamDetail(assignmentId: number, review = false): Promise<ExamDetail> {
  const url = `/api/assignments/${assignmentId}${review ? "?review=latest-submitted" : ""}`;
  const response = await fetch(url, { cache: "no-store" });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error ?? "Không tải được nội dung kỳ thi.");
  return payload;
}

export function StudentExamRoom({ assignmentId: assignmentIdParam }: { assignmentId: string }) {
  const assignmentId = Number(assignmentIdParam);
  const [detail, setDetail] = useState<ExamDetail | null>(null);
  const [session, setSession] = useState<ExamSession | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [activityError, setActivityError] = useState("");
  const autoSubmitStarted = useRef(false);
  const submitLock = useRef(false);
  const invalidAssignmentId = !Number.isInteger(assignmentId) || assignmentId <= 0;
  const visibleError = invalidAssignmentId ? "Đường dẫn kỳ thi không hợp lệ." : error;

  const loadSubmittedDetail = useCallback(async (assignment: ExamDetail) => {
    if (assignment.resultsPublishedAt && assignment.latestSubmission?.submittedAt) {
      const reviewed = await fetchExamDetail(assignmentId, true);
      setDetail(reviewed);
    } else {
      setDetail(assignment);
    }
    setSubmitted(true);
    setSession(null);
  }, [assignmentId]);

  useEffect(() => {
    if (invalidAssignmentId) return;
    let active = true;
    async function initialize() {
      setLoading(true);
      setError("");
      try {
        const assignment = await fetchExamDetail(assignmentId);
        if (!active) return;
        if (assignment.latestSubmission?.submittedAt) {
          await loadSubmittedDetail(assignment);
          return;
        }
        if (assignment.resultsPublishedAt) {
          setDetail(assignment);
          setSubmitted(true);
          return;
        }
        const response = await fetch(`/api/assignments/${assignmentId}/start`, { method: "POST" });
        const sessionPayload = await response.json();
        if (!response.ok) throw new Error(sessionPayload.error ?? "Không thể vào phòng thi.");
        if (sessionPayload.submittedAt) {
          const refreshed = await fetchExamDetail(assignmentId);
          if (active) await loadSubmittedDetail(refreshed);
          return;
        }
        if (!sessionPayload.id || !sessionPayload.startedAt || !sessionPayload.expiresAt || !sessionPayload.serverNow) {
          throw new Error("Máy chủ chưa trả về đủ thông tin phiên thi.");
        }
        const resumedDetail = await fetchExamDetail(assignmentId);
        if (!active) return;
        if (resumedDetail.questions.length === 0) throw new Error("Kỳ thi chưa có câu hỏi.");
        const resumedSubmission = resumedDetail.latestSubmission;
        const isResuming = resumedSubmission?.id === sessionPayload.id;
        setDetail(resumedDetail);
        setAnswers(Array.from(
          { length: resumedDetail.questions.length },
          (_, index) => isResuming ? resumedSubmission?.selectedAnswers?.[index] ?? null : null
        ));
        setCurrentIndex(isResuming
          ? Math.min(resumedSubmission?.currentIndex ?? 0, resumedDetail.questions.length - 1)
          : 0);
        setSession({
          id: sessionPayload.id,
          startedAt: sessionPayload.startedAt,
          expiresAt: sessionPayload.expiresAt,
          serverOffsetMs: new Date(sessionPayload.serverNow).getTime() - Date.now(),
        });
        setCurrentTime(Date.now());
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : "Không thể vào phòng thi.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void initialize();
    return () => {
      active = false;
    };
  }, [assignmentId, invalidAssignmentId, loadSubmittedDetail]);

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!session) return;
    let active = true;
    const record = async (eventType: ExamActivityEvent) => {
      try {
        const response = await fetch(`/api/assignments/${assignmentId}/events`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: session.id, eventType }),
        });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error ?? "Không ghi nhận được sự kiện phòng thi.");
        if (payload.autoSubmitted && active) {
          setSession(null);
          setSubmitted(true);
          setNotice("Thời gian đã kết thúc. Bài làm đã được nộp tự động.");
        }
      } catch (caught) {
        if (active) setActivityError(caught instanceof Error ? caught.message : "Không ghi nhận được sự kiện phòng thi.");
      }
    };
    const onVisibilityChange = () => {
      void record(document.visibilityState === "hidden" ? "visibility_hidden" : "visibility_visible");
    };
    const onBlur = () => void record("window_blur");
    const onFocus = () => void record("window_focus");
    const onFullscreenChange = () => {
      void record(document.fullscreenElement ? "fullscreen_enter" : "fullscreen_exit");
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
    };
  }, [assignmentId, session]);

  const remainingSec = session
    ? Math.max(0, Math.ceil((new Date(session.expiresAt).getTime() - currentTime - session.serverOffsetMs) / 1000))
    : 0;

  const submitExam = useCallback(async (automatic: boolean) => {
    if (!session || submitLock.current) return;
    submitLock.current = true;
    setSubmitting(true);
    setError("");
    try {
      const payload = automatic
        ? { sessionId: session.id }
        : {
            sessionId: session.id,
            questionIds: detail?.questions.map((question) => question.id) ?? [],
            answers,
          };
      const response = await fetch(`/api/assignments/${assignmentId}/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không thể nộp bài thi.");
      setSubmitted(true);
      setSession(null);
      setConfirmSubmit(false);
      setNotice(automatic
        ? "Thời gian đã kết thúc. Bài làm đã được nộp tự động."
        : "Đã nộp bài thi. Kết quả sẽ hiển thị sau khi giáo viên công bố.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không thể nộp bài thi.");
      if (automatic) autoSubmitStarted.current = false;
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  }, [answers, assignmentId, detail, session]);

  useEffect(() => {
    if (session && remainingSec === 0 && !autoSubmitStarted.current) {
      autoSubmitStarted.current = true;
      void submitExam(true);
    }
  }, [remainingSec, session, submitExam]);

  useEffect(() => {
    if (!session || submitted || !detail) return;
    const timeout = window.setTimeout(async () => {
      setSaving(true);
      try {
        const response = await fetch(`/api/assignments/${assignmentId}/start`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: session.id,
            questionIds: detail.questions.map((question) => question.id),
            answers,
            currentIndex,
          }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Không thể tự động lưu câu trả lời.");
        if (result.autoSubmitted) {
          setSession(null);
          setSubmitted(true);
          setNotice("Thời gian đã kết thúc. Bài làm đã được nộp tự động.");
        }
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Không thể tự động lưu câu trả lời.");
      } finally {
        setSaving(false);
      }
    }, 500);
    return () => window.clearTimeout(timeout);
  }, [answers, assignmentId, currentIndex, detail, session, submitted]);

  function updateAnswer(answer: Answer) {
    setAnswers((current) => current.map((value, index) => index === currentIndex ? answer : value));
  }

  const question = detail?.questions[currentIndex];
  const currentAnswer = answers[currentIndex] ?? null;
  const isPublished = detail?.resultsPublishedAt !== null && detail?.resultsPublishedAt !== undefined;
  const hasSubmittedAttempt = Boolean(detail?.latestSubmission?.submittedAt);

  return (
    <main className="mx-auto min-h-[70svh] max-w-5xl px-4 pb-20 pt-24 sm:px-6">
      <Link href="/thi" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-white">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Danh sách kỳ thi
      </Link>

      {loading && !invalidAssignmentId ? (
        <div className="atelier-page-card mt-5 p-6"><p className="portal-loading-line">Đang khôi phục phòng thi...</p></div>
      ) : visibleError && !detail ? (
        <div className="atelier-page-card mt-5 p-6">
          <p role="alert" className="text-sm text-rose-100">{visibleError}</p>
        </div>
      ) : detail && submitted ? (
        <section className="mt-5 space-y-4">
          <div className="atelier-page-card p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-cyan-200">{detail.courseTitle}</p>
                <h1 className="mt-2 text-2xl font-black text-white sm:text-3xl">{detail.title}</h1>
              </div>
              <PortalBadge tone={isPublished && hasSubmittedAttempt ? "success" : "info"}>
                {isPublished && !hasSubmittedAttempt ? "Kỳ thi đã kết thúc" : isPublished ? "Đã công bố kết quả" : "Đã nộp · Chờ công bố"}
              </PortalBadge>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {isPublished && !hasSubmittedAttempt
                ? "Bạn chưa có lượt nộp cho kỳ thi này."
                : isPublished
                  ? "Kết quả và đáp án dưới đây đã được giáo viên công bố."
                  : "Bài thi đã được ghi nhận. Điểm số, đáp án và nhận xét sẽ hiển thị sau khi giáo viên công bố kết quả."}
            </p>
            {isPublished && hasSubmittedAttempt && detail.latestSubmission && (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-300/15 bg-emerald-300/[0.05] p-4">
                  <p className="text-xs font-semibold text-emerald-100/70">Điểm số</p>
                  <p className="mt-1 text-3xl font-black text-white">
                    {detail.latestSubmission.score === null ? "Đang chờ chấm" : `${detail.latestSubmission.score}/100`}
                  </p>
                </div>
                {detail.latestSubmission.feedback && (
                  <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
                    <p className="text-xs font-semibold text-slate-400">Nhận xét của giáo viên</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-200">{detail.latestSubmission.feedback}</p>
                  </div>
                )}
              </div>
            )}
          </div>
          {isPublished && hasSubmittedAttempt && detail.questions.map((item, index) => (
            <article key={item.id} className="atelier-page-card p-4 sm:p-5">
              <h2 className="font-bold text-white">Câu {index + 1}. {item.content}</h2>
              <p className="mt-3 text-sm text-slate-300">
                Câu trả lời của bạn: {answerText(detail.latestSubmission?.selectedAnswers?.[index] ?? null, item.options)}
              </p>
              {item.questionType !== "essay" && (
                <p className="mt-2 text-sm text-emerald-200">
                  Đáp án đúng: {answerText(getCorrectAnswers(item), item.options)}
                </p>
              )}
              {item.explanation && <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.explanation}</p>}
            </article>
          ))}
        </section>
      ) : detail && session && question ? (
        <section className="mt-5">
          <header className="atelier-page-card p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-cyan-200">{detail.courseTitle}</p>
                <h1 className="mt-1 break-words text-xl font-black text-white sm:text-2xl">{detail.title}</h1>
              </div>
              <div className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 font-mono text-lg font-black tabular-nums ${
                remainingSec <= 60 ? "border-rose-300/30 bg-rose-300/10 text-rose-100" : "border-cyan-300/20 bg-cyan-300/[0.06] text-cyan-100"
              }`} role="timer" aria-live="off">
                <Clock3 className="h-4 w-4" aria-hidden="true" />
                {formatDuration(remainingSec)}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3 text-xs text-slate-400">
              <p>Câu {currentIndex + 1}/{detail.questions.length}</p>
              <p aria-live="polite">{saving ? "Đang lưu câu trả lời..." : "Đã tự động lưu"}</p>
            </div>
          </header>

          {visibleError && (
            <div role="alert" className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-300/20 bg-rose-300/[0.05] p-3 text-sm text-rose-100">
              <span>{visibleError}</span>
              {remainingSec === 0 && (
                <PortalButton
                  size="sm"
                  variant="secondary"
                  disabled={submitting}
                  onClick={() => {
                    autoSubmitStarted.current = true;
                    void submitExam(true);
                  }}
                >
                  Thử nộp lại
                </PortalButton>
              )}
              {activityError && <p role="status" className="mt-3 rounded-xl border border-amber-300/20 bg-amber-300/[0.05] p-3 text-sm text-amber-100">{activityError}</p>}
            </div>
          )}
          {notice && <p role="status" className="mt-3 rounded-xl border border-emerald-300/20 bg-emerald-300/[0.05] p-3 text-sm text-emerald-100">{notice}</p>}

          <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_15rem]">
            <article className="atelier-page-card min-w-0 p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <PortalBadge tone="neutral">
                  {question.questionType === "essay" ? "Tự luận" : question.questionType === "short_answer" ? "Trả lời ngắn" : question.questionType === "multiple_choice" ? "Chọn nhiều đáp án" : "Chọn một đáp án"}
                </PortalBadge>
                {question.questionType === "essay" && <span className="text-xs text-violet-200">Giáo viên sẽ chấm câu này</span>}
              </div>
              <h2 className="mt-4 whitespace-pre-wrap text-lg font-bold leading-relaxed text-white">{question.content}</h2>
              {question.questionType === "essay" ? (
                <textarea
                  value={typeof currentAnswer === "string" ? currentAnswer : ""}
                  onChange={(event) => updateAnswer(event.target.value)}
                  maxLength={20_000}
                  rows={8}
                  aria-label={`Câu trả lời tự luận cho câu ${currentIndex + 1}`}
                  className="portal-control mt-5 w-full rounded-xl p-4 text-sm leading-relaxed"
                  placeholder="Nhập câu trả lời của bạn..."
                />
              ) : question.questionType === "short_answer" ? (
                <input
                  value={typeof currentAnswer === "string" ? currentAnswer : ""}
                  onChange={(event) => updateAnswer(event.target.value)}
                  maxLength={2000}
                  aria-label={`Câu trả lời cho câu ${currentIndex + 1}`}
                  className="portal-control mt-5 h-12 w-full rounded-xl px-4 text-sm"
                  placeholder="Nhập câu trả lời..."
                />
              ) : (
                <div className="mt-5 space-y-2.5">
                  {question.options.map((option, index) => {
                    const selected = Array.isArray(currentAnswer)
                      ? currentAnswer.includes(index)
                      : currentAnswer === index;
                    return (
                      <label key={index} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition ${
                        selected ? "border-cyan-300/40 bg-cyan-300/[0.08] text-white" : "border-white/[0.08] bg-white/[0.02] text-slate-300 hover:bg-white/[0.05]"
                      }`}>
                        <input
                          type={question.questionType === "multiple_choice" ? "checkbox" : "radio"}
                          name={`exam-question-${question.id}`}
                          checked={selected}
                          onChange={(event) => {
                            if (question.questionType === "multiple_choice") {
                              const selectedIndexes = Array.isArray(currentAnswer) ? currentAnswer : [];
                              updateAnswer(event.target.checked
                                ? [...selectedIndexes, index]
                                : selectedIndexes.filter((item) => item !== index));
                            } else {
                              updateAnswer(index);
                            }
                          }}
                          className="mt-0.5 accent-cyan-300"
                        />
                        <span className="min-w-0 whitespace-pre-wrap">{String.fromCharCode(65 + index)}. {option}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              <div className="mt-6 flex flex-wrap justify-between gap-2 border-t border-white/[0.08] pt-4">
                <PortalButton disabled={currentIndex === 0 || submitting} onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))}>
                  Câu trước
                </PortalButton>
                {currentIndex < detail.questions.length - 1 ? (
                  <PortalButton variant="primary" disabled={submitting} onClick={() => setCurrentIndex((index) => Math.min(detail.questions.length - 1, index + 1))}>
                    Câu tiếp theo
                  </PortalButton>
                ) : (
                  <PortalButton variant="primary" disabled={submitting} onClick={() => setConfirmSubmit(true)}>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Nộp bài
                  </PortalButton>
                )}
              </div>
            </article>

            <aside className="atelier-page-card h-fit p-4">
              <h2 className="text-sm font-bold text-white">Danh sách câu hỏi</h2>
              <div className="mt-3 grid grid-cols-5 gap-2 lg:grid-cols-4">
                {detail.questions.map((item, index) => {
                  const answered = answers[index] !== null && answers[index] !== undefined &&
                    (!Array.isArray(answers[index]) || answers[index].length > 0) &&
                    (typeof answers[index] !== "string" || answers[index].trim().length > 0);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`Đi đến câu ${index + 1}${answered ? ", đã trả lời" : ", chưa trả lời"}`}
                      aria-current={currentIndex === index ? "step" : undefined}
                      onClick={() => setCurrentIndex(index)}
                      className={`grid aspect-square place-items-center rounded-lg border text-sm font-bold transition ${
                        currentIndex === index
                          ? "border-cyan-300 bg-cyan-300 text-ink-950"
                          : answered
                            ? "border-emerald-300/30 bg-emerald-300/[0.08] text-emerald-100"
                            : "border-white/[0.08] bg-white/[0.02] text-slate-400 hover:text-white"
                      }`}
                    >
                      {index + 1}
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="h-4 w-4 text-emerald-200" aria-hidden="true" />
                Câu trả lời được lưu tự động.
              </div>
              <PortalButton variant="primary" disabled={submitting} onClick={() => setConfirmSubmit(true)} className="mt-4 w-full">
                <Send className="h-4 w-4" aria-hidden="true" />
                Nộp bài thi
              </PortalButton>
            </aside>
          </div>
        </section>
      ) : detail ? (
        <div className="atelier-page-card mt-5 p-6">
          <h1 className="text-xl font-bold text-white">{detail.title}</h1>
          <p className="mt-2 text-sm text-slate-400">Kỳ thi hiện không có phiên làm bài đang mở.</p>
        </div>
      ) : null}

      {confirmSubmit && session && (
        <div className="portal-dialog-backdrop fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4">
          <section role="alertdialog" aria-modal="true" aria-labelledby="exam-submit-title" className="portal-editor-dialog w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-cyan-200" aria-hidden="true" />
              <div>
                <h2 id="exam-submit-title" className="font-bold text-white">Nộp bài thi?</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">Sau khi nộp, bạn không thể sửa câu trả lời. Câu tự luận sẽ được giáo viên chấm.</p>
              </div>
            </div>
            {visibleError && <p role="alert" className="portal-message-error mt-4">{visibleError}</p>}
            <div className="mt-5 flex flex-col-reverse justify-end gap-2 sm:flex-row">
              <PortalButton disabled={submitting} onClick={() => setConfirmSubmit(false)}>Tiếp tục làm bài</PortalButton>
              <PortalButton variant="primary" loading={submitting} onClick={() => void submitExam(false)}>Xác nhận nộp bài</PortalButton>
            </div>
          </section>
        </div>
      )}

      {submitted && notice && <p role="status" className="sr-only">{notice}</p>}
    </main>
  );
}

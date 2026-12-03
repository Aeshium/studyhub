"use client";
// Client Component của trang Lịch sử:
// - Nhận danh sách lượt làm bài từ Server Component qua props
// - Bấm "Xem lại" → fetch GET /api/attempts/[id] → mở modal xem từng câu
import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ClipboardList,
  Eye,
  Loader2,
  Trash2,
  X,
  Timer,
  Play,
  RotateCcw,
  Bookmark,
} from "lucide-react";
import type { AttemptSummary } from "@/lib/queries";
import type { PausedExamSummary } from "@/lib/queries";
import { getMockExamName } from "@/lib/mock-exams";
import {
  getGuestPausedExamSnapshot,
  getGuestExamResultsSnapshot,
  parseGuestPausedExam,
  parseGuestExamResults,
  subscribeGuestExamResults,
} from "@/lib/guest-session";
import {
  ResultReview,
  ScoreRing,
  type ReviewItem,
} from "@/components/quiz/result-review";
import {
  getAttemptHistoryHiddenBefore,
  hideExistingAttemptHistory,
  subscribeAttemptHistoryVisibility,
} from "@/lib/attempt-history-visibility";

type AttemptDetail = {
  id: number;
  topicId: string | null;
  topicName: string | null;
  examId: string | null;
  mode: string;
  totalQuestions: number;
  correctCount: number;
  timeTakenSec: number;
  createdAt: string;
  results: ReviewItem[];
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function HistoryClient({
  attempts,
  isGuest = false,
  userId,
}: {
  attempts: AttemptSummary[];
  isGuest?: boolean;
  userId: number | null;
}) {
  const [detail, setDetail] = useState<AttemptDetail | null>(null);
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const hiddenBefore = useSyncExternalStore(
    subscribeAttemptHistoryVisibility,
    () => (userId === null ? 0 : getAttemptHistoryHiddenBefore(userId)),
    () => 0
  );
  const [pausedExams, setPausedExams] = useState<PausedExamSummary[]>([]);
  const [pausedLoadError, setPausedLoadError] = useState("");
  const guestResultsValue = useSyncExternalStore(
    subscribeGuestExamResults,
    getGuestExamResultsSnapshot,
    () => "[]"
  );
  const guestResults = parseGuestExamResults(guestResultsValue);
  const guestPausedExamValue = useSyncExternalStore(
    subscribeGuestExamResults,
    getGuestPausedExamSnapshot,
    () => ""
  );
  const guestPausedExam = isGuest ? parseGuestPausedExam(guestPausedExamValue) : null;

  useEffect(() => {
    if (isGuest) return;
    void fetch("/api/mock-exams/sessions")
      .then(async (response) => {
        if (!response.ok) throw new Error("Không tải được danh sách bài thi tạm dừng.");
        setPausedExams(await response.json());
      })
      .catch((error: unknown) => {
        setPausedLoadError(error instanceof Error ? error.message : "Không tải được bài thi tạm dừng.");
      });
  }, [isGuest]);

  const visibleAttempts = attempts.filter(
    (attempt) => Date.parse(attempt.createdAt) > hiddenBefore
  );

  function clearHistory() {
    if (userId === null) return;
    const confirmed = window.confirm(
      "Ẩn toàn bộ lịch sử làm bài trên trình duyệt này? Dữ liệu trong database vẫn được giữ nguyên."
    );
    if (confirmed) {
      hideExistingAttemptHistory(userId);
    }
  }

  async function openDetail(id: number) {
    setLoadingId(id);
    try {
      const res = await fetch(`/api/attempts/${id}`);
      if (res.ok) setDetail(await res.json());
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 pb-24 sm:px-6">
      <p className="text-sm font-bold tracking-[0.25em] text-amber-300 uppercase">
        Theo dõi tiến bộ
      </p>
      <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
        Lịch sử ôn luyện
      </h1>
      {userId !== null && (
        <button
          type="button"
          onClick={clearHistory}
          className="atelier-status-danger mt-4 inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition active:scale-[0.98]"
        >
          <Trash2 className="h-4 w-4" />
          Xóa sạch lịch sử
        </button>
      )}
      <p className="mt-3 text-sm text-slate-500">
        {isGuest
          ? "Kết quả và bài thi tạm dừng của Guest chỉ được giữ trong tab này, tự xóa khi đóng tab hoặc sang ngày mới."
          : <>Các lượt luyện tập và thi thử được lưu riêng theo tài khoản — dùng <b className="text-slate-300">Xem lại</b> hoặc <b className="text-slate-300">Luyện câu sai</b> để tiếp tục.</>}
      </p>
      {pausedLoadError && <p role="alert" className="mt-4 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{pausedLoadError}</p>}

      {visibleAttempts.length === 0 && guestResults.length === 0 && pausedExams.length === 0 && !guestPausedExam ? (
        <div className="glass mt-10 rounded-3xl p-12 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white/5 text-slate-500">
            <ClipboardList className="h-7 w-7" />
          </span>
          <p className="mt-5 font-bold text-white">Chưa có lượt làm bài nào</p>
          <p className="mt-1.5 text-sm text-slate-500">
            Làm một đề ngay — kết quả hoặc bài thi đang tạm dừng sẽ xuất hiện ở đây.
          </p>
          <Link
            href="/thi-thu"
            className="atelier-page-primary mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-black"
          >
            <Play className="h-4 w-4" strokeWidth={2.6} />
            Thi thử ngay
          </Link>
        </div>
      ) : (
        <div className="mt-10 space-y-4">
          {guestPausedExam && (
            <div className="glass flex flex-col gap-4 rounded-2xl border border-amber-300/20 p-5 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <span className="atelier-status-warning rounded-full border px-3 py-1 text-xs font-bold">Đang tạm dừng · Guest</span>
                <h2 className="mt-2 font-black text-white">{getMockExamName(guestPausedExam.examId)}</h2>
                <p className="mt-1 text-xs text-slate-400">
                  {formatDate(guestPausedExam.pausedAt)} · Đã làm {guestPausedExam.answers.filter((answer) => answer !== null).length}/{guestPausedExam.questions.length} câu · Đã dùng {formatTime(guestPausedExam.elapsedSec)}
                </p>
              </div>
              <Link href="/thi-thu?resumeGuest=1" className="atelier-status-warning inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-black">
                <Play className="h-4 w-4" /> Tiếp tục làm bài
              </Link>
            </div>
          )}
          {pausedExams.map((exam) => (
            <div key={exam.id} className="glass flex flex-col gap-4 rounded-2xl border border-amber-300/20 p-5 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <span className="atelier-status-warning rounded-full border px-3 py-1 text-xs font-bold">Đang tạm dừng</span>
                <h2 className="mt-2 font-black text-white">{getMockExamName(exam.examId)}</h2>
                <p className="mt-1 text-xs text-slate-400">
                  {formatDate(exam.pausedAt)} · Đã làm {exam.answeredCount}/{exam.questionCount} câu · Đã dùng {formatTime(exam.elapsedSec)}
                </p>
              </div>
              <Link
                href={`/thi-thu?resumeSessionId=${exam.id}`}
                className="atelier-status-warning inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-black"
              >
                <Play className="h-4 w-4" /> Tiếp tục làm bài
              </Link>
            </div>
          ))}
          {(isGuest
            ? guestResults.map((item) => ({
                id: item.id,
                examId: null,
                topicName: item.topicName ?? "Thi thử tổng hợp",
                topicColorFrom: null,
                topicColorTo: null,
                mode: item.mode ?? "exam",
                correctCount: item.correctCount,
                totalQuestions: item.totalQuestions,
                markedCount: item.reviewItems?.filter((result) => result.markedForReview).length ?? 0,
                timeTakenSec: item.timeTakenSec,
                createdAt: item.completedAt,
                reviewItems: item.reviewItems,
                isGuestResult: true as const,
              }))
            : visibleAttempts.map((item) => ({ ...item, reviewItems: undefined, isGuestResult: false as const }))
          ).map((a, i) => {
            const percent = Math.round((a.correctCount / a.totalQuestions) * 100);
            return (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.04 }}
                className="glass flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="atelier-topic-tag rounded-full px-3 py-1 text-xs font-bold"
                    >
                      {a.topicName ?? getMockExamName(a.examId)}
                    </span>
                    {a.mode === "exam" ? (
                      <span className="atelier-status-neutral inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold">
                        <Timer className="h-3 w-3" /> Thi thử
                      </span>
                    ) : a.mode === "study" ? (
                      <span className="atelier-status-neutral inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold">
                        Ôn tập từng câu
                      </span>
                    ) : (
                      <span className="atelier-status-success inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold">
                        Luyện tập
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{formatDate(a.createdAt)} · {formatTime(a.timeTakenSec)}</p>
                </div>

                <div className="w-full sm:w-36">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-400">
                      {a.correctCount}/{a.totalQuestions} câu đúng
                    </span>
                    <span className={percent >= 80 ? "text-emerald-300" : percent >= 50 ? "text-amber-300" : "text-rose-300"}>
                      {percent}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/8">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${percent}%`, background: "var(--dash-orange)" }}
                    />
                  </div>
                </div>

                {!a.isGuestResult && typeof a.id === "number" && (
                  <button
                    onClick={() => {
                      if (typeof a.id === "number") void openDetail(a.id);
                    }}
                    disabled={loadingId === a.id}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/12 px-4 py-2.5 text-xs font-black text-white transition-colors hover:bg-white/8 disabled:opacity-60"
                  >
                    {loadingId === a.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                    Xem lại
                  </button>
                )}
                {a.isGuestResult && a.reviewItems?.some((result) => !result.isCorrect) === true && (
                  <Link
                    href={`/on-luyen?guestReviewId=${encodeURIComponent(a.id)}&reviewGroup=incorrect`}
                    className="atelier-status-danger inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-black transition"
                  >
                    <RotateCcw className="h-4 w-4" /> Luyện câu sai
                  </Link>
                )}
                {a.isGuestResult && a.markedCount > 0 && (
                  <Link
                    href={`/on-luyen?guestReviewId=${encodeURIComponent(a.id)}&reviewGroup=marked`}
                    className="atelier-status-neutral inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-black transition"
                  >
                    <Bookmark className="h-4 w-4" /> Câu đã đánh dấu
                  </Link>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Modal xem lại bài làm */}
      <AnimatePresence>
        {detail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="atelier-review-backdrop fixed inset-0 z-50 grid place-items-center overflow-hidden p-4 backdrop-blur-sm"
            onClick={() => setDetail(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="atelier-review-dialog glass relative flex w-full max-w-3xl flex-col rounded-[2rem]"
            >
              <button
                onClick={() => setDetail(null)}
                className="absolute top-4 right-4 z-10 grid h-10 w-10 place-items-center rounded-xl border border-white/12 bg-white/5 text-slate-300 transition-colors hover:bg-white/10"
                aria-label="Đóng"
              >
                <X className="h-5 w-5" />
              </button>

              <div
                className="atelier-review-dialog-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-16 pb-6 sm:px-9 sm:pb-9"
                data-lenis-prevent
                tabIndex={0}
                aria-label="Nội dung chi tiết lượt làm"
              >
                <p className="text-xs font-bold tracking-widest text-slate-500 uppercase">
                  Chi tiết lượt làm · {detail.topicName ?? getMockExamName(detail.examId)}
                </p>
                <div className="mt-4">
                  <ScoreRing percent={Math.round((detail.correctCount / detail.totalQuestions) * 100)} />
                </div>
                <p className="mt-4 text-center text-2xl font-black text-white">
                  {detail.correctCount}/{detail.totalQuestions} câu đúng
                  <span className="ml-2 text-sm font-bold text-slate-500">· {formatTime(detail.timeTakenSec)}</span>
                </p>
                <p className="mt-2 text-center text-xs text-slate-500">{formatDate(detail.createdAt)}</p>

                <ResultReview results={detail.results} />
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {detail.correctCount < detail.totalQuestions && (
                    <Link
                      href={`/on-luyen?reviewAttemptId=${detail.id}&reviewGroup=incorrect`}
                      onClick={() => setDetail(null)}
                      className="atelier-status-danger inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-black"
                    >
                      <RotateCcw className="h-4 w-4" /> Luyện câu sai
                    </Link>
                  )}
                  {detail.results.some((item) => item.markedForReview) && (
                    <Link
                      href={`/on-luyen?reviewAttemptId=${detail.id}&reviewGroup=marked`}
                      onClick={() => setDetail(null)}
                      className="atelier-status-neutral inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-black"
                    >
                      <Bookmark className="h-4 w-4" /> Câu đã đánh dấu
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

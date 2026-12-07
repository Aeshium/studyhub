"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarClock, Clock3 } from "lucide-react";
import { PortalBadge, PortalButton } from "@/components/portal-primitives";

type Exam = {
  id: number;
  title: string;
  description: string;
  opensAt: string | null;
  dueAt: string | null;
  durationSec: number;
  courseTitle: string;
  resultsPublishedAt: string | null;
  latestSubmission: {
    score: number | null;
    feedback: string | null;
    submittedAt: string | null;
  } | null;
  status: "upcoming" | "open" | "expired" | "submitted";
};

function formatExamDate(value: string | null) {
  if (!value) return "Không giới hạn";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(value));
}

export function StudentExams() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/assignments?type=exam", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error ?? "Không tải được danh sách kỳ thi.");
        if (active) setExams(payload);
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : "Không tải được danh sách kỳ thi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="mx-auto min-h-[70svh] max-w-6xl px-4 pb-20 pt-28 sm:px-6">
      <p className="atelier-page-kicker">Đánh giá trong khóa học</p>
      <h1 className="atelier-page-heading mt-2">Kỳ thi trực tuyến</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
        Kỳ thi được giao trong các khóa học bạn đã tham gia. Bài làm được lưu tự động và chỉ được thực hiện một lần.
      </p>

      {error && <p role="alert" className="mt-5 rounded-xl border border-rose-300/20 bg-rose-300/[0.05] p-4 text-sm text-rose-100">{error}</p>}
      {loading ? (
        <p className="portal-loading-line mt-6">Đang tải kỳ thi...</p>
      ) : exams.length > 0 ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {exams.map((exam) => {
            const resultAvailable = exam.resultsPublishedAt !== null;
            const submitted = exam.latestSubmission?.submittedAt !== null && exam.latestSubmission !== null;
            const isAvailable = !resultAvailable && exam.status === "open" && !submitted;
            const statusLabel = submitted
              ? resultAvailable
                ? exam.latestSubmission?.score === null ? "Đã nộp · Chưa có điểm" : `Đã chấm · ${exam.latestSubmission?.score}/100`
                : "Đã nộp · Chờ công bố"
              : resultAvailable
                ? "Đã kết thúc"
                : exam.status === "upcoming"
                ? "Chưa mở"
                : exam.status === "expired"
                  ? "Đã đóng"
                  : exam.latestSubmission
                    ? "Đang làm"
                    : "Đang mở";
            return (
              <article key={exam.id} className="atelier-page-card min-w-0 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-cyan-200">{exam.courseTitle}</p>
                    <h2 className="mt-2 break-words text-xl font-black text-white">{exam.title}</h2>
                  </div>
                  <PortalBadge tone={submitted && resultAvailable ? "success" : isAvailable ? "info" : "neutral"}>
                    {statusLabel}
                  </PortalBadge>
                </div>
                {exam.description && <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-400">{exam.description}</p>}
                <div className="mt-4 grid gap-2 text-xs text-slate-400 sm:grid-cols-2">
                  <p className="inline-flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 shrink-0 text-cyan-200" aria-hidden="true" />
                    Mở: {formatExamDate(exam.opensAt)}
                  </p>
                  <p className="inline-flex items-center gap-2">
                    <Clock3 className="h-4 w-4 shrink-0 text-cyan-200" aria-hidden="true" />
                    {Math.round(exam.durationSec / 60)} phút
                  </p>
                  {exam.dueAt && <p className="sm:col-span-2">Đóng: {formatExamDate(exam.dueAt)}</p>}
                </div>
                {submitted && exam.latestSubmission?.feedback && resultAvailable && (
                  <p className="mt-4 rounded-lg bg-white/[0.04] p-3 text-sm text-slate-300">{exam.latestSubmission.feedback}</p>
                )}
                <div className="mt-5 flex justify-end border-t border-white/[0.08] pt-4">
                  {resultAvailable && !submitted ? (
                    <PortalButton disabled>Kỳ thi đã kết thúc</PortalButton>
                  ) : exam.status === "upcoming" ? (
                    <PortalButton disabled>Chưa đến giờ mở</PortalButton>
                  ) : exam.status === "expired" && !exam.latestSubmission ? (
                    <PortalButton disabled>Kỳ thi đã đóng</PortalButton>
                  ) : (
                    <Link
                      href={`/thi/${exam.id}`}
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-cyan-300 px-4 text-sm font-bold text-ink-950 transition hover:bg-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200"
                    >
                      {submitted ? "Xem trạng thái" : exam.latestSubmission ? "Tiếp tục làm bài" : "Vào phòng thi"}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="atelier-page-card mt-6 p-8 text-center">
          <h2 className="font-bold text-white">Chưa có kỳ thi được giao</h2>
          <p className="mt-2 text-sm text-slate-400">Kỳ thi sẽ xuất hiện khi giáo viên xuất bản trong khóa học bạn đã tham gia.</p>
        </div>
      )}
    </main>
  );
}

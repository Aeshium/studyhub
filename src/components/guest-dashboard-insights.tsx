"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { TopicWithCount } from "@/lib/queries";
import {
  getGuestExamResultsForActiveSessionSnapshot,
  parseGuestExamResults,
  subscribeGuestExamResults,
} from "@/lib/guest-session";

export function GuestDashboardInsights({ topics }: { topics: TopicWithCount[] }) {
  const savedResults = useSyncExternalStore(
    subscribeGuestExamResults,
    getGuestExamResultsForActiveSessionSnapshot,
    () => "[]"
  );
  const results = parseGuestExamResults(savedResults);
  const totalCorrect = results.reduce((sum, result) => sum + result.correctCount, 0);
  const totalQuestions = results.reduce((sum, result) => sum + result.totalQuestions, 0);
  const scores = new Map<string, Array<{ correct: number; total: number; completedAt: string }>>();
  for (const result of results) {
    for (const topic of result.topicBreakdown ?? []) {
      const attempts = scores.get(topic.topicName) ?? [];
      attempts.push({ correct: topic.correctCount, total: topic.totalQuestions, completedAt: result.completedAt });
      scores.set(topic.topicName, attempts);
    }
  }
  const recommendations = [...scores.entries()]
    .map(([topicName, attempts]) => ({
      topicName,
      attempts,
      correct: attempts.reduce((sum, attempt) => sum + attempt.correct, 0),
      total: attempts.reduce((sum, attempt) => sum + attempt.total, 0),
      trend: attempts.length >= 6
        ? (() => {
            const recent = [...attempts].sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt));
            const average = (group: typeof recent) => group.reduce((sum, attempt) => sum + attempt.correct, 0) /
              group.reduce((sum, attempt) => sum + attempt.total, 0);
            return Math.round((average(recent.slice(0, 3)) - average(recent.slice(3, 6))) * 100);
          })()
        : null,
    }))
    .sort((a, b) => a.correct / a.total - b.correct / b.total);

  return (
    <section className="glass mt-6 rounded-3xl border border-violet-300/15 p-5 sm:p-7">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-violet-200">Chủ đề cần ôn · Guest</p>
      {recommendations.length === 0 ? (
        <div className="mt-4 rounded-2xl bg-white/[0.03] p-4 text-sm text-slate-400">
          Chưa có kết quả trong tab này. Hãy luyện một chủ đề để nhận gợi ý; dữ liệu Guest không được lưu vào tài khoản.
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {recommendations.map((topic) => {
            const percent = Math.round(topic.correct / topic.total * 100);
            const topicLink = topics.find((item) => item.name === topic.topicName);
            const status = topic.attempts.length < 3
              ? "Chưa đủ dữ liệu"
              : percent < 60
                ? "Cần ôn"
                : percent >= 80
                  ? "Đã vững"
                  : "Đang tiến bộ";
            return (
              <article key={topic.topicName} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="truncate text-sm font-black text-white">{topic.topicName}</h3>
                  <span className="text-sm font-black text-cyan-200">{percent}%</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {topic.attempts.length} lượt · {status} · {topic.trend === null ? "chưa đủ dữ liệu xu hướng" : `${topic.trend >= 0 ? "+" : ""}${topic.trend}% gần đây`}
                </p>
                {topicLink && (
                  <Link href={`/luyen-thi/${topicLink.id}`} className="mt-3 inline-flex text-xs font-black text-cyan-200 hover:text-white">
                    Ôn chủ đề →
                  </Link>
                )}
              </article>
            );
          })}
        </div>
      )}
      {results.length > 0 && (
        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-black text-white">Kết quả trong tab này</h3>
            <p className="text-xs text-slate-400">
              {results.length} lượt · {totalQuestions ? Math.round(totalCorrect / totalQuestions * 100) : 0}% đúng
            </p>
          </div>
          <div className="mt-3 space-y-2">
            {results.slice(0, 3).map((result) => {
              const wrongCount = result.reviewItems?.filter((item) => !item.isCorrect).length ?? 0;
              return (
                <div key={result.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/[0.03] px-3 py-2.5">
                  <div>
                    <p className="text-xs font-bold text-slate-200">{result.topicName ?? "Luyện tập tổng hợp"}</p>
                    <p className="mt-0.5 text-[10px] text-slate-500">
                      {result.mode === "exam" ? "Thi thử" : result.mode === "study" ? "Ôn từng câu" : "Luyện tập"} · {result.correctCount}/{result.totalQuestions} đúng
                    </p>
                  </div>
                  {wrongCount > 0 && (
                    <Link href={`/on-luyen?guestReviewId=${encodeURIComponent(result.id)}&reviewGroup=incorrect`} className="text-xs font-black text-rose-200 hover:text-white">
                      Luyện câu sai
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

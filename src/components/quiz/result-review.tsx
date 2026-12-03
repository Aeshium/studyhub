"use client";
// Các mảnh dùng chung cho trang KẾT QUẢ và trang LỊCH SỬ:
// - ScoreRing: vòng tròn điểm số chạy hiệu ứng
// - ResultReview: danh sách từng câu + đáp án đúng/sai + giải thích
import { useState } from "react";
import { motion } from "framer-motion";
import { Check, X, Lightbulb } from "lucide-react";

export type ReviewItem = {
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

const LETTERS = ["A", "B", "C", "D"];

export function ScoreRing({
  percent,
}: {
  percent: number;
}) {
  const R = 58;
  const C = 2 * Math.PI * R;

  return (
    <div className="relative mx-auto h-40 w-40">
      <svg viewBox="0 0 140 140" className="h-full w-full">
        {/* Vòng nền mờ */}
        <circle cx="70" cy="70" r={R} fill="none" stroke="var(--dash-line)" strokeWidth="10" />
        {/* Vòng điểm chạy dần */}
        <motion.circle
          cx="70"
          cy="70"
          r={R}
          fill="none"
          stroke="var(--dash-orange)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={C}
          initial={{ strokeDashoffset: C }}
          animate={{ strokeDashoffset: C - (C * Math.min(percent, 100)) / 100 }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.25 }}
          transform="rotate(-90 70 70)"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <span className="text-4xl font-black text-white">{percent}</span>
          <span className="text-lg font-bold text-slate-500">%</span>
        </div>
      </div>
    </div>
  );
}

export function ResultReview({ results }: { results: ReviewItem[] }) {
  const [filter, setFilter] = useState<"all" | "correct" | "incorrect">("all");
  const correctCount = results.filter((result) => result.isCorrect).length;
  const filteredResults = results
    .map((result, index) => ({ result, index }))
    .filter(({ result }) =>
      filter === "all" ||
      (filter === "correct" ? result.isCorrect : !result.isCorrect)
    );

  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-extrabold text-white">Giải thích từng câu</h3>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc câu hỏi theo kết quả">
          {([
            ["all", `Tất cả (${results.length})`],
            ["correct", `Chỉ câu đúng (${correctCount})`],
            ["incorrect", `Chỉ câu sai (${results.length - correctCount})`],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className="atelier-topic-filter rounded-full px-3 py-1.5 text-xs font-bold transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {filteredResults.length === 0 && (
          <p className="rounded-xl border border-white/10 px-4 py-6 text-center text-sm text-slate-400">
            Không có câu hỏi nào trong nhóm này.
          </p>
        )}
        {filteredResults.map(({ result: r, index }) => (
          <div key={index} className="glass rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                Câu {index + 1}
              </span>
              {r.topicName && (
                <span className="rounded-full border border-white/10 px-2.5 py-0.5 text-xs font-semibold text-slate-400">
                  {r.topicName}
                </span>
              )}
              {r.markedForReview && (
                <span                 className="atelier-status-neutral inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold">
                  Cần xem lại
                </span>
              )}
              {r.isCorrect ? (
                <span className="atelier-status-success ml-auto inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} /> Đúng
                </span>
              ) : (
                <span className="atelier-status-danger ml-auto inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold">
                  <X className="h-3.5 w-3.5" strokeWidth={3} />
                  {r.selectedIndex === null ? "Bỏ trống" : "Sai"}
                </span>
              )}
            </div>

            <p className="mt-2.5 font-bold text-white">{r.content}</p>

            <div className="mt-3 grid gap-2 text-sm">
              {r.options.map((opt, i) => {
                const isCorrect = i === r.correctIndex;
                const isChosen = i === r.selectedIndex;
                return (
                  <div
                    key={i}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-2.5 ${
                      isCorrect
                        ? "atelier-status-success"
                        : isChosen
                          ? "atelier-status-danger"
                          : "atelier-status-neutral"
                    }`}
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-current/30 text-xs font-black">
                      {LETTERS[i]}
                    </span>
                    <span className="flex-1">{opt}</span>
                    {isCorrect && <Check className="h-4 w-4 shrink-0" strokeWidth={3} />}
                    {!isCorrect && isChosen && <X className="h-4 w-4 shrink-0" strokeWidth={3} />}
                  </div>
                );
              })}
            </div>

            <div className="atelier-status-warning mt-3 flex gap-2.5 rounded-xl border p-3.5 text-sm leading-relaxed">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{r.explanation}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import Link from "next/link";
import {
  ArrowRight,
  Activity,
  BookOpen,
  BookOpenCheck,
  ClipboardCheck,
  Play,
  Sparkles,
  Target,
} from "lucide-react";
import type {
  AttemptSummary,
  PausedExamSummary,
  TopicPerformance,
} from "@/lib/queries";
import { TopicCard } from "@/components/topic-card";
import { TopicsLink } from "@/components/topics-link";
import { DashboardRecentAttempts } from "@/components/dashboard-recent-attempts";
import { AtelierDashboardFrame } from "@/components/atelier-dashboard-frame";

function scoreColor(percent: number) {
  if (percent >= 80) return "text-emerald-300";
  if (percent >= 50) return "text-amber-300";
  return "text-rose-300";
}

type DashboardProps = {
  topics: TopicPerformance[];
  recentAttempts: AttemptSummary[];
  pausedExams: PausedExamSummary[];
  userId: number | null;
  stats: {
    questionCount: number;
    attemptCount: number;
    averagePercent: number | null;
  };
  userName: string | null;
  isGuest?: boolean;
};

export function Dashboard({
  topics,
  recentAttempts,
  pausedExams,
  userId,
  stats,
  userName,
  isGuest = false,
}: DashboardProps) {
  const attemptedTopics = topics.filter(
    (topic) => topic.averagePercent !== null
  );
  const weakestTopic = [...attemptedTopics].sort(
    (a, b) => (a.averagePercent ?? 0) - (b.averagePercent ?? 0)
  )[0];

  const metrics = [
    {
      label: "Câu hỏi trong ngân hàng",
      value: stats.questionCount.toLocaleString("vi-VN"),
      detail: "Sẵn sàng để luyện tập",
      icon: BookOpen,
    },
    {
      label: "Chuyên đề",
      value: topics.length.toString(),
      detail: "Luyện theo từng phần",
      icon: ClipboardCheck,
    },
    {
      label: "Lượt thi thử",
      value: stats.attemptCount.toLocaleString("vi-VN"),
      detail: "Đã được lưu",
      icon: Activity,
    },
    {
      label: "Điểm trung bình",
      value:
        stats.averagePercent === null
          ? "—"
          : `${(stats.averagePercent / 10).toFixed(1)}/10`,
      detail:
        stats.averagePercent === null
          ? "Hãy làm bài đầu tiên"
          : `${stats.averagePercent}% số câu đúng`,
      icon: Target,
    },
  ];

  return (
    <AtelierDashboardFrame>
      <section className="atelier-dashboard-hero">
        <div className="atelier-dashboard-orbit" aria-hidden="true" />
        <div className="relative grid gap-7 lg:grid-cols-[minmax(0,1fr)_330px] lg:items-center">
          <div className="max-w-2xl">
            <span className="atelier-dashboard-kicker">
              <Sparkles aria-hidden="true" />
              [ BẢNG ĐIỀU KHIỂN ÔN TẬP ]
            </span>
            <h1 className="atelier-dashboard-heading">
              {userName ? `Chào ${userName}, cùng học tốt hôm nay!` : "Chào bạn, cùng học tốt hôm nay!"}
            </h1>
            <p className="atelier-dashboard-intro">
              Theo dõi kết quả, xem lại các bài đã làm và chọn chuyên đề tiếp
              theo để củng cố kiến thức Tin học.
            </p>
            <div className="atelier-dashboard-actions">
              <Link
                href="/on-luyen"
                className="atelier-dashboard-primary"
              >
                <BookOpenCheck aria-hidden="true" />
                Ôn Luyện
                <ArrowRight aria-hidden="true" />
              </Link>
              <Link
                href={isGuest ? "/?guest=1#chuyen-de" : "/#chuyen-de"}
                className="atelier-dashboard-secondary"
              >
                <BookOpen aria-hidden="true" />
                Chọn chuyên đề
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
        </div>

          <aside className="atelier-dashboard-summary lg:col-start-2 lg:row-start-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="atelier-dashboard-summary-kicker">
                  [ TIẾN TRÌNH HỌC TẬP ]
                </p>
                <h2 className="atelier-dashboard-summary-title">
                  Tổng quan ôn tập
                </h2>
              </div>
              <span className="atelier-dashboard-badge">
                {userName ? "Tiến trình của bạn" : "Khách"}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="atelier-dashboard-summary-stat">
                <p>Lượt làm</p>
                <p className="tabular-nums">
                  {stats.attemptCount.toLocaleString("vi-VN")}
                </p>
              </div>
              <div className="atelier-dashboard-summary-stat">
                <p>Độ chính xác</p>
                <p className="tabular-nums">
                  {stats.averagePercent === null
                    ? "—"
                    : `${stats.averagePercent}%`}
                </p>
              </div>
              <div className="atelier-dashboard-summary-stat">
                <p>Ngân hàng</p>
                <p className="tabular-nums">
                  {stats.questionCount.toLocaleString("vi-VN")}
                </p>
              </div>
            </div>

            <div className="atelier-dashboard-summary-progress">
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold text-slate-300">
                  Tỷ lệ trả lời đúng trung bình
                </span>
                <span className="atelier-dashboard-summary-percent tabular-nums">
                  {stats.averagePercent === null
                    ? "Chưa có"
                    : `${stats.averagePercent}%`}
                </span>
              </div>
              <div
                className="atelier-dashboard-progress"
                role="progressbar"
                aria-label="Tỷ lệ trả lời đúng trung bình"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={stats.averagePercent ?? 0}
              >
                <div
                  className="atelier-dashboard-progress-value"
                  style={{ width: `${stats.averagePercent ?? 0}%` }}
                />
              </div>
              <p className="atelier-dashboard-summary-note">
                {userName
                  ? "Lịch sử và điểm số ở đây chỉ thuộc tài khoản của bạn."
                  : "Đăng nhập để lưu lịch sử và theo dõi tiến trình riêng của bạn."}
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section
        aria-label="Thống kê ôn tập"
        className="atelier-dashboard-metrics"
      >
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <article
              key={metric.label}
              className="atelier-dashboard-metric"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="atelier-dashboard-metric-label">
                    {metric.label}
                  </p>
                  <p className="atelier-dashboard-metric-value tabular-nums">
                    {metric.value}
                  </p>
                  <p className="atelier-dashboard-metric-detail">{metric.detail}</p>
                </div>
                <span
                  className="atelier-dashboard-metric-icon"
                >
                  <Icon className="h-5 w-5" />
                </span>
              </div>
            </article>
          );
        })}
      </section>

      <div className="atelier-dashboard-note">
        <Activity aria-hidden="true" />
        <p>
          {userName
            ? "Số lượt và điểm trung bình chỉ tính các đề thi thử bạn đã hoàn thành. Các buổi ôn không được lưu vào thống kê."
            : "Đăng nhập để lưu kết quả thi thử và xuất hiện trên bảng xếp hạng. Các buổi ôn không được lưu vào thống kê."}
        </p>
      </div>

      <section className="atelier-dashboard-lower">
        <DashboardRecentAttempts
          attempts={recentAttempts}
          pausedExams={pausedExams}
          userId={userId}
        />
        <aside className="atelier-dashboard-side lg:col-span-2">
          <section className="atelier-dashboard-panel">
            <p className="flex items-center gap-2 text-xs font-bold tracking-wider text-violet-300 uppercase">
              <Target className="h-4 w-4" />
              Năng lực theo chuyên đề
            </p>
            <h2 className="mt-2 text-xl font-black text-white">
              Điểm trung bình
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Tỷ lệ câu đúng trung bình trong các lượt đã lưu
            </p>

            {attemptedTopics.length === 0 ? (
              <div className="mt-5 rounded-2xl bg-white/[0.03] p-4 text-sm leading-relaxed text-slate-400">
                Chưa có dữ liệu theo chuyên đề. Hãy làm một bài luyện theo chủ
                đề để bắt đầu theo dõi kết quả.
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {topics.map((topic) => {
                  const percent = topic.averagePercent;
                  return (
                    <div key={topic.id}>
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="truncate font-semibold text-slate-300">
                          {topic.name}
                        </span>
                        {percent === null ? (
                          <span className="shrink-0 text-slate-600">
                            Chưa có lượt
                          </span>
                        ) : (
                          <span
                            className={`shrink-0 font-black ${scoreColor(percent)}`}
                          >
                            {(percent / 10).toFixed(1)}/10
                          </span>
                        )}
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/8">
                        {percent !== null && (
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${percent}%`,
                              background: `linear-gradient(90deg, ${topic.colorFrom}, ${topic.colorTo})`,
                            }}
                          />
                        )}
                      </div>
                      <p className="mt-1 text-[10px] text-slate-600">
                        {topic.attemptCount > 0
                          ? `${topic.attemptCount} lượt làm`
                          : "Chưa có dữ liệu"}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="atelier-dashboard-recommendation">
            <Sparkles aria-hidden="true" />
            <p className="atelier-dashboard-recommendation-kicker">
              Gợi ý ôn tập
            </p>
            {weakestTopic ? (
              <>
                <h3 className="atelier-dashboard-recommendation-title">
                  {weakestTopic.averagePercent}% đúng ở {weakestTopic.name}
                </h3>
                <p className="atelier-dashboard-recommendation-copy">
                  Đây là chuyên đề có điểm trung bình thấp nhất trong các
                  chuyên đề đã làm. Ôn thêm một lượt để củng cố kiến thức nhé.
                </p>
                <TopicsLink
                  href={isGuest ? "/?guest=1#chuyen-de" : undefined}
                  className="atelier-dashboard-recommendation-link"
                >
                  Xem chuyên đề <ArrowRight className="h-4 w-4" />
                </TopicsLink>
              </>
            ) : (
              <>
                <h3 className="atelier-dashboard-recommendation-title">
                  Bắt đầu từ một chuyên đề
                </h3>
                <p className="atelier-dashboard-recommendation-copy">
                  Sau khi có kết quả luyện tập, dashboard sẽ gợi ý chuyên đề
                  cần ôn thêm dựa trên điểm trung bình.
                </p>
                <TopicsLink
                  href={isGuest ? "/?guest=1#chuyen-de" : undefined}
                  className="atelier-dashboard-recommendation-link"
                >
                  Xem chuyên đề <ArrowRight className="h-4 w-4" />
                </TopicsLink>
              </>
            )}
          </section>
        </aside>
      </section>

      <section id="chuyen-de" className="atelier-dashboard-topics scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="atelier-dashboard-topics-kicker">
              [ LỘ TRÌNH ÔN TẬP ]
            </p>
            <h2 className="atelier-dashboard-topics-title">
              Chuyên đề Tin học
            </h2>
            <p className="atelier-dashboard-topics-description">
              Chọn phần kiến thức muốn luyện tiếp theo.
            </p>
          </div>
          <Link
            href="/tra-cuu"
            className="atelier-dashboard-topics-link"
          >
            Tra cứu câu hỏi <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {topics.length === 0 ? (
          <p className="atelier-dashboard-empty">
            Chưa có chuyên đề nào trong database.
          </p>
        ) : (
          <div className="atelier-dashboard-topic-grid">
            {topics.map((topic) => (
              <TopicCard key={topic.id} topic={topic} />
            ))}
          </div>
        )}
      </section>
    </AtelierDashboardFrame>
  );
}

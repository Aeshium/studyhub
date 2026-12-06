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
import { GuestDashboardInsights } from "@/components/guest-dashboard-insights";
import { SUBJECTS } from "@/lib/subjects";

function scoreColor(percent: number) {
  if (percent >= 80) return "text-emerald-300";
  if (percent >= 50) return "text-amber-300";
  return "text-rose-300";
}

type DashboardProps = {
  topics: TopicPerformance[];
  recentAttempts: AttemptSummary[];
  pausedExams: PausedExamSummary[];
  nextLesson: {
    courseId: number;
    courseTitle: string;
    lessonId: number;
    lessonTitle: string;
    completedLessons: number;
    totalLessons: number;
  } | null;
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
  nextLesson,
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
  const reviewTopic = topics.find((topic) => topic.status === "needs_review") ?? weakestTopic;
  const groupedTopics = SUBJECTS.map((subject) => {
    const subjectTopics = topics.filter((topic) => topic.subjectId === subject.id);
    if (subject.id !== "ly-luan-chinh-tri" && subject.id !== "tieng-anh") {
      return { subject, topics: subjectTopics };
    }

    return {
      subject,
      topics: [{
        id: subject.id,
        subjectId: subject.id,
        name: `Chuyên đề ${subject.shortLabel}`,
        tagline: `Ôn tập tổng hợp · ${subjectTopics.reduce((total, topic) => total + topic.questionCount, 0)} câu hỏi`,
        icon: "BookOpen",
        colorFrom: subjectTopics[0]?.colorFrom ?? "#627dc2",
        colorTo: subjectTopics[0]?.colorTo ?? "#454a91",
        questionCount: subjectTopics.reduce((total, topic) => total + topic.questionCount, 0),
      }],
    };
  });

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
      value: isGuest ? "—" : stats.attemptCount.toLocaleString("vi-VN"),
      detail: isGuest ? "Kết quả tạm xem bên dưới" : stats.attemptCount > 0 ? "Đã được lưu" : "Chưa có lượt thi",
      icon: Activity,
    },
    {
      label: "Điểm trung bình",
      value:
        isGuest || stats.averagePercent === null
          ? "—"
          : `${(stats.averagePercent / 10).toFixed(1)}/10`,
      detail:
        isGuest
          ? "Xem kết quả Guest bên dưới"
          : stats.averagePercent === null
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
              theo để củng cố kiến thức ở từng môn học.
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
                <p>{isGuest ? "Kết quả Guest" : "Lượt thi thử"}</p>
                <p className="tabular-nums">
                  {isGuest ? "Tạm thời" : stats.attemptCount.toLocaleString("vi-VN")}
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

      {isGuest && <GuestDashboardInsights topics={topics} />}

      <section className="atelier-dashboard-panel mt-6 grid gap-4 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-7">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-200">Học tiếp</p>
          <h2 className="mt-2 text-xl font-black text-white">
            {nextLesson ? nextLesson.lessonTitle : isGuest ? "Bắt đầu một buổi ôn tập" : "Chọn một việc để bắt đầu"}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {nextLesson
              ? `${nextLesson.courseTitle} · ${nextLesson.completedLessons}/${nextLesson.totalLessons} bài hoàn thành`
              : isGuest
                ? "Bạn có thể luyện tập ngay; kết quả Guest chỉ được giữ trong tab hiện tại."
                : "Bạn chưa có khóa học đang học. Hãy chọn một chuyên đề hoặc bắt đầu bài luyện."}
          </p>
        </div>
        <Link
          href={nextLesson
            ? `/bai-hoc?courseId=${nextLesson.courseId}&lessonId=${nextLesson.lessonId}`
            : "/on-luyen"}
          className="atelier-dashboard-primary"
        >
          {nextLesson ? "Tiếp tục bài học" : "Bắt đầu luyện tập"} <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <div className="atelier-dashboard-note">
        <Activity aria-hidden="true" />
        <p>
          {userName
            ? "Thống kê thi thử được tách riêng với các lượt luyện tập và ôn từng câu đã lưu trong lịch sử."
            : "Guest chỉ lưu kết quả tạm trong tab. Đăng nhập để lưu tiến độ và lịch sử vào tài khoản riêng."}
        </p>
      </div>

      <section className="atelier-dashboard-lower">
        {!isGuest && (
          <DashboardRecentAttempts
            attempts={recentAttempts}
            pausedExams={pausedExams}
            userId={userId}
          />
        )}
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
                Chưa có dữ liệu theo chuyên đề. Hãy làm một bài luyện để bắt
                đầu theo dõi kết quả.
              </div>
            ) : (
              <p className="mt-4 rounded-xl bg-white/[0.03] px-4 py-3 text-xs text-slate-400">
                Đã có kết quả ở {attemptedTopics.length}/{topics.length} chuyên đề.
                Mở phần chi tiết để xem điểm và xu hướng.
              </p>
            )}
            {topics.length > 0 && (
              <details className="mt-3 rounded-xl border border-white/8 bg-white/[0.02]">
                <summary className="cursor-pointer px-4 py-3 text-xs font-bold text-cyan-100">
                  Xem chi tiết năng lực theo chuyên đề
                </summary>
                <div className="space-y-4 border-t border-white/8 p-4">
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
                              background: "var(--dash-orange)",
                            }}
                          />
                        )}
                      </div>
                      <p className="mt-1 text-[10px] text-slate-600">
                        {topic.attemptCount > 0
                          ? `${topic.attemptCount} lượt · ${topic.practiceAttemptCount} luyện · ${topic.examAttemptCount} thi thử · ${topic.trendPercent === null ? "chưa đủ dữ liệu xu hướng" : `${topic.trendPercent >= 0 ? "+" : ""}${topic.trendPercent}% gần đây`}`
                          : "Chưa có dữ liệu"}
                      </p>
                      <p className="mt-1 text-[10px] font-bold text-slate-400">
                        {topic.status === "needs_review" ? "Cần ôn" : topic.status === "progressing" ? "Đang tiến bộ" : topic.status === "mastered" ? "Đã vững" : "Chưa có dữ liệu"}
                      </p>
                      {percent !== null && (
                        <Link href={`/luyen-thi/${topic.id}`} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-cyan-200 hover:text-white">
                          Ôn chủ đề <ArrowRight className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  );
                })}
                </div>
              </details>
            )}
          </section>

          <section className="atelier-dashboard-recommendation">
            <Sparkles aria-hidden="true" />
            <p className="atelier-dashboard-recommendation-kicker">
              Gợi ý ôn tập
            </p>
            {reviewTopic ? (
              <>
                <h3 className="atelier-dashboard-recommendation-title">
                  {reviewTopic.status === "needs_review" ? "Cần ôn: " : ""}{reviewTopic.name}
                </h3>
                <p className="atelier-dashboard-recommendation-copy">
                  {reviewTopic.averagePercent}% câu đúng qua {reviewTopic.attemptCount} lượt đã lưu.
                  {reviewTopic.status === "insufficient_data" ? " Cần thêm lượt làm để kết luận chắc chắn." : " Hãy làm một lượt ôn chủ đề để củng cố kiến thức."}
                </p>
                <Link href={`/luyen-thi/${reviewTopic.id}`} className="atelier-dashboard-recommendation-link">
                  Ôn chủ đề <ArrowRight className="h-4 w-4" />
                </Link>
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
              Chuyên đề ôn tập
            </h2>
            <p className="atelier-dashboard-topics-description">
              Chọn môn học để xem các phần kiến thức và bài luyện tương ứng.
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
          <div className="space-y-4">
            {groupedTopics.map(({ subject, topics: subjectTopics }) => (
              <details
                key={subject.id}
                id={`subject-${subject.id}`}
                open={subject.id === "tin-hoc"}
                className="scroll-mt-24 rounded-3xl border border-white/10 bg-white/[0.025] p-4 sm:p-5"
              >
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
                  <span className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/5 text-xl" aria-hidden="true">
                      {subject.icon}
                    </span>
                    <span>
                      <span className="block text-base font-black text-white">{subject.label}</span>
                      <span className="mt-1 block text-xs text-slate-400">{subject.description}</span>
                    </span>
                  </span>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs font-bold text-slate-300">
                    {subjectTopics.length} chuyên đề
                  </span>
                </summary>
                {subjectTopics.length > 0 ? (
                  <div className="atelier-dashboard-topic-grid mt-5 border-t border-white/8 pt-5">
                    {subjectTopics.map((topic) => (
                      <TopicCard key={topic.id} topic={topic} />
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-slate-400">
                    Chưa có chuyên đề trong môn học này.
                  </p>
                )}
              </details>
            ))}
            <Link
              href="/bai-hoc"
              className="atelier-dashboard-panel flex items-center justify-between gap-4 rounded-2xl border p-5 transition hover:border-cyan-300/30"
            >
              <span className="flex items-center gap-3">
                <span className="text-2xl" aria-hidden="true">⚖️</span>
                <span>
                  <span className="block font-black text-white">Pháp Luật</span>
                  <span className="mt-1 block text-sm text-slate-400">Đề cương ở Bài học · 10 câu tự luận ở Bài tập</span>
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-cyan-200" />
            </Link>
          </div>
        )}
      </section>
    </AtelierDashboardFrame>
  );
}

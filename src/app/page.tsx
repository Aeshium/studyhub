import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard";
import { LandingPage } from "@/components/landing-page";
import { SiteFooter } from "@/components/site-footer";
import { SiteNavbar } from "@/components/site-navbar";
import {
  getSiteStats,
  getTopicsWithCounts,
  getTopicPerformance,
  getNextLesson,
  listAttempts,
  listPausedMockExams,
} from "@/lib/queries";
import type { AttemptSummary, PausedExamSummary, TopicPerformance } from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "StudyHub — Học tập và khảo thí trực tuyến",
  description:
    "StudyHub là hệ thống học tập và khảo thí trắc nghiệm trực tuyến dành cho sinh viên, với nội dung theo bài, luyện tập theo chuyên đề và thi thử có tính giờ.",
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ guest?: string }>;
}) {
  const user = await getCurrentUser();
  const { guest } = await searchParams;
  if (!user && guest !== "1") return <LandingPage />;
  let topics: TopicPerformance[];
  let stats: Awaited<ReturnType<typeof getSiteStats>>;
  let recentAttempts: AttemptSummary[];
  let pausedExams: PausedExamSummary[];
  let nextLesson: Awaited<ReturnType<typeof getNextLesson>> = null;

  if (user) {
    [topics, stats, recentAttempts, pausedExams, nextLesson] = await Promise.all([
      getTopicPerformance(user.id),
      getSiteStats(user.id),
      listAttempts(4, user.id),
      listPausedMockExams(user.id),
      user.role === "student" ? getNextLesson(user.id) : Promise.resolve(null),
    ]);
  } else {
    const [topicRows, guestStats] = await Promise.all([
      getTopicsWithCounts(),
      getSiteStats(),
    ]);
    topics = topicRows.map((topic) => ({
      ...topic,
      attemptCount: 0,
      practiceAttemptCount: 0,
      examAttemptCount: 0,
      averagePercent: null,
      trendPercent: null,
      status: "insufficient_data" as const,
    }));
    stats = guestStats;
    recentAttempts = [];
    pausedExams = [];
  }

  return (
    <>
    <SiteNavbar />
    <Dashboard
      topics={topics}
      recentAttempts={recentAttempts}
      pausedExams={pausedExams}
      nextLesson={nextLesson}
      userId={user?.id ?? null}
      stats={stats}
      userName={user?.name ?? null}
      isGuest={!user && guest === "1"}
    />
    <SiteFooter />
    </>
  );
}

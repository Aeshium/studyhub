import type { Metadata } from "next";
import { QuizExperience } from "@/components/quiz/quiz-experience";
import { AtelierPageFrame } from "@/components/atelier-page-frame";
import { getSiteStats } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ôn luyện tổng hợp",
  description:
    "Ôn luyện câu hỏi Tin học ngẫu nhiên từ tất cả chuyên đề, không giới hạn thời gian thi thử.",
};

export default async function StudyPage({
  searchParams,
}: {
  searchParams: Promise<{
    reviewAttemptId?: string;
    reviewGroup?: string;
    guestReviewId?: string;
  }>;
}) {
  const params = await searchParams;
  const stats = await getSiteStats();

  return (
    <AtelierPageFrame>
      <QuizExperience
        config={{
          topicId: null,
          topicName: "Ôn luyện tổng hợp",
          mode: "practice",
          colorFrom: "#123f91",
          colorTo: "#ed6846",
          totalAvailable: stats.questionCount,
        }}
        reviewAttemptId={params.reviewAttemptId}
        reviewGroup={params.reviewGroup === "marked" ? "marked" : "incorrect"}
        guestReviewId={params.guestReviewId}
      />
    </AtelierPageFrame>
  );
}

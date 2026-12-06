// Trang luyện thi theo chuyên đề, ví dụ: /luyen-thi/phan-cung
// [topic] trong tên thư mục = dynamic route (giống app.get("/luyen-thi/:topic") của Express).
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTopicsWithCounts } from "@/lib/queries";
import { QuizExperience } from "@/components/quiz/quiz-experience";
import { AtelierPageFrame } from "@/components/atelier-page-frame";
import { getSubject } from "@/lib/subjects";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ topic: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { topic } = await params;
  const subject = getSubject(topic);
  const topics = await getTopicsWithCounts();
  const t = topics.find((x) => x.id === topic);
  return {
    title: t
      ? `Ôn thi: ${t.name}`
      : subject
        ? `Ôn thi: Chuyên đề ${subject.shortLabel}`
        : "Ôn thi theo chuyên đề",
  };
}

export default async function TopicQuizPage({ params }: PageProps) {
  const { topic } = await params; // Next 15+: params là Promise, nhớ await
  const subject = getSubject(topic);
  const topics = await getTopicsWithCounts();
  const t = topics.find((x) => x.id === topic);

  if (!t && !subject) notFound(); // URL bậy → trang 404
  const subjectTopics = subject ? topics.filter((item) => item.subjectId === subject.id) : [];
  const subjectQuestionCount = subjectTopics.reduce((total, item) => total + item.questionCount, 0);
  const firstSubjectTopic = subjectTopics[0];

  return (
    <AtelierPageFrame>
      <QuizExperience
        config={{
          topicId: t?.id ?? null,
          subjectId: !t ? subject?.id : undefined,
          topicName: t?.name ?? `Chuyên đề ${subject?.shortLabel ?? ""}`,
          mode: "practice",
          colorFrom: t?.colorFrom ?? firstSubjectTopic?.colorFrom ?? "var(--dash-blue)",
          colorTo: t?.colorTo ?? firstSubjectTopic?.colorTo ?? "var(--dash-blue)",
          totalAvailable: t?.questionCount ?? subjectQuestionCount,
        }}
      />
    </AtelierPageFrame>
  );
}

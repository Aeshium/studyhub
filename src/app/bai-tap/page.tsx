import type { Metadata } from "next";
import { StudentAssignments } from "@/components/student-assignments";
import { AtelierPageFrame } from "@/components/atelier-page-frame";

export const metadata: Metadata = { title: "Bài tập" };
export default async function AssignmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const subjectId = typeof params.subjectId === "string" ? params.subjectId : undefined;
  const skillId = typeof params.skillId === "string" ? params.skillId : undefined;
  const questionType = typeof params.questionType === "string" ? params.questionType : undefined;

  return (
    <AtelierPageFrame>
      <StudentAssignments
        initialSubjectId={subjectId}
        initialSkillId={skillId}
        initialQuestionType={questionType}
      />
    </AtelierPageFrame>
  );
}

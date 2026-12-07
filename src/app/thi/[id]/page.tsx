import type { Metadata } from "next";
import { AtelierPageFrame } from "@/components/atelier-page-frame";
import { StudentExamRoom } from "@/components/student-exam-room";

export const metadata: Metadata = { title: "Phòng thi trực tuyến" };

export default async function ExamRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <AtelierPageFrame>
      <StudentExamRoom assignmentId={id} />
    </AtelierPageFrame>
  );
}

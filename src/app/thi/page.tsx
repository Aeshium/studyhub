import type { Metadata } from "next";
import { AtelierPageFrame } from "@/components/atelier-page-frame";
import { StudentExams } from "@/components/student-exams";

export const metadata: Metadata = { title: "Kỳ thi trực tuyến" };

export default function ExamsPage() {
  return (
    <AtelierPageFrame>
      <StudentExams />
    </AtelierPageFrame>
  );
}

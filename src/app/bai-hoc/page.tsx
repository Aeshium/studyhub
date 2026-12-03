import type { Metadata } from "next";
import { StudentLessons } from "@/components/student-lessons";
import { AtelierPageFrame } from "@/components/atelier-page-frame";

export const metadata: Metadata = { title: "Học Bài" };

export default function LessonsPage() {
  return (
    <AtelierPageFrame>
      <StudentLessons />
    </AtelierPageFrame>
  );
}

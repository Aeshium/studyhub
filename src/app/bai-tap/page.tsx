import type { Metadata } from "next";
import { StudentAssignments } from "@/components/student-assignments";
import { AtelierPageFrame } from "@/components/atelier-page-frame";

export const metadata: Metadata = { title: "Bài tập" };
export default function AssignmentsPage() {
  return (
    <AtelierPageFrame>
      <StudentAssignments />
    </AtelierPageFrame>
  );
}

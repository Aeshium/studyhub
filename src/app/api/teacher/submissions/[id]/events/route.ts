import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  assignmentSubmissionEvents,
  assignmentSubmissions,
  assignments,
  courses,
} from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const teacher = await getCurrentUser();
  if (!teacher || (teacher.role !== "teacher" && teacher.role !== "admin")) {
    return NextResponse.json({ error: "Không có quyền xem lịch sử hoạt động." }, { status: 403 });
  }
  const submissionId = Number((await params).id);
  if (!Number.isInteger(submissionId) || submissionId <= 0) {
    return NextResponse.json({ error: "Bài nộp không hợp lệ." }, { status: 400 });
  }
  const [submission] = await db.select({ id: assignmentSubmissions.id })
    .from(assignmentSubmissions)
    .innerJoin(assignments, eq(assignmentSubmissions.assignmentId, assignments.id))
    .innerJoin(courses, eq(assignments.courseId, courses.id))
    .where(and(
      eq(assignmentSubmissions.id, submissionId),
      eq(assignments.assessmentType, "exam"),
      ...(teacher.role === "admin" ? [] : [eq(courses.teacherId, teacher.id)])
    ))
    .limit(1);
  if (!submission) return NextResponse.json({ error: "Không tìm thấy lịch sử của kỳ thi trong khóa học bạn quản lý." }, { status: 404 });

  const events = await db.select({
    id: assignmentSubmissionEvents.id,
    eventType: assignmentSubmissionEvents.eventType,
    recordedAt: assignmentSubmissionEvents.recordedAt,
  })
    .from(assignmentSubmissionEvents)
    .where(eq(assignmentSubmissionEvents.submissionId, submissionId))
    .orderBy(asc(assignmentSubmissionEvents.recordedAt), asc(assignmentSubmissionEvents.id));
  return NextResponse.json(events.map((event) => ({
    ...event,
    recordedAt: event.recordedAt.toISOString(),
  })));
}

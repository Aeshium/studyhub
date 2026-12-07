import { and, asc, eq, isNull } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  assignmentQuestions,
  assignmentSubmissionEvents,
  assignmentSubmissions,
  assignments,
  courseEnrollments,
  courses,
  notifications,
  type AssignmentActivityEventType,
} from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { gradeAssignment } from "@/lib/assignment-questions";
import { getAssignmentAttemptExpiresAt } from "@/lib/assignment-exams";

const EVENT_TYPES = [
  "visibility_hidden",
  "visibility_visible",
  "window_blur",
  "window_focus",
  "fullscreen_enter",
  "fullscreen_exit",
] as const satisfies readonly AssignmentActivityEventType[];

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "student") {
    return NextResponse.json({ error: "Chỉ học sinh mới có thể ghi nhận sự kiện phòng thi." }, { status: 403 });
  }
  const assignmentId = Number((await params).id);
  if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
    return NextResponse.json({ error: "Kỳ thi không hợp lệ." }, { status: 400 });
  }
  let body: { sessionId?: unknown; eventType?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu sự kiện không hợp lệ." }, { status: 400 });
  }
  const eventType = typeof body?.eventType === "string"
    ? EVENT_TYPES.find((value) => value === body.eventType)
    : undefined;
  if (!Number.isInteger(body?.sessionId) || (body.sessionId as number) <= 0 || !eventType) {
    return NextResponse.json({ error: "Loại sự kiện hoặc phiên thi không hợp lệ." }, { status: 400 });
  }
  const [assignment] = await db.select({
    id: assignments.id,
    title: assignments.title,
    durationSec: assignments.durationSec,
    dueAt: assignments.dueAt,
    teacherId: courses.teacherId,
  })
    .from(assignments)
    .innerJoin(courses, eq(assignments.courseId, courses.id))
    .innerJoin(courseEnrollments, and(
      eq(courseEnrollments.courseId, courses.id),
      eq(courseEnrollments.userId, user.id)
    ))
    .where(and(
      eq(assignments.id, assignmentId),
      eq(assignments.isPublished, true),
      eq(assignments.assessmentType, "exam")
    ))
    .limit(1);
  if (!assignment) return NextResponse.json({ error: "Không tìm thấy kỳ thi hoặc bạn chưa tham gia khóa học." }, { status: 404 });
  const result = await db.transaction(async (tx) => {
    const [submission] = await tx.select({
      id: assignmentSubmissions.id,
      startedAt: assignmentSubmissions.startedAt,
      submittedAt: assignmentSubmissions.submittedAt,
      selectedAnswers: assignmentSubmissions.selectedAnswers,
    })
      .from(assignmentSubmissions)
      .where(and(
        eq(assignmentSubmissions.id, body.sessionId as number),
        eq(assignmentSubmissions.assignmentId, assignmentId),
        eq(assignmentSubmissions.userId, user.id),
        isNull(assignmentSubmissions.submittedAt)
      ))
      .for("update");
    if (!submission?.startedAt) return { error: "Không tìm thấy phiên thi đang mở." as const };

    const [event] = await tx.insert(assignmentSubmissionEvents).values({
      submissionId: submission.id,
      eventType,
    }).returning({
      id: assignmentSubmissionEvents.id,
      eventType: assignmentSubmissionEvents.eventType,
      recordedAt: assignmentSubmissionEvents.recordedAt,
    });
    const now = new Date();
    const expiresAt = getAssignmentAttemptExpiresAt(
      submission.startedAt,
      assignment.durationSec,
      assignment.dueAt
    );
    const autoSubmitted = expiresAt !== null && now >= expiresAt;
    if (autoSubmitted) {
      const questions = await tx.select({
        questionType: assignmentQuestions.questionType,
        options: assignmentQuestions.options,
        correctIndex: assignmentQuestions.correctIndex,
        correctAnswers: assignmentQuestions.correctAnswers,
        acceptedAnswers: assignmentQuestions.acceptedAnswers,
      })
        .from(assignmentQuestions)
        .where(eq(assignmentQuestions.assignmentId, assignmentId))
        .orderBy(asc(assignmentQuestions.sortOrder));
      const answers = submission.selectedAnswers ?? questions.map(() => null);
      const grading = gradeAssignment(questions, answers);
      await tx.update(assignmentSubmissions)
        .set({
          selectedAnswers: answers,
          content: JSON.stringify(answers),
          score: grading.score,
          submittedAt: now,
          gradedAt: grading.requiresManualGrading ? null : now,
        })
        .where(and(
          eq(assignmentSubmissions.id, submission.id),
          isNull(assignmentSubmissions.submittedAt)
        ));
      if (grading.requiresManualGrading) {
        await tx.insert(notifications).values({
          userId: assignment.teacherId,
          title: "Bài tự luận mới cần chấm",
          message: `${user.name} đã nộp bài “${assignment.title}”. Mở trang quản lý giáo viên để xem bài và chấm điểm.`,
        });
      }
    }
    return {
      id: event.id,
      eventType: event.eventType,
      recordedAt: event.recordedAt.toISOString(),
      autoSubmitted,
    };
  });
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 404 });
  return NextResponse.json(result, { status: 201 });
}

import { and, asc, eq, isNull } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  assignmentQuestions,
  assignmentSubmissions,
  assignments,
  courseEnrollments,
  courses,
  notifications,
} from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { gradeAssignment, isValidAssignmentAnswer, type AssignmentAnswer } from "@/lib/assignment-questions";
import { getAssignmentAttemptExpiresAt } from "@/lib/assignment-exams";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "student") {
    return NextResponse.json({ error: "Chỉ học sinh mới có thể nộp bài tập." }, { status: 403 });
  }
  const assignmentId = Number((await params).id);
  if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
    return NextResponse.json({ error: "Bài tập không hợp lệ." }, { status: 400 });
  }
  let body: { sessionId?: unknown; questionIds?: unknown; answers?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu bài nộp không hợp lệ." }, { status: 400 });
  }
  if (!Number.isInteger(body?.sessionId) || (body.sessionId as number) <= 0) {
    return NextResponse.json({ error: "Danh sách câu trả lời không hợp lệ." }, { status: 400 });
  }
  const [assignment] = await db
    .select({
      id: assignments.id,
      title: assignments.title,
      assessmentType: assignments.assessmentType,
      resultsPublishedAt: assignments.resultsPublishedAt,
      dueAt: assignments.dueAt,
      durationSec: assignments.durationSec,
      solutionDisplay: assignments.solutionDisplay,
      teacherId: courses.teacherId,
    })
    .from(assignments)
    .innerJoin(courses, eq(assignments.courseId, courses.id))
    .innerJoin(courseEnrollments, and(
      eq(courseEnrollments.courseId, courses.id),
      eq(courseEnrollments.userId, user.id)
    ))
    .where(and(eq(assignments.id, assignmentId), eq(assignments.isPublished, true)))
    .limit(1);
  if (!assignment) return NextResponse.json({ error: "Không tìm thấy bài thi hoặc bạn chưa tham gia khóa học." }, { status: 404 });
  if (
    assignment.assessmentType === "practice" &&
    (
      !Array.isArray(body.questionIds) ||
      !body.questionIds.every((id) => Number.isInteger(id) && (id as number) > 0) ||
      !Array.isArray(body.answers)
    )
  ) {
    return NextResponse.json({ error: "Danh sách câu trả lời không hợp lệ." }, { status: 400 });
  }
  const questions = await db
    .select({
      id: assignmentQuestions.id,
      questionType: assignmentQuestions.questionType,
      options: assignmentQuestions.options,
      correctIndex: assignmentQuestions.correctIndex,
      correctAnswers: assignmentQuestions.correctAnswers,
      acceptedAnswers: assignmentQuestions.acceptedAnswers,
      explanation: assignmentQuestions.explanation,
    })
    .from(assignmentQuestions)
    .where(eq(assignmentQuestions.assignmentId, assignmentId))
    .orderBy(asc(assignmentQuestions.sortOrder));
  const result = await db.transaction(async (tx) => {
    const [session] = await tx
      .select({
        id: assignmentSubmissions.id,
        startedAt: assignmentSubmissions.startedAt,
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
    if (!session?.startedAt) return { error: "Không tìm thấy phiên làm bài đang mở." as const };

    const submittedAt = new Date();
    const expiresAt = getAssignmentAttemptExpiresAt(
      session.startedAt,
      assignment.durationSec,
      assignment.dueAt
    );
    const autoSubmitted = assignment.assessmentType === "exam" &&
      expiresAt !== null &&
      submittedAt.getTime() >= expiresAt.getTime();
    if (
      expiresAt &&
      assignment.assessmentType !== "exam" &&
      submittedAt.getTime() > expiresAt.getTime() + 15_000
    ) {
      return { error: "Đã hết thời gian hoặc bài tập quá hạn." as const };
    }
    const suppliedIds = Array.isArray(body.questionIds) ? body.questionIds : null;
    const suppliedAnswers = Array.isArray(body.answers) ? body.answers as AssignmentAnswer[] : null;
    const answersToGrade = autoSubmitted
      ? session.selectedAnswers ?? questions.map(() => null)
      : suppliedAnswers;
    if (
      questions.length === 0 ||
      !answersToGrade ||
      answersToGrade.length !== questions.length ||
      (!autoSubmitted && (
        !suppliedIds ||
        suppliedIds.length !== questions.length ||
        suppliedIds.some((id, index) => id !== questions[index].id) ||
        questions.some((question, index) => !isValidAssignmentAnswer(question, answersToGrade[index]))
      ))
    ) {
      return { error: "Danh sách câu hỏi đã thay đổi. Tải lại bài thi rồi thử lại." as const };
    }
    if (!autoSubmitted && questions.some((question, index) =>
      question.questionType === "essay" &&
      (typeof answersToGrade[index] !== "string" || !answersToGrade[index].trim())
    )) {
      return { error: "Hãy nhập câu trả lời cho tất cả câu tự luận trước khi nộp." as const };
    }
    const grading = gradeAssignment(questions, answersToGrade);
    const correctCount = grading.correctCount;
    const [submission] = await tx
      .update(assignmentSubmissions)
      .set({
        selectedAnswers: answersToGrade,
        content: JSON.stringify(answersToGrade),
        score: grading.score,
        submittedAt,
        gradedAt: grading.requiresManualGrading ? null : submittedAt,
      })
      .where(and(
        eq(assignmentSubmissions.id, session.id),
        isNull(assignmentSubmissions.submittedAt)
      ))
      .returning({
        id: assignmentSubmissions.id,
        score: assignmentSubmissions.score,
        submittedAt: assignmentSubmissions.submittedAt,
      });
    if (grading.requiresManualGrading) {
      await tx.insert(notifications).values({
        userId: assignment.teacherId,
        title: "Bài tự luận mới cần chấm",
        message: `${user.name} đã nộp bài “${assignment.title}”. Mở trang quản lý giáo viên để xem bài và chấm điểm.`,
      });
    }
    return { submission, correctCount, totalQuestions: questions.length, autoSubmitted };
  });
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }
  const submittedAtIso = result.submission?.submittedAt?.toISOString() ?? null;
  const awaitingGrade = result.submission?.score === null;
  if (assignment.assessmentType === "exam" && !assignment.resultsPublishedAt) {
    return NextResponse.json({
      id: result.submission?.id,
      score: null,
      submittedAt: submittedAtIso,
      totalQuestions: result.totalQuestions,
      awaitingGrade,
      autoSubmitted: result.autoSubmitted,
    }, { status: 201 });
  }
  return NextResponse.json({
    ...result.submission,
    submittedAt: submittedAtIso,
    correctCount: result.correctCount,
    totalQuestions: result.totalQuestions,
    awaitingGrade,
    autoSubmitted: result.autoSubmitted,
  }, { status: 201 });
}

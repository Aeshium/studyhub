import { and, asc, desc, eq, isNotNull } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  assignmentQuestions,
  assignmentSubmissions,
  assignments,
  courseEnrollments,
  courses,
} from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "student") return NextResponse.json({ error: "Học sinh cần đăng nhập để xem bài tập." }, { status: 403 });
  const assignmentId = Number((await params).id);
  if (!Number.isInteger(assignmentId) || assignmentId <= 0) return NextResponse.json({ error: "Bài thi không hợp lệ." }, { status: 400 });
  const [assignment] = await db
    .select({
      id: assignments.id,
      subjectId: assignments.subjectId,
      skillId: assignments.skillId,
      title: assignments.title,
      description: assignments.description,
      assessmentType: assignments.assessmentType,
      opensAt: assignments.opensAt,
      resultsPublishedAt: assignments.resultsPublishedAt,
      dueAt: assignments.dueAt,
      durationSec: assignments.durationSec,
      category: assignments.category,
      solutionDisplay: assignments.solutionDisplay,
      courseId: courses.id,
      courseTitle: courses.title,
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
    assignment.assessmentType === "exam" &&
    request.nextUrl.searchParams.get("review") === "latest-submitted" &&
    !assignment.resultsPublishedAt
  ) {
    return NextResponse.json({ error: "Giảng viên chưa công bố kết quả kỳ thi." }, { status: 409 });
  }
  const [items, [latestSubmission]] = await Promise.all([
    db.select({
      id: assignmentQuestions.id,
      content: assignmentQuestions.content,
      options: assignmentQuestions.options,
      order: assignmentQuestions.sortOrder,
      questionType: assignmentQuestions.questionType,
      difficulty: assignmentQuestions.difficulty,
      correctIndex: assignmentQuestions.correctIndex,
      correctAnswers: assignmentQuestions.correctAnswers,
      acceptedAnswers: assignmentQuestions.acceptedAnswers,
      explanation: assignmentQuestions.explanation,
    })
      .from(assignmentQuestions)
      .where(eq(assignmentQuestions.assignmentId, assignmentId))
      .orderBy(asc(assignmentQuestions.sortOrder)),
    db.select({
      id: assignmentSubmissions.id,
      score: assignmentSubmissions.score,
      startedAt: assignmentSubmissions.startedAt,
      currentIndex: assignmentSubmissions.currentIndex,
      submittedAt: assignmentSubmissions.submittedAt,
      selectedAnswers: assignmentSubmissions.selectedAnswers,
      feedback: assignmentSubmissions.feedback,
    })
      .from(assignmentSubmissions)
      .where(and(
        eq(assignmentSubmissions.assignmentId, assignmentId),
        eq(assignmentSubmissions.userId, user.id),
        ...(request.nextUrl.searchParams.get("review") === "latest-submitted"
          ? [isNotNull(assignmentSubmissions.submittedAt)]
          : [])
      ))
      .orderBy(desc(assignmentSubmissions.startedAt))
      .limit(1),
  ]);
  const resultsAvailable = assignment.assessmentType === "practice" || assignment.resultsPublishedAt !== null;
  const mayViewExamQuestions = assignment.assessmentType !== "exam" || latestSubmission !== undefined;
  return NextResponse.json({
    ...assignment,
    opensAt: assignment.opensAt?.toISOString() ?? null,
    resultsPublishedAt: assignment.resultsPublishedAt?.toISOString() ?? null,
    dueAt: assignment.dueAt?.toISOString() ?? null,
    questions: mayViewExamQuestions ? items.map((item, index) => {
      const answer = latestSubmission?.selectedAnswers?.[index] ?? null;
      const mayReveal = assignment.assessmentType === "exam"
        ? Boolean(latestSubmission?.submittedAt && resultsAvailable)
        : Boolean(latestSubmission?.submittedAt) ||
          (assignment.solutionDisplay === "immediate" && answer !== null);
      if (mayReveal) return item;
      const {
        correctIndex: _correctIndex,
        correctAnswers: _correctAnswers,
        acceptedAnswers: _acceptedAnswers,
        explanation: _explanation,
        ...safeItem
      } = item;
      return safeItem;
    }) : [],
    latestSubmission: latestSubmission ? {
      ...latestSubmission,
      score: resultsAvailable ? latestSubmission.score : null,
      feedback: resultsAvailable ? latestSubmission.feedback : null,
      startedAt: latestSubmission.startedAt?.toISOString() ?? null,
      submittedAt: latestSubmission.submittedAt?.toISOString() ?? null,
    } : null,
  });
}

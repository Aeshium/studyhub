import { and, asc, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { assignmentQuestions, assignmentSubmissions, assignments, courses, notifications } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { gradeAssignment } from "@/lib/assignment-questions";
import { getAssignmentAttemptExpiresAt } from "@/lib/assignment-exams";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const teacher = await getCurrentUser();
  if (!teacher || (teacher.role !== "teacher" && teacher.role !== "admin")) {
    return NextResponse.json({ error: "Không có quyền công bố kết quả." }, { status: 403 });
  }
  const assignmentId = Number((await params).id);
  if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
    return NextResponse.json({ error: "Bài kiểm tra không hợp lệ." }, { status: 400 });
  }
  const result = await db.transaction(async (tx) => {
    const [assignment] = await tx.select({
      id: assignments.id,
      title: assignments.title,
      assessmentType: assignments.assessmentType,
      isPublished: assignments.isPublished,
      resultsPublishedAt: assignments.resultsPublishedAt,
      durationSec: assignments.durationSec,
      dueAt: assignments.dueAt,
      teacherId: courses.teacherId,
    })
      .from(assignments)
      .innerJoin(courses, eq(assignments.courseId, courses.id))
      .where(and(
        eq(assignments.id, assignmentId),
        ...(teacher.role === "admin" ? [] : [eq(courses.teacherId, teacher.id)])
      ))
      .for("update");
    if (!assignment) return { error: "Không tìm thấy kỳ thi trong khóa học của bạn." as const, status: 404 };
    if (assignment.assessmentType !== "exam") {
      return { error: "Chỉ có thể công bố kết quả của kỳ thi." as const, status: 400 };
    }
    if (!assignment.isPublished) {
      return { error: "Hãy xuất bản kỳ thi trước khi công bố kết quả." as const, status: 409 };
    }
    if (assignment.resultsPublishedAt) {
      return { error: "Kết quả kỳ thi đã được công bố." as const, status: 409 };
    }
    const submissions = await tx.select({
      id: assignmentSubmissions.id,
      userId: assignmentSubmissions.userId,
      startedAt: assignmentSubmissions.startedAt,
      selectedAnswers: assignmentSubmissions.selectedAnswers,
      submittedAt: assignmentSubmissions.submittedAt,
      gradedAt: assignmentSubmissions.gradedAt,
    })
      .from(assignmentSubmissions)
      .where(eq(assignmentSubmissions.assignmentId, assignmentId))
      .for("update");
    const now = new Date();
    const openSubmissions = submissions.filter((submission) => !submission.submittedAt);
    const expiredSubmissions = [];
    const ungradedSubmissionIds = new Set(
      submissions.filter((submission) => !submission.gradedAt).map((submission) => submission.id)
    );
    for (const submission of openSubmissions) {
      if (!submission.startedAt) {
        return { error: "Có phiên thi thiếu thời điểm bắt đầu; cần kiểm tra dữ liệu trước khi công bố." as const, status: 409 };
      }
      const expiresAt = getAssignmentAttemptExpiresAt(
        submission.startedAt,
        assignment.durationSec,
        assignment.dueAt
      );
      if (!expiresAt || now < expiresAt) {
        return { error: "Chưa thể công bố khi còn học sinh đang làm bài." as const, status: 409 };
      }
      expiredSubmissions.push(submission);
    }
    const questions = expiredSubmissions.length
      ? await tx.select({
          questionType: assignmentQuestions.questionType,
          options: assignmentQuestions.options,
          correctIndex: assignmentQuestions.correctIndex,
          correctAnswers: assignmentQuestions.correctAnswers,
          acceptedAnswers: assignmentQuestions.acceptedAnswers,
        })
          .from(assignmentQuestions)
          .where(eq(assignmentQuestions.assignmentId, assignmentId))
          .orderBy(asc(assignmentQuestions.sortOrder))
      : [];
    if (expiredSubmissions.length) {
      if (questions.length === 0) {
        return { error: "Kỳ thi không có câu hỏi để tự động nộp các phiên đã hết giờ." as const, status: 409 };
      }
      for (const submission of expiredSubmissions) {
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
            title: "Bài tự luận kỳ thi cần chấm",
            message: `Một lượt làm bài kỳ thi “${assignment.title}” đã được tự động nộp khi hết giờ và cần chấm tự luận.`,
          });
        } else {
          ungradedSubmissionIds.delete(submission.id);
        }
      }
    }
    if (ungradedSubmissionIds.size > 0) {
      return { error: "Hãy chấm xong toàn bộ bài tự luận trước khi công bố." as const, status: 409 };
    }
    const resultsPublishedAt = new Date();
    await tx.update(assignments)
      .set({ resultsPublishedAt })
      .where(and(eq(assignments.id, assignmentId), isNull(assignments.resultsPublishedAt)));
    const studentIds = [...new Set(submissions.map((submission) => submission.userId))];
    if (studentIds.length) {
      await tx.insert(notifications).values(studentIds.map((userId) => ({
        userId,
        title: "Kết quả kỳ thi đã được công bố",
        message: `Kết quả bài “${assignment.title}” đã được công bố. Mở Học Tập → Bài Tập để xem điểm và nhận xét.`,
      })));
    }
    return { resultsPublishedAt: resultsPublishedAt.toISOString(), notifiedCount: studentIds.length };
  });
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json(result);
}

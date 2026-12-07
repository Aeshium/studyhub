import { and, desc, eq, inArray } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { assignmentQuestions, assignments, assignmentSubmissions, courseEnrollments, courses, questions, topics } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { gradeAssignmentAnswer } from "@/lib/assignment-questions";
import { getExamWindowStatus } from "@/lib/assignment-exams";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "student") return NextResponse.json({ error: "Học sinh cần đăng nhập để xem bài tập." }, { status: 401 });
  const requestedType = request.nextUrl.searchParams.get("type") ?? "practice";
  if (requestedType !== "practice" && requestedType !== "exam") {
    return NextResponse.json({ error: "Loại bài tập không hợp lệ." }, { status: 400 });
  }
  const assessmentType = requestedType;
  const rows = await db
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
      courseTitle: courses.title,
      courseId: courses.id,
    })
    .from(assignments)
    .innerJoin(courses, eq(assignments.courseId, courses.id))
    .innerJoin(courseEnrollments, and(
      eq(courseEnrollments.courseId, courses.id),
      eq(courseEnrollments.userId, user.id)
    ))
    .where(and(
      eq(assignments.isPublished, true),
      eq(assignments.assessmentType, assessmentType)
    ))
    .orderBy(desc(assignments.createdAt));
  const questionRows = rows.length
    ? await db.select({
        assignmentId: assignmentQuestions.assignmentId,
        questionType: assignmentQuestions.questionType,
        difficulty: assignmentQuestions.difficulty,
        topicId: questions.topicId,
        topicName: topics.name,
        options: assignmentQuestions.options,
        correctIndex: assignmentQuestions.correctIndex,
        correctAnswers: assignmentQuestions.correctAnswers,
        acceptedAnswers: assignmentQuestions.acceptedAnswers,
      })
      .from(assignmentQuestions)
      .leftJoin(questions, eq(assignmentQuestions.sourceQuestionId, questions.id))
      .leftJoin(topics, eq(questions.topicId, topics.id))
      .where(inArray(assignmentQuestions.assignmentId, rows.map((row) => row.id)))
    : [];
  const metadataByAssignment = new Map<number, {
    questionTypes: Set<string>;
    difficulties: Set<string>;
    topics: Set<string>;
    questions: typeof questionRows;
  }>();
  for (const question of questionRows) {
    const metadata = metadataByAssignment.get(question.assignmentId) ?? {
      questionTypes: new Set<string>(),
      difficulties: new Set<string>(),
      topics: new Set<string>(),
      questions: [],
    };
    metadata.questionTypes.add(question.questionType);
    metadata.difficulties.add(question.difficulty);
    if (question.topicName) metadata.topics.add(question.topicName);
    metadata.questions.push(question);
    metadataByAssignment.set(question.assignmentId, metadata);
  }
  const results = await Promise.all(rows.map(async (assignment) => {
    const resultHistory = await db
      .select({
        id: assignmentSubmissions.id,
        startedAt: assignmentSubmissions.startedAt,
        submittedAt: assignmentSubmissions.submittedAt,
        score: assignmentSubmissions.score,
        feedback: assignmentSubmissions.feedback,
        selectedAnswers: assignmentSubmissions.selectedAnswers,
      })
      .from(assignmentSubmissions)
      .where(and(
        eq(assignmentSubmissions.assignmentId, assignment.id),
        eq(assignmentSubmissions.userId, user.id)
      ))
      .orderBy(desc(assignmentSubmissions.startedAt))
      .limit(50);
    const latestSubmission = resultHistory[0];
    const latestSubmitted = resultHistory.find((submission) => submission.submittedAt);
    const now = new Date();
    const resultsAvailable = assignment.assessmentType === "practice" || assignment.resultsPublishedAt !== null;
    const windowStatus = assignment.assessmentType === "exam" && assignment.opensAt
      ? getExamWindowStatus(now, assignment.opensAt, assignment.dueAt)
      : null;
    const status = latestSubmission?.submittedAt
      ? "submitted"
      : latestSubmission
        ? "open"
        : windowStatus === "upcoming"
          ? "upcoming"
          : windowStatus === "closed" || assignment.dueAt && assignment.dueAt <= now
            ? "expired"
            : "open";
    return {
      ...assignment,
      questionTypes: [...(metadataByAssignment.get(assignment.id)?.questionTypes ?? [])],
      difficulties: [...(metadataByAssignment.get(assignment.id)?.difficulties ?? [])],
      topics: [...(metadataByAssignment.get(assignment.id)?.topics ?? [])],
      opensAt: assignment.opensAt?.toISOString() ?? null,
      resultsPublishedAt: assignment.resultsPublishedAt?.toISOString() ?? null,
      dueAt: assignment.dueAt?.toISOString() ?? null,
      latestSubmission: latestSubmission ? {
        id: latestSubmission.id,
        score: resultsAvailable ? latestSubmission.score : null,
        feedback: resultsAvailable ? latestSubmission.feedback : null,
        startedAt: latestSubmission.startedAt?.toISOString() ?? null,
        submittedAt: latestSubmission.submittedAt?.toISOString() ?? null,
      } : null,
      resultHistory: resultHistory.map((submission) => ({
        id: submission.id,
        score: resultsAvailable ? submission.score : null,
        feedback: resultsAvailable ? submission.feedback : null,
        startedAt: submission.startedAt?.toISOString() ?? null,
        submittedAt: submission.submittedAt?.toISOString() ?? null,
      })),
      wrongCount: resultsAvailable && latestSubmitted?.submittedAt
        ? (metadataByAssignment.get(assignment.id)?.questions ?? []).reduce((count, question, index) =>
            count + (question.questionType === "essay" || gradeAssignmentAnswer(
              question,
              latestSubmitted.selectedAnswers?.[index] ?? null
            ).isCorrect ? 0 : 1), 0)
        : 0,
      status,
    };
  }));
  return NextResponse.json(results);
}

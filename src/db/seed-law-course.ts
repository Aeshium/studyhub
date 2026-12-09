import "./load-development-environment";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db, pool } from "./index";
import {
  assignmentQuestions,
  assignmentSubmissions,
  assignments,
  courses,
  lessons,
  users,
} from "./schema";
import {
  createLawLessonContent,
  getLawAssignmentQuestions,
  LAW_COURSE_DESCRIPTION,
  LAW_COURSE_TITLE,
} from "@/lib/law-course-content";

async function main() {
  const rawTeacherId = process.argv[2] ?? process.env.LAW_COURSE_TEACHER_ID;
  const teacherId = Number(rawTeacherId);
  if (!rawTeacherId || !Number.isSafeInteger(teacherId) || teacherId <= 0) {
    throw new Error("Provide an active teacher/admin user ID as an argument or LAW_COURSE_TEACHER_ID.");
  }

  const result = await db.transaction(async (tx) => {
    const [teacher] = await tx
      .select({ id: users.id })
      .from(users)
      .where(and(
        eq(users.id, teacherId),
        inArray(users.role, ["teacher", "admin"]),
        eq(users.isActive, true)
      ))
      .limit(1);
    if (!teacher) throw new Error(`No active teacher/admin account found for user ID ${teacherId}.`);

    const [existingCourse] = await tx
      .select({ id: courses.id })
      .from(courses)
      .where(and(eq(courses.teacherId, teacher.id), eq(courses.title, LAW_COURSE_TITLE)))
      .limit(1);
    const [course] = existingCourse
      ? [existingCourse]
      : await tx.insert(courses).values({
          teacherId: teacher.id,
          title: LAW_COURSE_TITLE,
          description: LAW_COURSE_DESCRIPTION,
        }).returning({ id: courses.id });

    const [existingLesson] = await tx
      .select({ id: lessons.id })
      .from(lessons)
      .where(and(
        eq(lessons.courseId, course.id),
        eq(lessons.title, "Đề cương ôn tập Pháp Luật"),
      ))
      .limit(1);
    if (!existingLesson) {
      await tx.insert(lessons).values({
        courseId: course.id,
        title: "Đề cương ôn tập Pháp Luật",
        description: "Dàn ý tham khảo cho 10 câu ôn tập Pháp Luật.",
        content: createLawLessonContent(),
        isPublished: true,
        sortOrder: 0,
      });
    }

    const existingAssignments = await tx
      .select({ id: assignments.id, title: assignments.title })
      .from(assignments)
      .where(and(
        eq(assignments.courseId, course.id),
        eq(assignments.subjectId, "phap-luat"),
      ))
      .limit(10);
    const standardAssignment = existingAssignments.find(
      (assignment) => assignment.title === "Câu hỏi tự luận Pháp Luật",
    );
    let assignmentId = standardAssignment?.id;
    let assignmentCreated = false;
    let preservedSubmittedAssignment = false;

    if (assignmentId === undefined && existingAssignments.length === 1) {
      const [existingSubmissionCount] = await tx
        .select({ count: sql<number>`cast(count(*) as int)` })
        .from(assignmentSubmissions)
        .where(eq(assignmentSubmissions.assignmentId, existingAssignments[0].id));
      if ((existingSubmissionCount?.count ?? 0) > 0) {
        preservedSubmittedAssignment = true;
      } else {
        assignmentId = existingAssignments[0].id;
      }
    } else if (assignmentId === undefined && existingAssignments.length > 1) {
      throw new Error(`Multiple Pháp Luật assignments found for course ${course.id}; no assignment changes were made.`);
    }

    if (assignmentId === undefined) {
      const [assignment] = await tx.insert(assignments).values({
        courseId: course.id,
        subjectId: "phap-luat",
        skillId: "",
        title: "Câu hỏi tự luận Pháp Luật",
        description: "Hoàn thành 10 câu tự luận. Bài làm được giáo viên chấm.",
        durationSec: 0,
        category: "comprehensive",
        solutionDisplay: "after_submit",
        isPublished: true,
      }).returning({ id: assignments.id });
      assignmentId = assignment.id;
      assignmentCreated = true;
    }

    const [submissionCount] = await tx
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(assignmentSubmissions)
      .where(eq(assignmentSubmissions.assignmentId, assignmentId));
    if ((submissionCount?.count ?? 0) > 0) {
      return {
        courseId: course.id,
        assignmentId,
        lessonAdded: !existingLesson,
        questionsAdded: 0,
        skippedSubmittedAssignment: true,
        assignmentCreated,
        preservedSubmittedAssignment,
      };
    }

    const existingQuestions = await tx
      .select({
        content: assignmentQuestions.content,
        sortOrder: assignmentQuestions.sortOrder,
      })
      .from(assignmentQuestions)
      .where(eq(assignmentQuestions.assignmentId, assignmentId));
    const existingPrompts = new Set(existingQuestions.map((question) => question.content));
    const missingQuestions = getLawAssignmentQuestions()
      .map((question, sortOrder) => ({ question, sortOrder }))
      .filter(({ question }) => !existingPrompts.has(question.content));
    if (missingQuestions.length > 0) {
      const nextSortOrder = Math.max(-1, ...existingQuestions.map((question) => question.sortOrder)) + 1;
      await tx.insert(assignmentQuestions).values(
        missingQuestions.map(({ question }, index) => ({
          assignmentId,
          sourceQuestionId: null,
          correctIndex: 0,
          ...question,
          sortOrder: nextSortOrder + index,
        }))
      );
    }

    return {
      courseId: course.id,
      assignmentId,
      lessonAdded: !existingLesson,
      questionsAdded: missingQuestions.length,
      skippedSubmittedAssignment: false,
      assignmentCreated,
      preservedSubmittedAssignment,
    };
  });

  console.info(`Law course ${result.courseId}: outline lesson ${result.lessonAdded ? "added" : "already present"}.`);
  if (result.preservedSubmittedAssignment) {
    console.info(`A separate assignment was created as ${result.assignmentId}; the existing submitted assignment was preserved.`);
  }
  if (result.skippedSubmittedAssignment) {
    console.info(`Assignment ${result.assignmentId} has submitted work; its questions were left unchanged.`);
  } else {
    console.info(`Assignment ${result.assignmentId}${result.assignmentCreated ? " created" : ""}: ${result.questionsAdded} missing essay prompts added.`);
  }
}

main()
  .catch((error: unknown) => {
    console.error("Law course seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });

import "dotenv/config";
import { and, eq, inArray } from "drizzle-orm";
import { db, pool } from "./index";
import { assignmentQuestions, assignments, courses, lessons, users } from "./schema";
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

  const created = await db.transaction(async (tx) => {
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
    if (existingCourse) {
      throw new Error(`A "${LAW_COURSE_TITLE}" course already exists for user ID ${teacher.id}; no records were changed.`);
    }

    const [course] = await tx.insert(courses).values({
      teacherId: teacher.id,
      title: LAW_COURSE_TITLE,
      description: LAW_COURSE_DESCRIPTION,
    }).returning({ id: courses.id });

    await tx.insert(lessons).values({
      courseId: course.id,
      title: "Đề cương ôn tập Pháp Luật",
      description: "Dàn ý tham khảo cho 10 câu ôn tập Pháp Luật.",
      content: createLawLessonContent(),
      isPublished: true,
      sortOrder: 0,
    });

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

    await tx.insert(assignmentQuestions).values(
      getLawAssignmentQuestions().map((question, sortOrder) => ({
        assignmentId: assignment.id,
        sourceQuestionId: null,
        correctIndex: 0,
        ...question,
        sortOrder,
      }))
    );

    return { courseId: course.id, assignmentId: assignment.id };
  });

  console.info(
    `Created "${LAW_COURSE_TITLE}" course ${created.courseId} with one outline lesson and 10 essay prompts in assignment ${created.assignmentId}. No students were enrolled.`
  );
}

main()
  .catch((error: unknown) => {
    console.error("Law course seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });

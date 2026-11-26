import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { courseEnrollments, lessonQuestions, lessons, questions } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "student") {
    return NextResponse.json({ error: "Học sinh cần đăng nhập để trả lời câu hỏi." }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ error: "Dữ liệu câu trả lời không hợp lệ." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Dữ liệu câu trả lời không hợp lệ." }, { status: 400 });
  }

  const { lessonId, questionId, optionIndex } = body;
  if (
    typeof lessonId !== "number" || !Number.isInteger(lessonId) || lessonId <= 0 ||
    typeof questionId !== "number" || !Number.isInteger(questionId) || questionId <= 0 ||
    typeof optionIndex !== "number" || !Number.isInteger(optionIndex) || optionIndex < 0
  ) {
    return NextResponse.json({ error: "Câu trả lời không hợp lệ." }, { status: 400 });
  }

  const [question] = await db
    .select({
      options: questions.options,
      correctIndex: questions.correctIndex,
      explanation: questions.explanation,
    })
    .from(lessonQuestions)
    .innerJoin(lessons, eq(lessonQuestions.lessonId, lessons.id))
    .innerJoin(questions, eq(lessonQuestions.questionId, questions.id))
    .innerJoin(courseEnrollments, and(
      eq(courseEnrollments.courseId, lessons.courseId),
      eq(courseEnrollments.userId, user.id)
    ))
    .where(and(
      eq(lessonQuestions.lessonId, lessonId),
      eq(lessonQuestions.questionId, questionId),
      eq(lessons.isPublished, true)
    ))
    .limit(1);

  if (!question) {
    return NextResponse.json({ error: "Không tìm thấy câu hỏi trong khóa học bạn đã tham gia." }, { status: 404 });
  }
  if (optionIndex >= question.options.length) {
    return NextResponse.json({ error: "Lựa chọn không hợp lệ." }, { status: 400 });
  }

  return NextResponse.json({
    isCorrect: optionIndex === question.correctIndex,
    correctIndex: question.correctIndex,
    explanation: question.explanation,
  });
}

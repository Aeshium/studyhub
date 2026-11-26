import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { courseEnrollments, lessonProgress, lessons } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "student") {
    return NextResponse.json({ error: "Đăng nhập bằng tài khoản học sinh để lưu tiến độ bài học." }, { status: 403 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu tiến độ không hợp lệ." }, { status: 400 });
  }
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return NextResponse.json({ error: "Dữ liệu tiến độ không hợp lệ." }, { status: 400 });
  }
  const body = payload as { lessonId?: unknown; status?: unknown };

  if (!Number.isInteger(body.lessonId) || Number(body.lessonId) <= 0 ||
      (body.status !== "in_progress" && body.status !== "completed")) {
    return NextResponse.json({ error: "Bài học hoặc trạng thái không hợp lệ." }, { status: 400 });
  }

  const lessonId = Number(body.lessonId);
  const [enrollment] = await db
    .select({ lessonId: lessons.id })
    .from(lessons)
    .innerJoin(courseEnrollments, eq(courseEnrollments.courseId, lessons.courseId))
    .where(and(eq(lessons.id, lessonId), eq(lessons.isPublished, true), eq(courseEnrollments.userId, user.id)))
    .limit(1);

  if (!enrollment) {
    return NextResponse.json({ error: "Bạn chưa được đăng ký khóa học chứa bài học này." }, { status: 403 });
  }

  const now = new Date();
  if (body.status === "in_progress") {
    await db
      .insert(lessonProgress)
      .values({ userId: user.id, lessonId, status: "in_progress", startedAt: now, updatedAt: now })
      .onConflictDoNothing({
        target: [lessonProgress.userId, lessonProgress.lessonId],
      });
  } else {
    await db
      .insert(lessonProgress)
      .values({
        userId: user.id,
        lessonId,
        status: "completed",
        startedAt: now,
        completedAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [lessonProgress.userId, lessonProgress.lessonId],
        set: { status: "completed", completedAt: now, updatedAt: now },
      });
  }

  const [progress] = await db
    .select({ status: lessonProgress.status, completedAt: lessonProgress.completedAt })
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, user.id), eq(lessonProgress.lessonId, lessonId)))
    .limit(1);

  return NextResponse.json({
    status: progress.status,
    completedAt: progress.completedAt?.toISOString() ?? null,
  });
}

// GET /api/questions?topic=phan-cung&limit=10
// Rút ngẫu nhiên câu hỏi. Đáp án đúng KHÔNG được gửi xuống trình duyệt — chống xem source :)
import { NextRequest, NextResponse } from "next/server";
import {
  createExamSessionToken,
  getRandomQuestions,
  getRandomStudyQuestions,
  storeMockExamSession,
} from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";
import { getMockExam } from "@/lib/mock-exams";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const topic = req.nextUrl.searchParams.get("topic"); // null = đề tổng hợp
  const limitRaw = Number(req.nextUrl.searchParams.get("limit") ?? "10");
  const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(1, limitRaw), 60) : 10;
  const mode = req.nextUrl.searchParams.get("mode");
  const examId = req.nextUrl.searchParams.get("examId");
  const requestedSubjectId = req.nextUrl.searchParams.get("subjectId") ?? undefined;

  if (mode === "study") {
    const questions = await getRandomStudyQuestions(topic, limit, requestedSubjectId);
    return NextResponse.json(questions);
  }
  if (mode === "exam") {
    const targetCount = Math.min(limit, 60);
    const selectedExam = examId ? getMockExam(examId) : null;
    if (examId && !selectedExam) {
      return NextResponse.json({ error: "Đề thi không tồn tại." }, { status: 404 });
    }
    const subjectId = selectedExam?.subjectId ?? requestedSubjectId ?? "tin-hoc";
    const count = Math.min(targetCount, selectedExam?.questionCount ?? 40);
    const [basic, advanced] = selectedExam?.level === "mixed" || !selectedExam
      ? await Promise.all([
          getRandomQuestions(null, Math.ceil(count / 2), "basic", subjectId),
          getRandomQuestions(null, Math.floor(count / 2), "advanced", subjectId),
        ])
      : await Promise.all([
          getRandomQuestions(null, selectedExam.level === "basic" ? count : 0, "basic", subjectId),
          getRandomQuestions(null, selectedExam.level === "advanced" ? count : 0, "advanced", subjectId),
        ]);
    const selected = [...basic, ...advanced];
    if (selected.length < count) {
      const selectedIds = new Set(selected.map((question) => question.id));
      const additional = await getRandomQuestions(
        null,
        count - selected.length,
        selectedExam?.level === "mixed" ? undefined : selectedExam?.level,
        subjectId
      );
      selected.push(...additional.filter((question) => !selectedIds.has(question.id)));
    }
    if (selected.length < count) {
      return NextResponse.json({ error: "Chưa đủ câu hỏi cho đề đã chọn." }, { status: 409 });
    }
    for (let index = selected.length - 1; index > 0; index -= 1) {
      const otherIndex = Math.floor(Math.random() * (index + 1));
      [selected[index], selected[otherIndex]] = [selected[otherIndex], selected[index]];
    }
    const questions = selected;
    if (questions.length === 0) {
      return NextResponse.json({ error: "Chưa có câu hỏi để thi thử." }, { status: 404 });
    }
    const user = await getCurrentUser();
    const response = NextResponse.json(questions);
    if (user) {
      const token = createExamSessionToken();
      await storeMockExamSession({
        userId: user.id,
        token,
        questionIds: questions.map((question) => question.id),
        durationSec: selectedExam?.durationSec ?? 30 * 60,
        examId,
      });
      response.headers.set("X-Ontin-Exam-Session", token);
    }
    return response;
  }
  const questions = await getRandomQuestions(topic, limit, undefined, requestedSubjectId);
  return NextResponse.json(questions);
}

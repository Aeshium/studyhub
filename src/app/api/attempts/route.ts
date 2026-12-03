// GET  /api/attempts  → lịch sử các lượt làm bài (JSON)
// POST /api/attempts  → nhận bài làm, chấm điểm ở SERVER, lưu DB, trả kết quả chi tiết
import { NextRequest, NextResponse } from "next/server";
import {
  gradeAndStoreMockExam,
  gradeAndStorePractice,
  gradeAnswers,
  InvalidAnswerError,
  listAttempts,
  MockExamSubmissionError,
} from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  const data = await listAttempts(30, user?.id);
  return NextResponse.json(data);
}

type IncomingAnswer = { questionId: number; selectedIndex: number | null };

export async function POST(req: NextRequest) {
  let body: {
    topicId?: string | null;
    mode?: string;
    examSessionToken?: string;
    markedForReview?: unknown;
    timeTakenSec?: unknown;
    answers?: IncomingAnswer[];
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body không hợp lệ" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Body không hợp lệ" }, { status: 400 });
  }
  if (body.mode !== undefined && body.mode !== "practice" && body.mode !== "study" && body.mode !== "exam") {
    return NextResponse.json({ error: "Chế độ làm bài không hợp lệ." }, { status: 400 });
  }

  if (!Array.isArray(body.answers) || body.answers.length === 0) {
    return NextResponse.json({ error: "Không có câu trả lời nào" }, { status: 400 });
  }

  // Lọc sạch dữ liệu đầu vào — đừng bao giờ tin dữ liệu từ client.
  const answers = body.answers
    .filter(
      (a) =>
        typeof a?.questionId === "number" &&
        Number.isInteger(a?.questionId) &&
        a.questionId > 0 &&
        (a.selectedIndex === null ||
          (typeof a.selectedIndex === "number" &&
            Number.isInteger(a.selectedIndex) &&
            a.selectedIndex >= 0 &&
            a.selectedIndex <= 3))
    )
    .map((a) => ({ questionId: a.questionId, selectedIndex: a.selectedIndex }));

  if (answers.length !== body.answers.length || new Set(answers.map((answer) => answer.questionId)).size !== answers.length) {
    return NextResponse.json({ error: "Câu trả lời không hợp lệ." }, { status: 400 });
  }
  const markedForReview = body.markedForReview === undefined
    ? Array(answers.length).fill(false) as boolean[]
    : body.markedForReview;
  if (!Array.isArray(markedForReview) || markedForReview.length !== answers.length ||
      !markedForReview.every((marked) => typeof marked === "boolean")) {
    return NextResponse.json({ error: "Danh sách câu đánh dấu không hợp lệ." }, { status: 400 });
  }
  const timeTakenSec = typeof body.timeTakenSec === "number" && Number.isFinite(body.timeTakenSec)
    ? Math.max(0, Math.min(24 * 60 * 60, Math.floor(body.timeTakenSec)))
    : 0;

  try {
    const userId = (await getCurrentUser())?.id ?? null;
    if (body.mode === "exam") {
      if (userId === null) {
        if (body.examSessionToken) {
          return NextResponse.json({ error: "Phiên thi thử không hợp lệ." }, { status: 400 });
        }
        const graded = await gradeAnswers(answers);
        return NextResponse.json({
          ...graded,
          results: graded.results.map((result, index) => ({ ...result, markedForReview: markedForReview[index] })),
        });
      }
      if (typeof body.examSessionToken !== "string" || body.examSessionToken.length < 32) {
        return NextResponse.json({ error: "Phiên thi thử không hợp lệ." }, { status: 400 });
      }
      const result = await gradeAndStoreMockExam({
        userId,
        token: body.examSessionToken,
        markedForReview,
        answers,
      });
      return NextResponse.json(result);
    }

    if (userId !== null) {
      const saved = await gradeAndStorePractice({
        userId,
        topicId: typeof body.topicId === "string" ? body.topicId : null,
        mode: body.mode === "study" ? "study" : "practice",
        timeTakenSec,
        markedForReview,
        answers,
      });
      return NextResponse.json(saved);
    }
    const result = await gradeAnswers(answers);
    return NextResponse.json({
      ...result,
      results: result.results.map((answer, index) => ({ ...answer, markedForReview: markedForReview[index] })),
    });
  } catch (err) {
    if (err instanceof MockExamSubmissionError || err instanceof InvalidAnswerError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("Chấm điểm thất bại:", err);
    return NextResponse.json({ error: "Có lỗi khi chấm điểm" }, { status: 500 });
  }
}

"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Menu, X } from "lucide-react";
import { LessonRichTextContent } from "@/components/lesson-rich-text";
import { getLessonContentBlocks, getLessonHeadings } from "@/lib/lesson-content";

type ProgressStatus = "in_progress" | "completed";
type LessonSummary = {
  id: number;
  title: string;
  description: string;
  questionCount: number;
  progressStatus: ProgressStatus | null;
};
type CourseSummary = { id: number; title: string; lessons: LessonSummary[] };
type LessonQuestion = {
  id: number;
  content: string;
  options: string[];
  topicName: string;
};
type AnswerResult = { isCorrect: boolean; correctIndex: number; explanation: string };
type LessonDetail = {
  id: number;
  title: string;
  description: string;
  content: string;
  progressStatus: ProgressStatus | null;
  completedAt: string | null;
  questions: LessonQuestion[];
};
type CourseDetail = { courseTitle: string; lessons: LessonDetail[] };

function InlineLessonQuestion({
  question,
  selectedAnswer,
  result,
  isAnswering,
  onAnswer,
}: {
  question: LessonQuestion;
  selectedAnswer: number | undefined;
  result: AnswerResult | undefined;
  isAnswering: boolean;
  onAnswer: (optionIndex: number) => void;
}) {
  return (
    <article className="rounded-xl border border-indigo-300/20 bg-indigo-950/35 p-4 shadow-lg shadow-indigo-950/20 sm:p-5">
      <p className="text-xs font-bold text-slate-500">{question.topicName}</p>
      <h4 className="mt-2 text-sm font-bold leading-relaxed text-white">{question.content}</h4>
      <div className="mt-4 space-y-2">
        {question.options.map((option, index) => {
          const answered = result !== undefined;
          const isCorrect = index === result?.correctIndex;
          const isSelected = selectedAnswer === index;
          const color = answered && isCorrect
            ? "border-emerald-300/40 bg-emerald-300/10 text-emerald-100"
            : answered && isSelected
              ? "border-rose-300/40 bg-rose-300/10 text-rose-100"
              : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-cyan-300/30";
          return (
            <button key={index} type="button" disabled={answered || isAnswering} onClick={() => onAnswer(index)} className={`w-full rounded-lg border p-2.5 text-left text-sm disabled:cursor-default ${color}`}>
              <span className="mr-2 font-black">{String.fromCharCode(65 + index)}.</span>{option}
            </button>
          );
        })}
      </div>
      {isAnswering && <p role="status" className="mt-3 text-sm text-slate-400">Đang kiểm tra câu trả lời...</p>}
      {result && (
        <div className={`mt-3 rounded-lg border p-3 text-sm ${result.isCorrect ? "border-emerald-300/25 bg-emerald-300/10 text-emerald-100" : "border-rose-300/25 bg-rose-300/10 text-rose-100"}`}>
          <p className="font-black">{result.isCorrect ? "Chính xác!" : `Chưa chính xác. Đáp án đúng: ${String.fromCharCode(65 + result.correctIndex)}.`}</p>
          {result.explanation && <p className="mt-2 whitespace-pre-wrap leading-relaxed text-slate-300">{result.explanation}</p>}
        </div>
      )}
    </article>
  );
}

export function StudentLessons() {
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [activeCourseId, setActiveCourseId] = useState<number | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<number | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [lessonMenuOpen, setLessonMenuOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<number, Record<number, number>>>({});
  const [answerResults, setAnswerResults] = useState<Record<number, AnswerResult>>({});
  const [answering, setAnswering] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [progressSaving, setProgressSaving] = useState(false);
  const [progressSaveError, setProgressSaveError] = useState("");
  const [progressSaveRequest, setProgressSaveRequest] = useState<{ lessonId: number; status: ProgressStatus } | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await fetch("/api/lessons", { cache: "no-store" });
        const result: CourseSummary[] & { error?: string } = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Không tải được danh sách bài học.");
        if (!active) return;
        setCourses(result);

        const params = new URLSearchParams(window.location.search);
        const courseId = Number(params.get("courseId"));
        const lessonId = Number(params.get("lessonId"));
        if (!Number.isInteger(courseId) || !result.some((item) => item.id === courseId)) return;
        setBusy(true);
        const courseResponse = await fetch(`/api/lessons?courseId=${courseId}`, { cache: "no-store" });
        const courseResult: CourseDetail & { error?: string } = await courseResponse.json();
        if (!courseResponse.ok) throw new Error(courseResult.error ?? "Không tải được nội dung khóa học.");
        if (!active) return;
        setCourse(courseResult);
        setActiveCourseId(courseId);
        setLessonMenuOpen(false);
        const targetLesson = courseResult.lessons.find((lesson) => lesson.id === lessonId);
        if (targetLesson) {
          setActiveLessonId(targetLesson.id);
          if (targetLesson.progressStatus === null) void saveLessonProgress(targetLesson.id, "in_progress");
        }
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : "Không tải được danh sách bài học.");
      } finally {
        if (active) {
          setLoading(false);
          setBusy(false);
        }
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  async function saveLessonProgress(lessonId: number, status: ProgressStatus) {
    setProgressSaving(true);
    setProgressSaveError("");
    setProgressSaveRequest({ lessonId, status });
    try {
      const response = await fetch("/api/lessons/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, status }),
      });
      const result: { status?: ProgressStatus; completedAt?: string | null; error?: string } = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không thể lưu tiến độ bài học.");
      setCourse((current) => current && ({
        ...current,
        lessons: current.lessons.map((lesson) => lesson.id === lessonId
          ? { ...lesson, progressStatus: result.status ?? status, completedAt: result.completedAt ?? lesson.completedAt }
          : lesson),
      }));
      setProgressSaveRequest(null);
    } catch (caught) {
      setProgressSaveError(caught instanceof Error ? caught.message : "Không thể lưu tiến độ bài học.");
    } finally {
      setProgressSaving(false);
    }
  }

  const activeLesson = useMemo(
    () => course?.lessons.find((lesson) => lesson.id === activeLessonId) ?? null,
    [course, activeLessonId]
  );
  const lessonContentBlocks = useMemo(
    () => activeLesson ? getLessonContentBlocks(activeLesson.content) : [],
    [activeLesson]
  );
  const lessonHeadings = useMemo(
    () => activeLesson ? getLessonHeadings(activeLesson.content) : [],
    [activeLesson]
  );
  const placedQuestionIds = useMemo(
    () => new Set(lessonContentBlocks.flatMap((block) => block.type === "question" ? [block.questionId] : [])),
    [lessonContentBlocks]
  );
  const practiceQuestions = activeLesson?.questions.filter((question) => !placedQuestionIds.has(question.id)) ?? [];
  const activeQuestion = practiceQuestions[questionIndex] ?? null;
  const selectedAnswer = activeLesson && activeQuestion
    ? answers[activeLesson.id]?.[activeQuestion.id]
    : undefined;

  async function openCourse(courseId: number) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/lessons?courseId=${courseId}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không tải được nội dung khóa học.");
      setCourse(result);
      setActiveCourseId(courseId);
      setActiveLessonId(null);
      setQuestionIndex(0);
      setLessonMenuOpen(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không tải được nội dung khóa học.");
    } finally {
      setBusy(false);
    }
  }

  async function chooseAnswer(questionId: number, optionIndex: number) {
    if (!activeLesson) return;
    if (answers[activeLesson.id]?.[questionId] !== undefined || answering[questionId]) return;
    setAnswering((current) => ({ ...current, [questionId]: true }));
    setError("");
    try {
      const response = await fetch("/api/lessons/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: activeLesson.id, questionId, optionIndex }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = result && typeof result === "object" && "error" in result && typeof result.error === "string"
          ? result.error
          : "Không thể kiểm tra câu trả lời.";
        throw new Error(message);
      }
      if (
        !result || typeof result !== "object" || Array.isArray(result)
      ) {
        throw new Error("Phản hồi chấm điểm không hợp lệ.");
      }
      const responseData = result as Record<string, unknown>;
      const isCorrect = responseData.isCorrect;
      const correctIndex = responseData.correctIndex;
      const explanation = responseData.explanation;
      if (
        typeof isCorrect !== "boolean" ||
        typeof correctIndex !== "number" ||
        typeof explanation !== "string"
      ) {
        throw new Error("Phản hồi chấm điểm không hợp lệ.");
      }
      const answerResult: AnswerResult = { isCorrect, correctIndex, explanation };
      setAnswers((current) => ({
        ...current,
        [activeLesson.id]: { ...current[activeLesson.id], [questionId]: optionIndex },
      }));
      setAnswerResults((current) => ({ ...current, [questionId]: answerResult }));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không thể kiểm tra câu trả lời.");
    } finally {
      setAnswering((current) => ({ ...current, [questionId]: false }));
    }
  }

  function openLesson(lessonId: number) {
    setActiveLessonId(lessonId);
    setQuestionIndex(0);
    setLessonMenuOpen(false);
    const lesson = course?.lessons.find((item) => item.id === lessonId);
    if (lesson?.progressStatus === null) void saveLessonProgress(lessonId, "in_progress");
  }

  const completedLessonCount = course?.lessons.filter((lesson) => lesson.progressStatus === "completed").length ?? 0;
  const activeLessonIndex = course?.lessons.findIndex((lesson) => lesson.id === activeLessonId) ?? -1;

  return (
    <main className="mx-auto max-w-[1600px] px-3 pb-20 pt-24 sm:px-5 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">Học tập</p>
      <h1 className="mt-2 text-3xl font-black text-white">Học Bài</h1>
      <p className="mt-2 text-sm text-slate-400">Đọc theo từng phần và kiểm tra mức độ hiểu ngay trong bài học.</p>
      {error && (
        <div role="alert" className="mt-5 rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-200">
          {error}
          {(error.includes("đăng nhập") || error.includes("đăng ký")) && (
            <Link href="/dang-nhap?next=%2Fbai-hoc" className="ml-2 font-black underline underline-offset-2">Đăng nhập / đăng ký</Link>
          )}
        </div>
      )}
      {progressSaveError && (
        <p role="alert" className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-amber-300/20 bg-amber-300/5 p-3 text-sm text-amber-100">
          {progressSaveError}
          <button type="button" disabled={progressSaving || progressSaveRequest === null} onClick={() => progressSaveRequest && void saveLessonProgress(progressSaveRequest.lessonId, progressSaveRequest.status)} className="font-black underline underline-offset-2 disabled:opacity-50">
            Thử lưu lại
          </button>
        </p>
      )}
      {loading ? <p className="mt-8 text-sm text-slate-400">Đang tải bài học...</p> : (
        <>
        <button type="button" onClick={() => setLessonMenuOpen((open) => !open)} aria-expanded={lessonMenuOpen} className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-slate-200 lg:hidden">
          {lessonMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          {activeLesson?.title ?? (activeCourseId !== null ? "Chọn bài học" : "Chọn khóa học")}
        </button>
        <div className="mt-4 grid gap-4 lg:mt-7 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)] xl:gap-6">
          <aside className={`space-y-2.5 ${lessonMenuOpen ? "block" : "hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100svh-7rem)] lg:overflow-y-auto lg:pr-1"}`}>
            {course && activeCourseId !== null && (
              <section className="rounded-xl border border-white/10 bg-white/[0.035] p-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Tiến độ khóa học</p>
                <p className="mt-1.5 text-xs font-bold text-white">{completedLessonCount}/{course.lessons.length} bài đã hoàn thành</p>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-cyan-300 transition-[width]" style={{ width: `${course.lessons.length ? completedLessonCount / course.lessons.length * 100 : 0}%` }} />
                </div>
                <p className="mt-1.5 text-[10px] text-slate-500">Tiến độ được đồng bộ với tài khoản của bạn.</p>
              </section>
            )}
            {activeCourseId !== null && (
              <button type="button" onClick={() => { setActiveCourseId(null); setCourse(null); setActiveLessonId(null); setLessonMenuOpen(false); }} className="w-full rounded-lg border border-white/10 px-3 py-2 text-left text-xs font-bold text-cyan-200 hover:bg-white/5">
                ← Tất cả khóa học
              </button>
            )}
            {(activeCourseId === null ? courses : courses.filter((item) => item.id === activeCourseId)).map((item) => (
              <section key={item.id} className="rounded-xl border border-white/10 bg-white/[0.035] p-2">
                {activeCourseId === null
                  ? <button type="button" disabled={busy} onClick={() => void openCourse(item.id)} className="w-full rounded-lg px-2 py-1.5 text-left text-xs font-black text-white hover:bg-white/5 hover:text-cyan-200 disabled:opacity-50">{item.title}<span className="mt-0.5 block text-[10px] font-normal text-slate-500">{item.lessons.length} bài học</span></button>
                  : <h2 className="truncate px-2 py-1.5 text-xs font-black text-white">{course?.courseTitle ?? item.title}</h2>}
                {activeCourseId !== null && <nav className="mt-1 space-y-0.5">
                  {course?.lessons.map((lesson) => {
                    const summary = item.lessons.find((entry) => entry.id === lesson.id);
                    const completeCount = Object.keys(answers[lesson.id] ?? {}).length;
                    const lessonStatus = lesson.progressStatus ?? summary?.progressStatus ?? null;
                    const isComplete = lessonStatus === "completed";
                    return (
                      <div key={lesson.id} className={`flex items-start gap-1.5 rounded-lg p-2 text-xs ${activeLessonId === lesson.id ? "bg-cyan-300/10 text-cyan-100" : "text-slate-300 hover:bg-white/5"}`}>
                        <button type="button" onClick={() => openLesson(lesson.id)} aria-current={activeLessonId === lesson.id ? "page" : undefined} className="min-w-0 flex-1 text-left">
                          <span className="block font-bold">{lesson.title}</span>
                          <span className="mt-0.5 block text-[10px] text-slate-500">{isComplete ? "Đã hoàn thành" : lessonStatus === "in_progress" ? "Đang học" : "Chưa học"} · {completeCount}/{summary?.questionCount ?? lesson.questions.length} câu đã ôn</span>
                        </button>
                        {isComplete && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-label="Bài học đã hoàn thành" />}
                      </div>
                    );
                  })}
                </nav>}
              </section>
            ))}
            {courses.length === 0 && <p className="rounded-xl border border-dashed border-white/15 p-3 text-xs text-slate-500">Bạn chưa tham gia khóa học nào.</p>}
          </aside>

          <section className="min-h-[70vh] min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.055] to-white/[0.025] p-5 shadow-xl shadow-black/10 sm:p-8 lg:p-10">
            {!course && <div className="grid min-h-[300px] place-items-center text-center text-sm text-slate-500">Chọn một khóa học để bắt đầu ôn tập.</div>}
            {course && !activeLesson && <div className="grid min-h-[300px] place-items-center text-center text-sm text-slate-500">Chọn bài học trong danh sách.</div>}
            {activeLesson && (
              <>
                <p className="text-xs font-bold text-cyan-200">{course?.courseTitle}</p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">{activeLesson.title}</h2>
                {activeLesson.description && <p className="mt-3 max-w-4xl text-base leading-7 text-slate-400">{activeLesson.description}</p>}
                {lessonHeadings.length > 1 && (
                  <nav aria-label="Mục lục bài học" className="mt-5 rounded-xl border border-white/10 bg-black/20 p-4">
                    <p className="text-xs font-black uppercase tracking-[0.12em] text-slate-300">Mục lục bài học</p>
                    <ol className="mt-2 space-y-1.5">
                      {lessonHeadings.map((heading) => (
                        <li key={heading.id} className={heading.level === 1 ? "" : heading.level === 2 ? "pl-3" : "pl-6"}>
                          <a href={`#${heading.id}`} className="block rounded-md py-1 text-sm text-slate-400 hover:text-cyan-200">{heading.title}</a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                )}
                <div className="mt-5 space-y-5">
                  {lessonContentBlocks.map((block, index) => {
                    if (block.type === "content") {
                      return (
                        <article key={`content-${index}`} className="rounded-xl border border-sky-300/15 bg-gradient-to-br from-sky-300/[0.07] to-indigo-400/[0.035] p-4 shadow-lg shadow-sky-950/15 sm:p-6">
                          <LessonRichTextContent content={block.content} />
                        </article>
                      );
                    }
                    const question = activeLesson.questions.find((item) => item.id === block.questionId);
                    if (!question) {
                      return <p key={`missing-${index}`} role="alert" className="rounded-xl border border-amber-300/20 bg-amber-300/5 p-4 text-sm text-amber-100">Câu hỏi được chèn tại vị trí này hiện không còn được đính kèm vào bài học.</p>;
                    }
                    return (
                      <section key={`question-${index}`} className="rounded-xl border border-violet-300/25 bg-gradient-to-br from-violet-300/[0.09] to-cyan-300/[0.04] p-3 shadow-lg shadow-violet-950/20 sm:p-4">
                        <p className="mb-3 flex items-center gap-2 text-sm font-black text-cyan-100">
                          <span aria-hidden="true">ⓘ</span> Kiểm tra nhanh
                        </p>
                        <InlineLessonQuestion
                          question={question}
                          selectedAnswer={answers[activeLesson.id]?.[question.id]}
                          result={answerResults[question.id]}
                          isAnswering={answering[question.id] === true}
                          onAnswer={(optionIndex) => chooseAnswer(question.id, optionIndex)}
                        />
                      </section>
                    );
                  })}
                </div>
                {practiceQuestions.length > 0 ? (
                  <div className="mt-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-black text-white">Luyện tập thêm ({practiceQuestions.length})</h3>
                      <p className="text-xs text-slate-400">{Object.keys(answers[activeLesson.id] ?? {}).length}/{activeLesson.questions.length} đã trả lời</p>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2" aria-label="Chọn câu hỏi">
                      {practiceQuestions.map((question, index) => (
                        <button key={question.id} type="button" onClick={() => setQuestionIndex(index)} aria-label={`Câu ${index + 1}`} className={`grid h-9 w-9 place-items-center rounded-lg text-xs font-black ${questionIndex === index ? "bg-cyan-300 text-ink-950" : answers[activeLesson.id]?.[question.id] !== undefined ? "bg-emerald-300/15 text-emerald-200" : "bg-white/5 text-slate-400"}`}>{index + 1}</button>
                      ))}
                    </div>
                    {activeQuestion && (
                      <article className="mt-4 rounded-2xl border border-amber-300/20 bg-amber-950/20 p-5">
                        <p className="text-xs font-bold text-slate-500">Câu {questionIndex + 1} · {activeQuestion.topicName}</p>
                        <h4 className="mt-2 text-base font-bold leading-relaxed text-white">{activeQuestion.content}</h4>
                        <div className="mt-4 space-y-2">
                          {activeQuestion.options.map((option, index) => {
                            const result = answerResults[activeQuestion.id];
                            const isAnswering = answering[activeQuestion.id] === true;
                            const answered = result !== undefined;
                            const isCorrect = index === result?.correctIndex;
                            const isSelected = selectedAnswer === index;
                            const color = answered && isCorrect
                              ? "border-emerald-300/40 bg-emerald-300/10 text-emerald-100"
                              : answered && isSelected
                                ? "border-rose-300/40 bg-rose-300/10 text-rose-100"
                                : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-cyan-300/30";
                            return <button key={index} type="button" disabled={answered || isAnswering} onClick={() => void chooseAnswer(activeQuestion.id, index)} className={`w-full rounded-xl border p-3 text-left text-sm disabled:cursor-default ${color}`}><span className="mr-2 font-black">{String.fromCharCode(65 + index)}.</span>{option}</button>;
                          })}
                        </div>
                        {answering[activeQuestion.id] && <p role="status" className="mt-3 text-sm text-slate-400">Đang kiểm tra câu trả lời...</p>}
                        {answerResults[activeQuestion.id] && <div className={`mt-4 rounded-xl p-4 text-sm ${answerResults[activeQuestion.id].isCorrect ? "bg-emerald-300/10 text-emerald-100" : "bg-rose-300/10 text-rose-100"}`}>
                          <p className="font-black">{answerResults[activeQuestion.id].isCorrect ? "Chính xác!" : `Chưa chính xác. Đáp án đúng: ${String.fromCharCode(65 + answerResults[activeQuestion.id].correctIndex)}.`}</p>
                          {answerResults[activeQuestion.id].explanation && <p className="mt-2 whitespace-pre-wrap leading-relaxed text-slate-300">{answerResults[activeQuestion.id].explanation}</p>}
                        </div>}
                      </article>
                    )}
                    <div className="mt-4 flex justify-between">
                      <button type="button" disabled={questionIndex === 0} onClick={() => setQuestionIndex((index) => index - 1)} className="rounded-lg border border-white/10 px-4 py-2 text-sm font-bold text-slate-300 disabled:opacity-40">Câu trước</button>
                      <button type="button" disabled={questionIndex >= practiceQuestions.length - 1} onClick={() => setQuestionIndex((index) => index + 1)} className="rounded-lg bg-cyan-300 px-4 py-2 text-sm font-black text-ink-950 disabled:opacity-40">Câu tiếp theo</button>
                    </div>
                  </div>
                ) : activeLesson.questions.length === 0 ? <p className="mt-5 rounded-xl bg-amber-300/5 p-4 text-sm text-amber-100">Bài học này chưa có câu hỏi ôn tập.</p> : null}
                <footer className="mt-8 grid gap-2 border-t border-white/10 pt-5 sm:grid-cols-3">
                  <button type="button" disabled={activeLessonIndex <= 0} onClick={() => course?.lessons[activeLessonIndex - 1] && openLesson(course.lessons[activeLessonIndex - 1].id)} className="rounded-lg border border-white/10 px-4 py-3 text-sm font-bold text-slate-300 disabled:opacity-40">← Bài trước</button>
                  <button type="button" disabled={progressSaving || activeLesson.progressStatus === "completed"} onClick={() => void saveLessonProgress(activeLesson.id, "completed")} className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60 ${activeLesson.progressStatus === "completed" ? "border-emerald-300/30 bg-emerald-300/10 text-emerald-100" : "border-cyan-300/25 text-cyan-100 hover:bg-cyan-300/10"}`}>
                    <CheckCircle2 className="h-4 w-4" />{progressSaving ? "Đang lưu..." : activeLesson.progressStatus === "completed" ? "Đã hoàn thành" : "Đánh dấu hoàn thành"}
                  </button>
                  <button type="button" disabled={!course || activeLessonIndex < 0 || activeLessonIndex >= course.lessons.length - 1} onClick={() => course?.lessons[activeLessonIndex + 1] && openLesson(course.lessons[activeLessonIndex + 1].id)} className="rounded-lg bg-cyan-300 px-4 py-3 text-sm font-black text-ink-950 disabled:opacity-40">{activeLessonIndex === (course?.lessons.length ?? 0) - 1 ? "Đã hết bài" : "Bài tiếp theo →"}</button>
                </footer>
              </>
            )}
          </section>
        </div>
        </>
      )}
    </main>
  );
}

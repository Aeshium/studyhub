"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { QuestionBankPicker, type BankQuestion } from "@/components/question-bank-picker";
import { TeacherLessonEditor, type TeacherLesson } from "@/components/teacher-lesson-editor";
import { getLessonContentPreview } from "@/lib/lesson-content";
import {
  ASSIGNMENT_SKILL_OPTIONS,
  ASSIGNMENT_SUBJECTS,
  getAssignmentSkillOptionId,
} from "@/lib/subjects";

type Lesson = TeacherLesson;
type Assignment = {
  id: number;
  subjectId: string;
  skillId: string;
  title: string;
  description: string;
  dueAt: string | null;
  durationSec: number;
  category: "chapter" | "comprehensive";
  solutionDisplay: "after_submit" | "immediate";
  isPublished: boolean;
  hasAttempts: boolean;
  questionIds: number[];
  customQuestions: CustomQuestionDraft[];
  bankQuestions: BankQuestion[];
};
type CustomQuestionDraft = {
  content: string;
  questionType: "single_choice" | "multiple_choice" | "true_false" | "short_answer" | "essay";
  options: string[];
  correctAnswers: number[];
  acceptedAnswers: string[];
  difficulty: "basic" | "advanced";
  explanation: string;
};
type EnrolledStudent = {
  id: number;
  userId: number;
  name: string;
  email: string;
  schoolName: string | null;
  className: string | null;
  lastLoginAt: string;
  loginCount: number;
  isActive: boolean;
  createdAt: string;
};
type Course = {
  id: number;
  title: string;
  description: string;
  lessons: Lesson[];
  assignments: Assignment[];
  enrolledStudents: EnrolledStudent[];
  enrolledCount: number;
  completionPercent: number;
};
type Submission = {
  id: number;
  assignmentId: number;
  assignmentTitle: string;
  courseTitle: string;
  studentName: string;
  studentEmail: string;
  content: string;
  score: number | null;
  feedback: string | null;
  submittedAt: string | null;
  reviewQuestions: {
    id: number;
    content: string;
    options: string[];
    questionType: CustomQuestionDraft["questionType"];
    correctIndex: number;
    correctAnswers: number[];
    acceptedAnswers: string[];
    explanation: string;
    selectedAnswer: number | number[] | string | null;
    isCorrect: boolean;
    points: number;
    correctIndexes: number[];
  }[];
};

function toLocalDateTime(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function TeacherPortal() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [lessonEditor, setLessonEditor] = useState<{ courseId: number; lesson?: Lesson } | null>(null);
  const [grades, setGrades] = useState<Record<number, { score: string; feedback: string }>>({});
  const [assignmentQuestionIds, setAssignmentQuestionIds] = useState<Record<number, number[]>>({});
  const [assignmentSelectedQuestions, setAssignmentSelectedQuestions] = useState<Record<number, BankQuestion[]>>({});
  const [assignmentQuestionMode, setAssignmentQuestionMode] = useState<Record<number, "bank" | "custom">>({});
  const [customQuestions, setCustomQuestions] = useState<Record<number, CustomQuestionDraft[]>>({});
  const [editingAssignment, setEditingAssignment] = useState<{ courseId: number; assignment: Assignment } | null>(null);
  const [courseQuery, setCourseQuery] = useState("");
  const [submissionQuery, setSubmissionQuery] = useState("");
  const [submissionFilter, setSubmissionFilter] = useState<"all" | "ungraded" | "graded">("all");

  async function load() {
    setError("");
    try {
      const [courseResponse, submissionResponse] = await Promise.all([
        fetch("/api/teacher/courses", { cache: "no-store" }),
        fetch("/api/teacher/submissions", { cache: "no-store" }),
      ]);
      const [courseResult, submissionResult] = await Promise.all([
        courseResponse.json(),
        submissionResponse.json(),
      ]);
      if (!courseResponse.ok) throw new Error(courseResult.error ?? "Không tải được khóa học.");
      if (!submissionResponse.ok) throw new Error(submissionResult.error ?? "Không tải được bài nộp.");
      setCourses(courseResult);
      setSubmissions(submissionResult);
      setGrades(Object.fromEntries(submissionResult.map((item: Submission) => [
        item.id,
        { score: item.score === null ? "" : String(item.score), feedback: item.feedback ?? "" },
      ])));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không tải được dữ liệu.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/teacher/courses", { cache: "no-store" }),
      fetch("/api/teacher/submissions", { cache: "no-store" }),
    ])
      .then(async ([courseResponse, submissionResponse]) => {
        const [courseResult, submissionResult] = await Promise.all([
          courseResponse.json(),
          submissionResponse.json(),
        ]);
        if (!courseResponse.ok) throw new Error(courseResult.error ?? "Không tải được khóa học.");
        if (!submissionResponse.ok) throw new Error(submissionResult.error ?? "Không tải được bài nộp.");
        if (!active) return;
        setCourses(courseResult);
        setSubmissions(submissionResult);
        setGrades(Object.fromEntries(submissionResult.map((item: Submission) => [
          item.id,
          { score: item.score === null ? "" : String(item.score), feedback: item.feedback ?? "" },
        ])));
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : "Không tải được dữ liệu.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredCourses = useMemo(() => {
    const normalized = courseQuery.trim().toLowerCase();
    return courses.filter((course) => !normalized || `${course.title} ${course.description}`.toLowerCase().includes(normalized));
  }, [courses, courseQuery]);

  const filteredSubmissions = useMemo(() => {
    const normalized = submissionQuery.trim().toLowerCase();
    return submissions.filter((submission) =>
      (submissionFilter === "all" || (submissionFilter === "graded" ? submission.score !== null : submission.score === null)) &&
      (!normalized || `${submission.studentName} ${submission.studentEmail} ${submission.courseTitle} ${submission.assignmentTitle}`.toLowerCase().includes(normalized))
    );
  }, [submissions, submissionFilter, submissionQuery]);

  async function sendCourseRequest(url: string, method: "POST" | "PATCH" | "DELETE", body?: object): Promise<boolean> {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(url, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không cập nhật được nội dung.");
      setNotice("Đã lưu thay đổi.");
      await load();
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không cập nhật được nội dung.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function addContent(event: FormEvent<HTMLFormElement>, courseId: number) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const durationMinutes = Number(values.durationMinutes);
    const dueAt = typeof values.dueAt === "string" && values.dueAt ? new Date(values.dueAt).toISOString() : null;
    const questionMode = assignmentQuestionMode[courseId] ?? "bank";
    const editing = editingAssignment?.courseId === courseId ? editingAssignment.assignment : null;
    const lockedQuestions = Boolean(editing?.hasAttempts);
    const payload = {
      ...values,
      courseId,
      kind: "assignment",
      dueAt,
      durationSec: durationMinutes * 60,
      isPublished: values.isPublished === "published",
      questionIds: lockedQuestions ? undefined : editing
        ? assignmentSelectedQuestions[courseId]?.map((question) => question.id) ?? []
        : questionMode === "bank" ? (assignmentSelectedQuestions[courseId] ?? []).map((question) => question.id) : [],
      customQuestions: lockedQuestions ? undefined : editing
        ? customQuestions[courseId] ?? []
        : questionMode === "custom" ? customQuestions[courseId] ?? [] : [],
    };
    const saved = await sendCourseRequest("/api/teacher/courses", editing ? "PATCH" : "POST", editing
      ? { ...payload, id: editing.id }
      : payload);
    if (!saved) return;
    setAssignmentQuestionIds((current) => ({ ...current, [courseId]: [] }));
    setAssignmentSelectedQuestions((current) => ({ ...current, [courseId]: [] }));
    setCustomQuestions((current) => ({ ...current, [courseId]: [] }));
    if (editing) setEditingAssignment(null);
    else form.reset();
  }

  function startEditingAssignment(courseId: number, assignment: Assignment) {
    setAssignmentQuestionIds((current) => ({ ...current, [courseId]: assignment.questionIds }));
    setAssignmentSelectedQuestions((current) => ({ ...current, [courseId]: assignment.bankQuestions }));
    setCustomQuestions((current) => ({ ...current, [courseId]: assignment.customQuestions }));
    setAssignmentQuestionMode((current) => ({ ...current, [courseId]: assignment.customQuestions.length ? "custom" : "bank" }));
    setEditingAssignment({ courseId, assignment });
  }

  function addCustomQuestion(courseId: number) {
    const blank: CustomQuestionDraft = {
      content: "",
      questionType: "single_choice",
      options: ["", "", "", ""],
      correctAnswers: [0],
      acceptedAnswers: [],
      difficulty: "basic",
      explanation: "",
    };
    setCustomQuestions((current) => ({
      ...current,
      [courseId]: [...(current[courseId] ?? []), blank],
    }));
  }

  function changeQuestionType(courseId: number, index: number, questionType: CustomQuestionDraft["questionType"]) {
    const defaults: Record<CustomQuestionDraft["questionType"], Pick<CustomQuestionDraft, "options" | "correctAnswers" | "acceptedAnswers">> = {
      single_choice: { options: ["", "", "", ""], correctAnswers: [0], acceptedAnswers: [] },
      multiple_choice: { options: ["", "", "", ""], correctAnswers: [0, 1], acceptedAnswers: [] },
      true_false: { options: ["Đúng", "Sai"], correctAnswers: [0], acceptedAnswers: [] },
      short_answer: { options: [], correctAnswers: [], acceptedAnswers: [""] },
      essay: { options: [], correctAnswers: [], acceptedAnswers: [] },
    };
    updateCustomQuestion(courseId, index, { questionType, ...defaults[questionType] });
  }

  function updateCustomQuestion(
    courseId: number,
    index: number,
    update: Partial<CustomQuestionDraft>
  ) {
    setCustomQuestions((current) => ({
      ...current,
      [courseId]: (current[courseId] ?? []).map((question, itemIndex) =>
        itemIndex === index ? { ...question, ...update } : question
      ),
    }));
  }

  async function gradeSubmission(event: FormEvent<HTMLFormElement>, submissionId: number) {
    event.preventDefault();
    const values = grades[submissionId];
    if (!values) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/teacher/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: submissionId, score: Number(values.score), feedback: values.feedback }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không chấm được bài.");
      setNotice("Đã lưu điểm và nhận xét.");
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không chấm được bài.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="portal-content mx-auto max-w-7xl">
      <header className="portal-page-heading">
        <p className="text-xs font-bold tracking-[0.16em] text-cyan-200 uppercase">Cổng giáo viên</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">Khóa học & bài tập</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Tạo nội dung giảng dạy, xem bài học sinh nộp và nhập điểm.</p>
      </header>
      {error && <p role="alert" className="portal-message-error mt-5">{error}</p>}
      {notice && <p role="status" className="portal-message-success mt-4">{notice}</p>}

      <form onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const values = Object.fromEntries(new FormData(form));
        void sendCourseRequest("/api/teacher/courses", "POST", { ...values, kind: "course" }).then((saved) => {
          if (saved) form.reset();
        });
      }} className="portal-panel mt-6 grid gap-3 p-4 sm:p-5 md:grid-cols-[1fr_2fr_auto]">
        <div className="md:col-span-3">
          <h3 className="text-base font-black text-white">Tạo khóa học</h3>
          <p className="mt-1 text-xs text-slate-400">Bắt đầu bằng tên và mô tả khóa học.</p>
        </div>
        <input name="title" required minLength={2} maxLength={160} placeholder="Tên khóa học" className="portal-control h-11 rounded-xl px-3 text-sm" />
        <input name="description" maxLength={5000} placeholder="Mô tả khóa học" className="portal-control h-11 rounded-xl px-3 text-sm" />
        <button disabled={busy} className="portal-primary-button">Tạo khóa học</button>
      </form>

      <section className="mt-8">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="text-xl font-black text-white">Khóa học</h3>
          <p className="mt-1 text-xs text-slate-400">{loading ? "Đang tải dữ liệu" : `${filteredCourses.length} / ${courses.length} khóa học`}</p>
        </div>
      </div>
      <label className="portal-panel mb-4 block p-3">
        <span className="sr-only">Tìm khóa học</span>
        <input value={courseQuery} onChange={(event) => setCourseQuery(event.target.value)} placeholder="Tìm khóa học theo tên hoặc mô tả" className="portal-control h-11 w-full rounded-lg px-4 text-sm" />
      </label>
      {loading ? <div className="portal-panel p-5"><span className="portal-loading-line block max-w-48">Đang tải khóa học...</span></div> : (
        <div className="mt-6 space-y-5">
          {filteredCourses.map((course) => (
            <section key={course.id} className="portal-panel p-4 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><h2 className="text-xl font-black text-white">{course.title}</h2><p className="mt-1 text-sm text-slate-400">{course.description || "Chưa có mô tả"}</p></div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => {
                    const title = window.prompt("Tên khóa học", course.title);
                    if (title === null) return;
                    const description = window.prompt("Mô tả khóa học", course.description);
                    if (description !== null) void sendCourseRequest("/api/teacher/courses", "PATCH", { kind: "course", id: course.id, title, description });
                  }} className="portal-secondary-button rounded-lg px-3 text-xs">Sửa</button>
                  <button type="button" onClick={() => {
                    if (window.confirm("Xóa khóa học cùng toàn bộ bài học, bài tập và bài nộp liên quan?")) void sendCourseRequest(`/api/teacher/courses?kind=course&id=${course.id}`, "DELETE");
                  }} className="portal-danger-button rounded-lg px-3 text-xs">Xóa</button>
                </div>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="portal-subpanel rounded-xl p-3">
                  <p className="text-xs text-slate-500">Học sinh đã tham gia</p>
                  <p className="mt-1 text-lg font-black text-white">{course.enrolledCount}</p>
                </div>
                <div className="portal-subpanel rounded-xl p-3">
                  <p className="text-xs text-slate-500">Tỷ lệ bài tập đã nộp</p>
                  <p className="mt-1 text-lg font-black text-cyan-200">{course.completionPercent}%</p>
                </div>
              </div>
              <div className="mt-5 grid gap-5 xl:grid-cols-2">
                <div>
                  <h3 className="font-bold text-white">Bài học ({course.lessons.length})</h3>
                  <div className="mt-2 space-y-2">
                    {course.lessons.map((lesson) => <article key={lesson.id} className="portal-subpanel flex items-center justify-between gap-2 rounded-xl p-3">
                      <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="truncate text-sm font-semibold text-slate-200">{lesson.title}</p><span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${lesson.isPublished ? "border-emerald-500/30 text-emerald-700" : "border-amber-500/30 text-amber-800"}`}>{lesson.isPublished ? "Đã xuất bản" : "Bản nháp"}</span></div><p className="mt-1 line-clamp-2 text-xs text-slate-500">{lesson.description || getLessonContentPreview(lesson.content) || "Chưa có mô tả"}</p><p className="mt-1 text-[11px] text-slate-600">{lesson.questionIds.length} câu hỏi đính kèm</p></div>
                      <div className="flex shrink-0 gap-2">
                        <button type="button" onClick={() => setLessonEditor({ courseId: course.id, lesson })} className="portal-text-button text-xs text-cyan-200">Sửa</button>
                        <button type="button" onClick={() => {
                          if (window.confirm("Xóa bài học này?")) void sendCourseRequest(`/api/teacher/courses?kind=lesson&id=${lesson.id}`, "DELETE");
                        }} className="portal-text-button text-xs text-rose-200">Xóa</button>
                      </div>
                    </article>)}
                  </div>
                  <button type="button" onClick={() => setLessonEditor({ courseId: course.id })} className="portal-add-button mt-3 w-full rounded-xl border border-dashed px-3 py-3 text-left text-xs font-bold text-cyan-100">+ Thêm bài học mới</button>
                </div>
                <div>
                  <h3 className="font-bold text-white">Bài tập ({course.assignments.length})</h3>
                  <div className="mt-2 space-y-2">
                    {course.assignments.map((assignment) => <article key={assignment.id} className="portal-subpanel flex items-center justify-between gap-2 rounded-xl p-3">
                      <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="truncate text-sm font-semibold text-slate-200">{assignment.title}</p><span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${assignment.isPublished ? "border-emerald-500/30 text-emerald-700" : "border-amber-500/30 text-amber-800"}`}>{assignment.isPublished ? "Đã xuất bản" : "Bản nháp"}</span>{assignment.hasAttempts && <span className="text-[10px] font-semibold text-slate-500">Đã có lượt làm</span>}</div><p className="mt-1 line-clamp-2 text-xs text-slate-500">{assignment.description || "Chưa có mô tả"}</p></div>
                      <div className="flex shrink-0 gap-2">
                        <button type="button" onClick={() => startEditingAssignment(course.id, assignment)} className="portal-text-button text-xs text-cyan-200">Sửa</button>
                        <button type="button" onClick={() => {
                          if (window.confirm("Xóa bài tập và bài nộp liên quan?")) void sendCourseRequest(`/api/teacher/courses?kind=assignment&id=${assignment.id}`, "DELETE");
                        }} className="portal-text-button text-xs text-rose-200">Xóa</button>
                      </div>
                    </article>)}
                  </div>
                  {(!editingAssignment || editingAssignment.courseId === course.id) && <form key={editingAssignment?.courseId === course.id ? `edit-${editingAssignment.assignment.id}` : `create-${course.id}`} onSubmit={(event) => void addContent(event, course.id)} className={`mt-3 space-y-3 rounded-xl border p-4 ${editingAssignment?.courseId === course.id ? "border-amber-300/35 bg-amber-300/[0.035]" : "border-white/10 bg-white/[0.02]"}`}>
                    {editingAssignment?.courseId === course.id && <div className="flex items-center justify-between gap-3 rounded-lg border border-amber-300/15 bg-amber-300/[0.06] px-3 py-2">
                      <p className="text-xs font-bold text-amber-100">Đang chỉnh sửa: {editingAssignment.assignment.title}</p>
                      <button type="button" onClick={() => setEditingAssignment(null)} className="text-xs font-bold text-slate-300 hover:text-white">Hủy</button>
                    </div>}
                    <input name="title" required minLength={2} maxLength={160} defaultValue={editingAssignment?.courseId === course.id ? editingAssignment.assignment.title : ""} placeholder="Tên bài tập mới" className="h-10 w-full rounded-lg border border-white/10 bg-ink-950 px-3 text-sm text-white" />
                    <textarea name="description" maxLength={5000} rows={2} defaultValue={editingAssignment?.courseId === course.id ? editingAssignment.assignment.description : ""} placeholder="Mô tả yêu cầu" className="w-full rounded-lg border border-white/10 bg-ink-950 p-3 text-sm text-white" />
                    <label className="block text-xs font-bold text-slate-300">Môn học
                      <select name="subjectId" defaultValue={editingAssignment?.courseId === course.id ? editingAssignment.assignment.subjectId : "tin-hoc"} className="mt-1 h-10 w-full rounded-lg border border-white/10 bg-ink-950 px-3 text-sm text-white">
                        {ASSIGNMENT_SUBJECTS.map((subject) => <option key={subject.id} value={subject.id}>{subject.label}</option>)}
                      </select>
                    </label>
                    <label className="block text-xs font-bold text-slate-300">Phân loại bài tập (không bắt buộc)
                      <select name="skillId" defaultValue={editingAssignment?.courseId === course.id ? getAssignmentSkillOptionId(editingAssignment.assignment.skillId) : ""} className="mt-1 h-10 w-full rounded-lg border border-white/10 bg-ink-950 px-3 text-sm text-white">
                        <option value="">Chung / không gắn phân loại</option>
                        {ASSIGNMENT_SKILL_OPTIONS.map((skill) => <option key={skill.id} value={skill.id}>{skill.label}</option>)}
                      </select>
                    </label>
                    <label className="block text-xs font-bold text-slate-300">Nhóm bài tập
                      <select name="category" defaultValue={editingAssignment?.courseId === course.id ? editingAssignment.assignment.category : "chapter"} className="mt-1 h-10 w-full rounded-lg border border-white/10 bg-ink-950 px-3 text-sm text-white">
                        <option value="chapter">Luyện tập theo chương</option>
                        <option value="comprehensive">Bài tập tổng hợp</option>
                      </select>
                    </label>
                    <label className="block text-xs font-bold text-slate-300">Hiển thị đáp án và lời giải
                      <select name="solutionDisplay" defaultValue={editingAssignment?.courseId === course.id ? editingAssignment.assignment.solutionDisplay : "after_submit"} className="mt-1 h-10 w-full rounded-lg border border-white/10 bg-ink-950 px-3 text-sm text-white">
                        <option value="after_submit">Sau khi nộp bài</option>
                        <option value="immediate">Ngay sau khi trả lời (luyện tập)</option>
                      </select>
                    </label>
                    <label className="block text-xs font-bold text-slate-300">Trạng thái bài tập
                      <select name="isPublished" defaultValue={editingAssignment?.courseId === course.id && editingAssignment.assignment.isPublished ? "published" : "draft"} className="mt-1 h-10 w-full rounded-lg border border-white/10 bg-ink-950 px-3 text-sm text-white">
                        <option value="draft" disabled={editingAssignment?.courseId === course.id && editingAssignment.assignment.hasAttempts}>Lưu nháp</option>
                        <option value="published">Xuất bản</option>
                      </select>
                    </label>
                    <label className="block text-xs font-bold text-slate-300">Hạn nộp (không bắt buộc)
                      <input name="dueAt" type="datetime-local" defaultValue={editingAssignment?.courseId === course.id ? toLocalDateTime(editingAssignment.assignment.dueAt) : ""} className="mt-1 h-10 w-full rounded-lg border border-white/10 bg-ink-950 px-3 text-sm text-white" />
                    </label>
                    <label className="block text-xs font-bold text-slate-300">Thời gian làm bài (phút)
                      <input name="durationMinutes" required type="number" min={0} max={120} defaultValue={editingAssignment?.courseId === course.id ? Math.round(editingAssignment.assignment.durationSec / 60) : 30} className="mt-1 h-10 w-full rounded-lg border border-white/10 bg-ink-950 px-3 text-sm text-white" />
                      <span className="mt-1 block font-normal text-slate-500">Nhập 0 nếu bài tự luận không giới hạn thời gian; hạn nộp vẫn được áp dụng.</span>
                    </label>
                    {editingAssignment?.courseId === course.id && editingAssignment.assignment.hasAttempts ? <div className="rounded-xl border border-amber-500/30 bg-amber-100/40 p-3">
                      <p className="text-xs font-bold text-amber-900">Câu hỏi được khóa vì đã có học sinh bắt đầu bài tập.</p>
                      <p className="mt-1 text-xs text-amber-900/80">Bạn vẫn có thể sửa thông tin; không thể chuyển bài tập về nháp. Hãy tạo bài tập mới nếu cần đổi câu hỏi.</p>
                    </div> : <div role="tablist" aria-label="Phương thức chọn câu hỏi" className="grid grid-cols-2 gap-2">
                      <button type="button" role="tab" aria-selected={(assignmentQuestionMode[course.id] ?? "bank") === "bank"} onClick={() => setAssignmentQuestionMode((current) => ({ ...current, [course.id]: "bank" }))} className={`rounded-lg px-3 py-2 text-xs font-bold ${(assignmentQuestionMode[course.id] ?? "bank") === "bank" ? "bg-cyan-300 text-ink-950" : "border border-white/10 text-slate-300"}`}>Tab 1 · Chọn từ kho</button>
                      <button type="button" role="tab" aria-selected={assignmentQuestionMode[course.id] === "custom"} onClick={() => setAssignmentQuestionMode((current) => ({ ...current, [course.id]: "custom" }))} className={`rounded-lg px-3 py-2 text-xs font-bold ${assignmentQuestionMode[course.id] === "custom" ? "bg-violet-300 text-ink-950" : "border border-white/10 text-slate-300"}`}>Tab 2 · Tự soạn</button>
                    </div>
                    }
                    {(editingAssignment?.courseId === course.id && editingAssignment.assignment.hasAttempts) ? null : (assignmentQuestionMode[course.id] ?? "bank") === "bank" ? (
                      <QuestionBankPicker
                        selectedQuestions={assignmentSelectedQuestions[course.id] ?? []}
                        selectedIds={assignmentQuestionIds[course.id] ?? []}
                        onChange={(questions) => {
                          setAssignmentSelectedQuestions((current) => ({ ...current, [course.id]: questions }));
                          setAssignmentQuestionIds((current) => ({ ...current, [course.id]: questions.map((question) => question.id) }));
                        }}
                      />
                    ) : <div className="space-y-3 rounded-xl border border-white/8 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-black text-violet-200">Tự soạn câu hỏi</p>
                        <button type="button" onClick={() => addCustomQuestion(course.id)} className="rounded-lg border border-violet-300/20 px-3 py-1.5 text-xs font-bold text-violet-200">Thêm câu hỏi mới</button>
                      </div>
                      {(customQuestions[course.id] ?? []).map((question, index) => (
                        <fieldset key={index} className="space-y-2 rounded-xl bg-black/20 p-3">
                          <legend className="px-1 text-xs font-bold text-slate-300">Câu tự soạn {index + 1}</legend>
                          <label className="block text-[11px] font-bold text-slate-400">Loại câu hỏi
                            <select value={question.questionType} onChange={(event) => changeQuestionType(course.id, index, event.target.value as CustomQuestionDraft["questionType"])} className="mt-1 h-9 w-full rounded-lg border border-white/10 bg-ink-950 px-2 text-xs text-white">
                              <option value="single_choice">Trắc nghiệm một đáp án</option>
                              <option value="multiple_choice">Trắc nghiệm nhiều đáp án</option>
                              <option value="true_false">Đúng / Sai</option>
                              <option value="short_answer">Điền đáp án ngắn</option>
                              <option value="essay">Tự luận (giáo viên chấm)</option>
                            </select>
                          </label>
                          <textarea required minLength={3} maxLength={2000} value={question.content} onChange={(event) => updateCustomQuestion(course.id, index, { content: event.target.value })} rows={2} placeholder="Nội dung câu hỏi" className="w-full rounded-lg border border-white/10 bg-ink-950 p-2.5 text-sm text-white" />
                          <label className="block text-[11px] font-bold text-slate-400">Độ khó
                            <select value={question.difficulty} onChange={(event) => updateCustomQuestion(course.id, index, { difficulty: event.target.value as "basic" | "advanced" })} className="mt-1 h-9 w-full rounded-lg border border-white/10 bg-ink-950 px-2 text-xs text-white">
                              <option value="basic">Cơ bản</option>
                              <option value="advanced">Nâng cao</option>
                            </select>
                          </label>
                          {question.questionType === "essay" ? (
                            <p className="rounded-lg border border-violet-300/15 bg-violet-300/[0.04] p-3 text-xs leading-relaxed text-violet-100">
                              Học sinh sẽ nhập câu trả lời dài; câu này không có đáp án tự động và sẽ chờ giáo viên chấm.
                            </p>
                          ) : question.questionType === "short_answer" ? (
                            <label className="block text-[11px] font-bold text-slate-400">Đáp án được chấp nhận (mỗi dòng một đáp án)
                              <textarea required value={question.acceptedAnswers.join("\n")} onChange={(event) => updateCustomQuestion(course.id, index, { acceptedAnswers: event.target.value.split(/\r?\n/).slice(0, 20) })} rows={3} placeholder={"Ví dụ:\nCPU\nbộ xử lý trung tâm"} className="mt-1 w-full rounded-lg border border-white/10 bg-ink-950 p-2.5 text-xs text-white" />
                              <span className="mt-1 block font-normal text-slate-500">So sánh không phân biệt chữ hoa/thường và chuẩn hóa khoảng trắng.</span>
                            </label>
                          ) : question.options.map((option, optionIndex) => (
                            <div key={optionIndex} className="flex items-center gap-2">
                              <input
                                type={question.questionType === "multiple_choice" ? "checkbox" : "radio"}
                                name={`correct-${course.id}-${index}`}
                                checked={question.correctAnswers.includes(optionIndex)}
                                onChange={(event) => {
                                  if (question.questionType === "multiple_choice") {
                                    const correctAnswers = event.target.checked
                                      ? [...question.correctAnswers, optionIndex]
                                      : question.correctAnswers.filter((answer) => answer !== optionIndex);
                                    updateCustomQuestion(course.id, index, { correctAnswers });
                                  } else {
                                    updateCustomQuestion(course.id, index, { correctAnswers: [optionIndex] });
                                  }
                                }}
                                aria-label={`Đặt phương án ${String.fromCharCode(65 + optionIndex)} làm đáp án đúng`}
                                className="accent-cyan-300"
                              />
                              <input
                                required
                                maxLength={500}
                                readOnly={question.questionType === "true_false"}
                                value={option}
                                onChange={(event) => {
                                  const options = [...question.options];
                                  options[optionIndex] = event.target.value;
                                  updateCustomQuestion(course.id, index, { options });
                                }}
                                placeholder={`Đáp án ${String.fromCharCode(65 + optionIndex)}`}
                                className="h-9 min-w-0 flex-1 rounded-lg border border-white/10 bg-ink-950 px-2.5 text-xs text-white read-only:opacity-70"
                              />
                            </div>
                          ))}
                          <textarea maxLength={2000} value={question.explanation} onChange={(event) => updateCustomQuestion(course.id, index, { explanation: event.target.value })} rows={2} placeholder="Giải thích đáp án" className="w-full rounded-lg border border-white/10 bg-ink-950 p-2.5 text-xs text-white" />
                          <button type="button" onClick={() => setCustomQuestions((current) => ({ ...current, [course.id]: (current[course.id] ?? []).filter((_, itemIndex) => itemIndex !== index) }))} className="text-xs font-bold text-rose-200">Xóa câu này</button>
                        </fieldset>
                      ))}
                    </div>}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button disabled={busy} className="flex-1 rounded-lg bg-cyan-300 px-4 py-2.5 text-sm font-black text-ink-950 disabled:opacity-50">{editingAssignment?.courseId === course.id ? "Lưu thay đổi" : "Thêm bài tập"}</button>
                      {editingAssignment?.courseId === course.id && <button type="button" disabled={busy} onClick={() => setEditingAssignment(null)} className="rounded-lg border border-white/15 px-4 py-2.5 text-sm font-bold text-slate-200">Hủy</button>}
                    </div>
                  </form>}
                </div>
              </div>
              <div className="mt-5 border-t border-white/8 pt-4">
                <h3 className="font-bold text-white">Danh sách học sinh</h3>
                <p className="mt-2 text-xs text-slate-500 sm:hidden">Cuộn ngang để xem đầy đủ thông tin học sinh.</p>
                <div className="portal-table-scroll mt-2 hidden sm:block">
                  <table className="portal-table w-full min-w-[900px] text-left text-xs">
                    <thead className="bg-white/5 text-[10px] uppercase tracking-wide text-slate-400">
                      <tr>
                        <th className="p-3">Tên hiển thị / Email</th>
                        <th className="p-3">Trường</th>
                        <th className="p-3">Lớp</th>
                        <th className="p-3">Lần đăng nhập gần nhất</th>
                        <th className="p-3">Số lần đăng nhập</th>
                        <th className="p-3">Ngày tạo tài khoản</th>
                        <th className="p-3">Trạng thái</th>
                        <th className="p-3">Quản lý</th>
                      </tr>
                    </thead>
                    <tbody>
                      {course.enrolledStudents.map((student) => {
                        const lastSeen = new Date(student.lastLoginAt);
                        const online = Date.now() - lastSeen.getTime() < 15 * 60 * 1000;
                        return (
                          <tr key={student.id} className="text-slate-300">
                            <td className="p-3"><p className="font-bold text-white">{student.name}</p><p className="mt-1 text-slate-500">{student.email}</p></td>
                            <td className="p-3">{student.schoolName || "—"}</td>
                            <td className="p-3">{student.className || "—"}</td>
                            <td className="whitespace-nowrap p-3">{lastSeen.toLocaleString("vi-VN")}</td>
                            <td className="p-3">{student.loginCount} lần</td>
                            <td className="whitespace-nowrap p-3">{new Date(student.createdAt).toLocaleDateString("vi-VN")}</td>
                            <td className={`p-3 font-bold ${!student.isActive ? "text-rose-300" : online ? "text-emerald-300" : "text-slate-500"}`}>{!student.isActive ? "Đã khóa" : online ? "Đang hoạt động" : "Offline"}</td>
                            <td className="p-3">
                              <button type="button" aria-label={`Xóa ${student.email} khỏi khóa học`} onClick={() => {
                                if (window.confirm(`Xóa ${student.name} khỏi khóa học?`)) {
                                  void sendCourseRequest(`/api/teacher/courses?kind=enrollment&id=${student.id}`, "DELETE");
                                }
                              }} className="portal-danger-button rounded-lg px-2.5 py-1.5">Bỏ khỏi lớp</button>
                            </td>
                          </tr>
                        );
                      })}
                      {course.enrolledStudents.length === 0 && <tr><td colSpan={8} className="p-5 text-center text-slate-500">Chưa có học sinh tham gia.</td></tr>}
                    </tbody>
                  </table>
                </div>
                <div className="mt-2 space-y-2 sm:hidden">
                  {course.enrolledStudents.map((student) => {
                    const lastSeen = new Date(student.lastLoginAt);
                    const online = Date.now() - lastSeen.getTime() < 15 * 60 * 1000;
                    return <article key={student.id} className="portal-subpanel rounded-xl p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0"><p className="break-words text-sm font-bold text-white">{student.name}</p><p className="mt-1 break-all text-xs text-slate-500">{student.email}</p></div>
                        <button type="button" aria-label={`Xóa ${student.email} khỏi khóa học`} onClick={() => {
                          if (window.confirm(`Xóa ${student.name} khỏi khóa học?`)) void sendCourseRequest(`/api/teacher/courses?kind=enrollment&id=${student.id}`, "DELETE");
                        }} className="portal-danger-button shrink-0 px-2.5 py-1.5 text-xs">Bỏ khỏi lớp</button>
                      </div>
                      <p className="mt-3 text-xs text-slate-500">{student.schoolName || "Chưa có trường"} · {student.className || "Chưa có lớp"}</p>
                      <p className="mt-1 text-xs text-slate-500">Đăng nhập lần cuối: {lastSeen.toLocaleString("vi-VN")}</p>
                      <p className={`mt-1 text-xs font-bold ${!student.isActive ? "text-rose-700" : online ? "text-emerald-700" : "text-slate-500"}`}>{!student.isActive ? "Đã khóa" : online ? "Đang hoạt động" : "Offline"} · {student.loginCount} lần đăng nhập</p>
                    </article>;
                  })}
                  {course.enrolledStudents.length === 0 && <p className="portal-empty-state">Chưa có học sinh tham gia.</p>}
                </div>
                <form onSubmit={(event) => {
                  event.preventDefault();
                  const form = event.currentTarget;
                  const data = Object.fromEntries(new FormData(form));
                  void sendCourseRequest("/api/teacher/courses", "POST", { ...data, courseId: course.id, kind: "enrollment" }).then((saved) => {
                    if (saved) form.reset();
                  });
                }} className="mt-3 flex max-w-lg flex-col gap-2 sm:flex-row">
                  <input name="email" required type="email" placeholder="Email tài khoản học sinh" className="portal-control h-10 min-w-0 flex-1 rounded-lg px-3 text-sm" />
                  <button disabled={busy} className="portal-secondary-button">Thêm học sinh</button>
                </form>
              </div>
            </section>
          ))}
          {filteredCourses.length === 0 && <p className="portal-empty-state">{courses.length === 0 ? "Bạn chưa tạo khóa học nào." : "Không tìm thấy khóa học phù hợp."}</p>}
        </div>
      )}
      </section>

      <section className="mt-10">
        <div className="mb-3">
          <h2 className="text-2xl font-black text-white">Bài học sinh đã nộp</h2>
          <p className="mt-1 text-xs text-slate-400">{loading ? "Đang tải dữ liệu" : `${filteredSubmissions.length} / ${submissions.length} bài nộp`}</p>
        </div>
        <div className="portal-panel grid gap-3 p-3 sm:grid-cols-[1fr_auto]">
          <input value={submissionQuery} onChange={(event) => setSubmissionQuery(event.target.value)} placeholder="Tìm học sinh, khóa học hoặc bài tập" aria-label="Tìm bài nộp" className="portal-control h-11 min-w-0 rounded-lg px-4 text-sm" />
          <select aria-label="Lọc trạng thái chấm" value={submissionFilter} onChange={(event) => setSubmissionFilter(event.target.value as typeof submissionFilter)} className="portal-control h-11 rounded-lg px-3 text-sm">
            <option value="all">Tất cả bài nộp</option>
            <option value="ungraded">Chưa chấm</option>
            <option value="graded">Đã chấm</option>
          </select>
        </div>
        <div className="mt-4 space-y-4">
          {filteredSubmissions.map((submission) => {
            const grade = grades[submission.id] ?? { score: "", feedback: "" };
            return <article key={submission.id} className="portal-panel p-4 sm:p-5">
              <p className="flex flex-wrap items-center gap-2 text-xs font-bold text-cyan-200">
                {submission.courseTitle} · {submission.assignmentTitle}
                <span className={`rounded-full border px-2 py-0.5 text-[10px] ${submission.score === null ? "border-amber-300/25 bg-amber-300/10 text-amber-100" : "border-emerald-300/25 bg-emerald-300/10 text-emerald-100"}`}>
                  {submission.score === null ? "Chờ chấm" : "Đã chấm"}
                </span>
              </p>
              <p className="mt-2 font-bold text-white">{submission.studentName} <span className="font-normal text-slate-500">· {submission.studentEmail}</span></p>
              {submission.submittedAt && <p className="mt-1 text-xs text-slate-500">Nộp lúc {new Date(submission.submittedAt).toLocaleString("vi-VN")}</p>}
              {submission.reviewQuestions.length > 0 ? <details className="mt-3 rounded-xl bg-black/20 p-4">
                <summary className="cursor-pointer text-sm font-bold text-cyan-100">Xem đáp án từng câu ({submission.reviewQuestions.filter((question) => question.isCorrect).length}/{submission.reviewQuestions.length} đúng)</summary>
                <div className="mt-4 space-y-4">
                  {submission.reviewQuestions.map((question, index) => <div key={question.id} className="border-t border-white/8 pt-3">
                    <p className="text-sm font-bold text-white">Câu {index + 1}. {question.content}</p>
                    <p className={`mt-2 whitespace-pre-wrap break-words text-xs ${question.questionType === "essay" ? "rounded-lg bg-white/[0.03] p-3 text-slate-200" : question.isCorrect ? "text-emerald-200" : question.points > 0 ? "text-amber-200" : "text-rose-200"}`}>
                      {question.questionType === "essay" ? "Bài tự luận" : "Học sinh trả lời"}: {Array.isArray(question.selectedAnswer)
                        ? question.selectedAnswer.length ? question.selectedAnswer.map((answer) => `${String.fromCharCode(65 + answer)}. ${question.options[answer]}`).join(" · ") : "Bỏ trống"
                        : typeof question.selectedAnswer === "number"
                          ? `${String.fromCharCode(65 + question.selectedAnswer)}. ${question.options[question.selectedAnswer]}`
                          : question.selectedAnswer || "Bỏ trống"}
                      {question.questionType !== "essay" && <>{" · "}{Math.round(question.points * 100)}% điểm</>}
                    </p>
                    {question.questionType !== "essay" && !question.isCorrect && <p className="mt-1 text-xs text-cyan-100">Đáp án đúng: {question.questionType === "short_answer"
                      ? question.acceptedAnswers.join(" / ")
                      : question.correctIndexes.map((answer) => `${String.fromCharCode(65 + answer)}. ${question.options[answer]}`).join(" · ")}</p>}
                    {question.explanation && <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-slate-400">{question.explanation}</p>}
                  </div>)}
                </div>
              </details> : <p className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-black/20 p-4 text-sm text-slate-300">{submission.content}</p>}
              <form onSubmit={(event) => void gradeSubmission(event, submission.id)} className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input required type="number" min={0} max={100} value={grade.score} onChange={(event) => setGrades((current) => ({ ...current, [submission.id]: { ...grade, score: event.target.value } }))} placeholder="Điểm 0–100" className="portal-control h-10 w-full rounded-lg px-3 text-sm sm:w-32" />
                <input maxLength={2000} value={grade.feedback} onChange={(event) => setGrades((current) => ({ ...current, [submission.id]: { ...grade, feedback: event.target.value } }))} placeholder="Nhận xét" className="portal-control h-10 flex-1 rounded-lg px-3 text-sm" />
                <button disabled={busy} className="portal-primary-button">Lưu điểm</button>
              </form>
            </article>;
          })}
          {loading && <div className="portal-panel p-5"><span className="portal-loading-line block max-w-48">Đang tải bài nộp...</span></div>}
          {!loading && filteredSubmissions.length === 0 && <p className="portal-empty-state">{submissions.length === 0 ? "Chưa có bài nộp nào." : "Không có bài nộp phù hợp bộ lọc."}</p>}
        </div>
      </section>
      {lessonEditor && <TeacherLessonEditor
        key={`${lessonEditor.courseId}-${lessonEditor.lesson?.id ?? "new"}`}
        courseId={lessonEditor.courseId}
        lesson={lessonEditor.lesson}
        onClose={() => setLessonEditor(null)}
        onSaved={async () => {
          await load();
          setNotice(lessonEditor.lesson ? "Đã cập nhật bài học." : "Đã tạo bài học.");
        }}
      />}
    </div>
  );
}

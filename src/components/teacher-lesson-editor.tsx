"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { LessonRichTextEditor } from "@/components/lesson-rich-text";
import { QuestionBankPicker, type BankQuestion } from "@/components/question-bank-picker";

export type TeacherLesson = {
  id: number;
  title: string;
  description: string;
  content: string;
  isPublished: boolean;
  sortOrder: number;
  questionIds: number[];
};

export function TeacherLessonEditor({
  courseId,
  lesson,
  onClose,
  onSaved,
}: {
  courseId: number;
  lesson?: TeacherLesson;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [title, setTitle] = useState(lesson?.title ?? "");
  const [description, setDescription] = useState(lesson?.description ?? "");
  const [content, setContent] = useState(lesson?.content ?? "");
  const [isPublished, setIsPublished] = useState(lesson?.isPublished ?? false);
  const [questionIds, setQuestionIds] = useState(lesson?.questionIds ?? []);
  const [selectedQuestions, setSelectedQuestions] = useState<BankQuestion[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const portalRoot = typeof document === "undefined" ? null : document.body;

  useEffect(() => {
    if (!lesson?.questionIds.length) return;
    const controller = new AbortController();
    fetch(`/api/teacher/question-bank?ids=${lesson.questionIds.join(",")}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const result: { items?: BankQuestion[]; error?: string } = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Không tải được câu hỏi đã đính kèm.");
        if (!controller.signal.aborted) setSelectedQuestions(result.items ?? []);
      })
      .catch((caught: unknown) => {
        if (!controller.signal.aborted) {
          setError(caught instanceof Error ? caught.message : "Không tải được câu hỏi đã đính kèm.");
        }
      });
    return () => controller.abort();
  }, [lesson]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (content.trim().length < 1) {
      setError("Hãy nhập nội dung lý thuyết.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/teacher/courses", {
        method: lesson ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "lesson",
          courseId,
          id: lesson?.id,
          title,
          description,
          content,
          isPublished,
          questionIds,
        }),
      });
      const result: { error?: string } = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không lưu được bài học.");
      await onSaved();
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không lưu được bài học.");
    } finally {
      setBusy(false);
    }
  }

  if (!portalRoot) return null;

  return createPortal(
    <div className="portal-dialog-backdrop fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-2 sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onClose(); }}>
      <div className="portal-root contents">
      <section role="dialog" aria-modal="true" aria-labelledby="lesson-editor-title" className="portal-editor-dialog flex max-h-[96svh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-2xl sm:max-h-[94svh]">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:gap-4 sm:px-7 sm:py-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-200">{lesson ? "Chỉnh sửa bài học" : "Tạo bài học mới"}</p>
            <h2 id="lesson-editor-title" className="mt-1 truncate text-lg font-black text-white sm:text-xl">{lesson ? lesson.title : "Soạn bài học"}</h2>
          </div>
          <button type="button" disabled={busy} onClick={onClose} aria-label="Đóng trình soạn bài học" className="portal-icon-button shrink-0"><X className="h-5 w-5" /></button>
        </header>
        <form onSubmit={(event) => void save(event)} className="flex min-h-0 flex-1 flex-col">
          <div
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-7"
            data-lenis-prevent
            tabIndex={0}
          >
          {error && <p role="alert" className="portal-message-error mb-4">{error}</p>}
          <section className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4 sm:p-5">
          <h3 className="mb-4 text-sm font-black text-white">Thông tin bài học</h3>
          <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
            <label className="text-xs font-bold text-slate-300">Tên bài học
              <input required minLength={2} maxLength={160} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Ví dụ: Cơ sở dữ liệu và SQL" className="portal-control mt-1 h-11 w-full rounded-lg px-3 text-sm" />
            </label>
            <div className="rounded-xl border border-white/[0.08] bg-slate-950/50 p-3">
              <p className="text-xs text-slate-500">Trạng thái</p>
              <p className="mt-1 text-sm font-bold text-emerald-200">Hiển thị sau khi lưu</p>
            </div>
            <label className="text-xs font-bold text-slate-300 sm:col-span-2">Mô tả ngắn
              <textarea maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} rows={2} placeholder="Giới thiệu ngắn về nội dung bài học" className="portal-control mt-1 w-full rounded-lg p-3 text-sm" />
            </label>
            <label className="text-xs font-bold text-slate-300 sm:col-span-2">Trạng thái nội dung
              <select value={isPublished ? "published" : "draft"} onChange={(event) => setIsPublished(event.target.value === "published")} className="portal-control mt-1 h-10 w-full rounded-lg px-3 text-sm">
                <option value="draft">Lưu nháp — chỉ giáo viên xem</option>
                <option value="published">Xuất bản — học sinh trong khóa học có thể xem</option>
              </select>
            </label>
          </div>
          </section>

          <section className="mt-5 rounded-xl border border-white/[0.08] bg-white/[0.025] p-4 sm:p-5">
            <h3 className="mb-3 text-sm font-black text-white">1. Nội dung lý thuyết</h3>
            <LessonRichTextEditor
              content={content}
              onChange={setContent}
              availableQuestions={selectedQuestions}
            />
            <p className="mt-2 text-xs text-slate-500">Đặt con trỏ trong phần nội dung, chọn câu đã đính kèm rồi chèn vào sau phần đó. Có thể kéo khối để đổi vị trí; chọn khối và nhấn Delete để gỡ.</p>
          </section>

          <section className="mt-5 rounded-xl border border-white/[0.08] bg-white/[0.025] p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-white">2. Câu hỏi đính kèm</h3>
              <span className="text-xs text-slate-400">Đã chọn {questionIds.length} câu hỏi</span>
            </div>
            <QuestionBankPicker
              selectedIds={questionIds}
              selectedQuestions={selectedQuestions}
              onChange={(questions) => {
                setSelectedQuestions(questions);
                setQuestionIds(questions.map((question) => question.id));
              }}
            />
          </section>
          </div>
          <footer className="portal-editor-footer flex shrink-0 flex-col-reverse gap-2 border-t border-white/10 px-4 py-3 sm:flex-row sm:justify-end sm:px-7 sm:py-4">
            <button type="button" disabled={busy} onClick={onClose} className="portal-secondary-button w-full sm:w-auto">Hủy</button>
            <button type="submit" disabled={busy} className="portal-primary-button w-full sm:w-auto">{busy ? "Đang lưu..." : lesson ? "Lưu thay đổi" : "Tạo bài học"}</button>
          </footer>
        </form>
      </section>
      </div>
    </div>,
    portalRoot,
  );
}

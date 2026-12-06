"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { BookOpen, X } from "lucide-react";
import { PortalButton, PortalIconButton } from "@/components/portal-primitives";
import type { TeacherCourse } from "./types";

export function TeacherCourseEditorDialog({
  course,
  busy,
  error,
  onClose,
  onSave,
}: {
  course: TeacherCourse | null;
  busy: boolean;
  error: string;
  onClose: () => void;
  onSave: (method: "POST" | "PATCH", body: Record<string, unknown>) => Promise<boolean>;
}) {
  const [title, setTitle] = useState(course?.title ?? "");
  const [description, setDescription] = useState(course?.description ?? "");
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [busy, onClose]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const saved = await onSave(course ? "PATCH" : "POST", {
      kind: "course",
      ...(course ? { id: course.id } : {}),
      title,
      description,
    });
    if (saved) onClose();
  }

  return (
    <div
      className="portal-dialog-backdrop fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <section role="dialog" aria-modal="true" aria-labelledby="teacher-course-dialog-title" className="portal-editor-dialog w-full max-w-xl rounded-2xl border border-white/10 bg-slate-900 p-5 shadow-2xl sm:p-6">
        <header className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan-300/10 text-cyan-200">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-cyan-200">
                {course ? "Cập nhật nội dung" : "Bắt đầu lớp học"}
              </p>
              <h2 id="teacher-course-dialog-title" className="mt-1 text-xl font-bold text-white">
                {course ? "Chỉnh sửa khóa học" : "Tạo khóa học"}
              </h2>
            </div>
          </div>
          <PortalIconButton label="Đóng hộp thoại" disabled={busy} onClick={onClose}>
            <X className="h-4 w-4" aria-hidden="true" />
          </PortalIconButton>
        </header>

        <form onSubmit={(event) => void submit(event)} className="mt-5 space-y-4">
          {error && <p role="alert" className="portal-message-error">{error}</p>}
          <label className="block text-sm font-semibold text-slate-300">
            Tên khóa học
            <input
              ref={titleRef}
              required
              minLength={2}
              maxLength={160}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ví dụ: Tin học đại cương"
              className="portal-control mt-1.5 h-11 w-full rounded-xl px-3 text-sm"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-300">
            Mô tả
            <textarea
              maxLength={5000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              placeholder="Mục tiêu và nội dung chính của khóa học"
              className="portal-control mt-1.5 w-full rounded-xl p-3 text-sm leading-6"
            />
            <span className="mt-1 block text-right text-xs font-normal text-slate-500">{description.length}/5000</span>
          </label>
          <div className="flex flex-col-reverse gap-2 border-t border-white/[0.08] pt-4 sm:flex-row sm:justify-end">
            <PortalButton disabled={busy} onClick={onClose}>Hủy</PortalButton>
            <PortalButton type="submit" variant="primary" loading={busy}>
              {course ? "Lưu thay đổi" : "Tạo khóa học"}
            </PortalButton>
          </div>
        </form>
      </section>
    </div>
  );
}

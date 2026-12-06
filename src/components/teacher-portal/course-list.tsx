"use client";

import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, CalendarDays, ClipboardCheck, Plus, Search, Trash2, Users, Pencil } from "lucide-react";
import { PortalBadge, PortalButton } from "@/components/portal-primitives";
import { formatVietnameseDate } from "./format";
import type { TeacherCourse } from "./types";

export function TeacherCourseList({
  courses,
  loading,
  error,
  onCreate,
  onEdit,
  onOpen,
  onDelete,
  onRefresh,
}: {
  courses: TeacherCourse[];
  loading: boolean;
  error: string;
  onCreate: () => void;
  onEdit: (course: TeacherCourse) => void;
  onOpen: (courseId: number) => void;
  onDelete: (course: TeacherCourse) => void;
  onRefresh: () => void;
}) {
  const [query, setQuery] = useState("");
  const filteredCourses = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return courses.filter((course) =>
      !normalized || `${course.title} ${course.description}`.toLowerCase().includes(normalized)
    );
  }, [courses, query]);

  return (
    <section aria-labelledby="teacher-courses-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Không gian giảng dạy</p>
          <h2 id="teacher-courses-title" className="mt-1.5 text-2xl font-black text-white">Quản lý khóa học</h2>
          <p className="mt-1 text-sm text-slate-400">
            {loading ? "Đang tải dữ liệu..." : `${filteredCourses.length} / ${courses.length} khóa học`}
          </p>
        </div>
        <PortalButton variant="primary" onClick={onCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tạo khóa học
        </PortalButton>
      </div>

      <label className="portal-panel relative mt-5 block p-3">
        <span className="sr-only">Tìm khóa học theo tên hoặc mô tả</span>
        <Search className="pointer-events-none absolute top-1/2 left-6 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm khóa học theo tên hoặc mô tả"
          className="portal-control h-11 w-full rounded-lg pr-4 pl-10 text-sm"
        />
      </label>

      {loading ? (
        <div className="portal-panel mt-4 p-6">
          <span className="portal-loading-line block max-w-48">Đang tải khóa học...</span>
        </div>
      ) : error && courses.length === 0 ? (
        <div className="portal-panel mt-4 flex flex-wrap items-center justify-between gap-3 p-5">
          <p role="alert" className="text-sm text-rose-200">{error}</p>
          <PortalButton variant="secondary" onClick={onRefresh}>Thử tải lại</PortalButton>
        </div>
      ) : filteredCourses.length > 0 ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {filteredCourses.map((course) => (
            <article key={course.id} className="portal-panel flex min-w-0 flex-col p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-cyan-300/10 text-cyan-200">
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h3 className="min-w-0 break-words text-lg font-bold text-white">{course.title}</h3>
                  </div>
                  <p className="mt-3 line-clamp-3 min-h-12 whitespace-pre-wrap break-words text-sm leading-6 text-slate-400">
                    {course.description || "Chưa có mô tả khóa học."}
                  </p>
                </div>
                <PortalBadge tone="info">Khóa học</PortalBadge>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="portal-subpanel rounded-lg p-3">
                  <p className="inline-flex items-center gap-1.5 text-xs text-slate-500"><Users className="h-3.5 w-3.5" aria-hidden="true" />Học sinh</p>
                  <p className="mt-1 text-lg font-bold text-white tabular-nums">{course.enrolledCount}</p>
                </div>
                <div className="portal-subpanel rounded-lg p-3">
                  <p className="inline-flex items-center gap-1.5 text-xs text-slate-500"><BookOpen className="h-3.5 w-3.5" aria-hidden="true" />Bài học</p>
                  <p className="mt-1 text-lg font-bold text-white tabular-nums">{course.lessons.length}</p>
                </div>
                <div className="portal-subpanel rounded-lg p-3">
                  <p className="inline-flex items-center gap-1.5 text-xs text-slate-500"><ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />Bài tập</p>
                  <p className="mt-1 text-lg font-bold text-white tabular-nums">{course.assignments.length}</p>
                </div>
                <div className="portal-subpanel rounded-lg p-3">
                  <p className="inline-flex items-center gap-1.5 text-xs text-slate-500"><CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />Tạo ngày</p>
                  <p className="mt-1 truncate text-sm font-bold text-white">{formatVietnameseDate(course.createdAt)}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                <p className="text-xs text-slate-500">Tỷ lệ bài tập đã nộp: <span className="font-bold text-cyan-200">{course.completionPercent}%</span></p>
                <div className="flex flex-wrap gap-2">
                  <PortalButton size="sm" variant="secondary" onClick={() => onOpen(course.id)}>
                    Mở khóa học <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </PortalButton>
                  <PortalButton size="sm" variant="ghost" aria-label={`Chỉnh sửa khóa học ${course.title}`} onClick={() => onEdit(course)}>
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    Sửa
                  </PortalButton>
                  <PortalButton size="sm" variant="ghost" aria-label={`Xóa khóa học ${course.title}`} onClick={() => onDelete(course)}>
                    <Trash2 className="h-4 w-4 text-rose-300" aria-hidden="true" />
                    <span className="text-rose-200">Xóa</span>
                  </PortalButton>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="portal-empty-state portal-panel mt-4 px-5 py-12">
          <p className="font-semibold text-slate-200">
            {courses.length === 0 ? "Bạn chưa tạo khóa học nào." : "Không tìm thấy khóa học phù hợp."}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {courses.length === 0 ? "Tạo khóa học để bắt đầu thêm bài học, bài tập và học sinh." : "Thử đổi từ khóa tìm kiếm."}
          </p>
          {courses.length === 0 && (
            <PortalButton variant="primary" className="mt-4" onClick={onCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tạo khóa học
            </PortalButton>
          )}
        </div>
      )}
    </section>
  );
}

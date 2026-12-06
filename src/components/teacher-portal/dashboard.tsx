"use client";

import { ArrowRight, BookOpen, ClipboardCheck, GraduationCap, Plus, Users } from "lucide-react";
import { PortalBadge, PortalButton } from "@/components/portal-primitives";
import { formatVietnameseDate } from "./format";
import type { TeacherCourse, TeacherPortalSection, TeacherSubmission } from "./types";

const STAT_CARDS = [
  { key: "courses", title: "Khóa học", icon: BookOpen },
  { key: "students", title: "Học sinh tham gia", icon: Users },
  { key: "lessons", title: "Bài học", icon: BookOpen },
  { key: "assignments", title: "Bài tập", icon: ClipboardCheck },
  { key: "ungraded", title: "Bài nộp chờ chấm", icon: GraduationCap },
] as const;

export function TeacherDashboard({
  courses,
  submissions,
  loading,
  error,
  onNavigate,
  onOpenCourse,
  onCreateCourse,
}: {
  courses: TeacherCourse[];
  submissions: TeacherSubmission[];
  loading: boolean;
  error: string;
  onNavigate: (section: TeacherPortalSection) => void;
  onOpenCourse: (courseId: number) => void;
  onCreateCourse: () => void;
}) {
  const uniqueStudentCount = new Set(courses.flatMap((course) => course.enrolledStudents.map((student) => student.userId))).size;
  const counts: Record<(typeof STAT_CARDS)[number]["key"], number> = {
    courses: courses.length,
    students: uniqueStudentCount,
    lessons: courses.reduce((total, course) => total + course.lessons.length, 0),
    assignments: courses.reduce((total, course) => total + course.assignments.length, 0),
    ungraded: submissions.filter((submission) => submission.score === null).length,
  };
  const recentSubmissions = submissions.slice(0, 5);
  const recentCourses = [...courses]
    .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <section aria-label="Thống kê giảng dạy" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {STAT_CARDS.map(({ key, title, icon: Icon }) => (
          <article key={key} className="portal-stat-card">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-semibold text-slate-400">{title}</p>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-cyan-300/10 text-cyan-200">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 text-3xl font-black tracking-tight text-white tabular-nums">
              {loading ? "—" : counts[key]}
            </p>
          </article>
        ))}
      </section>

      <section className="portal-panel p-4 sm:p-5" aria-labelledby="teacher-quick-actions-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Điều hướng nhanh</p>
            <h2 id="teacher-quick-actions-title" className="mt-1 text-lg font-bold text-white">Bạn muốn làm gì tiếp theo?</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <PortalButton variant="primary" size="sm" onClick={onCreateCourse}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tạo khóa học
            </PortalButton>
            <PortalButton size="sm" onClick={() => onNavigate("courses")}>
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Quản lý khóa học
            </PortalButton>
            <PortalButton size="sm" onClick={() => onNavigate("submissions")}>
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              Chấm bài nộp
            </PortalButton>
          </div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="portal-panel min-w-0 p-4 sm:p-5" aria-labelledby="recent-submissions-title">
          <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Theo dõi tiến độ</p>
              <h2 id="recent-submissions-title" className="mt-1 text-lg font-bold text-white">Bài nộp gần đây</h2>
            </div>
            <PortalButton size="sm" variant="ghost" onClick={() => onNavigate("submissions")}>
              Tất cả <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </PortalButton>
          </div>
          {loading ? (
            <p className="portal-loading-line mt-5">Đang tải bài nộp...</p>
          ) : recentSubmissions.length > 0 ? (
            <ul className="divide-y divide-white/[0.06]">
              {recentSubmissions.map((submission) => (
                <li key={submission.id} className="flex min-w-0 items-start justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">{submission.studentName}</p>
                    <p className="mt-1 truncate text-xs text-slate-500">{submission.assignmentTitle} · {submission.courseTitle}</p>
                    <time className="mt-1.5 block text-xs text-slate-500" dateTime={submission.submittedAt ?? undefined}>
                      {formatVietnameseDate(submission.submittedAt, true)}
                    </time>
                  </div>
                  <PortalBadge tone={submission.score === null ? "warning" : "success"}>
                    {submission.score === null ? "Chờ chấm" : `${submission.score}/100`}
                  </PortalBadge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="portal-empty-state mt-4">
              {error ? "Không thể tải danh sách bài nộp." : "Chưa có bài nộp nào."}
            </p>
          )}
        </section>

        <section className="portal-panel min-w-0 p-4 sm:p-5" aria-labelledby="recent-courses-title">
          <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Nội dung giảng dạy</p>
              <h2 id="recent-courses-title" className="mt-1 text-lg font-bold text-white">Khóa học gần đây</h2>
            </div>
            <PortalButton size="sm" variant="ghost" onClick={() => onNavigate("courses")}>
              Tất cả <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </PortalButton>
          </div>
          {loading ? (
            <p className="portal-loading-line mt-5">Đang tải khóa học...</p>
          ) : recentCourses.length > 0 ? (
            <ul className="divide-y divide-white/[0.06]">
              {recentCourses.map((course) => (
                <li key={course.id} className="flex min-w-0 items-center justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">{course.title}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {course.enrolledCount} học sinh · {course.lessons.length} bài học · {course.assignments.length} bài tập
                    </p>
                    <time className="mt-1.5 block text-xs text-slate-500" dateTime={course.createdAt}>
                      Tạo {formatVietnameseDate(course.createdAt)}
                    </time>
                  </div>
                  <PortalButton size="sm" variant="secondary" onClick={() => onOpenCourse(course.id)}>
                    Mở
                  </PortalButton>
                </li>
              ))}
            </ul>
          ) : (
            <p className="portal-empty-state mt-4">
              {error ? "Không thể tải danh sách khóa học." : "Chưa có khóa học nào."}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

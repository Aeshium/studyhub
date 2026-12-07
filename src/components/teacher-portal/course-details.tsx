"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  GraduationCap,
  Plus,
  Trash2,
  Users,
  Pencil,
} from "lucide-react";
import { PortalBadge, PortalButton } from "@/components/portal-primitives";
import { TeacherLessonEditor, type TeacherLesson } from "@/components/teacher-lesson-editor";
import { TeacherAssignmentEditor } from "./assignment-editor";
import { formatAssignmentDuration, formatVietnameseDate, getAssignmentQuestionTypeSummary } from "./format";
import type { TeacherCourse, TeacherCourseTab, TeacherMutationMethod, TeacherSubmission } from "./types";
import type { TeacherConfirmation, TeacherDeleteRequest } from "./confirm-dialog";

const COURSE_TABS: { id: TeacherCourseTab; label: string; icon: typeof BookOpen }[] = [
  { id: "overview", label: "Tổng quan", icon: BookOpen },
  { id: "lessons", label: "Bài học", icon: GraduationCap },
  { id: "assignments", label: "Bài tập", icon: ClipboardCheck },
  { id: "students", label: "Học sinh", icon: Users },
];

export function TeacherCourseDetails({
  course,
  submissions,
  activeTab,
  busy,
  error,
  onTabChange,
  onBack,
  onMutation,
  onRefresh,
  onSetNotice,
  onRequestDelete,
  onRequestConfirmation,
  onCloseConfirmation,
}: {
  course: TeacherCourse;
  submissions: TeacherSubmission[];
  activeTab: TeacherCourseTab;
  busy: boolean;
  error: string;
  onTabChange: (tab: TeacherCourseTab) => void;
  onBack: () => void;
  onMutation: (
    url: string,
    method: TeacherMutationMethod,
    body: Record<string, unknown> | undefined,
    successMessage: string
  ) => Promise<boolean>;
  onRefresh: () => Promise<boolean>;
  onSetNotice: (notice: string) => void;
  onRequestDelete: (request: TeacherDeleteRequest) => void;
  onRequestConfirmation: (confirmation: TeacherConfirmation) => void;
  onCloseConfirmation: () => void;
}) {
  const [lessonEditor, setLessonEditor] = useState<{ lesson?: TeacherLesson } | null>(null);
  const [assignmentEditor, setAssignmentEditor] = useState<{
    assignment: TeacherCourse["assignments"][number] | null;
  } | null>(null);

  const submissionsByAssignment = useMemo(() => {
    const counts = new Map<number, number>();
    for (const submission of submissions) {
      counts.set(submission.assignmentId, (counts.get(submission.assignmentId) ?? 0) + 1);
    }
    return counts;
  }, [submissions]);

  async function addStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const saved = await onMutation(
      "/api/teacher/courses",
      "POST",
      { ...values, courseId: course.id, kind: "enrollment" },
      "Đã thêm học sinh vào khóa học."
    );
    if (saved) form.reset();
  }

  function requestLessonDelete(lesson: TeacherLesson) {
    onRequestDelete({
      title: "Xóa bài học?",
      description: `Bài học “${lesson.title}” sẽ bị xóa khỏi khóa học.`,
      confirmLabel: "Xóa bài học",
      url: `/api/teacher/courses?kind=lesson&id=${lesson.id}`,
      successMessage: "Đã xóa bài học.",
    });
  }

  function requestAssignmentDelete(assignment: TeacherCourse["assignments"][number]) {
    onRequestDelete({
      title: "Xóa bài tập?",
      description: `Bài tập “${assignment.title}” cùng các bài nộp liên quan sẽ bị xóa.`,
      confirmLabel: "Xóa bài tập",
      url: `/api/teacher/courses?kind=assignment&id=${assignment.id}`,
      successMessage: "Đã xóa bài tập.",
    });
  }

  function requestStudentRemoval(student: TeacherCourse["enrolledStudents"][number]) {
    onRequestDelete({
      title: "Bỏ học sinh khỏi khóa học?",
      description: `${student.name} (${student.email}) sẽ không còn được ghi danh trong khóa học này.`,
      confirmLabel: "Bỏ khỏi khóa học",
      url: `/api/teacher/courses?kind=enrollment&id=${student.id}`,
      successMessage: "Đã bỏ học sinh khỏi khóa học.",
    });
  }

  function requestPublishResults(assignment: TeacherCourse["assignments"][number]) {
    onRequestConfirmation({
      title: "Công bố kết quả kỳ thi?",
      description: `Điểm, đáp án và nhận xét của “${assignment.title}” sẽ hiển thị với học sinh đã nộp bài. Hãy hoàn tất chấm tự luận trước khi tiếp tục.`,
      confirmLabel: "Công bố kết quả",
      confirmVariant: "primary",
      onConfirm: async () => {
        const published = await onMutation(
          `/api/teacher/assignments/${assignment.id}/publish-results`,
          "POST",
          undefined,
          "Đã công bố kết quả kỳ thi."
        );
        if (published) onCloseConfirmation();
      },
    });
  }

  return (
    <div>
      <div className="mb-5">
        <PortalButton variant="ghost" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Tất cả khóa học
        </PortalButton>
        <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-cyan-200">Chi tiết khóa học</p>
            <h2 className="mt-1 break-words text-2xl font-black text-white sm:text-3xl">{course.title}</h2>
            <p className="mt-2 max-w-3xl whitespace-pre-wrap text-sm leading-6 text-slate-400">
              {course.description || "Khóa học chưa có mô tả."}
            </p>
          </div>
          <PortalBadge tone="info">Tạo {formatVietnameseDate(course.createdAt)}</PortalBadge>
        </div>
      </div>

      <div role="tablist" aria-label="Các khu vực trong khóa học" className="portal-panel mb-5 flex gap-1 overflow-x-auto p-1.5">
        {COURSE_TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            id={`course-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            aria-controls="course-tabpanel"
            onClick={() => onTabChange(id)}
            className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition ${
              activeTab === id ? "bg-cyan-300 text-ink-950" : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <div id="course-tabpanel" role="tabpanel" aria-labelledby={`course-tab-${activeTab}`} className="min-w-0">
        {activeTab === "overview" && (
          <div className="space-y-5">
            <section aria-label="Tổng quan khóa học" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: "Học sinh tham gia", value: course.enrolledCount, icon: Users },
                { label: "Bài học", value: course.lessons.length, icon: BookOpen },
                { label: "Bài tập", value: course.assignments.length, icon: ClipboardCheck },
                { label: "Bài tập đã nộp", value: `${course.completionPercent}%`, icon: CheckCircle2 },
              ].map(({ label, value, icon: Icon }) => (
                <article key={label} className="portal-stat-card">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-400">{label}</p>
                    <Icon className="h-4 w-4 text-cyan-200" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-3xl font-black text-white tabular-nums">{value}</p>
                </article>
              ))}
            </section>
            <section className="portal-panel p-4 sm:p-5" aria-labelledby="course-recent-submissions-title">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Theo dõi lớp học</p>
                  <h3 id="course-recent-submissions-title" className="mt-1 text-lg font-bold text-white">Bài nộp gần đây</h3>
                </div>
                <PortalButton size="sm" onClick={() => onTabChange("assignments")}>Quản lý bài tập</PortalButton>
              </div>
              {submissions.filter((submission) => submission.courseId === course.id).length > 0 ? (
                <ul className="mt-3 divide-y divide-white/[0.06]">
                  {submissions.filter((submission) => submission.courseId === course.id).slice(0, 5).map((submission) => (
                    <li key={submission.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">{submission.studentName}</p>
                        <p className="mt-1 truncate text-xs text-slate-500">{submission.assignmentTitle}</p>
                      </div>
                      <PortalBadge tone={submission.score === null ? "warning" : "success"}>
                        {submission.score === null ? "Chờ chấm" : `${submission.score}/100`}
                      </PortalBadge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="portal-empty-state mt-4">Khóa học chưa có bài nộp.</p>
              )}
            </section>
          </div>
        )}

        {activeTab === "lessons" && (
          <section aria-labelledby="course-lessons-title">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Nội dung học tập</p>
                <h3 id="course-lessons-title" className="mt-1 text-xl font-bold text-white">Bài học ({course.lessons.length})</h3>
              </div>
              <PortalButton variant="primary" onClick={() => setLessonEditor({})}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Thêm bài học
              </PortalButton>
            </div>
            {course.lessons.length > 0 ? (
              <div className="mt-4 grid gap-3 lg:grid-cols-2">
                {course.lessons.map((lesson) => (
                  <article key={lesson.id} className="portal-panel min-w-0 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="break-words font-bold text-white">{lesson.title}</h4>
                        <p className="mt-2 line-clamp-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-400">
                          {lesson.description || lesson.content.replace(/<[^>]*>/g, " ").trim().slice(0, 180) || "Chưa có mô tả"}
                        </p>
                      </div>
                      <PortalBadge tone={lesson.isPublished ? "success" : "warning"}>
                        {lesson.isPublished ? "Đã xuất bản" : "Bản nháp"}
                      </PortalBadge>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-3">
                      <p className="text-xs text-slate-500">{lesson.questionIds.length} câu hỏi đính kèm</p>
                      <div className="flex gap-2">
                        <PortalButton size="sm" variant="ghost" onClick={() => setLessonEditor({ lesson })}>
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Sửa
                        </PortalButton>
                        <PortalButton size="sm" variant="ghost" onClick={() => requestLessonDelete(lesson)}>
                          <Trash2 className="h-3.5 w-3.5 text-rose-300" aria-hidden="true" />
                          <span className="text-rose-200">Xóa</span>
                        </PortalButton>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="portal-empty-state portal-panel mt-4">Chưa có bài học trong khóa học này.</p>
            )}
          </section>
        )}

        {activeTab === "assignments" && (
          <section aria-labelledby="course-assignments-title">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Đánh giá và luyện tập</p>
                <h3 id="course-assignments-title" className="mt-1 text-xl font-bold text-white">Bài tập ({course.assignments.length})</h3>
              </div>
              <PortalButton variant="primary" onClick={() => setAssignmentEditor({ assignment: null })}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Tạo bài tập
              </PortalButton>
            </div>
            {course.assignments.length > 0 ? (
              <div className="mt-4 grid gap-3 lg:grid-cols-2">
                {course.assignments.map((assignment) => {
                  const questionTypes = getAssignmentQuestionTypeSummary(assignment);
                  const submittedCount = submissionsByAssignment.get(assignment.id) ?? 0;
                  return (
                    <article key={assignment.id} className="portal-panel min-w-0 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="break-words font-bold text-white">{assignment.title}</h4>
                          <p className="mt-2 line-clamp-2 whitespace-pre-wrap break-words text-sm leading-5 text-slate-400">
                            {assignment.description || "Chưa có mô tả"}
                          </p>
                        </div>
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <PortalBadge tone={assignment.assessmentType === "exam" ? "info" : "neutral"}>
                            {assignment.assessmentType === "exam" ? "Kỳ thi" : "Luyện tập"}
                          </PortalBadge>
                          <PortalBadge tone={assignment.isPublished ? "success" : "warning"}>
                            {assignment.isPublished ? "Đã xuất bản" : "Bản nháp"}
                          </PortalBadge>
                        </div>
                      </div>
                      <div className="mt-4 grid gap-2 sm:grid-cols-2">
                        <p className="inline-flex items-center gap-2 text-xs text-slate-400">
                          <CalendarClock className="h-4 w-4 shrink-0 text-cyan-200" aria-hidden="true" />
                          {assignment.assessmentType === "exam" ? "Đóng: " : "Hạn: "}
                          {formatVietnameseDate(assignment.dueAt, true)}
                        </p>
                        <p className="inline-flex items-center gap-2 text-xs text-slate-400">
                          <Clock3 className="h-4 w-4 shrink-0 text-cyan-200" aria-hidden="true" />
                          {formatAssignmentDuration(assignment.durationSec)}
                        </p>
                        <p className="inline-flex items-center gap-2 text-xs text-slate-400">
                          <ClipboardCheck className="h-4 w-4 shrink-0 text-cyan-200" aria-hidden="true" />
                          {submittedCount} bài đã nộp
                          {assignment.hasAttempts && <span className="text-amber-200">· Đã có lượt làm</span>}
                        </p>
                      </div>
                      {assignment.assessmentType === "exam" && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-black/10 p-3">
                          <div className="min-w-0 text-xs text-slate-400">
                            <p>Mở kỳ thi: {formatVietnameseDate(assignment.opensAt, true)}</p>
                            <p className="mt-1">
                              {assignment.resultsPublishedAt
                                ? `Đã công bố ${formatVietnameseDate(assignment.resultsPublishedAt, true)}`
                                : "Kết quả đang được giữ kín với học sinh"}
                            </p>
                          </div>
                          {assignment.resultsPublishedAt ? (
                            <PortalBadge tone="success">Đã công bố</PortalBadge>
                          ) : assignment.isPublished ? (
                            <PortalButton
                              size="sm"
                              variant="primary"
                              disabled={busy}
                              onClick={() => requestPublishResults(assignment)}
                            >
                              Công bố kết quả
                            </PortalButton>
                          ) : (
                            <PortalBadge tone="warning">Xuất bản kỳ thi trước</PortalBadge>
                          )}
                        </div>
                      )}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {questionTypes.length > 0 ? questionTypes.map((questionType) => (
                          <PortalBadge key={questionType} tone="neutral">{questionType}</PortalBadge>
                        )) : <PortalBadge tone="neutral">Chưa có câu hỏi</PortalBadge>}
                      </div>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-3">
                        <p className="text-xs text-slate-500">
                          {assignment.hasAttempts ? "Câu hỏi đã khóa sau khi bắt đầu làm" : "Câu hỏi có thể chỉnh sửa"}
                        </p>
                        <div className="flex gap-2">
                          <PortalButton size="sm" variant="ghost" onClick={() => setAssignmentEditor({ assignment })}>
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Sửa
                          </PortalButton>
                          <PortalButton size="sm" variant="ghost" onClick={() => requestAssignmentDelete(assignment)}>
                            <Trash2 className="h-3.5 w-3.5 text-rose-300" aria-hidden="true" />
                            <span className="text-rose-200">Xóa</span>
                          </PortalButton>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="portal-empty-state portal-panel mt-4">Chưa có bài tập trong khóa học này.</p>
            )}
          </section>
        )}

        {activeTab === "students" && (
          <section aria-labelledby="course-students-title">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Ghi danh</p>
              <h3 id="course-students-title" className="mt-1 text-xl font-bold text-white">Học sinh ({course.enrolledCount})</h3>
              <p className="mt-1 text-sm text-slate-400">Xem thông tin tham gia và thêm học sinh bằng email tài khoản.</p>
            </div>
            <form onSubmit={(event) => void addStudent(event)} className="portal-panel mt-4 flex flex-col gap-2 p-3 sm:flex-row">
              <input name="email" required type="email" placeholder="Email tài khoản học sinh" aria-label="Email tài khoản học sinh" className="portal-control h-11 min-w-0 flex-1 rounded-lg px-3 text-sm" />
              <PortalButton type="submit" variant="primary" disabled={busy}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Thêm học sinh
              </PortalButton>
            </form>
            {course.enrolledStudents.length > 0 ? (
              <div className="mt-4 grid gap-3 lg:grid-cols-2">
                {course.enrolledStudents.map((student) => (
                  <article key={student.id} className="portal-panel min-w-0 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="break-words font-bold text-white">{student.name}</h4>
                        <p className="mt-1 break-all text-sm text-slate-400">{student.email}</p>
                      </div>
                      <PortalBadge tone={student.isActive ? "success" : "danger"}>
                        {student.isActive ? "Tài khoản hoạt động" : "Tài khoản đã khóa"}
                      </PortalBadge>
                    </div>
                    <div className="mt-3 grid gap-2 text-xs text-slate-500 sm:grid-cols-2">
                      <p>Trường: {student.schoolName || "—"}</p>
                      <p>Lớp: {student.className || "—"}</p>
                      <p>Lần đăng nhập gần nhất: {formatVietnameseDate(student.lastLoginAt, true)}</p>
                      <p>{student.loginCount} lần đăng nhập</p>
                      <p className="sm:col-span-2">Tạo tài khoản: {formatVietnameseDate(student.createdAt)}</p>
                    </div>
                    <div className="mt-3 flex justify-end border-t border-white/[0.08] pt-3">
                      <PortalButton size="sm" variant="ghost" disabled={busy} onClick={() => requestStudentRemoval(student)}>
                        <Trash2 className="h-3.5 w-3.5 text-rose-300" aria-hidden="true" />
                        <span className="text-rose-200">Bỏ khỏi khóa học</span>
                      </PortalButton>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="portal-empty-state portal-panel mt-4">Chưa có học sinh tham gia khóa học.</p>
            )}
          </section>
        )}
      </div>

      {lessonEditor && (
        <TeacherLessonEditor
          key={`${course.id}-${lessonEditor.lesson?.id ?? "new"}`}
          courseId={course.id}
          lesson={lessonEditor.lesson}
          onClose={() => setLessonEditor(null)}
          onSaved={async () => {
            const refreshed = await onRefresh();
            if (refreshed) onSetNotice(lessonEditor.lesson ? "Đã cập nhật bài học." : "Đã tạo bài học.");
          }}
        />
      )}
      {assignmentEditor && (
        <TeacherAssignmentEditor
          key={`${course.id}-${assignmentEditor.assignment?.id ?? "new"}`}
          courseId={course.id}
          assignment={assignmentEditor.assignment}
          busy={busy}
          error={error}
          onClose={() => setAssignmentEditor(null)}
          onSave={(method, body) => onMutation(
            "/api/teacher/courses",
            method,
            body,
            assignmentEditor.assignment
              ? `Đã cập nhật ${assignmentEditor.assignment.assessmentType === "exam" ? "kỳ thi" : "bài tập"}.`
              : "Đã tạo nội dung đánh giá."
          )}
        />
      )}
    </div>
  );
}

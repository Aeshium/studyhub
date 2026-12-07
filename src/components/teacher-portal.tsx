"use client";

import { useState } from "react";
import { BookOpen, ClipboardCheck, LayoutDashboard } from "lucide-react";
import { PortalButton } from "@/components/portal-primitives";
import { TeacherConfirmDialog, type TeacherConfirmation, type TeacherDeleteRequest } from "./teacher-portal/confirm-dialog";
import { TeacherCourseDetails } from "./teacher-portal/course-details";
import { TeacherCourseEditorDialog } from "./teacher-portal/course-editor-dialog";
import { TeacherCourseList } from "./teacher-portal/course-list";
import { TeacherDashboard } from "./teacher-portal/dashboard";
import { TeacherSubmissionManagement } from "./teacher-portal/submission-management";
import { useTeacherPortalData } from "./teacher-portal/use-teacher-portal-data";
import type { TeacherCourse, TeacherCourseTab, TeacherPortalSection } from "./teacher-portal/types";

const PORTAL_SECTIONS: { id: TeacherPortalSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Tổng quan", icon: LayoutDashboard },
  { id: "courses", label: "Khóa học", icon: BookOpen },
  { id: "submissions", label: "Bài nộp", icon: ClipboardCheck },
];

export function TeacherPortal() {
  const {
    courses,
    submissions,
    loading,
    busy,
    error,
    notice,
    setError,
    setNotice,
    refresh,
    mutate,
  } = useTeacherPortalData();
  const [section, setSection] = useState<TeacherPortalSection>("dashboard");
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [courseTab, setCourseTab] = useState<TeacherCourseTab>("overview");
  const [courseEditorOpen, setCourseEditorOpen] = useState(false);
  const [courseBeingEdited, setCourseBeingEdited] = useState<TeacherCourse | null>(null);
  const [confirmation, setConfirmation] = useState<TeacherConfirmation | null>(null);

  const selectedCourse = courses.find((course) => course.id === selectedCourseId) ?? null;

  function openCourse(courseId: number) {
    setError("");
    setNotice("");
    setSelectedCourseId(courseId);
    setCourseTab("overview");
    setSection("courses");
  }

  function openCourseEditor(course: TeacherCourse | null) {
    setError("");
    setNotice("");
    setCourseBeingEdited(course);
    setCourseEditorOpen(true);
  }

  function requestDelete(request: TeacherDeleteRequest) {
    setError("");
    setNotice("");
    setConfirmation({
      title: request.title,
      description: request.description,
      confirmLabel: request.confirmLabel,
      onConfirm: async () => {
        const deleted = await mutate(request.url, "DELETE", undefined, request.successMessage);
        if (!deleted) return;
        if (request.url.includes("kind=course")) {
          setSelectedCourseId(null);
          setSection("courses");
        }
        setConfirmation(null);
      },
    });
  }

  function requestConfirmation(nextConfirmation: TeacherConfirmation) {
    setError("");
    setNotice("");
    setConfirmation(nextConfirmation);
  }

  async function saveCourse(method: "POST" | "PATCH", body: Record<string, unknown>) {
    const message = method === "POST" ? "Đã tạo khóa học." : "Đã cập nhật khóa học.";
    return mutate("/api/teacher/courses", method, body, message);
  }

  function navigateToSection(nextSection: TeacherPortalSection) {
    setSelectedCourseId(null);
    setSection(nextSection);
    setError("");
    setNotice("");
  }

  return (
    <div className="portal-content mx-auto max-w-7xl">
      <header className="portal-page-heading">
        <p className="text-xs font-bold tracking-[0.16em] text-cyan-200 uppercase">Cổng giáo viên</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
          {section === "dashboard" ? "Tổng quan giảng dạy" : section === "submissions" ? "Quản lý bài nộp" : selectedCourse ? "Chi tiết khóa học" : "Quản lý khóa học"}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
          Theo dõi lớp học, tổ chức nội dung giảng dạy và chấm bài học sinh.
        </p>
      </header>

      <nav aria-label="Điều hướng cổng giáo viên" className="portal-panel mt-5 flex gap-1 overflow-x-auto p-1.5">
        {PORTAL_SECTIONS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-current={section === id ? "page" : undefined}
            onClick={() => navigateToSection(id)}
            className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition ${
              section === id ? "bg-cyan-300 text-ink-950" : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>

      {error && (
        <div className="portal-message-error mt-4 flex flex-wrap items-center justify-between gap-3" role="alert">
          <span>{error}</span>
          <PortalButton size="sm" variant="secondary" disabled={busy} onClick={() => void refresh()}>
            Tải lại dữ liệu
          </PortalButton>
        </div>
      )}
      {notice && <p role="status" className="portal-message-success mt-4">{notice}</p>}

      <div className="mt-6">
        {section === "dashboard" && (
          <TeacherDashboard
            courses={courses}
            submissions={submissions}
            loading={loading}
            error={error}
            onNavigate={navigateToSection}
            onOpenCourse={openCourse}
            onCreateCourse={() => openCourseEditor(null)}
          />
        )}

        {section === "courses" && selectedCourse && (
          <TeacherCourseDetails
            course={selectedCourse}
            submissions={submissions}
            activeTab={courseTab}
            busy={busy}
            error={error}
            onTabChange={setCourseTab}
            onBack={() => setSelectedCourseId(null)}
            onMutation={mutate}
            onRefresh={refresh}
            onSetNotice={setNotice}
            onRequestDelete={requestDelete}
            onRequestConfirmation={requestConfirmation}
            onCloseConfirmation={() => setConfirmation(null)}
          />
        )}

        {section === "courses" && !selectedCourse && selectedCourseId !== null && (
          <div className="portal-panel p-5">
            <p className="font-semibold text-slate-200">
              {loading ? "Đang tải khóa học..." : "Không tìm thấy khóa học đã chọn."}
            </p>
            {!loading && (
              <PortalButton className="mt-3" onClick={() => setSelectedCourseId(null)}>
                Trở về danh sách khóa học
              </PortalButton>
            )}
          </div>
        )}

        {section === "courses" && selectedCourseId === null && (
          <TeacherCourseList
            courses={courses}
            loading={loading}
            error={error}
            onCreate={() => openCourseEditor(null)}
            onEdit={openCourseEditor}
            onOpen={openCourse}
            onDelete={(course) => requestDelete({
              title: "Xóa khóa học?",
              description: `Khóa học “${course.title}” cùng toàn bộ bài học, bài tập và bài nộp liên quan sẽ bị xóa.`,
              confirmLabel: "Xóa khóa học",
              url: `/api/teacher/courses?kind=course&id=${course.id}`,
              successMessage: "Đã xóa khóa học.",
            })}
            onRefresh={() => void refresh()}
          />
        )}

        {section === "submissions" && (
          <TeacherSubmissionManagement
            submissions={submissions}
            loading={loading}
            error={error}
            busy={busy}
            onMutation={mutate}
          />
        )}
      </div>

      {courseEditorOpen && (
        <TeacherCourseEditorDialog
          key={courseBeingEdited?.id ?? "new-course"}
          course={courseBeingEdited}
          busy={busy}
          error={error}
          onClose={() => setCourseEditorOpen(false)}
          onSave={saveCourse}
        />
      )}
      <TeacherConfirmDialog
        confirmation={confirmation}
        busy={busy}
        error={error}
        onClose={() => setConfirmation(null)}
      />
    </div>
  );
}

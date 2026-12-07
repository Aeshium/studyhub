"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ClipboardPlus, X } from "lucide-react";
import { PortalButton, PortalIconButton } from "@/components/portal-primitives";
import { QuestionBankPicker, type BankQuestion } from "@/components/question-bank-picker";
import { ASSIGNMENT_SKILL_OPTIONS, ASSIGNMENT_SUBJECTS, getAssignmentSkillOptionId } from "@/lib/subjects";
import { toLocalDateTime } from "./format";
import type { TeacherAssignment, TeacherCustomQuestion } from "./types";

type QuestionMode = "bank" | "custom";
type MutationMethod = "POST" | "PATCH";

const EMPTY_QUESTION: TeacherCustomQuestion = {
  content: "",
  questionType: "single_choice",
  options: ["", "", "", ""],
  correctAnswers: [0],
  acceptedAnswers: [],
  difficulty: "basic",
  explanation: "",
};

const QUESTION_DEFAULTS: Record<
  TeacherCustomQuestion["questionType"],
  Pick<TeacherCustomQuestion, "options" | "correctAnswers" | "acceptedAnswers">
> = {
  single_choice: { options: ["", "", "", ""], correctAnswers: [0], acceptedAnswers: [] },
  multiple_choice: { options: ["", "", "", ""], correctAnswers: [0, 1], acceptedAnswers: [] },
  true_false: { options: ["Đúng", "Sai"], correctAnswers: [0], acceptedAnswers: [] },
  short_answer: { options: [], correctAnswers: [], acceptedAnswers: [""] },
  essay: { options: [], correctAnswers: [], acceptedAnswers: [] },
};

export function TeacherAssignmentEditor({
  courseId,
  assignment,
  busy,
  error,
  onClose,
  onSave,
}: {
  courseId: number;
  assignment: TeacherAssignment | null;
  busy: boolean;
  error: string;
  onClose: () => void;
  onSave: (method: MutationMethod, body: Record<string, unknown>) => Promise<boolean>;
}) {
  const [selectedIds, setSelectedIds] = useState(assignment?.questionIds ?? []);
  const [selectedQuestions, setSelectedQuestions] = useState<BankQuestion[]>(assignment?.bankQuestions ?? []);
  const [customQuestions, setCustomQuestions] = useState<TeacherCustomQuestion[]>(assignment?.customQuestions ?? []);
  const [assessmentType, setAssessmentType] = useState<TeacherAssignment["assessmentType"]>(
    assignment?.assessmentType ?? "practice"
  );
  const [solutionDisplay, setSolutionDisplay] = useState<TeacherAssignment["solutionDisplay"]>(
    assignment?.solutionDisplay ?? "after_submit"
  );
  const [questionMode, setQuestionMode] = useState<QuestionMode>(
    assignment?.customQuestions.length ? "custom" : "bank"
  );
  const titleRef = useRef<HTMLInputElement>(null);
  const questionsLocked = Boolean(assignment?.hasAttempts);

  useEffect(() => {
    titleRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [busy, onClose]);

  function updateQuestion(index: number, patch: Partial<TeacherCustomQuestion>) {
    setCustomQuestions((current) => current.map((question, itemIndex) =>
      itemIndex === index ? { ...question, ...patch } : question
    ));
  }

  function addQuestion() {
    setCustomQuestions((current) => [...current, {
      ...EMPTY_QUESTION,
      options: [...EMPTY_QUESTION.options],
      correctAnswers: [...EMPTY_QUESTION.correctAnswers],
      acceptedAnswers: [...EMPTY_QUESTION.acceptedAnswers],
    }]);
  }

  function changeQuestionType(index: number, questionType: TeacherCustomQuestion["questionType"]) {
    updateQuestion(index, { questionType, ...QUESTION_DEFAULTS[questionType] });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const durationMinutes = values.durationMinutes === undefined
      ? (assignment?.durationSec ?? 1800) / 60
      : Number(values.durationMinutes);
    const dueAt = values.dueAt === undefined
      ? assignment?.dueAt ?? null
      : typeof values.dueAt === "string" && values.dueAt
        ? new Date(values.dueAt).toISOString()
        : null;
    const opensAt = assessmentType === "exam"
      ? values.opensAt === undefined
        ? assignment?.opensAt ?? null
        : typeof values.opensAt === "string" && values.opensAt
          ? new Date(values.opensAt).toISOString()
          : null
      : null;
    const body = {
      ...values,
      courseId,
      kind: "assignment",
      dueAt,
      opensAt,
      assessmentType,
      solutionDisplay: assessmentType === "exam" ? "after_submit" : solutionDisplay,
      durationSec: durationMinutes * 60,
      isPublished: values.isPublished === "published",
      questionIds: questionsLocked ? undefined : assignment
        ? selectedIds
        : questionMode === "bank" ? selectedQuestions.map((question) => question.id) : [],
      customQuestions: questionsLocked ? undefined : assignment
        ? customQuestions
        : questionMode === "custom" ? customQuestions : [],
    };
    const saved = await onSave(assignment ? "PATCH" : "POST", {
      ...body,
      ...(assignment ? { id: assignment.id } : {}),
    });
    if (saved) onClose();
  }

  return (
    <div
      className="portal-dialog-backdrop fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-2 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <section role="dialog" aria-modal="true" aria-labelledby="teacher-assignment-editor-title" className="portal-editor-dialog flex max-h-[96svh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan-300/10 text-cyan-200">
              <ClipboardPlus className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-200">
                {assignment ? `Chỉnh sửa ${assignment.assessmentType === "exam" ? "kỳ thi" : "bài tập"}` : "Tạo nội dung đánh giá"}
              </p>
              <h2 id="teacher-assignment-editor-title" className="truncate text-lg font-bold text-white">
                {assignment?.title ?? (assessmentType === "exam" ? "Kỳ thi mới" : "Bài tập mới")}
              </h2>
            </div>
          </div>
          <PortalIconButton label="Đóng trình soạn bài tập" disabled={busy} onClick={onClose}>
            <X className="h-4 w-4" aria-hidden="true" />
          </PortalIconButton>
        </header>

        <form onSubmit={(event) => void submit(event)} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {error && <p role="alert" className="portal-message-error">{error}</p>}
            <section className="grid gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 sm:grid-cols-2">
              <label className="text-xs font-bold text-slate-300 sm:col-span-2">{assessmentType === "exam" ? "Tên kỳ thi" : "Tên bài tập"}
                <input ref={titleRef} name="title" required minLength={2} maxLength={160} defaultValue={assignment?.title ?? ""} placeholder="Ví dụ: Ôn tập chương 1" className="portal-control mt-1 h-10 w-full rounded-lg px-3 text-sm" />
              </label>
              <label className="text-xs font-bold text-slate-300 sm:col-span-2">Mô tả yêu cầu
                <textarea name="description" maxLength={5000} rows={2} defaultValue={assignment?.description ?? ""} placeholder="Mục tiêu và yêu cầu của bài tập" className="portal-control mt-1 w-full rounded-lg p-3 text-sm" />
              </label>
              <label className="text-xs font-bold text-slate-300">Môn học
                <select name="subjectId" defaultValue={assignment?.subjectId ?? "tin-hoc"} className="portal-control mt-1 h-10 w-full rounded-lg px-3 text-sm">
                  {ASSIGNMENT_SUBJECTS.map((subject) => <option key={subject.id} value={subject.id}>{subject.label}</option>)}
                </select>
              </label>
              <label className="text-xs font-bold text-slate-300">Phân loại bài tập
                <select name="skillId" defaultValue={assignment ? getAssignmentSkillOptionId(assignment.skillId) : ""} className="portal-control mt-1 h-10 w-full rounded-lg px-3 text-sm">
                  <option value="">Chung / không gắn phân loại</option>
                  {ASSIGNMENT_SKILL_OPTIONS.map((skill) => <option key={skill.id} value={skill.id}>{skill.label}</option>)}
                </select>
              </label>
              <label className="text-xs font-bold text-slate-300">Nhóm bài tập
                <select name="category" defaultValue={assignment?.category ?? "chapter"} className="portal-control mt-1 h-10 w-full rounded-lg px-3 text-sm">
                  <option value="chapter">Luyện tập theo chương</option>
                  <option value="comprehensive">Bài tập tổng hợp</option>
                </select>
              </label>
              <label className="text-xs font-bold text-slate-300">Hình thức
                <select
                  name="assessmentType"
                  value={assessmentType}
                  disabled={Boolean(assignment?.hasAttempts)}
                  onChange={(event) => setAssessmentType(event.target.value as TeacherAssignment["assessmentType"])}
                  className="portal-control mt-1 h-10 w-full rounded-lg px-3 text-sm disabled:opacity-60"
                >
                  <option value="practice">Bài tập luyện tập</option>
                  <option value="exam">Kỳ thi trực tuyến</option>
                </select>
                <span className="mt-1 block font-normal text-slate-500">Không thể đổi sau khi học sinh đã bắt đầu.</span>
              </label>
              <label className="text-xs font-bold text-slate-300">Hiển thị đáp án và lời giải
                <select
                  name="solutionDisplay"
                  value={assessmentType === "exam" ? "after_submit" : solutionDisplay}
                  onChange={(event) => setSolutionDisplay(event.target.value as TeacherAssignment["solutionDisplay"])}
                  className="portal-control mt-1 h-10 w-full rounded-lg px-3 text-sm"
                >
                  <option value="after_submit">Sau khi nộp bài</option>
                  {assessmentType === "practice" && <option value="immediate">Ngay sau khi trả lời (luyện tập)</option>}
                </select>
                {assessmentType === "exam" && <span className="mt-1 block font-normal text-slate-500">Kết quả kỳ thi chỉ hiển thị sau khi giáo viên công bố.</span>}
              </label>
              <label className="text-xs font-bold text-slate-300">Trạng thái
                <select name="isPublished" defaultValue={assignment?.isPublished ? "published" : "draft"} className="portal-control mt-1 h-10 w-full rounded-lg px-3 text-sm">
                  <option value="draft" disabled={Boolean(assignment?.hasAttempts)}>Bản nháp</option>
                  <option value="published">Đã xuất bản</option>
                </select>
              </label>
              <label className="text-xs font-bold text-slate-300">{assessmentType === "exam" ? "Thời điểm đóng kỳ thi" : "Hạn nộp"}
                <input name="dueAt" type="datetime-local" disabled={Boolean(assignment?.hasAttempts)} defaultValue={toLocalDateTime(assignment?.dueAt ?? null)} className="portal-control mt-1 h-10 w-full rounded-lg px-3 text-sm disabled:opacity-60" />
                <span className="mt-1 block font-normal text-slate-500">{assessmentType === "exam" ? "Không bắt buộc; nếu bỏ trống, kỳ thi tiếp tục mở sau giờ mở." : "Không bắt buộc."}</span>
              </label>
              {assessmentType === "exam" && (
                <label className="text-xs font-bold text-slate-300">Thời điểm mở kỳ thi
                  <input
                    name="opensAt"
                    required
                    type="datetime-local"
                    disabled={Boolean(assignment?.hasAttempts)}
                    defaultValue={toLocalDateTime(assignment?.opensAt ?? null)}
                    className="portal-control mt-1 h-10 w-full rounded-lg px-3 text-sm disabled:opacity-60"
                  />
                </label>
              )}
              <label className="text-xs font-bold text-slate-300">Thời gian làm bài (phút)
                <input name="durationMinutes" required type="number" min={assessmentType === "exam" ? 1 : 0} max={120} disabled={Boolean(assignment?.hasAttempts)} defaultValue={assignment ? Math.round(assignment.durationSec / 60) : 30} className="portal-control mt-1 h-10 w-full rounded-lg px-3 text-sm disabled:opacity-60" />
                <span className="mt-1 block font-normal text-slate-500">{assessmentType === "exam" ? "Kỳ thi cần giới hạn từ 1 đến 120 phút." : "Nhập 0 cho bài tự luận không giới hạn thời gian."}</span>
              </label>
            </section>

            {questionsLocked ? (
              <section className="rounded-xl border border-amber-300/20 bg-amber-300/[0.05] p-4">
                <p className="text-sm font-bold text-amber-100">Câu hỏi được khóa vì đã có lượt làm bài.</p>
                <p className="mt-1 text-xs leading-5 text-amber-100/70">Bạn vẫn có thể sửa thông tin bài tập; không thể thay câu hỏi hoặc chuyển về bản nháp.</p>
              </section>
            ) : (
              <section className="space-y-4 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
                <div>
                  <h3 className="text-sm font-bold text-white">Câu hỏi</h3>
                  <p className="mt-1 text-xs text-slate-500">Chọn câu hỏi có sẵn hoặc tự soạn; tối đa 100 câu.</p>
                </div>
                <div role="tablist" aria-label="Phương thức chọn câu hỏi" className="grid grid-cols-2 gap-2">
                  <button type="button" role="tab" aria-selected={questionMode === "bank"} onClick={() => setQuestionMode("bank")} className={`rounded-lg px-3 py-2.5 text-xs font-bold ${questionMode === "bank" ? "bg-cyan-300 text-ink-950" : "border border-white/10 text-slate-300"}`}>
                    Chọn từ Question Bank
                  </button>
                  <button type="button" role="tab" aria-selected={questionMode === "custom"} onClick={() => setQuestionMode("custom")} className={`rounded-lg px-3 py-2.5 text-xs font-bold ${questionMode === "custom" ? "bg-violet-300 text-ink-950" : "border border-white/10 text-slate-300"}`}>
                    Tự soạn câu hỏi
                  </button>
                </div>
                {questionMode === "bank" ? (
                  <QuestionBankPicker
                    selectedQuestions={selectedQuestions}
                    selectedIds={selectedIds}
                    onChange={(questions) => {
                      setSelectedQuestions(questions);
                      setSelectedIds(questions.map((question) => question.id));
                    }}
                  />
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-slate-400">{customQuestions.length} câu tự soạn</p>
                      <PortalButton type="button" size="sm" onClick={addQuestion}>+ Thêm câu hỏi</PortalButton>
                    </div>
                    {customQuestions.map((question, index) => (
                      <fieldset key={index} className="space-y-3 rounded-xl border border-white/[0.08] bg-black/15 p-3 sm:p-4">
                        <legend className="px-1 text-xs font-bold text-slate-300">Câu tự soạn {index + 1}</legend>
                        <label className="block text-xs font-bold text-slate-400">Loại câu hỏi
                          <select value={question.questionType} onChange={(event) => changeQuestionType(index, event.target.value as TeacherCustomQuestion["questionType"])} className="portal-control mt-1 h-9 w-full rounded-lg px-2 text-xs">
                            <option value="single_choice">Trắc nghiệm một đáp án</option>
                            <option value="multiple_choice">Trắc nghiệm nhiều đáp án</option>
                            <option value="true_false">Đúng / Sai</option>
                            <option value="short_answer">Trả lời ngắn</option>
                            <option value="essay">Tự luận (giáo viên chấm)</option>
                          </select>
                        </label>
                        <label className="block text-xs font-bold text-slate-400">Nội dung câu hỏi
                          <textarea required minLength={3} maxLength={2000} value={question.content} onChange={(event) => updateQuestion(index, { content: event.target.value })} rows={2} className="portal-control mt-1 w-full rounded-lg p-2.5 text-sm" />
                        </label>
                        <label className="block text-xs font-bold text-slate-400">Độ khó
                          <select value={question.difficulty} onChange={(event) => updateQuestion(index, { difficulty: event.target.value as "basic" | "advanced" })} className="portal-control mt-1 h-9 w-full rounded-lg px-2 text-xs">
                            <option value="basic">Cơ bản</option>
                            <option value="advanced">Nâng cao</option>
                          </select>
                        </label>
                        {question.questionType === "essay" ? (
                          <p className="rounded-lg border border-violet-300/15 bg-violet-300/[0.04] p-3 text-xs leading-relaxed text-violet-100">
                            Học sinh nhập câu trả lời dài; câu này sẽ chờ giáo viên chấm.
                          </p>
                        ) : question.questionType === "short_answer" ? (
                          <label className="block text-xs font-bold text-slate-400">Đáp án được chấp nhận (mỗi dòng một đáp án)
                            <textarea required value={question.acceptedAnswers.join("\n")} onChange={(event) => updateQuestion(index, { acceptedAnswers: event.target.value.split(/\r?\n/).slice(0, 20) })} rows={3} className="portal-control mt-1 w-full rounded-lg p-2.5 text-xs" />
                            <span className="mt-1 block font-normal text-slate-500">So sánh không phân biệt chữ hoa/thường và chuẩn hóa khoảng trắng.</span>
                          </label>
                        ) : question.options.map((option, optionIndex) => (
                          <div key={optionIndex} className="flex items-center gap-2">
                            <input
                              type={question.questionType === "multiple_choice" ? "checkbox" : "radio"}
                              name={`correct-${courseId}-${assignment?.id ?? "new"}-${index}`}
                              checked={question.correctAnswers.includes(optionIndex)}
                              onChange={(event) => {
                                if (question.questionType === "multiple_choice") {
                                  const correctAnswers = event.target.checked
                                    ? [...question.correctAnswers, optionIndex]
                                    : question.correctAnswers.filter((answer) => answer !== optionIndex);
                                  updateQuestion(index, { correctAnswers });
                                } else {
                                  updateQuestion(index, { correctAnswers: [optionIndex] });
                                }
                              }}
                              aria-label={`Đặt phương án ${String.fromCharCode(65 + optionIndex)} làm đáp án đúng cho câu ${index + 1}`}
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
                                updateQuestion(index, { options });
                              }}
                              placeholder={`Đáp án ${String.fromCharCode(65 + optionIndex)}`}
                              aria-label={`Đáp án ${String.fromCharCode(65 + optionIndex)} của câu ${index + 1}`}
                              className="portal-control h-9 min-w-0 flex-1 rounded-lg px-2.5 text-xs read-only:opacity-70"
                            />
                          </div>
                        ))}
                        <label className="block text-xs font-bold text-slate-400">Giải thích đáp án
                          <textarea maxLength={2000} value={question.explanation} onChange={(event) => updateQuestion(index, { explanation: event.target.value })} rows={2} className="portal-control mt-1 w-full rounded-lg p-2.5 text-xs" />
                        </label>
                        <PortalButton type="button" variant="ghost" size="sm" onClick={() => setCustomQuestions((current) => current.filter((_, itemIndex) => itemIndex !== index))}>
                          <X className="h-4 w-4 text-rose-300" aria-hidden="true" />
                          <span className="text-rose-200">Xóa câu này</span>
                        </PortalButton>
                      </fieldset>
                    ))}
                    {customQuestions.length === 0 && <p className="portal-empty-state">Chưa có câu hỏi tự soạn.</p>}
                  </div>
                )}
              </section>
            )}
          </div>

          <footer className="portal-editor-footer flex shrink-0 flex-col-reverse gap-2 border-t border-white/10 px-4 py-3 sm:flex-row sm:justify-end sm:px-6">
            <PortalButton disabled={busy} onClick={onClose} className="w-full sm:w-auto">Hủy</PortalButton>
            <PortalButton type="submit" variant="primary" loading={busy} className="w-full sm:w-auto">
              {assignment ? "Lưu thay đổi" : assessmentType === "exam" ? "Tạo kỳ thi" : "Tạo bài tập"}
            </PortalButton>
          </footer>
        </form>
      </section>
    </div>
  );
}

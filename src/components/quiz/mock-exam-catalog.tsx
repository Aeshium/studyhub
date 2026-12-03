"use client";

import { useEffect, useState } from "react";
import { Clock3, Play, Trophy } from "lucide-react";
import { CenteredLoading } from "@/components/centered-loading";
import { QuizExperience, type QuizConfig, type QuizResumeState } from "@/components/quiz/quiz-experience";
import {
  getMockExam,
  SUBJECT_EXAMS,
  TIN_GENERAL_EXAM,
  type MockExamDefinition,
} from "@/lib/mock-exams";
import { SUBJECTS, type SubjectId } from "@/lib/subjects";
import {
  clearGuestPausedExam,
  getGuestPausedExamSnapshot,
  parseGuestPausedExam,
} from "@/lib/guest-session";
import { readQuizProgress } from "@/lib/quiz-progress";

type ExamStat = { attemptCount: number; averagePercent: number | null };
type ResumedSession = QuizResumeState & { examId: string | null };

function examConfig(exam: MockExamDefinition, totalAvailable: number): QuizConfig {
  const subject = SUBJECTS.find((item) => item.id === exam.subjectId);
  return {
    topicId: null,
    topicName: `${subject?.shortLabel ?? "Thi thử"} · ${exam.name}`,
    mode: "exam",
    colorFrom: "var(--dash-blue)",
    colorTo: "var(--dash-blue)",
    totalAvailable,
    examSeconds: exam.durationSec,
    examQuestionCount: exam.questionCount,
    examId: exam.id,
  };
}

export function MockExamCatalog({
  totalAvailable,
  stats,
  resumeSessionId,
  resumeGuest = false,
}: {
  totalAvailable: number;
  stats: Record<string, ExamStat>;
  resumeSessionId?: string;
  resumeGuest?: boolean;
}) {
  const [selected, setSelected] = useState<MockExamDefinition | null | undefined>(undefined);
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | null>(null);
  const [resumed, setResumed] = useState<ResumedSession | null>(null);
  const [resumeError, setResumeError] = useState("");
  const [resuming, setResuming] = useState(Boolean(resumeSessionId || resumeGuest));
  const [checkingActiveExam, setCheckingActiveExam] = useState(true);

  useEffect(() => {
    if (resumeGuest) {
      void Promise.resolve().then(() => {
        const saved = parseGuestPausedExam(getGuestPausedExamSnapshot());
        if (!saved) {
          setResumeError("Không tìm thấy tiến trình Guest trong tab này.");
        } else {
          setResumed({ ...saved, token: null });
          const exam = saved.examId ? getMockExam(saved.examId) : TIN_GENERAL_EXAM;
          setSelected(exam ?? TIN_GENERAL_EXAM);
          setSelectedSubject((exam ?? TIN_GENERAL_EXAM).subjectId);
          clearGuestPausedExam();
        }
      }).finally(() => setResuming(false));
      return;
    }
    if (!resumeSessionId) {
      void Promise.resolve().then(() => {
        const saved = readQuizProgress();
        if (saved?.mode === "exam") {
          const exam = saved.examId ? getMockExam(saved.examId) : TIN_GENERAL_EXAM;
          setSelected(exam ?? TIN_GENERAL_EXAM);
          setSelectedSubject((exam ?? TIN_GENERAL_EXAM).subjectId);
        }
        setCheckingActiveExam(false);
      });
      return;
    }
    void fetch(`/api/mock-exams/sessions/${encodeURIComponent(resumeSessionId)}/resume`, { method: "POST" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Không thể tiếp tục bài thi.");
        setResumed(data as ResumedSession);
        const exam = data.examId ? getMockExam(data.examId) : TIN_GENERAL_EXAM;
        setSelected(exam ?? TIN_GENERAL_EXAM);
        setSelectedSubject((exam ?? TIN_GENERAL_EXAM).subjectId);
      })
      .catch((error: unknown) => {
        setResumeError(error instanceof Error ? error.message : "Không thể tiếp tục bài thi.");
      })
      .finally(() => setResuming(false));
  }, [resumeGuest, resumeSessionId]);

  if (checkingActiveExam && !resumeGuest && !resumeSessionId) {
    return <CenteredLoading />;
  }
  if (resuming) {
    return <CenteredLoading />;
  }
  if (resumed && selected) {
    return <QuizExperience config={examConfig(selected, totalAvailable)} resumeState={resumed} />;
  }
  if (selected) {
    return (
      <QuizExperience
        config={examConfig(selected, totalAvailable)}
        onBackToCatalog={() => setSelected(null)}
      />
    );
  }

  const selectedSubjectInfo = SUBJECTS.find((subject) => subject.id === selectedSubject);
  const subjectExams = selectedSubject ? SUBJECT_EXAMS[selectedSubject] : [];

  return (
    <main className="mx-auto max-w-6xl px-4 pt-28 pb-24 sm:px-6">
      <p className="text-sm font-bold tracking-[0.25em] text-cyan-300 uppercase">Luyện tập như thi thật</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
        {selectedSubjectInfo ? `Thi thử · ${selectedSubjectInfo.shortLabel}` : "Chọn môn thi thử"}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
        {selectedSubjectInfo
          ? "Chọn đề để bắt đầu. Kết quả sẽ được lưu và thống kê riêng theo từng đề."
          : "Chọn Tin học, Tiếng Anh hoặc Lý luận Chính trị để xem đề thi phù hợp."}
      </p>

      {resumeError && <p role="alert" className="atelier-status-danger mt-5 rounded-xl border px-4 py-3 text-sm">{resumeError}</p>}

      {selectedSubject === null ? (
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {SUBJECTS.map((subject) => (
            <button
              key={subject.id}
              type="button"
              onClick={() => setSelectedSubject(subject.id)}
              className="atelier-page-card rounded-2xl border p-6 text-left transition hover:-translate-y-0.5"
            >
              <span className="text-3xl" aria-hidden="true">{subject.icon}</span>
              <span className="mt-4 block text-lg font-black text-white">{subject.label}</span>
              <span className="mt-2 block text-sm leading-relaxed text-slate-400">{subject.description}</span>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-cyan-200">
                {SUBJECT_EXAMS[subject.id].length === 1
                  ? `${SUBJECT_EXAMS[subject.id][0].questionCount} câu · 30 phút`
                  : `${SUBJECT_EXAMS[subject.id].length} lựa chọn đề`}
                <Play className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      ) : (
        <>
          <button type="button" onClick={() => setSelectedSubject(null)} className="atelier-page-secondary mt-6 rounded-lg px-3 py-2 text-sm font-bold">
            ← Chọn môn khác
          </button>
          {selectedSubject === "tin-hoc" && (
            <p className="mt-6 text-sm text-slate-400">7 đề cơ bản · 8 đề nâng cao · 1 đề tổng hợp</p>
          )}
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {subjectExams.map((exam) => {
              const stat = stats[exam.id] ?? { attemptCount: 0, averagePercent: null };
              return (
                <button
                  key={exam.id}
                  type="button"
                  onClick={() => setSelected(exam)}
                  className="atelier-page-card rounded-2xl border p-5 text-left transition hover:-translate-y-0.5"
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-lg font-black text-white">{exam.name}</span>
                    <span className={`${exam.level === "advanced" ? "atelier-status-warning" : "atelier-status-neutral"} rounded-full border px-3 py-1 text-xs font-bold`}>{exam.description}</span>
                  </span>
                  <span className="mt-4 flex items-center gap-2 text-sm text-slate-400"><Clock3 className="h-4 w-4" />{exam.questionCount} câu · {exam.durationSec / 60} phút</span>
                  <span className="mt-3 flex items-center justify-between border-t border-white/8 pt-3 text-xs text-slate-500">
                    <span>{stat.attemptCount} lượt thi</span>
                    <span className="inline-flex items-center gap-1.5"><Trophy className="h-3.5 w-3.5 text-amber-300" />{stat.averagePercent === null ? "Chưa có điểm" : `Trung bình ${Math.round(stat.averagePercent)}%`}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}

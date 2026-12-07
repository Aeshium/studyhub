import type { BankQuestion } from "@/components/question-bank-picker";
import type { TeacherLesson } from "@/components/teacher-lesson-editor";

export type TeacherCustomQuestion = {
  content: string;
  questionType: "single_choice" | "multiple_choice" | "true_false" | "short_answer" | "essay";
  options: string[];
  correctAnswers: number[];
  acceptedAnswers: string[];
  difficulty: "basic" | "advanced";
  explanation: string;
};

export type TeacherAssignment = {
  id: number;
  subjectId: string;
  skillId: string;
  title: string;
  description: string;
  assessmentType: "practice" | "exam";
  opensAt: string | null;
  resultsPublishedAt: string | null;
  dueAt: string | null;
  durationSec: number;
  category: "chapter" | "comprehensive";
  solutionDisplay: "after_submit" | "immediate";
  isPublished: boolean;
  hasAttempts: boolean;
  questionIds: number[];
  customQuestions: TeacherCustomQuestion[];
  bankQuestions: BankQuestion[];
  createdAt: string;
};

export type TeacherEnrolledStudent = {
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

export type TeacherCourse = {
  id: number;
  title: string;
  description: string;
  createdAt: string;
  lessons: TeacherLesson[];
  assignments: TeacherAssignment[];
  enrolledStudents: TeacherEnrolledStudent[];
  enrolledCount: number;
  completionPercent: number;
};

export type TeacherReviewQuestion = {
  id: number;
  content: string;
  options: string[];
  questionType: TeacherCustomQuestion["questionType"];
  correctIndex: number;
  correctAnswers: number[];
  acceptedAnswers: string[];
  explanation: string;
  selectedAnswer: number | number[] | string | null;
  isCorrect: boolean;
  points: number;
  correctIndexes: number[];
};

export type TeacherSubmission = {
  id: number;
  assignmentId: number;
  assignmentTitle: string;
  assessmentType: "practice" | "exam";
  courseId: number;
  courseTitle: string;
  studentName: string;
  studentEmail: string;
  content: string;
  score: number | null;
  feedback: string | null;
  submittedAt: string | null;
  startedAt: string | null;
  gradedAt: string | null;
  reviewQuestions: TeacherReviewQuestion[];
};

export type TeacherCourseTab = "overview" | "lessons" | "assignments" | "students";
export type TeacherPortalSection = "dashboard" | "courses" | "submissions";
export type TeacherMutationMethod = "POST" | "PATCH" | "DELETE";

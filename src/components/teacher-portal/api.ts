import type { TeacherCourse, TeacherMutationMethod, TeacherSubmission } from "./types";

function getErrorMessage(payload: unknown, fallback: string) {
  if (payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string") {
    return payload.error;
  }
  return fallback;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: "no-store", ...init });
  const payload: unknown = await response.json();
  if (!response.ok) throw new Error(getErrorMessage(payload, "Không thể hoàn tất yêu cầu."));
  return payload as T;
}

export async function fetchTeacherPortalData() {
  const [courses, submissions] = await Promise.all([
    requestJson<TeacherCourse[]>("/api/teacher/courses"),
    requestJson<TeacherSubmission[]>("/api/teacher/submissions"),
  ]);
  return { courses, submissions };
}

export function sendTeacherMutation(
  url: string,
  method: TeacherMutationMethod,
  body?: Record<string, unknown>
) {
  return requestJson<unknown>(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
}

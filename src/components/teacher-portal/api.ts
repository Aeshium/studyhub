import type { TeacherCourse, TeacherMutationMethod, TeacherSubmission } from "./types";

function getErrorMessage(payload: unknown, fallback: string) {
  if (payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string") {
    return payload.error;
  }
  return fallback;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: "no-store", ...init });
  const responseText = await response.text();
  let payload: unknown = null;
  if (responseText.trim()) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      if (response.ok) {
        throw new Error("Máy chủ trả về dữ liệu không hợp lệ. Hãy tải lại trang hoặc kiểm tra log server.");
      }
    }
  } else if (response.ok) {
    throw new Error("Máy chủ trả về phản hồi rỗng. Hãy tải lại trang hoặc kiểm tra log server.");
  }
  if (!response.ok) {
    throw new Error(getErrorMessage(payload, `Máy chủ gặp lỗi (HTTP ${response.status}). Hãy kiểm tra log server.`));
  }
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

"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchTeacherPortalData, sendTeacherMutation } from "./api";
import type { TeacherMutationMethod } from "./types";

export function useTeacherPortalData() {
  const [courses, setCourses] = useState<Awaited<ReturnType<typeof fetchTeacherPortalData>>["courses"]>([]);
  const [submissions, setSubmissions] = useState<Awaited<ReturnType<typeof fetchTeacherPortalData>>["submissions"]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    setError("");
    try {
      const data = await fetchTeacherPortalData();
      setCourses(data.courses);
      setSubmissions(data.submissions);
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không tải được dữ liệu cổng giáo viên.");
      return false;
    } finally {
      if (!quiet) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchTeacherPortalData()
      .then((data) => {
        if (!active) return;
        setCourses(data.courses);
        setSubmissions(data.submissions);
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : "Không tải được dữ liệu cổng giáo viên.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const mutate = useCallback(async (
    url: string,
    method: TeacherMutationMethod,
    body: Record<string, unknown> | undefined,
    successMessage: string
  ) => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await sendTeacherMutation(url, method, body);
      setNotice(successMessage);
      await refresh(true);
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không cập nhật được nội dung.");
      return false;
    } finally {
      setBusy(false);
    }
  }, [refresh]);

  return {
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
  };
}

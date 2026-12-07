export type ExamWindowStatus = "upcoming" | "open" | "closed";

export function getExamWindowStatus(
  now: Date,
  opensAt: Date,
  closesAt: Date | null
): ExamWindowStatus {
  if (now < opensAt) return "upcoming";
  if (closesAt && now >= closesAt) return "closed";
  return "open";
}

export function getAssignmentAttemptExpiresAt(
  startedAt: Date,
  durationSec: number,
  dueAt: Date | null
): Date | null {
  const deadlines = [
    durationSec > 0 ? startedAt.getTime() + durationSec * 1000 : null,
    dueAt?.getTime() ?? null,
  ].filter((deadline): deadline is number => deadline !== null);
  return deadlines.length > 0 ? new Date(Math.min(...deadlines)) : null;
}

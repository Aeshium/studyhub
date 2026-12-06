import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { assignments, courses, feedbacks, lessons, users } from "@/db/schema";
import { Activity, ArrowRight, BookOpen, GraduationCap, MessageSquare, Users } from "lucide-react";
import { PortalBadge } from "@/components/portal-primitives";

export const metadata: Metadata = { title: "Quản trị hệ thống" };
export const dynamic = "force-dynamic";

const ROLE_LABELS = {
  student: "học sinh",
  teacher: "giáo viên",
  admin: "quản trị viên",
} as const;

const FEEDBACK_TYPE_LABELS = {
  bug: "báo lỗi",
  feature: "góp ý tính năng",
  other: "ý kiến khác",
} as const;

function formatDateTime(value: Date) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(value);
}

export default async function AdminPage() {
  const [
    [students],
    [teachers],
    [courseCount],
    [lessonCount],
    [assignmentCount],
    [pendingFeedback],
    recentUsers,
    recentFeedbacks,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(users).where(eq(users.role, "student")),
    db.select({ count: sql<number>`count(*)::int` }).from(users).where(eq(users.role, "teacher")),
    db.select({ count: sql<number>`count(*)::int` }).from(courses),
    db.select({ count: sql<number>`count(*)::int` }).from(lessons),
    db.select({ count: sql<number>`count(*)::int` }).from(assignments),
    db.select({ count: sql<number>`count(*)::int` }).from(feedbacks).where(eq(feedbacks.status, "pending")),
    db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(5),
    db
      .select({
        id: feedbacks.id,
        type: feedbacks.type,
        content: feedbacks.content,
        status: feedbacks.status,
        createdAt: feedbacks.createdAt,
        userName: users.name,
      })
      .from(feedbacks)
      .leftJoin(users, eq(feedbacks.userId, users.id))
      .orderBy(desc(feedbacks.createdAt))
      .limit(5),
  ]);

  const cards = [
    { title: "Học sinh", count: students.count, caption: "Tổng số tài khoản", icon: Users },
    { title: "Giáo viên", count: teachers.count, caption: "Tổng số tài khoản", icon: GraduationCap },
    { title: "Khóa học", count: courseCount.count, caption: `${lessonCount.count} bài học · ${assignmentCount.count} bài tập`, icon: BookOpen },
    { title: "Phản hồi chờ", count: pendingFeedback.count, caption: "Cần được xem xét", icon: MessageSquare },
  ] as const;

  const activities = [
    ...recentUsers.map((user) => ({
      id: `user-${user.id}`,
      title: `Tài khoản ${ROLE_LABELS[user.role]} mới`,
      detail: `${user.name} · ${user.email}`,
      createdAt: user.createdAt,
      href: "/admin/users",
      label: "Tài khoản",
      tone: "info" as const,
      icon: Users,
    })),
    ...recentFeedbacks.map((feedback) => ({
      id: `feedback-${feedback.id}`,
      title: "Phản hồi mới",
      detail: `${feedback.userName ?? "Tài khoản đã xóa"} · ${FEEDBACK_TYPE_LABELS[feedback.type]} · ${feedback.content.slice(0, 90)}`,
      createdAt: feedback.createdAt,
      href: "/admin/feedbacks",
      label: "Phản hồi",
      tone: feedback.status === "pending" ? "warning" as const : "success" as const,
      icon: MessageSquare,
    })),
  ]
    .sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime())
    .slice(0, 6);

  return (
    <div className="portal-content mx-auto max-w-7xl">
      <header className="portal-page-heading">
        <p className="text-xs font-bold tracking-[0.16em] text-cyan-200 uppercase">Quản trị</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">Tổng quan hệ thống</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Tổng quan dữ liệu và lối tắt quản lý StudyHub.</p>
      </header>

      <section aria-label="Thống kê hệ thống" className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ title, count, caption, icon: Icon }) => (
          <article key={title} className="portal-stat-card">
            <div className="flex items-start justify-between gap-4">
              <p className="text-sm font-semibold text-slate-400">{title}</p>
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-cyan-300/10 text-cyan-200">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 text-4xl font-black tracking-tight text-white tabular-nums">{count}</p>
            <p className="mt-1.5 text-xs leading-5 text-slate-400">{caption}</p>
          </article>
        ))}
      </section>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(19rem,0.75fr)]">
        <section className="portal-panel min-w-0 p-4 sm:p-6" aria-labelledby="admin-activity-title">
          <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Tài khoản & phản hồi</p>
              <h2 id="admin-activity-title" className="mt-1.5 text-xl font-bold text-white">Hoạt động gần đây</h2>
            </div>
            <Activity className="mt-1 h-5 w-5 shrink-0 text-cyan-200" aria-hidden="true" />
          </div>
          {activities.length > 0 ? (
            <ul className="mt-2 divide-y divide-white/[0.06]">
              {activities.map(({ id, title, detail, createdAt, href, label, tone, icon: Icon }) => (
                <li key={id}>
                  <Link href={href} className="flex min-w-0 items-start gap-3 rounded-lg px-2 py-4 transition hover:bg-white/[0.03]">
                    <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/[0.04] text-cyan-200">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-white">{title}</span>
                        <PortalBadge tone={tone}>{label}</PortalBadge>
                      </span>
                      <span className="mt-1 block break-words text-sm text-slate-400">{detail}</span>
                      <time className="mt-1.5 block text-xs text-slate-500" dateTime={createdAt.toISOString()}>
                        {formatDateTime(createdAt)}
                      </time>
                    </span>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="portal-empty-state mt-4">Chưa có tài khoản mới hoặc phản hồi gần đây.</p>
          )}
        </section>

        <section className="portal-panel p-4 sm:p-6" aria-labelledby="admin-quick-actions-title">
          <div className="border-b border-white/[0.08] pb-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Điều hướng</p>
            <h2 id="admin-quick-actions-title" className="mt-1.5 text-xl font-bold text-white">Lối tắt quản lý</h2>
          </div>
          <div className="mt-4 grid gap-3">
            {[
              { href: "/admin/users", label: "Quản lý tài khoản", description: "Vai trò, trạng thái và mật khẩu", icon: Users },
              { href: "/admin/feedbacks", label: "Xử lý phản hồi", description: "Xem nội dung và cập nhật trạng thái", icon: MessageSquare },
              { href: "/teacher", label: "Cổng giáo viên", description: "Khóa học, bài tập và bài nộp", icon: BookOpen },
            ].map(({ href, label, description, icon: Icon }) => (
              <Link key={href} href={href} className="portal-action-link">
                <span className="flex min-w-0 items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-cyan-300/10 text-cyan-200">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-white">{label}</span>
                    <span className="mt-1 block text-xs text-slate-400">{description}</span>
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-cyan-200" aria-hidden="true" />
              </Link>
            ))}
          </div>
          <p className="mt-5 border-t border-white/[0.08] pt-4 text-xs leading-relaxed text-slate-500">
            Quyền truy cập được kiểm tra trên máy chủ bằng session của StudyHub. Bảng dữ liệu này không dùng Supabase Auth.
          </p>
        </section>
      </div>
    </div>
  );
}

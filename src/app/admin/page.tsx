import type { Metadata } from "next";
import Link from "next/link";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { assignments, courses, feedbacks, lessons, users } from "@/db/schema";
import { ArrowRight, BookOpen, GraduationCap, MessageSquare, Users } from "lucide-react";

export const metadata: Metadata = { title: "Quản trị hệ thống" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [[students], [teachers], [courseCount], [lessonCount], [assignmentCount], [pendingFeedback]] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(users).where(sql`${users.role} = 'student' and ${users.isActive} = true`),
    db.select({ count: sql<number>`count(*)::int` }).from(users).where(sql`${users.role} = 'teacher' and ${users.isActive} = true`),
    db.select({ count: sql<number>`count(*)::int` }).from(courses),
    db.select({ count: sql<number>`count(*)::int` }).from(lessons),
    db.select({ count: sql<number>`count(*)::int` }).from(assignments),
    db.select({ count: sql<number>`count(*)::int` }).from(feedbacks).where(sql`${feedbacks.status} = 'pending'`),
  ]);
  const cards = [
    { title: "Học sinh", count: students.count, caption: "Tài khoản đang hoạt động", icon: Users },
    { title: "Giáo viên", count: teachers.count, caption: "Tài khoản đang hoạt động", icon: GraduationCap },
    { title: "Khóa học", count: courseCount.count, caption: `${lessonCount.count} bài học · ${assignmentCount.count} bài tập`, icon: BookOpen },
    { title: "Phản hồi chờ", count: pendingFeedback.count, caption: "Cần được xem xét", icon: MessageSquare },
  ] as const;
  return (
    <div className="portal-content mx-auto max-w-7xl">
      <header className="portal-page-heading">
        <p className="text-xs font-bold tracking-[0.16em] text-cyan-200 uppercase">Quản trị</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">Tổng quan hệ thống</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Quản lý tài khoản, xem nội dung học tập và xử lý phản hồi.</p>
      </header>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ title, count, caption, icon: Icon }, index) => (
          <article key={title} className="portal-stat-card" style={{ animationDelay: `${index * 45}ms` }}>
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
      </div>
      <section className="portal-panel mt-7 p-5 sm:p-7">
        <div className="border-b border-white/[0.08] pb-4">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Lối tắt</p>
          <h2 className="mt-1.5 text-xl font-black text-white">Bắt đầu quản lý</h2>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[
            { href: "/admin/users", label: "Quản lý tài khoản", description: "Vai trò, trạng thái và mật khẩu" },
            { href: "/admin/feedbacks", label: "Xem phản hồi", description: "Theo dõi và xử lý ý kiến" },
            { href: "/teacher", label: "Mở cổng giáo viên", description: "Khóa học, bài tập và bài nộp" },
          ].map((action) => (
            <Link key={action.href} href={action.href} className="portal-action-link">
              <span className="min-w-0">
                <span className="block font-bold text-white">{action.label}</span>
                <span className="mt-1 block text-xs text-slate-400">{action.description}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-cyan-200" aria-hidden="true" />
            </Link>
          ))}
        </div>
        <p className="mt-5 border-t border-white/[0.08] pt-4 text-xs leading-relaxed text-slate-500">
          Quyền truy cập được kiểm tra trên máy chủ bằng session của StudyHub. Bảng Supabase này không dùng Supabase Auth, vì vậy không thể dùng auth.uid() để viết RLS cho từng tài khoản ứng dụng.
        </p>
      </section>
    </div>
  );
}

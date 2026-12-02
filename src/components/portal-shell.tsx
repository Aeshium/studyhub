"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BookOpen, GraduationCap, LayoutDashboard, MessageSquare, Users } from "lucide-react";
import { PortalPageTransition } from "@/components/portal-page-transition";
import { PortalLogoutButton } from "@/components/portal-logout-button";
import type { UserRole } from "@/db/schema";

const PORTAL_LINKS = {
  admin: [
    { href: "/admin", label: "Tổng quan", icon: LayoutDashboard },
    { href: "/admin/users", label: "Tài khoản", icon: Users },
    { href: "/admin/feedbacks", label: "Phản hồi", icon: MessageSquare },
    { href: "/teacher", label: "Cổng giáo viên", icon: BookOpen },
  ],
  teacher: [
    { href: "/teacher", label: "Khóa học", icon: BookOpen },
  ],
} as const;

const PAGE_TITLES: Record<string, string> = {
  "/admin": "Tổng quan hệ thống",
  "/admin/users": "Tài khoản người dùng",
  "/admin/feedbacks": "Phản hồi người dùng",
  "/teacher": "Khóa học & bài tập",
};

export function PortalShell({
  type,
  role,
  children,
}: {
  type: keyof typeof PORTAL_LINKS;
  role: UserRole;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isAdminPortal = type === "admin";
  const isAdminUser = role === "admin";
  const title = PAGE_TITLES[pathname] ?? (isAdminPortal ? "Quản trị hệ thống" : "Cổng giáo viên");
  const navLinkClass = (active: boolean) =>
    `group flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
      active
        ? "border-cyan-300/20 bg-cyan-300/10 text-white"
        : "border-transparent text-slate-400 hover:border-white/10 hover:bg-white/[0.045] hover:text-white"
    }`;

  return (
    <div className="portal-root min-h-svh bg-slate-950 text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/[0.07] bg-slate-900 px-4 py-6 lg:block">
        <Link href={isAdminPortal ? "/admin" : "/teacher"} className="flex items-center gap-3 rounded-xl px-2 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-300 text-slate-950">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span className="text-xl font-black tracking-tight text-white">Study<span className="text-cyan-300">Hub</span></span>
        </Link>
        <div className="mt-8 border-b border-white/[0.08] px-3 pb-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Khu vực
          </p>
          <p className="mt-1.5 text-sm font-bold text-slate-200">
            {isAdminPortal ? "Quản trị hệ thống" : "Cổng giáo viên"}
          </p>
        </div>
        <nav aria-label={isAdminPortal ? "Điều hướng quản trị" : "Điều hướng giáo viên"} className="mt-5 space-y-1.5">
          {PORTAL_LINKS[type].map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined} className={navLinkClass(active)}>
                <Icon className={`h-4 w-4 ${active ? "text-cyan-200" : "text-slate-500 group-hover:text-slate-200"}`} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="absolute inset-x-4 bottom-5 border-t border-white/[0.08] pt-4">
          {isAdminUser ? (
            isAdminPortal
              ? <PortalLogoutButton label="← Về Đăng Nhập" />
              : <Link href="/admin" className="inline-flex min-h-10 items-center rounded-lg px-3 text-xs font-semibold text-slate-400 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-300">← Về không gian quản lý</Link>
          ) : <PortalLogoutButton />}
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-slate-900/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:ml-64 lg:px-9">
        <div className="flex min-h-10 items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
              {isAdminPortal ? "Admin Portal" : "Teacher Portal"}
            </p>
            <h1 className="mt-0.5 truncate text-base font-bold text-white sm:text-lg">{title}</h1>
          </div>
          <div className="hidden items-center gap-2 text-xs text-slate-500 lg:flex">
            <span>StudyHub</span><span aria-hidden="true">/</span><span className="text-slate-300">{title}</span>
          </div>
        </div>
        <nav aria-label={isAdminPortal ? "Điều hướng quản trị" : "Điều hướng giáo viên"} className="portal-mobile-nav mt-3 flex items-center gap-2 overflow-x-auto pb-0.5 lg:hidden">
          {PORTAL_LINKS[type].map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined} className={navLinkClass(active)}>
                <Icon className={`h-4 w-4 ${active ? "text-cyan-200" : "text-slate-500"}`} />
                {label}
              </Link>
            );
          })}
          {isAdminUser
            ? isAdminPortal
              ? <PortalLogoutButton compact label="Về Đăng Nhập" />
              : <Link href="/admin" className="inline-flex min-h-11 shrink-0 items-center rounded-xl border border-white/10 px-3 text-xs font-semibold text-slate-400 hover:bg-white/5 hover:text-white">Quản trị</Link>
            : <PortalLogoutButton compact />}
        </nav>
      </header>
      <main className="min-h-[calc(100svh-72px)] px-4 py-6 sm:px-6 sm:py-8 lg:ml-64 lg:px-9 lg:py-9">
        <PortalPageTransition>{children}</PortalPageTransition>
      </main>
    </div>
  );
}

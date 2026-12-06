"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { PortalHeader } from "@/components/portal-header";
import { PortalPageTransition } from "@/components/portal-page-transition";
import { PortalSidebar } from "@/components/portal-sidebar";
import type { PortalType } from "@/components/portal-sidebar";
import type { UserRole } from "@/db/schema";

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
  type: PortalType;
  role: UserRole;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement | null>(null);
  const title = PAGE_TITLES[pathname] ?? (type === "admin" ? "Quản trị hệ thống" : "Cổng giáo viên");

  const closeMobileNav = useCallback((restoreFocus = false) => {
    setMobileNavOpen(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => mobileMenuButtonRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const sidebar = sidebarRef.current;
    if (!sidebar) return;

    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMobileNav(true);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(
        sidebar.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)')
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [closeMobileNav, mobileNavOpen]);

  return (
    <div
      className="portal-root"
      data-sidebar-collapsed={sidebarCollapsed ? "true" : "false"}
      data-portal-type={type}
    >
      <PortalSidebar
        type={type}
        role={role}
        pathname={pathname}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileNavOpen}
        sidebarRef={sidebarRef}
        closeButtonRef={closeButtonRef}
        onClose={() => closeMobileNav(true)}
        onNavigate={() => closeMobileNav()}
      />
      <div className="portal-main-shell" inert={mobileNavOpen}>
        <PortalHeader
          type={type}
          title={title}
          collapsed={sidebarCollapsed}
          mobileNavOpen={mobileNavOpen}
          mobileMenuButtonRef={mobileMenuButtonRef}
          onToggleSidebar={() => setSidebarCollapsed((current) => !current)}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />
        <main className="portal-main-content">
          <PortalPageTransition>{children}</PortalPageTransition>
        </main>
      </div>
    </div>
  );
}

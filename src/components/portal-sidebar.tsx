import Link from "next/link";
import type { RefObject } from "react";
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  Users,
  X,
} from "lucide-react";
import type { UserRole } from "@/db/schema";
import { PortalLogoutButton } from "@/components/portal-logout-button";
import { PortalIconButton } from "@/components/portal-primitives";

export type PortalType = "admin" | "teacher";

const PORTAL_LINKS = {
  admin: [
    { href: "/admin", label: "Tổng quan", icon: LayoutDashboard },
    { href: "/admin/users", label: "Tài khoản", icon: Users },
    { href: "/admin/feedbacks", label: "Phản hồi", icon: MessageSquare },
    { href: "/teacher", label: "Cổng giáo viên", icon: BookOpen },
  ],
  teacher: [{ href: "/teacher", label: "Khóa học", icon: BookOpen }],
} as const;

export function PortalSidebar({
  type,
  role,
  pathname,
  collapsed,
  mobileOpen,
  sidebarRef,
  closeButtonRef,
  onClose,
  onNavigate,
}: {
  type: PortalType;
  role: UserRole;
  pathname: string;
  collapsed: boolean;
  mobileOpen: boolean;
  sidebarRef: RefObject<HTMLElement | null>;
  closeButtonRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onNavigate: () => void;
}) {
  const isAdminUser = role === "admin";
  const isAdminPortal = type === "admin";

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="portal-sidebar-backdrop"
          aria-label="Đóng menu điều hướng"
          onClick={onClose}
        />
      )}
      <aside
        id="portal-sidebar"
        ref={sidebarRef}
        className="portal-sidebar"
        data-collapsed={collapsed ? "true" : "false"}
        data-mobile-open={mobileOpen ? "true" : "false"}
        aria-label={isAdminPortal ? "Điều hướng quản trị" : "Điều hướng giáo viên"}
        role={mobileOpen ? "dialog" : undefined}
        aria-modal={mobileOpen ? true : undefined}
      >
        <div className="portal-sidebar__brand-row">
          <Link
            href={isAdminPortal ? "/admin" : "/teacher"}
            className="portal-sidebar__brand-link"
            aria-label="StudyHub"
            title={collapsed && !mobileOpen ? "StudyHub" : undefined}
            onClick={onNavigate}
          >
            <span className="portal-sidebar__brand-mark" aria-hidden="true">
              <GraduationCap size={21} />
            </span>
            <span className="portal-sidebar__brand-name">
              Study<span>Hub</span>
            </span>
          </Link>
          <PortalIconButton
            ref={closeButtonRef}
            label="Đóng menu điều hướng"
            className="portal-sidebar__close"
            onClick={onClose}
          >
            <X size={19} aria-hidden="true" />
          </PortalIconButton>
        </div>

        <div className="portal-sidebar__section">
          <p className="portal-sidebar__section-label">Khu vực</p>
          <p className="portal-sidebar__section-name">
            {isAdminPortal ? "Quản trị hệ thống" : "Cổng giáo viên"}
          </p>
        </div>

        <nav className="portal-sidebar__nav">
          {PORTAL_LINKS[type].map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                title={collapsed && !mobileOpen ? label : undefined}
                data-tooltip={label}
                onClick={onNavigate}
                className="portal-nav-link"
              >
                <Icon size={19} aria-hidden="true" />
                <span className="portal-nav-label">{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="portal-sidebar__footer">
          {isAdminUser && !isAdminPortal ? (
            <Link
              href="/admin"
              className="portal-admin-link"
              aria-label="Về không gian quản lý"
              title={collapsed && !mobileOpen ? "Quản trị" : undefined}
              data-tooltip="Quản trị"
              onClick={onNavigate}
            >
              <LayoutDashboard size={18} aria-hidden="true" />
              <span className="portal-nav-label">Quản trị</span>
            </Link>
          ) : (
            <PortalLogoutButton
              label={isAdminUser ? "← Về Đăng Nhập" : "Đăng xuất"}
              compact={collapsed && !mobileOpen}
              iconOnly={collapsed && !mobileOpen}
            />
          )}
        </div>
      </aside>
    </>
  );
}

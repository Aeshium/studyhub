import type { RefObject } from "react";
import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { PortalIconButton, PortalBadge } from "@/components/portal-primitives";
import type { PortalType } from "@/components/portal-sidebar";

export function PortalHeader({
  type,
  title,
  collapsed,
  mobileNavOpen,
  mobileMenuButtonRef,
  onToggleSidebar,
  onOpenMobileNav,
}: {
  type: PortalType;
  title: string;
  collapsed: boolean;
  mobileNavOpen: boolean;
  mobileMenuButtonRef: RefObject<HTMLButtonElement | null>;
  onToggleSidebar: () => void;
  onOpenMobileNav: () => void;
}) {
  const portalLabel = type === "admin" ? "Admin Portal" : "Teacher Portal";
  const toggleLabel = collapsed ? "Mở rộng thanh điều hướng" : "Thu gọn thanh điều hướng";

  return (
    <header className="portal-header">
      <div className="portal-header__leading">
        <PortalIconButton
          ref={mobileMenuButtonRef}
          label="Mở menu điều hướng"
          className="portal-mobile-menu-trigger"
          aria-controls="portal-sidebar"
          aria-expanded={mobileNavOpen}
          onClick={onOpenMobileNav}
        >
          <Menu size={20} aria-hidden="true" />
        </PortalIconButton>
        <PortalIconButton
          label={toggleLabel}
          className="portal-desktop-sidebar-toggle"
          aria-controls="portal-sidebar"
          aria-expanded={!collapsed}
          onClick={onToggleSidebar}
        >
          {collapsed
            ? <PanelLeftOpen size={19} aria-hidden="true" />
            : <PanelLeftClose size={19} aria-hidden="true" />}
        </PortalIconButton>
        <div className="portal-header__title-group">
          <p className="portal-header__breadcrumb">
            <span>StudyHub</span>
            <span aria-hidden="true">/</span>
            <span>{portalLabel}</span>
          </p>
          <h1 className="portal-header__title">{title}</h1>
        </div>
      </div>
      <PortalBadge tone={type === "admin" ? "info" : "neutral"}>
        {type === "admin" ? "ADMIN" : "TEACHER"}
      </PortalBadge>
    </header>
  );
}

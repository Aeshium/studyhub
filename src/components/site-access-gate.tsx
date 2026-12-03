"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { CenteredLoading } from "@/components/centered-loading";
import { hasValidGuestSession, safeNextPath } from "@/lib/guest-session";
import { roleHomePath } from "@/lib/role-access";

const AUTH_PATHS = new Set([
  "/dang-nhap",
  "/dang-ky",
  "/quen-mat-khau",
  "/dat-lai-mat-khau",
]);

export function SiteAccessGate({
  children,
  isTransitioning = false,
  onAccessResolved,
}: {
  children: ReactNode;
  isTransitioning?: boolean;
  onAccessResolved?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);
  const isAuthPage = AUTH_PATHS.has(pathname);
  const isStaffPath =
    pathname === "/admin" || pathname.startsWith("/admin/") ||
    pathname === "/teacher" || pathname.startsWith("/teacher/");

  useEffect(() => {
    let active = true;
    let guestAccess = false;

    async function checkAccess() {
      if (pathname === "/") {
        setAllowed(true);
        onAccessResolved?.();
        return;
      }

      if (!isAuthPage && !isStaffPath && hasValidGuestSession()) {
        guestAccess = true;
        setAllowed(true);
        onAccessResolved?.();
        return;
      }

      setAllowed(false);
      try {
        const response = await fetch("/api/auth/session");
        const { user }: { user?: { role?: "student" | "teacher" | "admin" } | null } = await response.json();
        if (!active) return;
        if (user) {
          if (isAuthPage) {
            router.replace(
              user.role === "teacher" || user.role === "admin"
                ? roleHomePath(user.role)
                : safeNextPath(new URLSearchParams(window.location.search).get("next"))
            );
          } else {
            setAllowed(true);
            onAccessResolved?.();
          }
          return;
        }

        if (pathname === "/") {
          setAllowed(true);
          onAccessResolved?.();
          return;
        }

        guestAccess = hasValidGuestSession();
        if (isAuthPage) {
          setAllowed(true);
          onAccessResolved?.();
          return;
        }
        if (guestAccess && !isStaffPath) {
          setAllowed(true);
          onAccessResolved?.();
          return;
        }
        const next = `${pathname}${window.location.search}`;
        router.replace(`/dang-nhap?next=${encodeURIComponent(next)}`);
      } catch (error) {
        console.error("Không kiểm tra được phiên truy cập:", error);
        if (active) {
          if (isAuthPage) setAllowed(true);
          else router.replace("/dang-nhap");
          if (isAuthPage) onAccessResolved?.();
        }
      }
    }

    void checkAccess();

    const checkGuestExpiry = () => {
      if (guestAccess && !hasValidGuestSession()) {
        guestAccess = false;
        if (!isAuthPage) {
          setAllowed(false);
          window.location.assign("/dang-nhap");
        }
      }
    };
    const interval = window.setInterval(checkGuestExpiry, 15_000);
    window.addEventListener("focus", checkGuestExpiry);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", checkGuestExpiry);
    };
  }, [isAuthPage, isStaffPath, onAccessResolved, pathname, router]);

  if (!allowed) {
    return isTransitioning ? null : <CenteredLoading />;
  }
  return <>{children}</>;
}

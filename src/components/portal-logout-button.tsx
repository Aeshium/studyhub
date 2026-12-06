"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";

export function PortalLogoutButton({
  compact = false,
  iconOnly = false,
  label = "Đăng xuất",
}: {
  compact?: boolean;
  iconOnly?: boolean;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      const result: { error?: string } = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không thể đăng xuất. Vui lòng thử lại.");
      window.location.assign("/dang-nhap");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không thể đăng xuất. Vui lòng thử lại.");
      setBusy(false);
    }
  }

  return (
    <div className="portal-logout">
      <button
        type="button"
        onClick={() => void logout()}
        disabled={busy}
        aria-label={iconOnly ? label : undefined}
        title={iconOnly ? label : undefined}
        className={`portal-logout-button ${compact ? "portal-logout-button--compact" : ""} ${iconOnly ? "portal-logout-button--icon" : ""}`}
      >
        {iconOnly && <LogOut size={18} aria-hidden="true" />}
        <span className={iconOnly ? "portal-logout-label sr-only" : "portal-logout-label"}>
          {busy ? "Đang đăng xuất..." : label}
        </span>
      </button>
      {error && <p role="alert" className="portal-logout-error">{error}</p>}
    </div>
  );
}

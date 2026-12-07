"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle, X } from "lucide-react";
import { PortalButton, PortalIconButton } from "@/components/portal-primitives";

export type TeacherConfirmation = {
  title: string;
  description: string;
  confirmLabel: string;
  confirmVariant?: "danger" | "primary";
  onConfirm: () => void | Promise<void>;
};

export type TeacherDeleteRequest = Omit<TeacherConfirmation, "onConfirm"> & {
  url: string;
  successMessage: string;
};

export function TeacherConfirmDialog({
  confirmation,
  busy,
  error,
  onClose,
}: {
  confirmation: TeacherConfirmation | null;
  busy: boolean;
  error: string;
  onClose: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!confirmation) return;
    cancelRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [confirmation, busy, onClose]);

  if (!confirmation) return null;

  return (
    <div
      className="portal-dialog-backdrop fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="teacher-confirm-title"
        aria-describedby="teacher-confirm-description"
        className="portal-editor-dialog w-full max-w-lg rounded-2xl border border-white/10 bg-slate-900 p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-start gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-rose-400/10 text-rose-200">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <h2 id="teacher-confirm-title" className="text-lg font-bold text-white">{confirmation.title}</h2>
              <PortalIconButton label="Đóng hộp thoại" disabled={busy} onClick={onClose} className="-mr-2 -mt-2">
                <X className="h-4 w-4" aria-hidden="true" />
              </PortalIconButton>
            </div>
            <p id="teacher-confirm-description" className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-400">
              {confirmation.description}
            </p>
          </div>
        </div>
        {error && <p role="alert" className="portal-message-error mt-4">{error}</p>}
        <div className="mt-6 flex flex-col-reverse justify-end gap-2 sm:flex-row">
          <PortalButton ref={cancelRef} disabled={busy} onClick={onClose}>Hủy</PortalButton>
          <PortalButton variant={confirmation.confirmVariant ?? "danger"} loading={busy} onClick={() => void confirmation.onConfirm()}>
            {confirmation.confirmLabel}
          </PortalButton>
        </div>
      </section>
    </div>
  );
}

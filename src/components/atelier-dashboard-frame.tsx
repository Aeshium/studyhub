"use client";

import { useRef, type ReactNode } from "react";
import { AtelierCursor } from "@/components/atelier-cursor";

export function AtelierDashboardFrame({ children }: { children: ReactNode }) {
  const dashboardRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={dashboardRef} className="atelier-dashboard mx-auto max-w-6xl px-4 pt-24 pb-20 sm:px-6">
      <AtelierCursor containerRef={dashboardRef} />
      {children}
    </div>
  );
}

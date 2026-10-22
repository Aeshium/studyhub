"use client";

import { useRef, type ReactNode } from "react";
import { AtelierCursor } from "@/components/atelier-cursor";

export function AtelierPageFrame({ children }: { children: ReactNode }) {
  const pageRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={pageRef} className="atelier-dashboard atelier-page-shell">
      <AtelierCursor containerRef={pageRef} />
      {children}
    </div>
  );
}

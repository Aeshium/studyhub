"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";

export function AtelierLoadingScreen({ isComplete = false }: { isComplete?: boolean }) {
  const screenRef = useRef<HTMLDivElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);
  const accessibleProgressRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const screen = screenRef.current;
    if (!screen) return;

    let lastAnnouncedMilestone = 0;
    const updateProgress = (value: number) => {
      screen.style.setProperty("--loading-progress", `${value}%`);
      const roundedValue = Math.round(value);
      const label = `${String(roundedValue).padStart(2, "0")}%`;
      if (progressTextRef.current) progressTextRef.current.textContent = label;
      const milestone = value === 100 ? 100 : Math.floor(roundedValue / 25) * 25;
      if (milestone > lastAnnouncedMilestone && accessibleProgressRef.current) {
        accessibleProgressRef.current.textContent =
          `Đang tải trang: ${String(milestone).padStart(2, "0")}%`;
        lastAnnouncedMilestone = milestone;
      }
    };

    if (isComplete) {
      updateProgress(100);
      return;
    }

    const startedAt = performance.now();
    let lastUpdateAt = startedAt;
    let frame = 0;
    const advance = (now: number) => {
      const nextProgress = Math.min(90, ((now - startedAt) / 450) * 90);
      if (now - lastUpdateAt >= 50 || nextProgress === 90) {
        updateProgress(nextProgress);
        lastUpdateAt = now;
      }
      if (nextProgress < 90) frame = window.requestAnimationFrame(advance);
    };
    frame = window.requestAnimationFrame(advance);
    return () => window.cancelAnimationFrame(frame);
  }, [isComplete]);

  return (
    <div
      ref={screenRef}
      className="atelier-transition-screen"
      data-complete={isComplete}
      role="status"
      aria-live="polite"
      style={{ "--loading-progress": "0%" } as CSSProperties}
    >
      <span ref={accessibleProgressRef} className="sr-only">Đang tải trang: 0%</span>
      <div className="atelier-transition-grid" aria-hidden="true" />
      <div className="atelier-transition-shapes" aria-hidden="true">
        <span className="atelier-transition-shape atelier-transition-shape-one" />
        <span className="atelier-transition-shape atelier-transition-shape-two" />
        <span className="atelier-transition-shape atelier-transition-shape-three" />
        <span className="atelier-transition-shape atelier-transition-shape-four" />
        <span className="atelier-transition-shape atelier-transition-shape-five" />
        <span className="atelier-transition-shape atelier-transition-shape-six" />
      </div>
      <div className="atelier-transition-content">
        <header className="atelier-transition-header">
          <span>STUDYHUB / KHÔNG GIAN HỌC TẬP</span>
          <span>ĐANG CHUẨN BỊ</span>
        </header>
        <div className="atelier-transition-title">
          <p>CHUYỂN ĐỘNG</p>
          <h1>TRANG MỚI<span>.</span></h1>
        </div>
        <div className="atelier-transition-progress">
          <div className="atelier-transition-track" aria-hidden="true">
            <span className="atelier-transition-rider atelier-transition-rider-one" />
            <span className="atelier-transition-rider atelier-transition-rider-two" />
            <span className="atelier-transition-rider atelier-transition-rider-three" />
            <span className="atelier-transition-marker" aria-hidden="true">
              <span>01</span>
            </span>
          </div>
          <div className="atelier-transition-caption">
            <span>ĐANG TẢI NỘI DUNG</span>
            <span ref={progressTextRef}>0%</span>
          </div>
        </div>
        <footer className="atelier-transition-footer">
          <span>EDITORIAL LEARNING EXPERIENCE</span>
          <span>01 — 01</span>
        </footer>
      </div>
    </div>
  );
}

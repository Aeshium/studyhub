"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight, History, Search, Trophy } from "lucide-react";
import {
  ASSIGNMENT_SUBJECTS,
  getSubjectTopicLinks,
  type SubjectTopicData,
} from "@/lib/subjects";

function useSubjectTopicData() {
  const [topics, setTopics] = useState<SubjectTopicData[]>([]);

  useEffect(() => {
    let active = true;
    void fetch("/api/topics", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Topic request failed with HTTP ${response.status}.`);
        const data: unknown = await response.json();
        if (!Array.isArray(data)) throw new Error("Topic response must be an array.");
        return data as SubjectTopicData[];
      })
      .then((data) => {
        if (active) setTopics(data);
      })
      .catch((error: unknown) => {
        console.error("Không tải được danh sách chuyên đề cho menu:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  return topics;
}

export function SubjectNavigationMenu({ isGuest = false }: { isGuest?: boolean }) {
  const [open, setOpen] = useState(false);
  const [activeSubject, setActiveSubject] = useState<string | null>(null);
  const topics = useSubjectTopicData();

  function closeMenu() {
    setOpen(false);
    setActiveSubject(null);
  }

  return (
    <div
      className="relative hidden lg:block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={closeMenu}
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
      >
        Chuyên đề
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <div className={`${open ? "visible opacity-100" : "invisible pointer-events-none opacity-0"} absolute left-0 top-full z-[80] w-[min(92vw,250px)] pt-2 transition duration-150`}>
        <div className="rounded-2xl border border-white/10 bg-ink-950/95 p-2 shadow-2xl shadow-black/40 backdrop-blur-xl">
          <div className="space-y-1">
            {ASSIGNMENT_SUBJECTS.map((subject) => (
              <div
                key={subject.id}
                className="relative"
                onMouseEnter={() => setActiveSubject(subject.id)}
                onMouseLeave={() => setActiveSubject(null)}
                onFocus={() => setActiveSubject(subject.id)}
              >
                <Link
                  href={isGuest ? `/?guest=1#subject-${subject.id}` : `/#subject-${subject.id}`}
                  onClick={closeMenu}
                  aria-expanded={activeSubject === subject.id}
                  className="atelier-nav-menu-item flex items-center justify-between gap-2 rounded-xl px-3 py-3 text-sm font-bold text-slate-200 transition-colors hover:bg-white/8 hover:text-white"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span aria-hidden="true">{subject.icon}</span>
                    <span className="truncate">{subject.shortLabel}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                </Link>
                <div className={`${activeSubject === subject.id ? "visible opacity-100" : "invisible pointer-events-none opacity-0"} absolute left-full top-0 z-[81] w-[min(52vw,370px)] rounded-2xl border border-white/10 bg-ink-950/98 p-2 shadow-2xl shadow-black/40 transition duration-150`}>
                  <p className="px-3 py-2 text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">
                    {subject.label}
                  </p>
                  {getSubjectTopicLinks(subject.id, topics).map((topic) => (
                    <Link
                      key={topic.id}
                      href={topic.href}
                      onClick={closeMenu}
                      className="atelier-nav-menu-item block rounded-lg px-3 py-2 text-sm text-slate-300 transition-colors hover:bg-white/8 hover:text-white focus-visible:bg-white/8 focus-visible:text-white"
                    >
                      {topic.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
            <Link
              href={isGuest ? "/?guest=1#chuyen-de" : "/#chuyen-de"}
              onClick={closeMenu}
              className="atelier-nav-menu-item mt-2 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-cyan-100 hover:bg-white/5 hover:text-white"
            >
              Xem toàn bộ chuyên đề <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SubjectNavigationMobile({
  isGuest = false,
  onNavigate,
}: {
  isGuest?: boolean;
  onNavigate: () => void;
}) {
  const topics = useSubjectTopicData();

  return (
    <details className="group rounded-xl">
      <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl px-4 py-3 text-sm font-medium text-slate-300 hover:bg-white/5">
        Chuyên đề
        <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="space-y-2 px-2 pb-2">
        {ASSIGNMENT_SUBJECTS.map((subject) => (
          <details key={subject.id} className="group/subject rounded-lg border border-white/8 bg-white/[0.025]">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-3 text-sm font-bold text-slate-200">
              <span><span aria-hidden="true">{subject.icon}</span> {subject.label}</span>
              <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open/subject:rotate-180" />
            </summary>
            <div className="space-y-1 px-2 pb-2">
              <Link
                href={isGuest ? `/?guest=1#subject-${subject.id}` : `/#subject-${subject.id}`}
                onClick={onNavigate}
                className="atelier-nav-menu-item block rounded-lg px-3 py-2 text-xs font-bold text-cyan-200 hover:bg-white/5"
              >
                Xem tất cả {subject.shortLabel}
              </Link>
              {getSubjectTopicLinks(subject.id, topics).map((topic) => (
                <Link
                  key={topic.id}
                  href={topic.href}
                  onClick={onNavigate}
                  className="atelier-nav-menu-item block rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white"
                >
                  {topic.label}
                </Link>
              ))}
            </div>
          </details>
        ))}
        <Link
          href={isGuest ? "/?guest=1#chuyen-de" : "/#chuyen-de"}
          onClick={onNavigate}
          className="atelier-nav-menu-item block rounded-lg px-3 py-2 text-sm font-bold text-cyan-200 hover:bg-white/5"
        >
          Xem toàn bộ chuyên đề
        </Link>
      </div>
    </details>
  );
}

export function SearchRankNavigationMenu({ onNavigate }: { onNavigate?: () => void }) {
  const [open, setOpen] = useState(false);

  function closeMenu() {
    setOpen(false);
    onNavigate?.();
  }

  return (
    <>
      <div
        className="relative hidden lg:block"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        <button
          type="button"
          aria-haspopup="true"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
        >
          Tra cứu &amp; Bảng xếp hạng
          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        <div className={`${open ? "visible opacity-100" : "invisible pointer-events-none opacity-0"} absolute right-0 top-full z-[80] w-64 pt-2 transition duration-150`}>
          <div className="rounded-2xl border border-white/10 bg-ink-950/95 p-2 shadow-2xl shadow-black/40 backdrop-blur-xl">
            <Link href="/tra-cuu" onClick={closeMenu} className="atelier-nav-menu-item flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-300 hover:bg-white/8 hover:text-white">
              <Search className="h-4 w-4 text-cyan-200" />
              Tra cứu câu hỏi
            </Link>
            <Link href="/bang-xep-hang" onClick={closeMenu} className="atelier-nav-menu-item flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-300 hover:bg-white/8 hover:text-white">
              <Trophy className="h-4 w-4 text-amber-200" />
              Bảng xếp hạng
            </Link>
            <Link href="/lich-su" onClick={closeMenu} className="atelier-nav-menu-item flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-300 hover:bg-white/8 hover:text-white">
              <History className="h-4 w-4 text-cyan-200" />
              Lịch sử
            </Link>
          </div>
        </div>
      </div>
      <details className="group rounded-xl lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl px-4 py-3 text-sm font-medium text-slate-300 hover:bg-white/5">
          Tra cứu &amp; Bảng xếp hạng
          <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
        </summary>
        <div className="space-y-1 px-2 pb-2">
          <Link href="/tra-cuu" onClick={closeMenu} className="atelier-nav-menu-item flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-300 hover:bg-white/5">
            <Search className="h-4 w-4" /> Tra cứu câu hỏi
          </Link>
          <Link href="/bang-xep-hang" onClick={closeMenu} className="atelier-nav-menu-item flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-300 hover:bg-white/5">
            <Trophy className="h-4 w-4" /> Bảng xếp hạng
          </Link>
          <Link href="/lich-su" onClick={closeMenu} className="atelier-nav-menu-item flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-300 hover:bg-white/5">
            <History className="h-4 w-4" /> Lịch sử
          </Link>
        </div>
      </details>
    </>
  );
}

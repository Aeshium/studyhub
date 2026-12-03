"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AtelierLoadingScreen } from "@/components/atelier-loading-screen";
import { SiteFooter } from "@/components/site-footer";
import { SiteNavbar } from "@/components/site-navbar";
import { SiteAccessGate } from "@/components/site-access-gate";
import { scrollToElement } from "@/lib/lenis";

type PageTransition = {
  targetPath: string;
  startedAt: number;
  routeReady: boolean;
  accessReady: boolean;
  complete: boolean;
};

const MIN_PAGE_TRANSITION_MS = 80;
const PAGE_TRANSITION_FADE_MS = 120;

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const [transition, setTransition] = useState<PageTransition | null>(null);
  const transitionRef = useRef<PageTransition | null>(null);
  const isAuthPage = pathname === "/dang-nhap" || pathname === "/dang-ky";
  const isHomePage = pathname === "/";
  const isPortalPage = pathname === "/admin" || pathname.startsWith("/admin/") ||
    pathname === "/teacher" || pathname.startsWith("/teacher/");

  const updateTransition = useCallback((next: PageTransition | null) => {
    transitionRef.current = next;
    setTransition(next);
  }, []);

  const handleAccessResolved = useCallback(() => {
    const current = transitionRef.current;
    if (current && !current.accessReady) {
      updateTransition({ ...current, accessReady: true });
    }
  }, [updateTransition]);

  useEffect(() => {
    pathnameRef.current = pathname;
    const current = transitionRef.current;
    if (current && current.targetPath !== pathname) {
      updateTransition({
        ...current,
        targetPath: pathname,
        routeReady: true,
        accessReady: false,
      });
    } else if (current && !current.routeReady) {
      updateTransition({ ...current, routeReady: true });
    }
  }, [pathname, updateTransition]);

  useEffect(() => {
    function startPageTransition(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
      ) return;

      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (
        !anchor ||
        anchor.target && anchor.target !== "_self" ||
        anchor.hasAttribute("download") ||
        anchor.hasAttribute("data-no-page-transition")
      ) return;

      const destination = new URL(anchor.href, window.location.href);
      if (
        destination.origin !== window.location.origin ||
        destination.pathname === pathnameRef.current
      ) return;

      updateTransition({
        targetPath: destination.pathname,
        startedAt: performance.now(),
        routeReady: false,
        accessReady: false,
        complete: false,
      });
    }

    document.addEventListener("click", startPageTransition, true);
    return () => document.removeEventListener("click", startPageTransition, true);
  }, [updateTransition]);

  useEffect(() => {
    if (!transition) return;
    if (transition.complete) {
      const hideTimeout = window.setTimeout(
        () => updateTransition(null),
        PAGE_TRANSITION_FADE_MS + 10
      );
      return () => window.clearTimeout(hideTimeout);
    }
    if (!transition.routeReady || !transition.accessReady) return;

    const remaining = Math.max(
      0,
      MIN_PAGE_TRANSITION_MS - (performance.now() - transition.startedAt)
    );
    const completeTimeout = window.setTimeout(() => {
      const current = transitionRef.current;
      if (current) updateTransition({ ...current, complete: true });
    }, remaining);
    return () => window.clearTimeout(completeTimeout);
  }, [transition, updateTransition]);

  useEffect(() => {
    let observer: MutationObserver | null = null;

    const stopObserving = () => {
      observer?.disconnect();
      observer = null;
    };

    function scrollToTopicsWhenReady() {
      if (pathname !== "/" || window.location.hash !== "#chuyen-de") {
        stopObserving();
        return;
      }
      const scrollTo = (target: HTMLElement) => {
        stopObserving();
        window.requestAnimationFrame(() => {
          scrollToElement(target, { offset: -84, duration: 1.1 });
        });
      };

      const target = document.getElementById("chuyen-de");
      if (target) {
        scrollTo(target);
        return;
      }

      if (!observer) {
        observer = new MutationObserver(() => {
          const renderedTarget = document.getElementById("chuyen-de");
          if (renderedTarget) scrollTo(renderedTarget);
        });
        observer.observe(document.body, { childList: true, subtree: true });
      }
    }
    window.addEventListener("hashchange", scrollToTopicsWhenReady);
    let hashWaitFrame = 0;
    const pendingNavigation =
      pathname === "/" &&
      window.sessionStorage.getItem("ontin-scroll-to-topics") === "true";
    if (pendingNavigation) {
      window.sessionStorage.removeItem("ontin-scroll-to-topics");
      let attempts = 0;
      const waitForHash = () => {
        if (window.location.hash === "#chuyen-de") {
          scrollToTopicsWhenReady();
          return;
        }
        if (attempts++ < 300) {
          hashWaitFrame = window.requestAnimationFrame(waitForHash);
        }
      };
      waitForHash();
    } else {
      scrollToTopicsWhenReady();
    }
    return () => {
      stopObserving();
      window.cancelAnimationFrame(hashWaitFrame);
      window.removeEventListener("hashchange", scrollToTopicsWhenReady);
    };
  }, [pathname]);

  return (
    <>
      <span className="atelier-dashboard atelier-theme-anchor" aria-hidden="true" />
      {!isAuthPage && !isPortalPage && !isHomePage && <SiteNavbar />}
      <SiteAccessGate
        isTransitioning={transition !== null}
        onAccessResolved={handleAccessResolved}
      >
        {children}
      </SiteAccessGate>
      {!isAuthPage && !isPortalPage && !isHomePage && <SiteFooter />}
      {transition && <AtelierLoadingScreen isComplete={transition.complete} />}
    </>
  );
}

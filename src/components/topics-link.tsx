"use client";

import Link from "next/link";
import type { MouseEvent, MouseEventHandler, ReactNode } from "react";
import { scrollToElement } from "@/lib/lenis";

type TopicsLinkProps = {
  children: ReactNode;
  className?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  href?: string;
};

export function TopicsLink({
  children,
  className,
  onClick,
  href = "/#chuyen-de",
}: TopicsLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    if (window.location.pathname !== "/") {
      window.sessionStorage.setItem("ontin-scroll-to-topics", "true");
      return;
    }

    event.preventDefault();
    const target = document.getElementById("chuyen-de");
    if (!target) {
      window.location.hash = "chuyen-de";
      return;
    }

    const destination = new URL(href, window.location.href);
    if (
      destination.search === "" &&
      new URLSearchParams(window.location.search).get("guest") === "1"
    ) {
      destination.search = window.location.search;
    }
    if (window.location.hash !== "#chuyen-de" || window.location.search !== destination.search) {
      destination.hash = "chuyen-de";
      window.history.pushState(null, "", `${destination.pathname}${destination.search}${destination.hash}`);
    }
    scrollToElement(target, { offset: -84, duration: 1.1 });
  }

  return (
    <Link
      href={href}
      scroll={false}
      className={className}
      onClick={handleClick}
    >
      {children}
    </Link>
  );
}

"use client";

import { useEffect, useRef, type RefObject } from "react";

export function AtelierCursor({
  containerRef,
}: {
  containerRef: RefObject<HTMLDivElement | null>;
}) {
  const cursorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const cursor = cursorRef.current;
    if (!container || !cursor) return;

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      const target = event.target;
      if (!(target instanceof Element) || !container?.contains(target)) return;

      container.classList.add("has-atelier-cursor");
      cursor?.classList.toggle(
        "is-interactive",
        Boolean(target.closest("a, button, input, select, textarea, [role='button']"))
      );
      cursor?.style.setProperty("--cursor-x", `${event.clientX}px`);
      cursor?.style.setProperty("--cursor-y", `${event.clientY}px`);
    }

    function onPointerLeave() {
      container?.classList.remove("has-atelier-cursor");
      cursor?.classList.remove("is-interactive");
    }

    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);
    return () => {
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      container.classList.remove("has-atelier-cursor");
    };
  }, [containerRef]);

  return <span ref={cursorRef} className="atelier-cursor" aria-hidden="true" />;
}

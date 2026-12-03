"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setLenisInstance } from "@/lib/lenis";

gsap.registerPlugin(ScrollTrigger);

export function LenisProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      anchors: { offset: -84, duration: 1.1 },
      lerp: 0.1,
      smoothWheel: true,
      respectReducedMotion: true,
    });
    const unsubscribe = lenis.on("scroll", ScrollTrigger.update);
    setLenisInstance(lenis);

    return () => {
      unsubscribe();
      setLenisInstance(null);
      lenis.destroy();
    };
  }, []);

  return children;
}

import type Lenis from "lenis";

let lenisInstance: Lenis | null = null;

export function setLenisInstance(instance: Lenis | null) {
  lenisInstance = instance;
}

export function scrollToElement(
  element: HTMLElement,
  options: { offset?: number; duration?: number } = {}
) {
  if (lenisInstance) {
    lenisInstance.scrollTo(element, options);
    return;
  }

  element.scrollIntoView({ behavior: "smooth", block: "start" });
}

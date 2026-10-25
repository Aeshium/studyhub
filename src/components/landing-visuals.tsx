"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type PixelRevealImageProps = {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  cardIndex: number;
  aspectRatio: number;
};

export function PixelRevealImage({
  src,
  alt,
  sizes,
  priority = false,
  cardIndex,
  aspectRatio,
}: PixelRevealImageProps) {
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const frameElement = frame.current;
    const canvasElement = canvas.current;
    if (!frameElement || !canvasElement) return;

    const context = canvasElement.getContext("2d");
    if (!context) return;

    const source = new window.Image();
    source.src = src;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let progress = reducedMotion ? 1 : 0;
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    const lowResolution = document.createElement("canvas");
    const lowContext = lowResolution.getContext("2d");

    const render = () => {
      if (!source.complete || !source.naturalWidth || !width || !height) return;

      const pixelSize = Math.max(1, Math.round(25 * (1 - progress)));
      const columns = Math.max(1, Math.ceil(width / pixelSize));
      const rows = Math.max(1, Math.ceil(height / pixelSize));
      lowResolution.width = columns;
      lowResolution.height = rows;
      if (lowContext) {
        lowContext.imageSmoothingEnabled = true;
        lowContext.drawImage(source, 0, 0, columns, rows);
      }

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.imageSmoothingEnabled = false;
      context.drawImage(lowResolution, 0, 0, width, height);

      if (progress > 0.12 && progress < 1) {
        const tileColumns = 16;
        const tileRows = 22;
        const revealProgress = Math.min(1, (progress - 0.12) / 0.72);
        const scatter = (1 - revealProgress) * 18;
        for (let row = 0; row < tileRows; row += 1) {
          for (let column = 0; column < tileColumns; column += 1) {
            const seed = (column * 37 + row * 73 + cardIndex * 113) % 997;
            const threshold = seed / 997;
            if (threshold > revealProgress) continue;

            const x = (column / tileColumns) * width;
            const y = (row / tileRows) * height;
            const tileWidth = width / tileColumns + 1;
            const tileHeight = height / tileRows + 1;
            const sourceX = (x / width) * source.naturalWidth;
            const sourceY = (y / height) * source.naturalHeight;
            const sourceWidth = (tileWidth / width) * source.naturalWidth;
            const sourceHeight = (tileHeight / height) * source.naturalHeight;
            const offsetX = (((seed % 9) - 4) / 4) * scatter;
            const offsetY = ((((seed * 7) % 9) - 4) / 4) * scatter;
            context.imageSmoothingEnabled = true;
            context.drawImage(
              source,
              sourceX,
              sourceY,
              sourceWidth,
              sourceHeight,
              x + offsetX,
              y + offsetY,
              tileWidth,
              tileHeight
            );
          }
        }
      } else if (progress >= 1) {
        context.imageSmoothingEnabled = true;
        context.drawImage(source, 0, 0, width, height);
      }
    };

    const resizeObserver = new ResizeObserver(([entry]) => {
      if (!entry) return;
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvasElement.width = Math.round(width * pixelRatio);
      canvasElement.height = Math.round(height * pixelRatio);
      render();
    });
    resizeObserver.observe(frameElement);

    const imageReady = () => {
      frameElement.dataset.pixelReady = "true";
      render();
      ScrollTrigger.refresh();
    };
    source.addEventListener("load", imageReady);
    if (source.complete && source.naturalWidth) imageReady();

    const trigger = reducedMotion
      ? null
      : ScrollTrigger.create({
          trigger: frameElement,
          start: "top 82%",
          end: "center 42%",
          scrub: 0.7,
          onUpdate: (self) => {
            progress = self.progress;
            render();
          },
        });

    return () => {
      resizeObserver.disconnect();
      source.removeEventListener("load", imageReady);
      trigger?.kill();
    };
  }, [cardIndex, src]);

  return (
    <div ref={frame} className="landing-pixel-frame" style={{ aspectRatio }}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="landing-pixel-fallback"
      />
      <canvas ref={canvas} className="landing-pixel-canvas" aria-hidden="true" />
    </div>
  );
}

export function PixelTransition({ variant }: { variant: "team" | "cta" }) {
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = grid.current;
    if (!element) return;

    const rows = 7;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let columns = 0;
    let animation: gsap.core.Tween | undefined;

    const updateGrid = (force = false) => {
      const nextColumns = window.innerWidth < 760 ? 24 : window.innerWidth < 1200 ? 30 : 40;
      if (!force && nextColumns === columns) return;
      columns = nextColumns;
      animation?.kill();
      animation?.scrollTrigger?.kill();
      element.replaceChildren();

      for (let row = 0; row < rows; row += 1) {
        const density = row === rows - 1 ? 1 : row < 2 ? (row === 0 ? 0.14 : 0.19) : 0.5;
        for (let column = 0; column < columns; column += 1) {
          if (Math.random() >= density) continue;
          const pixel = document.createElement("span");
          const isAccent = row !== rows - 1 && Math.random() < 0.1;
          const color = isAccent ? "accent" : row === rows - 1 || Math.random() < 0.68 ? "lower" : "upper";
          const baseline = row === rows - 1 ? " landing-pixel-cell--baseline" : "";
          pixel.className = `landing-pixel-cell landing-pixel-cell--${color}${baseline}`;
          pixel.style.gridColumn = String(column + 1);
          pixel.style.gridRow = String(row + 1);
          element.append(pixel);
        }
      }

      const pixels = Array.from(element.querySelectorAll<HTMLElement>(".landing-pixel-cell"));
      gsap.set(pixels, { clearProps: "transform" });
      if (motionPreference.matches) return;

      const animatedPixels = gsap.utils.shuffle(
        pixels.filter((pixel) => !pixel.classList.contains("landing-pixel-cell--baseline"))
      );
      animation = gsap.fromTo(
        animatedPixels,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          stagger: { each: 0.004, from: "start" },
          scrollTrigger: {
            trigger: element,
            start: "top bottom",
            end: "bottom 65%",
            scrub: true,
          },
        }
      );
      ScrollTrigger.refresh();
    };

    const handleResize = () => updateGrid();
    const handleMotionPreferenceChange = () => updateGrid(true);
    updateGrid();
    window.addEventListener("resize", handleResize);
    motionPreference.addEventListener("change", handleMotionPreferenceChange);
    return () => {
      window.removeEventListener("resize", handleResize);
      motionPreference.removeEventListener("change", handleMotionPreferenceChange);
      animation?.kill();
      animation?.scrollTrigger?.kill();
    };
  }, []);

  return (
    <div
      ref={grid}
      className={`landing-pixel-transition landing-pixel-transition-${variant}`}
      aria-hidden="true"
    />
  );
}

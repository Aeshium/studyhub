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

    const rowDensities = [0.1, 0.2, 0.5, 0.7, 1, 1];
    const rows = rowDensities.length;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let columns = 0;
    let animation: gsap.core.Tween | undefined;
    let resizeFrame = 0;

    const updateGrid = (force = false) => {
      const cellSize = Number.parseFloat(getComputedStyle(element).fontSize);
      const nextColumns = Math.ceil(element.clientWidth / cellSize);
      if (nextColumns === 0) return;
      if (!force && nextColumns === columns) return;
      columns = nextColumns;
      element.style.setProperty("--pixel-columns", String(columns));
      animation?.kill();
      animation?.scrollTrigger?.kill();
      element.replaceChildren();

      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          if (Math.random() >= rowDensities[row]) continue;
          const pixel = document.createElement("span");
          const isBaseline = row >= rows - 2;
          const isAccent = !isBaseline && Math.random() < 0.1;
          pixel.className = `landing-pixel-cell landing-pixel-cell--${isAccent ? "accent" : "lower"}`;
          pixel.style.gridColumn = String(column + 1);
          pixel.style.gridRow = String(row + 1);
          element.append(pixel);
        }
      }

      const pixels = Array.from(element.querySelectorAll<HTMLElement>(".landing-pixel-cell"));
      if (motionPreference.matches) return;

      const upperColor = getComputedStyle(element).getPropertyValue("--pixel-upper").trim();
      const targetColors = pixels.map((pixel) => getComputedStyle(pixel).backgroundColor);
      animation = gsap.fromTo(
        pixels,
        { backgroundColor: upperColor },
        {
          backgroundColor: (index) => targetColors[index],
          ease: "none",
          stagger: { each: 0.01, from: "random" },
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

    const handleResize = () => {
      window.cancelAnimationFrame(resizeFrame);
      resizeFrame = window.requestAnimationFrame(() => updateGrid());
    };
    const handleMotionPreferenceChange = () => updateGrid(true);
    const resizeObserver = new ResizeObserver(() => updateGrid());
    updateGrid();
    window.addEventListener("resize", handleResize);
    resizeObserver.observe(element);
    motionPreference.addEventListener("change", handleMotionPreferenceChange);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.cancelAnimationFrame(resizeFrame);
      resizeObserver.disconnect();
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

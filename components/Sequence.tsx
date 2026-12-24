"use client";

import { type MotionValue, useMotionValueEvent } from "motion/react";
import { useEffect, useRef } from "react";

const FRAMES = 47;
const src = (size: string, i: number) => `/sequence/${size}/${String(i).padStart(2, "0")}.webp`;

/** Every 16th frame first, then 8th, 4th... so scrubbing works before all frames arrive. */
function loadOrder() {
  const order = new Set<number>([0, FRAMES - 1]);
  for (let step = 16; step >= 1; step /= 2) for (let i = 0; i < FRAMES; i += step) order.add(i);
  return [...order];
}

/** The portrait plays frame by frame as `progress` goes from 0 to 1. */
export function Sequence({ progress, alt }: { progress: MotionValue<number>; alt: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frames = useRef<(HTMLImageElement | undefined)[]>([]);
  const drawn = useRef(-1);

  function draw(value: number) {
    const wanted = Math.round(Math.max(0, Math.min(1, value)) * (FRAMES - 1));
    let best = -1;
    for (let gap = 0; gap < FRAMES && best < 0; gap++) {
      if (frames.current[wanted - gap]) best = wanted - gap;
      else if (frames.current[wanted + gap]) best = wanted + gap;
    }
    const image = frames.current[best];
    const context = canvas.current?.getContext("2d");
    if (!image || !context || best === drawn.current) return;
    if (context.canvas.width !== image.naturalWidth) {
      context.canvas.width = image.naturalWidth;
      context.canvas.height = image.naturalHeight;
    }
    context.drawImage(image, 0, 0);
    drawn.current = best;
  }

  useMotionValueEvent(progress, "change", draw);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stopped = false;
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    const size = !saveData && innerHeight * (9 / 16) * devicePixelRatio > 560 ? "lg" : "sm";
    const queue = loadOrder();

    async function worker() {
      for (let i = queue.shift(); i !== undefined && !stopped; i = queue.shift()) {
        const image = new Image();
        image.src = src(size, i);
        try {
          await image.decode();
        } catch {
          continue;
        }
        if (stopped) return;
        frames.current[i] = image;
        drawn.current = -1;
        draw(progress.get());
      }
    }
    for (let n = 0; n < 4; n++) void worker();
    return () => {
      stopped = true;
      frames.current = [];
      drawn.current = -1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="sequence">
      <img src={src("lg", 0)} srcSet={`${src("sm", 0)} 480w, ${src("lg", 0)} 810w`} sizes="(max-width: 700px) 100vw, 56vh" alt={alt} fetchPriority="high" />
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}

"use client";

import { animate, motion, type MotionValue, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { type ReactNode, useEffect, useRef } from "react";

export const ease = [0.16, 1, 0.3, 1] as const;

/** Words rise out of a mask, one after another. */
export function RiseText({ text, delay = 0, onLoad = false }: { text: string; delay?: number; onLoad?: boolean }) {
  const shown = { y: "0%" };
  return text.split(" ").map((word, i) => (
    <span key={i}>
      <span className="mask">
        <motion.span
          initial={{ y: "110%" }}
          {...(onLoad ? { animate: shown } : { whileInView: shown, viewport: { once: true, margin: "0px 0px -8% 0px" } })}
          transition={{ duration: 0.9, ease, delay: delay + i * 0.05 }}
        >
          {word}
        </motion.span>
      </span>{" "}
    </span>
  ));
}

export function FadeUp({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.8, ease, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Each word brightens as the paragraph scrolls through the screen. */
export function ScrollText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className="scroll-text">
      {words.map((word, i) => (
        <LitWord key={i} progress={scrollYProgress} from={i / words.length} to={(i + 1) / words.length}>{word}</LitWord>
      ))}
    </p>
  );
}

function LitWord({ children, progress, from, to }: { children: string; progress: MotionValue<number>; from: number; to: number }) {
  const opacity = useTransform(progress, [from, to], [0.18, 1]);
  return <><motion.span style={{ opacity }}>{children}</motion.span>{" "}</>;
}

/** Counts up to values such as "299+" or "99%", keeping whatever surrounds the number. */
export function Counter({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const still = useReducedMotion();
  const match = /^(\D*)(\d+(?:\.\d+)?)(.*)$/.exec(value);
  const number = match?.[2];

  useEffect(() => {
    if (!seen || still || !match || !number) return;
    const decimals = number.split(".")[1]?.length ?? 0;
    const controls = animate(0, Number(number), {
      duration: 1.6,
      ease,
      onUpdate: (n) => {
        if (ref.current) ref.current.textContent = `${match[1]}${n.toFixed(decimals)}${match[3]}`;
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, still, value]);

  return <span ref={ref}>{value}</span>;
}

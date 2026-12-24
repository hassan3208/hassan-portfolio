"use client";

import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";

/** Drifts on its own and speeds up with the scroll. */
export function Marquee({ items }: { items: string[] }) {
  const still = useReducedMotion();
  const offset = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const x = useTransform(offset, (v) => `${v}%`);

  useAnimationFrame((_, delta) => {
    if (still) return;
    const push = Math.max(-6, Math.min(6, velocity.get() / 400));
    const step = (delta / 1000) * 2.2 * (1 + Math.abs(push)) * (push < 0 ? -1 : 1);
    // The track holds two identical halves, so wrapping at 50% is seamless.
    offset.set(((offset.get() - step) % 50) - (offset.get() - step > 0 ? 50 : 0));
  });

  if (!items.length) return null;
  const half = Array.from({ length: Math.ceil(12 / items.length) }, () => items).flat();
  return (
    <div className="marquee">
      <p className="sr-only">{items.join(", ")}</p>
      <motion.div className="marquee-track display" style={{ x }} aria-hidden="true">
        {[...half, ...half].map((item, i) => <span key={i}>{item}</span>)}
      </motion.div>
    </div>
  );
}

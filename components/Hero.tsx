"use client";

import { motion, type MotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { type CSSProperties, useRef } from "react";
import type { Profile, Service } from "@/lib/schema";
import { ease } from "./motion";
import { Sequence } from "./Sequence";
import { PageLink } from "./Shell";

const sideFade = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, ease, delay: 0.75 },
};

/** Pinned poster: scrolling plays the portrait, parts the name and swaps the lines. */
export function Hero({ profile, services }: { profile: Profile; services: Service[] }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.0005 });

  const left = useTransform(progress, [0, 0.3], ["0%", "-70%"]);
  const right = useTransform(progress, [0, 0.3], ["0%", "70%"]);
  const stretch = useTransform(progress, [0, 0.25], ["100%", "75%"]);
  const introFade = useTransform(progress, [0.03, 0.2], [1, 0]);
  const introEvents = useTransform(progress, (p) => (p > 0.15 ? "none" : "auto"));
  const nameFade = useTransform(progress, [0.12, 0.28], [1, 0]);
  const scale = useTransform(progress, [0, 1], [1, 1.08]);

  const lines = profile.heroLines;
  const start = 0.28;
  const span = (1 - start) / Math.max(1, lines.length);

  // Letter counts let the CSS fit any name to the screen width.
  const { firstName, lastName } = profile;
  const style = {
    height: `${160 + lines.length * 70}svh`,
    "--full": Math.max(8, firstName.length + lastName.length),
    "--longest": Math.max(5, firstName.length, lastName.length),
  } as CSSProperties;

  return (
    <section ref={ref} className="hero" style={style}>
      <div className="hero-stage">
        <motion.div className="hero-portrait" style={{ scale }}>
          <Sequence progress={progress} alt={`Portrait of ${profile.firstName} ${profile.lastName}`} />
        </motion.div>
        <div className="hero-shade" />

        {/* Wide screens only: fills the space beside the portrait. */}
        <motion.ul className="hero-side hero-services" aria-label="Services" {...sideFade}>
          {services.slice(0, 4).map((s) => <li key={s.title}><PageLink href="/services">{s.title}</PageLink></li>)}
        </motion.ul>
        <motion.dl className="hero-side hero-stats" {...sideFade}>
          {profile.stats.slice(0, 3).map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}
        </motion.dl>

        <div className="hero-bottom">
          <motion.h1 className="hero-name display" style={{ opacity: nameFade, fontStretch: stretch }}>
            <motion.span style={{ x: left }}><Letters text={profile.firstName} /></motion.span>{" "}
            <motion.span style={{ x: right }}><Letters text={profile.lastName} delay={0.18} /></motion.span>
          </motion.h1>
          <motion.div style={{ opacity: introFade, pointerEvents: introEvents }}>
            <motion.div
              className="hero-intro"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease, delay: 0.55 }}
            >
              <p>{profile.tagline}</p>
              <div className="actions">
                <PageLink href="/contact" className="btn btn-light">Start a project</PageLink>
                <PageLink href="/work" className="btn btn-ghost">View my work</PageLink>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {lines.map((line, i) => (
          <HeroLine key={line} progress={progress} from={start + i * span} to={start + (i + 1) * span} last={i === lines.length - 1}>
            {line}
          </HeroLine>
        ))}
      </div>
    </section>
  );
}

function Letters({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span className="mask" aria-hidden="true">
        {[...text].map((letter, i) => (
          <motion.span
            key={i}
            initial={{ y: "105%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 1.1, ease, delay: 0.1 + delay + i * 0.035 }}
          >
            {letter}
          </motion.span>
        ))}
      </span>
    </>
  );
}

function HeroLine({ children, progress, from, to, last }: { children: string; progress: MotionValue<number>; from: number; to: number; last: boolean }) {
  const edge = (to - from) * 0.25;
  const out = last ? 1 : 0;
  const opacity = useTransform(progress, [from, from + edge, to - edge, to], [0, 1, 1, out]);
  const y = useTransform(progress, [from, from + edge, to - edge, to], [80, 0, 0, last ? 0 : -80]);
  return <motion.p className="hero-line display" style={{ opacity, y }}>{children}</motion.p>;
}

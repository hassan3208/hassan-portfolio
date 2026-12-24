"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import type { Experience } from "@/lib/schema";
import { FadeUp } from "./motion";

export function Timeline({ items }: { items: Experience[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.7", "end 0.6"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 160, damping: 32 });
  return (
    <div className="timeline">
      <motion.div className="timeline-line" style={{ scaleY }} />
      <ol ref={ref}>
        {items.map((item, i) => (
          <li key={i}>
            <motion.i
              className="timeline-dot"
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, margin: "0px 0px -30% 0px" }}
              transition={{ type: "spring", stiffness: 300, damping: 18 }}
            />
            <FadeUp className="timeline-row">
              <p className="timeline-date">{item.start} to {item.end || "now"}</p>
              <div>
                <h2>{item.role}</h2>
                <p className="timeline-company">{[item.company, item.location].filter(Boolean).join(", ")}</p>
                {item.summary && <p>{item.summary}</p>}
                {item.highlights.length > 0 && <ul className="points">{item.highlights.map((h) => <li key={h}>{h}</li>)}</ul>}
                <Tags items={item.tech} />
              </div>
            </FadeUp>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Tags({ items }: { items: string[] }) {
  if (!items.length) return null;
  return <ul className="tags">{items.map((item) => <li key={item}>{item}</li>)}</ul>;
}

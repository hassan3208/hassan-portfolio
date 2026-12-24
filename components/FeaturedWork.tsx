"use client";

import { motion, type MotionValue, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import type { Project } from "@/lib/schema";
import { ProjectCover } from "./ProjectCover";
import { PageLink } from "./Shell";

/** Cards pin and stack on top of each other while scrolling. */
export function FeaturedWork({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <div ref={ref} className="stack">
      {projects.map((project, i) => (
        <StackCard key={project.slug} project={project} index={i} count={projects.length} progress={scrollYProgress} />
      ))}
    </div>
  );
}

function StackCard({ project, index, count, progress }: { project: Project; index: number; count: number; progress: MotionValue<number> }) {
  const scale = useTransform(progress, [index / count, 1], [1, 1 - (count - 1 - index) * 0.035]);
  return (
    <div className="stack-slot" style={{ paddingTop: `${index * 14}px` }}>
      <motion.article className="stack-card" style={{ scale }}>
        <PageLink href={`/work/${project.slug}`}>
          <ProjectCover project={project} />
          <div className="stack-info">
            <p>{project.category}</p>
            <h3 className="display">{project.title}</h3>
            <p>{project.summary}</p>
            <span className="btn btn-red">View project</span>
          </div>
        </PageLink>
      </motion.article>
    </div>
  );
}

"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Project } from "@/lib/schema";
import { ease } from "./motion";
import { ProjectCover } from "./ProjectCover";
import { PageLink } from "./Shell";

export function WorkGrid({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState("All");
  const categories = ["All", ...new Set(projects.map((p) => p.category))];
  const shown = projects.filter((p) => filter === "All" || p.category === filter);
  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects">
        {categories.map((category) => (
          <button key={category} type="button" aria-pressed={filter === category} onClick={() => setFilter(category)}>
            {filter === category && <motion.i layoutId="filter" transition={{ duration: 0.45, ease }} />}
            <span>{category}</span>
          </button>
        ))}
      </div>
      <div className="work-grid">
        <AnimatePresence mode="popLayout">
          {shown.map((project, i) => (
            <motion.article
              key={project.slug}
              layout
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.6, ease, delay: Math.min(i, 5) * 0.06 }}
            >
              <PageLink href={`/work/${project.slug}`} className="work-card">
                <ProjectCover project={project} eager={i < 2} />
                <div>
                  <h2>{project.title}</h2>
                  <span>{[project.category, project.year].filter(Boolean).join(", ")}</span>
                </div>
                <p>{project.summary}</p>
              </PageLink>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
      {projects.length === 0 && <p className="muted">New projects are on the way.</p>}
    </>
  );
}

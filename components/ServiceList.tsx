"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Service } from "@/lib/schema";
import { ease } from "./motion";

export function ServiceList({ services }: { services: Service[] }) {
  const [open, setOpen] = useState(0);
  return (
    <ul className="services">
      {services.map((service, i) => (
        <li key={i} data-open={open === i}>
          <h3>
            <button type="button" className="display" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              <span>{service.title}</span>
              <i aria-hidden="true" />
            </button>
          </h3>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div
                className="service-body"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.5, ease }}
              >
                <div>
                  <p>{service.summary}</p>
                  <ul className="points">{service.points.map((p) => <li key={p}>{p}</li>)}</ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </li>
      ))}
    </ul>
  );
}

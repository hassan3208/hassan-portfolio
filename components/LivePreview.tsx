"use client";

import { AnimatePresence, motion } from "motion/react";
import { type MouseEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { ease } from "./motion";

const SITE_WIDTH = 1280;
const BAR = 42;
/** Remembers the answer per link, so hovering again is instant. */
const answers = new Map<string, Promise<boolean>>();

function canEmbed(slug: string, url: string) {
  const known = answers.get(url);
  if (known) return known;
  const answer = fetch(`/api/preview/${slug}`)
    .then((r) => r.json())
    .then((data) => data.embed === true)
    .catch(() => {
      answers.delete(url);
      return false;
    });
  answers.set(url, answer);
  return answer;
}

type Props = { slug: string; url: string; /** Click anywhere on the preview, not just the button. */ opensSite?: boolean };

/**
 * With a mouse, hovering a project cover slides up its live site. Touch screens keep the cover;
 * they and keyboards use the "Visit site" link on the project page.
 */
export function LivePreview({ slug, url, opensSite = false }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const hover = useRef(0);
  const timer = useRef(0);
  const [size, setSize] = useState<{ scale: number; height: number } | null>(null);
  const [embed, setEmbed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => () => {
    clearTimeout(timer.current);
    hover.current = -1;
  }, []);

  function enter(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    const current = ++hover.current;
    // A short wait, so sweeping the mouse across the page loads nothing.
    timer.current = window.setTimeout(async () => {
      if (!box.current) return;
      const scale = box.current.offsetWidth / SITE_WIDTH;
      setSize({ scale, height: (box.current.offsetHeight - BAR) / scale });
      const allowed = await canEmbed(slug, url);
      if (hover.current === current) setEmbed(allowed);
    }, 180);
  }

  function leave() {
    hover.current++;
    clearTimeout(timer.current);
    setSize(null);
    setEmbed(false);
    setLoaded(false);
  }

  // Covers often sit inside a link to the project page, so this can't be a link itself.
  function open(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div
      ref={box}
      className="preview"
      data-opens={opensSite && size !== null}
      onPointerEnter={enter}
      onPointerLeave={leave}
      onClick={opensSite && size ? open : undefined}
      aria-hidden="true"
    >
      <AnimatePresence>
        {size && (
          <motion.div
            key="bar"
            className="preview-bar"
            data-loading={embed && !loaded}
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.45, ease }}
          >
            <span>{new URL(url).hostname.replace(/^www\./, "")}</span>
            <span className="preview-open" onClick={open}>
              Open site
              <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" /></svg>
            </span>
          </motion.div>
        )}
        {size && embed && (
          <motion.div
            key="site"
            className="preview-site"
            initial={{ y: "102%" }}
            animate={{ y: loaded ? 0 : "102%" }}
            exit={{ y: "102%" }}
            transition={{ duration: 0.75, ease }}
          >
            <iframe
              src={url}
              title=""
              tabIndex={-1}
              sandbox="allow-scripts allow-same-origin"
              referrerPolicy="no-referrer"
              onLoad={() => setLoaded(true)}
              style={{ width: SITE_WIDTH, height: size.height, transform: `scale(${size.scale})` }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

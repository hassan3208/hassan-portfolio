"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Profile } from "@/lib/schema";
import { pages } from "@/lib/site";
import { PageLink, useShell } from "./Shell";

export function Header({ name, socials }: { name: string; socials: Profile["socials"] }) {
  const pathname = usePathname();
  const { pauseScroll } = useShell();
  const { scrollY } = useScroll();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    setSolid(y > 40);
    if (Math.abs(y - previous) > 4) setHidden(y > previous && y > 300);
  });

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    pauseScroll(true);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    // The menu only exists on small screens, so close it if the window grows.
    const wide = matchMedia("(min-width: 861px)");
    const onWide = () => wide.matches && setOpen(false);
    addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      pauseScroll(false);
      removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open, pauseScroll]);

  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header className="header" data-hidden={hidden && !open} data-solid={solid && !open}>
        <PageLink href="/" className="logo" aria-label={`${name}, home`}>{name}</PageLink>
        <nav className="nav" aria-label="Main">
          {pages.slice(1, -1).map((page) => (
            <PageLink key={page.href} href={page.href} aria-current={isCurrent(page.href) ? "page" : undefined}>
              {page.label}
            </PageLink>
          ))}
        </nav>
        <PageLink href="/contact" className="btn btn-light header-cta">Start a project</PageLink>
        <button
          ref={toggle}
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          <i /><i />
        </button>
      </header>
      <div id="menu" className="menu" data-open={open} inert={!open}>
        <nav aria-label="Mobile">
          {pages.map((page, i) => (
            <PageLink
              key={page.href}
              href={page.href}
              style={{ transitionDelay: open ? `${120 + i * 45}ms` : "0ms" }}
              aria-current={isCurrent(page.href) ? "page" : undefined}
              onClick={() => page.href === pathname && setOpen(false)}
            >
              {page.label}
            </PageLink>
          ))}
        </nav>
        <div className="menu-social">
          {socials.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.label}</a>)}
        </div>
      </div>
    </>
  );
}

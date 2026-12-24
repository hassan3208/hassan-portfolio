"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { MotionConfig } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ComponentProps, createContext, type MouseEvent, type ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import { pages } from "@/lib/site";

const COVER_MS = 520;
const REVEAL_MS = 650;

type Curtain = { state: "idle" | "cover" | "reveal"; label: string };
const ShellContext = createContext<{ go: (href: string) => void; pauseScroll: (paused: boolean) => void }>({
  go: () => {},
  pauseScroll: () => {},
});
export const useShell = () => useContext(ShellContext);

const prefersLessMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Smooth scrolling plus the red curtain that sweeps between pages. */
export function Shell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useRef<Lenis | null>(null);
  const timers = useRef<number[]>([]);
  const covering = useRef(false);
  const [curtain, setCurtain] = useState<Curtain>({ state: "idle", label: "" });

  useEffect(() => {
    if (prefersLessMotion()) return;
    const instance = new Lenis({ autoRaf: true, lerp: 0.11 });
    lenis.current = instance;
    return () => {
      instance.destroy();
      lenis.current = null;
    };
  }, []);

  const later = useCallback((run: () => void, ms: number) => {
    timers.current.push(window.setTimeout(run, ms));
  }, []);

  const reveal = useCallback(() => {
    if (!covering.current) return;
    covering.current = false;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setCurtain((c) => ({ ...c, state: "reveal" }));
    later(() => setCurtain({ state: "idle", label: "" }), REVEAL_MS);
  }, [later]);

  const go = useCallback(
    (href: string) => {
      if (covering.current) return;
      if (prefersLessMotion()) return router.push(href);
      covering.current = true;
      const page = pages.find((p) => p.href === href);
      setCurtain({ state: "cover", label: page?.label ?? "Work" });
      later(() => router.push(href), COVER_MS);
      // Never leave the curtain down if a page fails to load.
      later(reveal, 6000);
    },
    [later, reveal, router],
  );

  useEffect(() => {
    if (!covering.current) return;
    window.scrollTo(0, 0);
    lenis.current?.scrollTo(0, { immediate: true, force: true });
    lenis.current?.resize();
    const frame = requestAnimationFrame(reveal);
    return () => cancelAnimationFrame(frame);
  }, [pathname, reveal]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const pauseScroll = useCallback((paused: boolean) => {
    if (paused) lenis.current?.stop();
    else lenis.current?.start();
    document.documentElement.style.overflow = paused ? "hidden" : "";
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ShellContext value={{ go, pauseScroll }}>
        {children}
        <div className="curtain" data-state={curtain.state} aria-hidden="true">
          <span className="display">{curtain.label}</span>
        </div>
      </ShellContext>
    </MotionConfig>
  );
}

/** A normal link that plays the page transition. New-tab clicks still work as usual. */
export function PageLink({ onClick, href, ...rest }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const { go } = useShell();
  const pathname = usePathname();
  function handle(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (href === pathname) return;
    event.preventDefault();
    go(href);
  }
  return <Link {...rest} href={href} onClick={handle} />;
}

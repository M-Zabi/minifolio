"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { animate, motion, useMotionValue, type AnimationPlaybackControls } from "motion/react";

/**
 * A vermilion hairline that runs across the top of the viewport while a route loads:
 * it starts on any internal link click and completes when the new pathname commits.
 */
export function RouteProgress() {
  const pathname = usePathname();
  const scaleX = useMotionValue(0);
  const opacity = useMotionValue(0);
  const running = useRef(false);
  const controls = useRef<AnimationPlaybackControls[]>([]);

  const stopAll = () => {
    controls.current.forEach((c) => c.stop());
    controls.current = [];
  };

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as Element | null)?.closest?.("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download") || anchor.hasAttribute("data-no-progress")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;

      stopAll();
      running.current = true;
      scaleX.set(0);
      opacity.set(1);
      controls.current.push(
        animate(scaleX, [0, 0.35, 0.86], { duration: 5, times: [0, 0.06, 1], ease: [0.16, 1, 0.3, 1] })
      );
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [opacity, scaleX]);

  useEffect(() => {
    if (!running.current) return;
    running.current = false;
    stopAll();
    controls.current.push(
      animate(scaleX, 1, { duration: 0.25, ease: [0.25, 1, 0.5, 1] }),
      animate(opacity, 0, { duration: 0.35, delay: 0.25 })
    );
  }, [pathname, opacity, scaleX]);

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[150] h-[2px] origin-left bg-vermilion shadow-[0_0_10px_var(--vermilion)] print:hidden"
      style={{ scaleX, opacity }}
    />
  );
}

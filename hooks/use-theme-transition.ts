"use client";

import { useCallback } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";

export type ThemeChoice = "light" | "dark" | "system";

function resolve(choice: ThemeChoice) {
  if (choice !== "system") return choice;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * Switches theme with an ink-spreading circular reveal from the pointer origin
 * (View Transitions API). Falls back to an instant switch when unsupported or
 * when the user prefers reduced motion.
 */
export function useThemeTransition() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  const changeTheme = useCallback(
    (choice: ThemeChoice, origin?: { x: number; y: number }) => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const next = resolve(choice);
      const sameLook = next === resolvedTheme;

      if (reduce || sameLook || typeof document.startViewTransition !== "function") {
        setTheme(choice);
        return;
      }

      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? 0;
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

      const transition = document.startViewTransition(() => {
        flushSync(() => setTheme(choice));
        document.documentElement.classList.toggle("dark", next === "dark");
        document.documentElement.style.colorScheme = next;
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            {
              duration: 650,
              easing: "cubic-bezier(0.16, 1, 0.3, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {});
    },
    [resolvedTheme, setTheme]
  );

  return { theme: (theme ?? "light") as ThemeChoice, resolvedTheme, changeTheme };
}

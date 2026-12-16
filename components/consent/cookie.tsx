"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { COOKIE } from "@/components/consent/cookie-shader";
import { cn } from "@/lib/utils";
import { createProgram, isReady, releaseContext } from "@/lib/webgl";

/** The cookie. `bites` takes a mouthful each time it goes up. Decorative; a flat drawing stands in without WebGL 2. */
export function Cookie({ bites = 0, className }: { bites?: 0 | 1 | 2; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const latest = useRef({ bites: 0, dark: false });
  const nudge = useRef<() => void>(() => {});
  const dark = useTheme().resolvedTheme === "dark";

  useEffect(() => {
    latest.current = { bites, dark };
    nudge.current();
  }, [bites, dark]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
    if (!host || !canvas || !gl) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const program = createProgram(gl, COOKIE);
    const pointer = { x: 0, y: 0 };
    const now = { x: 0, y: 0, bite: 0 };
    let frame = 0;
    let poll = 0;
    let last = 0;
    let time = 1;
    let at: Record<string, WebGLUniformLocation | null> = {};

    const draw = () => {
      const size = Math.max(2, Math.round(host.clientWidth * Math.min(window.devicePixelRatio || 1, 2)));
      if (canvas.width !== size) canvas.width = canvas.height = size;
      gl.viewport(0, 0, size, size);
      gl.uniform2f(at.uRes, size, size);
      gl.uniform1f(at.uTime, time);
      gl.uniform2f(at.uTilt, now.x, now.y);
      gl.uniform1f(at.uBite, now.bite);
      gl.uniform1f(at.uDark, latest.current.dark ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (stamp: number) => {
      const dt = last ? Math.min(0.05, (stamp - last) / 1000) : 0.016;
      last = stamp;
      time += dt;
      const ease = 1 - Math.exp(-dt * 6);
      now.x += (pointer.x - now.x) * ease;
      now.y += (pointer.y - now.y) * ease;
      // Teeth are quick.
      now.bite = Math.min(latest.current.bites, now.bite + dt * 9);
      draw();
      frame = requestAnimationFrame(loop);
    };
    const begin = () => {
      const linked = isReady(gl, program);
      if (linked === null) {
        poll = window.setTimeout(begin, 40);
        return;
      }
      if (!linked) return;
      gl.useProgram(program);
      at = Object.fromEntries(["uRes", "uTime", "uTilt", "uBite", "uDark"].map((name) => [name, gl.getUniformLocation(program, name)]));
      nudge.current = () => {
        if (!still) return;
        now.bite = latest.current.bites;
        draw();
      };
      draw();
      host.dataset.live = "";
      if (!still) frame = requestAnimationFrame(loop);
    };
    poll = window.setTimeout(begin, 0);

    const onPointer = (e: PointerEvent) => {
      const box = host.getBoundingClientRect();
      pointer.x = Math.max(-1, Math.min(1, (e.clientX - box.left - box.width / 2) / 500));
      pointer.y = Math.max(-1, Math.min(1, -(e.clientY - box.top - box.height / 2) / 500));
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.clearTimeout(poll);
      cancelAnimationFrame(frame);
      nudge.current = () => {};
      gl.deleteProgram(program);
      delete host.dataset.live;
      releaseContext(gl, canvas);
    };
  }, []);

  return (
    <div ref={hostRef} aria-hidden className={cn("group/cookie relative aspect-square", className)}>
      <svg viewBox="0 0 100 100" className="absolute inset-[14%] size-[72%] group-data-[live]/cookie:opacity-0">
        <circle cx="50" cy="50" r="46" className="fill-[oklch(0.74_0.13_65)]" />
        {[[30, 32, 8], [56, 22, 6], [74, 40, 7], [50, 48, 8], [24, 58, 6], [40, 70, 7], [68, 66, 7]].map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} className="fill-[oklch(0.35_0.07_45)]" />
        ))}
      </svg>
      <canvas ref={canvasRef} className="absolute inset-0 size-full opacity-0 group-data-[live]/cookie:opacity-100" />
    </div>
  );
}

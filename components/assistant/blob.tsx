"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { FRAGMENT, VERTEX } from "@/components/assistant/blob-shader";
import { cn } from "@/lib/utils";

export type Mood = "idle" | "listening" | "thinking" | "talking" | "happy";

type Pose = {
  speed: number;
  energy: number;
  orbit: number;
  heat: number;
  lid: number;
  smile: number;
  ears: number;
  knead: number;
  lookX: number;
  lookY: number;
};

/** What each mood asks of the body. The render loop eases towards these. */
const POSES: Record<Mood, Pose> = {
  idle: { speed: 1, energy: 0.15, orbit: 0, heat: 0.6, lid: 1, smile: 0, ears: 0.72, knead: 0, lookX: 0, lookY: 0 },
  // Ears up, eyes wide, looking at what you're typing.
  listening: { speed: 0.8, energy: 0.06, orbit: 0, heat: 0.5, lid: 1.1, smile: 0, ears: 1.05, knead: 0, lookX: 0, lookY: -0.4 },
  thinking: { speed: 1.5, energy: 0.5, orbit: 1, heat: 1, lid: 0.94, smile: 0, ears: 0.85, knead: 0.35, lookX: 0.4, lookY: 0.5 },
  talking: { speed: 1.15, energy: 0.3, orbit: 0, heat: 0.8, lid: 1, smile: 0, ears: 0.8, knead: 0, lookX: 0, lookY: -0.12 },
  happy: { speed: 1.5, energy: 0.3, orbit: 0, heat: 0.95, lid: 1, smile: 1, ears: 0.55, knead: 1, lookX: 0, lookY: 0.08 },
};

const UNIFORMS = ["uRes", "uTime", "uLook", "uEnergy", "uOrbit", "uHeat", "uLid", "uSmile", "uTalk", "uEars", "uTwitch", "uKnead", "uPoke", "uDark", "uFine"] as const;

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  const shaders = ([
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const).map(([type, source]) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    return shader;
  });
  gl.linkProgram(program);
  return { program, shaders };
}

/**
 * Blot, the assistant's mascot: half cat, half ink blot. Decorative: it never carries information that isn't also in text.
 * Until the shader is ready (or if WebGL 2 is missing) a flat ink drawing stands in.
 * Pauses off-screen and in hidden tabs, and holds still for reduced motion.
 */
export function Blob({ mood = "idle", small = false, className }: { mood?: Mood; small?: boolean; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const moodRef = useRef<Mood>(mood);
  const darkRef = useRef(false);
  /** Asks the loop for a frame; only matters when motion is reduced. */
  const nudge = useRef<() => void>(() => {});
  const dark = useTheme().resolvedTheme === "dark";

  useEffect(() => {
    moodRef.current = mood;
    darkRef.current = dark;
    nudge.current();
  }, [mood, dark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const parallel = gl.getExtension("KHR_parallel_shader_compile");
    const { program, shaders } = createProgram(gl);
    const at: Partial<Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>> = {};

    const pose: Pose = { ...POSES[moodRef.current] };
    const pointer = { x: 0, y: 0 };
    let clock = 3.2; // a flattering angle to start from
    let poke = 0;
    let pokeVelocity = 0;
    let blinkIn = 2.2;
    let twitchIn = 3.5;
    let twitch = 0;
    let talk = 0;
    let pleased = 0;
    let frame = 0;
    let last = 0;
    let ready = false;
    let visible = false;
    // Render scale: starts crisp, steps down if the GPU can't keep up.
    let scale = Math.min(window.devicePixelRatio || 1, 2);
    let slow = 0;

    const resize = () => {
      const size = Math.max(2, Math.round(host.clientWidth * scale));
      if (canvas.width !== size) canvas.width = canvas.height = size;
    };

    const draw = () => {
      resize();
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.uRes!, canvas.width, canvas.height);
      gl.uniform1f(at.uTime!, clock);
      gl.uniform2f(at.uLook!, pose.lookX, pose.lookY);
      gl.uniform1f(at.uEnergy!, pose.energy);
      gl.uniform1f(at.uOrbit!, pose.orbit);
      gl.uniform1f(at.uHeat!, pose.heat);
      gl.uniform1f(at.uLid!, pose.lid);
      gl.uniform1f(at.uSmile!, pose.smile);
      gl.uniform1f(at.uPoke!, poke);
      gl.uniform1f(at.uDark!, darkRef.current ? 1 : 0);
      gl.uniform1f(at.uTalk!, talk);
      gl.uniform1f(at.uEars!, pose.ears);
      gl.uniform1f(at.uTwitch!, twitchIn < 0.24 ? twitch : 0);
      gl.uniform1f(at.uKnead!, pose.knead);
      gl.uniform1f(at.uFine!, small ? 0 : 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const target = POSES[moodRef.current];
      const ease = (rate: number) => 1 - Math.exp(-dt * rate);
      pose.speed += (target.speed - pose.speed) * ease(4);
      pose.energy += (target.energy - pose.energy) * ease(5);
      pose.orbit += (target.orbit - pose.orbit) * ease(4.5);
      pose.heat += (target.heat - pose.heat) * ease(5);
      pleased = Math.max(0, pleased - dt);
      pose.smile += ((pleased > 0 ? 1 : target.smile) - pose.smile) * ease(16);
      pose.ears += (target.ears - pose.ears) * ease(9);
      pose.knead += ((pleased > 0 ? 1 : target.knead) - pose.knead) * ease(5);
      // Past about 0.8 the face would turn away.
      pose.lookX += (clamp(target.lookX + pointer.x * 0.9, 0.8) - pose.lookX) * ease(7);
      pose.lookY += (clamp(target.lookY + pointer.y * 0.7, 0.62) - pose.lookY) * ease(7);

      blinkIn -= dt;
      const blink = blinkIn < 0.16 && target.smile === 0 ? Math.abs(blinkIn - 0.08) / 0.08 : 1;
      if (blinkIn <= 0) blinkIn = 2.4 + Math.random() * 3.6;
      pose.lid += (target.lid * Math.min(1, blink) - pose.lid) * ease(38);

      // Every few seconds one ear hears something.
      twitchIn -= dt;
      if (twitchIn <= 0) {
        twitchIn = 3 + Math.random() * 5;
        twitch = Math.random() < 0.5 ? -1 : 1;
      }

      // Two beats that never quite line up, so talking doesn't look like a metronome.
      const syllable = Math.max(0, Math.sin(now / 62) * 0.6 + Math.sin(now / 103) * 0.5);
      talk += ((moodRef.current === "talking" ? syllable : 0) - talk) * ease(24);

      // A click squishes it; jelly wobbles a little before it settles.
      pokeVelocity += (-190 * poke - 11 * pokeVelocity) * dt;
      poke += pokeVelocity * dt;

      clock += dt * pose.speed;
      draw();
    };

    // Moving under an open sheet would make the browser redo the backdrop blur on every frame.
    const inSheet = Boolean(host.closest('[role="dialog"]'));
    const covered = () => !inSheet && document.documentElement.hasAttribute("data-sheet");

    const loop = (now: number) => {
      if (covered()) {
        last = 0;
        frame = requestAnimationFrame(loop);
        return;
      }
      if (last && now - last > 30 && !document.hidden) {
        if (++slow > 24 && scale > 0.8) {
          scale = Math.max(0.75, scale * 0.75);
          slow = 0;
        }
      } else if (slow > 0) slow--;
      step(now);
      frame = requestAnimationFrame(loop);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const sync = () => {
      if (!ready) return;
      if (still) {
        Object.assign(pose, POSES[moodRef.current]);
        draw();
      } else if (visible && !document.hidden) {
        if (!frame) {
          last = 0;
          frame = requestAnimationFrame(loop);
        }
      } else stop();
    };
    nudge.current = () => {
      if (still) sync();
    };

    // Let the driver compile in the background where it can, so opening the sheet stays smooth.
    let poll = 0;
    const whenLinked = () => {
      if (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
        poll = window.setTimeout(whenLinked, 40);
        return;
      }
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return; // the ink drawing stays
      gl.useProgram(program);
      for (const name of UNIFORMS) at[name] = gl.getUniformLocation(program, name);
      ready = true;
      resize();
      draw();
      host.dataset.live = "";
      sync();
    };
    poll = window.setTimeout(whenLinked, 0);

    // On a busy frame "off screen" and "on screen" arrive together; only the last one is true.
    const seen = new IntersectionObserver((entries) => {
      visible = Boolean(entries.at(-1)?.isIntersecting);
      sync();
    });
    seen.observe(host);

    const onPointer = (e: PointerEvent) => {
      const box = host.getBoundingClientRect();
      pointer.x = clamp((e.clientX - box.left - box.width / 2) / 420, 1);
      pointer.y = clamp(-(e.clientY - box.top - box.height / 2) / 420, 1);
    };
    const onPoke = () => {
      pokeVelocity += 8;
      pleased = 1.1;
    };
    const onLost = (e: Event) => {
      e.preventDefault();
      stop();
      ready = false;
      delete host.dataset.live;
    };
    if (!still) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      host.addEventListener("pointerdown", onPoke);
    }
    document.addEventListener("visibilitychange", sync);
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      stop();
      window.clearTimeout(poll);
      nudge.current = () => {};
      seen.disconnect();
      window.removeEventListener("pointermove", onPointer);
      host.removeEventListener("pointerdown", onPoke);
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("webglcontextlost", onLost);
      shaders.forEach((shader) => gl.deleteShader(shader));
      gl.deleteProgram(program);
      delete host.dataset.live;
      // Browsers allow only a handful of live WebGL contexts, so hand this one back once it's really gone.
      window.setTimeout(() => !canvas.isConnected && gl.getExtension("WEBGL_lose_context")?.loseContext(), 0);
    };
  }, [small]);

  return (
    <div ref={hostRef} aria-hidden className={cn("group/blob relative aspect-square", className)}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full transition-opacity duration-500 group-data-[live]/blob:opacity-0">
        <path
          d="M27 36 29 21q1-3 4 0l9 8q8-2 16 0l9-8q3-3 4 0l2 15q6 8 5 19 1 8 0 14-2 9-15 10H37q-13-1-15-10-1-6 0-14-1-11 5-19z"
          className="fill-ink-surface dark:fill-[oklch(0.24_0.02_20)]"
        />
        {[38, 62].map((x) => (
          <g key={x}>
            <circle cx={x} cy="51" r="7" className="fill-vermilion" />
            <circle cx={x} cy="51" r="5.6" className="fill-[oklch(0.12_0_0)]" />
            <circle cx={x - 2} cy="48.6" r="1.9" className="fill-[oklch(0.99_0_0)]" />
          </g>
        ))}
        <path d="M48.4 58.4h3.2L50 60.4z" className="fill-vermilion" />
      </svg>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 size-full opacity-0 transition-opacity duration-500 group-data-[live]/blob:opacity-100"
      />
    </div>
  );
}

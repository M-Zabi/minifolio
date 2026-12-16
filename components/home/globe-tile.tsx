"use client";

import { useEffect, useRef } from "react";
import createGlobe from "cobe";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "motion/react";
import { Tile, TileHeader } from "@/components/home/tile";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { Tricolor } from "@/components/site/tricolor";
import { useVisitorTimeZone } from "@/hooks/use-client";
import { distanceKm, placeForZone } from "@/lib/geo";
import { site } from "@/lib/site";

const HOME = site.location.coordinates;
const [LAT, LNG] = HOME;
/** Rotate so the owner's longitude faces the viewer. */
const FOCUS_PHI = Math.PI - ((LNG * Math.PI) / 180 - Math.PI / 2);
const km = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });

function formatCoord(value: number, pos: string, neg: string) {
  return `${Math.abs(value).toFixed(2)}° ${value >= 0 ? pos : neg}`;
}

export function GlobeTile() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef({ active: false, startX: 0, offset: 0, base: 0 });
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const visitor = placeForZone(useVisitorTimeZone());
  const isLocal = visitor ? distanceKm(visitor.coords, HOME) < 300 : false;
  const remote = visitor && !isLocal ? visitor : null;
  const vLat = remote?.coords[0];
  const vLng = remote?.coords[1];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const away = vLat !== undefined && vLng !== undefined ? ([vLat, vLng] as [number, number]) : null;
    let size = canvas.offsetWidth;
    let phi = FOCUS_PHI - 0.4;
    let frame = 0;
    let running = false;

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: size * dpr,
      height: size * dpr,
      phi,
      theta: 0.32,
      dark: dark ? 1 : 0,
      diffuse: dark ? 1.5 : 1.3,
      mapSamples: 20000,
      mapBrightness: dark ? 4 : 5.5,
      mapBaseBrightness: dark ? 0.03 : 0.04,
      baseColor: dark ? [0.3, 0.3, 0.3] : [0.86, 0.83, 0.79],
      markerColor: [0.86, 0.31, 0.17],
      glowColor: dark ? [0.12, 0.12, 0.12] : [0.96, 0.94, 0.9],
      markers: [
        { location: HOME, size: 0.09 },
        ...(away ? [{ location: away, size: 0.05, color: (dark ? [0.96, 0.96, 0.96] : [0.12, 0.12, 0.12]) as [number, number, number] }] : []),
      ],
      arcs: away ? [{ from: away, to: HOME }] : [],
      arcColor: [0.86, 0.31, 0.17],
      arcWidth: 0.8,
      arcHeight: 0.35,
      markerElevation: 0.02,
      opacity: dark ? 0.85 : 0.95,
    });

    const render = () => {
      if (!drag.current.active && !reduce) phi += 0.0028;
      globe.update({ phi: phi + drag.current.offset, width: size * dpr, height: size * dpr });
      frame = requestAnimationFrame(render);
    };
    const start = () => {
      if (running) return;
      running = true;
      frame = requestAnimationFrame(render);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    const visibility = new IntersectionObserver((entries) => (entries.at(-1)?.isIntersecting ? start() : stop()));
    visibility.observe(canvas);
    const resize = new ResizeObserver(() => {
      size = canvas.offsetWidth;
    });
    resize.observe(canvas);
    const fadeIn = window.setTimeout(() => {
      canvas.style.opacity = "1";
    }, 60);

    return () => {
      stop();
      window.clearTimeout(fadeIn);
      visibility.disconnect();
      resize.disconnect();
      globe.destroy();
    };
  }, [dark, vLat, vLng]);

  const caption = remote
    ? `${remote.label} → ${site.location.city} · ${km.format(Math.round(distanceKm(remote.coords, HOME) / 10) * 10)} km`
    : isLocal
      ? "You’re in the same city. Coffee?"
      : "Drag to spin";

  return (
    <Tile area="globe" order={3} plain glyphs="devanagari" aria-label={`Based in ${site.location.city}`} className="min-h-72 p-5 sm:p-6 sm:min-h-56">
      <div className="pointer-events-none relative z-10 flex flex-col gap-1.5">
        <TileHeader label="Based in" folio={4} />
        <p className="font-serif text-xl leading-tight">
          {site.location.city}, {site.location.country}
        </p>
        <Tricolor className="my-0.5 h-[3px] self-start" />
        <p className="text-xs text-muted-foreground numerals">
          {formatCoord(LAT, "N", "S")} · {formatCoord(LNG, "E", "W")}
        </p>
      </div>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="absolute top-0 -right-10 aspect-square w-80 cursor-grab opacity-0 transition-opacity duration-1000 active:cursor-grabbing sm:-top-4 sm:-right-14 sm:w-[24rem]"
        onPointerDown={(e) => {
          drag.current.active = true;
          drag.current.startX = e.clientX;
          drag.current.base = drag.current.offset;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current.active) return;
          drag.current.offset = drag.current.base + (e.clientX - drag.current.startX) / 180;
        }}
        onPointerUp={() => {
          drag.current.active = false;
        }}
        onPointerCancel={() => {
          drag.current.active = false;
        }}
      />
      <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={caption}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
            className="inline-flex items-center gap-2 rounded-full bg-card/80 px-3 py-1.5 text-xs shadow-paper ring-1 ring-foreground/[0.06] backdrop-blur-md numerals"
          >
            {remote && <span className="size-1.5 rounded-full bg-foreground" aria-hidden />}
            {remote && <span className="text-muted-foreground">You ·</span>}
            {caption}
          </motion.p>
        </AnimatePresence>
      </div>
    </Tile>
  );
}

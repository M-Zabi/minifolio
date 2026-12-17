"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import { Dialog as DialogPrimitive } from "radix-ui";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import { ArrowUpRightIcon, ChevronLeftIcon, ChevronRightIcon, InfoIcon, ScanIcon, XIcon, ZoomInIcon, ZoomOutIcon } from "lucide-react";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* ----------------------------------------------------------------------------
 * Public API
 * ------------------------------------------------------------------------- */

export type LightboxItem = {
  src: string;
  alt: string;
  /** Natural size of the image, for fitting and zoom limits. */
  width: number;
  height: number;
  title?: string;
  caption?: string;
  meta?: { label: string; value: string }[];
};

/**
 * Wire thumbnails to the lightbox: spread `trigger(i)` on each thumbnail button, render `lightbox`.
 * The photo flies out of the thumbnail it was opened from, and back into it on close.
 */
export function useLightbox(items: LightboxItem[]) {
  const [index, setIndex] = useState<number | null>(null);
  const origins = useRef(new Map<number, HTMLElement>());
  const trigger = useCallback(
    (i: number) => ({
      ref: (el: HTMLElement | null) => {
        if (el) origins.current.set(i, el);
        else origins.current.delete(i);
      },
      onClick: () => setIndex(i),
      "aria-haspopup": "dialog" as const,
    }),
    []
  );
  const origin = useCallback((i: number) => origins.current.get(i) ?? null, []);
  const lightbox = <Lightbox items={items} index={index} onIndexChange={setIndex} origin={origin} />;
  return { open: setIndex, trigger, lightbox };
}

/* ----------------------------------------------------------------------------
 * Geometry
 * ------------------------------------------------------------------------- */

const SPRING = { type: "spring", stiffness: 300, damping: 32, mass: 0.85 } as const;
const SOFT = { type: "spring", stiffness: 220, damping: 30, mass: 1 } as const;
const MAX_ZOOM = 4;
const STEP = 1.6;

type Frame = { w: number; h: number; cx: number; cy: number; stageW: number; stageH: number; fw: number; fh: number };

function useViewport() {
  const [vp, setVp] = useState(() => (typeof window === "undefined" ? { w: 1280, h: 800 } : { w: window.innerWidth, h: window.innerHeight }));
  useLayoutEffect(() => {
    const read = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  return vp;
}

/** Where the photo sits: centred in the space left by the chrome, never upscaled past 1.25×. */
function frameFor(item: LightboxItem, vp: { w: number; h: number }, info: boolean): Frame {
  const desktop = vp.w >= 768;
  const top = desktop ? 76 : 64;
  const bottom = desktop ? 136 : 150;
  const side = desktop ? 88 : 12;
  const panel = info && vp.w >= 1024 ? 360 : 0;
  const stageW = Math.max(120, vp.w - side * 2 - panel);
  const stageH = Math.max(120, vp.h - top - bottom);
  const s = Math.min(stageW / item.width, stageH / item.height, 1.25);
  return { w: vp.w, h: vp.h, cx: side + stageW / 2, cy: top + stageH / 2, stageW, stageH, fw: item.width * s, fh: item.height * s };
}

/** A transform and crop that make the fitted photo sit exactly over a thumbnail. */
function flightFrom(el: HTMLElement | null, f: Frame) {
  if (!el) return null;
  const o = el.getBoundingClientRect();
  if (o.width < 4 || o.bottom < 0 || o.top > window.innerHeight) return null;
  const s = Math.max(o.width / f.fw, o.height / f.fh);
  const cropX = Math.max(0, (f.fw - o.width / s) / 2);
  const cropY = Math.max(0, (f.fh - o.height / s) / 2);
  const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 16;
  return {
    x: o.left + o.width / 2 - f.cx,
    y: o.top + o.height / 2 - f.cy,
    scale: s,
    clip: `inset(${cropY}px ${cropX}px ${cropY}px ${cropX}px round ${radius / s}px)`,
  };
}

const IDENTITY_CLIP = "inset(0px 0px 0px 0px round 10px)";

/* ----------------------------------------------------------------------------
 * Lightbox
 * ------------------------------------------------------------------------- */

type LightboxProps = {
  items: LightboxItem[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
  origin?: (index: number) => HTMLElement | null;
};

export function Lightbox({ items, index, onIndexChange, origin }: LightboxProps) {
  const open = index !== null && !!items[index];
  return (
    <DialogPrimitive.Root open={open} onOpenChange={(o) => !o && onIndexChange(null)}>
      <AnimatePresence>
        {open && (
          <DialogPrimitive.Portal forceMount>
            <Viewer items={items} index={index} onIndexChange={onIndexChange} origin={origin} />
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}

type ZoomApi = {
  zoomBy: (factor: number) => void;
  reset: () => void;
  scale: MotionValue<number>;
};

function Viewer({ items, index, onIndexChange, origin }: { items: LightboxItem[]; index: number; onIndexChange: (i: number | null) => void; origin?: (i: number) => HTMLElement | null }) {
  const reduce = useReducedMotion() ?? false;
  const vp = useViewport();
  const [info, setInfo] = useState(false);
  const [dir, setDir] = useState(0);
  const [zoom, setZoom] = useState(1);
  const item = items[index];
  const frame = useMemo(() => frameFor(item, vp, info), [item, vp, info]);
  const apiRef = useRef<ZoomApi | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const filmRef = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  // Shared motion: the backdrop, the chrome, and the flight between thumbnail and stage.
  const backdrop = useMotionValue(0);
  const chrome = useMotionValue(0);
  const fx = useMotionValue(0);
  const fy = useMotionValue(0);
  const fs = useMotionValue(1);
  const clip = useMotionValue(IDENTITY_CLIP);

  // Open: fly out of the thumbnail.
  useLayoutEffect(() => {
    const from = reduce ? null : flightFrom(origin?.(index) ?? null, frame);
    if (from) {
      fx.set(from.x);
      fy.set(from.y);
      fs.set(from.scale);
      clip.set(from.clip);
      animate(fx, 0, SOFT);
      animate(fy, 0, SOFT);
      animate(fs, 1, SOFT);
      animate(clip, IDENTITY_CLIP, { duration: 0.55, ease: EASE_OUT_EXPO });
    } else {
      fs.set(0.94);
      animate(fs, 1, SOFT);
    }
    animate(backdrop, 1, { duration: reduce ? 0 : 0.4, ease: EASE_OUT_EXPO });
    animate(chrome, 1, { duration: reduce ? 0 : 0.5, ease: EASE_OUT_EXPO, delay: reduce ? 0 : 0.15 });
    // Opening is a one-off; later index changes navigate instead.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close: fly back into the thumbnail (or settle away), then unmount.
  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    apiRef.current?.reset();
    const to = reduce ? null : flightFrom(origin?.(index) ?? null, frame);
    animate(chrome, 0, { duration: 0.18 });
    animate(backdrop, 0, { duration: reduce ? 0 : 0.42, ease: EASE_OUT_EXPO });
    const done = () => onIndexChange(null);
    if (to) {
      animate(fx, to.x, SOFT);
      animate(fy, to.y, SOFT);
      animate(clip, to.clip, { duration: 0.4, ease: EASE_OUT_EXPO });
      animate(fs, to.scale, { ...SOFT, onComplete: done });
    } else {
      animate(fs, 0.92, { duration: reduce ? 0 : 0.25 });
      animate(backdrop, 0, { duration: reduce ? 0 : 0.25, onComplete: done });
    }
  }, [backdrop, chrome, clip, frame, fs, fx, fy, index, onIndexChange, origin, reduce]);

  const go = useCallback(
    (step: number) => {
      if (items.length < 2) return;
      setDir(step);
      onIndexChange((index + step + items.length) % items.length);
    },
    [index, items.length, onIndexChange]
  );

  // Keep the active thumbnail in view in the filmstrip.
  useEffect(() => {
    const el = filmRef.current?.querySelector<HTMLElement>(`[data-film="${index}"]`);
    el?.scrollIntoView({ block: "nearest", inline: "center", behavior: reduce ? "auto" : "smooth" });
  }, [index, reduce]);

  // Shortcuts listen on the window, so they work wherever focus sits inside the viewer.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "+" || e.key === "=") apiRef.current?.zoomBy(STEP);
      else if (e.key === "-" || e.key === "_") apiRef.current?.zoomBy(1 / STEP);
      else if (e.key === "0") apiRef.current?.reset();
      else if (e.key.toLowerCase() === "i") setInfo((v) => !v);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const pct = Math.round(zoom * 100);

  return (
    <>
      <DialogPrimitive.Overlay forceMount asChild>
        <motion.div
          className="fixed inset-0 z-[100] bg-[oklch(0.08_0_0/0.94)] backdrop-blur-2xl"
          style={{ opacity: backdrop }}
          exit={{ opacity: 0, transition: { duration: 0.01 } }}
        />
      </DialogPrimitive.Overlay>
      <DialogPrimitive.Content
        forceMount
        aria-describedby={undefined}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          closeRef.current?.focus();
        }}
        onEscapeKeyDown={(e) => {
          e.preventDefault();
          close();
        }}
        onPointerDownOutside={(e) => e.preventDefault()}
        className="fixed inset-0 z-[101] text-[oklch(0.96_0_0)] outline-none select-none"
      >
        <DialogPrimitive.Title className="sr-only">{item.title ?? item.alt}</DialogPrimitive.Title>

        {/* the photo */}
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <Slide
            key={index}
            item={item}
            frame={frame}
            dir={dir}
            zoomed={zoom > 1.01}
            reduce={reduce}
            flight={{ fx, fy, fs, clip }}
            apiRef={apiRef}
            onZoom={setZoom}
            onSwipe={go}
            onDismissProgress={(p) => backdrop.set(1 - p * 0.6)}
            onDismiss={close}
            onClickBackdrop={close}
          />
        </AnimatePresence>

        {/* neighbours, warmed up */}
        <div aria-hidden className="pointer-events-none fixed size-px overflow-hidden opacity-0">
          {[index - 1, index + 1].map((i) => {
            const n = items[(i + items.length) % items.length];
            return n && n !== item ? (
              <Image key={i} src={n.src} alt="" width={n.width} height={n.height} quality={85} sizes={`${Math.ceil(frame.fw)}px`} loading="eager" />
            ) : null;
          })}
        </div>

        {/* chrome */}
        <motion.div style={{ opacity: chrome }} className="pointer-events-none fixed inset-0">
          {/* top bar: above the details panel, so its tooltips never slide under it */}
          <div className="pointer-events-auto absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 bg-[linear-gradient(to_bottom,oklch(0.08_0_0/0.7),transparent)] px-3 py-3 md:px-5 md:py-4">
            <div className="flex min-w-0 items-center gap-3 pl-1">
              <span className="shrink-0 rounded-full bg-white/[0.08] px-2.5 py-1 text-xs font-medium tabular-nums ring-1 ring-white/10" aria-live="polite">
                {String(index + 1).padStart(2, "0")}
                <span className="text-white/45"> / {String(items.length).padStart(2, "0")}</span>
              </span>
              <span className="hidden truncate font-serif text-lg italic md:block">{item.title ?? item.alt}</span>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-white/[0.06] p-1 ring-1 ring-white/10 backdrop-blur-md">
              <ToolButton label="Zoom out" kbd="−" disabled={zoom <= 1.01} onClick={() => apiRef.current?.zoomBy(1 / STEP)}>
                <ZoomOutIcon />
              </ToolButton>
              <button
                type="button"
                onClick={() => apiRef.current?.reset()}
                className="hidden h-9 min-w-14 rounded-full px-2 text-xs font-medium tabular-nums text-white/80 transition-colors outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60 sm:block"
                aria-label={`Zoom ${pct}%. Reset to fit`}
              >
                {pct}%
              </button>
              <ToolButton label="Zoom in" kbd="+" disabled={zoom >= MAX_ZOOM - 0.01} onClick={() => apiRef.current?.zoomBy(STEP)}>
                <ZoomInIcon />
              </ToolButton>
              <ToolButton label="Fit to screen" kbd="0" disabled={zoom <= 1.01} onClick={() => apiRef.current?.reset()}>
                <ScanIcon />
              </ToolButton>
              <span aria-hidden className="mx-1 h-5 w-px bg-white/15" />
              <ToolButton label="Details" kbd="I" pressed={info} onClick={() => setInfo((v) => !v)} className="max-md:hidden">
                <InfoIcon />
              </ToolButton>
              <ToolButton label="Open original" href={item.src}>
                <ArrowUpRightIcon />
              </ToolButton>
              <ToolButton ref={closeRef} label="Close" kbd="Esc" onClick={close} tipAlign="end">
                <XIcon />
              </ToolButton>
            </div>
          </div>

          {/* previous / next */}
          {items.length > 1 && (
            <>
              <NavButton side="left" onClick={() => go(-1)} />
              <NavButton side="right" shifted={info} onClick={() => go(1)} />
            </>
          )}

          {/* caption and filmstrip */}
          <div className="pointer-events-auto absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 bg-[linear-gradient(to_top,oklch(0.08_0_0/0.75),transparent)] px-4 pt-10 pb-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={index}
                className="flex max-w-2xl flex-col items-center gap-1 text-center"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
              >
                <p className="font-serif text-lg leading-tight md:hidden">{item.title ?? item.alt}</p>
                {item.caption && <p className="text-sm text-pretty text-white/70">{item.caption}</p>}
                {item.meta && item.meta.length > 0 && (
                  <p className="text-xs text-white/50 tabular-nums">{item.meta.map((m) => m.value).join("  ·  ")}</p>
                )}
              </motion.div>
            </AnimatePresence>
            {items.length > 1 && (
              <div ref={filmRef} className="flex max-w-full gap-2 overflow-x-auto px-2 py-1.5 [scrollbar-width:none]" role="tablist" aria-label="Photos">
                {items.map((it, i) => (
                  <button
                    key={it.src}
                    type="button"
                    role="tab"
                    aria-selected={i === index}
                    aria-label={`Photo ${i + 1}: ${it.title ?? it.alt}`}
                    data-film={i}
                    onClick={() => {
                      if (i === index) return;
                      setDir(i > index ? 1 : -1);
                      onIndexChange(i);
                    }}
                    className={cn(
                      "relative h-11 w-16 shrink-0 overflow-hidden rounded-lg outline-none transition-[opacity,transform,box-shadow] duration-500 ease-out-expo focus-visible:ring-2 focus-visible:ring-white/70",
                      i === index ? "scale-105 opacity-100 ring-2 ring-white/90" : "opacity-45 ring-1 ring-white/10 hover:opacity-80"
                    )}
                  >
                    <Image src={it.src} alt="" fill sizes="64px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* details panel */}
          <AnimatePresence>
            {info && (
              <motion.aside
                aria-label="Photo details"
                className="pointer-events-auto absolute top-20 right-4 bottom-36 z-10 hidden w-[340px] flex-col gap-5 overflow-y-auto rounded-2xl bg-[oklch(0.16_0_0/0.85)] p-6 shadow-2xl ring-1 ring-white/10 backdrop-blur-xl lg:flex"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              >
                <p className="text-[0.6875rem] font-medium tracking-[0.14em] text-white/50 uppercase">Details</p>
                <h2 className="font-serif text-2xl leading-tight">{item.title ?? item.alt}</h2>
                {item.caption && <p className="text-sm leading-relaxed text-white/70">{item.caption}</p>}
                <dl className="flex flex-col divide-y divide-white/10 border-y border-white/10 text-sm">
                  {(item.meta ?? []).map((m) => (
                    <div key={m.label} className="flex justify-between gap-4 py-2.5">
                      <dt className="text-white/50">{m.label}</dt>
                      <dd className="text-right tabular-nums">{m.value}</dd>
                    </div>
                  ))}
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-white/50">Dimensions</dt>
                    <dd className="tabular-nums">
                      {item.width} × {item.height}
                    </dd>
                  </div>
                </dl>
                <p className="mt-auto text-xs leading-relaxed text-white/40">
                  Scroll or pinch to zoom, drag to pan, double-click to toggle. Arrow keys move between photos.
                </p>
              </motion.aside>
            )}
          </AnimatePresence>
        </motion.div>
      </DialogPrimitive.Content>
    </>
  );
}

/* ----------------------------------------------------------------------------
 * A slide: one photo with its own zoom, pan, swipe and dismiss gestures
 * ------------------------------------------------------------------------- */

type SlideProps = {
  item: LightboxItem;
  frame: Frame;
  dir: number;
  zoomed: boolean;
  reduce: boolean;
  flight: { fx: MotionValue<number>; fy: MotionValue<number>; fs: MotionValue<number>; clip: MotionValue<string> };
  apiRef: MutableRefObject<ZoomApi | null>;
  onZoom: (scale: number) => void;
  onSwipe: (step: number) => void;
  onDismissProgress: (p: number) => void;
  onDismiss: () => void;
  onClickBackdrop: () => void;
};

const slideVariants = {
  enter: (d: number) => ({ x: d * 120, opacity: 0, scale: 0.98 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (d: number) => ({ x: d * -120, opacity: 0, scale: 0.98 }),
};

function Slide({ item, frame, dir, zoomed, reduce, flight, apiRef, onZoom, onSwipe, onDismissProgress, onDismiss, onClickBackdrop }: SlideProps) {
  const stage = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const scale = useMotionValue(1);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // swipe / dismiss offsets, separate from the zoom pan
  const sx = useMotionValue(0);
  const sy = useMotionValue(0);
  const goal = useRef({ s: 1, x: 0, y: 0 });
  const maxZoom = MAX_ZOOM;

  const bounds = useCallback(
    (s: number) => ({
      x: Math.max(0, (frame.fw * s - frame.stageW) / 2),
      y: Math.max(0, (frame.fh * s - frame.stageH) / 2),
    }),
    [frame]
  );

  const settle = useCallback(
    (s: number, tx: number, ty: number, velocity?: { x: number; y: number }) => {
      const b = bounds(s);
      const nx = Math.min(b.x, Math.max(-b.x, tx));
      const ny = Math.min(b.y, Math.max(-b.y, ty));
      goal.current = { s, x: nx, y: ny };
      const t = reduce ? { duration: 0 } : SPRING;
      animate(scale, s, t);
      animate(x, nx, { ...t, ...(velocity && !reduce ? { velocity: velocity.x } : {}) });
      animate(y, ny, { ...t, ...(velocity && !reduce ? { velocity: velocity.y } : {}) });
    },
    [bounds, reduce, scale, x, y]
  );

  /** Zoom by a factor, keeping the point under (px, py) — relative to the stage centre — fixed. */
  const zoomAt = useCallback(
    (factor: number, px = 0, py = 0) => {
      const g = goal.current;
      const s1 = Math.min(maxZoom, Math.max(1, g.s * factor));
      const k = s1 / g.s;
      settle(s1, px - (px - g.x) * k, py - (py - g.y) * k);
    },
    [maxZoom, settle]
  );

  const reset = useCallback(() => settle(1, 0, 0), [settle]);

  useEffect(() => {
    apiRef.current = { zoomBy: (f) => zoomAt(f), reset, scale };
  }, [apiRef, reset, scale, zoomAt]);

  useMotionValueEvent(scale, "change", (v) => onZoom(v));
  useEffect(() => onZoom(1), [onZoom]);

  // Wheel and trackpad pinch zoom toward the cursor.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      zoomAt(Math.exp(-delta * (e.ctrlKey ? 0.01 : 0.0022)), e.clientX - frame.cx, e.clientY - frame.cy);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [frame.cx, frame.cy, zoomAt]);

  // Pointer gestures: pan (zoomed), pinch (two fingers), swipe and dismiss (at fit), double tap.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{
    kind: "pan" | "pinch" | "swipe" | "none";
    sx: number;
    sy: number;
    ox: number;
    oy: number;
    d0: number;
    s0: number;
    m0: { x: number; y: number };
    moved: boolean;
    samples: { x: number; y: number; t: number }[];
  } | null>(null);
  const lastTap = useRef({ t: 0, x: 0, y: 0 });

  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    if (pts.length === 2) {
      const [a, b] = pts;
      gesture.current = {
        kind: "pinch",
        sx: 0,
        sy: 0,
        ox: x.get(),
        oy: y.get(),
        d0: Math.hypot(a.x - b.x, a.y - b.y),
        s0: scale.get(),
        m0: { x: (a.x + b.x) / 2 - frame.cx, y: (a.y + b.y) / 2 - frame.cy },
        moved: true,
        samples: [],
      };
      return;
    }
    gesture.current = {
      kind: goal.current.s > 1.01 ? "pan" : "none",
      sx: e.clientX,
      sy: e.clientY,
      ox: x.get(),
      oy: y.get(),
      d0: 0,
      s0: scale.get(),
      m0: { x: 0, y: 0 },
      moved: false,
      samples: [{ x: e.clientX, y: e.clientY, t: performance.now() }],
    };
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (!g) return;
    if (g.kind === "pinch") {
      const pts = [...pointers.current.values()];
      if (pts.length < 2) return;
      const [a, b] = pts;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const s = Math.min(maxZoom * 1.15, Math.max(0.85, g.s0 * (d / g.d0)));
      const m = { x: (a.x + b.x) / 2 - frame.cx, y: (a.y + b.y) / 2 - frame.cy };
      const k = s / g.s0;
      scale.set(s);
      x.set(m.x - (g.m0.x - g.ox) * k);
      y.set(m.y - (g.m0.y - g.oy) * k);
      return;
    }
    const dx = e.clientX - g.sx;
    const dy = e.clientY - g.sy;
    if (!g.moved && Math.hypot(dx, dy) > 4) g.moved = true;
    g.samples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (g.samples.length > 6) g.samples.shift();
    if (g.kind === "pan") {
      const b = bounds(goal.current.s);
      const rubber = (v: number, max: number) => (Math.abs(v) <= max ? v : Math.sign(v) * (max + (Math.abs(v) - max) * 0.35));
      x.set(rubber(g.ox + dx, b.x));
      y.set(rubber(g.oy + dy, b.y));
    } else if (g.moved) {
      g.kind = "swipe";
      if (Math.abs(dy) > Math.abs(dx) && dy > 0) {
        sy.set(dy);
        sx.set(dx * 0.3);
        onDismissProgress(Math.min(1, dy / 400));
      } else {
        sx.set(dx);
        sy.set(0);
      }
    }
  };

  const velocityOf = (g: NonNullable<typeof gesture.current>) => {
    const s = g.samples;
    if (s.length < 2) return { x: 0, y: 0 };
    const a = s[0];
    const b = s[s.length - 1];
    const dt = Math.max(16, b.t - a.t) / 1000;
    return { x: (b.x - a.x) / dt, y: (b.y - a.y) / dt };
  };

  const onPointerUp = (e: ReactPointerEvent) => {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (!g) return;
    if (g.kind === "pinch") {
      if (pointers.current.size === 0) {
        const s = Math.min(maxZoom, Math.max(1, scale.get()));
        goal.current = { s: scale.get(), x: x.get(), y: y.get() };
        settle(s, x.get(), y.get());
        gesture.current = null;
      }
      return;
    }
    gesture.current = null;
    const v = velocityOf(g);
    if (g.kind === "pan") {
      // momentum: project the flick, then settle inside the bounds
      settle(goal.current.s, x.get() + v.x * 0.18, y.get() + v.y * 0.18, v);
      return;
    }
    if (g.kind === "swipe") {
      const dx = sx.get();
      const dy = sy.get();
      if (dy > 120 || v.y > 700) {
        onDismiss();
        animate(sy, 0, SOFT);
        animate(sx, 0, SOFT);
        return;
      }
      onDismissProgress(0);
      if (Math.abs(dx) > 90 || Math.abs(v.x) > 600) {
        onSwipe(dx < 0 ? 1 : -1);
        return;
      }
      animate(sx, 0, SPRING);
      animate(sy, 0, SPRING);
      return;
    }
    // a tap: double-tap toggles zoom at the point; a single tap on the backdrop closes
    if (!g.moved) {
      const now = performance.now();
      const near = Math.hypot(e.clientX - lastTap.current.x, e.clientY - lastTap.current.y) < 30;
      if (now - lastTap.current.t < 300 && near) {
        lastTap.current.t = 0;
        if (goal.current.s > 1.01) reset();
        else zoomAt(2.5, e.clientX - frame.cx, e.clientY - frame.cy);
        return;
      }
      lastTap.current = { t: now, x: e.clientX, y: e.clientY };
      const onPhoto =
        Math.abs(e.clientX - frame.cx - x.get()) <= (frame.fw * scale.get()) / 2 &&
        Math.abs(e.clientY - frame.cy - y.get()) <= (frame.fh * scale.get()) / 2;
      if (!onPhoto && goal.current.s <= 1.01) {
        const t = lastTap.current.t;
        window.setTimeout(() => {
          if (lastTap.current.t === t) onClickBackdrop();
        }, 300);
      }
    }
  };

  return (
    <motion.div
      custom={dir}
      variants={slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={reduce ? { duration: 0 } : { x: SPRING, opacity: { duration: 0.3 }, scale: SPRING }}
      className="fixed inset-0"
    >
      <div
        ref={stage}
        className={cn("absolute inset-0 touch-none", zoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in")}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <motion.div
          className="absolute"
          initial={false}
          animate={{ left: frame.cx - frame.fw / 2, top: frame.cy - frame.fh / 2, width: frame.fw, height: frame.fh }}
          transition={reduce ? { duration: 0 } : SPRING}
          style={{ x: sx, y: sy }}
        >
          <motion.div className="size-full" style={{ x: flight.fx, y: flight.fy, scale: flight.fs }}>
            <motion.div className="size-full will-change-transform" style={{ x, y, scale }}>
              <motion.div className="relative size-full overflow-hidden shadow-[0_40px_120px_-30px_oklch(0_0_0/0.9)]" style={{ clipPath: flight.clip }}>
                {!loaded && <span aria-hidden className="skeleton absolute inset-0 bg-white/5" />}
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  draggable={false}
                  quality={85}
                  sizes={`${Math.ceil(frame.fw)}px`}
                  preload
                  onLoad={() => setLoaded(true)}
                  className={cn("object-contain transition-opacity duration-500", loaded ? "opacity-100" : "opacity-0")}
                />
                {!loaded && <Spinner />}
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ----------------------------------------------------------------------------
 * Chrome pieces
 * ------------------------------------------------------------------------- */

function Spinner() {
  return (
    <span aria-hidden className="absolute inset-0 grid place-items-center">
      <span className="size-7 animate-spin rounded-full border-2 border-white/15 border-t-white/80" />
    </span>
  );
}

type ToolButtonProps = {
  label: string;
  kbd?: string;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
  pressed?: boolean;
  className?: string;
  children: ReactNode;
  ref?: React.Ref<HTMLButtonElement>;
  /** "end" lines the tooltip up with the button's right edge, for a button against the screen edge. */
  tipAlign?: "center" | "end";
};

/** A round icon button with its own tooltip (inside the lightbox layer, so it is never hidden). */
function ToolButton({ label, kbd, onClick, href, disabled, pressed, className, children, ref, tipAlign = "center" }: ToolButtonProps) {
  const base = cn(
    "relative grid size-9 place-items-center rounded-full text-white/85 transition-[background-color,color,transform] duration-300 ease-out-expo outline-none",
    "hover:bg-white/12 hover:text-white focus-visible:ring-2 focus-visible:ring-white/60 active:scale-95",
    "aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:hover:bg-transparent [&_svg]:size-[1.05rem]",
    pressed && "bg-white text-[oklch(0.15_0_0)] hover:bg-white hover:text-[oklch(0.15_0_0)]"
  );
  const tip = (
    <span
      role="tooltip"
      className={cn(
        "pointer-events-none absolute top-[calc(100%+10px)] z-10 flex translate-y-1 items-center",
        tipAlign === "end" ? "right-0" : "left-1/2 -translate-x-1/2",
        "gap-2 rounded-lg bg-[oklch(0.2_0_0)] px-2.5 py-1.5 text-xs whitespace-nowrap text-white opacity-0 shadow-xl ring-1 ring-white/10 transition-[opacity,transform] duration-200 group-hover/tool:translate-y-0 group-hover/tool:opacity-100 group-focus-visible/tool:translate-y-0 group-focus-visible/tool:opacity-100"
      )}
    >
      {label}
      {kbd && <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-sans text-[0.625rem] text-white/70">{kbd}</kbd>}
    </span>
  );
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={cn("group/tool", base, className)}>
        {children}
        {tip}
      </a>
    );
  }
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onClick}
      className={cn("group/tool", base, className)}
    >
      {children}
      {tip}
    </button>
  );
}

function NavButton({ side, shifted, onClick }: { side: "left" | "right"; shifted?: boolean; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeftIcon : ChevronRightIcon;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous photo" : "Next photo"}
      className={cn(
        "group/nav pointer-events-auto absolute top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/[0.07] text-white ring-1 ring-white/10 backdrop-blur-md transition-[background-color,transform,right] duration-500 ease-out-expo outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white/60 active:scale-95 md:grid",
        side === "left" ? "left-5" : shifted ? "right-5 lg:right-[376px]" : "right-5"
      )}
    >
      <Icon className={cn("size-5 transition-transform duration-300 ease-out-expo", side === "left" ? "group-hover/nav:-translate-x-0.5" : "group-hover/nav:translate-x-0.5")} />
    </button>
  );
}

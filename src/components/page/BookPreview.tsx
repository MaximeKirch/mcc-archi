import { useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { WordPressImage } from "#/types/wordpress.ts";
import { cn } from "#/lib/utils.ts";
import { ResponsiveImage } from "./ResponsiveImage.tsx";
import { controlButton, pad } from "./Carousel.tsx";

const SWIPE_MIN = 50;
const SPREAD = "(min-width: 768px)";
const turn =
  "transition-[transform,opacity] duration-700 ease-in-out motion-reduce:transition-none";
const face = "absolute inset-0 overflow-hidden bg-white [backface-visibility:hidden] [-webkit-backface-visibility:hidden]";

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia?.(SPREAD);
  query?.addEventListener("change", onChange);
  return () => query?.removeEventListener("change", onChange);
};
const isSpread = () => window.matchMedia?.(SPREAD).matches ?? true;

// Two pages side by side from md, one at a time below. The first image is the cover, skipped on open.
export function BookPreview({ pages, label }: { pages: WordPressImage[]; label: string }) {
  const spread = useSyncExternalStore(subscribe, isSpread, () => true);
  // Index of the page on screen; in a spread, of its right-hand page or the one before.
  const [turned, setPage] = useState<number | null>(null);
  const [moving, setMoving] = useState(-1);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const count = pages.length;

  if (!count) return null;

  // Until the first turn, it opens on page 2 (pages 2-3 in a spread), not the cover.
  const page = turned ?? (count > (spread ? 2 : 1) ? 1 : 0);
  const last = spread ? Math.floor(count / 2) : count - 1;
  const step = spread ? Math.ceil(page / 2) : page;
  const shown = spread ? [step * 2 - 1, step * 2].filter((i) => i >= 0 && i < count) : [step];

  const go = (delta: number) => {
    const next = Math.max(0, Math.min(last, step + delta));
    if (next === step) return;
    setMoving(delta > 0 ? next - 1 : next);
    setPage(spread ? Math.max(0, next * 2 - 1) : next);
  };

  // Only the pages around the open ones are downloaded.
  const picture = (i: number) =>
    pages[i] && Math.abs(i - (shown[0] ?? 0)) <= 3 ? (
      <ResponsiveImage
        image={pages[i]}
        sizes="(min-width: 768px) 340px, 100vw"
        ariaHidden={!shown.includes(i)}
        className="size-full object-contain"
      />
    ) : null;

  // Closed book: the lone cover sits in the middle.
  const closedFront = spread && step === 0;
  const closedBack = spread && step === last && count % 2 === 0;
  const { width, height } = pages[0];
  const leaves = spread ? Math.ceil(count / 2) : count;

  return (
    <div
      role="group"
      aria-roledescription="livre"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        go(e.key === "ArrowLeft" ? -1 : 1);
      }}
      className="mx-auto max-w-[680px]"
    >
      <div
        className={cn("relative isolate touch-pan-y select-none", turn, count > 1 && "cursor-pointer")}
        style={{
          aspectRatio: `${width * (spread ? 2 : 1)} / ${height}`,
          transform: closedFront ? "translateX(-25%)" : closedBack ? "translateX(25%)" : undefined,
        }}
        onPointerDown={(e) => {
          swiped.current = false;
          if (e.pointerType !== "mouse") swipeStart.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const start = swipeStart.current;
          swipeStart.current = null;
          if (!start) return;
          const dx = e.clientX - start.x;
          if (Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(e.clientY - start.y)) {
            swiped.current = true;
            go(dx < 0 ? 1 : -1);
          }
        }}
        onPointerCancel={() => (swipeStart.current = null)}
        // Left third goes back, the rest goes on.
        onClick={(e) => {
          if (swiped.current) return;
          const box = e.currentTarget.getBoundingClientRect();
          go(e.clientX - box.left < box.width * (spread ? 0.5 : 0.33) ? -1 : 1);
        }}
      >
        {Array.from({ length: leaves }, (_, i) => {
          const turned = i < step;
          // Top of each pile only, or the shadows add up.
          const shadow = (i === step || i === step - 1) && "shadow-lg";
          return spread ? (
            <div
              key={`spread-${i}`}
              data-leaf
              data-turned={turned || undefined}
              className={cn("absolute top-0 left-1/2 h-full w-1/2 origin-left [transform-style:preserve-3d]", turn)}
              style={{
                transform: `perspective(1800px) rotateY(${turned ? -180 : 0}deg)`,
                zIndex: i === moving ? leaves + 1 : turned ? i + 1 : leaves - i,
              }}
            >
              <div className={cn(face, shadow)}>
                {picture(i * 2)}
                <div aria-hidden="true" className="absolute inset-y-0 left-0 w-7 bg-linear-to-r from-black/15 to-transparent" />
              </div>
              <div className={cn(face, shadow, "[transform:rotateY(180deg)]", i * 2 + 1 >= count && "bg-cream")}>
                {picture(i * 2 + 1)}
                <div aria-hidden="true" className="absolute inset-y-0 right-0 w-7 bg-linear-to-l from-black/15 to-transparent" />
              </div>
            </div>
          ) : (
            <div
              key={`single-${i}`}
              data-leaf
              data-turned={turned || undefined}
              className={cn("absolute inset-0 origin-left bg-white", shadow, turn, turned && "opacity-0")}
              style={{
                transform: `perspective(1400px) rotateY(${turned ? -100 : 0}deg)`,
                zIndex: leaves - i,
              }}
            >
              {picture(i)}
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <span aria-live="polite" className="font-mono text-[11px] tracking-[1.4px] text-neutral-500 tabular-nums">
            {shown.map((i) => pad(i + 1)).join("–")} / {pad(count)}
          </span>
          {/* -10px: optical alignment of the chevron on the page edge. */}
          <div className="flex items-center gap-1 -mr-2.5">
            <button
              type="button"
              aria-label="Page précédente"
              className={cn(controlButton, "disabled:opacity-30")}
              disabled={step === 0}
              onClick={() => go(-1)}
            >
              <ChevronLeft size={24} strokeWidth={1.6} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Page suivante"
              className={cn(controlButton, "disabled:opacity-30")}
              disabled={step === last}
              onClick={() => go(1)}
            >
              <ChevronRight size={24} strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

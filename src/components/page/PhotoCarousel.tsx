import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { WordPressImage } from "#/types/wordpress.ts";
import { cn } from "#/lib/utils.ts";
import { ResponsiveImage } from "./ResponsiveImage.tsx";
import { controlButton, pad } from "./Carousel.tsx";

interface PhotoCarouselProps {
  images: WordPressImage[];
  sizes: string;
  imageClass: string;
  label: string;
}

const SWIPE_MIN = 50;

// One photo: a still image. Several: arrows, swipe and keyboard.
export function PhotoCarousel({ images, sizes, imageClass, label }: PhotoCarouselProps) {
  const [index, setIndex] = useState(0);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const count = images.length;

  if (!count) return null;
  if (count === 1)
    return <ResponsiveImage image={images[0]} sizes={sizes} className={cn("w-full object-cover rounded-lg", imageClass)} />;

  const go = (step: number) => {
    setIndex((i) => (i + step + count) % count);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(e.clientY - start.y)) go(dx < 0 ? 1 : -1);
  };

  return (
    <div
      role="group"
      aria-roledescription="carrousel"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        go(e.key === "ArrowLeft" ? -1 : 1);
      }}
    >
      {/* All photos in one cell, faded in turn. */}
      <div
        className="grid touch-pan-y"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") swipeStart.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStart.current = null)}
      >
        {images.map((image, i) => (
          <ResponsiveImage
            key={i}
            image={image}
            sizes={sizes}
            ariaHidden={i !== index}
            className={cn(
              "col-start-1 row-start-1 w-full object-cover rounded-lg transition-opacity duration-[180ms] ease-out motion-reduce:transition-none",
              imageClass,
              i === index ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
      </div>

      <div className="grid grid-cols-[auto_1fr_auto] items-center mt-2">
        <span
          aria-hidden="true"
          className="font-mono text-[11px] tracking-[1.4px] text-neutral-500 tabular-nums"
        >
          {pad(index + 1)} / {pad(count)}
        </span>
        {/* -10px: optical alignment of the chevron on the image edge. */}
        <div className="col-start-3 flex items-center gap-1 -mr-2.5">
          <button
            type="button"
            data-control="prev"
            aria-label="Photo précédente"
            className={controlButton}
            onClick={() => go(-1)}
          >
            <ChevronLeft size={24} strokeWidth={1.6} aria-hidden="true" />
          </button>
          <button
            type="button"
            data-control="next"
            aria-label="Photo suivante"
            className={controlButton}
            onClick={() => go(1)}
          >
            <ChevronRight size={24} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        Photo {index + 1} sur {count}
      </p>
    </div>
  );
}

import { useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { WordPressImage } from "#/types/wordpress.ts";
import { cn } from "#/lib/utils.ts";
import { ResponsiveImage } from "./ResponsiveImage.tsx";
import { RichText, rowLabel } from "./Section.tsx";

export interface Slide {
  image: WordPressImage | null;
  titre: string;
  legende?: string;
  texte_court?: string;
  texte: string;
}

interface CarouselProps {
  slides: Slide[];
  label: string;
}

const SWIPE_MIN = 50;
const DESKTOP = "(min-width: 1024px)";
const pad = (n: number) => String(n).padStart(2, "0");
// Ring drawn inside: the stage clips vertically.
const button =
  "inline-flex items-center justify-center size-11 rounded text-kaki hover:text-kaki-dark transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-kaki";
const bodyText = "cesure-mots-longs text-[15px] leading-6 md:text-base md:leading-[26px] text-neutral-700";

const BLOCK = "p, li, h1, h2, h3, h4, h5, h6, blockquote, div";

const textNodes = (root: HTMLElement) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  return nodes;
};

// Where a word ends, as [text node index, offset]: the only places the text may be cut.
function wordEnds(root: HTMLElement) {
  const nodes = textNodes(root);
  const ends: [number, number][] = [];
  nodes.forEach((node, n) => {
    for (const m of node.data.matchAll(/\S(?=\s)/g)) ends.push([n, m.index + 1]);
    const next = nodes[n + 1];
    // A text node ending a paragraph ends a word too.
    if (/\S$/.test(node.data) && next && next.parentElement?.closest(BLOCK) !== node.parentElement?.closest(BLOCK))
      ends.push([n, node.data.length]);
  });
  return ends;
}

// Drops everything after the cut and ends the text with "…".
function cutAfter(root: HTMLElement, [n, offset]: [number, number]) {
  const node = textNodes(root)[n];
  const range = document.createRange();
  range.setStart(node, offset);
  range.setEnd(root, root.childNodes.length);
  range.deleteContents();
  node.data = node.data.replace(/[\s,;:.–—-]+$/, "") + "…";
  // A cut line is a full one: spread it like the lines above.
  const block = node.parentElement?.closest<HTMLElement>(BLOCK);
  (block && root.contains(block) ? block : root).style.textAlignLast = "justify";
}

const lineCount = (root: HTMLElement) => {
  const range = document.createRange();
  const tops = new Set<number>();
  for (const node of textNodes(root)) {
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) if (rect.width) tops.add(Math.round(rect.top));
  }
  return Math.max(tops.size, 1);
};

// Cuts `text` after a word with "…" and stretches its lines so the last one lands on the bottom of
// `box`. Done by hand: Safari's line-clamp drops the "…" across paragraphs. True when cut.
function fitText(box: HTMLElement, text: HTMLElement, source: string) {
  text.innerHTML = source;
  text.style.cssText = "";
  if (!window.matchMedia(DESKTOP).matches) return false;
  const target = box.clientHeight;
  const height = () => text.getBoundingClientRect().height;
  if (!target || height() <= target) return false;

  const ends = wordEnds(text);
  if (!ends.length) return false;
  const heightAt = (i: number) => {
    text.innerHTML = source;
    cutAfter(text, ends[i]);
    return height();
  };
  // Last cut whose height stays under `limit` (heights grow with the cut).
  const lastUnder = (limit: number) => {
    let lo = 0;
    let hi = ends.length - 1;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (heightAt(mid) <= limit) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  };
  const lineHeight = parseFloat(getComputedStyle(text).lineHeight);
  const under = lastUnder(target);
  const underHeight = heightAt(under);
  // One more line squeezed, or these lines stretched: whichever moves less.
  const more = lastUnder(target + lineHeight * 0.6);
  const moreHeight = heightAt(more);
  let h = moreHeight - target < target - underHeight ? moreHeight : heightAt(under);

  const lines = lineCount(text);
  for (let i = 0; i < 4 && Math.abs(target - h) > 0.5; i++) {
    const current = parseFloat(getComputedStyle(text).lineHeight);
    text.style.lineHeight = `${current + (target - h) / lines}px`;
    h = height();
  }
  return true;
}

interface SlideViewProps {
  slide: Slide;
  index: number;
  count: number;
  open: boolean;
  // Some slide has a caption: below lg, "Voir plus" leaves it the middle slot.
  legendes: boolean;
  suiteId: string;
  onToggle: () => void;
  go: (step: number) => void;
}

function SlideView({ slide, index, count, open, legendes, suiteId, onToggle, go }: SlideViewProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  // No short text: the full one takes its place, always shown.
  const resume = slide.texte_court || slide.texte;
  const suite = slide.texte_court ? slide.texte : "";
  const split = Boolean(slide.image && resume);
  const fit = split && Boolean(slide.texte_court);
  const [cut, setCut] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    const text = textRef.current;
    if (!fit || !box || !text || typeof ResizeObserver === "undefined") return;
    const source = text.innerHTML;
    const run = () => {
      const isCut = fitText(box, text, source);
      if (isCut) text.setAttribute("aria-hidden", "true");
      else text.removeAttribute("aria-hidden");
      setCut(isCut);
    };
    const observer = new ResizeObserver(run);
    observer.observe(box);
    document.fonts?.ready.then(run);
    return () => {
      observer.disconnect();
      text.innerHTML = source;
      text.style.cssText = "";
      text.removeAttribute("aria-hidden");
    };
  }, [fit, resume]);

  return (
    <div
      className={cn(
        "grid grid-cols-[auto_1fr_auto] items-center",
        split && "lg:grid-cols-[auto_1fr_auto_2rem_calc((100%-2rem)/3)]",
      )}
    >
      {slide.image && (
        <ResponsiveImage
          image={slide.image}
          sizes="(min-width: 1024px) 486px, (min-width: 768px) 760px, 100vw"
          loading={index === 0 ? "eager" : "lazy"}
          className={cn(
            "col-span-full row-start-1 block w-full aspect-square object-cover rounded-lg",
            split && "lg:col-span-3",
          )}
        />
      )}

      {slide.image && slide.legende && (
        <p
          className={cn(
            rowLabel,
            "row-start-2 mt-2 min-w-0 px-3 justify-self-center text-center break-words line-clamp-2",
            count > 1 ? "col-start-2" : "col-span-full",
            count < 2 && split && "lg:col-span-3",
          )}
        >
          {slide.legende}
        </p>
      )}

      {count > 1 && (
        <>
          <span
            aria-hidden="true"
            className="row-start-2 col-start-1 mt-2 font-mono text-[11px] tracking-[1.4px] text-neutral-500 tabular-nums"
          >
            {pad(index + 1)} / {pad(count)}
          </span>
          {/* -10px: optical alignment of the chevron on the image edge. */}
          <div className="row-start-2 col-start-3 mt-2 flex items-center gap-1 -mr-2.5">
            <button
              type="button"
              data-control="prev"
              aria-label="Diapositive précédente"
              className={button}
              onClick={() => go(-1)}
            >
              <ChevronLeft size={24} strokeWidth={1.6} aria-hidden="true" />
            </button>
            <button
              type="button"
              data-control="next"
              aria-label="Diapositive suivante"
              className={button}
              onClick={() => go(1)}
            >
              <ChevronRight size={24} strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>
        </>
      )}

      {suite && (
        <button
          type="button"
          data-control="suite"
          aria-expanded={open}
          aria-controls={suiteId}
          onClick={onToggle}
          className={cn(
            "inline-flex items-center min-h-11 font-mono text-xs tracking-[0.6px] uppercase text-kaki hover:text-kaki-dark transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kaki",
            legendes
              ? "row-start-4 col-span-full justify-self-start mt-1"
              : cn("row-start-2 mt-2", count > 1 ? "col-start-2 justify-self-center" : "col-start-1 justify-self-start"),
            split && "lg:row-start-2 lg:col-start-5 lg:col-span-1 lg:justify-self-end lg:mt-2",
          )}
        >
          {open ? "Voir moins −" : "Voir plus +"}
        </button>
      )}

      {resume && (
        // Desktop: sized by the image row only. The clip spares accents and descenders.
        <div
          ref={boxRef}
          className={cn(
            "col-span-full row-start-3 mt-4 md:mt-3",
            split && "lg:col-start-5 lg:col-span-1 lg:row-start-1 lg:mt-0 lg:self-stretch",
            fit && "lg:[contain:size] lg:[clip-path:inset(-0.5em_-1em_-0.3em_-1em)]",
          )}
        >
          <RichText
            ref={textRef}
            html={resume}
            className={cn(
              bodyText,
              slide.texte_court && "italic italique-inverse text-[14px] leading-[23px] md:text-[14px] md:leading-[23px]",
              split && "lg:[text-box:trim-both_cap_alphabetic]",
            )}
          />
          {/* The cut text is shown; the whole one is read. */}
          {cut && <RichText html={resume} className="sr-only" />}
        </div>
      )}

      {suite && (
        <div
          id={suiteId}
          hidden={!open}
          // 16px: room left under the chevron ink, so the seen gap matches image to text.
          className={cn("col-span-full", legendes ? "row-start-5" : "row-start-4 mt-4", split && "lg:mt-4")}
        >
          <RichText
            html={suite}
            className={cn(bodyText, split && "lg:[text-box:trim-start_cap_alphabetic]")}
          />
        </div>
      )}
    </div>
  );
}

export function Carousel({ slides, label }: CarouselProps) {
  const [index, setIndex] = useState(0);
  // Shared: a reader who opened one slide's text wants the next ones open too.
  const [open, setOpen] = useState(false);
  const [height, setHeight] = useState<number>();
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const pendingFocus = useRef<string | null>(null);
  const baseId = useId();
  const count = slides.length;
  const legendes = slides.some((s) => s.image && s.legende);

  // Stage height follows the active slide (auto until hydrated).
  useEffect(() => {
    const active = stageRef.current?.querySelector<HTMLElement>("[data-active]");
    if (!active || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      setHeight(entry.borderBoxSize[0]?.blockSize ?? entry.target.getBoundingClientRect().height);
    });
    observer.observe(active);
    return () => observer.disconnect();
  }, [index]);

  // Each slide has its own buttons: carry focus over to the new slide's.
  useEffect(() => {
    if (!pendingFocus.current) return;
    rootRef.current
      ?.querySelector<HTMLElement>(`[data-active] [data-control="${pendingFocus.current}"]`)
      ?.focus();
    pendingFocus.current = null;
  }, [index]);

  if (!count) return null;

  const go = (step: number) => {
    const focused = document.activeElement;
    if (rootRef.current?.querySelector("[data-active]")?.contains(focused)) {
      pendingFocus.current = focused?.getAttribute("data-control") ?? null;
      if (!pendingFocus.current) rootRef.current.focus();
    }
    setIndex((i) => (i + step + count) % count);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (count < 2) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      go(e.key === "ArrowLeft" ? -1 : 1);
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || count < 2) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(e.clientY - start.y)) {
      go(dx < 0 ? 1 : -1);
    }
  };

  return (
    <div
      ref={rootRef}
      role="group"
      aria-roledescription="carrousel"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className="outline-none"
    >
      {/* Only the active slide is in flow; the others sit on top of it, faded out. */}
      <div
        ref={stageRef}
        style={{ height }}
        className="relative overflow-y-clip touch-pan-y transition-[height] duration-[180ms] ease-out motion-reduce:transition-none"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") swipeStart.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStart.current = null)}
      >
        {slides.map((slide, i) => {
          const active = i === index;
          return (
            <div
              key={i}
              role="group"
              aria-roledescription="diapositive"
              aria-label={`${i + 1} sur ${count}`}
              inert={!active}
              data-active={active || undefined}
              className={cn(
                "duration-[180ms] motion-reduce:transition-none",
                // Shown at once (so its buttons can take focus), hidden after the fade.
                active
                  ? "relative opacity-100 transition-opacity"
                  : "absolute inset-x-0 top-0 invisible opacity-0 transition-[opacity,visibility]",
              )}
            >
              {slide.titre && (
                <h4 className="max-w-[calc(100%-24px)] text-base leading-5 mb-2 md:max-w-[calc(100%-32px)] md:text-lg md:leading-[22px] font-semibold uppercase tracking-[-0.2px] text-neutral-700">
                  {slide.titre}
                </h4>
              )}
              <SlideView
                slide={slide}
                index={i}
                count={count}
                open={open}
                legendes={legendes}
                suiteId={`${baseId}-suite-${i}`}
                onToggle={() => setOpen((o) => !o)}
                go={go}
              />
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <p aria-live="polite" className="sr-only">
          Diapositive {index + 1} sur {count}
        </p>
      )}
    </div>
  );
}

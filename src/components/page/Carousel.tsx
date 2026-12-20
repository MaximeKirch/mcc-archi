import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import type { WordPressImage } from "#/types/wordpress.ts";
import { cn, estHtml } from "#/lib/utils.ts";
import { ResponsiveImage } from "./ResponsiveImage.tsx";
import { voirPlusClass } from "./TexteRepliable.tsx";
import { rowLabel } from "./Section.tsx";

export interface Slide {
  image: WordPressImage | null;
  titre: string;
  legende?: string;
  texte: string;
}

interface CarouselProps {
  slides: Slide[];
  label: string;
}

const SWIPE_MIN = 50;
const DESKTOP = "(min-width: 1024px)";
const MOBILE = "(max-width: 767px)";
// Mobile preview: this many lines, cut with "(...)" when the text goes on.
const LIGNES_MOBILE = 8;
// Narrow no-break space: justification stretches normal spaces, so "(...)" stays glued to its word.
export const COUPURE = "\u202f(...)";
export const pad = (n: number) => String(n).padStart(2, "0");
// Ring drawn inside: the stage clips vertically.
export const controlButton =
  "inline-flex items-center justify-center size-11 rounded text-kaki hover:text-kaki-dark transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-kaki";
const textClass =
  "texte-riche cesure-mots-longs text-[14px] leading-[23px] text-neutral-700";

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Old plain text: a blank line between paragraphs.
export function toHtml(text: string) {
  if (estHtml(text)) return text;
  return text
    .split(/\n\s*\n/)
    .filter((p) => p.trim())
    .map((p) => `<p>${escapeHtml(p.trim())}</p>`)
    .join("");
}

const BLOCK = "p, li, h1, h2, h3, h4, h5, h6, blockquote, div";

const textNodes = (root: Node) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  return nodes;
};

// Where a word ends, as [text node index, offset]: the only places the text may be cut.
export function wordEnds(root: HTMLElement) {
  const nodes = textNodes(root);
  const ends: [number, number][] = [];
  const filled = (node: Text) => /\S/.test(node.data);
  nodes.forEach((node, n) => {
    for (const m of node.data.matchAll(/\S(?=\s)/g)) ends.push([n, m.index + 1]);
    const next = nodes.slice(n + 1).find(filled);
    // A text node ending a paragraph ends a word too.
    if (/\S$/.test(node.data) && next && next.parentElement?.closest(BLOCK) !== node.parentElement?.closest(BLOCK))
      ends.push([n, node.data.length]);
  });
  // Only spaces after the last word: cutting there would leave nothing to show.
  let last = nodes.length - 1;
  while (last >= 0 && !filled(nodes[last])) last--;
  const lastEnd = last < 0 ? 0 : nodes[last].data.trimEnd().length;
  return ends.filter(([n, offset]) => n < last || (n === last && offset < lastEnd));
}

// Drops everything after `end` and closes the text with "(...)" on a full, justified line.
// `justifier` false: the last line stays flush left (a short line would show wide gaps).
export function cutAt(root: HTMLElement, [n, offset]: [number, number], justifier = true, fin = COUPURE) {
  const node = textNodes(root)[n];
  const range = document.createRange();
  range.setStart(node, offset);
  range.setEnd(root, root.childNodes.length);
  range.deleteContents();
  node.data = node.data.replace(/[\s,;:.–—-]+$/, "") + fin;
  const block = node.parentElement?.closest<HTMLElement>(BLOCK);
  if (justifier) (block && root.contains(block) ? block : root).style.textAlignLast = "justify";
}

export interface Fit {
  html: string;
  cut: boolean;
}

// Cuts `source` after a word with "(...)" if taller than `target` px.
// Done by hand: Safari's line-clamp drops the ellipsis.
export function fitText(el: HTMLElement, source: string, target: number, justifier = true, fin = COUPURE): Fit | null {
  el.innerHTML = source;
  if (!target) return null;
  const heightNow = () => el.getBoundingClientRect().height;
  // 1px: rounding.
  if (heightNow() <= target + 1) return { html: source, cut: false };

  const ends = wordEnds(el);
  if (!ends.length) return null;
  const cutTo = (i: number) => {
    el.innerHTML = source;
    cutAt(el, ends[i], justifier, fin);
  };
  // Last cut that fits (heights grow with the cut).
  let lo = 0;
  let hi = ends.length - 1;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    cutTo(mid);
    if (heightNow() <= target + 1) lo = mid;
    else hi = mid - 1;
  }
  cutTo(lo);
  return { html: el.innerHTML, cut: true };
}

// `lignes` lines of text, paragraph gaps not counted as lines: the allowed height grows with the gaps it holds.
// `fin`: what closes the cut text (room for a chevron after the "(...)").
export function fitLignes(el: HTMLElement, source: string, lignes: number, fin = COUPURE): Fit | null {
  el.innerHTML = source;
  const hauteurLigne = parseFloat(getComputedStyle(el).lineHeight) || 23;
  // Space between paragraphs: top margin of the 2nd (rich text) or bottom margin of the 1st (space-y).
  const [p1, p2] = [el.children[0], el.children[1]];
  const ecart = p2 ? Math.max(parseFloat(getComputedStyle(p2).marginTop) || 0, parseFloat(getComputedStyle(p1).marginBottom) || 0) : 0;
  let fit: Fit | null = null;
  for (let sauts = 0; sauts < 4; sauts++) {
    // +8px: bold or italic runs make a line a pixel or two taller, never a whole line.
    fit = fitText(el, source, lignes * hauteurLigne + sauts * ecart + 8, false, fin);
    if (!fit?.cut) return fit;
    // Paragraph breaks left in the cut text: enough room for them?
    const restants = Math.max(0, el.querySelectorAll(":scope > *").length - 1);
    if (restants <= sauts) return fit;
  }
  return fit;
}

const sameFit = (a: Fit | null, b: Fit | null) => JSON.stringify(a) === JSON.stringify(b);

interface SlideViewProps {
  slide: Slide;
  index: number;
  count: number;
  go: (step: number) => void;
}

function SlideView({ slide, index, count, go }: SlideViewProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const source = slide.texte ? toHtml(slide.texte) : "";
  const side = Boolean(slide.image && source);
  const [fit, setFit] = useState<Fit | null>(null);
  // Mobile: first lines only, the rest behind "Voir plus".
  const [ouvert, setOuvert] = useState(false);
  const texteId = useId();

  // Desktop, beside the image: as tall as it. Mobile: a few lines. Between, the whole text.
  useEffect(() => {
    const box = boxRef.current;
    const measure = measureRef.current;
    if (!side || !box || !measure || typeof ResizeObserver === "undefined") return;
    const run = () => {
      let next: Fit | null = null;
      if (window.matchMedia(DESKTOP).matches) next = fitText(measure, source, box.clientHeight);
      else if (window.matchMedia(MOBILE).matches && !ouvert)
        next = fitLignes(measure, source, LIGNES_MOBILE);
      measure.innerHTML = "";
      setFit((prev) => (sameFit(prev, next) ? prev : next));
    };
    const observer = new ResizeObserver(run);
    observer.observe(box);
    document.fonts?.ready.then(run);
    return () => observer.disconnect();
  }, [source, side, ouvert]);

  return (
    <div
      className={cn(
        "grid grid-cols-[auto_1fr_auto] items-center",
        side && "lg:grid-cols-[auto_1fr_auto_2rem_calc((100%-2rem)/3)]",
      )}
    >
      {slide.image && (
        <ResponsiveImage
          image={slide.image}
          sizes="(min-width: 1024px) 486px, (min-width: 768px) 760px, 100vw"
          loading={index === 0 ? "eager" : "lazy"}
          className={cn(
            "col-span-full row-start-1 block w-full aspect-[3/4] object-cover rounded-lg",
            side && "lg:col-span-3",
          )}
        />
      )}

      {slide.image && slide.legende && (
        <p
          className={cn(
            rowLabel,
            "row-start-2 mt-2 min-w-0 px-3 justify-self-center text-center break-words line-clamp-2 text-[11px] leading-[16.5px]",
            count > 1 ? "col-start-2" : "col-span-full",
            // Mobile: its own line under the counter and arrows, on one line; 18px under the counter, like the portfolio cards.
            count > 1 && "max-md:col-span-full max-md:col-start-1 max-md:row-start-3 max-md:mt-1 max-md:justify-self-start max-md:px-0 max-md:text-left max-md:line-clamp-1",
            count < 2 && side && "lg:col-span-3",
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
              className={controlButton}
              onClick={() => go(-1)}
            >
              <ChevronLeft size={24} strokeWidth={1.6} aria-hidden="true" />
            </button>
            <button
              type="button"
              data-control="next"
              aria-label="Diapositive suivante"
              className={controlButton}
              onClick={() => go(1)}
            >
              <ChevronRight size={24} strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>
        </>
      )}

      {source && (
        // Desktop: sized by the image row only, clipped until fitted. The clip spares accents and descenders.
        <div
          ref={boxRef}
          className={cn(
            "relative col-span-full row-start-3 mt-4 md:mt-3",
            slide.image && slide.legende && count > 1 && "max-md:row-start-4",
            side &&
              "lg:col-start-5 lg:col-span-1 lg:row-start-1 lg:mt-0 lg:self-stretch lg:[contain:size] lg:[clip-path:inset(-0.5em_-1em_-0.3em_-1em)]",
          )}
        >
          {side && (
            <div
              ref={measureRef}
              aria-hidden="true"
              className={cn(textClass, "invisible absolute inset-x-0 top-0 lg:[text-box:trim-both_cap_alphabetic]")}
            />
          )}
          <div
            id={texteId}
            aria-hidden={fit?.cut || undefined}
            className={cn(
              textClass,
              side && "lg:[text-box:trim-both_cap_alphabetic]",
              // Until measured (server render): same height as the preview.
              !fit && !ouvert && "max-md:max-h-[184px] max-md:overflow-hidden",
            )}
            dangerouslySetInnerHTML={{ __html: fit?.html ?? source }}
          />
          {/* The cut text is shown; the whole one is read. */}
          {fit?.cut && <div className="sr-only" dangerouslySetInnerHTML={{ __html: source }} />}
          {(fit?.cut || ouvert) && (
            <button
              type="button"
              aria-expanded={ouvert}
              aria-controls={texteId}
              onClick={() => setOuvert((o) => !o)}
              className={cn(voirPlusClass, "md:hidden")}
            >
              {ouvert ? "Voir moins" : "Voir plus"}
              <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" className={cn("transition-transform", ouvert && "rotate-180")} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function Carousel({ slides, label }: CarouselProps) {
  const [index, setIndex] = useState(0);
  const [height, setHeight] = useState<number>();
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const pendingFocus = useRef<string | null>(null);
  const count = slides.length;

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

import { ChevronDown } from "lucide-react";
import { normalizeImage } from "#/lib/wp.ts";
import type { WordPressImage } from "#/types/wordpress.ts";
import { ResponsiveImage } from "./ResponsiveImage.tsx";

export interface Anchor {
  id: string;
  label: string;
  // Hero cards only.
  image?: WordPressImage | null;
}

// Hero cards of a page's sections (Atelier, Portfolio).
export function sectionAnchors(
  sections: { id: string; title: string; photo?: WordPressImage | false | null }[],
): Anchor[] {
  return sections.map(({ id, title, photo }) => ({ id, label: title, image: normalizeImage(photo) }));
}

export function AnchorNav({ anchors }: { anchors: Anchor[] }) {
  if (!anchors.length) return null;

  return (
    // -mb cancels the last link's tap padding, so the gap below is measured from the text.
    <nav
      aria-label="Sous-parties de la page"
      className="drop-in [--drop-delay:0.55s] flex flex-col gap-2 mt-4 -mb-3.5 lg:my-0 lg:gap-8 lg:self-center lg:w-full"
    >
      {anchors.map((anchor, i) => (
        <a
          key={anchor.id}
          href={`#${anchor.id}`}
          aria-label={anchor.label}
          className="flex items-center gap-3 min-h-12 py-2 lg:justify-center lg:items-baseline lg:gap-4 lg:py-3 text-kaki hover:text-kaki-dark transition-colors"
        >
          <span className="font-mono text-[22px] text-neutral-500">
            {String(i + 1).padStart(2, "0")}
          </span>
          {/* Equal-width lines: one span per letter, spread by space-between. */}
          <span
            aria-hidden="true"
            className="font-mono flex-1 font-bold lg:flex-none lg:w-[380px] flex justify-between text-[13px] lg:text-base uppercase"
          >
            {[...anchor.label].map((char, j) => (
              <span key={j}>{char === " " ? " " : char}</span>
            ))}
          </span>
          <span aria-hidden="true" className="font-mono text-[13px] lg:text-base">
            ↓
          </span>
        </a>
      ))}
    </nav>
  );
}

// Card picture shapes: rectangle, plein cintre, arc surbaissé.
const CARD_SHAPES = ["", "md:rounded-t-full", "md:arc-surbaisse"];

// Fewest lines of at most `max` chars, then the most even ones.
export function balancedLines(label: string, max: number): string[] {
  const words = label.split(/\s+/).filter(Boolean);
  const best: { lines: string[]; widest: number }[] = [];
  best[words.length] = { lines: [], widest: 0 };
  for (let i = words.length - 1; i >= 0; i--) {
    for (let j = i + 1; j <= words.length; j++) {
      const line = words.slice(i, j).join(" ");
      if (line.length > max && j > i + 1) break;
      const rest = best[j];
      const option = { lines: [line, ...rest.lines], widest: Math.max(line.length, rest.widest) };
      const current = best[i];
      if (
        !current ||
        option.lines.length < current.lines.length ||
        (option.lines.length === current.lines.length && option.widest < current.widest)
      )
        best[i] = option;
    }
  }
  return best[0]?.lines ?? [];
}

// Equal-width line: one span per letter, spread by space-between.
function spread(text: string) {
  return [...text].map((char, j) => <span key={j}>{char === " " ? "\u00a0" : char}</span>);
}

// One card per part: picture on top, title below.
export function AnchorCards({ anchors }: { anchors: Anchor[] }) {
  if (!anchors.length) return null;
  // Same size on every card: the longest word (14 chars at least) fills the photo.
  const maxChars = Math.max(14, ...anchors.flatMap((a) => a.label.split(/\s+/).map((w) => w.length)));

  return (
    <nav
      aria-label="Sous-parties de la page"
      className="flex flex-col gap-1.5 md:grid md:grid-cols-3 md:gap-6 lg:gap-8"
    >
      {anchors.map((anchor, i) => {
        const shape = CARD_SHAPES[i % CARD_SHAPES.length];
        return (
          <a
            key={anchor.id}
            href={`#${anchor.id}`}
            aria-label={anchor.label}
            // Hero cards: slower, one after the other.
            style={{ "--drop-dur": "1.6s", "--drop-delay": `${0.6 + i * 0.35}s` } as React.CSSProperties}
            // Stacked on mobile: fade only, or each band drops over the next one.
            className="drop-in max-md:[--drop-y:0px] group relative flex h-12 items-center gap-3 overflow-hidden rounded-[4px] bg-kaki px-4 text-cream md:h-auto md:flex-col md:items-stretch md:gap-0 md:overflow-visible md:rounded-none md:bg-transparent md:px-0 md:text-kaki md:hover:text-kaki-dark transition-colors"
          >
            {/* The section's photo; the logo when it has none. */}
            <span
              aria-hidden="true"
              className="hidden md:block md:w-3/4 md:self-center md:aspect-[3/4] @container"
            >
              {anchor.image ? (
                // Shape on the wrapper so the hover tint is cut like the photo.
                <span className={`relative block size-full ${shape} overflow-hidden`}>
                  <ResponsiveImage
                    image={anchor.image}
                    sizes="30vw"
                    loading="eager"
                    // Ratio on the img itself: the box's aspect-ratio height doesn't reach a % height.
                    className="block size-full md:aspect-[3/4] object-cover transition-[scale,filter] duration-700 ease-out grayscale-[30%] group-hover:grayscale-0 lg:group-hover:grayscale"
                  />
                  {/* Same kaki tint as the project cards, from lg. */}
                  <span className="absolute inset-0 bg-kaki mix-blend-multiply opacity-0 lg:group-hover:opacity-70 transition-opacity duration-500 pointer-events-none" />
                </span>
              ) : (
                <img src="/LOGO%20-%20Fond%20kaki%20-%20FINAL.png" alt="" className={`size-full object-contain max-md:hidden ${shape}`} />
              )}
            </span>
            {/* Mobile band: plain kaki, no photo. */}
            <span aria-hidden="true" className="flex-1 text-sm font-semibold uppercase leading-5 md:hidden">
              {anchor.label}
            </span>
            <ChevronDown size={20} strokeWidth={1.8} aria-hidden="true" className="md:hidden" />
            {/* From md: as wide as the photo, every line spread. Manrope caps ≈ 0.67em, so this fills ~90%. */}
            <span aria-hidden="true" className="hidden md:block w-3/4 self-center mt-6 lg:mt-8 @container">
              <span
                className="block uppercase leading-[1.15]"
                style={{ fontSize: `${130 / maxChars}cqw` }}
              >
                {balancedLines(anchor.label, maxChars).map((line, j) => (
                  <span key={j} className="flex justify-between">
                    {spread(line)}
                  </span>
                ))}
              </span>
            </span>
          </a>
        );
      })}
    </nav>
  );
}

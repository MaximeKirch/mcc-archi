import type { WordPressImage } from "#/types/wordpress.ts";
import { ResponsiveImage } from "./ResponsiveImage.tsx";

export interface Anchor {
  id: string;
  label: string;
  // Atelier cards only.
  image?: WordPressImage | null;
}

export function AnchorNav({ anchors }: { anchors: Anchor[] }) {
  if (!anchors.length) return null;

  return (
    // -mb cancels the last link's tap padding, so the gap below is measured from the text.
    <nav
      aria-label="Sous-parties de la page"
      className="js-hero-fade flex flex-col gap-2 mt-4 -mb-3.5 lg:my-0 lg:gap-8 lg:self-center lg:w-full"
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

// One card per part: picture on top, title below.
export function AnchorCards({ anchors }: { anchors: Anchor[] }) {
  if (!anchors.length) return null;

  return (
    <nav
      aria-label="Sous-parties de la page"
      className="flex flex-col gap-5 md:grid md:grid-cols-3 md:gap-6 lg:gap-8"
    >
      {anchors.map((anchor) => (
        <a
          key={anchor.id}
          href={`#${anchor.id}`}
          aria-label={anchor.label}
          className="js-hero-fade flex items-center gap-4 md:flex-col md:items-stretch md:gap-0 text-kaki hover:text-kaki-dark transition-colors"
        >
          {/* The section's photo, cut round; the logo when it has none. */}
          <span
            aria-hidden="true"
            className="shrink-0 size-12 md:size-auto md:w-1/2 md:self-center md:aspect-square"
          >
            {anchor.image ? (
              <ResponsiveImage
                image={anchor.image}
                sizes="(min-width: 768px) 20vw, 48px"
                loading="eager"
                // Square on the img itself: the box's aspect-ratio height doesn't reach a % height.
                className="size-full aspect-square rounded-full object-cover"
              />
            ) : (
              <img src="/LOGO%20-%20Fond%20kaki%20-%20FINAL.png" alt="" className="size-full" />
            )}
          </span>
          {/* Equal-width lines: one span per letter, spread by space-between. */}
          <span
            aria-hidden="true"
            className="font-mono flex-1 min-h-12 md:mt-6 lg:mt-8 font-bold flex items-center justify-between text-[13px] md:text-xs lg:text-base uppercase"
          >
            {[...anchor.label].map((char, j) => (
              <span key={j}>{char === " " ? "\u00a0" : char}</span>
            ))}
          </span>
        </a>
      ))}
    </nav>
  );
}

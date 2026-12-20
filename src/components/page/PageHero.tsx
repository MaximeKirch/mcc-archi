import type { WordPressImage } from "#/types/wordpress.ts";
import { AnchorCards, AnchorNav } from "./AnchorNav.tsx";
import type { Anchor } from "./AnchorNav.tsx";
import { ResponsiveImage } from "./ResponsiveImage.tsx";

interface PageHeroProps {
  title: string;
  image?: WordPressImage | null;
  anchors: Anchor[];
  // A row of cards instead of the photo beside the links.
  cards?: boolean;
}

// Left side bearing of Manrope 600 capitals, in em (others: 0.07).
const APPROCHE: Record<string, number> = { A: 0.02, Æ: 0.02, C: 0.03, G: 0.03, O: 0.03, Q: 0.03, Œ: 0.03, S: 0.04, Z: 0.05, I: 0.08, L: 0.08, J: 0, V: 0, Y: 0, T: 0.01, W: 0.01, X: 0.01 };

// Pulls the first letter's stem onto the column edge; accents ignored.
export function approche(titre: string): number {
  const lettre = titre.trim().normalize("NFD").charAt(0).toLocaleUpperCase("fr-FR");
  return APPROCHE[lettre] ?? 0.07;
}

function HeroTitle({ title }: { title: string }) {
  return (
    // Trim box to cap height.
    <h1 className="drop-in mt-6 md:mt-12 text-[44px] leading-[52px] tracking-[-2px] md:text-7xl md:leading-[86px] md:tracking-[-3.6px] font-semibold uppercase text-kaki [font-kerning:none] [text-box:trim-both_cap_alphabetic]">
      {title.split(" ").map((word, i) => (
        <span
          key={i}
          className="inline-block [text-box:trim-both_cap_alphabetic] mr-[0.3em] last:mr-0"
          style={i === 0 ? { marginLeft: `-${approche(title)}em` } : undefined}
        >
          <span className="inline-block [text-box:trim-both_cap_alphabetic]">{word}</span>
        </span>
      ))}
    </h1>
  );
}

export function PageHero({ title, image, anchors, cards }: PageHeroProps) {
  if (cards)
    return (
      // Desktop: nav + hero fill the screen, cards centered under the title; -mb as below.
      <div className="lg:flex lg:flex-col lg:min-h-[calc(100svh-65px)] lg:-mb-section">
        <HeroTitle title={title} />
        {/* 24px / 32px under the title, like the home's "Projets" title. */}
        <div className="mt-6 md:mt-8 lg:mt-0 lg:flex-1 lg:flex lg:flex-col lg:justify-center lg:py-16">
          <AnchorCards anchors={anchors} />
        </div>
      </div>
    );
  return (
    // Hero = viewport minus nav (65px); -mb cancels Section's mt so its line hits the bottom.
    <div className="lg:flex lg:flex-col lg:h-[calc(100svh-65px)] lg:min-h-[600px] lg:-mb-section">
      <HeroTitle title={title} />
      <div className="mt-section lg:mt-0 lg:flex-1 lg:min-h-0 lg:py-24 lg:grid lg:grid-cols-2 lg:grid-rows-[minmax(0,1fr)] lg:gap-x-8">
        {image && (
          <ResponsiveImage
            image={image}
            sizes="(min-width: 1024px) 624px, 100vw"
            loading="eager"
            className="drop-in [--drop-delay:0.4s] w-full max-w-[624px] aspect-square object-cover rounded-lg lg:self-center lg:h-full lg:max-h-[624px] lg:w-auto"
          />
        )}
        <AnchorNav anchors={anchors} />
      </div>
    </div>
  );
}

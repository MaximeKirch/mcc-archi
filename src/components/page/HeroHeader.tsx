import { Link } from "@tanstack/react-router";
import { cn } from "#/lib/utils.ts";
import type { HomeLabels } from "#/config/labels.ts";

interface HeroHeaderProps {
  name: string;
  architect: string;
  intro?: string;
  labels: HomeLabels;
  className?: string;
}

const DEFAULT_INTRO =
  "Studio d’architecture & de conception durable basé à Evisa. Accompagnement sur-mesure pour vos projets de vie et support.";

// Desktop: no underline; a line draws left to right on hover. Colour unchanged.
const desktopLinkClass =
  "relative no-underline text-xs font-mono font-bold uppercase tracking-wider text-kaki pb-0.5 w-max leading-none [text-box:trim-both_cap_alphabetic] after:absolute after:left-0 after:-bottom-px after:h-px after:w-full after:bg-kaki after:origin-left after:scale-x-0 after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100 focus-visible:after:scale-x-100 motion-reduce:after:transition-none";

export function HeroHeader({ name, architect, intro = DEFAULT_INTRO, labels, className }: HeroHeaderProps) {
  const words = name.split(" ");
  const firstWord = words[0];

  return (
    <header className={cn("max-w-7xl min-[120rem]:max-w-[1800px] mx-auto", className)}>
      <div className="flex items-start gap-6 lg:grid lg:grid-cols-3 lg:items-stretch">
        <div className="flex-1 overflow-hidden lg:col-span-2 lg:flex lg:flex-col">
          <h1 className="drop-in text-[clamp(2rem,10.5vw,3rem)] md:text-7xl font-semibold tracking-tighter md:tracking-[0.065em] uppercase leading-[1.2] text-kaki">
            {firstWord}{" "}
          </h1>
          <p className="drop-in mb-0 lg:mb-1 mt-6 text-kaki text-sm tracking-[0.065em] uppercase font-mono ">
            {architect} <span className="hidden lg:inline">| </span>{labels.titre_architecte}
            <span className="lg:hidden">
              <br />
              {labels.localisation.replace(/^Atelier d['’]architecture\s*[-–]\s*/i, "")}
            </span>
          </p>
          <p className="drop-in [--drop-delay:0.4s] hidden lg:block lg:mb-4 text-kaki text-sm tracking-[0.065em] uppercase font-mono">
            {labels.localisation}
          </p>
          {/* Last line justified too: flush block on both sides. */}
          <p className="drop-in [--drop-delay:0.4s] hidden lg:block mt-auto w-[436px] text-sm leading-[21px] font-light text-neutral-700 texte-justifie [text-align-last:justify]">
            {intro}
          </p>
        </div>
        <div className="flex flex-col items-end lg:justify-between lg:justify-self-end">
          <img
            src="/LOGO-Kaki-transparent-final.png"
            alt="Cuccà[sa] Architecture"
            className="drop-in h-16 md:h-22 w-auto"
            style={{ borderRadius: 0 }}
          />
          <div className="drop-in [--drop-delay:0.55s] hidden lg:flex lg:flex-col lg:items-end mt-8 lg:mb-[3px] gap-1 ">
            <Link to="/atelier" className={cn(desktopLinkClass, "mb-2")}>
              {labels.lien_atelier}
            </Link>
            <Link to="/portfolio" className={cn(desktopLinkClass, "mb-2")}>
              {labels.lien_portfolio}
            </Link>
            <Link to="/contact" className={desktopLinkClass}>
              {labels.lien_contact}
            </Link>
          </div>
        </div>
      </div>
      <div className="drop-in [--drop-delay:0.7s] mt-4 lg:hidden flex flex-col gap-1">
        <p className="texte-justifie mb-0 text-[15px] leading-[22px] font-light text-neutral-700">
          {intro}
        </p>
      </div>
      <div className="draw-line [--drop-delay:3s] h-[1px] w-full bg-kaki mt-4 lg:mt-8" />
    </header>
  );
}

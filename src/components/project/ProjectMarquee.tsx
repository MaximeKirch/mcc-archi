import { Link } from "@tanstack/react-router";
import type WordPressProject from "#/types/wordpress.ts";
import { cn } from "#/lib/utils.ts";

interface ProjectMarqueeProps {
  projects: WordPressProject[];
  // Anchor of the projects section on /portfolio.
  hash?: string;
  // Needs `carteVar` on an ancestor (lg card width).
  priorityFirst?: boolean;
  // Cards drop in one after the other, then the strip starts.
  entree?: boolean;
  className?: string;
}

const cardWidth = "w-[260px] md:w-[300px] lg:w-[var(--carte)]";

function MarqueeCard({
  project,
  hash,
  priority,
  hidden,
  delai,
}: {
  project: WordPressProject;
  hash?: string;
  priority: boolean;
  hidden: boolean;
  // Entrance delay in seconds.
  delai?: number;
}) {
  const city = project.acf.architecture_localisation.split(",")[0];
  const cover = project.acf.architecture_cover_image;

  return (
    <Link
      to="/portfolio"
      hash={hash}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      className={`group no-underline text-inherit flex flex-col shrink-0 ${cardWidth}${delai === undefined ? "" : " drop-in"}`}
      style={delai === undefined ? undefined : ({ "--drop-dur": "1.6s", "--drop-delay": `${delai}s` } as React.CSSProperties)}
    >
      <div className="aspect-[8.5/10] w-full bg-neutral-100 overflow-hidden relative rounded-sm shadow-sm border border-neutral-200/40">
        {cover ? (
          <img
            src={cover}
            alt={hidden ? "" : project.acf.title}
            className="object-cover w-full h-full group-hover:scale-[1.03] transition-[scale,filter] duration-700 ease-out grayscale-[30%] group-hover:grayscale-0 lg:group-hover:grayscale"
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neutral-400 font-mono text-xs">
            [ NO MEDIA ]
          </div>
        )}
        <div className="absolute inset-0 bg-kaki mix-blend-multiply opacity-0 lg:group-hover:opacity-70 transition-opacity duration-500 pointer-events-none" />
        <span className="absolute inset-0 hidden lg:flex items-center justify-center font-mono text-base tracking-widest text-white uppercase opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 pointer-events-none">
          Voir les projets →
        </span>
      </div>
      <div className="pt-3 flex items-center justify-between text-[11px] font-mono tracking-wider text-neutral-400 uppercase">
        <span>{city}</span>
        <span>{project.acf.annee}</span>
      </div>
    </Link>
  );
}

export function ProjectMarquee({ projects, hash, priorityFirst = false, entree = false, className }: ProjectMarqueeProps) {
  if (!projects.length) return null;
  // Each group must be wider than the column for a seamless loop.
  const reps = Math.max(1, Math.ceil(8 / projects.length));
  const items = Array.from({ length: reps }, () => projects).flat();

  const group = (hidden: boolean) => (
    <div
      aria-hidden={hidden || undefined}
      className={`flex shrink-0 gap-6 lg:gap-8 pr-6 lg:pr-8 ${hidden ? "motion-reduce:hidden" : ""}`}
    >
      {items.map((project, i) => (
        <MarqueeCard
          key={`${project.id}-${i}`}
          project={project}
          hash={hash}
          priority={priorityFirst && !hidden && i === 0}
          hidden={hidden || i >= projects.length}
          // Past the 4th card (off screen) they share a delay.
          delai={entree && !hidden && i < projects.length ? 1.15 + Math.min(i, 3) * 0.35 : undefined}
        />
      ))}
    </div>
  );

  return (
    <div
      className={cn("js-marquee marquee overflow-hidden motion-reduce:overflow-x-auto py-1", className)}
      // Last card has landed.
      style={entree ? ({ "--marquee-delay": "3.8s" } as React.CSSProperties) : undefined}
    >
      <div className="marquee-track flex w-max motion-reduce:animate-none">
        {group(false)}
        {group(true)}
      </div>
    </div>
  );
}

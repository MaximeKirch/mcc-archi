import type WordPressProject from "#/types/wordpress.ts";
import { ProjectCard } from "./ProjectCard.tsx";

interface ProjectGridProps {
  projects: WordPressProject[];
  enCoursLabel?: string;
}

// Home, desktop: card width that lets hero + first row fill the screen.
// 521px: hero, title, card text and 24px margin (next row starts 8px under the fold). 0.85: the 8.5/10 image. 260px floor.
export const carteVar = "lg:[--carte:max(260px,calc((100svh_-_521px)_*_0.85))]";
// Page wide enough for three such cards.
export const largeurPage =
  "lg:max-w-[max(80rem,calc(3_*_var(--carte)_+_4rem))] min-[120rem]:max-w-[max(1800px,calc(3_*_var(--carte)_+_4rem))]";
export function ProjectGrid({ projects, enCoursLabel }: ProjectGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 lg:grid-cols-3 min-[120rem]:grid-cols-4">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} enCoursLabel={enCoursLabel} />
      ))}
    </div>
  );
}

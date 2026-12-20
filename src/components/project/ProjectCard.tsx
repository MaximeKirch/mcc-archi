import { Link } from "@tanstack/react-router";
import { TexteLignes } from "#/components/page/TexteLignes.tsx";
import type WordPressProject from "#/types/wordpress.ts";

interface ProjectCardProps {
  project: WordPressProject;
  enCoursLabel?: string;
}

export function ProjectCard({ project, enCoursLabel = "En cours" }: ProjectCardProps) {
  const city = project.acf.architecture_localisation.split(',')[0];
  const enCours = project.acf.statut === "en_cours";
  const className = "group no-underline text-inherit flex flex-col";

  const article = (
      <article className="flex flex-col h-full">
        <div className="aspect-[8.5/10] w-full bg-neutral-100 overflow-hidden relative rounded-sm shadow-sm border border-neutral-200/40">
          {project.acf.architecture_cover_image ? (
            <img
              src={project.acf.architecture_cover_image}
              alt={project.acf.title}
              className="object-cover w-full h-full group-hover:scale-[1.03] transition-[scale,filter] duration-700 ease-out grayscale-[30%] group-hover:grayscale-0 lg:group-hover:grayscale"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-neutral-400 font-mono text-xs">
              [ NO MEDIA ]
            </div>
          )}
          <div className="absolute inset-0 bg-kaki mix-blend-multiply opacity-0 lg:group-hover:opacity-70 transition-opacity duration-500 pointer-events-none" />
          <span className="absolute inset-0 hidden lg:flex items-center justify-center font-mono text-base tracking-widest text-white uppercase opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 pointer-events-none">
            {enCours ? enCoursLabel : "Voir le projet →"}
          </span>
        </div>

        <div className="pt-3 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-[11px] font-mono tracking-wider text-neutral-400 uppercase mb-3">
              <span>{city}</span>
              <span>{project.acf.annee}</span>
            </div>
            <h2 className="text-xl font-light tracking-tight text-neutral-800 uppercase group-hover:text-neutral-500 transition-colors duration-300">
              {project.acf.title || project.title.rendered}
            </h2>
            <TexteLignes
              html={project.acf.description}
              riche={false}
              partout
              fixe
              lignes={2}
              className="texte-justifie text-neutral-500 text-sm font-light mt-3 leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between pt-1 mt-1 border-t border-line-kaki text-[11px] font-mono text-neutral-400">
            <span className="min-h-[1lh]" />
            {enCours ? (
              <span className="lg:hidden ml-auto uppercase">{enCoursLabel}</span>
            ) : (
              <span className="lg:hidden ml-auto opacity-0 group-hover:opacity-100 translate-y-2 group-hover:-translate-y-0 transition-all duration-300">
                VOIR LE PROJET →
              </span>
            )}
          </div>
        </div>
      </article>
  );

  if (enCours) return <div className={`${className} cursor-default`}>{article}</div>;
  return (
    <Link to="/projets/$slug" params={{ slug: project.slug }} className={className}>
      {article}
    </Link>
  );
}

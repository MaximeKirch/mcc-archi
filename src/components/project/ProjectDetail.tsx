import type WordPressProject from "#/types/wordpress.ts";
import type { ProjectLabels } from "#/config/labels.ts";
import { siteConfig } from "#/config/site.ts";
import { PageNav } from "../page/PageNav.tsx";
import { ProjectSpecs } from "./ProjectSpecs.tsx";
import { ProjectGallery } from "./ProjectGallery.tsx";
import { TexteLignes } from "../page/TexteLignes.tsx";

interface ProjectDetailProps {
  project: WordPressProject;
  labels: ProjectLabels;
  backHash?: string;
}

export interface Photo {
  url: string;
  legende: string;
}

// The ordered gallery, without the rows that have no photo.
export function getGallery(project: WordPressProject): Photo[] {
  const { galerie } = project.acf;
  if (!Array.isArray(galerie)) return [];
  return galerie
    .filter((p) => typeof p.image === "string" && p.image !== "")
    .map((p) => ({ url: p.image as string, legende: p.legende?.trim() ?? "" }));
}

export function ProjectDetail({ project, labels, backHash }: ProjectDetailProps) {
  const gallery = getGallery(project);
  const title = project.acf.title || project.title.rendered;
  // Own hero photo, or the card thumbnail when none was set.
  const hero = project.acf.photo_couverture || project.acf.architecture_cover_image;

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans antialiased">
      <PageNav
        backLabel={labels.retour}
        backTo="/portfolio"
        backHash={backHash}
        rightLabel={`${labels.prefixe} / ${project.acf.title}`}
        sticky
        bordered={false}
        compactBack
      />

      <header
        className="fade-in [--drop-dur:3s] w-full h-[65vh] bg-neutral-200 overflow-hidden relative"
      >
        {hero ? (
          <img
            src={hero}
            alt={title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-neutral-900 text-neutral-500">
            {labels.sans_couverture}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/20 to-transparent pointer-events-none" />
      </header>

      <main className="max-w-7xl mx-auto px-6 pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-y-4 md:gap-y-12 lg:gap-x-16 items-start border-b border-line-kaki pb-[45px]">
          <div className="lg:col-span-3 space-y-6">
            <h1 className="drop-in [--drop-delay:0.6s] [--drop-dur:1.8s] text-3xl md:text-5xl font-light tracking-tight text-neutral-900 uppercase">
              {title}
            </h1>
            <div className="drop-in [--drop-delay:0.9s] [--drop-dur:1.8s] max-w-2xl">
              {/* Mobile: 8 lines, then "Voir plus". */}
              <TexteLignes
                html={project.acf.description}
                riche={false}
                // leading last: tailwind-merge drops an earlier leading-* when a text size follows.
                className="texte-justifie text-neutral-600 text-base md:text-lg leading-relaxed space-y-4 font-light"
              />
            </div>
          </div>
          <ProjectSpecs
            localisation={project.acf.architecture_localisation}
            infos={project.acf.infos}
            labels={labels}
            className="drop-in lg:col-span-2 [--drop-delay:1.2s] [--drop-dur:1.8s]"
          />
        </div>

        <ProjectGallery images={gallery} projectTitle={title} />
      </main>

      <footer className="border-t border-line-kaki bg-neutral-100 py-12 mt-section text-center text-xs text-neutral-400 font-mono">
        © {new Date().getFullYear()} — {siteConfig.name}. Tous droits réservés.
      </footer>
    </div>
  );
}

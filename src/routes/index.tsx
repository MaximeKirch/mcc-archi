import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useRef } from "react";
import { siteConfig } from "#/config/site.ts";
import { HOME_LABELS, withDefaults } from "#/config/labels.ts";
import { projectsQueryOptions } from "#/queries/projects.ts";
import { homePageQueryOptions } from "#/queries/home.ts";
import { asList } from "#/queries/pages.ts";
import { titreAvecNombre } from "#/lib/nombre.ts";
import { jsonLdScript, seoHead, websiteJsonLd } from "#/lib/seo.ts";
import { HeroHeader } from "#/components/page/HeroHeader.tsx";
import { PageNav } from "#/components/page/PageNav.tsx";
import { SiteFooter } from "#/components/page/SiteFooter.tsx";
import { carteVar, largeurPage } from "#/components/project/ProjectGrid.tsx";
import { ProjectMarquee } from "#/components/project/ProjectMarquee.tsx";
import { portfolioPageQueryOptions } from "#/queries/portfolio.ts";
import { cn, projetsAncre } from "#/lib/utils.ts";
import { filledButtonClass } from "#/components/page/buttonStyles.ts";
import { AccompanimentSection, accompagnementRempli } from "#/components/home/AccompanimentSection.tsx";
import { MurValeurs, motsDuMur } from "#/components/home/MurValeurs.tsx";
import { IntroLogo } from "#/components/intro/IntroLogo.tsx";

export const Route = createFileRoute("/")({
  component: HomeComponent,
  loader: async ({ context }) => {
    const [, page] = await Promise.all([
      context.queryClient.ensureQueryData(projectsQueryOptions),
      context.queryClient.ensureQueryData(homePageQueryOptions),
      context.queryClient.ensureQueryData(portfolioPageQueryOptions),
    ]);
    return { seo: page?.acf };
  },
  head: ({ loaderData }) => ({
    ...seoHead(loaderData?.seo, {
      title: `${siteConfig.name} | Atelier d'architecture en Corse`,
      path: "/",
    }),
    scripts: [jsonLdScript(websiteJsonLd)],
  }),
});

// Fade only, once the hero and the strip are in.
const apresCarrousel = "drop-in [--drop-y:0px] [--drop-delay:2.3s]";

function HomeComponent() {
  const { data: projets } = useSuspenseQuery(projectsQueryOptions);
  const { data: page } = useSuspenseQuery(homePageQueryOptions);
  const { data: portfolio } = useSuspenseQuery(portfolioPageQueryOptions);
  const ancreProjets = projetsAncre(asList(portfolio?.acf.sections)) ?? "projets";
  const labels = withDefaults(page?.acf.libelles, HOME_LABELS);
  const accompagnement = accompagnementRempli(asList(page?.acf.accompagnement));
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <IntroLogo pageRef={containerRef} />
      <div
        ref={containerRef}
        className={cn(carteVar, "min-h-screen bg-neutral-50 text-neutral-900 p-4 md:p-8 font-sans antialiased selection:bg-neutral-200")}
      >
        {/* Mobile: same floating bar as the other pages, no back link. Bleeds over the page padding. */}
        <PageNav rightLabel="" showLinks bordered={false} className="lg:hidden -mx-4 -mt-4 w-auto! md:-mx-8 md:-mt-8 mb-4" />
        <main>
          {/* lg: first screen = hero + centred strip; the separator below sits on the fold (2rem = top padding). */}
          <div className="flex flex-col lg:min-h-[calc(100svh-2rem)]">
            <HeroHeader
              name={siteConfig.name}
              architect={siteConfig.architect}
              intro={page?.acf.accroche || undefined}
              labels={labels}
              className={cn("w-full", largeurPage)}
            />
            <div
              className={cn(
                "w-full max-w-7xl min-[120rem]:max-w-[1800px] mx-auto flex flex-col lg:flex-1 lg:justify-center lg:py-6",
                largeurPage,
              )}
            >
              <h2 className="drop-in [--drop-delay:0.85s] text-kaki text-lg leading-[26px] tracking-[1.8px] md:text-2xl md:leading-8 md:tracking-[2.4px] mb-3 md:mb-5 mt-4 lg:mt-0 uppercase font-mono font-medium">
                {labels.titre_projets}
              </h2>
              <ProjectMarquee projects={projets} hash={ancreProjets} priorityFirst entree />
              <Link
                to="/portfolio"
                hash={ancreProjets}
                className={cn(filledButtonClass, "drop-in [--drop-delay:2.3s] mt-5 px-4 text-center md:max-w-[760px] lg:hidden")}
              >
                Voir les projets
              </Link>
            </div>
          </div>
          {/* lg: second screen = missions + wall, the wall centred in what is left. */}
          {/* Can share the first screen (tablets): after the strip. */}
          <div className={cn(apresCarrousel, "max-w-7xl min-[120rem]:max-w-[1800px] mx-auto flex flex-col lg:min-h-svh", largeurPage)}>
            <AccompanimentSection
              className="lg:mt-0"
              title={titreAvecNombre(
                page?.acf.titre_accompagnement?.trim() || labels.titre_accompagnement,
                accompagnement.length,
              )}
              items={accompagnement}
            />
            <MurValeurs mots={motsDuMur(asList(page?.acf.mots_cles))} className="mt-section md:mt-16 lg:mt-0 lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:py-6" />
          </div>
        </main>
        <SiteFooter className={cn(apresCarrousel, "pb-6 md:pb-4", largeurPage)} />
      </div>
    </>
  );
}

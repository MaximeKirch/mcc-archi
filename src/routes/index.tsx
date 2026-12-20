import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useRef } from "react";
import { siteConfig } from "#/config/site.ts";
import { HOME_LABELS, withDefaults } from "#/config/labels.ts";
import { projectsQueryOptions } from "#/queries/projects.ts";
import { homePageQueryOptions } from "#/queries/home.ts";
import { asList } from "#/queries/pages.ts";
import { titreAvecNombre } from "#/lib/nombre.ts";
import { gsap, prefersReducedMotion, useGSAP } from "#/lib/gsap.ts";
import { seoHead } from "#/lib/seo.ts";
import { HeroHeader } from "#/components/page/HeroHeader.tsx";
import { SiteFooter } from "#/components/page/SiteFooter.tsx";
import { carteVar, largeurPage } from "#/components/project/ProjectGrid.tsx";
import { ProjectMarquee } from "#/components/project/ProjectMarquee.tsx";
import { portfolioPageQueryOptions } from "#/queries/portfolio.ts";
import { cn, projetsAncre } from "#/lib/utils.ts";
import { AccompanimentSection, accompagnementRempli } from "#/components/home/AccompanimentSection.tsx";
import { MurValeurs, motsDuMur } from "#/components/home/MurValeurs.tsx";
import { IntroLogo } from "#/components/intro/IntroLogo.tsx";
import { onIntroReveal } from "#/components/intro/intro-state.ts";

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
  head: ({ loaderData }) =>
    seoHead(loaderData?.seo, {
      title: `${siteConfig.name} | Atelier d'architecture en Corse`,
      path: "/",
    }),
});

function HomeComponent() {
  const { data: projets } = useSuspenseQuery(projectsQueryOptions);
  const { data: page } = useSuspenseQuery(homePageQueryOptions);
  const { data: portfolio } = useSuspenseQuery(portfolioPageQueryOptions);
  const ancreProjets = projetsAncre(asList(portfolio?.acf.sections)) ?? "projets";
  const labels = withDefaults(page?.acf.libelles, HOME_LABELS);
  const accompagnement = accompagnementRempli(asList(page?.acf.accompagnement));
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      // Paused: starts when the intro (if any) fades out.
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } });
      // The strip scrolls only once it has dropped in.
      const track = gsap.utils.toArray<HTMLElement>(".marquee-track", containerRef.current);
      gsap.set(track, { animationPlayState: "paused" });

      tl.from(".js-header-title", {
        y: -30,
        opacity: 0,
        duration: 1.2,
      }).from(
        ".js-header-fade",
        {
          y: -30,
          opacity: 0,
          duration: 1.2,
          stagger: 0.15,
        },
        "-=0.8",
      )
        // Same pace as the triptychs of /atelier and /portfolio: from 0.6 s, 1.6 s each, 0.35 s apart.
        // Past the 4th card (off screen) they share a delay.
        .from(
          ".js-carte",
          {
            y: -30,
            opacity: 0,
            duration: 1.6,
            delay: (i: number) => Math.min(i, 3) * 0.35,
            onComplete: () => {
              gsap.set(track, { clearProps: "animationPlayState" });
            },
          },
          0.6,
        )
        .from(
          ".js-header-line",
          {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.5,
            ease: "power3.inOut",
          },
          "-=0.8",
        );
      return onIntroReveal(() => tl.play());
    },
    { scope: containerRef },
  );

  return (
    <>
      <IntroLogo pageRef={containerRef} />
      <div
        ref={containerRef}
        className={cn(carteVar, "min-h-screen bg-neutral-50 text-neutral-900 p-4 md:p-8 font-sans antialiased selection:bg-neutral-200")}
      >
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
              <h2 className="js-header-fade text-kaki text-lg leading-[26px] tracking-[1.8px] md:text-2xl md:leading-8 md:tracking-[2.4px] mb-3 md:mb-5 mt-4 lg:mt-0 uppercase font-mono font-medium">
                {labels.titre_projets}
              </h2>
              <ProjectMarquee projects={projets} hash={ancreProjets} priorityFirst />
            </div>
          </div>
          {/* lg: second screen = missions + wall, the wall centred in what is left. */}
          <div className={cn("max-w-7xl min-[120rem]:max-w-[1800px] mx-auto flex flex-col lg:min-h-svh", largeurPage)}>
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
        <SiteFooter className={cn("pb-6 md:pb-4", largeurPage)} />
      </div>
    </>
  );
}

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
import { ProjectGrid, carteVar, largeurPage } from "#/components/project/ProjectGrid.tsx";
import { cn } from "#/lib/utils.ts";
import { AccompanimentSection, accompagnementRempli } from "#/components/home/AccompanimentSection.tsx";
import { IntroLogo } from "#/components/intro/IntroLogo.tsx";
import { onIntroReveal } from "#/components/intro/intro-state.ts";

export const Route = createFileRoute("/")({
  component: HomeComponent,
  loader: async ({ context }) => {
    const [, page] = await Promise.all([
      context.queryClient.ensureQueryData(projectsQueryOptions),
      context.queryClient.ensureQueryData(homePageQueryOptions),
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
  const labels = withDefaults(page?.acf.libelles, HOME_LABELS);
  const accompagnement = accompagnementRempli(asList(page?.acf.accompagnement));
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      // Paused: starts when the intro (if any) fades out.
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } });
      const cards = gsap.utils.toArray<HTMLElement>(".js-project-card", containerRef.current);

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
        .from(
          ".js-header-line",
          {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.5,
            ease: "power3.inOut",
          },
          "-=0.8",
        )
        // Explicit end: `from` can read a stale y: 60 as the target.
        // First row: same pace as the Atelier triptych.
        .fromTo(
          cards.slice(0, 3),
          { y: 60, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.6,
            stagger: 0.35,
          },
          "-=1",
        );
      // The rest follows right after the third card starts.
      if (cards.length > 3)
        tl.fromTo(
          cards.slice(3),
          { y: 60, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.2, stagger: 0.2 },
          "<+=0.9",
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
        <HeroHeader
          name={siteConfig.name}
          architect={siteConfig.architect}
          intro={page?.acf.accroche || undefined}
          labels={labels}
          className={largeurPage}
        />
        <main className={cn("max-w-7xl min-[120rem]:max-w-[1800px] mx-auto", largeurPage)}>
          <h2 className="js-header-fade text-kaki leading-none [text-box:trim-both_cap_alphabetic] text-sm md:text-2xl mb-8 mt-4 tracking-widest uppercase font-mono font-medium">
            {labels.titre_projets}
          </h2>
          <ProjectGrid projects={projets} fitScreen priorityFirst />
          <AccompanimentSection
            title={titreAvecNombre(
              page?.acf.titre_accompagnement?.trim() || labels.titre_accompagnement,
              accompagnement.length,
            )}
            items={accompagnement}
          />
        </main>
        <SiteFooter className={cn("pb-6 md:pb-4", largeurPage)} />
      </div>
    </>
  );
}

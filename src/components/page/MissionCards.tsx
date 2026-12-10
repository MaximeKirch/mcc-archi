import { useId, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { cn, texteMinimalHtml } from "#/lib/utils.ts";
import { livrablesDe } from "#/lib/livrables.ts";
import { ResponsiveImage } from "./ResponsiveImage.tsx";
import { accrocheClass, capTopDown, rowBase, rowLabel } from "./Section.tsx";
import { filledButtonClass } from "./buttonStyles.ts";
import type { Mission, MissionColumn } from "./MissionAccordion.tsx";
import type { WordPressImage } from "#/types/wordpress.ts";

export interface CarteOffre {
  titre: string;
  // Minimal WYSIWYG html, or plain text.
  texte: string;
  photo: WordPressImage | null;
}

interface MissionCardsProps {
  surtitre?: string;
  titre?: string;
  introduction?: string;
  colonnes: MissionColumn[];
  // Same order as the columns: one card each.
  cartes: CarteOffre[];
  conclusion?: string;
  lien?: string;
  libelleFocus?: string;
  aide?: string;
}

type Numbered = Mission & { index: number; numero: string };

const pad = (n: number) => String(n).padStart(2, "0");

const mono = "font-mono uppercase tracking-[1.4px] text-kaki";

function Html({ html, className }: { html: string; className?: string }) {
  return <div className={cn("texte-minimal", className)} dangerouslySetInnerHTML={{ __html: html }} />;
}

function Focus({ mission, libelle }: { mission: Numbered; libelle: string }) {
  const { texte, livrables } = livrablesDe(mission.definition);
  return (
    <>
      <p className="mt-2 text-[21px] leading-[27px] font-bold tracking-[-0.5px] break-words uppercase text-neutral-900">
        <span className="text-kaki">{mission.numero}.</span> {mission.libelle}
      </p>
      <Html html={texte} className="mt-3.5 text-sm leading-[23px] text-neutral-800" />
      {livrables.length > 0 && (
        <>
          <p className="mt-5 mb-2 text-xs font-bold uppercase text-neutral-900">{libelle}</p>
          <ul className="list-disc pl-[17px] text-[13px] leading-5 text-neutral-800">
            {livrables.map((livrable, i) => (
              <li key={i} className="mb-1.5" dangerouslySetInnerHTML={{ __html: livrable }} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}

function Photo({ image }: { image: WordPressImage | null }) {
  if (!image) {
    return (
      <img
        src="/LOGO%20-%20Fond%20kaki%20-%20FINAL.png"
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 m-auto h-1/2"
      />
    );
  }
  return (
    <>
      <ResponsiveImage
        image={image}
        sizes="(min-width: 1024px) 270px, (min-width: 768px) 560px, 100vw"
        className="absolute inset-0 size-full object-cover grayscale contrast-[1.08]"
      />
      <span aria-hidden="true" className="absolute inset-0 bg-kaki mix-blend-multiply opacity-[0.72]" />
    </>
  );
}

// One card per column of missions. Desktop (lg): the chosen definition shows on the left.
// Below lg: cards stack and the definition unfolds under its mission.
export function MissionCards({
  surtitre,
  titre,
  introduction,
  colonnes,
  cartes,
  conclusion,
  lien = "Discuter de votre projet",
  libelleFocus = "Focus mission",
  aide = "Sélectionnez une mission ci-contre pour afficher sa définition.",
}: MissionCardsProps) {
  const baseId = useId();
  let next = 0;
  const numbered: Numbered[][] = colonnes.map((colonne) =>
    colonne.missions.map((mission) => {
      const index = next++;
      return { ...mission, index, numero: pad(index + 1) };
    }),
  );
  const all = numbered.flat();
  const [openIndex, setOpenIndex] = useState<number | null>(() => all.find((m) => m.definition)?.index ?? null);
  const opened = openIndex === null ? null : all[openIndex];
  const buttonId = (i: number) => `${baseId}-mission-${i}`;
  const asideId = `${baseId}-definition`;

  return (
    <div className={cn(rowBase, "md:grid md:grid-cols-[240px_minmax(0,1fr)] md:gap-x-12 md:items-start")}>
      {/* Label and title share the same cap top, like the other rows. */}
      {surtitre && <p className={cn(rowLabel, "mb-3.5 md:mb-0", capTopDown)}>{surtitre}</p>}
      {/* Visible gaps under title and intro: 20px, 17px on mobile (line spacing included). */}
      <header className={cn("md:col-start-2 md:row-start-1", capTopDown)}>
        {titre && (
          <h3 className={cn(accrocheClass, "mb-1 text-balance md:mb-1.5")}>
            {titre}
          </h3>
        )}
        {introduction && (
          <p className="texte-justifie max-w-[760px] text-[15px] leading-6 md:text-base md:leading-[26px] font-semibold text-kaki">
            {introduction}
          </p>
        )}
      </header>

      <div
        id={asideId}
        aria-live="polite"
        className="relative hidden self-stretch lg:col-start-1 lg:row-span-2 lg:row-start-2 lg:mt-5 lg:block"
      >
        {/* Out of the flow: a long definition never pushes the button down. */}
        <div className="absolute inset-x-0 top-0 border-l-[3px] border-kaki pl-5">
          <p className={cn(mono, "text-xs leading-[18px]")}>{libelleFocus}</p>
          {opened && openIndex !== null && (
            <div role="region" aria-labelledby={buttonId(openIndex)}>
              <Focus mission={opened} libelle="Livrables :" />
            </div>
          )}
          <p className="mt-[22px] text-xs leading-[18px] text-neutral-600">{aide}</p>
        </div>
      </div>

      <ul className="mt-2.5 flex flex-col gap-4 md:col-span-2 md:mt-5 md:max-w-[560px] lg:col-span-1 lg:col-start-2 lg:row-start-2 lg:grid lg:max-w-none lg:grid-cols-3 lg:gap-y-0">
        {numbered.map((missions, c) => {
          const carte = cartes[c];
          // Every third card is solid kaki.
          const dark = c % 3 === 2;
          const listeTitre = colonnes[c].titre;
          return (
            <li
              key={c}
              className={cn(
                "flex min-w-0 flex-col overflow-hidden rounded-lg border lg:row-span-4 lg:grid lg:grid-rows-subgrid lg:gap-y-0 lg:[&:nth-child(n+4)]:mt-4",
                dark ? "border-kaki bg-kaki text-cream" : "border-line-kaki bg-white text-neutral-700",
              )}
            >
              <div className="relative isolate aspect-[16/10] bg-kaki-dark">
                <Photo image={carte?.photo ?? null} />
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -bottom-px left-1/2 flex h-9 w-14 -translate-x-1/2 items-end justify-center rounded-t-full text-[22px] leading-none font-semibold",
                    dark ? "bg-kaki text-cream" : "bg-white text-kaki",
                  )}
                >
                  {pad(c + 1)}
                </span>
              </div>
              <div className="px-5 pt-[22px] lg:px-[18px]">
                {carte?.titre && (
                  <h4
                    className={cn(
                      "text-lg leading-[25px] font-semibold tracking-[-0.4px] break-words uppercase",
                      dark ? "text-cream" : "text-neutral-900",
                    )}
                  >
                    {carte.titre}
                  </h4>
                )}
              </div>
              <div className="px-5 pt-3 lg:px-[18px]">
                {carte?.texte && <Html html={texteMinimalHtml(carte.texte)} className="text-sm leading-[21px]" />}
              </div>
              <div className="px-5 pt-[22px] pb-4 lg:px-[18px]">
                {listeTitre && (
                  <h5 className={cn("mb-2.5 text-xs leading-[17px] font-bold uppercase", !dark && "text-kaki")}>
                    {listeTitre}
                  </h5>
                )}
                <ul>
                  {missions.map(({ libelle, definition, index, numero }) => {
                    const row = cn("border-t", dark ? "border-cream/30" : "border-line-kaki/60");
                    const text = "flex-1 min-w-0 text-[15px] leading-5 lg:text-[13.5px]";
                    if (!definition) {
                      return (
                        <li key={index} className={cn(row, "flex min-h-11 items-center py-2 font-medium")}>
                          <span className={text}>
                            {numero}. {libelle}
                          </span>
                        </li>
                      );
                    }
                    const open = openIndex === index;
                    const panelId = `${baseId}-panel-${index}`;
                    return (
                      <li key={index} className={row}>
                        <button
                          type="button"
                          id={buttonId(index)}
                          aria-expanded={open}
                          aria-controls={`${panelId} ${asideId}`}
                          onClick={() => setOpenIndex(open ? null : index)}
                          className={cn(
                            "flex min-h-11 w-full cursor-pointer items-center gap-2 py-2 text-left underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2",
                            dark ? "focus-visible:outline-cream" : "focus-visible:outline-kaki",
                            open ? cn("font-bold", !dark && "text-kaki") : "font-medium hover:underline",
                          )}
                        >
                          <span className={text}>
                            {numero}. {libelle}
                          </span>
                          {open ? (
                            <span aria-hidden="true" className="mx-0.5 size-2.5 shrink-0 rounded-full bg-current" />
                          ) : (
                            <ChevronRight
                              size={14}
                              strokeWidth={1.8}
                              aria-hidden="true"
                              className={cn("shrink-0 rotate-90 lg:rotate-0", !dark && "text-kaki")}
                            />
                          )}
                        </button>
                        <div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId(index)}
                          hidden={!open}
                          className="pt-0.5 pb-4 pl-3.5 lg:hidden"
                        >
                          <Html
                            html={texteMinimalHtml(definition)}
                            className="italique-inverse text-[13px] leading-[22px] italic [&_h4]:text-current"
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Same columns as the cards: the button is as wide as the third one. */}
      <div className="mt-7 flex flex-col gap-4 md:col-span-2 md:max-w-[560px] lg:col-span-1 lg:col-start-2 lg:mt-8 lg:grid lg:max-w-none lg:grid-cols-3 lg:items-center">
        {conclusion && <p className="text-[15px] leading-6 md:text-base md:leading-[26px] text-neutral-700 lg:col-span-2">{conclusion}</p>}
        <Link to="/contact" className={cn(filledButtonClass, "px-4 text-center lg:col-start-3")}>
          {lien} →
        </Link>
      </div>
    </div>
  );
}

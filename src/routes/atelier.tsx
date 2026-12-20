import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Fragment, useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { siteConfig } from "#/config/site.ts";
import { MESSAGE_PORTFOLIO } from "#/lib/contact.ts";
import { seoHead } from "#/lib/seo.ts";
import { normalizeImage, normalizeImages } from "#/lib/wp.ts";
import { BookPreview } from "#/components/page/BookPreview.tsx";
import { atelierPageQueryOptions } from "#/queries/atelier.ts";
import { asList } from "#/queries/pages.ts";
import { cn, sectionIds, splitLeadingYear, texteSeul, sansNumero } from "#/lib/utils.ts";
import type { AtelierBloc } from "#/types/wordpress.ts";
import { PageShell } from "#/components/page/PageShell.tsx";
import { PageHero } from "#/components/page/PageHero.tsx";
import { sectionAnchors } from "#/components/page/AnchorNav.tsx";
import {
  RichText,
  Section,
  SectionRow,
  capTop,
  rowLabel,
  titleGap,
  accrocheClass,
} from "#/components/page/Section.tsx";
import { TextLink } from "#/components/page/TextLink.tsx";
import { filledButtonClass } from "#/components/page/buttonStyles.ts";
import { Carousel, toHtml } from "#/components/page/Carousel.tsx";
import { TexteRepliable } from "#/components/page/TexteRepliable.tsx";
import { MissionsRow } from "#/components/page/MissionAccordion.tsx";
import { MissionCards } from "#/components/page/MissionCards.tsx";
import type { MissionColumn } from "#/components/page/MissionAccordion.tsx";

export const Route = createFileRoute("/atelier")({
  loader: async ({ context }) => {
    const page = await context.queryClient.ensureQueryData(atelierPageQueryOptions);
    return { seo: page?.acf };
  },
  head: ({ loaderData }) =>
    seoHead(loaderData?.seo, {
      title: `L'atelier | ${siteConfig.name}`,
      path: "/atelier",
    }),
  validateSearch: (search: Record<string, unknown>): { mission?: number } => {
    const n = Number(search.mission);
    return Number.isInteger(n) && n > 0 ? { mission: n } : {};
  },
  component: AtelierComponent,
});

// The one body style, after "Une approche analytique".
const bodyText = "text-[15px] leading-6 md:text-base md:leading-[26px] text-neutral-700";

type DiplomesBloc = Extract<AtelierBloc, { acf_fc_layout: "diplomes" }>;
type Diploma = { lieu: string; intitule: string };

const diplomesGroupe = "Diplômes et formations";

const isDiplomes = (bloc: AtelierBloc): bloc is DiplomesBloc => bloc.acf_fc_layout === "diplomes";

function colonnesOf(bloc: AtelierBloc): MissionColumn[] {
  if (bloc.acf_fc_layout !== "missions") return [];
  return asList(bloc.colonnes)
    .map((c) => ({
      titre: c.titre?.trim() ?? "",
      missions: asList(c.missions)
        .map((m) => ({
          libelle: m.libelle?.trim() ?? "",
          definition: texteSeul(m.definition ?? "") ? m.definition.trim() : "",
        }))
        .filter((m) => m.libelle),
    }))
    .filter((c) => c.missions.length);
}

function formulesOf(bloc: AtelierBloc) {
  if (bloc.acf_fc_layout !== "missions") return [];
  return asList(bloc.formules)
    .map((f) => ({
      titre: sansNumero(f.titre ?? ""),
      texte: texteSeul(f.texte ?? "") ? f.texte.trim() : "",
      photo: normalizeImage(f.photo),
    }))
    .filter((f) => f.titre || f.texte || f.photo);
}

// Null when the block has nothing to show.
// `ancre`: id the home page links to (the missions title, or the heading right above them).
function blocContent(bloc: AtelierBloc, mission?: number, ancre?: string): React.ReactNode {
  switch (bloc.acf_fc_layout) {
    case "presentation":
    case "presentation_carrousel": {
      const { accroche, texte_principal, texte_secondaire, citation, texte_final } = bloc;
      const slides = asList(bloc.carrousel)
        .map(({ texte_court, ...s }) => ({
          ...s,
          image: normalizeImage(s.image),
          legende: s.legende?.trim() ?? "",
          // Until the merge script runs: the short text goes first.
          texte: [texte_court, s.texte].filter((t) => t?.trim()).map((t) => toHtml(t!)).join(""),
        }))
        .filter((s) => s.image || s.titre || s.texte);
      if (!(accroche || texte_principal || texte_secondaire || citation || texte_final || slides.length))
        return null;
      return (
        <>
          {accroche && (
            <h4 className={`${titleGap} ${accrocheClass}`}>
              {accroche}
            </h4>
          )}
          {texte_principal && (
            <TexteRepliable
              html={texte_principal}
              // A quotation here (« … »): not shown on mobile.
              className={cn(bodyText, texteSeul(texte_principal).trim().startsWith("«") && "max-md:hidden")}
            />
          )}
          {texte_secondaire && (
            <RichText html={texte_secondaire} className={`mt-4 md:mt-5 ${bodyText}`} />
          )}
          {citation && (
            <blockquote className="texte-justifie mt-5 md:mt-6 pl-3.5 md:pl-4 border-l border-neutral-300 text-[15px] leading-6 md:text-base md:leading-[26px] italic text-neutral-700">
              « {citation} »
            </blockquote>
          )}
          {texte_final && <RichText html={texte_final} className={`mt-5 md:mt-6 ${bodyText}`} />}
          {slides.length > 0 && (
            <div className="mt-6 md:mt-6 first:mt-0">
              <Carousel slides={slides} label={bloc.titre || "Carrousel"} />
            </div>
          )}
        </>
      );
    }

    case "texte": {
      const hasLink = bloc.texte_lien && bloc.cible_lien;
      const accroche = bloc.accroche?.trim();
      if (!accroche && !bloc.texte && !hasLink) return null;
      return (
        <>
          {accroche && (
            <h4 id={ancre} className={cn(titleGap, accrocheClass, ancre && "scroll-mt-6")}>
              {accroche}
            </h4>
          )}
          {bloc.texte && <TexteRepliable html={bloc.texte} className={bodyText} />}
          {hasLink && (
            <TextLink href={bloc.cible_lien} className="mt-2 md:mt-4">
              {bloc.texte_lien}
            </TextLink>
          )}
        </>
      );
    }

    case "liste": {
      const elements = asList(bloc.elements);
      if (!bloc.intro && !elements.length) return null;
      return (
        <>
          {bloc.intro && <RichText html={bloc.intro} className={bodyText} />}
          {elements.length > 0 && (
            <ul className={`texte-justifie mt-3.5 md:mt-4 list-disc pl-[18px] md:pl-5 ${bodyText}`}>
              {elements.map((element, i) => (
                <li key={i} className="mb-2.5 last:mb-0">
                  {element.titre && (
                    <strong className="font-semibold text-kaki">{element.titre} :</strong>
                  )}{" "}
                  {element.texte}
                </li>
              ))}
            </ul>
          )}
        </>
      );
    }

    case "texte_riche":
      if (!bloc.contenu) return null;
      return <RichText html={bloc.contenu} className={bodyText} />;

    case "diplomes": {
      const elements = asList(bloc.elements);
      if (!elements.length) return null;
      return <DiplomaList items={elements} trimFirst={capTop} />;
    }

    case "missions": {
      const colonnes = colonnesOf(bloc);
      if (!colonnes.length) return null;
      const cartes = formulesOf(bloc);
      // With cards filled in WordPress: the card layout, else the plain list.
      if (!cartes.length)
        return <MissionsRow label={bloc.titre} accroche={bloc.accroche?.trim()} colonnes={colonnes} />;
      return (
        <MissionCards
          surtitre={bloc.titre}
          titre={bloc.grand_titre?.trim()}
          introduction={bloc.introduction?.trim()}
          colonnes={colonnes}
          cartes={cartes}
          conclusion={bloc.conclusion?.trim()}
          lien={bloc.lien_formules?.trim() || undefined}
          libelleFocus={bloc.libelle_focus?.trim() || undefined}
          aide={bloc.aide_definition?.trim() || undefined}
          ouvrir={mission}
          ancre={ancre}
        />
      );
    }

    case "encadre": {
      const pages = normalizeImages(bloc.apercu_pages);
      if (!bloc.texte && !bloc.email && !pages.length) return null;
      const texte = bloc.texte && (
        <p className="texte-justifie text-[15px] leading-6 md:text-base md:leading-[26px] text-neutral-700">
          {bloc.texte}
        </p>
      );
      const bouton = bloc.email && (
        <Link
          to="/contact"
          search={{ profil: "agence", message: MESSAGE_PORTFOLIO }}
          className={cn(filledButtonClass, "whitespace-nowrap shrink-0")}
        >
          {bloc.texte_bouton || "Demander le portfolio"} →
        </Link>
      );
      // Frame removed; its padding stays so the text keeps its place.
      const cadre = "p-5 md:px-8 md:py-7";
      if (!pages.length)
        return (
          <div className={cn(cadre, "flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between md:gap-6")}>
            {texte}
            {bouton}
          </div>
        );
      return (
        <>
          <div className="px-5 md:px-8">
            <BookPreview pages={pages} label="Aperçu du portfolio" />
          </div>
          {/* Under the book, the button is centred. */}
          {(texte || bouton) && (
            <div className={cn(cadre, "flex flex-col items-center gap-5")}>
              {texte}
              {bouton}
            </div>
          )}
        </>
      );
    }

    default:
      return null;
  }
}

// trimFirst: cap-top trim of the first title, when it starts the row.
function DiplomaList({ items, trimFirst }: { items: Diploma[]; trimFirst: string }) {
  return (
    <dl className="flex flex-col gap-5 lg:gap-6">
      {items.map((d, i) => (
        <div key={i}>
          <dt
            className={cn(
              "font-mono text-[13px] leading-5 tracking-[0.65px] uppercase text-kaki",
              i === 0 && trimFirst,
            )}
          >
            <LeadingYear text={d.lieu} />
          </dt>
          <dd className="mt-1 text-[12px] leading-6 md:text-sm md:leading-[26px] italic text-neutral-700">
            {d.intitule}
          </dd>
        </div>
      ))}
    </dl>
  );
}

// Two diploma blocks side by side from lg; stacked under their own titles from md.
// Mobile: one title that is also the button (chevron), one list behind it.
function DiplomaColumns({ blocs, titre }: { blocs: DiplomesBloc[]; titre: string }) {
  const [ouvert, setOuvert] = useState(false);
  const id = useId();
  return (
    <>
      <button
        type="button"
        aria-expanded={ouvert}
        aria-controls={id}
        onClick={() => setOuvert((o) => !o)}
        className={cn(
          rowLabel,
          "flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 text-left transition-colors hover:text-kaki focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kaki md:hidden",
        )}
      >
        {titre}
        <ChevronDown size={18} strokeWidth={1.8} aria-hidden="true" className={cn("shrink-0 transition-transform", ouvert && "rotate-180")} />
      </button>
      <div id={id} className={cn("lg:grid lg:grid-cols-2 lg:gap-x-12 lg:items-start", !ouvert && "max-md:hidden", ouvert && "max-md:mt-2")}>
        {blocs.map((bloc, i) => (
          <div key={i} className="mt-5 first:mt-0 md:mt-[38px] md:first:mt-0 lg:mt-0">
            {/* Mobile: one merged list, a short rule between diplomas and trainings. */}
            {i > 0 && <span aria-hidden="true" className="mb-5 block h-px w-8 bg-kaki md:hidden" />}
            {bloc.titre && <h4 className={cn(rowLabel, "mb-3.5 max-md:hidden lg:sr-only", capTop)}>{bloc.titre}</h4>}
            <DiplomaList
              items={asList(bloc.elements)}
              trimFirst={bloc.titre ? "lg:[text-box:trim-start_cap_alphabetic]" : capTop}
            />
          </div>
        ))}
      </div>
    </>
  );
}

interface Row {
  label: string;
  content: React.ReactNode;
  labelClassName?: string;
  // Content draws its own row (missions).
  custom?: boolean;
}

// Two diploma blocks in a row share one row.
const ANCRE_MISSIONS = "missions-titre";

// The heading right above the missions carries the anchor; without one, the missions' own title does.
const aUnTitre = (b?: AtelierBloc) => b?.acf_fc_layout === "texte" && !!b.accroche?.trim();
function ancreDe(bloc: AtelierBloc, avant?: AtelierBloc, apres?: AtelierBloc): string | undefined {
  if (bloc.acf_fc_layout === "texte" && apres?.acf_fc_layout === "missions") return ANCRE_MISSIONS;
  if (bloc.acf_fc_layout === "missions" && !aUnTitre(avant)) return ANCRE_MISSIONS;
  return undefined;
}

// `ancrer`: only the first missions of the page takes the anchor (ids are unique).
function rowsOf(blocs: AtelierBloc[], mission?: number, ancrer = false): Row[] {
  const kept = blocs.filter((b) => !isDiplomes(b) || asList(b.elements).length);
  const rows: Row[] = [];
  for (let i = 0; i < kept.length; i++) {
    const bloc = kept[i];
    const next = kept[i + 1];
    if (isDiplomes(bloc) && next && isDiplomes(next)) {
      rows.push({
        label: bloc.titre_groupe?.trim() || diplomesGroupe,
        // Mobile: the title is the button (chevron), the label stays for screen readers.
        labelClassName: "max-md:sr-only",
        content: <DiplomaColumns blocs={[bloc, next]} titre={bloc.titre_groupe?.trim() || diplomesGroupe} />,
      });
      i++;
      continue;
    }
    rows.push({
      label: bloc.titre,
      content: blocContent(bloc, mission, ancrer ? ancreDe(bloc, kept[i - 1], next) : undefined),
      custom: bloc.acf_fc_layout === "missions",
    });
  }
  return rows.filter((row) => row.content);
}

// "2025 - Diplôme…": only the year in bold.
function LeadingYear({ text }: { text: string }) {
  const [year, rest] = splitLeadingYear(text);
  if (!year) return text;
  return (
    <>
      <strong className="font-semibold">{year}</strong>
      {rest}
    </>
  );
}

function AtelierComponent() {
  const { data: page } = useSuspenseQuery(atelierPageQueryOptions);
  const { mission } = Route.useSearch();

  const sectionsBrutes = asList(page?.acf.sections);
  const premiereMissions = sectionsBrutes.findIndex((s) => asList(s.blocs).some((b) => b.acf_fc_layout === "missions"));
  const visible = sectionsBrutes
    .map((section, i) => ({
      ...section,
      rows: rowsOf(asList(section.blocs), mission, i === premiereMissions),
    }))
    .filter((section) => section.rows.length > 0);
  const ids = sectionIds(visible);
  const sections = visible.map((section, i) => ({ ...section, id: ids[i], title: section.titre }));


  return (
    <PageShell navLabel="L'Atelier">
      <PageHero
        title={page?.title.rendered ?? "L’atelier"}
        cards
        anchors={sectionAnchors(sections)}
      />
      {sections.map((section) => (
        <Section
          key={section.id}
          id={section.id}
          title={section.title}
        >
          {section.rows.map((row, j) =>
            row.custom ? (
              <Fragment key={j}>{row.content}</Fragment>
            ) : (
              <SectionRow key={j} label={row.label} labelClassName={row.labelClassName}>
                {row.content}
              </SectionRow>
            ),
          )}
        </Section>
      ))}
    </PageShell>
  );
}

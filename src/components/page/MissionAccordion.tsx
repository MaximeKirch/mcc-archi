import { useId, useState } from "react";
import { cn, texteMinimalHtml } from "#/lib/utils.ts";
import { accrocheClass, capTop, rowBase, rowLabel } from "./Section.tsx";
import { Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { filledButtonClass } from "./buttonStyles.ts";

export interface Mission {
  libelle: string;
  definition: string;
}

export interface MissionColumn {
  titre: string;
  missions: Mission[];
}

export interface Formule {
  titre: string;
  texte: string;
  puces: string[];
}

// Html cleaned by WordPress (plain text is escaped).
function TexteMinimal({ valeur, className }: { valeur: string; className?: string }) {
  return <div className={cn("texte-minimal", className)} dangerouslySetInnerHTML={{ __html: texteMinimalHtml(valeur) }} />;
}

// Last word and chevron never wrap apart.
function Label({ text, chevron }: { text: string; chevron: boolean }) {
  const cut = text.lastIndexOf(" ") + 1;
  return (
    <span className="mission-mot">
      {cut > 0 && <span className="mission-u">{text.slice(0, cut)}</span>}
      <span className="whitespace-nowrap">
        <span className="mission-u">{text.slice(cut)}</span>
        {chevron && (
          <svg
            className="mission-ch"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 3l5 5-5 5" />
          </svg>
        )}
      </span>
    </span>
  );
}

const columnHeader = cn("mb-1 md:mb-0", accrocheClass);

const accrocheGap = "mb-3.5 md:mb-5";

const word = "py-[9px] md:py-0 md:pb-3 font-semibold text-[15px] leading-6 md:text-base md:leading-[26px]";

// Small "LIVRABLES" paragraph: line height follows its smaller text.
const livrables = "[&_p:has(.taille-petit)]:leading-[calc(var(--taille-base)*0.85*1.5)]";

interface FormuleCardProps {
  formule: Formule;
  open: boolean;
  pucesId: string;
  // Every card's bullets: one button opens them all.
  allPucesIds: string;
  onToggle: () => void;
  voirPlus: string;
  voirMoins: string;
}

function FormuleCard({ formule: f, open, pucesId, allPucesIds, onToggle, voirPlus, voirMoins }: FormuleCardProps) {
  return (
    <li className="flex flex-col gap-3 rounded-[4px] border border-line-kaki bg-kaki text-white px-5 pt-5 pb-6 lg:px-6 lg:pt-6 lg:pb-7 [&_h4]:text-current">
      {/* mb-3 + the 12px gap: 24px to the text. */}
      {f.titre && <h4 className="mb-3 text-base leading-6 font-bold">{f.titre}</h4>}
      {f.texte && <TexteMinimal valeur={f.texte} className="texte-justifie text-sm leading-[22px]" />}
      {f.puces.length > 0 && (
        <>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={allPucesIds}
            onClick={onToggle}
            className="self-start -my-2 inline-flex items-center gap-1.5 min-h-11 font-mono text-xs tracking-[0.6px] uppercase cursor-pointer hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {open ? voirMoins : voirPlus}
            <ChevronDown
              size={16}
              strokeWidth={1.6}
              aria-hidden="true"
              className={cn("transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")}
            />
          </button>
          {/* Tighter wrapped lines, same 28px from one bullet to the next. */}
          <ul
            id={pucesId}
            hidden={!open}
            className="texte-justifie italique-inverse list-disc pl-[18px] text-sm leading-5 italic"
          >
            {f.puces.map((puce, j) => (
              <li key={j} className="texte-minimal mb-2" dangerouslySetInnerHTML={{ __html: puce }} />
            ))}
          </ul>
        </>
      )}
    </li>
  );
}

// Bullets folded behind "Voir plus"; opened together, so a row never has a half-empty card.
function FormuleCards({ formules, voirPlus, voirMoins }: { formules: Formule[]; voirPlus: string; voirMoins: string }) {
  const [open, setOpen] = useState(false);
  const baseId = useId();
  const pucesId = (i: number) => `${baseId}-puces-${i}`;
  const allPucesIds = formules.flatMap((f, i) => (f.puces.length ? [pucesId(i)] : [])).join(" ");
  return (
    <ul className="grid gap-4 lg:grid-cols-3">
      {formules.map((f, i) => (
        <FormuleCard
          key={i}
          formule={f}
          open={open}
          pucesId={pucesId(i)}
          allPucesIds={allPucesIds}
          onToggle={() => setOpen((o) => !o)}
          voirPlus={voirPlus}
          voirMoins={voirMoins}
        />
      ))}
    </ul>
  );
}

interface MissionsRowProps {
  label: string;
  accroche?: string;
  colonnes: MissionColumn[];
  formules?: Formule[];
  accrocheFormules?: string;
  lienFormules?: string;
  voirPlus?: string;
  voirMoins?: string;
}

// Desktop (lg): grid stays still, the open definition shows in the label column.
// Below lg: classic accordion, definition under its mission.
export function MissionsRow({
  label,
  accroche,
  colonnes,
  formules = [],
  accrocheFormules,
  lienFormules = "Discuter de votre projet",
  voirPlus = "Voir plus",
  voirMoins = "Voir moins",
}: MissionsRowProps) {
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const all = colonnes.flatMap((colonne) => colonne.missions);
  let next = 0;
  const indexed = colonnes.map((colonne) => ({
    titre: colonne.titre,
    missions: colonne.missions.map((mission) => ({
      ...mission,
      index: next++,
    })),
  }));
  const opened = openIndex === null ? null : all[openIndex];
  const hasFormules = formules.length > 0;
  const hasHeaders = colonnes.some((colonne) => colonne.titre);
  const buttonId = (i: number) => `${baseId}-mission-${i}`;
  const asideId = `${baseId}-definition`;

  // With an accroche, the label sits above the box: the definition can line up with the box top.
  const asideOnBox = hasFormules && !!accroche;

  const aside = (
    <div
      id={asideId}
      aria-live="polite"
      className={cn(
        "hidden lg:block",
        asideOnBox
          ? "lg:absolute lg:top-0 lg:right-full lg:mr-12 lg:w-[240px]"
          : hasFormules
            ? "lg:col-start-1 lg:row-start-2"
            : "mt-4",
      )}
    >
      {opened && openIndex !== null && (
        <div role="region" aria-labelledby={buttonId(openIndex)}>
          <p className="text-base leading-[26px] font-semibold">
            <span className="mission-mot mission-pastille ml-0">{opened.libelle}</span>
          </p>
          <TexteMinimal
            valeur={opened.definition}
            className={cn("texte-justifie italique-inverse mt-2.5 text-[13px] leading-[22px] italic text-neutral-500", livrables)}
          />
        </div>
      )}
    </div>
  );

  // Framed like the formule cards, no fill. Bottom padding counts the last mission's own.
  const columns = (
    <div
      className={cn(
        "rounded-[4px] border border-line-kaki px-5 pt-5 pb-3 md:pb-2 lg:px-6 lg:pt-6 lg:pb-3",
        "md:grid md:grid-cols-3 md:gap-x-4 md:items-start",
        // Mobile, no headers: the first mission brings its own 9px.
        hasHeaders ? "md:gap-y-4" : "max-md:pt-3",
      )}
    >
      {indexed.map(({ titre, missions }, c) => (
        // Subgrid: headers share a row, so missions start level even if a title wraps.
        <div
          key={c}
          className={cn(hasHeaders && "mt-6 first:mt-0 md:mt-0 md:grid md:grid-rows-subgrid md:row-span-2")}
        >
          {titre ? (
            <h4 className={cn(columnHeader, capTop)}>{titre}</h4>
          ) : (
            hasHeaders && <div aria-hidden="true" className="hidden md:block" />
          )}
          <ul>
            {missions.map(({ libelle, definition, index }, i) => {
              const first = !accroche && !hasHeaders && i === 0 && capTop;
              if (!definition) {
                return (
                  <li key={index} className={cn(word, first, "text-neutral-700")}>
                    <Label text={libelle} chevron={false} />
                  </li>
                );
              }
              const open = openIndex === index;
              const panelId = `${baseId}-panel-${index}`;
              return (
                <li key={index}>
                  <button
                    type="button"
                    id={buttonId(index)}
                    aria-expanded={open}
                    aria-controls={`${panelId} ${asideId}`}
                    onClick={() => setOpenIndex(open ? null : index)}
                    className={cn("mission block w-full text-left cursor-pointer", word, first)}
                  >
                    <Label text={libelle} chevron />
                  </button>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId(index)}
                    hidden={!open}
                    className="lg:hidden pb-3 md:pr-6"
                  >
                    <TexteMinimal
                      valeur={definition}
                      className={cn(
                        "texte-justifie italique-inverse text-[12px] leading-6 md:text-sm md:leading-[26px] italic text-neutral-500",
                        livrables,
                      )}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );

  return (
    <div
      className={cn(
        rowBase,
        "md:grid md:grid-cols-[240px_minmax(0,1fr)] md:gap-x-12 md:gap-y-4 lg:gap-y-6 md:items-start",
      )}
    >
      <div>
        {label && <h3 className={cn(rowLabel, "mb-3.5 md:mb-0", capTop)}>{label}</h3>}
        {!hasFormules && aside}
      </div>

      <div className="md:col-start-2 md:row-start-1">
        {/* Half the usual titleGap: 14px, 20px from md. */}
        {accroche && <h4 className={cn(accrocheClass, accrocheGap, capTop)}>{accroche}</h4>}
        {asideOnBox ? (
          // Out in the label column (240px + 48px gap), top on the box.
          <div className="relative">
            {columns}
            {aside}
          </div>
        ) : (
          columns
        )}
      </div>

      {hasFormules && (
        <>
          {!asideOnBox && aside}
          {/* With an accroche: 40px above it, the grid gap included. */}
          <div className={cn(accrocheFormules ? "mt-7" : "mt-4", "md:mt-0 md:col-start-2 md:row-start-2")}>
            {accrocheFormules && (
              <h4 className={cn(accrocheClass, accrocheGap, capTop, "md:mt-6 lg:mt-4")}>{accrocheFormules}</h4>
            )}
            <FormuleCards formules={formules} voirPlus={voirPlus} voirMoins={voirMoins} />
            {/* As wide as one card: full width, then a third minus the two 1rem gaps. */}
            <Link to="/contact" className={cn(filledButtonClass, "mt-4 md:mt-6 w-full lg:w-[calc((100%-2rem)/3)]")}>
              {lienFormules} →
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

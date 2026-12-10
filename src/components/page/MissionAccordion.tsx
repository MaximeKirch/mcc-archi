import { cn } from "#/lib/utils.ts";
import { accrocheClass, capTop, rowBase, rowLabel } from "./Section.tsx";

export interface Mission {
  libelle: string;
  definition: string;
}

export interface MissionColumn {
  titre: string;
  missions: Mission[];
}

const columnHeader = cn("mb-1 md:mb-0", accrocheClass);

const accrocheGap = "mb-3.5 md:mb-5";

const word = "py-[9px] md:py-0 md:pb-3 font-semibold text-[15px] leading-6 md:text-base md:leading-[26px] text-neutral-700";

interface MissionsRowProps {
  label: string;
  accroche?: string;
  colonnes: MissionColumn[];
}

// Blocks without cards: a plain list, nothing to click.
export function MissionsRow({ label, accroche, colonnes }: MissionsRowProps) {
  const hasHeaders = colonnes.some((colonne) => colonne.titre);

  return (
    <div className={cn(rowBase, "md:grid md:grid-cols-[240px_minmax(0,1fr)] md:gap-x-12 md:items-start")}>
      {label && <h3 className={cn(rowLabel, "mb-3.5 md:mb-0", capTop)}>{label}</h3>}

      <div className="md:col-start-2 md:row-start-1">
        {/* Half the usual titleGap: 14px, 20px from md. */}
        {accroche && <h4 className={cn(accrocheClass, accrocheGap, capTop)}>{accroche}</h4>}
        {/* Bottom padding counts the last mission's own. */}
        <div
          className={cn(
            "rounded-[4px] border border-line-kaki px-5 pt-5 pb-3 md:pb-2 lg:px-6 lg:pt-6 lg:pb-3",
            "md:grid md:grid-cols-3 md:gap-x-4 md:items-start",
            // Mobile, no headers: the first mission brings its own 9px.
            hasHeaders ? "md:gap-y-4" : "max-md:pt-3",
          )}
        >
          {colonnes.map(({ titre, missions }, c) => (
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
                {missions.map(({ libelle }, i) => (
                  <li key={i} className={cn(word, !accroche && !hasHeaders && i === 0 && capTop)}>
                    {libelle}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

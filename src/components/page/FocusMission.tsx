import { cn } from "#/lib/utils.ts";
import { livrablesDe } from "#/lib/livrables.ts";

// Definitions: justified, never italic (WordPress content often has <em>).
export const roman = "texte-justifie [&_em]:not-italic [&_i]:not-italic";

export function Html({ html, className }: { html: string; className?: string }) {
  return <div className={cn("texte-minimal", className)} dangerouslySetInnerHTML={{ __html: html }} />;
}

interface FocusMissionProps {
  mission: { libelle: string; definition: string; numero?: string } | null;
  buttonId: string;
  titre?: string;
  aide?: string;
  montrerAide?: boolean;
  className?: string;
}

// The chosen mission, in the left column (desktop).
export function FocusMission({
  mission,
  buttonId,
  aide = "Sélectionnez une mission ci-contre pour afficher sa définition.",
  montrerAide = true,
  className,
}: FocusMissionProps) {
  const { texte, livrables } = livrablesDe(mission?.definition ?? "");
  return (
    <div className={cn("border-l-[3px] border-kaki pl-5", className)}>
      {mission && (
        <div role="region" aria-labelledby={buttonId}>
          <p className="text-[21px] leading-[27px] font-bold tracking-[-0.5px] break-words uppercase text-neutral-900 [text-box:trim-start_cap_alphabetic]">
            {mission.numero && <span className="text-kaki">{mission.numero}. </span>}
            {mission.libelle}
          </p>
          <Html html={texte} className={cn(roman, "mt-3.5 text-sm leading-[23px] text-neutral-800")} />
          {livrables.length > 0 && (
            <>
              <p className="mt-5 mb-2 text-xs font-bold uppercase text-neutral-900">Livrables :</p>
              <ul className="texte-justifie list-disc pl-[17px] text-[13px] leading-5 text-neutral-800">
                {livrables.map((livrable, i) => (
                  <li key={i} className="mb-1.5" dangerouslySetInnerHTML={{ __html: livrable }} />
                ))}
              </ul>
            </>
          )}
        </div>
      )}
      {montrerAide && <p className="mt-[22px] first:mt-0 text-xs leading-[18px] text-neutral-600">{aide}</p>}
    </div>
  );
}

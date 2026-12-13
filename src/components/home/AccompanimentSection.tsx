import type { AccompanimentItem } from "#/types/wordpress.ts";
import { FormuleCards } from "#/components/formules/FormuleCards.tsx";
import { normalizeImage } from "#/lib/wp.ts";
import { cn, lignesDe, sansNumero, texteSeul } from "#/lib/utils.ts";

// Missions point to the atelier's missions section, unless WordPress gives a precise anchor.
export const LIEN_MISSIONS = "/atelier#particuliers";
export const lienMission = (cible: string) => {
  const c = cible?.trim();
  return !c || c === "/atelier" || c === "/atelier/" ? LIEN_MISSIONS : c;
};

// Drops blank repeater rows, so the title's number only counts real cards.
export function accompagnementRempli(items: AccompanimentItem[]) {
  return items.filter(
    (item) => item.libelle?.trim() || texteSeul(item.texte ?? "") || lignesDe(item.puces ?? "").length,
  );
}

export function AccompanimentSection({
  title,
  items,
  className,
}: {
  title: string;
  items: AccompanimentItem[];
  className?: string;
}) {
  if (!items.length) return null;

  const formules = items.map((item) => ({
    titre: sansNumero(item.libelle ?? ""),
    texte: texteSeul(item.texte ?? "") ? item.texte.trim() : "",
    puces: lignesDe(item.puces ?? ""),
    photo: normalizeImage(item.photo),
    lien: item.texte_lien?.trim() ? { texte: item.texte_lien, href: lienMission(item.cible_lien) } : undefined,
  }));

  return (
    <section className={cn("mt-14 md:mt-24", className)}>
      <div className="border-t border-kaki pt-6">
        <h2 className="font-mono text-lg leading-[26px] tracking-[1.8px] md:text-2xl md:leading-8 md:tracking-[2.4px] font-medium uppercase text-kaki">
          {title}
        </h2>
      </div>
      <div className="mt-6 md:mt-10">
        {/* Desktop: same columns as the project cards above. */}
        <FormuleCards
          items={formules}
          className="@min-[50rem]/formules:lg:grid-cols-[repeat(3,min(calc((100%_-_4rem)_/_3),var(--carte)))] @min-[50rem]/formules:lg:justify-between @min-[50rem]/formules:lg:gap-x-8 @min-[50rem]/formules:lg:[&>li:nth-child(n+4)]:mt-8"
        />
      </div>
    </section>
  );
}

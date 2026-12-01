import type { AccompanimentItem } from "#/types/wordpress.ts";
import { RichText } from "#/components/page/Section.tsx";
import { TextLink } from "#/components/page/TextLink.tsx";
import { colonnesAccueil } from "#/components/project/ProjectGrid.tsx";
import { cn } from "#/lib/utils.ts";

export function AccompanimentSection({
  title,
  items,
}: {
  title: string;
  items: AccompanimentItem[];
}) {
  if (!items.length) return null;

  return (
    <section className="mt-14 md:mt-24">
      <div className="border-t border-kaki pt-6">
        <h2 className="font-mono text-lg leading-[26px] tracking-[1.8px] md:text-2xl md:leading-8 md:tracking-[2.4px] font-medium uppercase text-kaki">
          {title}
        </h2>
      </div>
      <div className={cn(colonnesAccueil, "gap-y-8 mt-6 md:mt-10")}>
        {items.map((item) => (
          <div key={item.numero + item.libelle}>
            <div className="flex items-baseline gap-2.5 md:gap-3 font-mono uppercase">
              <span className="shrink-0 whitespace-nowrap text-[13px] md:text-sm text-neutral-500">
                {item.numero} /
              </span>
              <span className="text-xs tracking-[0.9px] text-kaki">
                {item.libelle}
              </span>
            </div>
            {item.texte && (
              <RichText
                html={item.texte}
                className="mt-3 md:mt-4 max-w-[520px] text-base leading-[25px] md:text-lg md:leading-7 font-light text-neutral-700"
              />
            )}
            {item.texte_lien && item.cible_lien && (
              <TextLink href={item.cible_lien} className="md:mt-4">
                {item.texte_lien}
              </TextLink>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

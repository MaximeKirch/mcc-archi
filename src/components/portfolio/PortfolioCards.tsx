import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "#/lib/utils.ts";
import { normalizeImages, normalizeUrl } from "#/lib/wp.ts";
import type {
  RechercheFiche,
  SavoirFaireFiche,
  WordPressImage,
} from "#/types/wordpress.ts";
import { TexteLignes } from "#/components/page/TexteLignes.tsx";
import { toHtml } from "#/components/page/Carousel.tsx";
import { voirPlusClass } from "#/components/page/TexteRepliable.tsx";
import { PhotoCarousel } from "#/components/page/PhotoCarousel.tsx";
import { TextLink } from "#/components/page/TextLink.tsx";

interface CardProps {
  images: WordPressImage[];
  imageClass: string;
  sizes: string;
  meta: [string, string];
  title: string;
  text: string;
  // Between the meta line and the title.
  lieu?: string;
  // Mobile: no text, a "Voir plus" under the title opens it.
  texteMasque?: boolean;
  children?: React.ReactNode;
}

// Mobile: the text is hidden until "Voir plus"; from md it is always shown.
function TexteMasque({ html }: { html: string }) {
  const [ouvert, setOuvert] = useState(false);
  const id = useId();
  return (
    <>
      <button
        type="button"
        aria-expanded={ouvert}
        aria-controls={id}
        onClick={() => setOuvert((o) => !o)}
        className={cn(voirPlusClass, "md:hidden")}
      >
        {ouvert ? "Voir moins" : "Voir plus"}
        <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" className={cn("transition-transform", ouvert && "rotate-180")} />
      </button>
      <div
        id={id}
        className={cn("texte-riche mt-2 text-sm leading-[21px] font-light text-neutral-500", !ouvert && "max-md:hidden")}
        dangerouslySetInnerHTML={{ __html: toHtml(html) }}
      />
    </>
  );
}

function Card({ images, imageClass, sizes, meta, title, text, lieu, texteMasque, children }: CardProps) {
  return (
    <article>
      <PhotoCarousel
        images={images}
        sizes={sizes}
        imageClass={imageClass}
        label={title ? `Photos : ${title}` : "Photos"}
      />
      {/* Under the arrows' row, its own padding already makes the gap. */}
      <div className={`flex justify-between gap-4 ${images.length > 1 ? "mt-1" : "mt-3 md:mt-3.5"} font-mono text-[11px] tracking-[0.9px] uppercase text-neutral-500`}>
        <span>{meta[0]}</span>
        <span>{meta[1]}</span>
      </div>
      {lieu && (
        <p className="mt-1 font-mono text-[11px] tracking-[0.9px] uppercase text-neutral-500">{lieu}</p>
      )}
      <h3 className="mt-2 text-xl leading-7 tracking-[-0.5px] font-light uppercase text-neutral-800">
        {title}
      </h3>
      {text && texteMasque && <TexteMasque html={text} />}
      {text && !texteMasque && (
        <div className="mt-2">
          <TexteLignes html={text} className="text-sm leading-[21px] font-light text-neutral-500" />
        </div>
      )}
      {children}
    </article>
  );
}

export function RechercheCard({
  fiche,
  linkLabel,
}: {
  fiche: RechercheFiche;
  linkLabel?: string;
}) {
  const pdf = fiche.pdf ? normalizeUrl(fiche.pdf.url) : false;
  return (
    <Card
      images={normalizeImages(fiche.couverture)}
      imageClass="aspect-[3/2]"
      sizes="(min-width: 768px) 624px, 100vw"
      meta={[fiche.etiquette, fiche.annee]}
      title={fiche.titre}
      text={fiche.resume}
      texteMasque
    >
      {pdf && (
        <TextLink href={pdf} newTab className="md:mt-3">
          {linkLabel || "Consulter le mémoire"}
        </TextLink>
      )}
    </Card>
  );
}

export function SavoirFaireCard({
  fiche,
  wide,
}: {
  fiche: SavoirFaireFiche;
  wide?: boolean;
}) {
  return (
    <Card
      images={normalizeImages(fiche.photo)}
      imageClass="aspect-[4/3]"
      sizes={
        wide
          ? "(min-width: 768px) 624px, 100vw"
          : "(min-width: 1024px) 405px, (min-width: 768px) 50vw, 100vw"
      }
      meta={[fiche.etiquette, fiche.dates]}
      title={fiche.titre}
      text={fiche.description}
      lieu={fiche.lieu}
      texteMasque
    />
  );
}

import { normalizeImages, normalizeUrl } from "#/lib/wp.ts";
import type {
  RechercheFiche,
  SavoirFaireFiche,
  WordPressImage,
} from "#/types/wordpress.ts";
import { TexteLignes } from "#/components/page/TexteLignes.tsx";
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
  children?: React.ReactNode;
}

function Card({ images, imageClass, sizes, meta, title, text, lieu, children }: CardProps) {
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
      {text && (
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
    />
  );
}

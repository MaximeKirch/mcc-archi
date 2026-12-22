import { useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import type { WordPressImage } from "#/types/wordpress.ts";
import { cn, texteMinimalHtml } from "#/lib/utils.ts";
import { ResponsiveImage } from "#/components/page/ResponsiveImage.tsx";
import { TextLink } from "#/components/page/TextLink.tsx";

export interface FormuleItem {
  titre: string;
  // texte, puces: minimal WYSIWYG html, or plain text.
  texte: string;
  puces: string[];
  photo: WordPressImage | null;
  lien?: { texte: string; href: string };
}

interface FormuleCardsProps {
  items: FormuleItem[];
  voirPlus?: string;
  voirMoins?: string;
  titreAs?: "h3" | "h4";
  // Extra classes for the list (grid columns).
  className?: string;
}

const pad = (n: number) => String(n).padStart(2, "0");

// The most even split in two lines.
export function deuxLignes(titre: string): string[] {
  // Never break before "&": it stays at the end of the first line.
  const mots = titre.trim().replace(/\s+/g, " ").split(/ (?!&)/);
  if (mots.length < 2) return mots;
  const largeur = (lignes: string[]) => Math.max(...lignes.map((ligne) => ligne.length));
  return mots
    .slice(1)
    .map((_, i) => [mots.slice(0, i + 1).join(" "), mots.slice(i + 1).join(" ")])
    .reduce((best, lignes) => (largeur(lignes) < largeur(best) ? lignes : best));
}

// Rectangle, arc surbaissé (rise w/4), plein cintre. Inset by half the 1.5px stroke.
function voute(rang: number, w: number, h: number) {
  const a = 0.75;
  const droite = w - a;
  const bas = h - a;
  const large = w - 2 * a;
  if (rang % 3 === 0) return `M${a} ${bas}V${a}H${droite}V${bas}Z`;
  const [fleche, rayon] = rang % 3 === 1 ? [large / 4, (large * 5) / 8] : [large / 2, large / 2];
  return `M${a} ${bas}V${a + fleche}A${rayon} ${rayon} 0 0 1 ${droite} ${a + fleche}V${bas}Z`;
}

function Voute({ rang, w, h, className }: { rang: number; w: number; h: number; className: string }) {
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className={cn("absolute inset-0", className)}
    >
      <path d={voute(rang, w, h)} />
    </svg>
  );
}

function Photo({ image }: { image: WordPressImage | null }) {
  return (
    <div className="relative isolate aspect-video shrink-0 overflow-hidden bg-kaki-dark">
      {image ? (
        <>
          <ResponsiveImage
            image={image}
            sizes="(min-width: 1024px) 400px, 300px"
            className="absolute inset-0 size-full object-cover grayscale contrast-[1.08]"
          />
          <span aria-hidden="true" className="absolute inset-0 bg-kaki mix-blend-multiply opacity-[0.72]" />
        </>
      ) : (
        <img
          src="/LOGO%20-%20Fond%20kaki%20-%20FINAL.png"
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 m-auto h-1/2"
        />
      )}
    </div>
  );
}

// Side padding: 16px, up to 20px on wide cards of the row.
const cote = "px-4 @min-[50rem]/formules:px-[clamp(16px,calc(25%_-_60px),20px)]";

const mono = "font-mono text-xs tracking-[0.9px] uppercase";

const corps = "texte-minimal text-[15px] leading-[23px] @min-[50rem]/formules:text-base [&_h4]:text-current [&_a]:underline";

interface CardProps {
  item: FormuleItem;
  rang: number;
  open: boolean;
  pucesId: string;
  // Every card's bullets: one button opens them all.
  allPucesIds: string;
  onToggle: () => void;
  voirPlus: string;
  voirMoins: string;
  Titre: "h3" | "h4";
}

// Five blocks, always rendered: they share the row's subgrid tracks.
function Card({ item, rang, open, pucesId, allPucesIds, onToggle, voirPlus, voirMoins, Titre }: CardProps) {
  const { titre, texte, puces, photo, lien } = item;
  const Icon = open ? Minus : Plus;
  return (
    <li className="flex min-w-0 shrink-0 basis-[min(300px,85%)] snap-start flex-col overflow-hidden rounded-[4px] bg-kaki text-cream only:basis-full @min-[50rem]/formules:row-span-5 @min-[50rem]/formules:grid @min-[50rem]/formules:grid-rows-subgrid @min-[50rem]/formules:[&:nth-child(n+4)]:mt-4">
      <Photo image={photo} />

      <div className="@container/carte flex flex-col justify-end">
        <div
          className={cn(
            "grid grid-cols-[64px_minmax(0,1fr)] items-end gap-x-3.5 pt-4",
            "@min-[50rem]/formules:@min-[18.5rem]/carte:grid-cols-[82px_minmax(0,1fr)]",
            "@min-[50rem]/formules:@min-[18.5rem]/carte:gap-x-4 @min-[50rem]/formules:pt-5",
            cote,
          )}
        >
          <div
            aria-hidden="true"
            className="relative flex h-[74px] w-16 items-end justify-center text-white @min-[50rem]/formules:@min-[18.5rem]/carte:h-[92px] @min-[50rem]/formules:@min-[18.5rem]/carte:w-[82px]"
          >
            <Voute rang={rang} w={64} h={74} className="@min-[50rem]/formules:@min-[18.5rem]/carte:hidden" />
            <Voute rang={rang} w={82} h={92} className="hidden @min-[50rem]/formules:@min-[18.5rem]/carte:block" />
            <span className="pb-[7px] text-[46px] leading-none font-extralight tracking-[-0.05em] tabular-nums [text-box:trim-both_cap_alphabetic] @min-[50rem]/formules:@min-[18.5rem]/carte:pb-[9px] @min-[50rem]/formules:@min-[18.5rem]/carte:text-[56px]">
              {pad(rang + 1)}
            </span>
          </div>
          {titre && (
            // Trimmed to the last baseline, which lands on the vault's base.
            // Narrow cards shrink it so "AUTORISATIONS" still fits.
            <Titre className="min-w-0 text-[length:min(20px,calc((100cqw_-_110px)/7.6))] leading-[1.3] font-semibold tracking-[-0.5px] break-words uppercase [text-box:trim-both_cap_alphabetic] @min-[50rem]/formules:@min-[18.5rem]/carte:text-[22px] @min-[50rem]/formules:@min-[18.5rem]/carte:leading-7">
              {deuxLignes(titre).map((ligne, i) => (
                <span key={i} className="block text-balance">
                  {ligne}{" "}
                </span>
              ))}
            </Titre>
          )}
        </div>
      </div>

      <div className={cote}>
        {texte && (
          <div
            className={cn(corps, "texte-justifie pt-3.5 @min-[50rem]/formules:pt-4 @min-[50rem]/formules:leading-[25px]")}
            dangerouslySetInnerHTML={{ __html: texteMinimalHtml(texte) }}
          />
        )}
      </div>

      <div className={cote}>
        {puces.length > 0 && (
          <ul id={pucesId} hidden={!open} className="italique-inverse mt-3 italic">
            {puces.map((puce, i) => (
              <li
                key={i}
                className={cn("border-t border-cream/30 py-[9px] text-left last:border-b", corps)}
                dangerouslySetInnerHTML={{ __html: puce }}
              />
            ))}
          </ul>
        )}
      </div>

      <div
        className={cn(
          "mt-auto flex flex-col items-start self-stretch py-1 @min-[50rem]/formules:mt-0 @min-[50rem]/formules:py-1.5",
          !puces.length && !lien && "pb-4 @min-[50rem]/formules:pb-5",
          cote,
        )}
      >
        {puces.length > 0 && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={allPucesIds}
            onClick={onToggle}
            className={cn(
              mono,
              "inline-flex min-h-11 cursor-pointer items-center gap-2 self-end text-left underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
            )}
          >
            {open ? voirMoins : voirPlus}
            <Icon size={16} strokeWidth={2.4} aria-hidden="true" />
          </button>
        )}
        {lien && (
          <TextLink
            href={lien.href}
            className={cn(
              mono,
              "text-cream underline-offset-4 hover:text-white md:min-h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
            )}
          >
            {lien.texte}
          </TextLink>
        )}
      </div>
    </li>
  );
}

const arrow =
  "inline-flex size-11 cursor-pointer items-center justify-center rounded-[4px] border border-line-kaki text-kaki transition-colors hover:text-kaki-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kaki aria-disabled:cursor-default aria-disabled:opacity-40";

// First and last cards fully in view; the nearest one if none fits.
export function cartesVisibles(cartes: { gauche: number; largeur: number }[], x: number, vue: number): [number, number] {
  const vues = cartes.flatMap((c, i) => (c.gauche >= x - 1 && c.gauche + c.largeur <= x + vue + 1 ? [i] : []));
  if (vues.length) return [vues[0], vues[vues.length - 1]];
  const ecarts = cartes.map((c) => Math.abs(c.gauche - x));
  const proche = Math.max(0, ecarts.indexOf(Math.min(...ecarts)));
  return [proche, proche];
}

function lireVisibles(rail: HTMLElement) {
  const cartes = [...rail.children] as HTMLElement[];
  const mesures = cartes.map((c) => ({ gauche: c.offsetLeft - cartes[0].offsetLeft, largeur: c.offsetWidth }));
  return cartesVisibles(mesures, rail.scrollLeft, rail.clientWidth);
}

// Scroll offsets that bring each card to the left edge, as far as the rail goes.
function arrets(rail: HTMLElement) {
  const cartes = [...rail.children] as HTMLElement[];
  const max = rail.scrollWidth - rail.clientWidth;
  return cartes.map((carte) => Math.min(carte.offsetLeft - cartes[0].offsetLeft, max));
}

// Wide enough: one aligned row. Narrower: a swipeable rail with arrows.
// One open state for all cards, so a row never has a half-empty card.
export function FormuleCards({
  items,
  voirPlus = "Voir plus",
  voirMoins = "Voir moins",
  titreAs = "h3",
  className,
}: FormuleCardsProps) {
  const [open, setOpen] = useState(false);
  const [[debut, fin], setVisibles] = useState<[number, number]>([0, 0]);
  const railRef = useRef<HTMLUListElement>(null);
  const baseId = useId();
  const pucesId = (i: number) => `${baseId}-puces-${i}`;
  const allPucesIds = items.flatMap((item, i) => (item.puces.length ? [pucesId(i)] : [])).join(" ");
  const count = items.length;

  const mesurer = (rail: HTMLElement) => {
    const [a, b] = lireVisibles(rail);
    setVisibles((avant) => (avant[0] === a && avant[1] === b ? avant : [a, b]));
  };

  // Two cards may fit: the count depends on the rail's width.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => mesurer(rail));
    observer.observe(rail);
    return () => observer.disconnect();
  }, [count]);

  const go = (step: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;
    const stops = arrets(rail);
    const x = rail.scrollLeft;
    const left = step > 0 ? stops.find((s) => s > x + 1) : [...stops].reverse().find((s) => s < x - 1);
    if (left !== undefined) rail.scrollTo({ left });
  };

  if (!count) return null;

  return (
    <div className="@container/formules">
      <ul
        ref={railRef}
        onScroll={(e) => mesurer(e.currentTarget)}
        className={cn(
          // Bleeds to the right screen edge.
          "relative -mr-4 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pr-4 [scrollbar-width:none] motion-safe:scroll-smooth md:-mr-8 md:pr-8",
          "@min-[50rem]/formules:mr-0 @min-[50rem]/formules:grid @min-[50rem]/formules:grid-cols-3 @min-[50rem]/formules:gap-x-4 @min-[50rem]/formules:gap-y-0 @min-[50rem]/formules:overflow-visible @min-[50rem]/formules:pr-0",
          className,
        )}
      >
        {items.map((item, i) => (
          <Card
            key={i}
            item={item}
            rang={i}
            open={open}
            pucesId={pucesId(i)}
            allPucesIds={allPucesIds}
            onToggle={() => setOpen((o) => !o)}
            voirPlus={voirPlus}
            voirMoins={voirMoins}
            Titre={titreAs}
          />
        ))}
      </ul>

      {count > 1 && (
        // From 612px, two cards fit: nothing to scroll.
        <div
          className={cn(
            "mt-3 flex items-center justify-between @min-[50rem]/formules:hidden",
            count === 2 && "@min-[38.25rem]/formules:hidden",
          )}
        >
          <p aria-live="polite" className="font-mono text-[13px] tracking-[0.6px] text-neutral-600 tabular-nums">
            {debut === fin ? pad(debut + 1) : `${pad(debut + 1)}–${pad(fin + 1)}`} / {pad(count)}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Formule précédente"
              aria-disabled={debut === 0}
              className={arrow}
              onClick={() => go(-1)}
            >
              <ChevronLeft size={20} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Formule suivante"
              aria-disabled={fin >= count - 1}
              className={arrow}
              onClick={() => go(1)}
            >
              <ChevronRight size={20} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

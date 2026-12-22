import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "#/lib/utils.ts";
import { COUPURE, fitLignes, toHtml } from "./Carousel.tsx";
import type { Fit } from "./Carousel.tsx";
import { voirPlusClass } from "./TexteRepliable.tsx";

const MOBILE = "(max-width: 767px)";
const LIGNES = 8;
// Em space after the "(...)": room for the chevron.
const PLACE = "\u2003";

interface TexteLignesProps {
  html: string;
  className: string;
  riche?: boolean;
  lignes?: number;
  // Cut at every width.
  partout?: boolean;
  // With `partout`: a chevron alone at the end of the text, instead of "Voir plus".
  chevronSeul?: boolean;
  // Cut with "(...)" only: no way to open it.
  fixe?: boolean;
}

// Mobile: the first 8 lines cut with "(...)", the rest behind "Voir plus". From md: the whole text.
// Pre-measure height: the lines of the text's own line height (lh unit). `riche`: the site's rich text styles.
export function TexteLignes({ html, className, riche = true, lignes = LIGNES, partout = false, chevronSeul = partout, fixe = false }: TexteLignesProps) {
  const source = toHtml(html);
  const boxRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<Fit | null>(null);
  const [ouvert, setOuvert] = useState(false);
  const id = useId();

  useEffect(() => {
    const box = boxRef.current;
    const measure = measureRef.current;
    if (!box || !measure || typeof ResizeObserver === "undefined") return;
    const run = () => {
      const next = (partout || window.matchMedia(MOBILE).matches) && !ouvert ? fitLignes(measure, source, lignes, chevronSeul ? COUPURE + PLACE : COUPURE) : null;
      measure.innerHTML = "";
      setFit((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    const observer = new ResizeObserver(run);
    observer.observe(box);
    document.fonts?.ready.then(run);
    return () => observer.disconnect();
  }, [source, ouvert, partout, chevronSeul, lignes]);

  // Chevron: right after the last word shown.
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const texteRef = useRef<HTMLDivElement>(null);
  const affiche = fit?.html ?? (chevronSeul && ouvert ? source.replace(/(<\/\w+>)\s*$/, `${PLACE}$1`) : source);
  useLayoutEffect(() => {
    const box = boxRef.current;
    const texte = texteRef.current;
    if (!chevronSeul || !box || !texte || !(fit?.cut || ouvert)) return;
    const walker = document.createTreeWalker(texte, NodeFilter.SHOW_TEXT);
    let dernier: Node | null = null;
    while (walker.nextNode()) dernier = walker.currentNode;
    if (!dernier) return;
    const range = document.createRange();
    range.selectNodeContents(dernier);
    const rects = range.getClientRects();
    const r = rects[rects.length - 1];
    const b = box.getBoundingClientRect();
    if (r) setPos({ left: r.right - b.left - 20, top: r.top - b.top + r.height / 2 - 13 });
  }, [fit, ouvert, chevronSeul, affiche]);

  const classes = cn(riche && "texte-riche", className);
  return (
    <div ref={boxRef} className="relative">
      <div ref={measureRef} aria-hidden="true" className={cn(classes, "invisible absolute inset-x-0 top-0")} />
      <div
        ref={texteRef}
        id={id}
        // The button stays for the keyboard; the whole text is a click target too (not when `fixe`: the click goes to the link).
        onClick={chevronSeul && !fixe && (fit?.cut || ouvert) ? (e) => { e.preventDefault(); setOuvert((o) => !o); } : undefined}
        aria-hidden={fit?.cut || undefined}
        // Until measured (server render): same height as the preview.
        style={{ "--max-h": `${lignes}lh` } as React.CSSProperties}
        className={cn(classes, chevronSeul && !fixe && (fit?.cut || ouvert) && "cursor-pointer", !fit && !ouvert && (partout ? "max-h-[var(--max-h)] overflow-hidden" : "max-md:max-h-[var(--max-h)] max-md:overflow-hidden"))}
        dangerouslySetInnerHTML={{ __html: affiche }}
      />
      {/* The cut text is shown; the whole one is read. */}
      {fit?.cut && <div className="sr-only" dangerouslySetInnerHTML={{ __html: source }} />}
      {!fixe && (fit?.cut || ouvert) && (
        <button
          type="button"
          aria-expanded={ouvert}
          aria-controls={id}
          onClick={(e) => {
            // Inside a link: do not follow it.
            e.preventDefault();
            setOuvert((o) => !o);
          }}
          aria-label={chevronSeul ? (ouvert ? "Voir moins" : "Voir plus") : undefined}
          style={chevronSeul ? { right: -6, top: pos?.top ?? 0, visibility: pos ? "visible" : "hidden" } : undefined}
          className={chevronSeul ? "absolute flex size-[26px] cursor-pointer items-center justify-center text-neutral-400 transition-colors hover:text-neutral-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-400" : cn(voirPlusClass, !partout && "md:hidden")}
        >
          {!chevronSeul && (ouvert ? "Voir moins" : "Voir plus")}
          <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" className={cn("transition-transform", !chevronSeul && "ml-1.5", ouvert && "rotate-180")} />
        </button>
      )}
    </div>
  );
}

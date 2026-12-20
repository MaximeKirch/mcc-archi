import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "#/lib/utils.ts";
import { fitLignes, toHtml } from "./Carousel.tsx";
import type { Fit } from "./Carousel.tsx";
import { voirPlusClass } from "./TexteRepliable.tsx";

const MOBILE = "(max-width: 767px)";
const LIGNES = 8;

interface TexteLignesProps {
  html: string;
  className: string;
  riche?: boolean;
  lignes?: number;
  // Cut at every width, with a chevron alone instead of "Voir plus".
  partout?: boolean;
}

// Mobile: the first 8 lines cut with "(...)", the rest behind "Voir plus". From md: the whole text.
// Pre-measure height: the lines of the text's own line height (lh unit). `riche`: the site's rich text styles.
export function TexteLignes({ html, className, riche = true, lignes = LIGNES, partout = false }: TexteLignesProps) {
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
      const next = (partout || window.matchMedia(MOBILE).matches) && !ouvert ? fitLignes(measure, source, lignes) : null;
      measure.innerHTML = "";
      setFit((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    const observer = new ResizeObserver(run);
    observer.observe(box);
    document.fonts?.ready.then(run);
    return () => observer.disconnect();
  }, [source, ouvert, partout, lignes]);

  const classes = cn(riche && "texte-riche", className);
  return (
    <div ref={boxRef} className="relative">
      <div ref={measureRef} aria-hidden="true" className={cn(classes, "invisible absolute inset-x-0 top-0")} />
      <div
        id={id}
        aria-hidden={fit?.cut || undefined}
        // Until measured (server render): same height as the preview.
        style={{ "--max-h": `${lignes}lh` } as React.CSSProperties}
        className={cn(classes, !fit && !ouvert && (partout ? "max-h-[var(--max-h)] overflow-hidden" : "max-md:max-h-[var(--max-h)] max-md:overflow-hidden"))}
        dangerouslySetInnerHTML={{ __html: fit?.html ?? source }}
      />
      {/* The cut text is shown; the whole one is read. */}
      {fit?.cut && <div className="sr-only" dangerouslySetInnerHTML={{ __html: source }} />}
      {(fit?.cut || ouvert) && (
        <button
          type="button"
          aria-expanded={ouvert}
          aria-controls={id}
          onClick={() => setOuvert((o) => !o)}
          aria-label={partout ? (ouvert ? "Voir moins" : "Voir plus") : undefined}
          className={partout ? "mt-1 flex min-h-11 w-full cursor-pointer items-center text-kaki transition-colors hover:text-kaki-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kaki md:min-h-0 md:py-1" : cn(voirPlusClass, "md:hidden")}
        >
          {!partout && (ouvert ? "Voir moins" : "Voir plus")}
          <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" className={cn("transition-transform", !partout && "ml-1.5", ouvert && "rotate-180")} />
        </button>
      )}
    </div>
  );
}

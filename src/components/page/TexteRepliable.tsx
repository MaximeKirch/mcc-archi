import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "#/lib/utils.ts";
import { RichText } from "./Section.tsx";

// Same split as RichText: html paragraphs, or blank-line blocks of plain text.
export const compterParagraphes = (html: string) =>
  /<[a-z][^>]*>/i.test(html) ? (html.match(/<p[\s>]/gi) ?? []).length : html.split(/\n\s*\n/).filter((p) => p.trim()).length;

const VISIBLES = 2;

export const voirPlusClass =
  "mt-2 inline-flex max-md:flex max-md:w-fit max-md:ml-auto min-h-11 cursor-pointer items-center gap-1.5 font-mono text-sm md:text-xs uppercase tracking-[0.6px] text-kaki underline underline-offset-4 transition-colors hover:text-kaki-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kaki md:mt-1 md:min-h-0 md:py-2";

// First two paragraphs, the rest behind a "Voir plus" button.
export function TexteRepliable({
  html,
  className,
  voirPlus = "Voir plus",
  voirMoins = "Voir moins",
}: {
  html: string;
  className?: string;
  voirPlus?: string;
  voirMoins?: string;
}) {
  const [ouvert, setOuvert] = useState(false);
  const id = useId();
  if (compterParagraphes(html) <= VISIBLES) return <RichText html={html} className={className} />;

  return (
    <>
      {/* CSS hides the extra paragraphs: no parsing, same markup on the server. */}
      <RichText
        html={html}
        className={cn(className, !ouvert && "[&>:nth-child(n+3)]:hidden")}
        id={id}
      />
      <button
        type="button"
        aria-expanded={ouvert}
        aria-controls={id}
        onClick={() => setOuvert((o) => !o)}
        className={voirPlusClass}
      >
        {ouvert ? voirMoins : voirPlus}
        <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" className={cn("transition-transform", ouvert && "rotate-180")} />
      </button>
    </>
  );
}

import { cn } from "#/lib/utils.ts";

// Desktop: cuts the line box down to cap height, so tops line up on the letters.
export const capTopDown = "md:[text-box:trim-both_cap_alphabetic]";

export const capTop = "md:[text-box:trim-cap_alphabetic]";

export const rowLabel = "font-mono text-[13px] leading-5 tracking-[1.4px] uppercase text-neutral-500";

export const rowBase = "py-7 md:py-10 border-t border-line-kaki first:border-t-0";

// Space under any sub-title (accroche, mission title), before its text: 16px, 24px from md.
export const titleGap = "mb-4 md:mb-6";

export const accrocheClass =
  "text-base leading-6 tracking-[-0.3px] md:text-xl md:leading-7 md:tracking-[-0.5px] font-semibold uppercase text-kaki";

interface SectionProps {
  id: string;
  num?: string;
  title: string;
  children: React.ReactNode;
}

export function Section({ id, num, title, children }: SectionProps) {
  return (
    // Waits for the hero; no wait from lg (hero fills the screen).
    // Fade only: a moving section makes an early anchor click miss by 30px. -2px hides the line.
    <section id={id} className="drop-in [--drop-y:0px] [--drop-delay:2s] lg:animate-none! mt-section -scroll-mt-0.5">
      <div className="border-t border-kaki pt-4 md:pt-6 flex items-baseline gap-3 md:gap-5">
        {num && <span className="font-mono text-[13px] md:text-sm text-neutral-500">{num}</span>}
        <h2 className="font-mono text-lg leading-[26px] tracking-[1.8px] md:text-2xl md:leading-8 md:tracking-[2.4px] font-medium uppercase text-kaki">
          {title}
        </h2>
      </div>
      <div className="mt-4 md:mt-6 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0">{children}</div>
    </section>
  );
}

interface SectionRowProps {
  label: string;
  children: React.ReactNode;
  labelClassName?: string;
}

export function SectionRow({ label, children, labelClassName }: SectionRowProps) {
  return (
    <div
      // Label and content first line share the same cap top.
      className={cn(rowBase, "md:grid md:grid-cols-[240px_minmax(0,1fr)] md:gap-x-12 md:items-start")}
    >
      {label && (
        <h3 className={cn(rowLabel, "mb-3.5 md:mb-0", capTopDown, labelClassName)}>
          {label}
        </h3>
      )}
      {children && (
        <div className={cn("md:col-start-2 max-w-[760px]", capTopDown)}>{children}</div>
      )}
    </div>
  );
}

// ACF WYSIWYG html, already cleaned by WordPress. Plain text (old textarea): a blank line starts a paragraph.
export function RichText({
  html,
  className = "",
  ref,
  id,
}: {
  html: string;
  className?: string;
  ref?: React.Ref<HTMLDivElement>;
  id?: string;
}) {
  const classes = `texte-riche ${className}`;
  if (/<[a-z][^>]*>/i.test(html)) {
    return <div ref={ref} id={id} className={classes} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return (
    <div ref={ref} id={id} className={classes}>
      {html
        .split(/\n\s*\n/)
        .filter((p) => p.trim())
        .map((p, i) => (
          <p key={i}>{p.trim()}</p>
        ))}
    </div>
  );
}

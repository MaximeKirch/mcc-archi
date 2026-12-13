import { Link } from "@tanstack/react-router";
import type { LinkProps } from "@tanstack/react-router";
import { cn } from "#/lib/utils.ts";

export const textLinkClass =
  "inline-flex items-center min-h-11 md:min-h-0 font-mono text-xs tracking-[0.6px] uppercase underline text-kaki hover:text-kaki-dark transition-colors";

interface TextLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  newTab?: boolean;
}

// For hrefs typed by the client in WordPress: internal paths stay in the router.
export function TextLink({ href, children, className, newTab }: TextLinkProps) {
  const classes = cn(textLinkClass, className);
  if (!href.startsWith("/")) {
    return (
      <a
        href={href}
        className={classes}
        {...(newTab && { target: "_blank", rel: "noopener noreferrer" })}
      >
        {children} →
      </a>
    );
  }
  const [chemin, hash] = href.split("#");
  const [path, query] = chemin.split("?");
  // Numbers stay numbers, or the router writes them as "5" with quotes.
  const search = query
    ? Object.fromEntries([...new URLSearchParams(query)].map(([k, v]) => [k, /^\d+$/.test(v) ? Number(v) : v]))
    : undefined;
  return (
    <Link to={path as LinkProps["to"]} search={search as LinkProps["search"]} hash={hash} className={classes}>
      {children} →
    </Link>
  );
}

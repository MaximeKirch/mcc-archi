import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "@tanstack/react-router";
import { HOME_LABELS } from "#/config/labels.ts";

interface PageNavProps {
  // Empty: no back link (home).
  backLabel?: string;
  className?: string;
  rightLabel: string;
  showLinks?: boolean;
  bordered?: boolean;
  // From lg: rightLabel instead of the links.
  desktopLabel?: boolean;
  backTo?: string;
  backHash?: string;
}

const NAV_LINKS = [
  { to: "/atelier", label: HOME_LABELS.lien_atelier },
  { to: "/portfolio", label: HOME_LABELS.lien_portfolio },
  { to: "/contact", label: HOME_LABELS.lien_contact },
] as const;

export function PageNav({
  backLabel,
  className = "",
  rightLabel,
  showLinks = false,
  bordered = true,
  desktopLabel = false,
  backTo = "/",
  backHash,
}: PageNavProps) {
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  // The portal needs the browser: nothing is drawn on the server.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const pathname = useLocation({ select: (location) => location.pathname });

  const scrollingDown = useScrollingDown(pathname);
  const hidden = scrollingDown && !open;

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    // The page behind stays put while the menu covers it.
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  return (
    <div
      // Floats, and hides while scrolling down.
      className={`w-full sticky top-0 z-50 bg-neutral-50/80 backdrop-blur transition-transform duration-300 motion-reduce:transition-none ${
        hidden ? "-translate-y-full has-[:focus-visible]:translate-y-0" : ""
      } ${className}`}
    >
      <nav ref={navRef} className="relative max-w-[84rem] mx-auto px-4 md:px-8">
        <div className={`h-12 md:h-auto md:py-6 flex items-center justify-between font-mono text-xs tracking-[0.6px] ${bordered ? "border-b border-kaki" : "max-lg:border-b max-lg:border-kaki"}`}>
          {backLabel ? (
            <Link
              to={backTo}
              hash={backHash}
              hashScrollIntoView={{ behavior: "instant" }}
              state={backHash ? ({ sansIntro: true } as never) : undefined}
              className={`inline-flex items-center min-h-11 md:min-h-0 uppercase text-kaki hover:text-kaki-dark transition-colors`}
            >
              <span aria-hidden="true" className="max-md:text-xl max-md:leading-none">←</span>
              <span>&nbsp;{backLabel}</span>
            </Link>
          ) : (
            <span />
          )}
          {showLinks ? (
            <>
              <button
                ref={buttonRef}
                type="button"
                aria-expanded={open}
                aria-controls="nav-mobile"
                aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
                onClick={() => setOpen((o) => !o)}
                className="lg:hidden size-10 flex items-center justify-center rounded-full bg-kaki border-0 p-0 cursor-pointer text-cream transition-colors hover:bg-kaki-dark active:bg-kaki-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kaki"
              >
                <span aria-hidden="true" className="relative block w-5 h-[7px]">
                  <span className={`absolute left-0 w-full h-px bg-current transition-transform duration-300 motion-reduce:transition-none ${open ? "top-[3px] rotate-45" : "top-0"}`} />
                  <span className={`absolute left-0 w-full h-px bg-current transition-transform duration-300 motion-reduce:transition-none ${open ? "top-[3px] -rotate-45" : "top-[6px]"}`} />
                </span>
              </button>
              {desktopLabel ? (
                <span className="hidden lg:inline text-neutral-500">{rightLabel}</span>
              ) : (
                <ul className="hidden lg:flex items-center gap-8 uppercase">
                  {NAV_LINKS.map(({ to, label }) => (
                    <li key={to}>
                      <NavLink to={to} label={label} />
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <span className="text-neutral-500">{rightLabel}</span>
          )}
        </div>

        {showLinks && mounted && createPortal(<MenuPlein open={open} onClose={() => setOpen(false)} closeRef={closeRef} />, document.body)}
      </nav>
    </div>
  );
}

function useScrollingDown(pathname: string) {
  const [down, setDown] = useState(false);

  useEffect(() => {
    setDown(false);
    let last = Math.max(window.scrollY, 0);
    const onScroll = () => {
      // Clamped: iOS bounces past both ends.
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.min(Math.max(window.scrollY, 0), Math.max(max, 0));
      // Ignore finger jitter.
      if (Math.abs(y - last) < 6) return;
      setDown(y > last && y > 48);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  return down;
}

interface NavLinkProps {
  to: (typeof NAV_LINKS)[number]["to"];
  label: string;
  className?: string;
  onClick?: () => void;
}

function NavLink({ to, label, className = "", onClick }: NavLinkProps) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`hover:text-kaki transition-colors ${className}`}
      activeProps={{ className: "font-bold text-kaki" }}
      inactiveProps={{ className: "text-neutral-500" }}
    >
      {label}
    </Link>
  );
}

// Full-page menu: the page is veiled in kaki, a kaki card holds big links (same cream hairlines as the formules cards).
function MenuPlein({
  open,
  onClose,
  closeRef,
}: {
  open: boolean;
  onClose: () => void;
  closeRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const line = "absolute left-0 top-[3px] w-full h-px bg-current";
  return (
    <div
      id="nav-mobile"
      inert={!open}
      onClick={onClose}
      className={`fixed inset-0 z-[60] lg:hidden bg-kaki-dark/40 backdrop-blur-sm p-4 md:p-8 transition-[opacity,visibility] duration-300 ease-out motion-reduce:transition-none ${
        open ? "visible opacity-100" : "invisible opacity-0"
      }`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navigation principale"
        onClick={(e) => e.stopPropagation()}
        className={`relative mx-auto max-w-[84rem] rounded-sm bg-kaki px-6 pb-4 pt-20 text-cream shadow-lg transition-[translate] duration-300 ease-out motion-reduce:transition-none md:px-8 ${
          open ? "translate-y-0" : "-translate-y-3"
        }`}
      >
        <button
          ref={closeRef}
          type="button"
          aria-label="Fermer le menu"
          onClick={onClose}
          className="absolute right-3 top-3 flex size-11 cursor-pointer items-center justify-center rounded-full border-0 bg-cream p-0 text-kaki"
        >
          <span aria-hidden="true" className="relative block h-[7px] w-5">
            <span className={`${line} rotate-45`} />
            <span className={`${line} -rotate-45`} />
          </span>
        </button>
        <ul className="font-mono text-xl uppercase tracking-[0.1em]">
          {NAV_LINKS.map(({ to, label }) => (
            <li key={to} className="border-b border-cream/30 last:border-b-0">
              <Link
                to={to}
                onClick={onClose}
                className="flex min-h-16 items-center text-cream no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
                activeProps={{ className: "font-bold" }}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

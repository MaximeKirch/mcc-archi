import { useEffect, useRef, useState, type RefObject } from "react";
import { gsap } from "#/lib/gsap.ts";
import layout from "./layout.json";
import { WORDS } from "./words.ts";
import { LOGO_MASK_URL } from "./logo-mask.ts";
import { INTRO_LIVE, INTRO_LOCK, INTRO_ON, SEEN_KEY, revealPage } from "./intro-state.ts";

// Timing, in seconds.
// The 18 listed words speed up smoothly (gaps shrink), the rest joins before they end.
const LIST_SPAN = 1.5;
const LIST_CURVE = 1.5;
const REST_START = 1;
const REST_SPREAD = 2.2;
// <1: few words at first, more and more later, so no jump in speed.
const REST_CURVE = 0.6;
const listDelay = (rank: number) => LIST_SPAN * (1 - (1 - rank / (WORDS.length - 1)) ** LIST_CURVE);
const HOLD = 0.8;
const SKIP_FADE = 0.4;
const FONT_WAIT_MS = 2000;

type Item = [wordIndex: number, x: number, y: number, listRank: number, d: number];

const cqw = (v: number) => `${(v / layout.w) * 100}cqw`;

interface IntroLogoProps {
  // The page under the overlay, made inert while the intro plays.
  pageRef: RefObject<HTMLElement | null>;
}

export function IntroLogo({ pageRef }: IntroLogoProps) {
  const [done, setDone] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);
  const skipBtnRef = useRef<HTMLButtonElement>(null);
  const skipRef = useRef(() => {});

  useEffect(() => {
    const html = document.documentElement;
    const overlay = overlayRef.current!;
    const page = pageRef.current;
    const end = () => {
      html.classList.remove(INTRO_ON, INTRO_LIVE, INTRO_LOCK);
      page?.removeAttribute("inert");
      revealPage();
      setDone(true);
    };

    // Not wanted, skipped before hydration, or the CSS failsafe already hid it.
    if (!html.classList.contains(INTRO_ON) || getComputedStyle(overlay).visibility === "hidden") {
      end();
      return;
    }

    overlay.style.animation = "none";
    html.classList.add(INTRO_LIVE, INTRO_LOCK);
    page?.setAttribute("inert", "");
    skipBtnRef.current?.focus({ preventScroll: true });
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}

    let cancelled = false;
    let tl: gsap.core.Timeline | undefined;
    const ctx = gsap.context(() => {});
    const words = wordsRef.current!;

    let skipping = false;
    skipRef.current = () => {
      if (skipping) return;
      skipping = true;
      tl?.kill();
      revealPage();
      ctx.add(() => gsap.to(overlay, { opacity: 0, duration: SKIP_FADE, ease: "power1.out", onComplete: end }));
    };

    // Word widths depend on the font: wait for it (bounded), then build.
    Promise.race([
      document.fonts.load("400 19px 'Manrope Intro'"),
      new Promise((r) => setTimeout(r, FONT_WAIT_MS)),
    ]).then(() => {
      if (cancelled || skipping) return;
      words.style.maskImage = words.style.webkitMaskImage = LOGO_MASK_URL;

      const delays: number[] = [];
      const frag = document.createDocumentFragment();
      for (const [wi, x, y, rank, d] of layout.items as Item[]) {
        const s = document.createElement("span");
        s.textContent = WORDS[wi];
        s.style.left = cqw(x);
        s.style.top = cqw(y);
        s.style.lineHeight = cqw(layout.rh);
        frag.append(s);
        delays.push(rank >= 0 ? listDelay(rank) : REST_START + d ** REST_CURVE * REST_SPREAD);
      }
      words.replaceChildren(frag);
      words.classList.add("is-animating");

      ctx.add(() => {
        tl = gsap.timeline({ onComplete: end });
        tl.fromTo(
          words.children,
          { opacity: 0, y: "0.9em" },
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: (i: number) => delays[i] },
          0,
        );
        tl.fromTo(
          logoRef.current,
          { scale: 0.96 },
          { scale: 1.02, duration: REST_START + REST_SPREAD + 0.8, ease: "none" },
          0,
        );
        tl.to({}, { duration: HOLD });
        tl.to(logoRef.current, { scale: 1.1, opacity: 0, duration: 0.9, ease: "power2.in" });
        tl.to(overlay, { opacity: 0, duration: 0.5, ease: "none" }, "<0.4");
        tl.call(revealPage, undefined, "<");
      });
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skipRef.current();
      else overlay.dataset.keyboard = "";
    };
    window.addEventListener("keydown", onKey);

    // Also runs between StrictMode's two mounts: leave INTRO_ON so the 2nd run plays.
    return () => {
      cancelled = true;
      ctx.revert();
      words.replaceChildren();
      words.classList.remove("is-animating");
      window.removeEventListener("keydown", onKey);
      html.classList.remove(INTRO_LIVE, INTRO_LOCK);
      page?.removeAttribute("inert");
    };
  }, [pageRef]);

  if (done) return null;

  return (
    <div ref={overlayRef} className="intro-overlay" onClick={() => skipRef.current()}>
      <button
        ref={skipBtnRef}
        type="button"
        className="intro-skip-btn"
        aria-label="Visiter le site"
        aria-keyshortcuts="Escape"
        onClick={(e) => {
          e.stopPropagation();
          skipRef.current();
        }}
      >
        Visiter
      </button>
      <div ref={logoRef} className="intro-logo">
        <div ref={wordsRef} className="intro-words" aria-hidden="true" />
      </div>
    </div>
  );
}

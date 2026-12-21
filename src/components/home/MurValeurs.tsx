import { useEffect, useRef, useState } from "react";
import { WORDS } from "#/components/intro/words.ts";
import { prefersReducedMotion } from "#/lib/gsap.ts";
import { cn } from "#/lib/utils.ts";
import { murPierre, type Mesure, type Mur } from "./mur-pierre.ts";

const PAS = 2000;
const PAR_DEFAUT = WORDS.map((w) => w[0] + w.slice(1).toLocaleLowerCase("fr-FR"));

// WordPress list, or the intro's words when it is empty.
export function motsDuMur(lignes: { mot?: string }[]): string[] {
  const mots = lignes.map((l) => l.mot?.trim() ?? "").filter(Boolean);
  return mots.length ? mots : PAR_DEFAUT;
}

// Same font and letter-spacing as the carved words.
function mesureCanvas(): Mesure {
  const ctx = document.createElement("canvas").getContext("2d")!;
  return (texte, taille) => {
    ctx.font = `600 ${taille}px Manrope`;
    return ctx.measureText(texte).width + texte.length * taille * 0.09;
  };
}

function melange(ids: number[]): number[] {
  const a = ids.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Dry-stone wall with the atelier's words; one stone at a time turns kaki, at random.
// Drawn in the browser at the column's width: the words stay in the HTML as a list.
export function MurValeurs({ mots, className }: { mots: string[]; className?: string }) {
  const boite = useRef<HTMLDivElement>(null);
  const [mur, setMur] = useState<(Mur & { echelle: number }) | null>(null);
  const [allume, setAllume] = useState<number | null>(null);
  const cle = mots.join("\n");

  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    const majuscules = cle.split("\n").map((m) => m.toLocaleUpperCase("fr-FR"));
    const mesure = mesureCanvas();
    let largeur = 0, image = 0, vivant = true;
    const batir = () => {
      const w = Math.round(el.clientWidth);
      if (!w || w === largeur) return;
      largeur = w;
      setAllume(null);
      // Wider than the 1280 maquette column: the same wall, scaled up.
      const echelle = w >= 640 ? Math.max(1, w / 1280) : 1;
      setMur({ ...murPierre(majuscules, Math.round(w / echelle), mesure), echelle });
    };
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(image);
      image = requestAnimationFrame(batir);
    });
    // Word widths depend on the font: wait for it (bounded).
    Promise.race([document.fonts.load("600 11px Manrope"), new Promise((r) => setTimeout(r, 1500))]).finally(() => {
      if (!vivant) return;
      batir();
      ro.observe(el);
    });
    return () => {
      vivant = false;
      ro.disconnect();
      cancelAnimationFrame(image);
    };
  }, [cle]);

  useEffect(() => {
    const el = boite.current;
    if (!mur || !el || prefersReducedMotion()) return;
    const ids = mur.pierres.flatMap((p) => (p.mot === undefined ? [] : [p.mot]));
    if (!ids.length) return;
    let sac: number[] = [], dernier = -1, minuteur = 0, visible = false;
    // Each word once per round, never twice in a row.
    const suivant = () => {
      if (!sac.length) sac = melange(ids);
      let j = sac.length - 1;
      while (j > 0 && sac[j] === dernier) j--;
      dernier = sac.splice(j, 1)[0];
      return dernier;
    };
    const arreter = () => {
      clearTimeout(minuteur);
      minuteur = 0;
    };
    const tic = () => {
      minuteur = 0;
      if (!visible) return;
      setAllume(suivant());
      minuteur = window.setTimeout(tic, PAS);
    };
    const reprendre = () => {
      if (!minuteur && visible) tic();
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) reprendre();
        else arreter();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    // A hovered stone turns kaki at once; the cycle then goes on from there.
    const survole = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const m = (e.target as Element).closest?.("[data-mot]")?.getAttribute("data-mot");
      if (m == null || +m === dernier) return;
      dernier = +m;
      sac = sac.filter((id) => id !== dernier);
      setAllume(dernier);
      arreter();
      if (visible) minuteur = window.setTimeout(tic, PAS);
    };
    el.addEventListener("pointerover", survole);
    return () => {
      io.disconnect();
      arreter();
      el.removeEventListener("pointerover", survole);
    };
  }, [mur]);

  return (
    <section aria-label="Valeurs de l'atelier" className={cn("@container", className)}>
      <ul className="sr-only">
        {mots.map((m, i) => (
          <li key={i}>{m}</li>
        ))}
      </ul>
      <div
        ref={boite}
        aria-hidden="true"
        className="h-[250px] text-kaki-dark @min-[40rem]:h-[172px]"
        style={mur ? { height: mur.hauteur * mur.echelle } : undefined}
      >
        {mur && (
          <svg width={mur.largeur * mur.echelle} height={mur.hauteur * mur.echelle} viewBox={`0 0 ${mur.largeur} ${mur.hauteur}`} className="block overflow-visible">
            <g fill="#fafafa" stroke="var(--color-kaki)" strokeWidth={1.4} strokeLinejoin="round">
              {mur.pierres.map((p, i) => (
                <path key={i} d={p.d} data-mot={p.mot} className={cn("transition-[fill] duration-[900ms]", p.mot !== undefined && p.mot === allume && "fill-kaki")} />
              ))}
            </g>
            <g fontSize={mur.taille} pointerEvents="none" textAnchor="middle" dominantBaseline="central" className="font-sans font-semibold tracking-[0.09em]">
              {mur.pierres.map((p, i) =>
                p.lignes ? (
                  <text
                    key={i}
                    className={cn("fill-current opacity-85 transition-[fill,opacity] duration-[900ms]", p.mot === allume && "fill-cream opacity-100")}
                  >
                    {p.lignes.map((l, k) => (
                      <tspan key={k} x={p.cx} y={p.cy + (k - (p.lignes!.length - 1) / 2) * mur.interligne}>
                        {l}
                      </tspan>
                    ))}
                  </text>
                ) : null,
              )}
            </g>
          </svg>
        )}
      </div>
    </section>
  );
}

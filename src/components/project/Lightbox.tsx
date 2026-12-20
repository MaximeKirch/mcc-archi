import { useEffect, useRef } from "react";
import type { TouchEvent } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Photo } from "./ProjectDetail.tsx";

interface LightboxProps {
  photos: Photo[];
  // Index shown, or null when closed.
  index: number | null;
  projectTitle: string;
  onChange: (index: number | null) => void;
}

const bouton =
  "absolute flex size-11 items-center justify-center rounded-full text-white/90 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer";

const petit =
  "flex size-11 cursor-pointer items-center justify-center rounded-full text-white/90 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

// Native <dialog>: focus, Escape and the backdrop come with it.
export function Lightbox({ photos, index, projectTitle, onChange }: LightboxProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const ouvert = index !== null;

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (ouvert && !el.open) el.showModal();
    if (!ouvert && el.open) el.close();
  }, [ouvert]);

  useEffect(() => {
    if (!ouvert) return;
    const touche = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") onChange((index + 1) % photos.length);
      if (e.key === "ArrowLeft") onChange((index - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [ouvert, index, photos.length, onChange]);

  // Mobile swipe: left = next, right = previous.
  const depart = useRef<{ x: number; y: number } | null>(null);
  const toucheDebut = (e: TouchEvent) => {
    const t = e.touches[0];
    depart.current = { x: t.clientX, y: t.clientY };
  };
  const toucheFin = (e: TouchEvent) => {
    const d = depart.current;
    depart.current = null;
    if (!d || !ouvert || photos.length < 2) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - d.x;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(t.clientY - d.y) * 1.5) return;
    onChange((index + (dx < 0 ? 1 : -1) + photos.length) % photos.length);
  };

  const photo = ouvert ? photos[index] : null;
  const plusieurs = photos.length > 1;

  return (
    <dialog
      ref={dialog}
      aria-label={`Photos du projet ${projectTitle}`}
      onClose={() => onChange(null)}
      onClick={(e) => e.target === e.currentTarget && onChange(null)}
      onTouchStart={toucheDebut}
      onTouchEnd={toucheFin}
      className="m-0 size-full max-h-none max-w-none border-0 bg-neutral-950/95 p-0 text-white backdrop:bg-transparent"
    >
      {photo && (
        <figure className="m-0 flex size-full flex-col items-center justify-center gap-3 px-4 py-16 md:px-20" onClick={(e) => e.target === e.currentTarget && onChange(null)}>
          <img
            src={photo.url}
            alt={photo.legende || `Détail du projet ${projectTitle} - ${index! + 1}`}
            className="min-h-0 max-h-full max-w-full object-contain"
          />
          <figcaption className="flex w-full max-w-[1200px] items-center gap-4 max-md:justify-between font-mono text-xs uppercase tracking-widest text-white/70">
            {/* Hidden twin of the counter keeps the caption truly centred. */}
            {plusieurs && (
              <span aria-hidden="true" className="invisible shrink-0 whitespace-nowrap max-md:hidden">
                {index! + 1} / {photos.length}
              </span>
            )}
            <span className="flex-1 text-center max-md:hidden">{photo.legende}</span>
            {plusieurs && (
              <span aria-live="polite" className="shrink-0 whitespace-nowrap">
                {index! + 1} / {photos.length}
              </span>
            )}
            {/* Mobile: arrows beside the index, on top of the swipe. -mr-2.5: optical alignment on the edge. */}
            {plusieurs && (
              <span className="-mr-2.5 flex items-center gap-1 md:hidden">
                <button type="button" aria-label="Photo précédente" onClick={() => onChange((index! - 1 + photos.length) % photos.length)} className={petit}>
                  <ChevronLeft size={24} strokeWidth={1.6} aria-hidden="true" />
                </button>
                <button type="button" aria-label="Photo suivante" onClick={() => onChange((index! + 1) % photos.length)} className={petit}>
                  <ChevronRight size={24} strokeWidth={1.6} aria-hidden="true" />
                </button>
              </span>
            )}
          </figcaption>
        </figure>
      )}
      <button type="button" aria-label="Fermer" onClick={() => onChange(null)} className={`${bouton} right-3 top-3`}>
        <X size={24} strokeWidth={1.6} aria-hidden="true" />
      </button>
      {plusieurs && ouvert && (
        <>
          <button type="button" aria-label="Photo précédente" onClick={() => onChange((index - 1 + photos.length) % photos.length)} className={`${bouton} max-md:hidden left-3 top-1/2 -translate-y-1/2`}>
            <ChevronLeft size={28} strokeWidth={1.6} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Photo suivante" onClick={() => onChange((index + 1) % photos.length)} className={`${bouton} max-md:hidden right-3 top-1/2 -translate-y-1/2`}>
            <ChevronRight size={28} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </>
      )}
    </dialog>
  );
}

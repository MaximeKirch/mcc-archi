import { useRef, useState, useSyncExternalStore } from 'react';
import { TexteLignes } from '../page/TexteLignes.tsx';
import { Lightbox } from './Lightbox.tsx';
import type { Photo } from './ProjectDetail.tsx';
import { gsap, prefersReducedMotion, useGSAP } from '#/lib/gsap.ts';

interface ProjectGalleryProps {
  images: Photo[];
  projectTitle: string;
}

// Desktop (lg), 6 columns, repeating every 6 photos: 3 portrait, 1 wide landscape, 2 landscape 4/3 (the original ratio).
// Mobile: 1 column, desktop ratios. Tablet: 2 columns, every 3rd photo of a group full width.
function cellule(index: number): { item: string; cadre: string } {
  switch (index % 6) {
    case 3:
      return { item: "md:col-span-2 lg:col-span-6", cadre: "aspect-[21/9]" };
    case 4:
    case 5:
      return { item: "lg:col-span-3", cadre: "aspect-[4/3]" };
    case 2:
      return { item: "md:col-span-2 lg:col-span-2", cadre: "aspect-[3/4] md:aspect-[21/9] lg:aspect-[3/4]" };
    default:
      return { item: "lg:col-span-2", cadre: "aspect-[3/4] md:aspect-[4/3] lg:aspect-[3/4]" };
  }
}

// Same limit as Tailwind's max-md.
const MOBILE = "(max-width: 767px)";

function useMobile() {
  return useSyncExternalStore(
    (change) => {
      const media = window.matchMedia(MOBILE);
      media.addEventListener("change", change);
      return () => media.removeEventListener("change", change);
    },
    () => window.matchMedia(MOBILE).matches,
    () => false,
  );
}

export function ProjectGallery({ images, projectTitle }: ProjectGalleryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [ouverte, setOuverte] = useState<number | null>(null);
  // No full screen view on mobile.
  const mobile = useMobile();

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const items = sectionRef.current?.querySelectorAll('.gallery-item');
    if (!items?.length) return;

    items.forEach((item) => {
      gsap.from(item, {
        opacity: 0,
        y: 50,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: item,
          start: 'top 85%',
        },
      });
    });
  }, { scope: sectionRef });

  if (images.length === 0) return null;

  return (
    // Separator to the title's caps: 34px (41px from md), like the atelier rows.
    <section ref={sectionRef} className="mt-[31px] md:mt-[38px] space-y-8">
      <h2 className="text-xs font-mono uppercase tracking-widest text-neutral-400">
        Pièces graphiques ({images.length})
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 lg:gap-8">
        {images.map(({ url, legende }, index) => {
          const { item, cadre } = cellule(index);
          return (
            <figure key={index} className={`gallery-item m-0 ${item}`}>
              <button
                type="button"
                onClick={() => setOuverte(index)}
                disabled={mobile}
                aria-label={mobile ? undefined : `Agrandir la photo ${index + 1}${legende ? ` : ${legende}` : ""}`}
                className={`block w-full p-0 border-0 md:cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kaki bg-neutral-200 overflow-hidden relative group rounded-sm shadow-sm hover:shadow-md transition-shadow ${cadre}`}
              >
                <img
                  src={url}
                  alt={legende || `Détail du projet ${projectTitle} - ${index + 1}`}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700"
                  loading="lazy"
                />
              </button>
              {legende && (
                <figcaption className="mt-3">
                  <TexteLignes
                    html={legende}
                    riche={false}
                    partout
                    lignes={2}
                    className="text-left text-xs font-mono uppercase tracking-widest text-neutral-400"
                  />
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>
      <Lightbox photos={images} index={ouverte} projectTitle={projectTitle} onChange={setOuverte} />
    </section>
  );
}

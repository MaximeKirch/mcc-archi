import { useRef, useState } from 'react';
import { Lightbox } from './Lightbox.tsx';
import type { Photo } from './ProjectDetail.tsx';
import { gsap, prefersReducedMotion, useGSAP } from '#/lib/gsap.ts';

interface ProjectGalleryProps {
  images: Photo[];
  projectTitle: string;
}

export function ProjectGallery({ images, projectTitle }: ProjectGalleryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [ouverte, setOuverte] = useState<number | null>(null);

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
    <section ref={sectionRef} className="mt-16 space-y-8">
      <h2 className="text-xs font-mono uppercase tracking-widest text-neutral-400">
        Documentation Visuelle ({images.length})
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {images.map(({ url, legende }, index) => {
          const isFullWidth = index === 2;
          return (
            <figure key={index} className={`gallery-item m-0 ${isFullWidth ? "md:col-span-2" : ""}`}>
              <button
                type="button"
                onClick={() => setOuverte(index)}
                aria-label={`Agrandir la photo ${index + 1}${legende ? ` : ${legende}` : ""}`}
                className={`block w-full p-0 border-0 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kaki bg-neutral-200 overflow-hidden relative group rounded-sm shadow-sm hover:shadow-md transition-shadow ${
                  isFullWidth ? "aspect-[21/9]" : "aspect-[4/3]"
                }`}
              >
                <img
                  src={url}
                  alt={legende || `Détail du projet ${projectTitle} - ${index + 1}`}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700"
                  loading="lazy"
                />
              </button>
              {legende && (
                <figcaption className="mt-3 text-left text-xs font-mono uppercase tracking-widest text-neutral-400">
                  {legende}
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

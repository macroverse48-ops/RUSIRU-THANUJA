import { useMemo } from 'react';
import type { Artwork } from '../types/portfolio.ts';
import { buildMarqueeRows } from '../utils/galleryLogic.ts';
import { soundEngine } from '../utils/soundEngine.ts';

interface InfiniteGalleryProps {
  artworks: Artwork[];
  onOpenArtwork: (artwork: Artwork) => void;
}

const ROW_CONFIGS = [
  { direction: 'rtl' as const, duration: '44s', label: 'Row 1 scrolling right to left' },
  { direction: 'ltr' as const, duration: '50s', label: 'Row 2 scrolling left to right' },
  { direction: 'rtl' as const, duration: '39s', label: 'Row 3 scrolling right to left' },
  { direction: 'ltr' as const, duration: '54s', label: 'Row 4 scrolling left to right' },
];

export function InfiniteGallery({ artworks, onOpenArtwork }: InfiniteGalleryProps) {
  const rows = useMemo(() => buildMarqueeRows(artworks, 4), [artworks]);

  if (artworks.length === 0) {
    return null;
  }

  return (
    <section
      id="infinite-gallery"
      aria-label="Continuous 4-row infinite artwork showcase"
      className="relative py-16 sm:py-20 overflow-hidden bg-gradient-to-b from-[#FFC8DD]/18 via-[#BDE0FE]/22 to-[#CDB4DB]/18 border-y border-[#CDB4DB]/30"
    >
      <div className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-10 text-center">
        <p className="text-xs font-semibold tracking-wide text-[#6c5c80]">
          Continuous Studio Stream
        </p>
        <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#2d223b]">
          An Endless Stream of Original Artworks
        </h2>
        <p className="mt-2 mx-auto max-w-2xl text-sm sm:text-base text-[#534466]">
          Hover any row to pause gently, or tap any painting to inspect its brushwork fullscreen.
        </p>
      </div>

      <div className="relative z-20 space-y-5" data-testid="infinite-gallery-rows">
        {rows.map((rowItems, rowIndex) => {
          const cfg = ROW_CONFIGS[rowIndex];
          const trackClass =
            cfg.direction === 'rtl' ? 'animate-marquee-rtl' : 'animate-marquee-ltr';
          // Duplicate sequence identically for seamless -50% -> 0% / 0% -> -50% wrap
          const doubled = [...rowItems, ...rowItems];

          return (
            <div
              key={rowIndex}
              aria-label={cfg.label}
              data-testid={`marquee-row-${rowIndex + 1}`}
              data-direction={cfg.direction}
              className="marquee-row relative w-full overflow-hidden py-1"
            >
              <div
                className={`${trackClass} gap-4 sm:gap-5`}
                style={{ ['--marquee-duration' as string]: cfg.duration }}
              >
                {doubled.map((art, itemIdx) => (
                  <button
                    key={`${art.id}-${rowIndex}-${itemIdx}`}
                    type="button"
                    onClick={() => {
                      soundEngine.playSparkleTransition();
                      onOpenArtwork(art);
                    }}
                    aria-label={`Open ${art.title}`}
                    className="group relative w-40 sm:w-48 md:w-56 shrink-0 overflow-hidden rounded-2xl bg-white p-2 border border-[#CDB4DB]/45 shadow-[0_12px_28px_-16px_rgba(205,180,219,0.75)] transition-all duration-300 hover:-translate-y-1 hover:border-[#FFAFCC] cursor-pointer text-left"
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#BDE0FE]/20">
                      <img
                        src={art.imageUrl}
                        alt={art.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
                      />
                    </div>
                    <p className="mt-2 px-1 truncate text-xs font-medium text-[#2d223b]">
                      {art.title}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

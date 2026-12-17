import { Eye } from 'lucide-react';
import type { Artwork, GalleryFilter } from '../types/portfolio.ts';
import {
  CATEGORY_LABELS,
  filterArtworksByCategory,
  getCategoryCounts,
} from '../utils/galleryLogic.ts';
import { soundEngine } from '../utils/soundEngine.ts';

interface ArtworkGalleryProps {
  artworks: Artwork[];
  activeFilter: GalleryFilter;
  onSelectFilter: (filter: GalleryFilter) => void;
  onOpenArtwork: (artwork: Artwork) => void;
}

const FILTER_ORDER: GalleryFilter[] = ['all', 'famous', 'feelings', 'gift'];

export function ArtworkGallery({
  artworks,
  activeFilter,
  onSelectFilter,
  onOpenArtwork,
}: ArtworkGalleryProps) {
  const counts = getCategoryCounts(artworks);
  const visibleArtworks = filterArtworksByCategory(artworks, activeFilter);

  return (
    <section id="gallery" className="relative py-16 sm:py-24">
      <div className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#6c5c80]">
              Original Artwork Collection
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#2d223b]">
              Explore by Artistic Collection
            </h2>
          </div>

          {/* Interactive Category Tabs */}
          <div
            role="tablist"
            aria-label="Artwork categories"
            className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#BDE0FE]/30 p-1.5 border border-[#A2D2FF]/45"
          >
            {FILTER_ORDER.map((filterKey) => {
              const isActive = activeFilter === filterKey;
              return (
                <button
                  key={filterKey}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    soundEngine.playSparkleTransition();
                    onSelectFilter(filterKey);
                  }}
                  className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    isActive
                      ? 'bg-white text-[#2d223b] shadow-sm border border-[#CDB4DB]/50'
                      : 'text-[#534466] hover:bg-white/60 hover:text-[#2d223b]'
                  }`}
                >
                  {CATEGORY_LABELS[filterKey]} ({counts[filterKey]})
                </button>
              );
            })}
          </div>
        </div>

        {visibleArtworks.length === 0 ? (
          <div className="pastel-card rounded-3xl p-12 text-center">
            <p className="font-display text-2xl font-semibold text-[#2d223b]">
              No artworks in this collection yet
            </p>
            <p className="mt-2 text-sm text-[#534466]">
              Use the Studio Admin dashboard to upload original artwork photographs to this
              category.
            </p>
          </div>
        ) : (
          <div
            data-testid="gallery-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
          >
            {visibleArtworks.map((artwork) => (
              <article
                key={artwork.id}
                className="pastel-card group flex flex-col overflow-hidden rounded-3xl p-4 transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#FFC8DD]/25">
                  <img
                    src={artwork.imageUrl}
                    alt={artwork.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onClick={() => {
                      soundEngine.playSparkleTransition();
                      onOpenArtwork(artwork);
                    }}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 cursor-pointer"
                  />
                </div>

                <div className="mt-4 flex flex-1 flex-col justify-between px-1">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium text-[#6c5c80]">
                      <span>{CATEGORY_LABELS[artwork.category]}</span>
                      {artwork.featured && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Featured</span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-1.5 font-display text-2xl font-bold text-[#2d223b]">
                      {artwork.title}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-[#534466] line-clamp-2">
                      {artwork.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[#CDB4DB]/30">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playSparkleTransition();
                        onOpenArtwork(artwork);
                      }}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 px-4 text-xs sm:text-sm font-semibold pastel-btn-primary transition-all duration-200 cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="h-4 w-4" />
                      <span>View Artwork</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

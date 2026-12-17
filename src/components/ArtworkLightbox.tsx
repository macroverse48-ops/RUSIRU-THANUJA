import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Artwork } from '../types/portfolio.ts';
import { CATEGORY_LABELS } from '../utils/galleryLogic.ts';
import { soundEngine } from '../utils/soundEngine.ts';

interface ArtworkLightboxProps {
  artwork: Artwork | null;
  currentIndex: number;
  totalCount: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function ArtworkLightbox({
  artwork,
  currentIndex,
  totalCount,
  onClose,
  onPrev,
  onNext,
}: ArtworkLightboxProps) {
  useEffect(() => {
    if (!artwork) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        soundEngine.playGentleClick();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        soundEngine.playGentleClick();
        onPrev();
      } else if (e.key === 'ArrowRight') {
        soundEngine.playGentleClick();
        onNext();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [artwork, onClose, onPrev, onNext]);

  if (!artwork) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Artwork viewer: ${artwork.title}`}
      onClick={() => {
        soundEngine.playGentleClick();
        onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/92 backdrop-blur-xl p-4 sm:p-8 animate-lightbox-backdrop"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="pastel-card relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white p-4 sm:p-6 animate-lightbox-card"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#CDB4DB]/35">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#6c5c80] tabular-nums">
            <span>{CATEGORY_LABELS[artwork.category]}</span>
            <span aria-hidden="true">·</span>
            <span>
              {currentIndex + 1} of {totalCount}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playGentleClick();
              onClose();
            }}
            aria-label="Close artwork viewer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FFC8DD]/45 text-[#2d223b] hover:bg-[#FFAFCC]/65 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Image Display Preserving Original Proportions */}
        <div className="relative my-4 flex flex-1 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#FFC8DD]/20 via-white to-[#BDE0FE]/25 p-2 sm:p-4 min-h-[260px]">
          <img
            src={artwork.imageUrl}
            alt={artwork.title}
            referrerPolicy="no-referrer"
            className="max-h-[60vh] w-auto max-w-full rounded-xl object-contain shadow-[0_14px_36px_-18px_rgba(45,34,59,0.28)]"
          />

          {totalCount > 1 && (
            <>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playGentleClick();
                  onPrev();
                }}
                aria-label="Previous artwork"
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[#2d223b] border border-[#CDB4DB]/60 shadow-md hover:bg-[#BDE0FE]/70 transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playGentleClick();
                  onNext();
                }}
                aria-label="Next artwork"
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[#2d223b] border border-[#CDB4DB]/60 shadow-md hover:bg-[#BDE0FE]/70 transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* Artwork Details */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#CDB4DB]/35">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2d223b]">
              {artwork.title}
            </h2>
            <p className="mt-1 text-sm text-[#534466]">{artwork.description}</p>
          </div>

          {totalCount > 1 && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playGentleClick();
                  onPrev();
                }}
                className="rounded-full px-4 py-2 text-xs font-semibold pastel-btn-secondary cursor-pointer whitespace-nowrap"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playGentleClick();
                  onNext();
                }}
                className="rounded-full px-4 py-2 text-xs font-semibold pastel-btn-primary cursor-pointer whitespace-nowrap"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

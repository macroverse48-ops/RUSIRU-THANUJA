import { Eye, Heart } from 'lucide-react';
import type { Artwork, SiteContent } from '../types/portfolio.ts';
import { soundEngine } from '../utils/soundEngine.ts';

interface TeachersDaySectionProps {
  siteContent: SiteContent;
  artworks: Artwork[];
  onOpenArtwork: (artwork: Artwork) => void;
}

export function TeachersDaySection({
  siteContent,
  artworks,
  onOpenArtwork,
}: TeachersDaySectionProps) {
  const teachersDayArtworks = artworks.filter(
    (item) => item.isTeachersDay || item.category === 'gift',
  );

  if (teachersDayArtworks.length === 0) {
    return null;
  }

  return (
    <section
      id="teachers-day"
      className="relative overflow-hidden py-16 sm:py-24 bg-gradient-to-br from-[#FFC8DD]/45 via-[#FFFFFF] to-[#BDE0FE]/45 border-y border-[#FFAFCC]/40"
    >
      <div className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#6c5c80]">
            <Heart className="h-3.5 w-3.5 text-[#534466]" />
            <span>Teacher&apos;s Day Keepsakes</span>
          </div>

          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#2d223b]">
            {siteContent.teachersDayHeading}
          </h2>

          <p className="mt-3 text-base sm:text-lg text-[#534466]">
            {siteContent.teachersDaySubtitle}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {teachersDayArtworks.map((artwork) => (
            <article
              key={artwork.id}
              className="pastel-card group flex flex-col overflow-hidden rounded-3xl p-3.5 transition-transform duration-200 hover:-translate-y-1"
            >
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSparkleTransition();
                  onOpenArtwork(artwork);
                }}
                aria-label={`View Teacher's Day gift artwork: ${artwork.title}`}
                className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#FFC8DD]/30 cursor-pointer"
              >
                <img
                  src={artwork.imageUrl}
                  alt={artwork.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </button>

              <div className="mt-3.5 flex flex-1 flex-col justify-between px-1">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#2d223b]">
                    {artwork.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#534466] line-clamp-2">
                    {artwork.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSparkleTransition();
                    onOpenArtwork(artwork);
                  }}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2 px-4 text-xs font-semibold pastel-btn-secondary cursor-pointer whitespace-nowrap"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>View Gift Art</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

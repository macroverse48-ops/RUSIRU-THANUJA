import { ArrowRight, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import type { Artwork, SiteContent } from '../types/portfolio.ts';
import { soundEngine } from '../utils/soundEngine.ts';

interface HeroSectionProps {
  siteContent: SiteContent;
  featuredArtwork: Artwork | undefined;
  totalArtworks: number;
  onOpenArtwork: (artwork: Artwork) => void;
}

function PastelFlower({ className, color }: { className: string; color: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <g opacity="0.72">
        <ellipse cx="32" cy="14" rx="8" ry="12" fill={color} />
        <ellipse cx="32" cy="50" rx="8" ry="12" fill={color} />
        <ellipse cx="14" cy="32" rx="12" ry="8" fill={color} />
        <ellipse cx="50" cy="32" rx="12" ry="8" fill={color} />
        <ellipse
          cx="19"
          cy="19"
          rx="8"
          ry="11"
          transform="rotate(-45 19 19)"
          fill="#CDB4DB"
        />
        <ellipse
          cx="45"
          cy="45"
          rx="8"
          ry="11"
          transform="rotate(-45 45 45)"
          fill="#CDB4DB"
        />
        <ellipse
          cx="45"
          cy="19"
          rx="8"
          ry="11"
          transform="rotate(45 45 19)"
          fill="#BDE0FE"
        />
        <ellipse
          cx="19"
          cy="45"
          rx="8"
          ry="11"
          transform="rotate(45 19 45)"
          fill="#BDE0FE"
        />
        <circle cx="32" cy="32" r="7" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

function PastelStar({ className, color }: { className: string; color: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className} fill="none">
      <path
        d="M16 2L19.2 12.8L30 16L19.2 19.2L16 30L12.8 19.2L2 16L12.8 12.8L16 2Z"
        fill={color}
        opacity="0.82"
      />
    </svg>
  );
}

export function HeroSection({
  siteContent,
  featuredArtwork,
  totalArtworks,
  onOpenArtwork,
}: HeroSectionProps) {
  const scrollTo = (id: string) => {
    soundEngine.playSparkleTransition();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden pastel-hero-bg pt-12 pb-16 sm:pt-16 sm:pb-24"
    >
      {/* Floating Pastel Flowers & Stars */}
      <PastelFlower
        color="#FFC8DD"
        className="pointer-events-none absolute top-10 left-[6%] h-14 w-14 animate-float-petal hidden sm:block"
      />
      <PastelFlower
        color="#FFAFCC"
        className="pointer-events-none absolute bottom-16 right-[7%] h-16 w-16 animate-float-petal hidden md:block"
      />
      <PastelStar
        color="#A2D2FF"
        className="pointer-events-none absolute top-24 right-[44%] h-7 w-7 animate-twinkle"
      />
      <PastelStar
        color="#CDB4DB"
        className="pointer-events-none absolute bottom-28 left-[14%] h-6 w-6 animate-twinkle"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Typographic Anchor */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 lg:col-span-7 flex flex-col justify-center space-y-6"
          >
            <p className="text-sm font-semibold tracking-wide text-[#6c5c80]">
              Kity Creation · Original Art Studio
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-[#2d223b]">
              {siteContent.heroHeading}
            </h1>

            <p className="max-w-xl text-base sm:text-lg leading-relaxed text-[#534466]">
              {siteContent.heroSubtitle} Discover original hand-painted portraits, expressive
              emotional drawings, and bespoke Teacher&apos;s Day gift artworks crafted by hand.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => scrollTo('infinite-gallery')}
                className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold pastel-btn-primary transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Explore My Artworks</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('gallery')}
                className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold pastel-btn-secondary transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-4 w-4 text-[#534466]" />
                <span>Discover My Gallery</span>
              </button>
            </div>
          </motion.div>

          {/* Right Featured Artwork Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 lg:col-span-5 flex"
          >
            {featuredArtwork ? (
              <div className="pastel-glass relative w-full rounded-3xl p-4 sm:p-5 flex flex-col justify-between">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSparkleTransition();
                    onOpenArtwork(featuredArtwork);
                  }}
                  aria-label={`View featured artwork: ${featuredArtwork.title}`}
                  className="group relative block w-full overflow-hidden rounded-2xl bg-[#BDE0FE]/25 aspect-[4/5] cursor-pointer text-left"
                >
                  <img
                    src={featuredArtwork.imageUrl}
                    alt={featuredArtwork.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#2d223b]/65 via-[#2d223b]/20 to-transparent" />
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-white/90">
                        Featured Original Artwork
                      </p>
                      <p className="font-display text-xl font-semibold text-white">
                        {featuredArtwork.title}
                      </p>
                    </div>
                  </div>
                </button>
                <div className="mt-3 flex items-center justify-between px-1 text-xs text-[#534466]">
                  <span>Hand-crafted ink &amp; wash</span>
                  <span aria-hidden="true">·</span>
                  <span>Tap to view fullscreen</span>
                </div>
              </div>
            ) : (
              <div className="pastel-glass w-full rounded-3xl p-8 flex items-center justify-center text-center text-sm text-[#534466]">
                Featured artwork showcase
              </div>
            )}
          </motion.div>
        </div>

        {/* Clean Key Studio Metrics Row */}
        <div className="relative z-20 mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#CDB4DB]/40 pt-6">
          <div className="rounded-2xl bg-white/75 px-5 py-4 border border-[#FFC8DD]/60">
            <p className="font-display text-2xl font-bold text-[#2d223b] tabular-nums">
              {totalArtworks}
            </p>
            <p className="text-sm text-[#534466]">Original Artwork Photographs</p>
          </div>
          <div className="rounded-2xl bg-white/75 px-5 py-4 border border-[#BDE0FE]/70">
            <p className="font-display text-2xl font-bold text-[#2d223b] tabular-nums">
              3 Collections
            </p>
            <p className="text-sm text-[#534466]">Famous · Feelings · Gift Arts</p>
          </div>
          <div className="rounded-2xl bg-white/75 px-5 py-4 border border-[#CDB4DB]/60">
            <p className="font-display text-2xl font-bold text-[#2d223b]">
              Custom Keepsakes
            </p>
            <p className="text-sm text-[#534466]">Portraits &amp; Teacher&apos;s Day Gifts</p>
          </div>
        </div>
      </div>
    </section>
  );
}

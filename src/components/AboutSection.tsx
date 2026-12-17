import type { SiteContent } from '../types/portfolio.ts';

interface AboutSectionProps {
  siteContent: SiteContent;
}

export function AboutSection({ siteContent }: AboutSectionProps) {
  return (
    <section id="about" className="relative py-16 sm:py-24">
      <div className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="pastel-glass rounded-3xl p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Artist Photograph */}
            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[340px] overflow-hidden rounded-2xl bg-[#CDB4DB]/25 border border-[#CDB4DB]/45">
                <img
                  src={siteContent.artistPhotoUrl}
                  alt={`${siteContent.artistName} holding an art board`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {/* Editable Artist Introduction */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#6c5c80]">
                  About the Artist · {siteContent.artistName}
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#2d223b]">
                  {siteContent.aboutHeading}
                </h2>
                <p className="mt-2 font-display text-xl italic text-[#534466]">
                  {siteContent.aboutSubtitle}
                </p>
              </div>

              <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[#534466]">
                <p>{siteContent.artistIntro}</p>
                <p>{siteContent.artistJourney}</p>
                <p>{siteContent.artistCreativeFocus}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#CDB4DB]/40">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#6c5c80]">
                    Mediums
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#2d223b]">
                    Ink Wash &amp; Brush Portraits
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#6c5c80]">
                    Specialties
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#2d223b]">
                    Custom Gift &amp; Tribute Art
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#6c5c80]">
                    Studio
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#2d223b]">
                    {siteContent.artistName}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

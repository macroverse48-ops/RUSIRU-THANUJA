import type { SiteContent } from '../types/portfolio.ts';
import { buildWhatsAppUrl } from '../utils/galleryLogic.ts';
import { soundEngine } from '../utils/soundEngine.ts';

interface FooterProps {
  siteContent: SiteContent;
  onOpenAdmin: () => void;
}

export function Footer({ siteContent, onOpenAdmin }: FooterProps) {
  const whatsappUrl = buildWhatsAppUrl(
    siteContent.whatsappNumber,
    siteContent.whatsappPrefill,
  );

  const scrollTo = (id: string) => {
    soundEngine.playGentleClick();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="relative overflow-hidden border-t border-[#CDB4DB]/40 bg-gradient-to-r from-[#FFC8DD]/35 via-[#CDB4DB]/30 to-[#BDE0FE]/35 pt-12 pb-24 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 md:pr-44">
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3">
              <img
                src={siteContent.logoUrl}
                alt="Kity Creation logo"
                referrerPolicy="no-referrer"
                className="h-10 w-10 rounded-full object-cover border border-[#CDB4DB]/60 bg-white"
              />
              <span className="font-display text-2xl font-bold text-[#2d223b]">
                Kity Creation
              </span>
            </div>
            <p className="mt-3 font-display text-lg italic text-[#534466]">
              &ldquo;{siteContent.footerQuote}&rdquo;
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center md:justify-end gap-6 text-sm font-medium text-[#534466]"
          >
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('home');
              }}
              className="hover:text-[#2d223b] transition-colors whitespace-nowrap"
            >
              Home
            </a>
            <a
              href="#gallery"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('gallery');
              }}
              className="hover:text-[#2d223b] transition-colors whitespace-nowrap"
            >
              Gallery
            </a>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('about');
              }}
              className="hover:text-[#2d223b] transition-colors whitespace-nowrap"
            >
              About
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('contact');
              }}
              className="hover:text-[#2d223b] transition-colors whitespace-nowrap"
            >
              Contact
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => soundEngine.playGentleClick()}
              className="hover:text-[#2d223b] transition-colors whitespace-nowrap"
            >
              WhatsApp
            </a>
            <button
              type="button"
              onClick={() => {
                soundEngine.playGentleClick();
                onOpenAdmin();
              }}
              className="hover:text-[#2d223b] transition-colors cursor-pointer whitespace-nowrap"
            >
              Admin Dashboard
            </button>
          </nav>
        </div>

        <div className="mt-8 border-t border-[#CDB4DB]/35 pt-6 text-center text-xs text-[#6c5c80]">
          &copy; {new Date().getFullYear()} Kity Creation. All original artworks and photographs
          reserved.
        </div>
      </div>
    </footer>
  );
}

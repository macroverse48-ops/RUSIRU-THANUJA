import { MessageCircle, Send } from 'lucide-react';
import type { SiteContent } from '../types/portfolio.ts';
import { buildWhatsAppUrl } from '../utils/galleryLogic.ts';
import { soundEngine } from '../utils/soundEngine.ts';

interface ContactSectionProps {
  siteContent: SiteContent;
}

export function ContactSection({ siteContent }: ContactSectionProps) {
  const whatsappUrl = buildWhatsAppUrl(
    siteContent.whatsappNumber,
    siteContent.whatsappPrefill,
  );

  return (
    <section
      id="contact"
      className="relative py-16 sm:py-24 bg-gradient-to-t from-[#BDE0FE]/30 via-[#FFC8DD]/20 to-transparent"
    >
      <div className="relative z-20 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="pastel-card rounded-3xl p-8 sm:p-12 text-center">
          <p className="text-xs font-semibold tracking-wide text-[#6c5c80]">
            Commission &amp; Inquiries
          </p>

          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#2d223b]">
            Order a Custom Portrait or Gift Art
          </h2>

          <p className="mt-3 mx-auto max-w-xl text-sm sm:text-base text-[#534466]">
            Would you like to request a custom hand-painted portrait, emotional drawing, or
            Teacher&apos;s Day gift artwork? Reach out directly on WhatsApp.
          </p>

          <div className="mt-8 mx-auto max-w-md rounded-2xl bg-[#FFC8DD]/25 border border-[#FFAFCC]/45 p-5 text-left">
            <p className="text-xs font-semibold tracking-wide text-[#6c5c80]">
              Direct WhatsApp Studio Line
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#2d223b] tabular-nums">
              {siteContent.whatsappNumber}
            </p>
            <p className="mt-2 text-xs text-[#534466] italic">
              &ldquo;{siteContent.whatsappPrefill}&rdquo;
            </p>
          </div>

          <div className="mt-8 flex justify-center">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => soundEngine.playSparkleTransition()}
              className="inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-sm sm:text-base font-semibold pastel-btn-primary transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
            >
              <MessageCircle className="h-5 w-5" />
              <span>Chat on WhatsApp</span>
              <Send className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Floating WhatsApp Contact Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact Kity Creation on WhatsApp"
        onClick={() => soundEngine.playGentleClick()}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 inline-flex items-center gap-2 rounded-full px-4 py-3 text-xs sm:text-sm font-semibold text-[#2d223b] bg-gradient-to-r from-[#A2D2FF] via-[#BDE0FE] to-[#FFC8DD] border border-white/90 shadow-[0_14px_30px_-10px_rgba(162,210,255,0.9)] transition-transform duration-200 hover:scale-105 whitespace-nowrap"
      >
        <MessageCircle className="h-4 w-4 shrink-0" />
        <span className="hidden sm:inline">WhatsApp Studio</span>
      </a>
    </section>
  );
}

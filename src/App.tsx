import { useCallback, useEffect, useMemo, useState } from 'react';
import { AboutSection } from './components/AboutSection.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { ArtworkGallery } from './components/ArtworkGallery.tsx';
import { ArtworkLightbox } from './components/ArtworkLightbox.tsx';
import { BubbleLayer } from './components/BubbleLayer.tsx';
import { ContactSection } from './components/ContactSection.tsx';
import { Footer } from './components/Footer.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { InfiniteGallery } from './components/InfiniteGallery.tsx';
import { Navbar } from './components/Navbar.tsx';
import { TeachersDaySection } from './components/TeachersDaySection.tsx';
import { INITIAL_PORTFOLIO_DATA } from './data/initialPortfolio.ts';
import type { Artwork, GalleryFilter, PortfolioData } from './types/portfolio.ts';
import { getNextLightboxIndex } from './utils/galleryLogic.ts';
import { soundEngine } from './utils/soundEngine.ts';

export default function App() {
  const [portfolio, setPortfolio] = useState<PortfolioData>(INITIAL_PORTFOLIO_DATA);
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>('all');
  const [lightboxArtworkId, setLightboxArtworkId] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  useEffect(() => {
    soundEngine.init();
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/portfolio')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PortfolioData | null) => {
        if (!cancelled && data && Array.isArray(data.artworks) && data.siteContent) {
          setPortfolio(data);
        }
      })
      .catch(() => {
        // Keep seeded initial portfolio data if offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const featuredArtwork = useMemo(() => {
    const byId = portfolio.artworks.find(
      (a) => a.id === portfolio.siteContent.featuredArtworkId,
    );
    return (
      byId ??
      portfolio.artworks.find((a) => a.featured) ??
      portfolio.artworks[0]
    );
  }, [portfolio]);

  const lightboxIndex = useMemo(() => {
    if (!lightboxArtworkId) return -1;
    return portfolio.artworks.findIndex((a) => a.id === lightboxArtworkId);
  }, [lightboxArtworkId, portfolio.artworks]);

  const activeLightboxArtwork =
    lightboxIndex >= 0 ? portfolio.artworks[lightboxIndex] : null;

  const handleOpenArtwork = useCallback((artwork: Artwork) => {
    setLightboxArtworkId(artwork.id);
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setLightboxArtworkId(null);
  }, []);

  const handlePrevLightbox = useCallback(() => {
    if (lightboxIndex < 0) return;
    const prevIdx = getNextLightboxIndex(
      lightboxIndex,
      'prev',
      portfolio.artworks.length,
    );
    if (prevIdx >= 0) {
      setLightboxArtworkId(portfolio.artworks[prevIdx].id);
    }
  }, [lightboxIndex, portfolio.artworks]);

  const handleNextLightbox = useCallback(() => {
    if (lightboxIndex < 0) return;
    const nextIdx = getNextLightboxIndex(
      lightboxIndex,
      'next',
      portfolio.artworks.length,
    );
    if (nextIdx >= 0) {
      setLightboxArtworkId(portfolio.artworks[nextIdx].id);
    }
  }, [lightboxIndex, portfolio.artworks]);

  return (
    <div className="relative min-h-screen flex flex-col">
      <BubbleLayer />

      <Navbar
        logoUrl={portfolio.siteContent.logoUrl}
        onSelectCategory={setActiveFilter}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          siteContent={portfolio.siteContent}
          featuredArtwork={featuredArtwork}
          totalArtworks={portfolio.artworks.length}
          onOpenArtwork={handleOpenArtwork}
        />

        <InfiniteGallery
          artworks={portfolio.artworks}
          onOpenArtwork={handleOpenArtwork}
        />

        <ArtworkGallery
          artworks={portfolio.artworks}
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
          onOpenArtwork={handleOpenArtwork}
        />

        <TeachersDaySection
          siteContent={portfolio.siteContent}
          artworks={portfolio.artworks}
          onOpenArtwork={handleOpenArtwork}
        />

        <AboutSection siteContent={portfolio.siteContent} />

        <ContactSection siteContent={portfolio.siteContent} />
      </main>

      <Footer
        siteContent={portfolio.siteContent}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <ArtworkLightbox
        artwork={activeLightboxArtwork}
        currentIndex={lightboxIndex}
        totalCount={portfolio.artworks.length}
        onClose={handleCloseLightbox}
        onPrev={handlePrevLightbox}
        onNext={handleNextLightbox}
      />

      <AdminDashboard
        isOpen={adminOpen}
        portfolio={portfolio}
        adminToken={adminToken}
        onSetAdminToken={setAdminToken}
        onPortfolioUpdated={setPortfolio}
        onClose={() => setAdminOpen(false)}
      />
    </div>
  );
}

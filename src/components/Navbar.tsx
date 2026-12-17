import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { GalleryFilter } from '../types/portfolio.ts';
import { soundEngine } from '../utils/soundEngine.ts';

interface NavbarProps {
  logoUrl: string;
  onSelectCategory: (filter: GalleryFilter) => void;
  onOpenAdmin: () => void;
}

export function Navbar({ logoUrl, onSelectCategory, onOpenAdmin }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigateToSection = (sectionId: string, category?: GalleryFilter) => {
    soundEngine.playGentleClick();
    setMobileOpen(false);
    if (category) {
      onSelectCategory(category);
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#CDB4DB]/40 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Zone */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            navigateToSection('home');
          }}
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2d223b] rounded-xl"
        >
          <img
            src={logoUrl}
            alt="Kity Creation logo"
            referrerPolicy="no-referrer"
            className="h-9 w-9 rounded-full object-cover border border-[#CDB4DB]/60 bg-white"
          />
          <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#2d223b]">
            Kity Creation
          </span>
        </a>

        {/* Desktop Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#534466]"
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              navigateToSection('home');
            }}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#FFAFCC] hover:text-[#2d223b] transition-colors"
          >
            Home
          </a>
          <a
            href="#gallery"
            onClick={(e) => {
              e.preventDefault();
              navigateToSection('gallery', 'all');
            }}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#A2D2FF] hover:text-[#2d223b] transition-colors"
          >
            Gallery
          </a>
          <a
            href="#gallery"
            onClick={(e) => {
              e.preventDefault();
              navigateToSection('gallery', 'famous');
            }}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#CDB4DB] hover:text-[#2d223b] transition-colors"
          >
            Famous Arts
          </a>
          <a
            href="#gallery"
            onClick={(e) => {
              e.preventDefault();
              navigateToSection('gallery', 'feelings');
            }}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#FFC8DD] hover:text-[#2d223b] transition-colors"
          >
            Feelings Arts
          </a>
          <a
            href="#gallery"
            onClick={(e) => {
              e.preventDefault();
              navigateToSection('gallery', 'gift');
            }}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#BDE0FE] hover:text-[#2d223b] transition-colors"
          >
            Gift Arts
          </a>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              navigateToSection('about');
            }}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#CDB4DB] hover:text-[#2d223b] transition-colors"
          >
            About
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              navigateToSection('contact');
            }}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#A2D2FF] hover:text-[#2d223b] transition-colors"
          >
            Contact
          </a>
        </nav>

        {/* Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playGentleClick();
              onOpenAdmin();
            }}
            className="hidden sm:inline-flex items-center justify-center rounded-full px-4 py-2 text-xs font-semibold tracking-wide text-[#2d223b] pastel-btn-primary transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
          >
            Studio Admin
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => {
              soundEngine.playGentleClick();
              setMobileOpen((prev) => !prev);
            }}
            className="inline-flex lg:hidden items-center justify-center h-11 w-11 rounded-full bg-[#FFC8DD]/40 text-[#2d223b] hover:bg-[#FFC8DD]/70 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#CDB4DB]/35 bg-white/95 backdrop-blur-lg px-4 py-4 space-y-1"
        >
          {[
            { label: 'Home', id: 'home' as const },
            { label: 'Gallery', id: 'gallery' as const, cat: 'all' as const },
            { label: 'Famous Arts', id: 'gallery' as const, cat: 'famous' as const },
            { label: 'Feelings Arts', id: 'gallery' as const, cat: 'feelings' as const },
            { label: 'Gift Arts', id: 'gallery' as const, cat: 'gift' as const },
            { label: 'About', id: 'about' as const },
            { label: 'Contact', id: 'contact' as const },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => navigateToSection(item.id, item.cat)}
              className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-medium text-[#2d223b] hover:bg-[#FFC8DD]/30 transition-colors cursor-pointer"
            >
              <span>{item.label}</span>
            </button>
          ))}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playGentleClick();
                setMobileOpen(false);
                onOpenAdmin();
              }}
              className="w-full rounded-full py-3 px-4 text-sm font-semibold text-[#2d223b] pastel-btn-primary cursor-pointer"
            >
              Studio Admin
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}

export type ArtworkCategory = 'famous' | 'feelings' | 'gift';

export type GalleryFilter = 'all' | ArtworkCategory;

export interface Artwork {
  id: string;
  title: string;
  description: string;
  category: ArtworkCategory;
  imageUrl: string;
  featured: boolean;
  isTeachersDay: boolean;
  createdAt: string;
}

export interface SiteContent {
  heroHeading: string;
  heroSubtitle: string;
  featuredArtworkId: string;
  teachersDayHeading: string;
  teachersDaySubtitle: string;
  aboutHeading: string;
  aboutSubtitle: string;
  artistName: string;
  artistIntro: string;
  artistJourney: string;
  artistCreativeFocus: string;
  artistPhotoUrl: string;
  logoUrl: string;
  whatsappNumber: string;
  whatsappPrefill: string;
  footerQuote: string;
}

export interface PortfolioData {
  artworks: Artwork[];
  siteContent: SiteContent;
}

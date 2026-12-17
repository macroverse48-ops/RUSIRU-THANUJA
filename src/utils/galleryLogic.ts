import type { Artwork, ArtworkCategory, GalleryFilter } from '../types/portfolio.ts';

export const CATEGORY_LABELS: Record<GalleryFilter, string> = {
  all: 'All Artworks',
  famous: 'Famous Arts',
  feelings: 'Feelings Arts',
  gift: 'Gift Arts',
};

export function filterArtworksByCategory(
  artworks: Artwork[],
  filter: GalleryFilter,
): Artwork[] {
  if (filter === 'all') {
    return artworks;
  }
  return artworks.filter((item) => item.category === filter);
}

export function getCategoryCounts(artworks: Artwork[]): Record<GalleryFilter, number> {
  const counts: Record<GalleryFilter, number> = {
    all: artworks.length,
    famous: 0,
    feelings: 0,
    gift: 0,
  };
  for (const artwork of artworks) {
    counts[artwork.category] += 1;
  }
  return counts;
}

export function buildMarqueeRows(artworks: Artwork[], rowCount = 4): Artwork[][] {
  if (artworks.length === 0) {
    return Array.from({ length: rowCount }, () => []);
  }
  const rows: Artwork[][] = [];
  for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
    const offset = (rowIndex * 3) % artworks.length;
    const rotated = [...artworks.slice(offset), ...artworks.slice(0, offset)];
    const arranged = rowIndex % 2 === 1 ? [...rotated].reverse() : rotated;
    // Ensure at least 8 cards per half-track so marquee never shows gaps on 1440px+ viewports
    const minimumCards = 8;
    const expanded: Artwork[] = [];
    while (expanded.length < minimumCards) {
      expanded.push(...arranged);
    }
    rows.push(expanded);
  }
  return rows;
}

export function getNextLightboxIndex(
  currentIndex: number,
  direction: 'prev' | 'next',
  total: number,
): number {
  if (total <= 0) {
    return -1;
  }
  if (direction === 'next') {
    return (currentIndex + 1) % total;
  }
  return (currentIndex - 1 + total) % total;
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const digits = phoneNumber.replace(/[^\d]/g, '');
  const encodedMessage = encodeURIComponent(message.trim());
  return `https://wa.me/${digits}?text=${encodedMessage}`;
}

export function validateArtworkInput(input: {
  title?: unknown;
  description?: unknown;
  category?: unknown;
}): { valid: boolean; error?: string } {
  if (typeof input.title !== 'string' || input.title.trim().length < 2) {
    return { valid: false, error: 'Artwork title must be at least 2 characters.' };
  }
  if (input.title.trim().length > 120) {
    return { valid: false, error: 'Artwork title must be 120 characters or fewer.' };
  }
  if (typeof input.description !== 'string' || input.description.trim().length < 4) {
    return { valid: false, error: 'Artwork description must be at least 4 characters.' };
  }
  if (input.description.trim().length > 500) {
    return { valid: false, error: 'Artwork description must be 500 characters or fewer.' };
  }
  const allowedCategories: ArtworkCategory[] = ['famous', 'feelings', 'gift'];
  if (!allowedCategories.includes(input.category as ArtworkCategory)) {
    return { valid: false, error: 'Category must be famous, feelings, or gift.' };
  }
  return { valid: true };
}
